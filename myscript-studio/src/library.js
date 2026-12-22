import {validateWorkspace,mergeLibrary,exportLibrary} from './desktop.js'
import {writingSettings} from './assistance.js'

export function packLibrary(workspace,writing){
  return JSON.stringify({format:'SlideActor Library',version:1,workspace,writing})
}

export function readLibrary(raw){
  const data=JSON.parse(raw.replace(/^\uFEFF/,''))
  if(data?.format!=='SlideActor Library'||data.version!==1)throw Error('Unsupported library')
  const workspace=validateWorkspace(data.workspace)
  if(!workspace.shelf)throw Error('Missing shelf')
  const writing=writingSettings(JSON.stringify(data.writing))
  if(!data.writing || Object.keys(writing).some(k=>JSON.stringify(writing[k])!==JSON.stringify(data.writing[k])))throw Error('Invalid preferences')
  return {workspace,writing}
}

// Compare the document and cover, not UI state like cursor, time or scroll.
// Match existing duplicates one-for-one. A different manuscript with the same
// title remains a separate draft. Repeated imports are idempotent.
function signature(workspace,i){
  const {title,style,doc}=workspace.scripts[i]
  return JSON.stringify([title,style,doc,workspace.shelf.entries[i].cover])
}

export function mergeShelves(local,writing,incoming){
  const from=incoming.workspace,available=new Map(),added=[]
  local.scripts.forEach((_,i)=>{
    const key=signature(local,i)
    available.set(key,(available.get(key)||0)+1)
  })
  from.scripts.forEach((_,i)=>{
    const key=signature(from,i),remaining=available.get(key)||0
    if(remaining)available.set(key,remaining-1)
    else added.push(i)
  })
  const library=mergeLibrary(exportLibrary(from.library),local.library)
  const existing=new Set(writing.rules.map(row=>row.word))
  const rules=incoming.writing.rules.filter(row=>!existing.has(row.word))
  // Spell check stays an explicit per-device choice. Imported rules must
  // never silently switch on network-backed browser spelling services.
  return {added,library,settings:{...writing,rules:[...writing.rules,...rules]},
    phrases:library.length-local.library.length,rules:rules.length}
}
