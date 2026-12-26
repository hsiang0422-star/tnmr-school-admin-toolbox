(function(){
// 與隨機測驗用同一套資料；格式 [題庫, 章節, 題號, 題幹, 選項, 正解序號(-1=不計分), 頁碼, 不計分資訊[答案,疑義,是否待核對], 原題物件]
const W=window.OSHA_WRONG;
const TITLES={"practice-1465":"一般業（重要資料）重新排序版（1465題）","practice-300":"甲種業務主管電腦測驗參考試題（300題）","practice-chapter":"一般業務主管參考練習題","practice-metal-1000":"一般甲業題庫（1000題）金屬版","course-supplement-accident":"職安課程講義新增考點｜職災保險及保護法","course-supplement-management":"職安課程講義新增考點｜管理辦法新制"};
const bank=window.OSHA_MOCK=[];
for(const x of window.OSHA_BUILD()){
  const title=TITLES[x.bank]; if(!title) continue;
  const opts=x.options||x.ref||[];
  if(x.pending||!x.options){bank.push([title,x.topic,x.num,x.question,opts,-1,x.page,[x.answer,x.reason,x.pending],x]);continue;}
  const hit=opts.map((o,i)=>W.norm(o)===W.norm(x.answer)?i:-1).filter(i=>i>=0);
  // 原卷有重複選項文字時，選到任一個相同文字都算對
  if(hit.length) bank.push([title,x.topic,x.num,x.question,opts,hit[0],x.page,null,x]);
}
const $=id=>document.getElementById(id);
let quiz=[];
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
const srcs=[...new Set(bank.map(x=>x[0]))];
srcs.forEach(n=>{const o=el("option",n);o.value=n;$("src").appendChild(o);});
function build(){
  const sel=$("src").value; const n=+$("count").value;
  let pool=bank.filter(x=>!sel||x[0]===sel);
  // 抽題時錯題最多占三成
  const rows=new Map(pool.map(x=>[x[8],x]));
  quiz=W.pick(pool.map(x=>x[8]),n).map(q=>rows.get(q)).map(x=>{
    const o=W.order(x[4]);
    return {src:x[0],topic:x[1],num:x[2],q:x[3],opts:o.map(i=>x[4][i]),correct:o.indexOf(x[5]),page:x[6],pending:x[7]||null,item:x[8],chosen:null};
  });
  render();
}
function render(){
  const box=$("cards"); box.innerHTML="";
  quiz.forEach((it,i)=>{
    const card=el("div",null,"qcard"); card.id="q"+i;
    card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
    if(it.pending) card.appendChild(el("p",it.pending[2]?"⚠ 本題待核對，不計分":it.opts.length?"⚠ 本題不計分：現行答案與原卷選項不完全相符":"⚠ 本題沒有選項，不計分（交卷後顯示答案）","meta"));
    it.opts.forEach((o,j)=>{
      const lab=el("label",null,"opt");
      const r=document.createElement("input"); r.type="radio"; r.name="q"+i; r.value=j;
      r.checked = it.chosen===j;
      r.addEventListener("change",()=>{it.chosen=j;});
      lab.appendChild(r);
      lab.appendChild(el("span",String.fromCharCode(0x2460+j)+" "+o));
      card.appendChild(lab);
    });
    card.appendChild(el("p",it.src+"｜第 "+it.num+" 題"+(it.item.authored?"｜自編練習選項":"")+(it.item.note?"｜"+it.item.note:""),"meta"));
    box.appendChild(card);
  });
  $("quiz").hidden=false; $("result").hidden=true; $("setup").hidden=true;
  window.scrollTo({top:0});
}
function compare(card,it){const c=window.OSHA_COMPARE?.(it.item,it.item.answer);if(c)card.appendChild(c);}
function isRight(it){return it.chosen!=null&&W.norm(it.opts[it.chosen])===W.norm(it.opts[it.correct]);}
function submit(){
  let total=0, right=0, added=0, removed=0; const wrong=[], pending=[];
  quiz.forEach((it,i)=>{
    if(it.pending){ pending.push({i,it}); return; }
    total++;
    if(isRight(it)) right++; else wrong.push({i,it});
    // 有作答才記錄；空白不收進錯題本
    if(it.chosen!=null){const w=W.record(it.item,isRight(it));if(w&&w.state==="removed")removed++;if(w&&w.state==="added")added++;}
  });
  const pct=total?Math.round(right/total*100):0;
  $("score").textContent=(total?"得分："+right+" / "+total+"（"+pct+" 分）"+(pct>=60?"　達到 60 分及格標準":"　未達 60 分"):"本次都是不計分題目。")+(pending.length?"　另有 "+pending.length+" 題不計分。":"");
  const wl=$("wrongList"); wl.innerHTML="";
  if(added||removed){const p=el("p",(added?"本次 "+added+" 題收入錯題本。":"")+(removed?"有 "+removed+" 題連續答對 5 次，已移出。":"")),a=el("a","　前往錯題本");a.href="osha-wrong.html";p.appendChild(a);wl.appendChild(p);}
  if(!wrong.length){ if(total) wl.appendChild(el("p","計分題全部答對，太棒了！")); }
  else {
    wl.appendChild(el("h2","答錯的題目（"+wrong.length+" 題）"));
    wrong.forEach(({i,it})=>{
      const card=el("div",null,"qcard wrong");
      card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
      const your = it.chosen==null ? "未作答" : String.fromCharCode(0x2460+it.chosen)+" "+it.opts[it.chosen];
      card.appendChild(el("p","你的答案：" + your));
      card.appendChild(el("p","正確答案："+String.fromCharCode(0x2460+it.correct)+" "+it.opts[it.correct]));
      compare(card,it);
      card.appendChild(el("p",it.src+"｜第 "+it.num+" 題"+(it.page?"｜原 PDF 第 "+it.page+" 頁":""),"meta"));
      wl.appendChild(card);
    });
  }
  if(pending.length){
    wl.appendChild(el("h2","不計分的題目（"+pending.length+" 題）"));
    pending.forEach(({i,it})=>{
      const card=el("div",null,"qcard");
      card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
      it.opts.forEach((o,j)=>card.appendChild(el("p",String.fromCharCode(0x2460+j)+" "+o)));
      if(it.opts.length) card.appendChild(el("p","你的答案："+(it.chosen==null?"未作答":String.fromCharCode(0x2460+it.chosen)+" "+it.opts[it.chosen])));
      card.appendChild(el("p",(it.pending[2]?"舊題標示（不列為正解）：":"現行正解：")+it.pending[0]));
      if(it.pending[1]) card.appendChild(el("p","疑義："+it.pending[1]));
      compare(card,it);
      card.appendChild(el("p",it.src+"｜第 "+it.num+" 題"+(it.page?"｜原 PDF 第 "+it.page+" 頁":""),"meta"));
      wl.appendChild(card);
    });
  }
  // 答對的題目若原卷標示與查證答案不同，也要列出來
  const changed=quiz.map((it,i)=>({i,it})).filter(({it})=>!it.pending&&isRight(it)&&window.OSHA_COMPARE?.has(it.item));
  if(changed.length){
    wl.appendChild(el("h2","答對的題目中，原卷標示與查證答案不同（"+changed.length+" 題）"));
    changed.forEach(({i,it})=>{
      const card=el("div",null,"qcard");
      card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
      compare(card,it);
      card.appendChild(el("p",it.src+"｜第 "+it.num+" 題"+(it.page?"｜原 PDF 第 "+it.page+" 頁":""),"meta"));
      wl.appendChild(card);
    });
  }
  // mark right/wrong on the quiz cards too
  quiz.forEach((it,i)=>{ const c=$("q"+i); if(c&&!it.pending) c.className="qcard "+(isRight(it)?"right":"wrong"); });
  $("quiz").hidden=true; $("result").hidden=false;
  window.scrollTo({top:0});
}
$("start").addEventListener("click",build);
$("restart").addEventListener("click",build);
$("submit").addEventListener("click",submit);
$("submit2").addEventListener("click",submit);
$("again").addEventListener("click",()=>{$("result").hidden=true;build();});
})();
