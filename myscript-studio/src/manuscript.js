import {Schema, Fragment} from 'prosemirror-model'
import {EditorState, TextSelection, Plugin} from 'prosemirror-state'
import {EditorView, Decoration, DecorationSet} from 'prosemirror-view'
import {history, undo, redo, closeHistory} from 'prosemirror-history'
import {keymap} from 'prosemirror-keymap'
import {baseKeymap, toggleMark, chainCommands, deleteSelection, splitBlockAs} from 'prosemirror-commands'
import makeLookup from './lookup.js'
import data from './phrases.json' with {type:'json'}

export const bank = makeLookup(data)
export const defaults = [
  {en:'Ahh...', kind:'phrase', zh:'啊', id:'ahh'},
  {en:'Emmm...', kind:'phrase', zh:'嗯', id:'emm'},
  {en:'Look up',kind:'cue', zh:'抬头', id:'up'},
  data.commands.find(c => c.en==='Pause'),
  data.commands.find(c => c.en==='Show data')
]
export const slide = data.commands.find(c=>c.kind==='slide')
export const types = ['dialogue','speaker','cue','action','slide']
export const alignments = ['left','center','right','justify']
export const families = {
 'Courier Prime':'"MS Courier", "Courier New", "PingFang SC", "Microsoft YaHei", monospace',
 'Courier New':'"Courier New", "PingFang SC", "Microsoft YaHei", monospace',
 'Inter':'"MS Inter","Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',
 'Georgia':'Georgia,"Songti SC",serif'
}
export const sizes = [14,16,18,19,20,21,22,24,26,28,30,32]
const presetAlignment = kind => kind==='speaker' ? 'center' : 'left'
const displayType = kind => kind==='continued' ? 'dialogue' : kind
const dialogueAlignment = node => displayType(node.attrs.kind)==='dialogue' ? node.attrs.align : null
export function options(input, before, library, sidebar=false) {
  const query = input.normalize('NFKC').trim()
  const actions = query.startsWith('//')
  const mixed = !query.startsWith('/')
  const key = query.replace(/^\/{1,2}/,'').toLowerCase().replace(/\s+/gu,' ')
  const matches = p => !key || [p.en,p.zh].some(word=>word?.normalize('NFKC').toLowerCase().includes(key))
  const local = library.filter(matches)
  const spoken = actions || (mixed&&!key) ? [] : bank.search('/'+key,{before,limit:sidebar?75:12})
  const commands = (key ? bank.search('//'+key) : data.commands)
    .filter(item=>item.kind!=='ending' || actions || (sidebar && mixed))
  // Exact old shortcuts remain available. A Chinese speaking intent such as
  // /交接 or /数据 must not inherit an action from a matching command tag.
  const shortcut = key && commands.find(c=>c.kind==='slide'
    ? c.keywords.includes(key) || (key.startsWith('next ') && c.en.toLowerCase().startsWith(key))
    : c.en.toLowerCase()===key || (key==='data' && c.en==='Show data'))
  let rows
  if (mixed) rows = [...local,...(key?[...spoken,...commands]:sidebar?[]:[slide])]
  else if (actions) rows = [...commands,...local.filter(p=>p.kind==='cue')]
  else {
    const phrases=local.filter(p=>p.kind==='phrase')
    const preferred=['交接','数据'].includes(key) ? 1 : 0
    rows=[...(shortcut?[shortcut]:[]),...spoken.slice(0,preferred),...phrases,...spoken.slice(preferred)]
    if (!rows.length && key) rows=commands
  }
  const unique = rows.filter((x,i) => rows.findIndex(v=>v.en===x.en && v.kind===x.kind)===i)
  if (key==='slide'||key==='换页'||key==='next'||key==='next slide'||key==='切页'||(actions&&!key))
    unique.sort((a,b)=>Number(b.kind==='slide')-Number(a.kind==='slide'))
  return unique.slice(0, sidebar?100:12)
}

