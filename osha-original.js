"use strict";
// 原卷標示與查證答案並列顯示（題庫速讀、隨機測驗、模擬測驗、錯題本共用）
window.OSHA_COMPARE=(()=>{
const DATA=window.OSHA_ORIGINAL||{},CIRC="①②③④";
const keyOf=x=>[x.bank,x.topic,x.num,x.page,x.question].join("|");
let index=null;
function auditOf(x){
  const A=window.OSHA_ANSWER_AUDIT?.audit||{};
  if(!index){index=new Map();for(const k of Object.keys(A)){const p=k.split("|"),head=p.slice(0,4).join("|");if(!index.has(head))index.set(head,[]);index.get(head).push({q:p.length>5?p.slice(5).join("|"):"",a:A[k]});}}
  const list=index.get([x.bank,x.topic,x.num,x.page].join("|"))||[];
  return (list.find(e=>e.q===x.question)||list.find(e=>!e.q))?.a||null;
}
const LABEL={corrected:"查證後修正答案（網站計分依此）",verified:"查證後答案（網站計分依此）",material:"網站採用答案（教材標示，未經官方逐字核定）",pending:"查證結果：待核對，尚無確定答案，不計分"};
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
const style=el("style",".oc{margin:10px 0;white-space:normal;font-weight:normal;color:#2b2b2b;font-size:14px;text-align:left}.oc>div{margin:6px 0;padding:9px 12px;border-radius:8px;border-left:5px solid}.oc>div.oc-orig{background:#fbf3dc;border-color:#c99a20}.oc>div.oc-new{background:#e6f3e9;border-color:#2f7d4f}.oc>div.oc-new.oc-wait{background:#eeeeee;border-color:#888}.oc b{display:block;font-size:13px}.oc p{margin:4px 0;white-space:pre-line;overflow-wrap:anywhere}.oc a{margin-right:10px}");
document.head.append(style);
function refLine(refs){
  const p=el("p","依據：");let n=0;
  for(const s of refs||[]){try{const u=new URL(s.url);if(u.protocol!=="https:"||!/(^|\.)(gov\.tw|cdc\.gov|who\.int)$/.test(u.hostname))continue;const a=el("a",s.label);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";p.append(a);n++;}catch{}}
  if(!n)p.append(document.createTextNode("這題沒有可附的官方連結"));
  return p;
}
// opt.originalOnly：題庫速讀頁本身已顯示查證答案與說明，只補原卷那一塊
function view(x,answer,opt){
  const rows=DATA[keyOf(x)];if(!rows)return null;
  const box=el("div",null,"oc"),old=el("div",null,"oc-orig");
  old.append(el("b","原卷答案（原始 PDF 的標示）"));
  for(const [n,text,how] of rows)old.append(el("p","原卷選項"+CIRC[n-1]+" "+text+"（"+how+"）"));
  if(rows.length>1)old.append(el("p","⚠ 原卷本身的不同標示彼此矛盾"));
  box.append(old);
  if(opt?.originalOnly)return box;
  const a=auditOf(x),status=a?.status||"",now=el("div",null,"oc-new"+(status==="pending"?" oc-wait":""));
  now.append(el("b",LABEL[status]||"網站採用答案（尚未查證）"));
  if(status!=="pending")now.append(el("p",String(answer??x.answer??"")));
  if(a?.reason)now.append(el("p","說明："+a.reason));
  now.append(refLine(a?.refs));
  box.append(now);
  return box;
}
view.has=x=>!!DATA[keyOf(x)];
return view;
})();
