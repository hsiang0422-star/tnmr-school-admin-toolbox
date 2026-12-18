(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const input=$('fileInput'), convert=$('convert'), clear=$('clear'), sample=$('sample'), status=$('status');
  let file=null, worker=null, timeout=null, url=null, busy=false;
  function message(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
  function resetResult(){if(url)URL.revokeObjectURL(url);url=null;$('result').hidden=true;$('download').removeAttribute('href');$('warnings').replaceChildren();$('warningBox').hidden=true;}
  function select(next){
    if(busy)return;
    resetResult(); file=null;convert.disabled=true;$('selected').hidden=true;
    if(!next){input.value='';message('請選擇 DOCX 或 XLSX 文件。');return;}
    if(!/\.(docx|xlsx)$/i.test(next.name)){input.value='';message('只支援 .docx 和 .xlsx。舊版 Word／Excel 請先另存新格式。',true);return;}
    if(next.size>20*1024*1024||next.size===0){input.value='';message('請選擇有內容、大小不超過 20 MB 的檔案。',true);return;}
    file=next;$('fileName').textContent=next.name;
    $('fileMeta').textContent=(next.size/1024/1024).toFixed(2)+' MB · 將轉成 '+(/\.docx$/i.test(next.name)?'ODT 文字文件':'ODS 試算表');
    $('selected').hidden=false;convert.disabled=false;message('文件已就緒，可以開始轉換。');
  }
  function setBusy(value){busy=value;input.disabled=value;convert.disabled=value||!file;clear.disabled=value;sample.disabled=value;convert.textContent=value?'正在轉換，請稍候…':'轉換並準備下載 →';$('converter').setAttribute('aria-busy',String(value));}
  function stop(){if(worker)worker.terminate();worker=null;clearTimeout(timeout);timeout=null;setBusy(false);}
  async function run(){
    if(!file||busy)return;resetResult();setBusy(true);message('正在轉換文件，檔案仍保留在你的裝置。');
    try{
      const extension=file.name.split('.').pop().toLowerCase();
      const bytes=await file.arrayBuffer();worker=new Worker('odf-worker.js?v=20261218-1');
      timeout=setTimeout(()=>{stop();message('轉換時間超過 90 秒，請拆分文件或使用 LibreOffice 轉換。',true);},90000);
      worker.onerror=()=>{stop();message('轉換引擎無法執行。請重新整理網頁；本機使用時請從啟動工具開啟。',true);};
      worker.onmessage=({data})=>{
        stop();if(!data.ok){message('轉換失敗：'+data.error,true);return;}
        const output=file.name.replace(/\.(docx|xlsx)$/i,extension==='docx'?'.odt':'.ods');
        const type=extension==='docx'?'application/vnd.oasis.opendocument.text':'application/vnd.oasis.opendocument.spreadsheet';
        url=URL.createObjectURL(new Blob([data.bytes],{type}));$('download').href=url;$('download').download=output;$('outputName').textContent=output;
        if(data.warnings?.length){$('warningTitle').textContent='有 '+data.warnings.length+' 項轉換提醒';$('warningBox').hidden=false;for(const warning of data.warnings){const li=document.createElement('li');li.textContent=warning;$('warnings').append(li);}}
        $('result').hidden=false;message(data.warnings?.length?'轉換完成，請查看提醒並核對文件。':'轉換完成，可以下載 ODF 檔案。');$('download').focus();
      };
      worker.postMessage({bytes,extension},[bytes]);
    }catch(e){stop();message('無法轉換：'+e.message,true);}
  }
  input.addEventListener('change',()=>select(input.files[0]));clear.addEventListener('click',()=>select(null));convert.addEventListener('click',run);
  const drop=$('dropzone');
  for(const event of ['dragenter','dragover'])drop.addEventListener(event,e=>{e.preventDefault();if(!busy)drop.classList.add('dragover');});
  for(const event of ['dragleave','drop'])drop.addEventListener(event,e=>{e.preventDefault();drop.classList.remove('dragover');});
  drop.addEventListener('drop',e=>{if(busy)return;if(e.dataTransfer.files.length!==1){message('請一次選擇 1 個文件。',true);return;}select(e.dataTransfer.files[0]);});
  sample.addEventListener('click',async()=>{try{sample.disabled=true;message('正在讀取範例文件…');const r=await fetch('odf-sample.docx');if(!r.ok)throw new Error('範例無法讀取');select(new File([await r.arrayBuffer()],'ODF轉檔範例.docx'));}catch(e){message(e.message,true);}finally{sample.disabled=false;}});
  window.addEventListener('pagehide',()=>{if(worker)worker.terminate();if(url)URL.revokeObjectURL(url);});
})();
