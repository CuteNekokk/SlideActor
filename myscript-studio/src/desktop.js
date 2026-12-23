import {alignments,decodeDocument,families,sizes,types,newState} from './manuscript.js'

export const localKey='ms.desktop.1'
export const oldKey='ms.rehearsal.1'
const version=1
const check=valid=>{if(!valid)throw Error('Invalid or unsupported MyScript data')}
const fields=(value,keys)=>check(value && typeof value==='object' && !Array.isArray(value)
  && Object.keys(value).every(key=>keys.includes(key)))
const parse=raw=>JSON.parse(raw.replace(/^\uFEFF/,''))
const isText=value=>typeof value==='string'
function validateCover(cover){
  fields(cover,['by','author','occasion','draft','date'])
  check(Object.values(cover).every(v=>isText(v)&&v.length<=128&&!/[\r\n]/u.test(v)))
}

// Reject unsupported structures before ProseMirror can silently discard fields.
// Missing legacy alignment and fixed numbers use the schema defaults.
function validateScript(script,local=false){
  fields(script,local ? ['title','style','doc','cursor'] : ['title','style','doc'])
  const {title,style,doc}=script
  check(isText(title) && title.length<=128 && !/[\r\n]/u.test(title))
  fields(style,['font','size'])
  check(isText(style.font) && Object.hasOwn(families,style.font) && sizes.includes(style.size))
  fields(doc,['type','content'])
  check(doc.type==='doc' && Array.isArray(doc.content) && doc.content.length)
  for(const line of doc.content){
    fields(line,['type','attrs','content'])
    check(line.type==='line')
    fields(line.attrs,['kind','fixed','align'])
    const {kind,fixed,align}=line.attrs
    check(types.includes(kind) || kind==='continued')
    check(align==null || alignments.includes(align))
    check(fixed==null || (kind==='slide' && Number.isInteger(fixed) && fixed>=1 && fixed<=9999))
    check(line.content===undefined || Array.isArray(line.content))
    for(const text of line.content||[]){
      fields(text,['type','text','marks'])
      check(text.type==='text' && isText(text.text) && text.text.length)
      check(text.marks===undefined || Array.isArray(text.marks))
      for(const mark of text.marks||[]){
        if(['paperInk','paperFill'].includes(mark.type)){
          fields(mark,['type','attrs'])
          fields(mark.attrs,['color'])
          check(isText(mark.attrs.color) && /^#[a-f0-9]{6}$/i.test(mark.attrs.color))
        }else{
          fields(mark,['type'])
          check(['bold','italic','underline'].includes(mark.type))
        }
      }
    }
  }
  decodeDocument(doc)
  return script
}

function validateLibrary(list){
  check(Array.isArray(list))
  const ids=new Set()
  for(const p of list){
    fields(p,['id','en','kind','zh','keywords'])
    check(['cue','phrase'].includes(p.kind) && isText(p.en) && p.en.trim() && isText(p.zh))
    check(isText(p.id) && p.id && !ids.has(p.id))
    check(!p.keywords || (Array.isArray(p.keywords) && p.keywords.every(isText)))
    ids.add(p.id)
  }
  return list
}
// v1 did not store a sample ID. Match the original text, marks, formatting
// and cover, never just a title. Reading a script can move its cursor/page.
function originalDemo(script,entry){
  if(script.title!=='The Time We Lose'||entry?.modified||
    script.style.font!=='Courier Prime'||script.style.size!==19)return false
  if(entry){
    const {by,author,occasion,draft,date}=entry.cover
    // Scripts upgraded from the editor before covers have empty credits.
    if(by!=='written by'||draft!=='First Draft'||date!==''||
       !((author==='Alex'&&occasion==='Public Speaking')||(author===''&&occasion==='')))return false
  }
  return decodeDocument(script.doc).eq(newState(false).doc)
}
function withoutDemo(s){
  const keep=s.scripts.map((_,i)=>i).filter(i=>!originalDemo(s.scripts[i],s.shelf?.entries[i]))
  if(keep.length===s.scripts.length)return s
  const result={...s,slot:Math.max(0,keep.indexOf(s.slot)),scripts:keep.map(i=>s.scripts[i])}
  if(s.shelf)result.shelf={...s.shelf,entries:keep.map(i=>s.shelf.entries[i])}
  return result
}
export function validateWorkspace(s){
  check(s?.version===version && ['en','zh'].includes(s.locale) && Array.isArray(s.scripts))
  check(Number.isInteger(s.slot) && s.slot>=0 && s.slot<Math.max(1,s.scripts.length))
  s.scripts.forEach(script=>validateScript(script,true))
  if(s.shelf!==undefined){
    const {layout,entries}=s.shelf
    check(['list','covers'].includes(layout)&&Array.isArray(entries)&&entries.length===s.scripts.length)
    for(const {cover,page,modified} of entries){
      validateCover(cover)
      check(['cover','body'].includes(page)&&Number.isSafeInteger(modified)&&modified>=0&&modified<=8640000000000000)
    }
  }
  validateLibrary(s.library)
  return withoutDemo(s)
}
function scriptData(script,state){
  return {title:script.title,style:script.style,doc:state.doc.toJSON()}
}
export function snapshot(slots,slot,state,library,locale,layout){
  const scripts=slots.map((item,i)=>{
    const current=i===slot?state:item.state
    return {...scriptData(item,current),cursor:current.selection.head}
  })
  const data={version,slot,library,locale,scripts}
  // Keep metadata alongside the original v1 script records, in the same
  // atomic write. Older readers validate script fields strictly.
  if(layout)data.shelf={layout,entries:slots.map(({cover,page,modified})=>({cover,page,modified}))}
  return data
}
export function exportScript(script,state){
  return JSON.stringify({format:'MyScript',version,script:scriptData(script,state),cover:script.cover})
}
export function importScript(raw){
  const data=parse(raw)
  check(data?.format==='MyScript' && data.version===version)
  const script=validateScript(data.script)
  if(data.cover!==undefined){
    validateCover(data.cover)
    script.cover=data.cover
  }
  return script
}
export function exportLibrary(library){
  return JSON.stringify({format:'MyScript Phrasebook',version,library})
}
export function mergeLibrary(raw,library){
  const data=parse(raw)
  check(data?.format==='MyScript Phrasebook' && data.version===version)
  const seen=new Set(library.map(p=>p.kind+' '+p.en.toLowerCase()))
  const additions=[]
  const stamp=Date.now()
  for(const {en,zh,kind} of validateLibrary(data.library)){
    const key=kind+' '+en.toLowerCase()
    if(seen.has(key))continue
    seen.add(key)
    additions.push({id:'import-'+stamp+'-'+additions.length,en,zh,kind})
  }
  return [...library,...additions]
}

// One synchronous write includes the current document, the other drafts and
// the phrasebook. Keep the last observed value to detect stale tabs, including
// local file URLs where a browser might not send a storage event.
export function openDesktop(browser){
  let base,initial=null,problem=null
  try{
    base=browser.localStorage.getItem(localKey)
    const raw=base??browser.sessionStorage.getItem(oldKey)
    if(raw!==null) {
      try {initial=validateWorkspace(parse(raw))}
      catch {problem='damaged'}
    }
  }catch{problem='failed'}
  function inspect(){
    if(problem==='damaged')return problem
    try{
      const disk=browser.localStorage.getItem(localKey)
      if(base===undefined && disk===null)base=null
      return disk===base ? null : 'conflict'
    }catch{return 'failed'}
  }
  function save(workspace){
    try{
      const raw=JSON.stringify(workspace)
      const blocked=inspect()
      if(blocked)return blocked
      if(raw!==base){
        browser.localStorage.setItem(localKey,raw)
        base=raw
        return inspect()||'saved'
      }
      return 'saved'
    }catch{return 'failed'}
  }
  return {initial,problem,save,inspect,persisted:!!initial&&base!=null}
}
