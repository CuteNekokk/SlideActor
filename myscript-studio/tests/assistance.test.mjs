import test from 'node:test'
import assert from 'node:assert/strict'
import {TextSelection} from 'prosemirror-state'
import {undo,redo} from 'prosemirror-history'
import {newState} from '../src/manuscript.js'
import {acceptCorrection,correctionAt,onTypedSpace,writingSettings} from '../src/assistance.js'

const defaults=writingSettings(null)
function editor(text,kind='dialogue'){
  const v={state:newState(true)}
  v.dispatch=tr=>{v.state=v.state.apply(tr)}
  if(kind!=='dialogue')v.dispatch(v.state.tr.setNodeAttribute(v.state.selection.from-1,'kind',kind))
  v.type=value=>v.dispatch(v.state.tr.insertText(value))
  v.text=()=>v.state.doc.lastChild.textContent
  if(text)v.type(text)
  return v
}
function space(v,patch={},settings=defaults){
  let canceled=false
  const event={inputType:'insertText',data:' ',cancelable:true,preventDefault(){canceled=true},...patch}
  const result=onTypedSpace(v,event,settings,offer=>{v.offer=offer})
  assert.equal(canceled,result)
  return result
}
test('Corrects complete English tokens in spoken lines and preserves title case',()=>{
  for(const [word,expected] of [
    ['im',"I'm"],['Im',"I'm"],['ive',"I've"],['i','I'],['dont',"don't"],['Dont',"Don't"],
    ['doesnt',"doesn't"],['didnt',"didn't"],['youre',"you're"],['thats',"that's"],
    ['isnt',"isn't"],['teh','the'],['今天，im',"今天，I'm"],['We recieve','We receive']
  ]){
    const v=editor(word)
    assert.equal(space(v),true,word)
    assert.equal(v.text(),expected+' ')
    assert.equal(v.state.selection.$from.parentOffset,v.text().length)
  }
  const v=editor('im','continued')
  assert.equal(space(v),true)
})
test('Leaves commands, identifiers, non-dialogue, non-typing events and IME alone',()=>{
  for(const word of ['IM','iM','I','him','im2','it_im','pre-im','/im','//im','／im','／／im','https://im','a@im','www.im','im.','its','lets','shell','id','cant','i’m','我是']){
    assert.equal(correctionAt(editor(word).state,defaults),null,word)
  }
  for(const kind of ['slide','cue','speaker','action'])assert.equal(space(editor('im',kind)),false)
  for(const patch of [
    {data:'im '},{data:'\u3000'},{data:'.'},{isComposing:true},{cancelable:false},
    {inputType:'insertCompositionText'},{inputType:'insertFromPaste'},{inputType:'insertReplacementText'},
    {inputType:'insertFromDrop'},{inputType:'historyUndo'}
  ])assert.equal(space(editor('im'),patch),false)
  const v=editor('im')
  v.composing=true
  assert.equal(space(v),false)
  assert.equal(v.text(),'im')
})
test('Cannot correct inside a word or across a selection or mixed formatting',()=>{
  const v=editor('image')
  const pos=v.state.selection.from-3
  for(const end of [pos,pos+3]){
    v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,pos,end)))
    assert.equal(space(v),false)
  }
  const rich=editor('im')
  const end=rich.state.selection.from
  rich.dispatch(rich.state.tr.addMark(end-1,end,rich.state.schema.marks.bold.create()))
  assert.equal(space(rich),false)
})
test('One undo restores original spelling and space, formatting and subsequent typing remain independent',()=>{
  const v=editor('Hello ')
  v.dispatch(v.state.tr.addStoredMark(v.state.schema.marks.bold.create()))
  v.type('im')
  assert.equal(space(v),true)
  assert.equal(v.text(),"Hello I'm ")
  assert.equal(v.state.doc.lastChild.lastChild.marks[0].type.name,'bold')
  v.type('here')
  assert.equal(undo(v.state,v.dispatch),true)
  assert.equal(v.text(),"Hello I'm ")
  assert.equal(undo(v.state,v.dispatch),true)
  assert.equal(v.text(),'Hello im ')
  assert.equal(redo(v.state,v.dispatch),true)
  assert.equal(v.text(),"Hello I'm ")
})
test('Ambiguous words are opt-in and stale suggestions cannot edit a different position',()=>{
  for(const [word,value] of [['ill',"I'll"],['well',"we'll"],['were',"we're"],['Were',"We're"]]){
    const v=editor(word)
    space(v)
    assert.equal(v.text(),word+' ')
    assert.equal(acceptCorrection(v,v.offer),true)
    assert.equal(v.text(),value+' ')
  }
  const v=editor('well')
  space(v)
  v.type('done')
  assert.equal(acceptCorrection(v,v.offer),false)
  assert.equal(v.text(),'well done')
})
test('Settings validate rules, protect opt-in spelling and allow individual switches',()=>{
  assert.equal(defaults.spellcheck,false)
  assert.deepEqual(writingSettings('broken'),defaults)
  const prefs=writingSettings(JSON.stringify({
    spellcheck:'true',rules:[null,{}, {word:'/im',value:'no'},{word:'ab',value:'oops\n'},
    {word:'im',value:'in my view'},{word:'im',value:'again'}]
  }))
  assert.equal(prefs.spellcheck,false)
  assert.deepEqual(prefs.rules,[{word:'im',value:'in my view'}])
  const v=editor('im')
  space(v,{},prefs)
  assert.equal(v.text(),'in my view ')
  assert.equal(space(editor('im'),{},{...prefs,enabled:false}),false)
  for(const [word,key] of [['i','capitalizeI'],['im','contractions'],['well','contractions'],['teh','typos']]){
    assert.equal(space(editor(word),{},{...defaults,[key]:false}),false)
  }
})
