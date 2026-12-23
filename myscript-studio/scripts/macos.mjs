// Local macOS preview package. No Developer ID credentials or publishing.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFileSync,spawn} from 'node:child_process'
import {setTimeout as pause} from 'node:timers/promises'
import {desktopNotices} from './notices.mjs'

if(process.platform!=='darwin')throw Error('Use macOS with Xcode Command Line Tools.')
const root=path.resolve('src-tauri')
const out=path.resolve('../downloads')
const run=(cmd,args,opts={})=>execFileSync(cmd,args,{stdio:'inherit',...opts})
const cargo=(args,opts={})=>execFileSync('cargo',args,{
  cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,...opts})
const conf=JSON.parse(fs.readFileSync(path.join(root,'tauri.conf.json'),'utf8'))
const arm='aarch64-apple-darwin', intel='x86_64-apple-darwin'
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'slideactor-mac-'))
const image=path.join(tmp,'image')
const app=path.join(image,'SlideActor.app')
const contents=path.join(app,'Contents')
const exe=path.join(contents,'MacOS','SlideActor')
const icon=path.join(contents,'Resources','SlideActor.icns')
const plist=path.join(contents,'Info.plist')
const dmg=path.join(tmp,'SlideActor.dmg')
const minOS='13.0'
const test=process.argv.includes('--test')
process.env.MACOSX_DEPLOYMENT_TARGET=minOS
desktopNotices(cargo,arm,fs.readFileSync('../MyScript.html'))

const sources=[]
for(const target of [arm,intel]){
  const remap=[os.homedir(),path.resolve('..')].map(dir=>'--remap-path-prefix='+dir+'=/source')
  const flags=['--release','--locked','--target',target,'--config','target.'+target+'.rustflags='+JSON.stringify(remap)]
  if(test&&target===(process.arch==='arm64'?arm:intel))cargo(['test',...flags],{stdio:'inherit'})
  cargo(['build',...flags],{stdio:'inherit'})
  sources.push(path.join(root,'target',target,'release','slideactor'))
}
fs.mkdirSync(path.dirname(exe),{recursive:true})
fs.mkdirSync(path.dirname(icon),{recursive:true})
fs.copyFileSync(path.join(root,'icons/SlideActor.icns'),icon)
run('xcrun',['lipo','-create',...sources,'-output',exe])
fs.chmodSync(exe,0o755)
// Apple lipo treats every argument after -verify_arch as an architecture.
run('xcrun',['lipo',exe,'-verify_arch','arm64','x86_64'])
run('xcrun',['lipo',exe,'-archs'])

const info={
  CFBundleDisplayName:'SlideActor',CFBundleName:'SlideActor',CFBundleExecutable:'SlideActor',
  CFBundleIdentifier:conf.identifier,CFBundleIconFile:'SlideActor.icns',CFBundlePackageType:'APPL',
  CFBundleInfoDictionaryVersion:'6.0',CFBundleShortVersionString:conf.version,CFBundleVersion:conf.version,
  CFBundleDevelopmentRegion:'en',CFBundleLocalizations:['en','zh-Hans'],
  LSMinimumSystemVersion:minOS,NSHighResolutionCapable:true,NSPrincipalClass:'NSApplication'
}
const json=path.join(tmp,'info.json')
fs.writeFileSync(json,JSON.stringify(info))
run('plutil',['-convert','xml1','-o',plist,json])
run('plutil',['-lint',plist])
run('codesign',['--force','--sign','-','--timestamp=none',app])
run('codesign',['--verify','--deep','--strict','--verbose=2',app])

// Only launch with a fresh HOME on the disposable macOS runner. A successful
// startup must reach the native file bridge, not just show an empty window.
if(test&&process.env.GITHUB_ACTIONS==='true'){
  const home=path.join(tmp,'smoke')
  fs.mkdirSync(home)
  const file=path.join(home,'Library/Application Support/SlideActor/Library/library.json')
  const child=spawn(exe,[],{env:{...process.env,HOME:home},stdio:'inherit'})
  try{
    for(let i=0;i<160&&!fs.existsSync(file)&&child.exitCode===null;i++)await pause(250)
    const data=JSON.parse(fs.readFileSync(file,'utf8'))
    const workspace=data.workspace
    if(data.format!=='SlideActor Library'||!Array.isArray(workspace?.scripts)||workspace.scripts.length!==0||
       workspace.slot!==0||workspace.shelf?.entries?.length!==0)throw Error('Expected an empty initial native library')
    console.log('App opened and created a temporary offline library.')
  }finally{if(child.exitCode===null)child.kill('SIGTERM')}
}

fs.symlinkSync('/Applications',path.join(image,'Applications'))
run('hdiutil',['create','-quiet','-format','UDZO','-volname','SlideActor','-srcfolder',image,dmg])
run('hdiutil',['verify',dmg])
fs.mkdirSync(out,{recursive:true})
fs.copyFileSync(dmg,path.join(out,'SlideActor.dmg'))
console.log('Created universal macOS preview for internal testing. Ad-hoc signed, not notarized.')
