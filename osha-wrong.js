"use strict";
(()=>{
const W=window.OSHA_WRONG,$=id=>document.getElementById(id);
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
const all=window.OSHA_BUILD(),byId=new Map(),byPlace=new Map();
const place=x=>x.bank+"|"+x.topic+"|"+x.page+"|"+x.num;
for(const x of all){
  byPlace.set(place(x),x);
  const opts=x.options||x.ref; if(!opts) continue;
  const k=W.id({question:x.question,options:opts});
  if(!byId.has(k)) byId.set(k,x);
}
// 一律以目前題庫的內容與正解為準，避免覆核更正後還用舊答案
function resolve(e){
  // 先找原本作答的那一題；找不到才用題幹與選項比對
  const own=byPlace.get(place(e));
  const x=own&&W.norm(own.question)===W.norm(e.question)?own:byId.get(e.key);
  if(!x) return {e,item:null,why:"題庫內容已更新，不再出這一題"};
  if(x.pending) return {e,item:null,why:"這題現在列為待核對，暫不出題"};
  if(!x.options) return {e,item:null,why:"這題現在只顯示正解，暫不出題"};
  return {e,item:x,why:""};
}
const entries=()=>W.list().sort((a,b)=>b.wrong-a.wrong||b.at-a.at).map(resolve);
let quiz=[],index=0,right=0;
function refresh(){
  const rows=entries(),ready=rows.filter(r=>r.item).length;
  $("storageError").hidden=W.persistent();
  $("total").textContent=rows.length?"錯題本共 "+rows.length+" 題"+(ready<rows.length?"（可測驗 "+ready+" 題）":""):"目前沒有錯題。先做隨機測驗或模擬測驗，答錯的題目會收進來。";
  $("start").disabled=!ready;
  const box=$("list"); box.innerHTML="";
  rows.forEach(({e,item,why})=>{
    const card=el("div",null,"qcard");
    card.appendChild(el("p",e.question,"qn"));
    if(why) card.appendChild(el("p","⚠ "+why,"meta"));
    else card.appendChild(el("p","正確答案："+item.answer));
    const cmp=window.OSHA_COMPARE?.(item||e,(item||e).answer); if(cmp) card.appendChild(cmp);
    card.appendChild(el("p","答錯 "+e.wrong+" 次｜連續答對 "+(e.streak||0)+" / "+W.NEED+"｜"+e.title+"｜第 "+e.num+" 題"+(e.page?"｜PDF 第 "+e.page+" 頁":""),"meta"));
    const del=el("button","從錯題本移除"); del.type="button";
    del.addEventListener("click",()=>{W.remove(e.key);refresh();});
    card.appendChild(del);
    box.appendChild(card);
  });
}
function start(){
  const ready=entries().filter(r=>r.item); if(!ready.length) return;
  const n=Number($("count").value)||ready.length;
  quiz=W.shuffle(ready).slice(0,n).map(r=>r.item); index=0; right=0;
  $("setup").hidden=true; $("listSection").hidden=true; $("quiz").hidden=false; render();
}
function render(){
  const x=quiz[index],opts=W.order(x.options).map(i=>x.options[i]);
  $("counter").textContent="第 "+(index+1)+" / "+quiz.length+" 題";
  $("stem").textContent=x.question;
  $("source").textContent=x.title+"｜第 "+x.num+" 題"+(x.page?"｜PDF 第 "+x.page+" 頁":"")+(x.authored?"｜自編練習選項":"")+(x.note?"｜"+x.note:"");
  $("feedback").hidden=true; $("next").hidden=true;
  const box=$("choices"); box.innerHTML="";
  opts.forEach((o,j)=>{
    const b=el("button",String.fromCharCode(0x2460+j)+" "+o,"opt-btn"); b.type="button";
    b.addEventListener("click",()=>answer(x,o,b,opts));
    box.appendChild(b);
  });
  window.scrollTo({top:0});
}
function answer(x,value,btn,opts){
  if(!$("feedback").hidden) return;
  const ok=W.norm(value)===W.norm(x.answer),w=W.record(x,ok);
  if(ok) right++;
  [...$("choices").children].forEach((b,j)=>{b.disabled=true; if(W.norm(opts[j])===W.norm(x.answer)) b.classList.add("correct");});
  if(!ok) btn.classList.add("miss");
  const note=!w?"":w.state==="removed"?"已連續答對 "+W.NEED+" 次，移出錯題本。":"連續答對 "+w.streak+" / "+W.NEED+" 次。";
  $("feedback").textContent=(ok?"答對了！":"答錯了。正確答案是："+x.answer)+"\n"+note;
  const c=window.OSHA_COMPARE?.(x,x.answer); if(c) $("feedback").append(c);
  $("feedback").hidden=false; $("next").hidden=false;
  $("next").textContent=index<quiz.length-1?"下一題":"看結果";
}
function finish(message){
  $("quiz").hidden=true; $("setup").hidden=false; $("listSection").hidden=false;
  refresh();
  if(message) $("total").textContent=message+"　"+$("total").textContent;
  window.scrollTo({top:0});
}
$("start").addEventListener("click",start);
$("next").addEventListener("click",()=>{if(index<quiz.length-1){index++;render();}else finish("本次答對 "+right+" / "+quiz.length+" 題。");});
$("quit").addEventListener("click",()=>finish(""));
refresh();
})();
