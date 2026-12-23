import React,{useMemo,useRef,useState} from 'react'
import {ArrowRight,ArrowDownWideNarrow,ChevronDown,FileText,FolderOpen,LayoutGrid,List,Plus,Search,X} from 'lucide-react'
import {Btn,Choose} from './ui'
import {resumeLabel,scriptRows} from './start'

function edited(stamp,t,lang){
 const when=new Date(stamp)
 const today=new Date(),yesterday=new Date()
 yesterday.setDate(today.getDate()-1)
 const sameDay=day=>day.toDateString()===when.toDateString()
 if(sameDay(today))return t.today
 if(sameDay(yesterday))return t.yesterday
 return when.toLocaleDateString(lang==='zh'?'zh-CN':'en-US',{month:'short',day:'numeric',year:'numeric'})
}

export function CoverText({item,t}){
 const {by,author,occasion,draft,date}=item.cover
 return <div className="hm-covertext">
   <span className="hm-credits">
     <strong className="hm-manuscript-title">{item.title.trim()||t.untitled}</strong>
     {by&&author&&<span className="hm-by">{by}</span>}
     {author&&<b className="hm-byline">{author}</b>}
   </span>
   <span className="hm-imprint">
     <span>{occasion}</span><span>{[draft,date].filter(Boolean).join(' · ')}</span>
   </span>
 </div>
}

export function Home({t,locale,slots,active,nav,update,select,open,saved}){
 const [query,setQuery]=useState('')
 const search=useRef()
 const rows=useMemo(()=>scriptRows(slots,query,nav.order,t,active),[slots,query,nav.order,t,active])
 const list=nav.layout==='list'
 return <main className="hm-scroll">
  <div className="hm-library">
   <div className="hm-heading">
     <h1>{t.scripts}</h1>
     <div className="hm-start-items">
       <Btn label={t.openFile} cls="hm-open" onClick={open}><FolderOpen/>{t.openLocal}</Btn>
       <Btn label={t.blank} cls="hm-new" onClick={()=>select(-1)}><Plus/>{t.blank}</Btn>
     </div>
   </div>
   {slots.length>0&&<div className="hm-controls">
    <Choose cls="hm-sort" label={t.sort} value={nav.order} change={order=>update({order})} values={[['modified',t.recent],['title',t.byName]]}>
     <ArrowDownWideNarrow/><span>{nav.order==='modified'?t.recent:t.byName}</span>
    </Choose>
    <div className="hm-query">
     <Search/>
     <input ref={search} value={query} aria-label={t.findScript} placeholder={t.findScript} onChange={e=>setQuery(e.target.value)}
       onKeyDown={e=>{if(e.nativeEvent.isComposing)return
         if(e.key==='Escape')setQuery('')
         if(e.key==='Enter'&&e.keyCode!==229&&rows.length===1){e.preventDefault();select(rows[0].index)}
       }}/>
     {!!query&&<Btn label={t.clearSearch} onClick={()=>{setQuery('');search.current.focus()}}><X/></Btn>}
    </div>
    <div className="hm-views" role="group" aria-label={t.layout}>
     <Btn label={t.covers} on={!list} onClick={()=>update({layout:'covers'})}><LayoutGrid/></Btn>
     <Btn label={t.list} on={list} onClick={()=>update({layout:'list'})}><List/></Btn>
    </div>
   </div>}
   {!slots.length?<div className="hm-empty hm-first" role="status">
    <FileText aria-hidden="true"/><strong>{t.emptyShelf}</strong><span>{t.firstScript}</span>
   </div>:!rows.length?<div className="hm-empty" role="status"><Search/><span>{t.noneFound}</span></div>:
   <div className={list?'hm-list':'hm-grid'}>
    {list&&<div className="hm-heads"><span>{t.byName}</span><span>{t.byline}</span><span>{t.resumeAt}</span><span>{t.recent}</span></div>}
    {rows.map(({item,index,name})=>{
     const last=resumeLabel(item,t)
     const date=item.modified?edited(item.modified,t,locale):index===active?t.lastOpen:t.earlier
     return <button type="button" key={index} aria-label={name} className="hm-entry cursor-interaction" onClick={()=>select(index)}>
      {list?<><span className="hm-rowname"><FileText/><strong>{name}</strong></span>
       <span className="hm-author">{item.cover.author||'—'}</span><span className="hm-pos">{last}</span>
       <span className="hm-date">{date}</span><ArrowRight/></>:
       <><div aria-hidden="true" className="hm-thumbnail"><CoverText item={item} t={t}/></div>
         <strong className="hm-caption">{name}</strong><span className="hm-details">{date} <span>·</span> {last}</span></>}
     </button>
    })}
   </div>}
   {saved&&slots.length>0&&<p className="hm-storage-note">{t.shelfHint}</p>}
  </div>
 </main>
}

export function TitlePage({item,t,toBody,update,edit,setEdit}){
 const title=useRef()
 const labels={title:t.title,by:t.credit,author:t.byline,occasion:t.occasion,draft:t.edition,date:t.date}
 const {cover}=item
 const write=(key,value)=>update(key==='title'?{title:value}:{cover:{...cover,[key]:value}})
 const field=(key,cls='',max=64)=>{
  const value=key==='title'?item.title:cover[key]
  const hint=edit||key==='title'?labels[key]:''
  return <label className={'hm-field '+cls} data-copy={value||hint||' '}>
   <textarea rows={1} autoComplete="off" spellCheck={false} ref={key==='title'?title:null}
    aria-label={labels[key]} maxLength={max} placeholder={hint} value={value} onFocus={()=>setEdit(true)}
    onChange={e=>write(key,e.target.value.replace(/[\r\n]+/g,' '))}
    onKeyDown={e=>{
      if(e.nativeEvent.isComposing||e.keyCode===229)return
      if(e.key==='Escape') {e.stopPropagation();e.target.blur();setEdit(false)}
      if(e.key==='Enter'){
       e.preventDefault()
       const fields=Array.from(e.target.closest('.hm-page').querySelectorAll('textarea'))
       const next=fields[fields.indexOf(e.target)+1]
       if(next)next.focus({preventScroll:true})
       else {e.target.blur();setEdit(false)}
      }
    }}/>
  </label>
 }
 React.useLayoutEffect(()=>{
  if(edit && !title.current?.closest('.hm-page')?.contains(document.activeElement)){
   title.current?.focus({preventScroll:true});title.current?.select()
  }
 },[edit])
 return <div className="hm-stage" onPointerDown={e=>{if(!e.target.closest('.hm-field,button'))setEdit(false)}}>
   <div className={'hm-page'+(edit?' hm-editing':'')} aria-label={t.coverPage}>
    <div className="hm-covertext">
     <div className="hm-credits">
      {field('title','hm-manuscript-title',128)}{(edit||cover.author)&&field('by','hm-by',32)}{field('author','hm-byline')}
     </div>
     <div className="hm-imprint">
      {field('occasion')}
      <div className="hm-dates">{field('draft','',26)}{(edit||cover.draft&&cover.date)&&<span>·</span>}{field('date','',24)}</div>
     </div>
    </div>
   </div>
   <button className="hm-next cursor-interaction" type="button" onClick={toBody} aria-label={t.bodyPage}>
     {t.bodyPage}<span><ArrowRight/></span>
   </button>
 </div>
}
