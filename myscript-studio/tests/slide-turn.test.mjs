import test from 'node:test'
import assert from 'node:assert/strict'
import {newState,collect,options,defaults,insert,requestAt,numberAt,apply,jump,plainText,setType} from '../src/manuscript.js'
import {layout} from '../src/pages.js'

function script(blank=true) {
  const v={state:newState(blank), focus(){}, dispatch(tr){v.state=v.state.apply(tr)}}
  v.type=word=>v.dispatch(v.state.tr.insertText(word))
  v.rows=()=>collect(v.state.doc)
  v.turns=()=>v.rows().filter(b=>b.turn)
  v.choose=()=>{
    const req=requestAt(v.state)
    const item=options(req.query,req.before,defaults)[0]
    assert.equal(item.kind,'slide')
    insert(v,item,req)
  }
  return v
}

test('The menu stays open while typing next slide and the command is replaced once',()=>{
  for(const shortcut of ['/next slide','//next slide','／Ｎｅｘｔ　Ｓｌｉｄｅ','/slide','//换页']){
    const v=script()
    v.type('First.Second.')
    jump(v,v.rows()[1].pos+1+'First.'.length)
    let typed=''
    for(const ch of shortcut){
      v.type(ch)
      typed+=ch
      assert.equal(requestAt(v.state)?.query,typed)
    }
    v.choose()
    assert.deepEqual(v.rows().map(b=>b.node.textContent),['','First.','','Second.'])
    assert.equal(v.state.selection.$from.parentOffset,0)
    assert.equal(v.turns()[0].node.textContent,'First.')
    assert.deepEqual(v.turns().map(b=>b.turn),['(next slide)'])
    assert.match(plainText(v.state,'Demo'),/First\.\s+\(next slide\)\s+SLIDE 2\s+Second\./)
    assert.equal(v.state.doc.textContent,'First.Second.')
    apply(v,'undo')
    assert.equal(v.turns().length,0)
    apply(v,'redo')
    assert.equal(v.turns().length,1)
    const restored=newState(false,v.state.doc.toJSON())
    assert.equal(plainText(restored,'Demo'),plainText(v.state,'Demo'))
  }
})
test('Only command names can extend the menu across a space',()=>{
  for(const text of ['/next term','/ordinary words','https://example.com','3/4','///next slide']){
    const v=script()
    v.type(text)
    assert.equal(requestAt(v.state),null)
  }
})
test('Rehearsal cues follow actual slide boundaries, not IDs, physical pages or blank lines',()=>{
  const v=script(false)
  assert.equal(v.turns().length,3)
  const boundary=v.rows().filter(b=>b.label)[1]
  numberAt(v,boundary.pos,7)
  assert.equal(v.turns().length,3)
  assert.match(plainText(v.state,'Test'),/\(next slide\)\s+SLIDE 7 - THE REVEAL/)
  jump(v,boundary.pos+1)
  setType(v,'dialogue')
  assert.equal(v.turns().length,2)
  apply(v,'undo')
  assert.equal(v.turns().length,3)
  const blank=script()
  assert.equal(blank.turns().length,0)
  blank.type('Only one slide.')
  const tall={children:[22,1400].map(height=>({getBoundingClientRect:()=>({height})}))}
  const pages=layout(blank.state.doc,tall,1,864,19)
  assert.ok(pages.pages.length>1)
  assert.ok(pages.blocks.every(b=>!b.turn))
})
test('An existing stage direction is not repeated',()=>{
  for (const oldCue of ['(Next slide)','（next slide）','【Next slide】']){
    const v=script()
    v.type(oldCue)
    v.type('/next slide')
    v.choose()
    assert.equal(v.turns().length,0)
    assert.equal(plainText(v.state,'Test').match(/next slide/ig).length,1)
  }
})
test('A paper break keeps the direction with the outgoing line',()=>{
  const v=script()
  v.type('End of section./next slide')
  v.choose()
  v.type('Next section.')
  const dom={children:[22,744,22,22].map(height=>({getBoundingClientRect:()=>({height})}))}
  const {pages,blocks}=layout(v.state.doc,dom,1,864,19)
  const end=blocks[1]
  assert.ok(end.turnY>end.y+end.height)
  assert.ok(end.turnY+19*1.16<=pages[0].height-166)
  assert.equal(end.page,1)
  assert.equal(blocks[2].page,2)
})
