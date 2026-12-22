import {test} from 'node:test'
import assert from 'node:assert/strict'
import {snapshot} from '../src/desktop.js'
import {createDraft} from '../src/start.js'
import {writingSettings} from '../src/assistance.js'
import {readLibrary,packLibrary,mergeShelves} from '../src/library.js'
import {desktopPlatform,openNative,nativeController} from '../src/native.js'

test('The native bridge is limited to the two packaged editor origins',async()=>{
  assert.equal(desktopPlatform(new URL('tauri://localhost/')),'macos')
  assert.equal(desktopPlatform(new URL('https://tauri.localhost/')),'windows')
  for(const url of ['http://localhost:5173/','tauri://localhost:9000/','https://tauri.localhost.example','file:///Users/test/SlideActor.html']){
    assert.equal(desktopPlatform(new URL(url)),null)
  }
  const native=await openNative(async()=>({raw:null,revision:null}),'macos')
  assert.equal(native.platform,'macos')
})

const phrase={id:'p1',en:'In closing',zh:'最后',kind:'phrase'}
const rule={word:'aaa',value:'University of Example'}
function example(lines=['大家好'],library=[phrase],rules=[rule]){
  const slots=lines.map((line,i)=>{
    const d=createDraft({title:'Talk',cover:{author:'小林'}},12345+i)
    d.state=d.state.apply(d.state.tr.insertText(line))
    d.page='body'
    return d
  })
  const workspace=snapshot(slots,0,slots[0].state,library,'zh','list')
  const writing={...writingSettings(null),rules}
  return {workspace,writing}
}
test('Library round trip includes covers, text, caret, phrases and personal rules',()=>{
  const {workspace,writing}=example()
  const raw=packLibrary(workspace,writing)
  const result=readLibrary('\uFEFF'+raw)
  assert.equal(packLibrary(result.workspace,result.writing),raw)
  assert.equal(result.workspace.shelf.entries[0].cover.author,'小林')
  for(const bad of [raw.slice(1),raw.replace('"version":1','"version":7'),raw.replace('"author":"小林"','"author":9'),raw.replace('"word":"aaa"','"word":"123"')]){
    assert.throws(()=>readLibrary(bad))
  }
})
test('Merging never overwrites same-title drafts, repeated imports match one for one',()=>{
  const a=example(['same','original'],[],[{word:'aaa',value:'Local rule'}])
  const b=example(['same','same','different'],[phrase],[rule,{word:'bbb',value:'Added rule'}])
  b.workspace.scripts[0].cursor=1
  b.writing.spellcheck=true
  const plan=mergeShelves(a.workspace,a.writing,b)
  assert.deepEqual(plan.added,[1,2])
  assert.equal(plan.phrases,1)
  assert.equal(plan.rules,1)
  assert.equal(plan.settings.rules[0].value,'Local rule')
  assert.equal(plan.settings.spellcheck,false)
  assert.equal(a.workspace.scripts.length,2)
  const c=example(['same','original','same','different'],plan.library)
  const again=mergeShelves(c.workspace,plan.settings,b)
  assert.deepEqual(again.added,[])
  assert.equal(again.phrases+again.rules,0)
  b.workspace.shelf.entries[2].cover.author='Alex'
  assert.deepEqual(mergeShelves(c.workspace,plan.settings,b).added,[2])
})
test('The native writer drains edits received during a save and keeps failed writes for retry',async()=>{
  const writes=[]
  let resolve,fail=true
  const c=nativeController({save:async n=>{
    writes.push(n)
    if(n===1)return new Promise(r=>{resolve=r})
    return fail?'failed':'saved'
  }},()=>{})
  c.queue(()=>1)
  const first=c.flush()
  c.queue(()=>2)
  resolve('saved')
  assert.equal(await first,false)
  fail=false
  assert.equal(await c.flush(),true)
  assert.deepEqual(writes,[1,2,2])
})
test('Corrupt main file and newest backup are skipped. Recovery needs consent and checks the original revision',async()=>{
  const {workspace,writing}=example()
  const calls=[]
  const native=await openNative(async(cmd,args)=>{
    if(cmd==='load_library')return {revision:'old',raw:'bad'}
    if(cmd==='backup_names')return ['broken','ok']
    if(cmd==='read_backup')return args.name==='ok'?packLibrary(workspace,writing):'bad'
    if(cmd==='save_library'){calls.push(args);throw 'conflict'}
    assert.fail(cmd)
  })
  assert.equal(native.backupName,'ok')
  assert.equal(await native.save({workspace,writing}),'recovered')
  assert.deepEqual(calls,[])
  assert.equal(await native.save({workspace,writing},true),'conflict')
  assert.equal(calls[0].recovery,true)
  assert.equal(calls[0].revision,'old')
})
