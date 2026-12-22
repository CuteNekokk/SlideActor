// Run from myscript-studio via npm run package:windows. No publishing step.
import {desktopNotices} from './notices.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'

if(process.platform!=='win32')throw Error('Build on Windows with the x64 MSVC Rust toolchain.')
const target='x86_64-pc-windows-msvc'
const cargo=(args,options={})=>execFileSync('cargo',args,{
  cwd:'src-tauri',maxBuffer:32*1024*1024,windowsHide:true,encoding:'utf8',...options})
const desktop=fs.readFileSync('../MyScript.html')
desktopNotices(cargo,target,desktop)

// Cargo otherwise embeds the build user's home directory in Rust error messages.
const remap=[os.homedir(),path.resolve('..')].map(dir=>'--remap-path-prefix='+dir+'=/source')
const flags=['--release','--locked','--target',target,
  '--config','target.'+target+'.rustflags='+JSON.stringify(remap)]
if(process.argv.includes('--test'))cargo(['test',...flags],{stdio:'inherit'})
cargo(['build',...flags],{stdio:'inherit'})
const exe=fs.readFileSync('src-tauri/target/'+target+'/release/slideactor.exe')
const pe=exe.readUInt32LE(0x3c)
if(exe.readUInt16LE(pe+4)!==0x8664||exe.includes('VCRUNTIME140.dll'))throw Error('Expected standalone Windows x64 executable')
for(const file of [exe,desktop]){
  if([os.homedir(),os.homedir().replaceAll('\\','/')].some(home=>file.includes(home)||file.includes(Buffer.from(home,'utf16le'))))
    throw Error('Build path leaked into download')
}

// The ZIP intentionally has a single entry. Never archive a working folder.
const out='../downloads'
fs.mkdirSync(out,{recursive:true})
const names=['SlideActor.exe','SlideActor-HTML.zip']
fs.writeFileSync(path.join(out,'SlideActor.html'),desktop)
const tar=(...args)=>execFileSync('tar.exe',args,{cwd:out,windowsHide:true,maxBuffer:32*1024*1024})
tar('-a','-cf',names[1],'SlideActor.html')
if(tar('-tf',names[1]).toString().trim()!=='SlideActor.html'||!tar('-xOf',names[1],'SlideActor.html').equals(desktop))
  throw Error('The HTML archive did not round-trip')
fs.writeFileSync(path.join(out,names[0]),exe)
const hashes=names.map(name=>createHash('sha256').update(fs.readFileSync(path.join(out,name))).digest('hex')+'  '+name)
fs.writeFileSync(path.join(out,'SHA256SUMS'),hashes.join('\n')+'\n')
console.log('Local downloads ready in',path.resolve(out),'\n'+hashes.join('\n'))
