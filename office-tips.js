const tips = [
  {
    "app": "Word",
    "title": "📱 在文件產生 QR Code",
    "scene": "公告放入報名表或會議簽到連結。",
    "steps": [
      "按 Ctrl＋F9 建立功能變數大括號。",
      "在括號內貼上下方指令，將網址換成自己的連結。",
      "按 Alt＋F9 切換顯示；需要更新時，選取欄位按 F9。"
    ],
    "example": "DISPLAYBARCODE \"https://www.kocpc.com.tw\" QR \\q 3",
    "note": "大括號不能手打；使用半形直引號。Mac 與網頁版不支援此功能。完成後先用手機掃描確認網址。",
    "source": "https://support.microsoft.com/en-us/word/field-codes-displaybarcode",
    "platform": "Windows 桌面版"
  },
  {
    "app": "Word",
    "title": "🏷️ 在文件產生條碼",
    "scene": "建立物品識別標籤。",
    "steps": [
      "按 Ctrl＋F9 建立功能變數。",
      "貼上下方指令，再按 Alt＋F9 顯示條碼。"
    ],
    "example": "DISPLAYBARCODE \"490123456789\" EAN13 \\t",
    "note": "\\t 會顯示條碼文字。不同條碼格式有不同的資料規則；此範例不代表已取得正式商品編碼。",
    "source": "https://support.microsoft.com/en-us/word/field-codes-displaybarcode",
    "platform": "Windows 桌面版"
  },
  {
    "app": "Word",
    "title": "⌨️ 列出 Word 指令與快捷鍵",
    "scene": "把常用指令整理成查閱表。",
    "steps": [
      "Windows 按 Alt＋F8；Mac 按 Option＋F8 開啟巨集視窗。",
      "在「巨集位置」選擇 Word 命令，尋找 ListCommands 並執行。",
      "依對話框選擇列出範圍，Word 會建立一份指令對照文件。"
    ],
    "example": "ListCommands",
    "note": "部分鍵盤需搭配 Fn；選項名稱可能隨版本與語言不同。",
    "source": "https://learn.microsoft.com/en-us/office/vba/api/word.application.listcommands",
    "platform": "Windows／Mac 桌面版"
  },
  {
    "app": "Word",
    "title": "📝 用範例文字測試排版",
    "scene": "先看公告或報告的字級、行距與分頁。",
    "steps": [
      "在空白段落輸入下方指令。",
      "按 Enter 產生範例文字，再調整版面。"
    ],
    "example": "=rand(3,5)",
    "note": "可用 =rand() 產生預設文字；括號中的數字調整段落數及每段文字量。這是測試文字，定稿前記得替換。",
    "source": "https://support.microsoft.com/en-us/word/how-to-insert-sample-text-in-microsoft-office-word",
    "platform": "Windows／Mac 桌面版"
  },
  {
    "app": "Word",
    "title": "🕒 插入日期並固定定稿時間",
    "scene": "製作文件範本，或固定會議紀錄的日期。",
    "steps": [
      "Windows：日期 Alt＋Shift＋D，時間 Alt＋Shift＋T。",
      "Mac：日期 Control＋Shift＋D，時間 Control＋Shift＋T。",
      "要固定成文字，選取欄位後：Windows 按 Ctrl＋Shift＋F9；Mac 按 Command＋Shift＋F9。"
    ],
    "example": "",
    "note": "解除欄位連結會轉為固定文字。若只要暫時鎖定欄位：Windows 用 Ctrl＋F11，Mac 用 Command＋F11。",
    "source": "https://support.microsoft.com/en-us/accessibility/word/keyboard-shortcuts-in-word",
    "platform": "Windows／Mac 桌面版"
  },
  {
    "app": "Excel",
    "title": "💰 用 SUM 加總經費",
    "scene": "加總修繕費、採購費或各項支出。",
    "steps": [
      "假設金額在 B2 到 B20。",
      "在總計儲存格輸入公式，再按 Enter。"
    ],
    "example": "=SUM(B2:B20)",
    "note": "範圍請依實際資料調整；金額若被儲存為文字，需先轉成數字。",
    "source": "https://support.microsoft.com/en-us/excel/functions/sum-function",
    "platform": "Windows／Mac／網頁版"
  },
  {
    "app": "Excel",
    "title": "🧮 用 SUMIF 依類別加總",
    "scene": "只計算「修繕」類別的費用。",
    "steps": [
      "A2:A100 放類別，B2:B100 放金額。",
      "輸入下方公式，計算類別等於「修繕」的金額。"
    ],
    "example": "=SUMIF(A2:A100,\"修繕\",B2:B100)",
    "note": "條件範圍與加總範圍應對齊，文字條件要加半形雙引號。",
    "source": "https://support.microsoft.com/en-us/excel/functions/sumif-function",
    "platform": "Windows／Mac／網頁版"
  },
  {
    "app": "Excel",
    "title": "✅ 用 COUNTIF 統計完成件數",
    "scene": "快速統計修繕清單的已完成案件。",
    "steps": [
      "假設 C2:C100 是辦理狀態。",
      "輸入下方公式，計算「已完成」出現幾次。"
    ],
    "example": "=COUNTIF(C2:C100,\"已完成\")",
    "note": "狀態文字請統一；「完成」與「已完成」是不同條件。",
    "source": "https://support.microsoft.com/en-au/excel/get-started/use-the-countif-function-in-microsoft-excel",
    "platform": "Windows／Mac／網頁版"
  },
  {
    "app": "Excel",
    "title": "📌 凍結標題列與欄位",
    "scene": "清單很長，往下捲動仍看得到欄位名稱。",
    "steps": [
      "若要保留第 1 列及 A 欄，先選取 B2。",
      "到「檢視」→「凍結窗格」→「凍結窗格」。",
      "要恢復時，在同一選單選擇「取消凍結窗格」。"
    ],
    "example": "",
    "note": "凍結會保留選取儲存格上方的列，以及左側的欄。",
    "source": "https://support.microsoft.com/en-gb/excel/get-started/freeze-panes-to-lock-rows-and-columns",
    "platform": "Windows／Mac 桌面版"
  },
  {
    "app": "Excel",
    "title": "🔎 用篩選找出待辦案件",
    "scene": "從修繕清單找出特定處室或未完成案件。",
    "steps": [
      "選取包含標題的資料範圍。",
      "到「資料」→「篩選」，點欄位標題旁的箭頭。",
      "勾選要看的狀態或處室；清除篩選可恢復顯示全部資料。"
    ],
    "example": "",
    "note": "篩選會隱藏不符合條件的列，不會刪除它們。",
    "source": "https://support.microsoft.com/en-us/excel/get-started/filter-data-in-a-range-or-table-in-excel",
    "platform": "Windows／Mac／網頁版"
  },
  {
    "app": "Excel",
    "title": "↵ 在同一格內換行",
    "scene": "一格放多項工作說明，避免整列文字擠在一起。",
    "steps": [
      "編輯儲存格，把游標放在要換行的位置。",
      "Windows 按 Alt＋Enter；Mac 按 Control＋Option＋Return。"
    ],
    "example": "",
    "note": "若顯示不完整，可在「常用」開啟自動換列，並調整列高。",
    "source": "https://support.microsoft.com/en-us/accessibility/excel/keyboard-shortcuts-in-excel",
    "platform": "Windows／Mac 桌面版"
  },
  {
    "app": "Excel",
    "title": "🔗 兩欄合併並保留換行",
    "scene": "將姓名與聯絡方式合併到同一儲存格，適合聯絡名冊、廠商資料及標籤。",
    "steps": [
      "假設 A2 為姓名、B2 為聯絡方式，在 C2 輸入下方公式。",
      "CHAR(10) 代表換行字元；& 用來串接兩欄文字。",
      "選取 C 欄，在「常用」開啟「自動換列」，必要時調整列高。",
      "按 Enter 後，雙擊 C2 右下角填滿控點，或向下拖曳套用公式，逐列核對內容。",
      "原圖的另一種做法：在公式 =A2&\"\"&B2 的兩個雙引號之間，Windows 按 Alt＋Enter 插入換行。"
    ],
    "example": "=A2&CHAR(10)&B2",
    "note": "來源：使用者提供的「小李教辦公Excel」教學圖。此處補充 CHAR(10) 公式，並提醒開啟自動換列。電話號碼若含前導 0，原始資料應以文字儲存；這是串接內容，不是合併儲存格。",
    "source": "https://support.microsoft.com/en-us/accessibility/excel/keyboard-shortcuts-in-excel",
    "platform": "Windows／Mac／網頁版（公式）"
  }
];
let active='全部', toastTimer;
const search=document.querySelector('#search'),cards=document.querySelector('#cards');
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function notify(message){const n=document.querySelector('#toast');n.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.textContent='',4000);}
async function copyExample(text,button){try{await navigator.clipboard.writeText(text);notify('已複製，可貼到 Word 或 Excel。');}catch(error){const pre=button.previousElementSibling;const range=document.createRange();range.selectNodeContents(pre);const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);notify('無法自動複製，已選取範例，請長按或用 Ctrl＋C／Command＋C 複製。');}}
function render(){const query=search.value.trim().toLocaleLowerCase();const result=tips.filter(t=>(active==='全部'||t.app===active)&&Object.values(t).join(' ').toLocaleLowerCase().includes(query));cards.replaceChildren();for(const t of result){const card=el('article','card '+t.app.toLowerCase()),tags=el('div','tags');tags.append(el('span','tag',t.app),el('span','platform',t.platform));card.append(tags,el('h2','',t.title),el('p','scene',t.scene));const list=el('ol');for(const step of t.steps)list.append(el('li','',step));card.append(list);if(t.example){const pre=el('pre'),code=el('code','',t.example),button=el('button','copy','📋 複製範例');pre.append(code);button.type='button';button.setAttribute('aria-label','複製範例：'+t.title);button.onclick=()=>copyExample(t.example,button);card.append(pre,button);}card.append(el('p','note',t.note));const source=el('a','source','微軟操作說明 ↗');source.href=t.source;source.target='_blank';source.rel='noopener noreferrer';card.append(source);cards.append(card);}document.querySelector('#count').textContent='顯示 '+result.length+' ／ '+tips.length+' 個技巧';document.querySelector('#empty').hidden=result.length!==0;}
search.addEventListener('input',render);document.querySelector('#clear').onclick=()=>{search.value='';render();search.focus();};document.querySelectorAll('[data-app]').forEach(button=>button.onclick=()=>{active=button.dataset.app;document.querySelectorAll('[data-app]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));render();});render();
