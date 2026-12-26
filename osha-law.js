(() => {"use strict";
const laws=window.OSHA_LAW_CATALOG||[], sources=window.OSHA_LAW_RESOURCES||[], teacher=window.OSHA_PUBLIC_SUMMARIES||[];
const $=id=>document.getElementById(id); let kind="all";
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const link=(text,url)=>{const a=el("a",text);a.href=url;a.target="_blank";a.rel="noopener noreferrer";return a};
const lawUrl=code=>"https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode="+encodeURIComponent(code);
const normal=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s\u3000]/g,"").replace(/[－—–]/g,"-").replace(/第(?=\d)/g,"");
const terms=()=> $("query").value.trim().replace(/第\s*(?=\d)/g,"").replace(/(\d)\s*條/g,"$1條").split(/\s+/).filter(Boolean).map(normal);
const match=(s,t)=>t.every(k=>normal(s).includes(k));
function articleIndex(s){
const out=[s];const parts=s.matchAll(/(?:第)?(\d+(?:-\d+)?)(?:\s*[–—]\s*(\d+(?:-\d+)?))?\s*條/g);
for(const m of parts){const [start,sub]=m[1].split("-").map(Number);const [end,subEnd]=(m[2]||m[1]).split("-").map(Number);if(!sub&&!subEnd&&end>=start&&end-start<=100){for(let i=start;i<=end;i++)out.push("第"+i+"條")}else if(start===end&&sub&&subEnd&&subEnd-sub<=20){for(let i=sub;i<=subEnd;i++)out.push("第"+start+"-"+i+"條")}else{out.push("第"+m[1]+"條");if(m[2])out.push("第"+m[2]+"條")}}
return out.join(" ");
}
function refresh(){
const q=terms(),c=$("category").value;let nLaw=0,nTopic=0,nTeacher=0,nRef=0;
const lawBox=$("laws"),teachBox=$("lectures"),resBox=$("resources");lawBox.replaceChildren();teachBox.replaceChildren();resBox.replaceChildren();

laws.forEach(([code,name,cat,date,keys,topics])=>{if(c&&c!==cat)return;
const found=topics.filter(t=>match([name,cat,date,keys,...t,articleIndex(t[0])].join(" "),q)); if(!found.length)return;
if(kind!=="all"&&kind!=="law")return;
nLaw++;nTopic+=found.length;const card=el("article",undefined,"group"),head=el("div",undefined,"group-head"),label=el("div");label.append(el("h2",name),el("small",cat+"｜"+date));head.append(label,link("官方全文／條文檢索 ↗",lawUrl(code)));card.append(head);
const wrap=el("div",undefined,"topics");for(const [article,title,body,pdf] of found){const box=el("div",undefined,"topic");box.append(el("span",article,"tag"),el("h3",title),el("p",body));const links=el("div",undefined,"links");links.append(link("全文核對 ↗",lawUrl(code)));if(pdf)links.append(link("對應老師 PDF ↗","osha-materials/"+pdf+".pdf"+(pdf==="osha-act"?"?v=20261226-1359":"")));box.append(links);wrap.append(box)}card.append(wrap);lawBox.append(card)});
if(kind==="all"||kind==="teacher")teacher.forEach(t=>{if(c){const files=laws.filter(row=>row[2]===c).flatMap(row=>row[5].map(x=>"osha-materials/"+x[3]+".pdf"));if(!files.includes(t.path))return}if(!match([t.title,t.body,t.source,"講師教材 陳建安",t.path].join(" "),q))return;const a=el("article",undefined,"teacher");a.append(el("span","課程摘要","tag"),el("h3",t.title),el("p",t.body),el("p",t.source,"source"));if(/^osha-materials\/[a-z0-9-]+\.pdf$/.test(t.path))a.append(link("開啟原始 PDF ↗",t.path+(t.path.endsWith("osha-act.pdf")?"?v=20261226-1359":"")));teachBox.append(a);nTeacher++});
if((kind==="all"||kind==="resource")&&!c)sources.forEach(([title,src,url,keywords])=>{if(!match([title,src,keywords].join(" "),q))return;const a=el("article",undefined,"resource");a.append(el("h3",title),el("p",src,"source"),el("p",keywords),link("開啟來源 ↗",url));resBox.append(a);nRef++});
$("lawSection").hidden=nLaw===0;$("teacherSection").hidden=nTeacher===0;$("resourceSection").hidden=nRef===0;$("empty").hidden=nLaw+nTeacher+nRef>0;
$("results").textContent="找到 "+nLaw+" 部法規・"+nTopic+" 個考點・"+nTeacher+" 則教材摘要・"+nRef+" 筆學習資源";
}
$("lawCount").textContent=laws.length;$("topicCount").textContent=laws.reduce((a,b)=>a+b[5].length,0);$("lectureCount").textContent=teacher.length;
$("query").addEventListener("input",refresh);$("category").addEventListener("change",refresh);
const kinds=[...document.querySelectorAll("[data-kind]")];function select(k){kind=k;for(const b of kinds)b.setAttribute("aria-pressed",String(b.dataset.kind===k));if(k==="resource")$("category").value="";refresh()}kinds.forEach(b=>b.addEventListener("click",()=>select(b.dataset.kind)));$("reset").addEventListener("click",()=>{$("query").value="";$("category").value="";select("all");$("query").focus()});refresh();
})();