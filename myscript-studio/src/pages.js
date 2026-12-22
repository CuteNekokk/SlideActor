import {collect} from './manuscript.js'
export const WIDTH=864, HEIGHT=1158
const KEEP = ['slide','speaker','cue']
const TURN_GAP=.44, LINE_HEIGHT=1.16
export function layout(doc,dom,zoom,width,font,wideText=false) {
  const blocks=collect(doc)
  const height=width<WIDTH?Math.max(940,width*1.35):HEIGHT
  const gap=width<600?14:24
  const pages=[]
  const narrow=width<620
  const top=narrow?76:Math.round(width*(wideText ? .194 : .169))
  const bottom=narrow?62:(wideText?90:166)
  const start=(y,continued=false)=>{
    const sheet={y,continued,rows:[],height,page:pages.length+1}
    pages.push(sheet)
    return sheet
  }
  let sheet=start(0)
  let cursor=top
  const measured=Array.from(dom.children).map(c=>c.getBoundingClientRect().height/zoom)
  blocks.forEach((b,i)=>{
    b.height=measured[i]||font*1.18
    // Reserve the turn with the outgoing line, even when the heading goes on a new sheet.
    b.occupied=b.height+(b.turn?(TURN_GAP+LINE_HEIGHT)*font:0)
    const prev=blocks[i-1]?.kind
    let em=.9
    if (b.kind==='slide')em=blocks[i-1]?.turn ? .8 : 2.4
    else if(b.kind==='continued'||prev==='cue'||prev==='speaker')em=.04
    else if(b.kind==='speaker')em=['dialogue','continued'].includes(prev)?3.6:.88
    else if(prev==='slide')em=1
    b.gap=em*font
  })
  for (let i=0;i<blocks.length;i++) {
    const row=blocks[i]
    const offset=sheet.rows.length?row.gap:0
    let need=row.occupied
    for(let k=i;k+1<blocks.length&&k<i+5;k++){
      const sameSpeech=row.kind==='speaker'&&['cue','continued'].includes(blocks[k+1].kind)
      if(!KEEP.includes(blocks[k].kind)&&!sameSpeech)break
      if(blocks[k+1].kind==='slide')break
      need+=blocks[k+1].gap+blocks[k+1].occupied
    }
    if(sheet.rows.length && cursor+offset+need>sheet.height-bottom){
      const cont=row.kind!=='slide'
      sheet.continues=cont
      sheet=start(sheet.y+sheet.height+gap,cont)
      cursor=top
    }else cursor+=offset
    row.y=cursor
    if(row.turn)row.turnY=cursor+row.height+TURN_GAP*font
    row.top=sheet.y+cursor
    row.page=sheet.page
    row.space=row.top-(i?blocks[i-1].top+blocks[i-1].height:0)
    sheet.rows.push(row)
    cursor+=row.occupied
    // A very long unbroken paragraph must remain editable and fully visible.
    sheet.height=Math.max(sheet.height,Math.ceil(cursor+bottom))
  }
  return {pages,blocks,extent:sheet.y+sheet.height,css:blocks.map((b,i)=>
    '#ms-studio .ms-write .ProseMirror>p:nth-child('+(i+1)+'){margin-top:'+b.space.toFixed(3)+'px}').join('')}
}
