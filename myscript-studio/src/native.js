import {packLibrary,readLibrary} from './library.js'

// The standalone HTML never receives a native bridge, even when it is opened
// from a directory that also contains the Windows executable.
export function desktopPlatform({protocol,hostname,port,username,password}){
  if(port||username||password)return null
  if(protocol==='tauri:'&&hostname==='localhost')return 'macos'
  if(['http:','https:'].includes(protocol)&&hostname==='tauri.localhost')return 'windows'
  return null
}

export async function openNative(invoke,platform='windows'){
  let revision=null,problem=null,source=null,backupName=''
  try{
    const result=await invoke('load_library')
    revision=result.revision
    if(result.raw!==null){
      try{source=readLibrary(result.raw)}
      catch{
        problem='damaged'
        for(const name of await invoke('backup_names').catch(()=>[])){
          try{
            source=readLibrary(await invoke('read_backup',{name}))
            problem='recovered'
            backupName=name
            break
          }catch{/* Try the next older complete backup. */}
        }
      }
    }
  }catch{problem='unavailable'}

  async function save({workspace,writing},recover=false){
    if(problem==='unavailable'||(problem&&!recover))return problem
    try{
      const raw=packLibrary(workspace,writing)
      // Never replace the last good copy with an unreadable document.
      readLibrary(raw)
      revision=await invoke('save_library',{raw,revision,recovery:!!problem&&recover})
      problem=null
      return 'saved'
    }catch(e){return e==='conflict'?'conflict':'failed'}
  }
  return {native:true,platform,initial:source?.workspace,writing:source?.writing,
    problem,backupName,persisted:!!source,invoke,save}
}

// Serialize writes. Edits that arrive during a write survive its completion.
// Closing the native window also waits for the last queued change.
export function nativeController(desktop,setStatus){
  let timer,pending=null,latest=null,active=null,closing=false
  function queue(makeSnapshot){
    latest=pending=makeSnapshot
    clearTimeout(timer)
    setStatus(old=>old==='saved'?'saving':old)
    timer=setTimeout(()=>flush(),180)
  }
  function flush(){
    clearTimeout(timer)
    if(active)return active
    if(!pending)return Promise.resolve(true)
    active=(async()=>{
      while(pending){
        const current=pending
        const status=await desktop.save(current())
        if(status!=='saved'){setStatus(status);return false}
        if(current===pending)pending=null
      }
      setStatus('saved')
      return true
    })().catch(()=>{setStatus('failed');return false}).finally(()=>{active=null})
    return active
  }
  async function recover(){
    if(active)await active
    if(!latest)return
    clearTimeout(timer)
    const current=latest
    setStatus('saving')
    active=desktop.save(current(),true).then(status=>{
      if(status==='saved'&&pending===current)pending=null
      setStatus(status)
      return status==='saved'
    }).finally(()=>{active=null})
    if(await active)await flush()
  }
  async function close(){
    if(closing)return
    closing=true
    try{
      let saved
      do{saved=await flush()}while(saved&&pending)
      await desktop.invoke('finish_close',{saved,chinese:document.documentElement.lang.startsWith('zh')})
    }finally{closing=false}
  }
  function subscribe(){
    const hide=()=>{if(document.visibilityState==='hidden')flush()}
    const keys=e=>{
      if(e.key==='F5'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='r'))e.preventDefault()
    }
    window.addEventListener('slideactor-close',close)
    window.addEventListener('keydown',keys)
    document.addEventListener('visibilitychange',hide)
    desktop.invoke('ready').catch(()=>setStatus('unavailable'))
    return ()=>{
      clearTimeout(timer)
      window.removeEventListener('slideactor-close',close)
      window.removeEventListener('keydown',keys)
      document.removeEventListener('visibilitychange',hide)
    }
  }
  return {queue,flush,subscribe,recover,remember:make=>{latest=make}}
}
