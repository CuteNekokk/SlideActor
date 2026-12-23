import React, {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {AlignLeft, AlignCenter, AlignRight, AlignJustify, ArrowDownToLine, Bold, Check, ChevronDown, Clapperboard, CornerDownLeft, FilePlus2, FileText, Highlighter, Italic, MessageCircle, Plus, Redo2, RemoveFormatting, Search, Trash2, Underline, Undo2, X, Baseline, Keyboard, Projector} from 'lucide-react'
import {undoDepth, redoDepth} from 'prosemirror-history'
import {FolderOpen,Printer,Download,Upload,Flag,SpellCheck} from 'lucide-react'
import {active,apply,setType,options,types,alignments,paragraphFormat,setAlignment,families,sizes} from './manuscript'
export const copy={
 en:{
  writing:'Writing assistance',
  start:'Home',scripts:'My scripts',covers:'Cover view',list:'List view',layout:'Script view',
  coverPage:'Cover',bodyPage:'Script',editCover:'Edit cover',done:'Done',
  credit:'Credit',byline:'Author',occasion:'Course or event',edition:'Draft',date:'Date',
  findScript:'Search scripts',noneFound:'No matching scripts',sort:'Sort scripts',recent:'Last edited',
  emptyShelf:'No scripts yet',firstScript:'Create a new script or open a .slideactor file.',
  byName:'Title',openLocal:'Open',resumeAt:'Resume',today:'Today',yesterday:'Yesterday',clearSearch:'Clear search',
  earlier:'Earlier',lastOpen:'Last opened',shelfHint:'Drafts stay in this browser on this device. To take a copy elsewhere, open a script and choose More → Download .slideactor.',
  local:'Saved locally',saving:'Saving…',unsaved:'Not saved',retry:'Retry',
  storageHint:'Saved in this browser. Download an editable script before moving the app or clearing browser data.',
  failed:'Could not save in this browser. Download your changes before closing.',
  conflict:'The saved drafts changed in another tab. Download your changes and reopen the editor.',
  damaged:'Saved drafts could not be read. They are protected from overwriting. Download any new work before closing.',
  importError:'Could not open this file. Choose a valid SlideActor file of the right type. Your drafts are unchanged.',
  downloadError:'Download could not start. Check browser download permissions.',
  printError:'Could not open the print dialog. Try the browser’s Print command.',
  openFile:'Open .slideactor as new',editable:'Download .slideactor',print:'Print / Save as PDF',
  glossary:'Chinese keyword (optional)',savePhrases:'Export phrasebook',loadPhrases:'Merge phrasebook',
  merged:'Phrasebook imported. Existing entries kept.',opened:'Opened as a new script. Your other drafts are unchanged.',
  effects:{
   dialogue:'(Indented, left-aligned)', speaker:'(Centered, bold, uppercase)',
   cue:'(Deeper indent, left-aligned)', action:'(Wide column, left-aligned)',
   slide:'(Numbered, bold, uppercase)'
  },
  alignment:'Paragraph alignment',left:'Align left',center:'Center',right:'Align right',justify:'Justify',
  mixed:'Mixed',reapply:'Select the current style again to restore its default alignment.',
  write:'Write',read:'Two-page view',tools:'Toolbar',phrases:'Phrasebook',more:'More',title:'Script title',untitled:'Untitled script',draft:'First draft',
  insert:'Insert',add:'Add phrase',speech:'Spoken phrases',cues:'Stage cues',cue:'Stage cue',dialogue:'Dialogue',speaker:'Speaker',action:'Action',slide:'Slide heading',entry:'Phrase',find:'Find a phrase',word:'New phrase',close:'Close',remove:'Remove',no:'No matches',searchHint:'Search in English or Chinese',results:'Matches',
  number:'Slide number',set:'Set',auto:'Auto',fixed:'Manually numbered',reset:'Automatic numbering',invalid:'Choose a number from 1 to 9999.',lang:'Interface language',file:'Scripts',blank:'New script',mine:'My draft',export:'Download text',undo:'Undo',redo:'Redo',bold:'Bold',italic:'Italic',underline:'Underline',clear:'Clear formatting',ink:'Text color',fill:'Highlight',font:'Script font',size:'Script size',style:'Paragraph style',normal:'Default',fit:'Fit',zoom:'Page zoom',help:'Writing shortcuts',open:'Open toolbar',hint:'Start writing, or type / to insert',heading:'Slide title',author:'Speaker name',speak:'Spoken phrase',dup:'That phrase is already in your list.',bad:'Enter a phrase first.',intro:'Start writing',pin:'Edit slide number',scroll:'Double-click a paragraph to edit',saved:'Text downloaded',mode:'Page view',back:'Back to writing',newcue:'Stage direction',doc:'Script',moreTips:'Use the arrow keys and Enter to insert.',examples:'More phrases',return:'New paragraph',force:'Line break',exit:'Exit reading or close menus',addline:'Write here',defaults:'Reset',show:'Browse all phrases',less:'Show favorites',manual:'Manual',typing:'The toolbar hides as you type.'
 },
 zh:{
  writing:'写作辅助',
  start:'开始页',scripts:'我的稿件',covers:'封面视图',list:'列表视图',layout:'稿件视图',
  coverPage:'封面',bodyPage:'正文',editCover:'编辑封面',done:'完成',
  credit:'署名用语',byline:'作者',occasion:'课程或场合',edition:'稿次',date:'日期',
  findScript:'搜索稿件',noneFound:'没有匹配的稿件',sort:'稿件排序',recent:'最近编辑',
  emptyShelf:'还没有稿件',firstScript:'新建一篇讲稿，或打开已有的 .slideactor 文件。',
  byName:'标题',openLocal:'打开',resumeAt:'上次位置',today:'今天',yesterday:'昨天',clearSearch:'清空搜索',
  earlier:'较早',lastOpen:'上次打开',shelfHint:'稿件保存在本机的当前浏览器。换设备或移动编辑器前，请打开稿件，选择「更多 → 下载可编辑稿件」。',
  local:'已存本地',saving:'保存中…',unsaved:'未保存',retry:'重试',
  storageHint:'自动保存在此浏览器。移动编辑器或清理浏览器数据前，请下载可编辑稿件。',
  failed:'浏览器保存失败，请在关闭前下载改动过的稿件或词库。',
  conflict:'其他标签页已更改本地稿件。请先下载这里的改动，再重新打开编辑器。',
  damaged:'无法读取本地稿件，已保留原数据。请在关闭前下载新写的内容。',
  importError:'文件类型不符、内容损坏或版本不支持。原稿和词库均已保留。',
  downloadError:'无法开始下载，请检查浏览器的下载权限。',
  printError:'无法打开打印窗口，请使用浏览器的打印菜单。',
  openFile:'导入为新稿 (.slideactor)',editable:'下载可编辑稿件 (.slideactor)',print:'打印 / 另存为 PDF',
  glossary:'中文关键词（选填）',savePhrases:'导出个人词库',loadPhrases:'合并个人词库',
  merged:'词库已导入，原词条已保留。',opened:'已作为新稿打开，原稿已保留。',
  effects:{
   dialogue:'（两侧缩进、左对齐）', speaker:'（居中、加粗、英文大写）',
   cue:'（加深缩进、左对齐）', action:'（宽栏、左对齐）',
   slide:'（自动编号、加粗、英文大写）'
  },
  alignment:'段落对齐',left:'左对齐',center:'居中',right:'右对齐',justify:'两端对齐',
  mixed:'多种样式',reapply:'重新选择当前样式可恢复默认对齐方式。',
  write:'写稿',read:'双页通读',tools:'工具栏',phrases:'词库',more:'更多',title:'讲稿标题',untitled:'未命名讲稿',draft:'初稿',
  insert:'插入',add:'添加词条',speech:'口语表达',cues:'动作提示',cue:'动作提示',dialogue:'台词',speaker:'讲者',action:'动作说明',slide:'幻灯片标题',entry:'词条',find:'搜索中文或英文',word:'新词条',close:'关闭',remove:'移除',no:'没有匹配项',searchHint:'可用中英文检索',results:'搜索结果',
  number:'幻灯片编号',set:'确定',auto:'自动',fixed:'手动编号',reset:'恢复自动编号',invalid:'请输入 1 到 9999 之间的数字。',lang:'界面语言',file:'讲稿',blank:'新建讲稿',mine:'我的讲稿',export:'下载纯文本',undo:'撤销',redo:'重做',bold:'加粗',italic:'斜体',underline:'下划线',clear:'清除格式',ink:'文字颜色',fill:'高亮颜色',font:'讲稿字体',size:'讲稿字号',style:'段落样式',normal:'默认',fit:'适应窗口',zoom:'页面缩放',help:'写稿快捷键',open:'展开工具栏',hint:'直接写稿，或输入 / 插入内容',heading:'幻灯片标题',author:'讲者姓名',speak:'口语表达',dup:'词库中已有该词条。',bad:'请先填写词条。',intro:'开始写稿',pin:'修改幻灯片编号',scroll:'双击段落返回编辑',saved:'已下载纯文本',mode:'页面视图',back:'返回写稿',newcue:'动作说明',doc:'讲稿',moreTips:'用方向键选择，回车插入。',examples:'更多表达',return:'另起一段',force:'换行',exit:'退出通读或关闭菜单',addline:'在这里写稿',defaults:'重置',show:'浏览全部表达',less:'只看常用',manual:'手动',typing:'输入文字时会自动收起工具栏。'
 }}
export function Btn({label,children,on,cls='',...rest}) {
 return <button type="button" className={'ms-btn cursor-interaction '+cls} title={label} aria-label={label} aria-pressed={on} {...rest}>{children}</button>
}
export const stay=e=>{if(e.target.closest('button')) e.preventDefault()}
export function Choose({label,value,values,change,cls='',children}){
 return <label className={'ms-choose '+cls} title={label}>
   {children||<span>{values.find(o=>o[0]===value)?.[1]||value}</span>}<ChevronDown size={14}/>
   <select aria-label={label} value={value} onChange={e=>change(e.target.value)}>{values.map(([k,text])=><option key={k} value={k}>{text}</option>)}</select>
 </label>
}
const paints={
 paperInk:['#141414','#586069','#a32c28','#8e5118','#136349','#215eae','#7547ac'],
 paperFill:['#e4e5e8','#fff0a6','#ffc8c1','#ffdaac','#bcead0','#cbe4ff','#e2d5ff']
}
const alignmentIcons={left:AlignLeft,center:AlignCenter,right:AlignRight,justify:AlignJustify}
function ParagraphMenu({t,view,format,open,toggle}){
 const anchor=useRef(null)
 const list=useRef(null)
 const {kind,firstSlideOnly}=format
 const label=kind?t[kind]:t.mixed
 useLayoutEffect(()=>{
   if(!open || !list.current)return
   const menu=list.current
   const chosen=menu.querySelector('[aria-checked=true]')||menu.querySelector('button:enabled')
   chosen?.focus({preventScroll:true})
   const away=e=>{if(!anchor.current?.contains(e.target))toggle(false)}
   document.addEventListener('pointerdown',away,true)
   return ()=>document.removeEventListener('pointerdown',away,true)
 },[open])
 function key(e){
   if(!open){
     if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();toggle(true)}
     return
   }
   if(e.key==='Escape'){
     e.stopPropagation();e.preventDefault();toggle(false);view.focus()
   }else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
     e.preventDefault()
     const items=Array.from(list.current.querySelectorAll('button:enabled'))
     const step=e.key==='ArrowDown'?1:-1
     const next=e.key==='Home'?0:e.key==='End'?items.length-1:(items.indexOf(e.target)+step+items.length)%items.length
     items[next]?.focus({preventScroll:true})
   }
 }
 return <div className="ms-presets" ref={anchor} onKeyDown={key}
   onBlur={e=>{if(open && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))toggle(false)}}>
  <button type="button" className="ms-choose ms-paragraph cursor-interaction" aria-label={t.style}
    title={kind?label+' '+t.effects[kind]:t.style} aria-expanded={open} aria-haspopup="menu" aria-controls={open?'ms-preset-list':undefined}
    onClick={()=>{toggle(!open);if(open)view.focus()}}>
   <span>{label}</span><ChevronDown/>
  </button>
   {open&&<div ref={list} id="ms-preset-list" className="ms-pop ms-preset-list" role="menu" aria-label={t.style}>
   {types.map(k=><button type="button" role="menuitemradio" className="ms-preset-option cursor-interaction" key={k}
     disabled={firstSlideOnly&&k!=='slide'} aria-checked={kind===k} title={kind===k?t.reapply:undefined}
     onClick={()=>{toggle(false);setType(view,k)}}>
     <span>{t[k]}<span className="ms-effect">{t.effects[k]}</span></span>
     {kind===k&&<Check/>}
   </button>)}
  </div>}
 </div>
}
export function FormatBar({t,view,style,setStyle,close}) {
 const [pop,setPop]=useState('')
 const {state}=view
 const format=paragraphFormat(state)
 const execute=(cmd,v)=>{apply(view,cmd,v);setPop('')}
 const set=(patch)=>{setStyle({...style,...patch});view.focus();setPop('')}
 const action=(cmd,icon,disabled,on)=><Btn key={cmd} on={on} disabled={disabled} label={t[cmd]} onClick={()=>execute(cmd)}>{icon}</Btn>
 return <div className="ms-format ms-pop" role="toolbar" aria-label={t.tools} onMouseDown={stay} onPointerDown={e=>{if(!e.target.closest('.ms-paint,.ms-presets'))setPop('')}}>
   <div className="ms-cluster">
    {action('undo',<Undo2/>,!undoDepth(state))}
    {action('redo',<Redo2/>,!redoDepth(state))}
   </div>
   <i className="ms-sep"/>
   <ParagraphMenu t={t} view={view} format={format} open={pop==='style'} toggle={v=>setPop(v?'style':'')}/>
   <i className="ms-sep"/>
   <div className="ms-cluster">
    <Choose value={style.font} values={Object.keys(families).map(k=>[k,k])} label={t.font} change={font=>set({font})} cls="ms-font"/>
    <Choose value={String(style.size)} values={sizes.map(n=>[String(n),String(n)])} label={t.size} change={v=>set({size:Number(v)})} cls="ms-size"/>
   </div>
   <i className="ms-sep"/>
   <div className="ms-cluster">
    {action('bold',<Bold/>,false,!!active(state,'bold'))}
    {action('italic',<Italic/>,false,!!active(state,'italic'))}
    {action('underline',<Underline/>,false,!!active(state,'underline'))}
   </div>
   <i className="ms-sep"/>
   <div className="ms-cluster ms-alignment" role="group" aria-label={t.alignment}>
    {alignments.map(a=>{
      const Icon=alignmentIcons[a]
      return <Btn key={a} label={t[a]} on={format.align===a} onClick={()=>setAlignment(view,a)}><Icon/></Btn>
    })}
   </div>
   <i className="ms-sep"/>
   <div className="ms-cluster">
    {['paperInk','paperFill'].map((id,k)=><div className="ms-paint" key={id}>
      <Btn label={k?t.fill:t.ink} on={pop===id} onClick={()=>setPop(pop===id?'':id)}>{k?<Highlighter/>:<Baseline/>}</Btn>
      {pop===id && <div className="ms-pop ms-swatches">
        <div>{k?t.fill:t.ink}</div>
        <div className="ms-cluster">{paints[id].map(c=><Btn key={c} label={(k?t.fill:t.ink)+' '+c} onClick={()=>execute(id,c)}><span style={{backgroundColor:c}}/></Btn>)}</div>
        <Btn label={t.normal} onClick={()=>execute(id,null)}><RemoveFormatting/>{t.normal}</Btn>
      </div>}
    </div>)}
    {action('clear',<RemoveFormatting/>)}
   </div>
   <i className="ms-sep"/><Btn label={t.close} onClick={close}><X/></Btn>
 </div>
}
export function KindIcon({kind}) {
 if(kind==='ending')return <Flag/>
 return kind==='phrase'?<MessageCircle/>:kind==='slide'?<Projector/>:<Clapperboard/>
}
function Entry({entry,active,t,pick,remove,showGloss}) {
 return <div className={'ms-entry'+(active?' ms-active':'')}>
   <button type="button" className="ms-entry-btn cursor-interaction" onClick={()=>pick(entry)}>
    <KindIcon kind={entry.kind}/><span>{entry.en}{showGloss && entry.zh && <small>{entry.zh}</small>}</span>
    <CornerDownLeft className="ms-enter"/>
   </button>
   {remove&&<Btn cls="ms-remove" label={t.remove+' '+entry.en} onClick={remove}><Trash2/></Btn>}
 </div>
}
export function Library({t,library,setLibrary,close,pick,before,cn,files}){
 const [text,query]=useState('')
 const [adding,add]=useState(false)
 const [entry,edit]=useState('')
 const [gloss,setGloss]=useState('')
 const [kind,role]=useState('phrase')
 const [err,error]=useState('')
 const [selected,choose]=useState(-1)
 const box=useRef()
 const hits=options(text,before,library,true)
 const groups=text.trim() ? [[t.results,hits]] : [[t.speech,hits.filter(i=>i.kind==='phrase')],[t.cues,hits.filter(i=>i.kind==='cue')]]
 const rows=groups.flatMap(g=>g[1])
 function submit(e){
   e.preventDefault()
   const word=entry.trim().replace(/^[【(]|[】)]$/g,'').trim()
   if(!word)return error(t.bad)
   if(library.some(p=>p.en.toLowerCase()===word.toLowerCase()&&p.kind===kind))return error(t.dup)
   setLibrary([...library,{id:'local-'+Date.now(),en:word,kind,zh:gloss.trim()}])
   add(false);edit('');setGloss('');query('');error('');choose(-1)
 }
 function searchKey(e){
  if(e.nativeEvent.isComposing||e.keyCode===229||!rows.length)return
  if(e.key==='Enter'){e.preventDefault();pick(rows[selected]||rows[0])}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   const i=(selected<0?(e.key==='ArrowDown'?0:rows.length-1):(selected+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length)
   choose(i)
   box.current.querySelectorAll('.ms-entry')[i]?.scrollIntoView({block:'nearest'})
  }
 }
 return <aside className="ms-library" aria-label={t.phrases} onMouseDown={stay}>
   <div className="ms-heading"><h2>{t.phrases}</h2><Btn label={t.close} onClick={close}><X/></Btn></div>
   <div className="ms-find"><Search/><input type="text" autoComplete="off" placeholder={t.find} aria-label={t.find} value={text} onChange={e=>{query(e.target.value);choose(-1);box.current.scrollTop=0}} onKeyDown={searchKey}/>{text&&<Btn label={t.clear} onClick={()=>{query('');choose(-1)}}><X/></Btn>}</div>
   <div className="ms-rows" ref={box}>
    {groups.map(([label,list])=><section key={label}>
     <h3>{label}</h3>
     {list.map(p=><Entry key={p.id} entry={p} active={rows.indexOf(p)===selected} pick={item=>{choose(rows.indexOf(item));pick(item)}} t={t} showGloss={cn&&!!text.trim()}
       remove={library.includes(p)?()=>{setLibrary(library.filter(val=>val.id!==p.id));choose(-1)}:null}/>)}
     {!list.length&&<p className="ms-nothing">{t.no}</p>}
    </section>)}
    {!adding&&<Btn cls="ms-add" label={t.add} onClick={()=>{add(true);error('')}}><Plus/>{t.add}</Btn>}
   </div>
   {!adding&&files&&<div className="ms-library-files">
    <Btn label={t.loadPhrases} onClick={files.loadPhrases}><Upload/>{t.loadPhrases}</Btn>
    <Btn label={t.savePhrases} onClick={files.savePhrases}><Download/>{t.savePhrases}</Btn>
   </div>}
   {adding&&<form className="ms-addform" onSubmit={submit}>
     <div className="ms-heading"><strong>{t.add}</strong><Btn label={t.close} onClick={()=>add(false)}><X/></Btn></div>
     <Choose label={t.style} value={kind} change={role} values={[['phrase',t.speak],['cue',t.cue]]}/>
     <input autoFocus aria-label={t.word} placeholder={kind==='phrase'?'Well...':'Smile'} value={entry} maxLength={100} onChange={e=>{edit(e.target.value);error('')}}/>
     <input aria-label={t.glossary} placeholder={t.glossary} value={gloss} maxLength={60} onChange={e=>setGloss(e.target.value)}/>
     {err&&<small role="alert">{err}</small>}<button type="submit" className="ms-btn ms-primary cursor-interaction">{t.add}</button>
   </form>}
 </aside>
}
export function Numpad({t,target,set,close}){
 const [value,change]=useState(String(target.label))
 const [err,error]=useState(false)
 return <form className="ms-numpad ms-pop" style={target.at} onMouseDown={stay} onSubmit={e=>{
  e.preventDefault()
  if(!/^\d{1,4}$/.test(value)||Number(value)<1)return error(true)
  set(Number(value))
 }}>
   <div className="ms-heading"><b>{t.number}</b><Btn label={t.close} onClick={close}><X/></Btn></div>
   <div className="ms-cluster"><input autoFocus onFocus={e=>e.target.select()} value={value} aria-label={t.number} inputMode="numeric" onChange={e=>{change(e.target.value);error(false)}}/>
    <button type="submit" className="ms-btn ms-primary cursor-interaction">{t.set}</button>
    <Btn label={t.auto} onClick={()=>set(null)}>{t.auto}</Btn></div>
   {err&&<small role="alert">{t.invalid}</small>}
 </form>
}
export function FileMenu({t,slot,slots,switchDoc,files,help,writing}){
 const names=slots.map(d=>d.title.trim()||t.untitled)
 return <div className="ms-pop ms-list ms-files" onMouseDown={stay}>
   <Btn label={t.blank} onClick={()=>switchDoc(-1)}><FilePlus2/>{t.blank}</Btn>
   {files&&<Btn label={t.openFile} onClick={files.open}><FolderOpen/>{t.openFile}</Btn>}
   <div className="ms-rule"/>
   <div className="ms-drafts">{names.map((name,i)=>{
     const count=names.slice(0,i+1).filter(n=>n===name).length
     const label=count===1?name:name+' ('+count+')'
     return <Btn key={i} label={label} onClick={()=>switchDoc(i)}>
       <FileText/><span>{label}</span>{slot===i&&<Check/>}
     </Btn>
   })}</div>
   <div className="ms-rule"/>
   {files&&<>
     <Btn label={t.editable} onClick={files.editable}><Download/>{t.editable}</Btn>
     <Btn label={t.print} onClick={files.print}><Printer/>{t.print}</Btn>
     <Btn label={t.export} onClick={files.text}><ArrowDownToLine/>{t.export}</Btn>
   </>}
   {files&&<Btn label={t.writing} onClick={writing}><SpellCheck/>{t.writing}</Btn>}
   <Btn label={t.help} onClick={help}><Keyboard/>{t.help}</Btn>
 </div>
}
export function Guide({t,close}){
 return <div className="ms-pop ms-guide">
  <div className="ms-heading"><b>{t.help}</b><Btn label={t.close} onClick={close}><X/></Btn></div>
  {[[t.speech,'/'],[t.cues,'//'],['Show data','//data'],['Next slide','/next slide'],['THE END.','//theend'],[t.tools,'Ctrl Shift F'],[t.return,'Enter'],[t.force,'Shift Enter'],[t.undo,'Ctrl Z'],[t.exit,'Esc']].map(([label,key])=><div className="ms-k" key={key}><span>{label}</span><kbd>{key}</kbd></div>)}
  <p>{t.typing}</p>
 </div>
}
