import fs from 'node:fs'
import path from 'node:path'
import {transformSync} from 'esbuild'
const assets='dist/client/assets'
const files=fs.readdirSync(assets)
const read=s=>fs.readFileSync(path.join(assets,files.find(f=>f.endsWith(s))),'utf8')
const css=read('.css').replace(/\/assets\/([\w\-]+\.woff2)/g,(_,file)=>'data:font/woff2;base64,'+fs.readFileSync(path.join(assets,file)).toString('base64'))
const js=transformSync(read('.js'),{charset:'utf8',minify:true,format:'iife',legalComments:'none',target:'es2022'}).code.replace(/<\/script/gi,'<\\/script')
const product=fs.readFileSync('index.html','utf8').replace('<script type="module" src="/src/main.jsx"></script>',()=>'<style>'+css+'</style>\n<script>'+js+'</script>')
const outputs=[['../MyScript.html',product]]
if(!process.argv.includes('--desktop-only')){
 const frag=fs.readFileSync('scripts/inline.html','utf8').replace('/*STYLE*/',()=>css).replace('/*SCRIPT*/',()=>js)
 if (Buffer.byteLength(frag)>999999)throw Error('inline too large')
 outputs.push(['../myscript-screenplay.html',frag])
}

const deps=['@fontsource/courier-prime','@fontsource-variable/inter','lucide-react','react','react-dom','scheduler','prosemirror-model','prosemirror-state','prosemirror-view','prosemirror-commands','prosemirror-history','prosemirror-keymap','prosemirror-transform','orderedmap','w3c-keyname','rope-sequence']
const notices=deps.map(dep=>{
 const dir=path.join('node_modules',dep)
 const file=fs.readdirSync(dir).find(n=>/^license(\..*)?$/i.test(n))
 return file?dep+'\n'+fs.readFileSync(path.join(dir,file),'utf8'):''
}).join('\n\n').replaceAll('--','- -')
for(const [name,body] of outputs){
 const html=body+'\n<!-- Third-party software and font notices\n'+notices+'\n-->\n'
 fs.writeFileSync(name,html)
 console.log('Packaged',name,Buffer.byteLength(html),'bytes')
}
