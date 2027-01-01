"use strict";
(()=>{
const KEY="osha-wrong-v1", META="osha-sync-v1", cloud=document.currentScript?.dataset.cloud==="true";
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||"{}")}catch{return {}}};
const put=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const object=v=>v&&typeof v==="object"&&!Array.isArray(v);
let entries={},busy=false,again=false,timer, status, syncButton;
const say=t=>{if(status)status.textContent=t};
function capture(){
 const records=read(KEY);
 for(const [k,v] of Object.entries(records)){
  if(!entries[k]||JSON.stringify(entries[k].v)!==JSON.stringify(v))
   entries[k]={v,t:entries[k]?Math.max(Date.now(),entries[k].t+1):(Number.isFinite(v.at)?v.at:Date.now())};
 }
 for(const [k,e] of Object.entries(entries))if(e.v!==null&&!Object.hasOwn(records,k))
  entries[k]={v:null,t:Math.max(Date.now(),e.t+1)};
 put(META,entries);
}
function merge(a,b){
 const result={...a};
 for(const [k,e] of Object.entries(b||{})){
  if(!result[k]||e.t>result[k].t||(e.t===result[k].t&&e.v===null))result[k]=e;
 }
 return result;
}
async function sync(){
 if(!cloud)return;
 if(busy){again=true;return}
 if(!navigator.onLine){say("離線中，紀錄已保存在此裝置");return}
 busy=true;if(syncButton)syncButton.disabled=true;say("同步中…");
 try{
  capture();
  const response=await fetch("/api/records",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({entries}),credentials:"same-origin"});
  if(!response.ok)throw Error("sync");
  const data=await response.json();
  if(!object(data.entries))throw Error("format");
  // 保留同步期間在本機完成的作答。
  capture();entries=merge(data.entries,entries);
  const records={};for(const [k,e] of Object.entries(entries))if(e.v!==null)records[k]=e.v;
  put(KEY,records);put(META,entries);
  window.dispatchEvent(new Event("osha-sync-applied"));
  say("✓ 已同步 "+new Date().toLocaleString("zh-TW"));
 }catch{say("同步未完成，紀錄保留在本機。請確認登入及網路後重試。")}
 finally{busy=false;if(syncButton)syncButton.disabled=false;if(again){again=false;queueMicrotask(sync)}}
}
function valid(v){
 return object(v)&&typeof v.question==="string"&&v.question.length<=10000&&
 Array.isArray(v.options)&&v.options.length===4&&v.options.every(x=>typeof x==="string"&&x.length<=10000)&&
 typeof v.answer==="string"&&Number.isFinite(v.at)&&v.at>=0;
}
function init(){
 const box=document.createElement("section");
 box.style.cssText="background:#fff;border:1px solid #d6e1d7;border-radius:12px;padding:14px;margin:12px 0;color:#193d34";
 const title=document.createElement("strong");title.textContent=cloud?"私人錯題同步":"錯題本備份與轉移";box.append(title);
 status=document.createElement("p");status.style.cssText="font-size:14px;margin:6px 0";status.textContent=cloud?"準備同步":"備份檔含個人練習紀錄，請妥善保管。";box.append(status);
 const button=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="btn";b.style.cssText="margin:4px 8px 4px 0;padding:8px 12px;border:1px solid #a6bdb0;border-radius:8px;background:#fff;color:#123b31;cursor:pointer;font:inherit";b.textContent=label;b.onclick=fn;box.append(b);return b};
 if(cloud)syncButton=button("立即同步",sync);
 else button("開啟私人同步站",()=>{location.href="https://osha-private-review-20270101.c-h-hsiang0422.chatgpt.site/"});
 button("匯出備份",()=>{
  const blob=new Blob([JSON.stringify({format:"osha-review-v1",exportedAt:new Date().toISOString(),records:read(KEY)},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="職安錯題備份-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say("已產生備份檔。");
 });
 const input=document.createElement("input");input.type="file";input.accept=".json,application/json";input.hidden=true;box.append(input);
 button("匯入備份",()=>input.click());
 input.onchange=async()=>{
  const file=input.files?.[0];if(!file)return;
  try{
   if(file.size>5000000)throw Error();
   const data=JSON.parse(await file.text());if(data.format!=="osha-review-v1"||!object(data.records))throw Error();
   const records=read(KEY);let count=0;
   for(const v of Object.values(data.records)){
    if(!valid(v))continue;
    const k=window.OSHA_WRONG.id(v);
    if(!records[k]||v.at>records[k].at){records[k]=v;count++}
   }
   put(KEY,records);window.dispatchEvent(new Event("osha-record-change"));
   window.dispatchEvent(new Event("osha-sync-applied"));say("已合併 "+count+" 筆備份紀錄。");if(cloud)sync();
  }catch{say("無法匯入。請選擇此網站匯出的 JSON 備份檔。")}
  input.value="";
 };
 const target=document.querySelector("main")||document.body;target.prepend(box);
 if(cloud){
  entries=read(META);capture();
  window.addEventListener("osha-record-change",()=>{capture();clearTimeout(timer);timer=setTimeout(sync,700)});
  window.addEventListener("online",sync);
  window.addEventListener("focus",sync);
  sync();
 }else window.addEventListener("osha-record-change",()=>{});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
