"use strict";
const $=id=>document.getElementById(id), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const cleanText=s=>typeof s==="string"?s.replace(/\s+/g," ").replace(/(?<=[\u3400-\u9fff\uff00-\uffef、。，；：？！「」『』（）《》])\s+(?=[\u3400-\u9fff\uff00-\uffef、。，；：？！「」『』（）《》①②③④])/g,"").replace(/(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,"").trim():s;
const chunks=window.OSHA_QBANK||[], sources=new Map(), records=[],reviews=[];
for(const chunk of chunks){const {id,title,path,items,review}=chunk;if(!sources.has(id))sources.set(id,{title,path,count:0,topics:new Set()});const src=sources.get(id);for(const item of items){const [topic,num,code,question,answer,page,sourceNote,reason,concept,refs,classNote,anchor,verdict]=item;const supplement=id.startsWith("course-supplement-"),exam=id.startsWith("course-") && id.endsWith("-exam");src.count++;src.topics.add(topic);records.push({id,title,path,topic,num,code,question,answer,page,sourceNote,reason:reason||"",concept:concept||"",reasonSources:refs,supplement,exam,classNote:classNote||"",anchor,verdict,status:supplement?"verified":exam?(verdict==="class"?"material":"verified"):undefined});} for(const [topic,num,page,reason] of (review||[]))reviews.push({title,path,topic,num,page,reason});}
const explanations=window.OSHA_Q_EXPLANATIONS||{}, explanationSources=window.OSHA_Q_EXPLANATION_SOURCES||{}, negativePattern=window.OSHA_Q_NEGATIVE||/$a/;
const auditData=window.OSHA_ANSWER_AUDIT||{audit:{},review:[]}, answerAudit=auditData.audit||{};
const baseReasonKey=r=>[r.id,r.topic,r.num,r.page,r.code].join("|");
const reasonKeyCounts=new Map();
for(const r of records){const key=baseReasonKey(r);reasonKeyCounts.set(key,(reasonKeyCounts.get(key)||0)+1);}
const reasonKey=r=>reasonKeyCounts.get(baseReasonKey(r))>1?baseReasonKey(r)+"|"+r.question:baseReasonKey(r);
const normal=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s\u3000]/g,"");
const statuses={verified:"本次官方核對",corrected:"已修正",pending:"待核對",prior:"既有官方考點解析",material:"教材答案・未獨立核對"};
const oldExamReason=r=>r.reason||"";
const examLabel={ok:"已對照現行法規",add:"法規補充",diff:"和筆記有出入",class:"課堂整理・未查到條文"};
function applyAudit(r,a){
 const oldReason=explanations[reasonKey(r)]||"", oldSources=explanationSources[reasonKey(r)]||[];
 r.negative=typeof a?.negative==='boolean'?a.negative:Boolean(oldReason)||negativePattern.test(r.question);
 r.status=a?.status||r.status||(oldSources.length?"prior":"material");
 const reviewedOriginal=Boolean(r.reviewAudit);
 r.originalAnswer=a?.originalAnswer??(reviewedOriginal?"":r.answer); r.originalCode=a?.originalCode??(reviewedOriginal?null:r.code);
 r.oldLegalAnswer=a?.oldLegalAnswer||"";r.currentText=a?.currentText||"";
 r.compare=!r.supplement&&(r.status==="corrected"||r.status==="pending"||Boolean(a?.compare)||Boolean(a?.oldLegalAnswer)||(/職業災害勞工保護法/.test(r.question)&&r.status==="verified"));
 r.reason=a?.reason||r.reason||oldReason;
 r.reasonSources=a?.refs||r.reasonSources||oldSources;
 r.concept=a?.concept||r.concept||"";
 if(a?.status==="corrected"){r.answer=a.answer;r.code=a.code;}
 if(r.status==="pending"){r.answer="";r.code=null;}
 if(!r.reason&&r.negative)r.reason="尚未完成網路查證：這題目前只保留教材標示選項，尚未逐題查證官方資料；請勿當成已核定答案。";
 if(r.exam){r.negative=false;r.compare=Boolean(r.classNote);r.reason=r.verdict==="class"&&!a?.reason?oldExamReason(r):r.reason;}
 r.index=normal([r.classNote||"",r.title,r.topic,"第"+r.num+"題","題號"+r.num,r.question,r.answer,r.originalAnswer,r.oldLegalAnswer,r.currentText,r.reason,r.concept,statuses[r.status],r.reasonSources.map(s=>s.label).join(" ")].join(" "));
}
for(const r of records){applyAudit(r,answerAudit[reasonKey(r)]);if(window.OSHA_COMPARE?.has({bank:r.id,topic:r.topic,num:r.num,page:r.page,question:r.question}))r.compare=true;}
for(const a of auditData.review||[]){
 const original=reviews.find(r=>r.path===a.path&&r.topic===a.topic&&r.num===a.num&&r.page===a.page);
 if(!original)continue;
 const r={...a,reviewAudit:true,sourceNote:"原始題庫答案標記有疑義，詳見核對說明。",code:a.code??null,answer:a.answer||"",question:a.question};
 sources.get(a.id).count++;sources.get(a.id).topics.add(a.topic);
 applyAudit(r,a);records.push(r);
}
const audited=records.filter(r=>!r.exam&&(r.status==="verified"||r.status==="corrected")), pendingRecords=records.filter(r=>r.status==="pending"), negativeCount=records.filter(r=>r.negative).length;
const negativeExplained=records.filter(r=>r.negative&&r.reason&&!r.reason.startsWith("尚未完成網路查證")&&r.status!=="pending").length;
const negativePending=records.filter(r=>r.negative&&r.status==="pending").length;
const negativeUnsearched=records.filter(r=>r.negative&&r.status!=="pending"&&r.reason.startsWith("尚未完成網路查證")).length;
$("explanationStats").textContent="累計官方已核對或修正 "+audited.length.toLocaleString("zh-TW")+" 題；否定題 "+negativeCount.toLocaleString("zh-TW")+" 題：已有解析 "+negativeExplained.toLocaleString("zh-TW")+" 題（含教材既有解析）、已查但有疑義 "+negativePending.toLocaleString("zh-TW")+" 題、尚未查證 "+negativeUnsearched.toLocaleString("zh-TW")+" 題。其他教材答案尚未逐題獨立查證。";
const link=(label,path,page)=>{const b=el("button",label,"pdfbtn");b.type="button";b.addEventListener("click",()=>openPdf(path,page));return b};
const pageLink=(label,href)=>{const a=el("a",label);a.href=href;return a};
function openPdf(path,page){const v=$("viewer");$("viewerTitle").textContent="原 PDF"+(page?"｜第 "+page+" 頁":"")+"｜"+decodeURIComponent(path.split("/").pop());$("viewerDl").href=path;$("viewerFrame").src=path+(page?"#page="+page:"");v.hidden=false;v.scrollIntoView({block:"start"});}
$("viewerClose").addEventListener("click",()=>{$("viewerFrame").removeAttribute("src");$("viewer").hidden=true;});
$("total").textContent=records.length.toLocaleString("zh-TW");$("sourceCount").textContent=sources.size;$("reviewCount").textContent=pendingRecords.length;
if(chunks.length<12||!window.OSHA_ANSWER_AUDIT){$("loadError").hidden=false;$("loadError").textContent="部分題庫載入失敗，請重新整理頁面。目前顯示已成功載入的資料。";}
for(const [id,src] of sources){const option=el("option",src.title+"（"+src.count+"）");option.value=id;$("source").append(option);$("sources").append(src.path.endsWith(".html")?pageLink("課堂摘要："+src.title,src.path):link("原始 PDF："+src.title,src.path));}
function setTopics(){const old=$("topic").value;const topics=new Set();for(const [id,src] of sources){if(!$("source").value||id===$("source").value)for(const t of src.topics)topics.add(t);}const all=el("option","全部章節");all.value="";$("topic").replaceChildren(all);for(const topic of topics){const option=el("option",topic);option.value=topic;$("topic").append(option);}if(topics.has(old))$("topic").value=old;}
setTopics();
$("reviewTitle").textContent="已發現疑義的題目（"+pendingRecords.length+" 題）";
for(const r of pendingRecords){const item=el("li",r.title+"｜"+r.topic+"｜第 "+r.num+" 題："+r.reason+"　");item.append(link(r.page?"原 PDF 第 "+r.page+" 頁":"原始 PDF",r.path,r.page));$("reviews").append(item);}
let current=1,found=[],timer;
const pageSize=40;
function matches(r){const q=$("query").value.trim(),source=$("source").value,topic=$("topic").value;const status=$("status").value;if(source&&source!==r.id||topic&&topic!==r.topic)return false;if(status==="official"&&!["verified","corrected"].includes(r.status))return false;if(status==="comparison"&&!r.compare)return false;if(status==="negative"&&!r.negative)return false;if(status==="negativeverified"&&(!r.negative||!r.reasonSources.length||r.status==="pending"||r.reason.startsWith("尚未完成網路查證")))return false;if(status==="unresolved"&&r.status!=="pending"&&!(r.negative&&r.reason.startsWith("尚未完成網路查證")))return false;if(status==="material"&&!["prior","material"].includes(r.status))return false;const number=q.match(/^(?:第\s*|題號\s*)?(\d+)\s*(?:題)?$/);if(number)return r.num===Number(number[1]);return q.split(/\s+/).filter(Boolean).every(term=>r.index.includes(normal(term)));}
function appendRefs(detail,refs){
 if(!refs?.length)return;
 const refBox=el("small","依據：");
 for(const s of refs){try{const u=new URL(s.url);if(u.protocol!=="https:"||!/(^|\.)(gov\.tw|cdc\.gov|who\.int)$/.test(u.hostname))continue;const a=el("a",s.label);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";refBox.append(a,document.createTextNode("　"));}catch{}}
 detail.append(refBox);
}
function card(r){
 const a=el("article",undefined,"question"),meta=el("div",undefined,"meta");
 meta.append(el("span","第 "+r.num+" 題","number"),el("span",r.title+" ｜ "+r.topic+(r.page?" ｜ PDF 第 "+r.page+" 頁":"")),el("span",r.exam?examLabel[r.verdict]:statuses[r.status],"auditbadge "+(r.exam&&r.verdict==="diff"?"pending":r.status)));
 const stem=el("p",cleanText(r.question),"stem"),answer=el("div",undefined,"answer "+r.status+(r.negative?" negative":""));
 const textBox=el("div",undefined,"answercontent");
 if(r.status==="pending"){textBox.append(el("small","現行答案｜尚無唯一可確認選項"),el("strong","⚠ 待核對：不列不確定答案為正解"));}
 else{
  const label=r.exam?(r.verdict==="class"?"課堂整理答案":r.verdict==="ok"?"答案（已對照現行法規）":"查證答案（現行法規）"):r.supplement?"講義新增考點（現行法規核對）":r.status==="corrected"?(r.negative?"現行應選的錯誤／不符合項目":"現行修正答案"):r.negative?(r.status==="material"?"教材標示應選項（尚未獨立核對）":"考試應選的錯誤／不符合項目"):r.status==="corrected"?"依現行資料修正的答案":r.status==="verified"?"正確答案":"教材標示答案（未完整核對）";
  const changed=window.OSHA_COMPARE?.has({bank:r.id,topic:r.topic,num:r.num,page:r.page,question:r.question}),lead=!changed?"":["corrected","verified"].includes(r.status)?"查證答案｜":"網站採用｜";
  textBox.append(el("small",lead+(r.compare&&!r.exam&&r.status==="verified"?"現行核對答案／觀念":label)),el("strong",cleanText(r.currentText||r.answer)));
  if(r.code!==null&&r.code!==undefined){const choice=el("span",String(r.code),"choice");choice.setAttribute("aria-label",(r.status==="corrected"?"修正選項 ":"原題選項 ")+r.code);answer.append(choice);}else if(!r.supplement&&!r.exam)textBox.append(el("small","現行答案之原選項代號未確認或不適用"));
 }
 answer.append(textBox);a.append(meta,stem);
 const cmp=window.OSHA_COMPARE?.({bank:r.id,topic:r.topic,num:r.num,page:r.page,question:r.question},null,{originalOnly:true});
 if(r.exam){if(r.classNote){const orig=el("div",undefined,"old-answer");orig.append(el("strong","課堂筆記原文"),el("p",r.classNote));a.append(orig);}}
 else if(cmp){if(r.oldLegalAnswer){const law=el("div",undefined,"old-answer");law.append(el("strong","舊法查證結果"),el("p",r.oldLegalAnswer));cmp.append(law);}a.append(cmp);}
 else if(r.compare){const old=el("div",undefined,"old-answer");old.append(el("strong","舊題原標答案（僅供比對，不代表現行正解）"));const code=r.originalCode!=null?"選項 "+r.originalCode+"｜":"";old.append(el("p",r.originalAnswer?code+r.originalAnswer:"原卷標記矛盾或尚未核對，請看原 PDF 與解析。"));if(r.oldLegalAnswer){old.append(el("strong","舊法查證結果"),el("p",r.oldLegalAnswer));}a.append(old);}
 a.append(answer);
 if(r.negative||r.reason||r.concept){
  const isPending=r.status==="pending"||r.reason.startsWith("尚未完成網路查證");
  const detail=el("div",undefined,"explain"+(isPending?" pending":""));
  detail.append(el("strong",r.status==="pending"?"待核對原因":r.negative?(isPending?"尚未完成網路查證":"錯誤原因與正確觀念"):"核對說明"));
  if(r.reason)detail.append(el("p",r.reason));
  if(r.concept){detail.append(el("strong","正確觀念／現行規定"),el("p",r.concept));}
  appendRefs(detail,r.reasonSources);
  if(!r.reasonSources.length&&!isPending)detail.append(el("small","依教材考點整理，尚未獨立核對官方資料。"));
  a.append(detail);
 }
 const foot=el("div",undefined,"foot");let note=r.sourceNote||"";
 if(/如圖|圖中|如照片|下圖|附圖|如右圖|如左圖|圖示|圖所示/.test(r.question+r.answer))note+=(note?"；":"")+"需參照原圖";
 if(!r.answer.includes("\n①")&&/以上皆|均為上述|以上均|上述皆|選項皆|以上全|上述全/.test(r.answer))note+=(note?"；":"")+"須回原題確認選項";
 foot.append(el("span",note),r.exam?pageLink("看課堂摘要原段落",r.path+(r.anchor?"#"+r.anchor:"")):link(r.page?"原 PDF 約第 "+r.page+" 頁":"原始 PDF",r.path,r.page));a.append(foot);return a;
}
function render(){const pages=Math.max(1,Math.ceil(found.length/pageSize));current=Math.min(Math.max(current,1),pages);const start=(current-1)*pageSize,visible=found.slice(start,start+pageSize);$("count").textContent=found.length?"共 "+found.length.toLocaleString("zh-TW")+" 題｜顯示 "+(start+1)+"–"+(start+visible.length)+" 題":"共 0 題";$("cards").replaceChildren(...visible.map(card));if(!visible.length)$("cards").append(el("p","找不到相符的題目，請換個關鍵字或清除篩選。","empty"));$("page").textContent="第 "+current+" / "+pages+" 頁";$("prev").disabled=current===1;$("next").disabled=current>=pages;}
function shuffle(list){for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;}
function search(){current=1;found=records.filter(matches);if($("shuffle").checked)shuffle(found);render();}
$("query").addEventListener("input",()=>{clearTimeout(timer);timer=setTimeout(search,90)});$("source").addEventListener("change",()=>{setTopics();search()});$("topic").addEventListener("change",search);$("status").addEventListener("change",search);$("shuffle").addEventListener("change",search);$("reshuffle").addEventListener("click",()=>{shuffle(found);current=1;render();$("resultsHead").scrollIntoView({block:"start"})});$("reset").addEventListener("click",()=>{$("query").value="";$("source").value="";$("topic").value="";$("status").value="";setTopics();search();$("query").focus()});$("prev").addEventListener("click",()=>{current--;render();$("resultsHead").scrollIntoView({block:"start"})});$("next").addEventListener("click",()=>{current++;render();$("resultsHead").scrollIntoView({block:"start"})});const wanted=new URLSearchParams(location.search).get("source");if(wanted&&sources.has(wanted)){$("source").value=wanted;setTopics();$("shuffle").checked=false;}search();

