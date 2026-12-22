import fs from 'node:fs'
import path from 'node:path'

export function desktopNotices(cargo,target,desktop){
  const embedded=desktop.toString('utf8').split('<!-- Third-party software and font notices\n').at(1)?.split('\n-->')[0]
  if(!embedded)throw Error('Missing web notices')

  // Collect the published dependency manifests and bundled licenses for this
  // target, including build dependencies. Avoid absolute paths and local metadata.
  const packages=JSON.parse(cargo(['metadata','--format-version=1','--locked','--filter-platform',target]))
    .packages.filter(p=>p.source?.startsWith('registry+'))
  const blocks=new Map()
  const notes=['SlideActor v0.1 · Third-party notices','Web libraries and fonts',embedded,
    'Desktop dependencies and source packages']
  const block=(id,body)=>{
    const key=body.replace(/\r\n/g,'\n').trim()
    if(!key||key.includes('\0'))throw Error('Unexpected license format for '+id)
    if(!blocks.has(key))blocks.set(key,[])
    blocks.get(key).push(id)
  }
  const dirOf=p=>path.dirname(p.manifest_path)
  for(const p of packages){
    const id=p.name+' '+p.version
    const dir=dirOf(p)
    notes.push([id,p.license||p.license_file,'https://crates.io/crates/'+p.name+'/'+p.version].join(' · '))
    const files=fs.readdirSync(dir).filter(f=>/^(licen[sc]e|notice|copying|unlicense|copyright)/i.test(f)&&fs.statSync(path.join(dir,f)).isFile())
    for(const file of files)block(id,fs.readFileSync(path.join(dir,file),'utf8'))
    if(files.length)continue
    if(p.name==='alloc-stdlib'){
      const sibling=packages.find(other=>other.name==='alloc-no-stdlib'&&other.repository===p.repository)
      block(id,fs.readFileSync(path.join(dirOf(sibling),'LICENSE'),'utf8'))
    }else if(p.repository==='https://github.com/wravery/webview2-rs'){
      // Upstream workspace LICENSE is absent from these individual crate archives.
      notes.push('https://github.com/wravery/webview2-rs/blob/main/LICENSE')
      block(id,fs.readFileSync('node_modules/react/LICENSE','utf8')
        .replace(/^Copyright .*$/m,'Copyright (c) 2021 Bill Avery'))
    }else if(p.license==='MPL-2.0'||p.license?.includes('Apache-2.0')){
      notes.push(p.repository, p.license==='MPL-2.0'?'https://mozilla.org/MPL/2.0/':'https://www.apache.org/licenses/LICENSE-2.0')
    }else if(target.endsWith('apple-darwin')&&p.license&&p.repository){
      notes.push(p.repository)
      console.warn('Upstream license file not included in crate archive:',id)
    }else throw Error('Review missing license for '+id)
  }
  for(const [body,ids] of blocks)notes.push(ids.join(', '),body)
  fs.writeFileSync('dist/client/third-party-notices.txt',notes.join('\n\n')+'\n')
}
