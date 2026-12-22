import test from 'node:test'
import assert from 'node:assert/strict'
import {TextSelection} from 'prosemirror-state'
import {newState,options,defaults,collect,requestAt,insert,apply,numberAt,setAlignment,plainText} from '../src/manuscript.js'
import {exportScript,importScript,exportLibrary,mergeLibrary,localKey,oldKey,openDesktop,snapshot,validateWorkspace} from '../src/desktop.js'

const style={font:'Georgia',size:21}
const script={title:'中文 / Speech',style}
const library=[...defaults,{id:'q',en:'Here is why',zh:'我的引出',kind:'phrase'},
  {id:'c',en:'Gesture right',zh:'我的引出',kind:'cue'}]
function editor(blank=true){
  const v={state:newState(blank),dispatch(tr){v.state=v.state.apply(tr)},focus(){}}
  v.type=word=>v.dispatch(v.state.tr.insertText(word))
  v.pick=query=>{
    v.type(query)
    const trigger=requestAt(v.state)
    insert(v,options(trigger.query,trigger.before,library)[0],trigger)
  }
  return v
}
function browser(){
  const storage=()=>{
    const map=new Map()
    return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),clear:()=>map.clear()}
  }
  return {localStorage:storage(),sessionStorage:storage()}
}
const sample=()=>snapshot([{...script,state:newState(false)},script],1,newState(true),library,'zh')

test('Spoken intents, stage cues and explicit legacy shortcuts rank separately',()=>{
  for(const [query,en] of Object.entries({
    '/交接':"I'll now hand over to",'/数据':"Let's take a look at",'／交接':"I'll now hand over to",
    '//交接':'Hand over','／／数据':'Show data','//慢':'Slow down','//微笑':'Smile',
    '/next slide':'Next slide','/data':'Show data','//切页':'Next slide','/我的引出':'Here is why','//我的引出':'Gesture right'
  })){
    const items=options(query,'',library)
    assert.equal(items[0].en,en)
    if(query.normalize('NFKC').startsWith('//'))assert.ok(items.every(p=>p.kind!=='phrase'))
  }
  for(const query of ['/','/交接','/数据','/首先','/其次','/提出','/引出','/当然','/所以','/我的引出']){
    const items=options(query,'',library)
    assert.ok(items.length && items.every(p=>p.kind==='phrase'),query)
  }
  assert.ok(options('//','',library).every(p=>p.kind!=='phrase'))
  assert.deepEqual(options('我的引出','',library,true).map(p=>p.kind),['phrase','cue'])
  assert.ok(!options('/我的引出','',library,true).some(p=>p.kind==='cue'))
})

