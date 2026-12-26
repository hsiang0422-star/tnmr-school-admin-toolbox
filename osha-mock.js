(function(){
const bank=window.OSHA_MOCK||[];
const $=id=>document.getElementById(id);
let quiz=[];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
const srcs=[...new Set(bank.map(x=>x[0]))];
srcs.forEach(n=>{const o=el("option",n);o.value=n;$("src").appendChild(o);});
function build(){
  const sel=$("src").value; const n=+$("count").value;
  let pool=bank.filter(x=>!sel||x[0]===sel);
  shuffle(pool);
  quiz=pool.slice(0,n).map(x=>{
    const order=shuffle([0,1,2,3]);
    return {src:x[0],topic:x[1],num:x[2],q:x[3],opts:order.map(i=>x[4][i]),correct:order.indexOf(x[5]),page:x[6],chosen:null};
  });
  render();
}
function render(){
  const box=$("cards"); box.innerHTML="";
  quiz.forEach((it,i)=>{
    const card=el("div",null,"qcard"); card.id="q"+i;
    card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
    it.opts.forEach((o,j)=>{
      const lab=el("label",null,"opt");
      const r=document.createElement("input"); r.type="radio"; r.name="q"+i; r.value=j;
      r.checked = it.chosen===j;
      r.addEventListener("change",()=>{it.chosen=j;});
      lab.appendChild(r);
      lab.appendChild(el("span",String.fromCharCode(0x2460+j)+" "+o));
      card.appendChild(lab);
    });
    card.appendChild(el("p",it.src+"｜第 "+it.num+" 題","meta"));
    box.appendChild(card);
  });
  $("quiz").hidden=false; $("result").hidden=true; $("setup").hidden=true;
  window.scrollTo({top:0});
}
function submit(){
  const total=quiz.length; let right=0; const wrong=[];
  quiz.forEach((it,i)=>{
    if(it.chosen===it.correct) right++; else wrong.push({i,it});
  });
  const pct=total?Math.round(right/total*100):0;
  $("score").textContent="得分："+right+" / "+total+"（"+pct+" 分）"+(pct>=60?"　達到 60 分及格標準":"　未達 60 分");
  const wl=$("wrongList"); wl.innerHTML="";
  if(!wrong.length) wl.appendChild(el("p","全部答對，太棒了！"));
  else {
    wl.appendChild(el("h2","答錯的題目（"+wrong.length+" 題）"));
    wrong.forEach(({i,it})=>{
      const card=el("div",null,"qcard wrong");
      card.appendChild(el("p",(i+1)+". "+it.q,"qn"));
      const your = it.chosen==null ? "未作答" : String.fromCharCode(0x2460+it.chosen)+" "+it.opts[it.chosen];
      card.appendChild(el("p","你的答案：" + your));
      card.appendChild(el("p","正確答案："+String.fromCharCode(0x2460+it.correct)+" "+it.opts[it.correct]));
      card.appendChild(el("p",it.src+"｜第 "+it.num+" 題"+(it.page?"｜原 PDF 第 "+it.page+" 頁":""),"meta"));
      wl.appendChild(card);
    });
  }
  // mark right/wrong on the quiz cards too
  quiz.forEach((it,i)=>{ const c=$("q"+i); if(c) c.className="qcard "+(it.chosen===it.correct?"right":"wrong"); });
  $("quiz").hidden=true; $("result").hidden=false;
  window.scrollTo({top:0});
}
$("start").addEventListener("click",build);
$("restart").addEventListener("click",build);
$("submit").addEventListener("click",submit);
$("submit2").addEventListener("click",submit);
$("again").addEventListener("click",()=>{$("result").hidden=true;build();});
})();
