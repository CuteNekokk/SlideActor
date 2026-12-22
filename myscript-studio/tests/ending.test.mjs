import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,collect,defaults,insert,jump,newState,options,plainText,requestAt} from '../src/manuscript.js'
import {exportScript,importScript} from '../src/desktop.js'

function editor(){
  const view={state:newState(true),focus(){},dispatch(tr){view.state=view.state.apply(tr)}}
  view.write=value=>view.dispatch(view.state.tr.insertText(value))
  view.finish=q=>{
    view.write(q)
    const target=requestAt(view.state)
    const [command]=options(target.query,target.before,defaults)
    assert.equal(command.kind,'ending')
    insert(view,command,target)
  }
  return view
}

test('THE END. belongs to the double slash menu and accepts English, Chinese and full-width input',()=>{
  assert.equal(options('//','',defaults).filter(x=>x.kind==='ending').length,1)
  assert.equal(options('//','',defaults)[0].kind,'slide')
  for(const key of ['//THEEND','//the end','//The End.','//end','//剧终','／／结束','//结尾']){
    const v=editor()
    v.finish(key)
    const node=v.state.doc.lastChild
    assert.equal(node.attrs.kind,'action')
    assert.equal(node.textContent,'THE END.')
    assert.deepEqual(node.firstChild.marks.map(m=>m.type.name),['bold','underline'])
    assert.equal(collect(v.state.doc).filter(row=>row.label).length,1)
    assert.equal(v.state.selection.head,v.state.doc.content.size-1)
  }
  for(const q of ['/','/剧终','/theend','/end','/the end'])assert.ok(!options(q,'',defaults).some(x=>x.kind==='ending'))
})

test('Ending preserves the surrounding dialogue and undoes or redoes as one edit',()=>{
  const v=editor()
  v.write('Thank you.See you soon.')
  jump(v,collect(v.state.doc)[1].pos+1+'Thank you.'.length)
  v.finish('//theend')
  assert.deepEqual(collect(v.state.doc).map(r=>r.node.textContent),['','Thank you.','THE END.','See you soon.'])
  assert.equal(v.state.selection.$from.parentOffset,0)
  const after=v.state.doc
  apply(v,'undo')
  assert.equal(v.state.doc.lastChild.textContent,'Thank you.//theendSee you soon.')
  apply(v,'redo')
  assert.ok(v.state.doc.eq(after))
})

test('Ending stays a formatted action in editable files and an unwrapped line in text',()=>{
  const v=editor()
  v.write('Thank you.')
  v.finish('//end')
  const script={title:'A talk',style:{font:'Courier Prime',size:19}}
  const saved=importScript(exportScript(script,v.state))
  const restored=newState(false,saved.doc)
  assert.ok(restored.doc.eq(v.state.doc))
  const text=plainText(restored,script.title)
  assert.ok(text.endsWith('\r\n\r\nTHE END.'))
  assert.doesNotMatch(text,/next slide|\/\/|\(THE END/)
})
