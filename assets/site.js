/* Everything a page does after loading. No outside code; works from a web server and from the disk. */
(function () {
  const root = document.body.dataset.root || '';
  const disk = location.protocol === 'file:';
  /* addresses end in "/"; a folder opened straight from the disk needs the file name added */
  const fix = u => disk ? u.replace(/(^|\/)(\?[^#]*)?(#.*)?$/, (m, a, q, h) => a + 'index.html' + (q || '') + (h || '')) : u;
  if (disk) for (const a of document.querySelectorAll('a[href]')) {
    const h = a.getAttribute('href');
    if (!/^([a-z]+:|#)/i.test(h)) a.setAttribute('href', fix(h));
  }

  document.addEventListener('click', e => {
    const title = e.target.closest('.callout.is-collapsible > .callout-title');
    if (title && !e.target.closest('a')) {
      const c = title.parentElement, shut = c.classList.toggle('is-collapsed');
      title.querySelector('.callout-fold').classList.toggle('is-collapsed', shut);
    }
    const tab = e.target.closest('.bases-header button');
    if (tab) {
      const box = tab.closest('.bases-embed');
      for (const b of box.querySelectorAll('.bases-header button')) b.setAttribute('aria-pressed', b === tab);
      for (const v of box.querySelectorAll('.bases-view')) v.hidden = v.dataset.view !== tab.dataset.view;
    }
    if (e.target.closest('.menu-button')) document.body.classList.toggle('drawer');
    else if (!e.target.closest('.mod-left-split')) document.body.classList.remove('drawer');
    if (!e.target.closest('.search') && results) results.hidden = true;
  });

  /* tree pages: fit to width or full size */
  const canvas = document.querySelector('.canvas');
  if (canvas) {
    const zoom = k => {
      const z = k === 'fit' ? Math.min(1, (canvas.parentElement.clientWidth - 4) / canvas.dataset.w) : 1;
      canvas.style.zoom = z;
    };
    for (const b of document.querySelectorAll('[data-zoom]')) b.onclick = () => zoom(b.dataset.zoom);
    zoom('fit');
  }

  /* hover preview: the real page, in a small window */
  let pop = null, showTimer = 0, hideTimer = 0;
  const close = () => { if (pop) pop.remove(); pop = null; };
  if (!document.body.classList.contains('preview') && matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseover', e => {
      const a = e.target.closest('a.pl');
      if (!a || !a.getAttribute('href') || a.closest('.pager')) return;
      clearTimeout(showTimer); clearTimeout(hideTimer);
      showTimer = setTimeout(() => {
        close();
        const [base, hash] = a.getAttribute('href').split('#');
        pop = document.createElement('div'); pop.className = 'popover hover-popover';
        const f = document.createElement('iframe'); f.src = base + '?preview' + (hash ? '#' + hash : ''); pop.appendChild(f);
        const r = a.getBoundingClientRect(), w = Math.min(520, innerWidth * .92), h = 420;
        pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 12)) + scrollX + 'px';
        pop.style.top = (r.bottom + h + 10 < innerHeight ? r.bottom + 6 : Math.max(52, r.top - h - 6)) + scrollY + 'px';
        pop.onmouseenter = () => clearTimeout(hideTimer);
        pop.onmouseleave = () => { hideTimer = setTimeout(close, 200); };
        a.onmouseleave = () => { clearTimeout(showTimer); hideTimer = setTimeout(close, 300); };
        document.body.appendChild(pop);
      }, 350);
    });
    document.addEventListener('mouseout', e => { if (e.target.closest('a.pl')) { clearTimeout(showTimer); if (pop) hideTimer = setTimeout(close, 300); } });
  }

  /* search: page list first, then only the pieces of the word index that the query needs */
  const input = document.querySelector('.search input'), results = document.querySelector('.search-results');
  if (!input) return;
  const shards = {}, waiting = {};
  window.SEARCH_SHARD = (k, terms) => { shards[k] = terms; };
  const load = src => waiting[src] || (waiting[src] = new Promise(done => {
    const s = document.createElement('script'); s.src = root + 'assets/search/' + src; s.onload = s.onerror = done; document.head.appendChild(s);
  }));
  const fold = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const split = s => fold(s).match(/[a-z0-9]{2,}/g) || [];
  let turn = 0, sel = -1;
  async function search() {
    const mine = ++turn, q = input.value.trim();
    if (q.length < 2) { results.hidden = true; return; }
    await load('pages.js');
    const all = window.SEARCH_PAGES, stop = new Set(window.SEARCH_STOP), have = new Set(window.SEARCH_SHARDS);
    let terms = split(q).filter(w => !stop.has(w));
    if (!terms.length) terms = split(q);
    await Promise.all(terms.map(w => w.slice(0, 2)).filter(k => have.has(k)).map(k => load('t-' + k + '.js')));
    if (mine !== turn) return;
    if (!all.folded) all.folded = all.map(p => [fold(p[1] + ' ' + p[4]), fold(p[3])]);
    let score = null;
    for (const w of terms) {
      const s = new Map();
      for (const [term, gaps] of Object.entries(shards[w.slice(0, 2)] || {})) if (term.startsWith(w)) {
        let n = 0; for (const g of gaps) { n += g; s.set(n, Math.max(s.get(n) || 0, term === w ? 3 : 2)); }
      }
      all.folded.forEach(([t, about], i) => {
        const pts = t.includes(w) ? (t.startsWith(w) ? 40 : 25) : about.includes(w) ? 8 : 0;
        if (pts) s.set(i, (s.get(i) || 0) + pts);
      });
      score = score ? new Map([...score].filter(([i]) => s.has(i)).map(([i, v]) => [i, v + s.get(i)])) : s;
    }
    const whole = fold(q);
    const list = [...score].map(([i, v]) => [i, v + (fold(all[i][1]) === whole ? 200 : 0)]).sort((a, b) => b[1] - a[1] || all[a[0]][1].localeCompare(all[b[0]][1]));
    results.textContent = ''; sel = -1;
    const head = document.createElement('div'); head.textContent = list.length ? list.length + ' pages' : 'No page found'; results.appendChild(head);
    for (const [i] of list.slice(0, 40)) {
      const [url, title, field, about] = all[i];
      const a = document.createElement(url === null ? 'div' : 'a');
      if (url !== null) a.href = fix(root + url || './'); else a.className = 'not-in-sample';
      const b = document.createElement('b'); b.textContent = title; a.appendChild(b);
      const s = document.createElement('small'); s.textContent = [field, url === null ? '(not in this sample)' : '', about].filter(Boolean).join(' · '); a.appendChild(s);
      results.appendChild(a);
    }
    results.hidden = false;
  }
  let timer = 0;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(search, 120); });
  input.addEventListener('focus', () => { load('pages.js'); if (input.value) search(); });
  input.addEventListener('keydown', e => {
    const items = [...results.querySelectorAll('a')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % (items.length || 1);
      items.forEach((a, i) => a.classList.toggle('sel', i === sel));
      if (items[sel]) items[sel].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items.length) location.href = items[Math.max(0, sel)].href;
    else if (e.key === 'Escape') { results.hidden = true; }
  });
  const q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; search(); }
})();
/* [!steps] and [!round] are ordinary lists in the page and are laid out here, as the vault add-on does */
(function () {
  for (const c of document.querySelectorAll('.callout[data-callout="steps"], .callout[data-callout="round"]')) {
    const li = [...c.querySelectorAll('.callout-content > .el-ul > ul > li, .callout-content > ul > li')], title = c.querySelector('.callout-title-inner'), pic = c.querySelector('.callout-content img');
    if (!li.length) continue;
    const mk = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
    if (c.dataset.callout === 'steps') {
      const g = mk('div', 'ag-steps');
      li.forEach((x, i) => { const d = mk('div'), b = mk('b'), st = x.querySelector('strong'), p = mk('p'); b.textContent = i + 1; if (st) st.remove(); const br = x.querySelector('br'); if (br) br.remove(); p.append(...x.childNodes); d.append(b, st || '', p); g.append(d); });
      if (pic) {
        const w = mk('div', 'ag-course'), f = mk('figure', 'ag-by'), cap = mk('figcaption'), par = pic.closest('p');
        cap.append(...[...c.querySelectorAll('.callout-content p')].filter(p => p !== par && !p.closest('li')).flatMap(p => [...p.childNodes])); f.append(pic, cap); w.append(g, f); c.replaceWith(w);
      } else c.replaceWith(g);
    } else {
      const DYE = ['#241816', '#3c1013', '#5a0f14', '#7a1218', '#8f161c'], w = mk('div', 'ag-loop'), o = mk('ol'), p = mk('p'); o.style.gridTemplateColumns = `repeat(${li.length},1fr)`;
      li.forEach((x, i) => { const [a, ...b] = x.textContent.trim().split(' | '), l = mk('li'), t = mk('i'); t.textContent = a; l.style.setProperty('--c', DYE[Math.round(i * 4 / Math.max(1, li.length - 1))]); l.append(t, b.join(' | ')); o.append(l); });
      p.textContent = title ? title.textContent : ''; w.append(o, p); c.replaceWith(w);
    }
  }
})();
