import React,{useRef,useState} from 'react'
import {Download,FolderOpen,Upload,X,FileText} from 'lucide-react'
import {Btn} from './ui'
import {readLibrary} from './library.js'

const text={
  en:{
    storage:'Library',exportAll:'Export library',importAll:'Import library',folder:'Open library folder',
    shelfHint:'Drafts stay in this browser. Before moving this file or switching devices, choose Library → Export library.',
    privacy:'A library backup contains all drafts, your phrasebook and writing rules. To share one talk, export its .slideactor file instead.',
    detail:'Existing drafts and rules stay intact. Different drafts with the same title are kept separately.',
    count:(a,b,c)=>'New items · '+[a,b,c].map((n,i)=>n+' '+['script','phrase','rule'][i]+(n===1?'':'s')).join(', '),
    apply:'Add to library',cancel:'Cancel',nothing:'Everything in this backup is already here.',
    wrong:'This file is not a readable SlideActor library backup.',
    restore:'Restore library',restorePrompt:'The unreadable original will be kept in Recovery. Save the library currently shown as the active copy?',
    notices:'Third-party notices',importedAll:'Library merged. Existing drafts kept.',partial:'Rules could not be saved. Export your library before leaving.',
    folderError:'Could not open the local library folder.'
  },
  zh:{
    storage:'稿库',exportAll:'导出整个稿库',importAll:'导入稿库',folder:'打开稿库文件夹',
    shelfHint:'稿件保存在当前浏览器。移动此文件或换设备前，先点「稿库 → 导出整个稿库」。',
    privacy:'稿库备份包含所有稿件、个人词库和纠正规则。分享单篇讲稿时，请单独导出 .slideactor 文件。',
    detail:'保留本机已有的稿件和规则。内容不同的同名稿件会分开保存。',
    count:(a,b,c)=>'将新增 '+a+' 篇稿件、'+b+' 个词条和 '+c+' 条纠正规则',
    apply:'合并到稿库',cancel:'取消',nothing:'这份备份中的内容已在当前稿库中。',
    wrong:'无法读取这份稿库备份。请选择有效的 SlideActor 稿库文件。',
    restore:'恢复稿库',restorePrompt:'原文件将保留在 Recovery 目录。确认将当前显示的稿件保存为新的本机稿库吗？',
    notices:'第三方许可说明',importedAll:'稿库已合并，原有稿件已保留。',partial:'纠正规则保存失败。请在离开前导出稿库。',
    folderError:'无法打开本机稿库文件夹。'
  }
}
const windows={
  en:{
    local:'Saved on this PC',storageHint:'Saved in the SlideActor library for this Windows user.',
    shelfHint:'Drafts and backups stay on this PC. Choose Library to open their folder or transfer everything to another device.',
    failed:'Could not save. Your previous copy is protected. Retry or export before closing.',
    unavailable:'Cannot access the Windows library. Export any changes before closing and check folder permissions.',
    conflict:'Another window changed the library. Export your changes, then reopen SlideActor.',
    recovered:'The library is damaged. Showing the latest readable backup. Check the drafts before restoring.',
    damaged:'No readable copy was found. Import a library backup before restoring. Your original file is protected.',
    downloadError:'Could not save the file. Choose a writable folder outside the SlideActor library.'
  },
  zh:{
    local:'已存本机',storageHint:'已保存在当前 Windows 用户的 SlideActor 稿库中。',
    shelfHint:'稿件和自动备份保存在这台电脑。点「稿库」可以打开存储位置，或把全部稿件带到另一台设备。',
    failed:'保存失败，原稿已保留。请重试，或在关闭前导出改动。',
    unavailable:'无法访问 Windows 稿库。请在关闭前导出改动，并检查文件夹权限。',
    conflict:'另一个窗口已修改稿库。请先导出这里的改动，再重新打开 SlideActor。',
    recovered:'稿库损坏，已显示最近一份可用备份。请检查稿件后确认恢复。',
    damaged:'没有找到可用备份。建议先导入已备份的稿库再恢复。原始文件已保留。',
    downloadError:'保存文件失败。请在 SlideActor 稿库之外选择可写入的文件夹。'
  }
}
export function storageCopy(locale,native){
  const result={...text[locale],...(native?windows[locale]:{})}
  if(native?.platform==='macos')Object.assign(result,locale==='zh'?{
    storageHint:'已保存在当前 Mac 用户的 SlideActor 稿库中。',
    unavailable:'无法访问 Mac 稿库。请在退出前导出改动，并检查文件夹权限。'
  }:{
    local:'Saved on this Mac',storageHint:'Saved in the SlideActor library for this Mac user.',
    shelfHint:'Drafts and backups stay on this Mac. Choose Library to open their folder or transfer everything to another device.',
    unavailable:'Cannot access the Mac library. Export any changes before quitting and check folder permissions.'
  })
  return result
}

export function StoragePanel({t,native,close,download,prepare,merge,recover,fail}){
  const picker=useRef()
  const [plan,setPlan]=useState(null)
  const [error,report]=useState('')
  async function read(e){
    const input=e.target,file=input.files?.[0]
    input.value=''
    if(!file)return
    try{
      const incoming=readLibrary(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()))
      const next=prepare(incoming)
      report('')
      if(!next.added.length&&!next.phrases&&!next.rules)report(t.nothing)
      else setPlan(next)
    }catch{report(t.wrong)}
  }
  const action=(label,click,icon)=><Btn label={label} onClick={click}>{icon}{label}</Btn>
  return <section className="ms-pop ms-storage" role="dialog" aria-label={t.storage}>
    <div className="ms-heading"><b>{recover?t.restore:t.storage}</b><Btn label={t.close} onClick={close}><X/></Btn></div>
    {recover||plan?<div className="ms-review">
      {plan&&<strong>{t.count(plan.added.length,plan.phrases,plan.rules)}</strong>}
      <p>{recover?t.restorePrompt:t.detail}</p>
      <div className="ms-heading">
        <Btn label={t.cancel} onClick={close}>{t.cancel}</Btn>
        <Btn label={recover?t.restore:t.apply} cls="ms-primary" onClick={()=>{close();if(recover)recover();else merge(plan)}}>{recover?t.restore:t.apply}</Btn>
      </div>
    </div>:<>
      <input type="file" hidden accept=".slideactor-backup,.json" aria-label={t.importAll} ref={picker} onChange={read}/>
      <div className="ms-storage-actions">
        {action(t.exportAll,()=>download('all'),<Download/>)}
        {action(t.importAll,()=>picker.current.click(),<Upload/>)}
        {native&&action(t.folder,()=>{close();native.invoke('reveal_library').catch(()=>fail('folderError'))},<FolderOpen/>)}
        {native&&action(t.notices,()=>download('notices'),<FileText/>)}
      </div>
      <p>{t.privacy}</p>
      {error&&<p role="status">{error}</p>}
    </>}
  </section>
}
