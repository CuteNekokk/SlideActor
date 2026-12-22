import React from "react"
import {createRoot} from "react-dom/client"
import {App} from "./App.jsx"
import {desktopPlatform,openNative} from "./native.js"
import "./styles.css"
import "./home.css"
import printStyles from './print.css?inline'
const host = document.getElementById('ms-studio')
const embedded=host.hasAttribute('data-inline')
if(!embedded) {
 document.body.style.margin='0'
 const sheet=document.createElement('style')
 sheet.textContent=printStyles
 document.head.append(sheet)
}
const root=createRoot(host)
const platform=desktopPlatform(location)
if(!embedded && platform && window.__TAURI__?.core?.invoke){
  openNative(window.__TAURI__.core.invoke,platform).then(store=>root.render(<App native={store}/>))
}else root.render(<App/>)
