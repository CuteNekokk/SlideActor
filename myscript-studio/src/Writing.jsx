import React,{useEffect,useState} from 'react'
import {ArrowRight,Plus,Trash2,X} from 'lucide-react'
import {Btn} from './ui'
import {validRule,writingKey,writingSettings} from './assistance'

export function useWriting(desktop){
  const [settings,set]=useState(()=>{
    if(!desktop)return null
    if(desktop.native)return desktop.writing||writingSettings(null)
    try{return writingSettings(localStorage.getItem(writingKey))}
    catch{return writingSettings(null)}
  })
  const [failed,warn]=useState(false)
  useEffect(()=>{
    if(!desktop||desktop.native)return
    const changed=e=>{
      if(e.key===writingKey||e.key===null){set(writingSettings(e.newValue));warn(false)}
    }
    window.addEventListener('storage',changed)
    return ()=>window.removeEventListener('storage',changed)
  },[desktop])
  function update(patch){
    const next={...settings,...patch}
    set(next)
    if(desktop.native)return true
    try{localStorage.setItem(writingKey,JSON.stringify(next));warn(false);return true}
    catch{warn(true);return false}
  }
  return {settings,update,failed,native:!!desktop?.native}
}

const english={
  enabled:'Correct English on Space',capitalizeI:'Capitalize a standalone i',
  contractions:'Add apostrophes',typos:'Fix common typos',
  hint:'In dialogue, press Space to correct a word. Undo once to keep your spelling.',
  spellcheck:'Browser spell check',privacy:'Your browser controls suggestions. Online spell checking may send text to its provider.',
  custom:'Personal rules',scope:'Saved in this browser only. Use one lowercase English word as the shortcut.',
  word:'Shortcut',value:'Replace with',add:'Add rule',duplicate:'That shortcut already has a rule.',
  invalid:'Use a lowercase word and a different replacement.',failed:'Settings could not be saved. They will apply to this tab only.'
}
const chinese={
  enabled:'按空格自动纠正英文',capitalizeI:'单独的 i 自动大写',
  contractions:'补全英文缩写的撇号',typos:'纠正常见拼写错误',
  hint:'仅对台词生效。撤销一次即可恢复原词。',
  spellcheck:'浏览器拼写检查',privacy:'建议由浏览器提供。若浏览器开启了在线校对，文字可能会发送给服务提供方。',
  custom:'个人纠正规则',scope:'用小写英文单词触发，仅在此浏览器保存。',
  word:'触发词',value:'替换为',add:'添加规则',duplicate:'这个触发词已有规则。',
  invalid:'请输入小写英文单词和不同的替换内容。',failed:'设置保存失败，本次更改只在当前标签页生效。'
}

export function WritingPanel({t,cn,writing,close}){
  const labels=cn?chinese:english
  const {settings,update,failed}=writing
  const {rules,enabled}=settings
  const [source,setSource]=useState(''),[replacement,setReplacement]=useState('')
  const [error,report]=useState('')
  function add(e){
    e.preventDefault()
    const word=source.trim(),value=replacement.trim()
    if(!validRule(word,value))return report(labels.invalid)
    if(rules.some(r=>r.word===word))return report(labels.duplicate)
    update({rules:[...rules,{word,value}]})
    setSource('');setReplacement('');report('')
  }
  const toggle=(key,sample)=>(
    <label className="ms-writing-option">
      <input type="checkbox" checked={settings[key]} disabled={!!sample&&!enabled}
        onChange={e=>update({[key]:e.target.checked})}/>
      <span>{labels[key]}</span>{sample&&<small lang="en">{sample}</small>}
    </label>
  )
  return <div role="dialog" aria-label={t.writing} className="ms-pop ms-writing">
    <div className="ms-heading"><b>{t.writing}</b><Btn label={t.close} onClick={close}><X/></Btn></div>
    {failed&&<p role="alert">{labels.failed}</p>}
    {toggle('enabled')}
    <p>{labels.hint}</p>
    {toggle('capitalizeI','i → I')}
    {toggle('contractions',"im → I'm")}
    {toggle('typos','teh → the')}
    <div className="ms-rule"/>
    {toggle('spellcheck')}
    <p>{labels.privacy}</p>
    <div className="ms-rule"/>
    <strong>{labels.custom}</strong>
    <p>{writing.native?(cn?'用小写英文单词触发，规则保存在本机稿库。':'Use a lowercase English word. Rules stay in your local library.'):labels.scope}</p>
    <form onSubmit={add} autoComplete="off" spellCheck={false}>
      <input aria-label={labels.word} placeholder={labels.word} value={source} maxLength={32}
        autoCapitalize="off" autoCorrect="off" onChange={e=>{setSource(e.target.value);report('')}}/>
      <ArrowRight aria-hidden="true"/>
      <input aria-label={labels.value} placeholder={labels.value} value={replacement} maxLength={100}
        autoCapitalize="off" autoCorrect="off" onChange={e=>{setReplacement(e.target.value);report('')}}/>
      <button className="ms-btn ms-primary" type="submit" aria-label={labels.add} title={labels.add}><Plus/></button>
    </form>
    {error&&<p role="alert">{error}</p>}
    {rules.map(rule=><div className="ms-personal-rule" key={rule.word}>
      <span>{rule.word}</span><ArrowRight aria-hidden="true"/><span>{rule.value}</span>
      <Btn label={t.remove+' '+rule.word} onClick={()=>{update({rules:rules.filter(r=>r!==rule)});report('')}}><Trash2/></Btn>
    </div>)}
  </div>
}
