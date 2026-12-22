import test from 'node:test'
import assert from 'node:assert/strict'
import {TextSelection} from 'prosemirror-state'
import {newState,collect,options,defaults,insert,slide,requestAt,numberAt,apply,jump,bank,paragraphFormat,setType,setAlignment,alignments} from '../src/manuscript.js'
import {layout} from '../src/pages.js'

function mockView(blank=true){
 const view={state:newState(blank),focus(){},dispatch(tr){view.state=view.state.apply(tr)}}
 view.write=text=>view.dispatch(view.state.tr.insertText(text))
 view.rows=()=>collect(view.state.doc)
 view.labels=()=>view.rows().filter(b=>b.label).map(b=>b.label)
 return view
}
test('Traditional and current shortcuts rank the intended commands first',()=>{
 for(const [q,en] of Object.entries({'/slide':'Next slide','//换页':'Next slide','/data':'Show data','//数据':'Show data','/其次':'Second,','/a':'Ahh...','/em':'Emmm...','／／慢':'Slow down'})){
  assert.equal(options(q,'',defaults)[0].en,en)
 }
 assert.equal(bank.search('/其次',{before:"Let's start with the methods."})[0].en,"Let's move on to")
})
test('Cue split keeps both sides and places cursor before the second half',()=>{
 const v=mockView()
 v.write('Two hours. Five hours.')
 const b=v.rows()[1]
 jump(v,b.pos+12)
 v.write('/data')
 const q=requestAt(v.state)
 assert.equal(q.query,'/data')
 insert(v,options(q.query,'',defaults)[0],q)
 assert.deepEqual(v.rows().map(b=>b.node.textContent),['','Two hours. ','(Show data)','Five hours.'])
 assert.equal(v.state.selection.$from.parentOffset,0)
 assert.equal(v.state.selection.$from.index(0),3)
})
test('A slide splits dialogue and subsequent typing is a separate undo event',()=>{
 const v=mockView()
 v.write('BeginningEnd')
 jump(v,v.rows()[1].pos+10)
 v.write('/slide')
 insert(v,slide,requestAt(v.state))
 assert.deepEqual(v.labels(),[1,2])
 v.write('Part two. ')
 assert.equal(v.rows().at(-1).node.textContent,'Part two. End')
 apply(v,'undo')
 assert.deepEqual(v.labels(),[1,2])
 assert.equal(v.rows().at(-1).node.textContent,'End')
 apply(v,'undo')
 assert.deepEqual(v.labels(),[1])
 assert.equal(v.rows()[1].node.textContent,'Beginning/slideEnd')
 apply(v,'redo')
 assert.deepEqual(v.labels(),[1,2])
})
test('Numbering respects pinned slides across insertion, undo and changes',()=>{
 const v=mockView(false)
 const headings=()=>v.rows().filter(b=>b.label)
 for(const [i,n] of [3,7,12,18].entries())numberAt(v,headings()[i].pos,n)
 assert.deepEqual(v.labels(),[3,7,12,18])
 const b=v.rows()[headings()[2].index-1]
 jump(v,b.pos+b.node.nodeSize-1)
 insert(v,slide)
 assert.deepEqual(v.labels(),[3,7,8,12,18])
 numberAt(v,headings()[1].pos,null)
 assert.deepEqual(v.labels(),[3,4,5,12,18])
 apply(v,'undo')
 assert.deepEqual(v.labels(),[3,7,8,12,18])
})
test('Selection replacement, text styling, serialization',()=>{
 const v=mockView()
 v.write('Speak now')
 const a=v.rows()[1].pos+1
 v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,a,a+5)))
 insert(v,defaults[0])
 assert.equal(v.rows()[1].node.textContent,'Ahh... now')
 v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,a,a+3)))
 apply(v,'paperFill','#fff0a6')
 const saved=v.state.doc.toJSON()
 assert.deepEqual(newState(false,saved).doc.toJSON(),saved)
 assert.equal(v.rows()[1].node.firstChild.marks[0].attrs.color,'#fff0a6')
})
test('Manual alignment keeps the preset, a repeated preset restores its default',()=>{
 const v=mockView()
 v.write('Alex')
 setType(v,'speaker')
 assert.equal(paragraphFormat(v.state).align,'center')
 for(const a of alignments){
  setAlignment(v,a)
  assert.deepEqual(paragraphFormat(v.state),{kind:'speaker',align:a,firstSlideOnly:false})
  assert.equal(v.rows()[1].node.textContent,'Alex')
 }
 setType(v,'speaker')
 assert.equal(paragraphFormat(v.state).align,'center')
 apply(v,'undo')
 assert.equal(paragraphFormat(v.state).align,'justify')
 setType(v,'dialogue')
 assert.equal(paragraphFormat(v.state).align,'left')
})
test('A mixed selection aligns in a single undo step, excluding the trailing paragraph start',()=>{
 const v=mockView(false)
 const rows=v.rows()
 v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,rows[1].pos+1,rows[4].pos+1)))
 const before=v.state
 assert.equal(paragraphFormat(before).align,null)
 setAlignment(v,'right')
 assert.deepEqual(v.rows().slice(1,5).map(r=>r.node.attrs.align),['right','right','right',null])
 assert.deepEqual(v.rows().map(r=>r.kind),rows.map(r=>r.kind))
 assert.ok(v.state.selection.eq(before.selection))
 const after=v.state.doc
 apply(v,'undo')
 assert.ok(v.state.doc.eq(before.doc))
 apply(v,'redo')
 assert.ok(v.state.doc.eq(after))
 assert.ok(newState(false,after.toJSON()).doc.eq(after))
})
test('Pinned numbering is independent of alignment and survives reapplying the style',()=>{
 const v=mockView(false)
 jump(v,1)
 setAlignment(v,'center')
 numberAt(v,0,7)
 assert.equal(paragraphFormat(v.state).align,'center')
 setAlignment(v,'right')
 assert.deepEqual(v.labels(),[7,8,9,10])
 setType(v,'slide')
 assert.equal(paragraphFormat(v.state).align,'left')
 assert.deepEqual(v.labels(),[7,8,9,10])
 setType(v,'action')
 assert.equal(v.rows()[0].kind,'slide')
})
test('Legacy scripts open with preset defaults and text marks survive alignment',()=>{
 const v=mockView()
 v.write('Begin')
 const a=v.rows()[1].pos+1
 v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc,a,a+5)))
 apply(v,'bold')
 setAlignment(v,'right')
 const saved=v.state.doc.toJSON()
 assert.equal(v.rows()[1].node.firstChild.marks[0].type.name,'bold')
 for(const block of saved.content)delete block.attrs.align
 const old=newState(false,saved,1)
 assert.equal(paragraphFormat(old).align,'left')
 assert.equal(old.doc.lastChild.textContent,'Begin')
})
test('Extra-long paragraphs remain fully visible',()=>{
 const v=mockView()
 v.write('An unusually long paragraph. '.repeat(400))
 const dom={children:[{getBoundingClientRect:()=>({height:22})},{getBoundingClientRect:()=>({height:4800})}]}
 const pages=layout(v.state.doc,dom,1,864,19)
 const last=pages.blocks.at(-1)
 assert.ok(pages.extent>last.top+last.height)
})