test('Multi-word personal phrases and cues remain selectable across spaces in their own menus',()=>{
  for(const [query,match] of [['//gesture ri',true],['/here is',true],['/gesture ri',false],['//here is',false]]){
    const v=editor()
    v.type(query)
    assert.equal(Boolean(requestAt(v.state,library)),match)
  }
})
test('Bilingual personal shortcuts replace the trigger in one undo step',()=>{
  for(const [query,result] of [['/交接',"I'll now hand over to "],['//交接','(Hand over)'],['／我的引出','Here is why '],['//我的引出','(Gesture right)']]){
    const v=editor()
    v.pick(query)
    assert.equal(v.state.doc.textContent,result)
    apply(v,'undo')
    assert.equal(v.state.doc.textContent,query)
    apply(v,'redo')
    assert.equal(v.state.doc.textContent,result)
  }
})
test('Complete script round trip preserves marks, preset alignment, fixed and automatic numbers and one cue per boundary',()=>{
  const v=editor(false)
  const rows=collect(v.state.doc)
  numberAt(v,rows[7].pos,8)
  const pos=rows[4].pos+1
  v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,pos,pos+4)))
  for(const k of ['bold','italic','underline'])apply(v,k)
  apply(v,'paperInk','#215eae')
  apply(v,'paperFill','#fff0a6')
  setAlignment(v,'right')
  const raw=exportScript(script,v.state)
  const read=importScript('\uFEFF'+raw)
  assert.deepEqual(Object.keys(read),['title','style','doc'])
  assert.equal(read.title,script.title)
  assert.deepEqual(read.style,style)
  const opened=newState(true,read.doc)
  assert.ok(opened.doc.eq(v.state.doc))
  assert.deepEqual(collect(opened.doc).filter(r=>r.label).map(r=>[r.label,r.fixed]),[[1,null],[8,8],[9,null],[10,null]])
  assert.equal(plainText(opened,read.title).match(/\(next slide\)/g).length,3)
  assert.equal(exportScript(read,opened),raw)
})
test('Corrupt, unsupported, and lossy files are rejected without replacing a draft',()=>{
  const raw=exportScript(script,newState(false))
  for(const mutate of [f=>f.version++,f=>f.format='other',f=>f.script.style.font='unknown',
    f=>f.script.style.size=120,f=>f.script.doc.content=[],f=>f.script.doc.content[0].attrs.fixed='7',
    f=>f.script.doc.content[1].attrs.align='up',f=>f.script.doc.content[1].attrs.kind='html',
    f=>f.script.doc.content[1].content[0].marks=[{type:'paperInk',attrs:{color:'url(bad)'}}],
    f=>f.script.doc.content[0].content[0].marks=[{type:'unrecognized'}],
    f=>f.script.doc.content[0].attrs.newFormat=true]){
    const file=JSON.parse(raw)
    mutate(file)
    assert.throws(()=>importScript(JSON.stringify(file)))
  }
  assert.throws(()=>importScript(raw.slice(1)))
  assert.throws(()=>importScript(exportLibrary(library)))
  assert.throws(()=>mergeLibrary(raw,[]))
})
test('Local workspace includes earlier drafts, active cursor, language and phrasebook across reopen',()=>{
  const env=browser(),first=openDesktop(env)
  const data=sample()
  assert.equal(first.save(data),'saved')
  env.sessionStorage.clear()
  const restored=openDesktop(env).initial
  assert.deepEqual(restored,JSON.parse(JSON.stringify(data)))
  const doc=restored.scripts[restored.slot]
  assert.equal(newState(false,doc.doc,13,doc.cursor).selection.head,doc.cursor)
  const merged=mergeLibrary(exportLibrary(restored.library),defaults)
  assert.equal(merged.length,library.length)
  assert.deepEqual(mergeLibrary(exportLibrary(restored.library),merged),merged)
  assert.equal(options('//我的引出','',merged)[0].en,'Gesture right')
})
test('Legacy session is used only when there is no newer desktop workspace',()=>{
  const env=browser(),legacy=sample()
  for(const script of legacy.scripts) {
    delete script.cursor
    for(const line of script.doc.content)delete line.attrs.align
  }
  env.sessionStorage.setItem(oldKey,JSON.stringify(legacy))
  const desk=openDesktop(env)
  assert.equal(desk.initial.slot,1)
  assert.equal(desk.save({...legacy,slot:0}),'saved')
  assert.equal(openDesktop(env).initial.slot,0)
})
test('Unreadable storage, invalid workspaces and stale tabs never replace the saved copy',()=>{
  for(const raw of ['not JSON','{}',JSON.stringify({...sample(),slot:9}),JSON.stringify({...sample(),library:[{}]})]){
    const env=browser()
    env.localStorage.setItem(localKey,raw)
    const desk=openDesktop(env)
    assert.equal(desk.problem,'damaged')
    assert.equal(desk.save(sample()),'damaged')
    assert.equal(env.localStorage.getItem(localKey),raw)
  }
  assert.throws(()=>validateWorkspace({...sample(),locale:'xx'}))
  const env=browser(),a=openDesktop(env),b=openDesktop(env)
  a.save(sample())
  assert.equal(b.save({...sample(),slot:0}),'conflict')
  assert.equal(openDesktop(env).initial.slot,1)
  env.localStorage.clear()
  assert.equal(a.save(sample()),'conflict')
})
test('Failed writes leave the original intact and can be retried',()=>{
  const blocked=openDesktop({get localStorage(){throw Error('disabled')}})
  assert.equal(blocked.problem,'failed')
  assert.equal(blocked.save(sample()),'failed')
  const env=browser(),desk=openDesktop(env),write=env.localStorage.setItem
  desk.save(sample())
  env.localStorage.setItem=()=>{throw Error('quota')}
  const next={...sample(),locale:'en'}
  assert.equal(desk.save(next),'failed')
  assert.equal(openDesktop(env).initial.locale,'zh')
  env.localStorage.setItem=write
  assert.equal(desk.save(next),'saved')
  assert.equal(openDesktop(env).initial.locale,'en')
})
