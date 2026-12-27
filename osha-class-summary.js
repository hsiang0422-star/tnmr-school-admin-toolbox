/* 課堂錄音筆記：內容保留於 HTML，搜尋與閱讀設定在本機運作。 */
(() => {
  'use strict';
  document.documentElement.classList.add('js-enhanced');
  const $ = id => document.getElementById(id);
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const chapterById = new Map(chapters.map(chapter => [chapter.id, chapter]));
  const blocks = [...document.querySelectorAll('[data-note-block]')];
  const links = [...document.querySelectorAll('[data-chapter-link]')];
  const search = $('note-search');
  const review = $('review-only');
  const result = $('note-results');
  const picker = $('chapter-picker');
  const sizeKey = 'tnmr-osha-recording-notes-size-v1';
  const notesId = document.body.dataset.notesId || '';
  const bookmarkKey = 'tnmr-osha-recording-notes-chapter-v1' + (notesId ? '-' + notesId : '');
  const defaultResult = result.textContent;
  const reviewLabel = document.body.dataset.reviewLabel || '待核對內容';
  const textIndex = new Map(blocks.map(block => [block, (block.closest('[data-chapter]').dataset.title + '\n' + (block.closest('[data-chapter]').querySelector('.recording-source')?.textContent || '') + '\n' + block.textContent).toLocaleLowerCase()]));
  let priorOpen = null;
  let inputTimer;
  const read = key => { try { return localStorage.getItem(key); } catch (_) { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch (_) { /* 無儲存權限仍可閱讀。 */ } };
  function removeHighlights() {
    document.querySelectorAll('mark[data-note-match]').forEach(mark => {
      const parent = mark.parentNode;
      mark.replaceWith(document.createTextNode(mark.textContent));
      parent.normalize();
    });
  }
  function highlight(block, words) {
    if (!words.length) return;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const original = node.nodeValue;
      const folded = original.toLocaleLowerCase();
      let cursor = 0;
      const fragment = document.createDocumentFragment();
      let found = false;
      while (cursor < original.length) {
        const hits = words.map(word => ({ start: folded.indexOf(word, cursor), word })).filter(hit => hit.start >= 0).sort((a, b) => a.start - b.start || b.word.length - a.word.length);
        if (!hits.length) break;
        const hit = hits[0];
        fragment.append(document.createTextNode(original.slice(cursor, hit.start)));
        const mark = document.createElement('mark');
        mark.dataset.noteMatch = '';
        mark.textContent = original.slice(hit.start, hit.start + hit.word.length);
        fragment.append(mark);
        cursor = hit.start + hit.word.length;
        found = true;
      }
      if (found) {
        fragment.append(document.createTextNode(original.slice(cursor)));
        node.replaceWith(fragment);
      }
    }
  }
  function syncUrl() {
    const url = new URL(location.href);
    search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
    review.checked ? url.searchParams.set('review', '1') : url.searchParams.delete('review');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }
  function render() {
    clearTimeout(inputTimer);
    const words = [...new Set(search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean))];
    const filtering = words.length > 0 || review.checked;
    if (filtering && priorOpen === null) priorOpen = new Set(chapters.filter(chapter => chapter.open).map(chapter => chapter.id));
    removeHighlights();
    let visible = 0;
    blocks.forEach(block => {
      const matches = words.every(word => textIndex.get(block).includes(word)) && (!review.checked || block.dataset.review === 'true');
      block.hidden = !matches;
      if (matches) { visible++; highlight(block, words); }
    });
    let visibleChapters = 0;
    chapters.forEach(chapter => {
      const shown = [...chapter.querySelectorAll('[data-note-block]')].some(block => !block.hidden);
      chapter.hidden = !shown;
      if (shown) visibleChapters++;
      if (filtering && shown) chapter.open = true;
      if (!filtering && priorOpen !== null) chapter.open = priorOpen.has(chapter.id);
    });
    if (!filtering) priorOpen = null;
    $('no-notes').hidden = visible > 0;
    document.body.classList.toggle('review-active', review.checked);
    result.textContent = filtering ? `找到 ${visible} 則筆記，分布於 ${visibleChapters} 個段落${review.checked ? `；已篩選${reviewLabel}` : ''}。` : defaultResult;
    syncUrl();
  }
  function clear() { search.value = ''; review.checked = false; render(); }
  function setCurrent(id) {
    links.forEach(link => link.dataset.chapterLink === id ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
    picker.value = id;
    const resume = $('continue-reading');
    resume.href = '#' + id;
    resume.dataset.chapterLink = id;
    resume.textContent = '繼續閱讀：' + chapterById.get(id).dataset.title;
    resume.hidden = false;
    save(bookmarkKey, id);
  }
  function goTo(id, scroll = true) {
    const chapter = chapterById.get(id);
    if (!chapter) return;
    if (search.value || review.checked) clear();
    chapter.open = true;
    setCurrent(id);
    const url = new URL(location.href);
    url.hash = id;
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    if (scroll) chapter.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-chapter-link]');
    if (link && chapterById.has(link.dataset.chapterLink)) { event.preventDefault(); goTo(link.dataset.chapterLink); }
    const chip = event.target.closest('[data-keyword]');
    if (chip) { search.value = chip.dataset.keyword; review.checked = false; render(); }
  });
  search.addEventListener('input', () => { clearTimeout(inputTimer); inputTimer = setTimeout(render, 100); });
  review.addEventListener('change', render);
  $('clear-search').addEventListener('click', clear);
  $('expand-all').addEventListener('click', () => chapters.filter(chapter => !chapter.hidden).forEach(chapter => { chapter.open = true; }));
  $('collapse-all').addEventListener('click', () => chapters.forEach(chapter => { chapter.open = false; }));
  picker.addEventListener('change', () => goTo(picker.value));
  chapters.forEach(chapter => chapter.querySelector('summary').addEventListener('click', () => { if (!chapter.open && !search.value && !review.checked) setCurrent(chapter.id); }));
  function setSize(large) { document.documentElement.classList.toggle('large-notes', large); $('large-text').setAttribute('aria-pressed', String(large)); }
  setSize(read(sizeKey) === 'large');
  $('large-text').addEventListener('click', () => { const large = $('large-text').getAttribute('aria-pressed') !== 'true'; setSize(large); save(sizeKey, large ? 'large' : 'normal'); });
  const params = new URLSearchParams(location.search);
  search.value = (params.get('q') || '').slice(0, 160);
  review.checked = params.get('review') === '1';
  const bookmark = read(bookmarkKey);
  if (chapterById.has(bookmark)) setCurrent(bookmark);
  const anchor = location.hash.slice(1);
  if (chapterById.has(anchor) && !search.value && !review.checked) goTo(anchor, false);
  render();
  let printState;
  window.addEventListener('beforeprint', () => { printState = { open: chapters.filter(chapter => chapter.open).map(chapter => chapter.id), q: search.value, review: review.checked }; clear(); chapters.forEach(chapter => { chapter.open = true; }); });
  window.addEventListener('afterprint', () => { if (!printState) return; chapters.forEach(chapter => { chapter.open = printState.open.includes(chapter.id); }); search.value = printState.q; review.checked = printState.review; render(); printState = null; });
})();
