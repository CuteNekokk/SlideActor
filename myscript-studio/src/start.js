import {newState,collect} from './manuscript.js'

// Only this device's real drafts belong on the shelf. Existing v1 manuscripts
// have no edit dates, so keep their last active slot first among undated items.
export function fresh(data={},meta={},isSample=false){
 const {modified=0,page='body'}=meta
 const state=newState(!isSample,data.doc,isSample?5:1,data.cursor)
 const example=isSample||(!modified&&data.title==='The Time We Lose'&&state.doc.eq(newState(false).doc))
 const cover={by:'written by',author:'',occasion:'',draft:'First Draft',date:'',...data.cover,...meta.cover}
 return {
   title:data.title??(isSample?'The Time We Lose':''),cover,modified,page,
   state,example,
   style:data.style||{font:'Courier Prime',size:19},scroll:0
 }
}
export function createDraft(imported,now=Date.now()){
 const d=new Date(now)
 const date=[d.getMonth()+1,d.getDate(),String(d.getFullYear()).slice(-2)].join('/')
 return fresh(imported||{cover:{date}},{page:'cover',modified:now})
}
export function resumeLabel(item,t){
 if(item.page==='cover')return t.coverPage
 const current=item.state.selection.$head.index(0)
 const slide=collect(item.state.doc).slice(0,current+1).reverse().find(b=>b.label)
 return slide?'Slide '+slide.label:t.bodyPage
}
export function scriptRows(slots,query,order,t,active){
 const normalize=s=>s.normalize('NFKC').toLowerCase().trim()
 const q=normalize(query),seen=new Map()
 return slots.map((item,index)=>{
   const title=item.title.trim()||t.untitled
   const count=(seen.get(title)||0)+1
   seen.set(title,count)
   return {item,index,name:count===1?title:title+' ('+count+')'}
 }).filter(({item,name})=>!q||[name,item.cover.author,item.cover.occasion].some(s=>normalize(s).includes(q)))
 .sort((a,b)=>order==='title'?a.name.localeCompare(b.name,undefined,{numeric:true}):
   b.item.modified-a.item.modified || Number(b.index===active)-Number(a.index===active) || b.index-a.index)
}
