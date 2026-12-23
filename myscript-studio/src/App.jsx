import React, {useRef,useState,useLayoutEffect,useEffect,useMemo} from 'react'
import {flushSync} from 'react-dom'
import {AlertCircle,X,Book,SquarePen,Archive} from 'lucide-react'
import {BookOpen,File,Columns2,Ellipsis,ChevronDown,Check,LetterText,CornerDownLeft,CirclePlus} from 'lucide-react'
import {mount,requestAt,options,insert,jump,numberAt,plainText,defaults,collect,families} from './manuscript'
import {Home,TitlePage,CoverText} from './Home'
import {SlideActorMark} from './SlideActorMark'
import {fresh,createDraft} from './start'
import {copy,Btn,Choose,FormatBar,Library,FileMenu,Guide,Numpad,KindIcon,stay} from './ui'
import {openDesktop,oldKey,snapshot,validateWorkspace,exportScript,importScript,exportLibrary,mergeLibrary} from './desktop'
import {useDesktopSave} from './useDesktopSave'
import {StoragePanel,storageCopy} from './Storage'
import {mergeShelves,packLibrary} from './library'
import {useWriting,WritingPanel} from './Writing'
import {acceptCorrection,onTypedSpace} from './assistance'
import {layout,WIDTH,HEIGHT} from './pages'

