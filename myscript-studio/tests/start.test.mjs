import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,createDraft,scriptRows,resumeLabel} from '../src/start.js'
import {snapshot,validateWorkspace,exportScript,importScript,openDesktop,localKey} from '../src/desktop.js'
import {defaults} from '../src/manuscript.js'

const labels={untitled:'Untitled',coverPage:'Cover',bodyPage:'Body'}
test('An original v1 workspace needs no import, invented dates, or copies of sample scripts',()=>{
  const slots=['A','B','C'].map(title=>fresh({title}))
  const old=snapshot(slots,1,slots[1].state,defaults,'zh')
  const storage=new Map([[localKey,JSON.stringify(old)]])
  const desk=openDesktop({localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}})
  const restored=desk.initial.scripts.map(item=>fresh(item))
  assert.equal(restored.length,3)
  assert.ok(restored.every(s=>s.page==='body'&&s.modified===0))
  assert.equal(scriptRows(restored,'','modified',labels,desk.initial.slot)[0].name,'B')
  const next=snapshot(restored,1,restored[1].state,desk.initial.library,'zh','covers')
  assert.deepEqual(next.scripts,old.scripts)
  assert.equal(desk.save(next),'saved')
  assert.deepEqual(validateWorkspace(JSON.parse(storage.get(localKey))).shelf,next.shelf)
})
test('Real changes sort first, search and title order never change the underlying slot',()=>{
  const slots=[createDraft({title:'Demo'},300),createDraft({title:'演讲',cover:{author:'小林',occasion:'Science'}},150),createDraft({title:'Demo'},500)]
  const rows=(q='',order='modified')=>scriptRows(slots,q,order,labels,1)
  assert.deepEqual(rows().map(r=>r.index),[2,0,1])
  assert.equal(rows()[0].name,'Demo (2)')
  assert.equal(rows('小林')[0].index,1)
  assert.equal(rows('SCIENCE')[0].index,1)
  assert.equal(rows('Demo','title')[0].index,0)
  assert.equal(rows('missing').length,0)
  assert.equal(slots[1].title,'演讲')
})
test('Each manuscript retains its cover, body position and style, independent of the shelf view',()=>{
  const a=createDraft(null,100),b=createDraft(null,200)
  a.cover.author='陈同学'
  b.page='body'
  b.state=b.state.apply(b.state.tr.insertText('中文 English'))
  const snap=snapshot([a,b],1,b.state,defaults,'en','list')
  const data=validateWorkspace(JSON.parse(JSON.stringify(snap)))
  assert.equal(data.shelf.layout,'list')
  const drafts=data.scripts.map((s,i)=>fresh(s,data.shelf.entries[i]))
  assert.equal(resumeLabel(drafts[0],labels),'Cover')
  assert.equal(drafts[0].cover.author,'陈同学')
  assert.equal(resumeLabel(drafts[1],labels),'Slide 1')
  assert.equal(drafts[1].state.selection.head,b.state.selection.head)
  assert.equal(drafts[1].modified,200)
  const copied=createDraft(importScript(exportScript(a,a.state)))
  assert.deepEqual(copied.cover,a.cover)
  assert.equal(copied.page,'cover')
  assert.equal(copied.style.font,a.style.font)
  assert.equal(JSON.parse(exportScript(a,a.state)).shelf,undefined)
})
test('Reject malformed cover metadata and inconsistent saved shelf entries without overwriting',()=>{
  const a=createDraft(null)
  const data=snapshot([a],0,a.state,defaults,'en','list')
  data.shelf.entries[0].modified='yesterday'
  assert.throws(()=>validateWorkspace(data))
  data.shelf.entries=[]
  assert.throws(()=>validateWorkspace(data))
  const file=JSON.parse(exportScript(a,a.state))
  file.cover.author={name:'not text'}
  assert.throws(()=>importScript(JSON.stringify(file)))
})