const schema = new Schema({
  nodes:{
    doc:{content:'line+'},
    line:{content:'text*',group:'block',attrs:{kind:{default:'dialogue'},fixed:{default:null},align:{default:null}},
      parseDOM:[{tag:'p',getAttrs:el=>({
        kind:types.includes(el.dataset.kind)?el.dataset.kind:'dialogue',
        align:alignments.includes(el.dataset.align)?el.dataset.align:null
      })}],
      toDOM:node=>['p',{'data-kind':node.attrs.kind,'data-align':node.attrs.align},0]},
    text:{group:'inline'}
  },
  marks:{
    bold:{parseDOM:[{tag:'strong'},{tag:'b'},{style:'font-weight=bold'}],toDOM:()=>['strong',0]},
    italic:{parseDOM:[{tag:'em'},{tag:'i'},{style:'font-style=italic'}],toDOM:()=>['em',0]},
    underline:{parseDOM:[{tag:'u'}],toDOM:()=>['u',0]},
    paperInk:{attrs:{color:{}},toDOM:m=>['span',{style:'color:'+m.attrs.color},0]},
    paperFill:{attrs:{color:{}},toDOM:m=>['span',{style:'background-color:'+m.attrs.color},0]}
  }
})
const line = (kind,value='',align=null)=>schema.nodes.line.create({kind,align},
  typeof value==='string'?(value?schema.text(value):null):value)
// Retained only to recognize the exact demo document in previous libraries.
const seed = [
  ['slide','Opening'],
  ['action','Hold up the phone with the screen facing away.'],
  ['speaker','Alex'],
  ['cue','(look up)'],
  ['dialogue','How long do you think you spent on your phone yesterday?'],
  ['dialogue','Ahh... keep that number in mind.'],
  ['action','Give the audience a moment to guess.'],
  ['slide','The reveal'],
  ['action','Turn the screen toward the audience.'],
  ['speaker','Alex'],
  ['cue','(Show data)'],
  ['dialogue','Now look at the gap between our guesses and the actual screen time.'],
  ['dialogue','I thought it was two hours.'],
  ['continued','It was closer to five.'],
  ['speaker','Alex'],
  ['dialogue','If you said two hours, put your hand up. Now keep it up if you think it was more than three.'],
  ['action','Wait for hands to go down.'],
  ['speaker','Alex'],
  ['dialogue','I could tell you exactly how I spent two of those hours.'],
  ['cue','(pause)'],
  ['dialogue','Where did the other three go?'],
  ['slide','The small moments'],
  ['action','Put the phone down on the table.'],
  ['speaker','Alex'],
  ['dialogue','Think about this morning. Did you check your phone before your feet even touched the floor?'],
  ['dialogue','I did. Just to see the time.'],
  ['action','Point to the first bar on the chart.'],
  ['speaker','Alex'],
  ['dialogue','Then I read a message. I checked the weather. I watched one video.'],
  ['cue','(look up)'],
  ['dialogue','Somehow, twenty minutes were gone.'],
  ['slide','A small experiment'],
  ['speaker','Alex'],
  ['dialogue','Tomorrow morning, try leaving your phone on the other side of the room.'],
  ['dialogue','See what you do with those first twenty minutes.']
]
function numbered(doc) {
  let number=0
  const result=[]
  doc.forEach((node,pos,index)=>{
    const {kind,fixed}=node.attrs
    const label=kind==='slide' ? number=fixed??number+1 : null
    result.push({node,pos,index,kind,fixed,label})
  })
  return result
}
// Derive the cue from the slide boundary. It never becomes editable dialogue or
// an independent undo step, and previously saved scripts get it automatically.
export function collect(doc) {
  const rows=numbered(doc)
  let lastLine=null
  for (const row of rows) {
    if (row.kind==='slide') {
      if (lastLine) {
        const text=lastLine.node.textContent.normalize('NFKC').trim()
        const manual=/^(?:\(\s*next\s+slide\s*\)|【\s*next\s+slide\s*】)$/i.test(text) ||
          (['cue','action'].includes(lastLine.kind) && /^next\s+slide$/i.test(text))
        if (!manual) lastLine.turn='(next slide)'
      }
      lastLine=row
    } else if (lastLine && row.node.textContent.trim()) {
      lastLine=row
    }
  }
  return rows
}
function attributes({node,label}) {
  return label ? {'data-slug':'SLIDE '+label+(node.textContent?' - ':'')} : {}
}
function decorations(state) {
  const dec=[]
  for(const block of numbered(state.doc)){
    if(block.label)dec.push(Decoration.node(block.pos,block.pos+block.node.nodeSize,attributes(block)))
  }
  return DecorationSet.create(state.doc,dec)
}
const split = splitBlockAs(node=>{
  if (node.type===schema.nodes.line) return {type:schema.nodes.line,attrs:{kind:'dialogue',align:dialogueAlignment(node)}}
})
const enter = (state,dispatch) => {
  const {selection:{$from,$to}}=state
  if ($from.parent.attrs.kind==='slide' && $from.sameParent($to) && $from.parentOffset===0) {
    const end=$from.after()
    const tr=state.tr.insert(end,line('dialogue'))
    if(dispatch) dispatch(tr.setSelection(TextSelection.create(tr.doc,end+1)).scrollIntoView())
    return true
  }
  return split(state,dispatch)
}
function backspace(state,dispatch){
  const {selection:{$from,empty}}=state
  if(!empty || $from.parentOffset>0) return false
  const kind=$from.parent.attrs.kind
  if (kind==='slide' && !$from.index(0)) return true
  if(kind==='slide' && !$from.parent.textContent) {
    if(dispatch)dispatch(state.tr.delete($from.before(),$from.after()).scrollIntoView())
    return true
  }
  if(!['dialogue','continued','slide'].includes(kind)&&!$from.parent.textContent){
    if(dispatch)dispatch(state.tr.setBlockType($from.pos,$from.pos,schema.nodes.line,{kind:'dialogue'}))
    return true
  }
  return false
}