const compact=(n,min,max)=>Math.max(min,Math.min(max,n))
function initial(native) {
 const embedded=document.getElementById('ms-studio').hasAttribute('data-inline')
 const desktop=embedded?null:(native||openDesktop(window))
 let s=desktop?.initial
 if(embedded){
   try{s=validateWorkspace(window.openai?.widgetState?.privateContent||JSON.parse(sessionStorage.getItem(oldKey)))}catch{}
 }
 const slots=s?.scripts.map((data,i)=>fresh(data,s.shelf?.entries[i]))??[]
 const slot=s?.slot??0
 // The editor stays mounted behind Home. Its blank state is not a draft.
 const active=slots[slot]??fresh()
 if(embedded&&!slots.length)slots.push(active)
 return {desktop,slots,slot,active,library:s?.library??defaults,locale:s?.locale??'en'}
}
function fitBox(anchor,w,h,root,align='left'){
 const canvas=root.getBoundingClientRect()
 const x=align==='left'?anchor.left:anchor.right-w
 const y=anchor.bottom+h+8<canvas.bottom ?anchor.bottom+6:anchor.top-h-7
 return {left:compact(x-canvas.left,6,canvas.width-w-6),top:compact(y-canvas.top,5,canvas.height-h-8)}
}
function Cover({page,title,label,edit}){
 return <><div className="ms-running">
  {edit?<button type="button" className="ms-name cursor-interaction" onClick={edit} title={title}>{title} &nbsp;-&nbsp; {label}</button>:<span className="ms-name">{title} &nbsp;-&nbsp; {label}</span>}
  <span>{page.page}.</span>
 </div>
 {page.continued&&<div className="ms-over">CONTINUED:</div>}
 {page.continues&&<div className="ms-under">(CONTINUED)</div>}</>
}
function Ink({node}){
 const content=[]
 node.forEach((n,i)=>{
  const style={}
  n.marks.forEach(m=>{
    switch (m.type.name){
      case 'bold':style.fontWeight=700;break
      case 'italic':style.fontStyle='italic';break
      case 'underline':style.textDecoration='underline';break
      case 'paperInk':style.color=m.attrs.color;break
      case 'paperFill':style.backgroundColor=m.attrs.color;break
    }
  })
  content.push(<span key={i} style={style}>{n.text}</span>)
 })
 return content
}
function PrintScript({doc,title,style,cn}){
 return <article className="ms-print" lang={cn?'zh-CN':'en'} style={{fontFamily:families[style.font],fontSize:style.size*12/19+'pt'}}>
  <h1>{title}</h1>
  {collect(doc).map(row=><React.Fragment key={row.pos}>
   <p data-kind={row.kind} style={{textAlign:row.node.attrs.align||undefined}}>
    {row.label?'SLIDE '+row.label+(row.node.textContent?' - ':''):null}<Ink node={row.node}/>
   </p>
   {row.turn&&<p className="ms-print-turn" lang="en">{row.turn}</p>}
  </React.Fragment>)}
 </article>
}
function Numbers({row,onEdit,y,t}) {
 return ['left','right'].map(side=>onEdit?
  <button type="button" className={'ms-num cursor-interaction '+side+(row.fixed?' pinned':'')} key={side}
    style={{top:y}} title={t.pin+(row.fixed?' · '+t.fixed:'')} aria-label={t.pin+' '+row.label+' '+side} onMouseDown={e=>e.preventDefault()} onClick={e=>onEdit(row,e.currentTarget.getBoundingClientRect())}>{row.label}</button>:
  <span key={side} style={{top:y}} className={'ms-num '+side}>{row.label}</span>)
}
function SlideTurn({row,offset=0}){
 return row.turn ? <span className="ms-slide-turn" role="note" lang="en" style={{top:offset+row.turnY}}>{row.turn}</span> : null
}
function Preview({sheets,scale,style,title,t,go,script}){
 return <div className="ms-spreads">
  {script.page==='cover'&&<div className="hm-spread-cover" style={{width:WIDTH*scale,height:HEIGHT*scale}} aria-label={t.coverPage}>
    <CoverText item={script} t={t}/>
  </div>}
  {sheets.map((p,i)=><div className="ms-scale" key={i} style={{width:WIDTH*scale,height:p.height*scale}}>
    <article className="ms-sheet ms-reader" style={{...style,transform:'scale('+scale+')',height:p.height,width:WIDTH}} aria-label={t.read+' '+p.page}>
     <Cover page={p} title={title} label={script.cover.draft}/>
     {p.rows.map(r=><React.Fragment key={r.pos}>
       {r.label&&<Numbers row={r} y={r.y} t={t}/>}
       <p data-kind={r.kind} data-align={r.node.attrs.align} data-slug={r.label?'SLIDE '+r.label+(r.node.textContent?' - ':''):undefined}
         style={{top:r.y}} title={t.scroll} onDoubleClick={()=>go(r.pos+r.node.nodeSize-1)}><Ink node={r.node}/></p>
       <SlideTurn row={r}/>
     </React.Fragment>)}
    </article>
  </div>)}
 </div>
}
function Slash({data,t,cn,pick,hover}){
 const list=useRef()
 useLayoutEffect(()=>{
  const active=list.current.children[data.index]
  if(active && active.offsetTop<list.current.scrollTop)list.current.scrollTop=active.offsetTop
  if(active && active.offsetTop+active.offsetHeight>list.current.scrollTop+list.current.clientHeight)
   list.current.scrollTop=active.offsetTop+active.offsetHeight-list.current.clientHeight
 },[data.index,data.query])
 return <div className="ms-pop ms-slash" role="listbox" aria-label={t.insert} style={data.at} ref={list} onMouseDown={stay}>
   {!data.items.length&&<div className="ms-nothing">{t.no}</div>}
   {data.items.map((item,i)=><button type="button" className="ms-suggest cursor-interaction" key={item.id} role="option" aria-selected={i===data.index}
     onMouseMove={()=>{if(data.index!==i)hover(i)}} onClick={()=>pick(item)}>
     <KindIcon kind={item.kind}/><span>{item.en}{cn&&item.zh&&<small>{item.zh}</small>}</span>
     {data.index===i&&<CornerDownLeft/>}
   </button>)}
 </div>
}
export function App({native}){
 const [init]=useState(()=>initial(native))
 const [slots,setSlots]=useState(init.slots)
 const [slot,setSlot]=useState(init.slot)
 const [library,setLibrary]=useState(init.library)
 const [locale,setLocale]=useState(init.locale)
 const [val,setVal]=useState(init.active.state)
 const [nav,setNav]=useState({home:!!init.desktop,layout:init.desktop?.initial?.shelf?.layout||'covers',order:'modified'})
 const {home}=nav
 const [editCover,setEditCover]=useState(false)
 const navigate=change=>setNav(old=>({...old,...change}))
 const writing=useWriting(init.desktop)
 const save=useDesktopSave(init.desktop,slots,slot,val,library,locale,nav.layout,native?writing.settings:undefined)
 const [offer,setOffer]=useState(null)
 const [notice,setNotice]=useState('')
 const [printing,setPrinting]=useState(false)
 const filePicker=useRef(),libraryPicker=useRef(),liveMenu=useRef(null)
 const [size,resize]=useState({w:1040,h:770,toolbar:54})
 const [fmt,setFmt]=useState(false)
 const [side,setSide]=useState(false)
 const [read,setRead]=useState(false)
 const [scale,setScale]=useState('fit')
 const [popup,setPopup]=useState('')
 const [num,setNum]=useState(null)
 const [slash,renderSlash]=useState(null)
 const [pages,paginate]=useState(null)
 const [focus,setFocus]=useState(false)
 const [cursor,setCursor]=useState(null)
 const [fonts,setFonts]=useState(false)
 const [hoverLine,setHoverLine]=useState(null)
 const host=useRef(),pane=useRef(),paper=useRef(),editor=useRef(),pm=useRef(),topbar=useRef(),name=useRef(),toolbar=useRef()
 const callbacks=useRef(),composing=useRef(false),readPos=useRef(null),mounted=useRef(false)
 const last=useRef(null),sent=useRef(null)
 const root=()=>host.current
 const view=pm.current
 const script=slots[slot]??init.active
 const cover=!home&&!read&&script.page==='cover'
 const body=!home&&!read&&!cover
 const t=useMemo(()=>({...copy[locale],...storageCopy(locale,native)}),[locale,native])
 const cn=locale==='zh'
 const title=script.title.trim()||t.untitled
 const wideLibrary=size.w>=895
 const libraryWidth=compact(Math.round(size.w*.245),288,372)
 const space=size.w-(side&&wideLibrary?libraryWidth:0)
 const compactMode=!read&&space<675
 const width=compactMode?Math.max(290,space-24):WIDTH
 const goal=Math.min(space-68,Math.max(840,space*(side ? .807 : .754)))
 const zoom=compactMode||read?1:Math.min(1120,goal)/WIDTH
 const gap=size.w<800?12:22
 const available=size.w>=680?(size.w-gap*3-(size.w>=1180?32:0))/2:size.w-2*gap
 const previewFit=Math.min(available/WIDTH,Math.max(.72,(size.h-size.toolbar-gap*2)/HEIGHT))
 const scaleVal=scale==='fit'?Math.max(.3,previewFit):parseInt(scale,10)/100
 const wideText=read||(side&&wideLibrary&&!compactMode)
 const font=compactMode?Math.max(15,script.style.size*(width<430?.8:.9)):script.style.size*(wideText ? 1.085 : 1)
 const typography={'--typed':families[script.style.font],'--type-size':font+'px','--hint':JSON.stringify(t.hint),'--speech-width':wideText?'54.3%':'50%'}
 const here=val.selection.$from.index(0)
 const visible=pages?.blocks[here]
 const onScreen=()=>paper.current&&paper.current.getBoundingClientRect()
 const patch=(changes,modified=true)=>{
   const stamp=Date.now()
   setSlots(prev=>prev.map((s,i)=>i===slot?{...s,...changes,modified:modified?stamp:s.modified}:s))
 }
 // Enter can follow an IME commit before React has drawn the new menu.
 function setSlash(menu){liveMenu.current=menu;renderSlash(menu)}
 function dismiss(){setPopup('');setNum(null);setSlash(null);setOffer(null)}
 function resume(){dismiss();if(body)pm.current?.focus()}
 function closeLibrary(){
   setSide(false);resume()
 }
 function ensure(){ 
   if(!pm.current||read||!pane.current||pane.current.inert)return
   const rect=pm.current.coordsAtPos(pm.current.state.selection.head)
   const bounds=pane.current.getBoundingClientRect()
   const margin=toolbar.current?.getBoundingClientRect().bottom||bounds.top
   if(rect.top<margin+15)pane.current.scrollTop-=margin+40-rect.top
   else if(rect.bottom>bounds.bottom-28)pane.current.scrollTop+=rect.bottom-bounds.bottom+Math.min(115,bounds.height*.28)
 }
 function suggest(editorState,manual=false){
   const view=pm.current
   if(!view||composing.current||!body)return
   const target=manual?{from:editorState.selection.from,to:editorState.selection.to,query:'',manual:true,before:editorState.selection.$from.parent.textContent.slice(0,editorState.selection.$from.parentOffset)}:requestAt(editorState,library)
   if(!target){setSlash(null);return}
   const items=options(target.query,target.before,library)
   setSlash({...target,items,index:0})
 }
 useLayoutEffect(()=>{
   if(!slash||slash.at||liveMenu.current!==slash)return
   const at=fitBox(pm.current.coordsAtPos(slash.from),Math.min(306,root().clientWidth-12),Math.min(266,12+Math.max(1,slash.items.length)*(cn?56:42)),root())
   setSlash({...slash,at})
 },[slash])
 useLayoutEffect(()=>{
   if(!offer||offer.at||pm.current.state!==offer.state)return
   const at=fitBox(pm.current.coordsAtPos(offer.from),152,36,root())
   setOffer({...offer,at})
 },[offer])
 function launchInsert(index) {
   if (index!=null&&index!==here) {
     const r=pages.blocks[index]
     jump(pm.current,r.pos+r.node.nodeSize-1)
   }
   setFmt(false);dismiss();pm.current.focus();suggest(pm.current.state,true)
 }
 function choose(item,trigger=liveMenu.current) {
   const v=pm.current
   const target=trigger&&!trigger.manual?trigger:null
   dismiss();setFmt(false);setHoverLine(null)
   if(!wideLibrary)setSide(false)
   insert(v,item,target)
   requestAnimationFrame(ensure)
 }
 function triggerNum(row,anchor) {
   dismiss();setFmt(false)
   setNum({...row,at:fitBox(anchor,231,124,root())})
 }
 function setView(mode,pos) {
   dismiss();setFmt(false);setHoverLine(null);setEditCover(false)
   if(mode===read)return
   if(mode){
     readPos.current={y:pane.current.scrollTop,side}
     const which=cover?1:visible?.page||1
     setRead(true);setSide(false);pm.current.dom.blur()
     requestAnimationFrame(()=>{
       if(!pane.current)return
       const list=pane.current.querySelectorAll('.ms-scale')
       if(list[which-1])pane.current.scrollTop=Math.max(0,list[which-1].offsetTop-gap)
     })
   }else{
     setRead(false);setSide(!!readPos.current?.side)
     if(script.page==='cover'){
       if(typeof pos!=='number')return
       patch({page:'body'},false)
     }
     requestAnimationFrame(()=>{
       if(!pm.current)return
       if(typeof pos==='number')jump(pm.current,pos)
       else pm.current.focus()
       pane.current.scrollTop=readPos.current?.y||0
       requestAnimationFrame(ensure)
     })
   }
 }
 function cleanView(){
   dismiss();setFmt(false);setSide(false);setRead(false);setHoverLine(null)
   setEditCover(false);pm.current?.dom.blur()
 }
 function capture(){
   return {state:pm.current.state,scroll:body?pane.current.scrollTop:read?readPos.current?.y||0:script.scroll}
 }
 function goHome(){
   patch(capture(),false)
   cleanView()
   navigate({home:true})
 }
 function turnPage(page){
   patch({...capture(),page},false)
   cleanView()
 }
 function changeDoc(index,imported=null){
   const previous=slots.slice()
   if(previous[slot])previous[slot]={...script,...capture()}
   const nextSlot=index===-1?previous.length:index
   if(index===-1)previous.push(init.desktop?createDraft(imported):fresh(imported||{}))
   const next=previous[nextSlot]
   cleanView()
   setSlots(previous);setSlot(nextSlot);navigate({home:false})
   pm.current.updateState(next.state);setVal(next.state)
   if(index===-1&&!imported){
     if(init.desktop)setEditCover(true)
     else requestAnimationFrame(()=>name.current?.focus())
   }
   if(body&&next.page==='body'&&nextSlot===slot)requestAnimationFrame(()=>pm.current?.focus())
 }
 useLayoutEffect(()=>{
   if(!body||!init.desktop)return
   const id=requestAnimationFrame(()=>{
     if(!pm.current||pane.current?.inert)return
     pane.current.scrollTop=script.scroll
     pm.current.focus()
     requestAnimationFrame(ensure)
   })
   return ()=>cancelAnimationFrame(id)
 },[body,slot])
 function toggleBar(){
   dismiss()
   setFmt(x=>!x)
   if(!wideLibrary)setSide(false)
   if(!fmt){pm.current.focus(); if(focus)requestAnimationFrame(ensure)}
 }
 function pickSidebar(){
   dismiss()
   if(read){setView(false);readPos.current.side=true;setSide(true)}
   else {setSide(x=>!x);if(!wideLibrary)setFmt(false)}
   requestAnimationFrame(()=>{if(pm.current){pm.current.focus();if(focus&&(wideLibrary||side))ensure()}})
 }
 function handleKey(v,e){
   if(e.isComposing||composing.current||e.keyCode===229)return false
   const menu=liveMenu.current
   if(menu){
     const n=menu.items.length
     if(['ArrowDown','ArrowUp'].includes(e.key)&&n){
       e.preventDefault()
       setSlash({...menu,index:(menu.index+(e.key==='ArrowDown'?1:-1)+n)%n})
       return true
     }
     if((e.key==='Enter'||e.key==='Tab')&&n){
       e.preventDefault();choose(menu.items[menu.index],menu);return true
     }
     if(e.key==='Escape'){dismiss();e.preventDefault();e.stopPropagation();return true}
     if(['ArrowLeft','ArrowRight','Home','End','Enter'].includes(e.key))dismiss()
   }
   if(e.key==='Enter'||e.key==='Backspace'||e.key==='Delete')setFmt(false)
   return false
 }
 callbacks.current={
  home,changeDoc,merge:raw=>setLibrary(mergeLibrary(raw,library)),download:()=>download('editable'),
  key:handleKey,focus:setFocus,dismiss,
  composing(active){
    composing.current=active
    if(active){setFmt(false);dismiss()}
    else if(pm.current?.hasFocus())suggest(pm.current.state)
  },
  beforeInput(event,v){
    setFmt(false);setHoverLine(null);setPopup('');setOffer(null)
    if(!writing.settings||!body||composing.current||liveMenu.current)return false
    return onTypedSpace(v,event,writing.settings,setOffer)
  },
  change(v,tr){
    setOffer(null)
    setVal(v.state)
    if(tr.docChanged){
      patch({state:v.state})
      if(!tr.getMeta('paragraphFormat') && tr.steps.some(s=>s.slice))setFmt(false)
      setHoverLine(null)
      if(!composing.current&&v.hasFocus())suggest(v.state)
    }else if(tr.selectionSet)setSlash(null)
  }
 }
 useLayoutEffect(()=>{
  const v=mount(editor.current,init.active.state,()=>callbacks.current)
  pm.current=v
  const measure=()=>{resize({w:host.current.clientWidth,h:host.current.clientHeight,toolbar:topbar.current.offsetHeight})}
  const watch=new ResizeObserver(measure)
  watch.observe(host.current);watch.observe(topbar.current)
  measure()
  document.fonts.ready.then(()=>{
   if(!pm.current)return
   setFonts(true)
  })
  const click=e=>{
    if(!e.target.closest('.ms-pop,.ms-top,.ms-insert,.ms-num,.ms-entry,.ms-addform,.ms-find')){
     callbacks.current.dismiss()
    }
  }
  document.addEventListener('pointerdown',click)
  return ()=>{watch.disconnect();v.destroy();pm.current=null;document.removeEventListener('pointerdown',click)}
 },[])
 useLayoutEffect(()=>{
  const v=pm.current
  if(!v)return
  const check=!!writing.settings?.spellcheck
  const attributes={...v.props.attributes,'aria-label':t.doc,spellcheck:String(check),lang:cn&&!check?'zh-CN':'en'}
  if(writing.settings)attributes.autocorrect='off'
  v.setProps({attributes})
 },[t,writing.settings?.spellcheck])
 useLayoutEffect(()=>{
  if(!pm.current)return
  paginate(layout(val.doc,pm.current.dom,zoom,width,font,wideText))
 },[val.doc,zoom,font,width,fonts,script.style.font,slot,read,body])
 useLayoutEffect(()=>{
  if(!view||!pages||!body||!paper.current)return
  const coords=view.coordsAtPos(val.selection.head)
  const sheet=onScreen()
  setCursor((coords.top+coords.bottom-2*sheet.top)/2/zoom)
  if(last.current!==val.doc && focus && !composing.current)ensure()
  last.current=val.doc
 },[val,pages,body,focus,zoom])
 useLayoutEffect(()=>{
  if(!pm.current)return
  const v=pm.current
  const select=(e)=>{
   if(read)return
   const node=e.target.closest('p[data-kind="slide"]')
   if(node){
    const idx=Array.prototype.indexOf.call(v.dom.children,node)
    const b=pages?.blocks[idx]
    const rc=node.getBoundingClientRect()
    if(!b?.label)return
    // Read the true start of the editable title. A centered or right-aligned
    // heading moves the SLIDE prefix away from the paragraph's left boundary.
    const start=v.coordsAtPos(b.pos+1)
    const slugWidth=.63*font*zoom*node.dataset.slug.length
    const slugEnd=start.left>rc.left+2 ? start.left : rc.left+slugWidth
    if(e.clientX>=slugEnd-slugWidth-2 && e.clientX<=slugEnd && e.clientY<=start.bottom){
      e.preventDefault();triggerNum(b,rc)
    }
   }
  }
  v.dom.addEventListener('mousedown',select,true)
  return ()=>v.dom.removeEventListener('mousedown',select,true)
 },[pages,read,zoom])
 useEffect(()=>{
   if(init.desktop)return
   if(!mounted.current){mounted.current=true;return}
   const timer=setTimeout(()=>{
    const snap=snapshot(slots,slot,val,library,locale)
    const raw=JSON.stringify(snap)
    if(raw===sent.current)return
    sent.current=raw
    if(window.openai?.setWidgetState){
      if(new Blob([raw]).size<15700)
        window.openai.setWidgetState({modelContent:null,privateContent:snap}).catch(()=>{})
    }else{
      try{sessionStorage.setItem(oldKey,raw)}catch{}
    }
   },260)
   return ()=>clearTimeout(timer)
 },[slot,slots,library,locale,val.doc,val.selection.head])
 useEffect(()=>{
  if(init.desktop)return
  function restore(e) {
    const s=e.detail?.globals?.widgetState?.privateContent
    if(!s||!pm.current||composing.current)return
    const raw=JSON.stringify(s)
    if(raw===sent.current||pm.current.hasFocus())return
    let restored
    try{restored=validateWorkspace(s)}catch{return}
    sent.current=raw
    const incoming=restored.scripts.map(d=>fresh(d))
    if(!incoming.length)incoming.push(fresh())
    const next=incoming[restored.slot].state
    dismiss()
    pm.current.updateState(next)
    setVal(next);setSlots(incoming);setSlot(restored.slot);setLocale(restored.locale);setLibrary(restored.library)
  }
  window.addEventListener('openai:set_globals',restore)
  return ()=>window.removeEventListener('openai:set_globals',restore)
 },[])
 function keyRoot(e){
   if(e.nativeEvent.isComposing||e.keyCode===229||composing.current||e.defaultPrevented)return
   if(e.key==='Escape'){
     if(num||popup||slash||offer)resume()
     else if(cover)setEditCover(false)
     else if(read)setView(false)
     else if(fmt){setFmt(false);resume()}
     else if(side)closeLibrary()
     else if(e.target===name.current)resume()
   }
   if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='f'&&body){e.preventDefault();toggleBar()}
 }
 useEffect(()=>{
  if(!init.desktop)return
  document.title=(home?t.scripts:title)+' · SlideActor'
  document.documentElement.lang=cn?'zh-CN':'en'
 },[title,cn,home])
 useEffect(()=>{
  if(!init.desktop)return
  const prepare=()=>{if(!callbacks.current.home)flushSync(()=>setPrinting(true))}
  const clear=()=>setPrinting(false)
  const shortcut=e=>{
    if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&!e.isComposing&&e.key.toLowerCase()==='s'){
      e.preventDefault()
      if(!e.repeat&&!callbacks.current.home)callbacks.current.download()
    }
  }
  window.addEventListener('beforeprint',prepare)
  window.addEventListener('afterprint',clear)
  window.addEventListener('keydown',shortcut)
  return ()=>{
    window.removeEventListener('beforeprint',prepare)
    window.removeEventListener('afterprint',clear)
    window.removeEventListener('keydown',shortcut)
  }
 },[])
 useEffect(()=>{
  if(!['opened','merged','importedAll'].includes(notice))return
  const timer=setTimeout(()=>setNotice(''),3500)
  return ()=>clearTimeout(timer)
 },[notice])
 const workspace=()=>snapshot(slots,slot,pm.current.state,library,locale,nav.layout)
 function prepareLibrary(incoming){
   return {...mergeShelves(workspace(),writing.settings,incoming),incoming}
 }
 function importLibrary(plan){
   const {workspace:from}=plan.incoming
   const incoming=plan.added.map(i=>fresh(from.scripts[i],from.shelf.entries[i]))
   if(incoming.length){
     if(!slots.length){
       // Do not save the empty editor over the first imported manuscript.
       const next=incoming[from.slot]
       pm.current.updateState(next.state)
       setSlot(from.slot)
       setVal(next.state)
     }
     setSlots(old=>[...old,...incoming])
   }
   setLibrary(plan.library)
   const rulesSaved=!plan.rules||writing.update(plan.settings)
   navigate({order:'modified'})
   setNotice(rulesSaved?'importedAll':'partial')
 }
 async function download(kind){
  dismiss()
  try{
    const current=pm.current.state
    const filename=title.replace(/[\\/:*?"<>|\u0000-\u001f]/gu,'-').slice(0,72)
    const text=kind==='text',phrases=kind==='library'
    let body,name
    if(kind==='notices'&&native){
      const file=await fetch('/third-party-notices.txt')
      if(!file.ok)throw Error('Notices unavailable')
      body=await file.text()
      if(!body.startsWith('SlideActor'))throw Error('Invalid notices')
      name='SlideActor-Notices.txt'
    }else if(kind==='all'){
      body=packLibrary(workspace(),writing.settings)
      name='SlideActor-'+new Date().toISOString().slice(0,10)+'.slideactor-backup'
    }else{
      body=text?'\uFEFF'+plainText(current,title):phrases?exportLibrary(library):exportScript(script,current)
      name=phrases?'SlideActor-phrasebook.json':filename+(text?'.txt':'.slideactor')
    }
    if(native){
      await native.invoke('export_file',{body,name})
      return
    }
    const url=URL.createObjectURL(new Blob([body],{type:text?'text/plain;charset=utf-8':'application/json;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url
    a.download=name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
  }catch{setNotice('downloadError')}
 }
 async function readFile(e,phrases=false){
  const input=e.currentTarget,file=input.files?.[0]
  input.value=''
  if(!file)return
  try{
    const raw=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())
    if(phrases)callbacks.current.merge(raw)
    else callbacks.current.changeDoc(-1,importScript(raw))
    setNotice(phrases?'merged':'opened')
  }catch{setNotice('importError')}
 }
 const files=init.desktop ? {
  open:()=>{dismiss();filePicker.current.click()},
  editable:()=>download('editable'),text:()=>download('text'),
  savePhrases:()=>download('library'),loadPhrases:()=>libraryPicker.current.click(),
  print:()=>{
    dismiss()
    try {window.print()}catch{setNotice('printError')}
  }
 } : null
 function scan(e){
  if(e.pointerType!=='mouse'||!pages||slash||num||!body||e.target.closest('.ms-insert'))return
  const rect=onScreen()
  if(e.clientX>rect.left+width*zoom*.17){if(hoverLine!==null)setHoverLine(null);return}
  const y=(e.clientY-rect.top)/zoom
  const b=pages.blocks.find(b=>y>=b.top-8&&y<=b.top+b.height+8)
  if(b&&b.index!==hoverLine)setHoverLine(b.index)
 }
 const hot=hoverLine!=null&&pages?.blocks[hoverLine]
 const addTop=hot&&hoverLine!==here?hot.top+hot.height/2:cursor
 const tag=popup==='lang'
 const titleWidth=compact((size.h-size.toolbar-54)*17/22,300,650)
 const brand=<><SlideActorMark className="sa-mark"/><strong>SlideActor</strong></>
 return <><div ref={host} className={'ms-shell'+(read?' ms-reading':'')+(compactMode?' ms-small':'')+(cn?' ms-cn':'')} lang={cn?'zh-CN':'en'} onKeyDown={keyRoot} style={{'--drawer':libraryWidth+'px','--gutter':gap+'px','--titleWidth':Math.min(titleWidth,Math.max(300,size.w-268))+'px','--smallTitleWidth':Math.max(240,titleWidth-36)+'px'}}>
  {files&&<>
   <input type="file" ref={filePicker} hidden aria-label={t.openFile} accept=".slideactor,.myscript,.json" onChange={e=>readFile(e)}/>
   <input type="file" ref={libraryPicker} hidden aria-label={t.loadPhrases} accept=".json" onChange={e=>readFile(e,true)}/>
  </>}
  <header className={'ms-top'+(home?' hm-header':'')} ref={topbar} onMouseDown={stay}>
   <div className="ms-project">
    {home?<div className="ms-brand hm-brand">{brand}</div>:
      <Btn cls="ms-brand" label={files?t.start:t.file} onClick={files?goHome:()=>{dismiss();setPopup(popup==='files'?'':'files')}}>{brand}</Btn>}
    {!home&&<>
    <span className="ms-path">/</span>
    <input className="ms-title" aria-label={t.title} placeholder={t.untitled} value={script.title} maxLength={128} ref={name}
      style={{width:Math.max(12,script.title.replace(/[^\x00-\x7f]/gu,'xx').length+2)+'ch'}} onChange={e=>patch({title:e.target.value})} onFocus={()=>{setFmt(false);dismiss()}}
      onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing&&e.keyCode!==229){e.preventDefault();if(cover)turnPage('body');else if(read)setView(false);else{resume();ensure()}}}}/>
    </>}
    {files&&<span className="ms-save" data-status={save.status} role="status" title={save.failed?t[save.status]:t.storageHint}>
     {save.failed?<AlertCircle/>:save.status==='saved'?<Check/>:<i/>}
     <span>{save.failed?t.unsaved:save.status==='saved'?t.local:t.saving}</span>
    </span>}
   </div>
   {!home&&<div className="ms-switch" role="group" aria-label={t.mode}>
    {files&&!read&&<Btn label={t.coverPage} on={cover} onClick={()=>{if(!cover)turnPage('cover')}}><Book/></Btn>}
    <Btn label={read?t.back:t.write} on={body} onClick={()=>read?setView(false):cover?turnPage('body'):resume()}><File/></Btn>
    <Btn label={t.read} on={read} onClick={()=>setView(!read)}><Columns2/></Btn>
    {read&&<><i className="ms-sep"/><Choose label={t.zoom} value={scale} change={setScale} cls="ms-zoom" values={[['fit',t.fit],['60','60%'],['75','75%'],['85','85%'],['100','100%'],['125','125%']]}><span>{Math.round(scaleVal*100)}%</span></Choose></>}
   </div>}
   <div className="ms-actions">
    {home&&<Btn cls="ms-archive" label={t.storage} onClick={()=>{dismiss();setPopup(popup==='storage'?'':'storage')}}><Archive/><span>{t.storage}</span></Btn>}
    {cover&&<Btn label={editCover?t.done:t.editCover} cls="hm-edit" onClick={()=>{dismiss();setEditCover(!editCover);if(editCover)document.activeElement?.blur()}}>
     {editCover?<Check/>:<SquarePen/>}<span>{editCover?t.done:t.editCover}</span></Btn>}
    {body&&<Btn label={t.tools} on={fmt} onClick={toggleBar} cls="ms-tools"><LetterText/><span>{t.tools}</span></Btn>}
    {(body||read&&script.page!=='cover')&&<Btn label={t.phrases} on={side} cls="ms-book" onClick={pickSidebar}><BookOpen/><span>{t.phrases}</span></Btn>}
    {!home&&<i className="ms-sep"/>}
    <Btn label={t.lang} cls="ms-locale" onClick={()=>{dismiss();setPopup(tag?'':'lang')}}>{cn?'中文':'EN'}<ChevronDown/></Btn>
    {!home&&<Btn label={t.more} onClick={()=>{dismiss();setPopup(popup==='more'?'':'more')}}><Ellipsis/></Btn>}
   </div>
   {tag&&<div className="ms-pop ms-list ms-lang">{[['en','English'],['zh','简体中文']].map(([id,label])=><Btn label={label} key={id} onClick={()=>{setLocale(id);resume()}}>{label}{locale===id&&<Check/>}</Btn>)}</div>}
   {(popup==='more'||popup==='files')&&<div className={popup}><FileMenu t={t} slot={slot} slots={slots} switchDoc={changeDoc} files={files} help={()=>setPopup('help')} writing={()=>setPopup('writing')}/></div>}
   {popup==='writing'&&<WritingPanel t={t} cn={cn} writing={writing} close={resume}/>}
   {(popup==='storage'||popup==='recover')&&<StoragePanel t={t} native={native} close={resume} download={download}
      prepare={prepareLibrary} merge={importLibrary} fail={setNotice} recover={popup==='recover'?save.recover:null}/>}
   {popup==='help'&&<Guide t={t} close={resume}/>}
  </header>
  {save.failed&&<div role="alert" className="ms-banner ms-warning">
    <AlertCircle/><span>{t[save.status]}</span>
    {native&&['recovered','damaged'].includes(save.status)&&<Btn label={t.restore} onClick={()=>{dismiss();setPopup('recover')}}>{t.restore}</Btn>}
    {save.status==='failed'&&<Btn label={t.retry} onClick={save.retry}>{t.retry}</Btn>}
    {home&&<Btn label={t.exportAll} onClick={()=>download('all')}>{t.exportAll}</Btn>}
    {!home&&<Btn label={t.editable} onClick={files.editable}>{t.editable}</Btn>}
    <Btn label={t.savePhrases} onClick={files.savePhrases}>{t.savePhrases}</Btn>
  </div>}
  {notice&&<div role="status" className="ms-banner"><span>{t[notice]}</span><Btn label={t.close} onClick={()=>setNotice('')}><X/></Btn></div>}
  <div className="ms-body">
   {home&&<Home t={t} locale={locale} slots={slots} active={slot} nav={nav} update={navigate} select={changeDoc} open={files.open} saved={save.status==='saved'}/>}
   {cover&&<TitlePage key={slot} t={t} item={script} edit={editCover} setEdit={setEditCover} update={patch} toBody={()=>turnPage('body')}/>}
   <section className={'ms-desk'+(home||cover?' hm-behind':'')} inert={home||cover} aria-hidden={home||cover} ref={pane} onPointerMove={scan} onPointerLeave={()=>setHoverLine(null)}
    onWheel={()=>{if(slash||num||offer)dismiss()}} onScroll={()=>{if(num)setNum(null);if(offer)setOffer(null);if(hoverLine!=null)setHoverLine(null)}}>
    <div className={'ms-holder'+(read?' ms-hidden':'')+(wideText?' ms-zoomed':'')} aria-hidden={read} inert={read}>
     <div className="ms-write" ref={paper} style={{...typography,width,zoom,height:pages?.extent||HEIGHT}}>
      <style>{(pages?.css||'') + (!val.selection.$from.parent.textContent && val.selection.$from.parent.attrs.kind!=='slide' ? '#ms-studio .ms-write .ProseMirror>p:nth-child('+(here+1)+'):after{content:var(--hint)}' : '')}</style>
      {pages?.pages.map(p=><div key={p.page} className="ms-sheet" style={{top:p.y,height:p.height}} onClick={e=>{
       if(e.target!==e.currentTarget||!view)return
       const row=p.rows.at(-1)
       if(!row)return
       jump(view,row.pos+row.node.nodeSize-1)
      }}><Cover page={p} title={title} label={script.cover.draft} edit={()=>{name.current.focus();name.current.select()}}/></div>)}
      <div className="ms-manuscript" ref={editor}/>
      {pages?.blocks.map(b=>b.turn?<SlideTurn key={b.pos} row={b} offset={b.top-b.y}/>:null)}
      {pages?.blocks.map(b=>b.label?<Numbers key={b.pos} t={t} row={b} y={b.top} onEdit={triggerNum}/>:null)}
      {addTop!=null&&<Btn label={t.insert} cls={'ms-insert'+(hoverLine!=null||focus?' active':'')} style={{top:addTop,left:compactMode?'1px':-Math.min(38,(space/zoom-width)/2-8)+'px'}} onMouseDown={stay} onClick={()=>launchInsert(hoverLine)}><CirclePlus/></Btn>}
     </div>
    </div>
    {read&&pages&&<Preview sheets={pages.pages} t={t} scale={scaleVal} style={typography} title={title} script={script} go={pos=>setView(false,pos)}/>}
   </section>
   {side&&!read&&<>{!wideLibrary&&<button type="button" className="ms-scrim" aria-label={t.back} onClick={closeLibrary}/>}
    <Library t={t} library={library} setLibrary={setLibrary} pick={choose} close={closeLibrary} cn={cn} files={files} before={val.selection.$from.parent.textContent.slice(0,val.selection.$from.parentOffset)}/></>}
   {fmt&&!read&&view&&<div className="ms-float" ref={toolbar} style={{right:side&&wideLibrary?libraryWidth:0}}><FormatBar t={t} view={view} style={script.style} setStyle={style=>patch({style})} close={()=>{setFmt(false);resume()}}/></div>}
  </div>
  {num&&<Numpad key={num.pos} t={t} target={num} set={v=>{numberAt(view,num.pos,v);dismiss()}} close={resume}/>}
  {offer?.at&&offer.state===val&&!slash&&body&&<button type="button" className="ms-pop ms-offer cursor-interaction"
    style={offer.at} onMouseDown={stay} onClick={()=>{acceptCorrection(view,offer);resume()}}>
    <span>{offer.word}</span> → {offer.value}
  </button>}
  {slash?.at&&<Slash data={slash} t={t} cn={cn} pick={choose} hover={index=>{if(slash===liveMenu.current)setSlash({...slash,index})}}/>}
 </div>
 {printing&&<PrintScript doc={val.doc} title={title} style={script.style} cn={cn}/>}</>
}
