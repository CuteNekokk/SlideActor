import {useLayoutEffect,useRef,useState} from 'react'
import {localKey,snapshot} from './desktop.js'
import {nativeController} from './native.js'

export function useDesktopSave(desktop,slots,slot,val,library,locale,layout,writing){
  const [status,setStatus]=useState(desktop?.problem||(desktop?.persisted?'saved':'saving'))
  const [controller]=useState(()=>{
    if(!desktop)return null
    if(desktop.native)return nativeController(desktop,setStatus)
    let pending=null,timer=null
    const flush=()=>{
      clearTimeout(timer)
      if(!pending)return
      const result=desktop.save(pending())
      if(result==='saved')pending=null
      setStatus(result)
    }
    const inspect=()=>{
      const problem=desktop.inspect()
      if(problem)setStatus(problem)
      else if(!pending)setStatus('saved')
    }
    const queue=makeSnapshot=>{
      pending=makeSnapshot
      clearTimeout(timer)
      setStatus(old=>old==='saved'?'saving':old)
      timer=setTimeout(flush,180)
    }
    const subscribe=()=>{
      const hide=()=>{if(document.visibilityState==='hidden')flush()}
      const leave=e=>{
        flush()
        if(pending){e.preventDefault();e.returnValue=true}
      }
      const changed=e=>{if(e.key===localKey||e.key===null)inspect()}
      window.addEventListener('storage',changed)
      window.addEventListener('pageshow',inspect)
      window.addEventListener('focus',inspect)
      window.addEventListener('pagehide',flush)
      window.addEventListener('beforeunload',leave)
      document.addEventListener('visibilitychange',hide)
      return ()=>{
        window.removeEventListener('storage',changed)
        window.removeEventListener('pageshow',inspect)
        window.removeEventListener('focus',inspect)
        window.removeEventListener('pagehide',flush)
        window.removeEventListener('beforeunload',leave)
        document.removeEventListener('visibilitychange',hide)
        clearTimeout(timer)
      }
    }
    return {queue,flush,subscribe}
  })
  const first=useRef(true)
  useLayoutEffect(()=>controller?.subscribe(),[controller])
  useLayoutEffect(()=>{
    if(!controller)return
    const make=()=>{
      const workspace=snapshot(slots,slot,val,library,locale,layout)
      return desktop.native?{workspace,writing}:workspace
    }
    controller.remember?.(make)
    if(first.current){
      first.current=false
      // Merely viewing the shelf must not rewrite a legacy or unreadable
      // workspace. A recovered session still needs its first local save.
      if(desktop.persisted||desktop.problem==='damaged'||desktop.problem==='unavailable')return
    }
    controller.queue(make)
  },[controller,desktop,slot,slots,library,locale,layout,writing,val.doc,val.selection.head])
  return {status,failed:!!desktop && !['saved','saving'].includes(status),retry:controller?.flush,recover:controller?.recover}
}
