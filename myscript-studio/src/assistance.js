import {closeHistory} from 'prosemirror-history'

// These preferences belong to the writer, never to an exported manuscript.
export const writingKey='ms.writing.1'
const defaults={enabled:true,capitalizeI:true,contractions:true,typos:true,spellcheck:false}
const contractions=new Map(Object.entries({
  im:"I'm",ive:"I've",dont:"don't",doesnt:"doesn't",didnt:"didn't",
  youre:"you're",youve:"you've",thats:"that's",isnt:"isn't",arent:"aren't",
  wasnt:"wasn't",werent:"weren't",havent:"haven't",hasnt:"hasn't",
  hadnt:"hadn't",wouldnt:"wouldn't",shouldnt:"shouldn't",couldnt:"couldn't",
  theyre:"they're",theyve:"they've",weve:"we've",theres:"there's",whats:"what's"
}))
const typos=new Map(Object.entries({
  teh:'the',becuase:'because',recieve:'receive',seperate:'separate',
  presentaion:'presentation',presenation:'presentation',importent:'important'
}))
// The unpunctuated forms are also valid English. Never accept these on Space or Enter.
const alternatives=new Map([['ill',"I'll"],['well',"we'll"],['were',"we're"]])

export function validRule(word,value){
  return typeof word==='string' && /^[a-z]{1,32}$/.test(word) &&
    typeof value==='string' && value.length>0 && value.length<=100 &&
    value===value.trim() && !/[\u0000-\u001f\u007f]/.test(value) && value!==word
}
export function writingSettings(raw){
  const settings={...defaults,rules:[]}
  let data
  try{data=JSON.parse(raw)}catch{return settings}
  for(const key of Object.keys(defaults))if(typeof data?.[key]==='boolean')settings[key]=data[key]
  if(Array.isArray(data?.rules)){
    const seen=new Set()
    for(const row of data.rules){
      if(!validRule(row?.word,row?.value)||seen.has(row.word))continue
      seen.add(row.word)
      settings.rules.push({word:row.word,value:row.value})
    }
  }
  return settings
}

function replacement(word,settings){
  const custom=settings.rules.find(r=>r.word===word)
  if(custom)return {value:custom.value}
  if(word==='i'&&settings.capitalizeI)return {value:'I'}
  const lower=word.toLowerCase()
  if(word!==lower && word!==lower[0].toUpperCase()+lower.slice(1))return null
  let value,optional=false
  if(settings.contractions){
    value=contractions.get(lower)
    if(!value){value=alternatives.get(lower);optional=!!value}
  }
  if(!value&&settings.typos)value=typos.get(lower)
  if(!value)return null
  if(word!==lower)value=value[0].toUpperCase()+value.slice(1)
  return {value,optional}
}

export function correctionAt(state,settings){
  const {empty,$from}=state.selection
  if(!settings.enabled||!empty||!['dialogue','continued'].includes($from.parent.attrs.kind))return null
  const line=$from.parent.textContent,offset=$from.parentOffset
  // Match a complete word only. Avoid commands, addresses, paths, identifiers
  // and a caret in the middle of a word. Do not flatten mixed text styling.
  if(offset<line.length && !/^[\s,!?;:…，。！？、；：”’)\]}」』）]/u.test(line[offset]))return null
  const word=line.slice(0,offset).match(/(?:^|[\s“‘"(\[（「『，。！？、；：])([A-Za-z]{1,32})$/u)?.[1]
  if(!word)return null
  const fix=replacement(word,settings)
  if(!fix)return null
  const before=$from.nodeBefore
  if(!before?.isText||before.nodeSize<word.length)return null
  return {...fix,word,from:$from.pos-word.length,to:$from.pos,marks:before.marks}
}

export function acceptCorrection(view,fix){
  const {state}=view
  if(state!==fix.state)return false
  const text=state.schema.text(fix.value,fix.marks)
  view.dispatch(closeHistory(state.tr).replaceWith(fix.from,fix.to,text).scrollIntoView())
  view.dispatch(closeHistory(view.state.tr))
  return true
}

export function onTypedSpace(view,event,settings,offer){
  if(event.inputType!=='insertText'||event.data!==' '||!event.cancelable||event.isComposing||view.composing)return false
  const fix=correctionAt(view.state,settings)
  if(!fix)return false
  event.preventDefault()
  // Commit exactly the user's keystroke first. Undo can then restore the
  // original word *and* its space without deleting preceding text.
  view.dispatch(view.state.tr.insertText(' ').scrollIntoView())
  fix.state=view.state
  if(fix.optional)offer(fix)
  else acceptCorrection(view,fix)
  return true
}
