"use strict";
// 錯題本：紀錄只存在這台裝置的瀏覽器（localStorage），不上傳
window.OSHA_WRONG=(()=>{
const KEY="osha-wrong-v1",NEED=5,SHARE=0.3;
let memory={},persistent=true;
const norm=s=>String(s||"").replace(/[\s　，。；、：:（）()「」『』"']/g,"").toLowerCase();
const id=x=>norm(x.question)+"|"+(x.options||[]).map(norm).sort().join("|");
function read(){
  try{const v=JSON.parse(localStorage.getItem(KEY)||"{}");if(v&&typeof v==="object"){memory=v;return v}}catch(e){persistent=false}
  return memory;
}
function write(v){memory=v;try{localStorage.setItem(KEY,JSON.stringify(v));persistent=true}catch(e){persistent=false}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// 「以上皆是／以上皆非」這類總括選項固定排在最後，其他選項才打亂
const PINNED=/^\s*(以上|上述|上列|前[三3][者項]|前述|都不|兩者[均皆])/;
function order(opts){const free=[],last=[];opts.forEach((o,i)=>(PINNED.test(o)?last:free).push(i));return shuffle(free).concat(last)}
// 作答後呼叫：答錯收進錯題本並歸零；錯題連續答對 NEED 次就移出
function record(x,ok){
  if(!x||!Array.isArray(x.options))return null;
  const all=read(),k=id(x),e=all[k];
  if(!ok){
    all[k]={bank:x.bank,title:x.title,topic:x.topic,num:x.num,page:x.page,question:x.question,options:[...x.options],answer:x.answer,wrong:(e?e.wrong:0)+1,streak:0,at:Date.now()};
    write(all);return{state:"added",streak:0,wrong:all[k].wrong};
  }
  if(!e)return null;
  e.streak=(e.streak||0)+1;e.at=Date.now();
  if(e.streak>=NEED){delete all[k];write(all);return{state:"removed",streak:NEED}}
  write(all);return{state:"progress",streak:e.streak};
}
// 抽題：每次最多三成（至少 1 題）從錯題抽，其餘從沒有錯過的題目抽
function pick(pool,n){
  const all=read(),seen=new Set(),wrong=[],rest=[];
  for(const x of shuffle(pool)){
    const k=Array.isArray(x.options)?id(x):null;
    if(k&&all[k]){if(!seen.has(k)){seen.add(k);wrong.push(x)}}else rest.push(x);
  }
  const size=Math.min(n,wrong.length+rest.length);
  const first=wrong.slice(0,Math.min(wrong.length,Math.ceil(size*SHARE)));
  const others=rest.slice(0,size-first.length);
  const extra=wrong.slice(first.length,first.length+size-first.length-others.length);
  return shuffle(first.concat(others,extra));
}
// 答對但不熟的題目可手動收錄，保留原有答錯次數。
function save(x){
  if(!x||!Array.isArray(x.options))return false;
  const all=read(),k=id(x);
  if(!all[k]){
    all[k]={bank:x.bank,title:x.title,topic:x.topic,num:x.num,page:x.page,question:x.question,options:[...x.options],answer:x.answer,wrong:0,streak:0,at:Date.now(),manual:true};
    write(all);
  }
  return true;
}
return{NEED,id,norm,order,shuffle,record,pick,save,has:x=>!!read()[id(x)],
  list:()=>Object.entries(read()).map(([k,v])=>({key:k,...v})),
  count:()=>Object.keys(read()).length,
  remove:k=>{const all=read();delete all[k];write(all)},
  persistent:()=>{read();return persistent}};
})();