export function decodeDocument(saved){
  const doc=schema.nodeFromJSON(saved)
  if(doc.type!==schema.nodes.doc)throw Error('Invalid manuscript')
  doc.check()
  return doc
}
export function newState(blank=true, saved=null, startRow=13, cursor=null){
  const doc=saved ? decodeDocument(saved) : schema.nodes.doc.create(null,(blank?[['slide',''],['dialogue','']]:seed).map(r=>line(...r)))
  const blocks=numbered(doc)
  const focus=blocks[blank?1:startRow]||blocks[blocks.length-1]
  const resume=Number.isInteger(cursor)&&cursor>0&&cursor<doc.content.size&&doc.resolve(cursor).parent.inlineContent
  return EditorState.create({schema,doc,selection:TextSelection.create(doc,resume?cursor:focus.pos+focus.node.nodeSize-1),
    plugins:[history(), keymap({
      'Mod-z':undo,'Mod-Shift-z':redo,'Mod-y':redo,
      'Mod-b':toggleMark(schema.marks.bold),'Mod-i':toggleMark(schema.marks.italic),
      'Mod-u':toggleMark(schema.marks.underline),
      Enter:enter,'Shift-Enter':splitBlockAs(node=>({type:schema.nodes.line,attrs:{kind:'continued',align:node.attrs.align??presetAlignment(node.attrs.kind)}})),
      Backspace:chainCommands(deleteSelection,backspace)
    }),keymap(baseKeymap),new Plugin({props:{decorations}})]})
}
export function mount(el,state,cb){
  const view=new EditorView(el,{
    state,
    attributes:{spellcheck:'false',role:'textbox','aria-multiline':'true','aria-label':'Script','autocapitalize':'sentences'},
    dispatchTransaction(tr){
      view.updateState(view.state.apply(tr))
      cb().change(view,tr)
    },
    handleKeyDown(view,event){return cb().key(view,event)},
    handleDOMEvents:{
      // Bypass all editor keymaps while the input method owns the key.
      // Do not preventDefault here: the IME still needs its confirmation.
      keydown:(_view,event)=>event.isComposing||event.keyCode===229,
      compositionstart:()=>{cb().composing(true); return false},
      compositionend:()=>{cb().composing(false); return false},
      beforeinput:(view,event)=>cb().beforeInput(event,view),
      pointerdown:()=>{cb().dismiss();return false},
      focus:()=>{cb().focus(true);return false},
      blur:()=>{cb().focus(false);return false}
    },
    clipboardTextParser(text,context) {
      const lines=text.replace(/\r\n?/g,'\n').split('\n')
    const nodes=lines.map((v,i)=>line(i===0?context.parent.attrs.kind:'dialogue',v,dialogueAlignment(context.parent)))
      return schema.nodes.doc.create(null,nodes).slice(1, nodes.reduce((n,row)=>n+row.nodeSize,0)-1)
    }
  })
  return view
}
export function requestAt(state,library=[]) {
  const {empty,$from}=state.selection
  if(!empty)return null
  const typed=$from.parent.textContent.slice(0,$from.parentOffset)
  const match=typed.match(/([/／]{1,2})([^/／\r\n]{0,36})$/u)
  if(!match || (match.index>0 && /[:/／0-9]/.test(typed[match.index-1])))return null
  // Keep the popup through the space in /next slide, not through normal prose.
  const key=match[2].normalize('NFKC').toLowerCase().replace(/\s+/gu,' ')
  if(key.includes(' ')){
    const actions=match[1].length===2
    const prefix=p=>p.en.normalize('NFKC').toLowerCase().startsWith(key)
    if(!data.commands.some(p=>(actions||p.kind!=='ending') && prefix(p)) && !library.some(p=>(p.kind==='cue')===actions && prefix(p)))return null
  }
  return {query:match[0],from:$from.pos-match[0].length,to:$from.pos,before:typed.slice(0,match.index)}
}
export function jump(view,pos) {
  view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc,pos)))
  view.focus()
}
export function insert(view,item,trigger=null) {
  const state=view.state
  const {from,to}=trigger||state.selection
  const tr=closeHistory(state.tr)
  const start=state.doc.resolve(from)
  const here=start.parent.textContent
  const off=start.parentOffset
  if(item.kind==='phrase') {
    const next=state.doc.resolve(to)
    const left=here[off-1]||''
    const right=next.parent.textContent[next.parentOffset]||''
    const space=/[a-zA-Z0-9.,!?]/.test(left)&&!/^[,.'!?]/.test(item.en)?' ':''
    const end=(!right || /[a-zA-Z0-9]/.test(right)) && !/\s$/.test(item.en)?' ':''
    const text=space+item.en+end
    tr.insertText(text,from,to)
    tr.setSelection(TextSelection.create(tr.doc,from+text.length))
  } else {
    const end=state.doc.resolve(to)
    const prefix=start.parent.content.cut(0,off)
    const suffix=end.parent.content.cut(end.parentOffset)
    const nodes=[]
    if(prefix.size || start.parent.attrs.kind==='slide'){
      nodes.push(start.parent.copy(prefix))
    }
    const ending=item.kind==='ending'
    if(ending)nodes.push(line('action',schema.text(item.en,[schema.marks.bold.create(),schema.marks.underline.create()])))
    else if(item.kind==='slide')nodes.push(line('slide'))
    else nodes.push(line('cue','('+item.en+')'))
    const after=start.before()+nodes.reduce((sum,n)=>sum+n.nodeSize,0)
    // At the end of the script leave the caret on the period. An extra empty
    // paragraph could push the ending onto an otherwise blank sheet.
    const stop=ending && !suffix.size
    if(!stop)nodes.push(line('dialogue',suffix,item.kind==='slide'&&!suffix.size?null:dialogueAlignment(end.parent)))
    tr.replaceWith(start.before(),end.after(),Fragment.fromArray(nodes))
    tr.setSelection(TextSelection.create(tr.doc,stop?after-1:after+1))
    if(stop)tr.setStoredMarks([])
  }
  view.dispatch(tr.scrollIntoView())
  view.dispatch(closeHistory(view.state.tr))
  view.focus()
}
export function numberAt(view,pos,value) {
  const node=view.state.doc.nodeAt(pos)
  if(node?.attrs.kind!=='slide')return
  const tr=closeHistory(view.state.tr).setNodeAttribute(pos,'fixed',value)
  view.dispatch(tr)
  view.focus()
}
// A selection ending at the start of another paragraph doesn't format that paragraph.
function selectedLines(state) {
  const {from,to,empty}=state.selection
  const lines=[]
  state.doc.nodesBetween(from,to,(node,pos)=>{
    if(node.isTextblock && (empty || pos+1!==to))lines.push({pos,attrs:node.attrs})
    return false
  })
  return lines
}
export function paragraphFormat(state) {
  const lines=selectedLines(state)
  const common=read=>{
    const values=new Set(lines.map(({attrs})=>read(attrs)))
    return values.size===1 ? values.values().next().value : null
  }
  return {
    kind:common(a=>displayType(a.kind)),
    align:common(a=>a.align??presetAlignment(a.kind)),
    firstSlideOnly:lines.length===1 && lines[0].pos===0 && lines[0].attrs.kind==='slide'
  }
}
function formatLines(view,patch){
  const {state}=view
  const tr=closeHistory(state.tr)
  for(const {attrs,pos} of selectedLines(state)){
    for(const [key,value] of Object.entries(patch(attrs,pos))){
      if(attrs[key]!==value)tr.setNodeAttribute(pos,key,value)
    }
  }
  if(tr.docChanged){
    if(state.storedMarks)tr.setStoredMarks(state.storedMarks)
    view.dispatch(tr.setMeta('paragraphFormat',true).scrollIntoView())
    view.dispatch(closeHistory(view.state.tr))
  }
  view.focus()
}
export function setAlignment(view,align){
  if(!alignments.includes(align))return
  formatLines(view,attrs=>({align:align===presetAlignment(attrs.kind)?null:align}))
}
export function setType(view,kind) {
  if(!types.includes(kind))return
  formatLines(view,(attrs,pos)=>{
    if(attrs.kind==='slide' && pos===0 && kind!=='slide')return {}
    // Reapplying the same preset removes only the manual alignment.
    if(displayType(attrs.kind)===kind)return {align:null}
    return {kind,fixed:null,align:null}
  })
}
export function active(state,mark) {
  const {from,to,empty,$from}=state.selection
  const type=schema.marks[mark]
  return empty?type.isInSet(state.storedMarks||$from.marks()):state.doc.rangeHasMark(from,to,type)
}
export function apply(view,cmd,value) {
  const state=view.state
  const {from,to,empty}=state.selection
  if(cmd==='undo'||cmd==='redo') (cmd==='undo'?undo:redo)(state,view.dispatch)
  else if(cmd==='clear'){
    const tr=state.tr
    if(empty)tr.setStoredMarks([])
    else tr.removeMark(from,to)
    view.dispatch(tr)
  }else if(cmd==='paperInk'||cmd==='paperFill'){
    const type=schema.marks[cmd]
    const tr=state.tr
    if(empty){
      tr.removeStoredMark(type)
      if(value)tr.addStoredMark(type.create({color:value}))
    }else{
      tr.removeMark(from,to,type)
      if(value)tr.addMark(from,to,type.create({color:value}))
    }
    view.dispatch(tr)
  }else toggleMark(schema.marks[cmd])(state,view.dispatch)
  view.focus()
}
export function plainText(state,title){
  const lines=[title.toUpperCase()]
  for (const b of collect(state.doc)) {
    const value=b.node.textContent
    if(b.label) lines.push('SLIDE '+b.label+(value?' - '+value.toUpperCase():''))
    else if(b.kind==='speaker') lines.push('                 '+value.toUpperCase())
    else if(b.kind==='cue') lines.push('          '+value)
    else lines.push(b.kind==='action'?value:'      '+value)
    if(b.turn) lines.push('          '+b.turn)
  }
  return lines.join('\r\n\r\n')
}
