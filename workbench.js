(() => {
'use strict';
const grid=document.getElementById('categoryGrid'),input=document.getElementById('homeQuery'),filters=document.getElementById('homeFilters'),count=document.getElementById('homeCount'),empty=document.getElementById('homeEmpty'),hazard=document.getElementById('hazard-notice'),quick=document.getElementById('quick'),favorite=document.getElementById('favoriteSection'),favoriteGrid=document.getElementById('favoriteGrid'),projectPanel=document.getElementById('projectSearch'),projectStatus=document.getElementById('projectStatus'),projectResults=document.getElementById('projectResults');
if(!grid||!input)return;
const cards=[...grid.querySelectorAll('.hubcard')],hazards=[...hazard.querySelectorAll('.hubcard')],all=[...cards,...hazards];
const categories=['全部','總務行政','文書與公文','會議與簽到','職安與校園','研習與採購','數位工具與技能','我的收藏'];
const KEY='tnmr-workbench-favorites-v1';let saved=[];try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(v))saved=v.filter(x=>typeof x==='string')}catch(e){}
const clean=s=>s.replace(/^\W+\s*/u,'').trim();
const title=card=>card.querySelector('strong')?.textContent.trim()||'行政工具';
const primary=card=>card.querySelector('.hublinks a[href]');
const id=card=>primary(card)?.getAttribute('href')||title(card);
const favoriteButtons=new Map();
let category='全部',query='',seq=0,cache=null,timer=null,hazardWasOpen=hazard.open,wasFiltering=false;
const searchable=new Map(all.map(c=>[c,[title(c),c.querySelector('p')?.textContent,c.dataset.group||'職安與校園',c.dataset.keywords||'危害 告知 職安 廠商 施工 場地借用',...Array.from(c.querySelectorAll('a'),a=>a.textContent)].join(' ').toLocaleLowerCase()]));
function terms(q){return q.toLocaleLowerCase().split(/\s+/).filter(Boolean)}
function matches(text,q){return terms(q).every(t=>text.includes(t))}
function makeLink(a,label,desc){let link=document.createElement('a');link.className='quick-link';link.href=a.href;if(a.target==='_blank'){link.target='_blank';link.rel='noopener noreferrer'}let strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=label;small.textContent=desc;link.append(strong,small);return link}
function refreshFavorites(){favoriteGrid.replaceChildren();for(const c of all){const yes=saved.includes(id(c)),b=favoriteButtons.get(c);if(b){b.textContent=yes?'★ 已收藏':'☆ 收藏';b.setAttribute('aria-pressed',String(yes));b.setAttribute('aria-label',(yes?'取消收藏：':'收藏：')+title(c))}if(yes&&primary(c))favoriteGrid.append(makeLink(primary(c),title(c),c.dataset.group||'職安與校園'))}favorite.hidden=!favoriteGrid.children.length||!!query||category!=='全部'}
for(const c of all){const link=primary(c);if(!link)continue;const b=document.createElement('button');b.type='button';b.className='fav-btn';b.addEventListener('click',()=>{const key=id(c);saved=saved.includes(key)?saved.filter(x=>x!==key):[...saved,key];try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}apply()});c.querySelector('.hublinks').append(b);favoriteButtons.set(c,b)}
for(const group of categories){const b=document.createElement('button');b.type='button';b.textContent=group;b.dataset.group=group;b.addEventListener('click',()=>{category=group;apply();scheduleProject()});filters.append(b)}
function apply(){query=input.value.trim();const filtering=!!query||category!=='全部';if(filtering&&!wasFiltering)hazardWasOpen=hazard.open;
 if(filtering&&grid.classList.contains('order-mode')){const b=document.querySelector('#tools .order-bar .primary');if(b)b.click()}
 document.body.classList.toggle('active-filter',filtering);let main=0,hz=0;
 for(const c of all){const group=c.dataset.group||'職安與校園',show=(category==='全部'||category===group||(category==='我的收藏'&&saved.includes(id(c))))&&matches(searchable.get(c),query);c.hidden=!show;if(show){if(cards.includes(c))main++;else hz++}}
 hazard.hidden=filtering&&hz===0;hazard.open=filtering?hz>0:wasFiltering?hazardWasOpen:hazard.open;wasFiltering=filtering;
 quick.hidden=filtering;count.textContent='顯示 '+(main+hz)+' 項工具';empty.hidden=main+hz!==0;
 for(const b of filters.children){const on=b.dataset.group===category;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))}
 refreshFavorites();
}
async function getProjects(){if(cache)return cache;const response=await fetch('websites.html',{cache:'no-cache'});if(!response.ok)throw Error(response.status);const doc=new DOMParser().parseFromString(await response.text(),'text/html');cache=[...doc.querySelectorAll('article.card')].map(c=>({title:c.querySelector('h3')?.textContent.trim()||'',text:(c.dataset.search||c.textContent).toLocaleLowerCase(),links:[...c.querySelectorAll('a.open')].filter(a=>a.getAttribute('href')).map(a=>({href:new URL(a.getAttribute('href'),location.href).href,label:a.textContent.trim(),target:'_blank'}))}));return cache}
async function searchProjects(token,q){if(!q||!(category==='全部'||category==='職安與校園'||category==='數位工具與技能')){projectPanel.hidden=true;return}projectPanel.hidden=false;projectStatus.textContent='正在查找網站與專案…';projectResults.replaceChildren();try{const list=await getProjects();if(token!==seq)return;const found=list.filter(c=>matches(c.text+' '+c.title.toLocaleLowerCase(),q));projectStatus.textContent=found.length?'找到 '+found.length+' 個相關主題，可直接開啟網站。':'沒有其他符合的網站或專案。';for(const c of found){for(const l of c.links.slice(0,2)){const a=document.createElement('a');a.href=l.href;a.target='_blank';projectResults.append(makeLink(a,c.title,l.label))}}}catch(e){if(token===seq)projectStatus.textContent='網站索引暫時無法載入。可直接進入完整總覽。'}}
function scheduleProject(){clearTimeout(timer);const token=++seq;projectResults.replaceChildren();projectPanel.hidden=true;timer=setTimeout(()=>searchProjects(token,query),200)}
input.addEventListener('input',()=>{apply();scheduleProject()});document.getElementById('homeSearchForm').addEventListener('submit',e=>{e.preventDefault();apply();scheduleProject();document.getElementById('tools').scrollIntoView({block:'start'})});document.getElementById('homeClear').addEventListener('click',()=>{input.value='';category='全部';apply();scheduleProject();input.focus()});document.querySelectorAll('[data-query]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.query;category='全部';apply();scheduleProject();document.getElementById('tools').scrollIntoView({block:'start'})}));
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();input.focus()}if(e.key==='Escape'&&document.activeElement===input){input.value='';category='全部';apply();scheduleProject()}});
apply();
})();