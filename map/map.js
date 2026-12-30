'use strict';
/* Encyclopedia Map. One add-on, two things, each in its own closure:
     Wheel  "The map" (block kmsmap, ribbon and command): every page on one wheel, or as islands
     Cards  "Choose a field" (block kmsfields): fifteen field cards, then a field, then a page in its place
   Plain JavaScript, no build step. Neither closure knows about Obsidian, so test.html runs this same file.
   Colour means one thing on the wheel: the field. */

/* ================================================================ the wheel */
const Wheel = (function () {
  const TAU = Math.PI * 2;
  const LEVELS = ['front', 'field', 'category', 'core', 'subpage'];
  const LEVEL_NAMES = ['Home page', 'Field', 'Category', 'Core page', 'Subpage'];
  const UNWRITTEN_ALPHA = .42; /* unwritten: the same color, dimmer */
  /* every color comes from a --map-* variable declared at the top of styles.css */
  const THEME = ['bg', 'text', 'text-strong', 'muted', 'link', 'near', 'halo', 'tip', 'name', 'name-head', 'name-dim', 'name-row', 'border', 'disc', 'bronze', 'sheet'];
  const KINDS = ['idea', 'argument', 'system', 'test', 'event', 'text', 'body', 'person', 'place'];
  const HUES = { 'My own ideas and systems': 42, 'Reality and nature': 168, 'Mind and experience': 322, 'Knowledge and reasoning': 204, 'Ethics and value': 12, 'The person': 262, 'Relationships and the body': 344, 'Power and freedom': 28, 'Society and culture': 186, 'Work, property and economy': 88, 'Law and government': 222, 'Force, war and political orders': 0, 'History and change': 54, 'Technology and artificial intelligence': 192, 'Religion': 282 };
  const DOT = [11, 22, 5.2, 3, 2.3], MINR = [7, 20, 2.6, 1.6, 1.15], MAXR = [22, 38, 15, 12, 9];
  const BEAD = [0, .8, 1, 1.35, 2.2, 5]; /* a page's size is its importance, 1 to 5 */
  const RIM = 878;
  const PLAIN_FONT = '"Palatino Linotype",Palatino,Georgia,serif'; let FONT = PLAIN_FONT;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const plain = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const hashHue = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; };
  const num = n => n.toLocaleString('en-GB');
  const unwritten = n => n.state === 'outline';
  const turnXY = (x, y, r) => { const c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const easeOn = u => 1 - Math.pow(1 - u, 3); /* for a motion that takes over from another: starts already moving */
  const FIELD_ORDER = Object.keys(HUES);
  const fieldSlot = id => { const k = FIELD_ORDER.indexOf(id); return k < 0 ? hashHue(id) % 15 : k; };
  const mixRGB = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3]];
  const css = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${+(c[3] * (a === undefined ? 1 : a)).toFixed(3)})`;
  const SEG = 24; /* points per side of a ground shape, so any shape can turn into any other */

  /* ---------------------------------------------------------------- model */
  function buildModel(records, pairs, rank_, extra) {
    const rank = r => { const k = LEVELS.indexOf(r.level); return k < 0 ? 4 : k; };
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    const list = records.map(r => Object.assign({}, r, { lv: rank(r), number: String(r.number || ''), state: r.state || '', about: r.about || '' }));
    list.sort((a, b) => a.lv - b.lv || cmp(a.number, b.number) || cmp(a.id, b.id));
    const byId = new Map(); list.forEach((n, i) => { n.i = i; n.kids = []; n.near = []; n.p = -1; byId.set(n.id, i); });
    let root = byId.has('Home page') ? byId.get('Home page') : list.findIndex(n => n.lv === 0);
    if (root < 0) root = 0;
    const fieldNodes = list.filter(n => n.lv === 1);
    let orphans = 0;
    for (const n of list) {
      if (n.i === root || n.lv === 0) continue;
      let p = n.lv === 1 ? root : byId.get(n.parent);
      if (p === undefined || p === n.i) { orphans++; p = byId.has(n.field) && byId.get(n.field) !== n.i ? byId.get(n.field) : root; }
      n.p = p;
    }
    for (const n of list) { /* break any loop of parents */
      const seen = new Set(); let k = n.i;
      while (k >= 0) { if (seen.has(k)) { list[k].p = root; orphans++; break; } seen.add(k); k = list[k].p; }
    }
    for (const n of list) if (n.p >= 0) list[n.p].kids.push(n.i);
    for (const n of list) n.kids.sort((a, b) => cmp(list[a].number, list[b].number) || cmp(list[a].id, list[b].id));
    const fields = fieldNodes.map(n => n.i);
    for (const n of list) { n.f = -1; n.below = 0; }
    fields.forEach((fi, f) => { const st = [fi]; while (st.length) { const k = st.pop(); list[k].f = f; for (const c of list[k].kids) st.push(c); } });
    const order = [root]; for (let h = 0; h < order.length; h++) for (const c of list[order[h]].kids) order.push(c);
    for (let h = order.length - 1; h > 0; h--) { const n = list[order[h]]; list[n.p].below += n.below + 1; }
    const seenPair = new Set();
    for (const [a, b] of pairs || []) {
      const i = byId.get(a), j = byId.get(b);
      if (i === undefined || j === undefined || i === j || list[i].p === j || list[j].p === i || !list[i].lv || !list[j].lv) continue; /* links to home pages are navigation, not neighbours */
      const key = Math.min(i, j) * 100000 + Math.max(i, j); if (seenPair.has(key)) continue; seenPair.add(key);
      list[i].near.push(j); list[j].near.push(i);
    }
    const hue = fields.map(i => HUES[list[i].id] !== undefined ? HUES[list[i].id] : hashHue(list[i].id));
    /* importance and weakness: from the review when there is one, else from what the pages say of themselves */
    let ranked = 0;
    for (const n of list) {
      const q = rank_ && rank_[n.id];
      if (q && Number.isFinite(+q.imp)) { n.imp = clamp(Math.round(+q.imp), 1, 5); n.weak = clamp(Math.round(+q.weak || 0), 0, 5); ranked++; }
      else { n.imp = n.lv <= 1 ? 5 : n.lv === 2 ? 4 : n.lv === 3 ? (n.below >= 8 ? 3 : 2) : 1; n.weak = n.state === 'outline' ? 5 : 0; }
      n.works = []; n.kind = n.kind || '';
    }
    const works = ((extra && extra.works) || []).map(w => Object.assign({}, w, { title: String(w.title || w.id).replace(/ \(book\)$/, '') }));
    const workBy = new Map(works.map((w, k) => [w.id, k])), titleBy = new Map(works.filter(w => w.type !== 'word').map(w => [plain(w.title), workBy.get(w.id)]));
    const attach = (i, k) => { if (!list[i].works.includes(k)) list[i].works.push(k); };
    for (const [page, work] of (extra && extra.uses) || []) { const i = byId.get(page), k = workBy.get(work); if (i !== undefined && k !== undefined) attach(i, k); }
    for (const n of list) for (const t of n.built || []) { const k = titleBy.get(plain(String(t).replace(/ - Chapter \d+.*$/, ''))); if (k !== undefined) attach(n.i, k); }
    for (const n of list) n.near.sort((a, b) => list[b].imp - list[a].imp || cmp(list[a].id, list[b].id));
    /* every idea in the order it earns a name: by rank, the fields taking turns */
    const order_ = by => {
      const q = fields.map((_, f) => list.filter(n => n.f === f && n.lv > 1 && by(n) > 0).sort((a, b) => by(b) - by(a) || b.below - a.below || a.lv - b.lv || cmp(a.id, b.id)));
      const out = []; for (let step = 0; ; step++) { let any = false; for (const a of q) if (a[step]) { out.push(a[step].i); any = true; } if (!any) break; }
      return out.sort((a, b) => Math.floor(by(list[b])) - Math.floor(by(list[a]))); /* a stable sort keeps the turns */
    };
    const order_imp = order_(n => n.imp), order_weak = order_(n => n.weak >= 2 ? n.imp * n.weak : 0);
    /* links between pages of different fields: the far ones */
    const other = (i, j) => i !== j && list[i].f !== list[j].f && list[i].lv > 1 && list[j].lv > 1 && list[i].f >= 0 && list[j].f >= 0;
    const byRank = (a, b) => list[b].imp - list[a].imp || cmp(list[a].id, list[b].id);
    for (const n of list) n.far = n.near.filter(k => other(n.i, k)).sort(byRank);
    /* apart from those: ideas of other fields that draw on the same book, outside work or piece of material */
    const also = list.map(() => new Map());
    const join = (i, j, w) => { if (!other(i, j) || list[i].near.includes(j)) return; also[i].set(j, (also[i].get(j) || 0) + w); also[j].set(i, (also[j].get(i) || 0) + w); };
    const shared = (keys, most) => { const by = new Map(); for (const n of list) for (const k of new Set(keys(n))) { let a = by.get(k); if (!a) by.set(k, a = []); a.push(n.i); } for (const a of by.values()) if (a.length <= most) for (let x = 0; x < a.length; x++) for (let y = x + 1; y < a.length; y++) join(a[x], a[y], 1 / (a.length - 1)); };
    shared(n => n.works, 8); shared(n => (n.built || []).map(t => plain(t)), 6);
    for (const n of list) n.shared = [...also[n.i].keys()].sort((a, b) => also[n.i].get(b) - also[n.i].get(a) || byRank(a, b)).slice(0, 40);
    return { nodes: list, byId, root, fields, hue, orphans, ranked, works, order: order_imp, urgent: order_weak };
  }

  /* ------------------------------------------------------------------ list
     The tree as rows: fields, and under every open row the pages inside it. */
  function listRows(M, open, writtenOnly) {
    const N = M.nodes, out = [], memo = new Map();
    const has = i => { let v = memo.get(i); if (v === undefined) memo.set(i, v = !unwritten(N[i]) || N[i].kids.some(has)); return v; };
    const walk = (p, depth) => {
      for (const i of N[p].kids) {
        if (writtenOnly && !has(i)) continue;
        const kids = writtenOnly ? N[i].kids.filter(has).length : N[i].kids.length;
        out.push({ i, depth, kids, open: kids > 0 && open.has(i) });
        if (kids && open.has(i)) walk(i, depth + 1);
      }
    };
    walk(M.root, 0);
    return out;
  }

  /* --------------------------------------------------------------- layout
     Fixed rules only. A wheel is: centre, each ring one level down, each
     branch its own slice, sized by how many pages it holds. */
  function newPos(n) { return { x: new Float64Array(n), y: new Float64Array(n), cx: new Float64Array(n), cy: new Float64Array(n) }; }

  /* n places inside a ring sector, inner rows first; tightens until all fit */
  function pack(a0, a1, r0, r1, n, step, spread) {
    let s = step;
    for (;;) {
      const out = []; let r = r0;
      while (r <= r1 && out.length < n) {
        const cols = Math.max(1, Math.floor(r * (a1 - a0) / s)), take = Math.min(cols, n - out.length);
        for (let k = 0; k < take; k++) out.push([r, a0 + (a1 - a0) * (k + .5) / cols]);
        r += s * 1.05;
      }
      if (out.length >= n) {
        /* a thin branch is spread over the whole depth, not heaped at the inner edge */
        const last = out[out.length - 1][0];
        if (spread && last > r0) for (const q of out) q[0] = r0 + (q[0] - r0) * (r1 - r0) / (last - r0);
        return out;
      }
      s *= .93;
    }
  }

  function arrange(M, P, fields, ox, oy, aStart, gap, R) {
    const N = M.nodes, spans = [];
    const wedge = (i, a0, a1) => { if (P.a0) { P.a0[i] = a0; P.a1[i] = a1; } };
    const put = (i, r, a) => { P.x[i] = ox + r * Math.sin(a); P.y[i] = oy - r * Math.cos(a); P.cx[i] = ox; P.cy[i] = oy; };
    const all = i => { const out = N[i].kids.slice(); for (let h = 0; h < out.length; h++) for (const c of N[out[h]].kids) out.push(c); return out; };
    function columns(i, cols) { /* the slices under a field or category */
      const loose = [];
      for (const k of N[i].kids) {
        const n = N[k];
        if (n.lv === 2) { const from = cols.length; columns(k, cols); if (cols.length === from) cols.push({ core: -1, subs: [], w: 3 }); (cols.nest || (cols.nest = [])).push({ k, from, to: cols.length, inner: N[i].lv === 2 }); }
        else if (n.lv === 3) cols.push({ core: k, subs: n.kids, w: 3 + n.kids.length + 2 * (n.below - n.kids.length) }); /* deeper pages get extra room: their ring is thin */
        else loose.push(k);
      }
      if (loose.length) cols.push({ core: -1, subs: loose, w: loose.reduce((s, k) => s + N[k].below + 1, 1) });
    }
    const plan = fields.map(f => { const cols = []; columns(f, cols); if (!cols.length) cols.push({ core: -1, subs: [], w: 3 }); return { f, cols }; });
    let total = 0; for (const p of plan) for (const c of p.cols) total += c.w;
    const free = TAU - gap * fields.length;
    /* on the whole wheel no field is so narrow that its seal would touch the next one */
    if (fields.length > 1) for (const p of plan) { const own = p.cols.reduce((s, c) => s + c.w, 0), share = .6 / fields.length + .4 * own / total; for (const c of p.cols) c.share = share * c.w / own; }
    let a = aStart, ci = 0;
    for (const { f, cols } of plan) {
      const f0 = a, at = [];
      for (const col of cols) {
        const w = free * (col.share === undefined ? col.w / total : col.share), pad = w * .08, mid = a + w / 2;
        at.push([a, a + w]);
        if (col.core >= 0) { put(col.core, R.core + R.stagger * (R.rows ? (ci++ * 3) % R.rows : ci++ % 3), mid); wedge(col.core, a, a + w); }
        if (col.subs.length) {
          pack(a + pad, a + w - pad, R.s0, R.s1, col.subs.length, R.step, R.fill).forEach((q, k) => { put(col.subs[k], q[0], q[1]); wedge(col.subs[k], q[1] - R.step / q[0] / 2, q[1] + R.step / q[0] / 2); });
          const deep = []; for (const s of col.subs) for (const x of all(s)) deep.push(x);
          if (deep.length) pack(a + pad, a + w - pad, R.d0, R.d1, deep.length, R.step).forEach((q, k) => { put(deep[k], q[0], q[1]); wedge(deep[k], q[1] - R.step / q[0] / 2, q[1] + R.step / q[0] / 2); });
        }
        a += w;
      }
      let cat = 0;
      for (const g of cols.nest || []) { put(g.k, g.inner ? (R.cat + R.core) / 2 : R.cat + R.catStagger * (cat++ % (R.catRows || 2)), (at[g.from][0] + at[g.to - 1][1]) / 2); wedge(g.k, at[g.from][0], at[g.to - 1][1]); }
      put(f, R.field, (f0 + a) / 2); wedge(f, f0, a);
      spans.push([f0, a]);
      a += gap;
    }
    return spans;
  }

  const HUB = 246; /* inside it stand the home page and the core notes; the fields begin outside */
  const WHEEL = { field: 306, cat: 386, catStagger: 30, catRows: 4, core: 500, stagger: 32, rows: 8, s0: 744, s1: 864, d0: 850, d1: 868, step: 8.4, fill: true };

  /* the core notes stand in a ring around the home page, clockwise from the top, under their short names */
  const CORE = [['Directory', 'Directory']];
  const SHORT = new Map(CORE);
  function extras(M, P) {
    const at = n => { const k = CORE.findIndex(c => c[0] === n.id); return k < 0 ? 99 : k; }, L = M.nodes.filter(n => n.p < 0 && n.i !== M.root).sort((a, b) => at(a) - at(b));
    P.x[M.root] = 0; P.y[M.root] = L.length ? -74 : 0; L.forEach((n, k) => { P.x[n.i] = 0; P.y[n.i] = 62 + 90 * k; });
  }

  /* the opening wheel: one column to a division. Inside to outside: its dot, its main ideas in single file,
     then its smaller pages, out to the rim. Dots only: a name shows when a dot is pointed at, or on coming closer */
  const DIAL = { cat: 380, idea: 408, ideaStep: 21, ideas: 215, page: 17, end: 866, step: 11.5 };
  function dial(M, P, gap) {
    const N = M.nodes, spans = [], put = (i, r, a, room) => { P.x[i] = r * Math.sin(a); P.y[i] = -r * Math.cos(a); P.room[i] = room; }, long = i => N[i].id.length > 35;
    const plan = M.fields.map(f => {
      const cols = [], loose = { cat: -1, ideas: [], pages: [], rest: [] };
      const fill = (i, c) => { for (const k of N[i].kids) { if (N[k].lv === 2) { own(k); continue; } (N[k].lv === 3 ? c.ideas : c.pages).push(k); fill(k, c); } };
      const own = i => { const c = { cat: i, ideas: [], pages: [] }; cols.push(c); fill(i, c); };
      fill(f, loose); if (loose.ideas.length + loose.pages.length || !cols.length) cols.push(loose);
      for (const c of cols) c.w = 1 + .4 * clamp((c.ideas.length + c.pages.length - 45) / 110, 0, 1) + (c.cat >= 0 && long(c.cat) ? .8 : 0);
      return { f, cols };
    });
    const total = plan.reduce((t, p) => t + p.cols.reduce((u, c) => u + c.w, 0), 0), free = TAU - gap * plan.length;
    let a = gap / 2;
    for (const { f, cols } of plan) {
      const f0 = a;
      for (const c of cols) {
        const w = free * c.w / total, mid = a + w / 2, pad = w * .14, set = (i, a0, a1) => { P.a0[i] = a0; P.a1[i] = a1; };
        if (c.cat >= 0) { put(c.cat, DIAL.cat, mid, Math.min(8.5, w * DIAL.cat * .4)); set(c.cat, a, a + w); P.wide[c.cat] = w; }
        const comb = i => { P.comb[i] = r - step + 9; }, step = Math.min(DIAL.ideaStep, DIAL.ideas / Math.max(1, c.ideas.length)); let r = DIAL.idea;
        for (const i of c.ideas) { put(i, r, mid, Math.min(step * .3, w * r * .34)); set(i, a, a + w); r += step; }
        const r0 = r + DIAL.page - step, got = c.pages.length ? pack(a + pad, a + w - pad, r0, DIAL.end, c.pages.length, DIAL.step) : [];
        /* the pack may have tightened: the dots shrink with it, and never touch */
        const rows = [...new Set(got.map(q => q[0]))], room = rows.length > 1 ? (rows[1] - rows[0]) / 1.05 * .37 : 4.2;
        for (const i of c.pages) comb(i);
        got.forEach((q, k) => { put(c.pages[k], q[0], q[1], room); set(c.pages[k], q[1] - 3 / q[0], q[1] + 3 / q[0]); });
        a += w;
      }
      put(f, WHEEL.field, (f0 + a) / 2, 0); P.a0[f] = f0; P.a1[f] = a; spans.push([f0, a]); a += gap;
    }
    return spans;
  }

  function layoutWheel(M) {
    const P = newPos(M.nodes.length), gap = .022, N = M.nodes;
    P.a0 = new Float64Array(N.length); P.a1 = new Float64Array(N.length); /* each page's own slice of the circle */
    P.room = new Float64Array(N.length); P.comb = new Float64Array(N.length); P.wide = {}; /* the widest each dot may be, and each division's angle */
    P.spans = dial(M, P, gap);
    /* a page with pages inside covers them all: widen from the leaves upward */
    const order = [M.root]; for (let h = 0; h < order.length; h++) for (const c of N[order[h]].kids) order.push(c);
    for (let h = order.length - 1; h > 0; h--) { const i = order[h], p = N[i].p; if (N[p].lv >= 4) { P.a0[p] = Math.min(P.a0[p], P.a0[i]); P.a1[p] = Math.max(P.a1[p], P.a1[i]); } }
    extras(M, P);
    return P;
  }

  /* which fields stand together: two shelves above, two below, those with the most links side by side */
  const SHELVES = [
    { name: 'Nature, mind and knowledge', row: 0, has: ['Mind and experience', 'Knowledge and reasoning', 'Reality and nature'] },
    { name: 'The person and the good life', row: 0, has: ['Ethics and value', 'The person', 'Relationships and the body', 'Religion'] },
    { name: '', row: 1, has: ['My own ideas and systems'] },
    { name: 'Society, work and history', row: 2, has: ['History and change', 'Society and culture', 'Work, property and economy', 'Technology and artificial intelligence'] },
    { name: 'Power, law and war', row: 2, has: ['Power and freedom', 'Law and government', 'Force, war and political orders'] }];
  const CLUMP = 9.8; /* a cluster is a small wheel: every idea has a sector of its own round the division, and its pages hang from it in straight columns */
  function cluster(M, g) {
    const N = M.nodes, ideas = g.ids.filter(i => N[i].lv === 3), under = new Map(ideas.map(i => [i, []])), lone = [];
    for (const i of g.ids) if (N[i].lv !== 3) { let p = N[i].p; while (p >= 0 && N[p].lv === 4) p = N[p].p; if (under.has(p)) under.get(p).push(i); else lone.push(i); } /* a page under a page stands with their idea */
    const parts = ideas.map(i => ({ i, kids: under.get(i) })); if (lone.length) parts.push({ i: -1, kids: lone });
    g.gap = .3; let best = null; const A = TAU - g.gap, most = Math.max(1, ...parts.map(p => p.kids.length));
    for (let m = 1; m <= Math.min(most, 14); m++) { const wide = parts.map(p => Math.max(1.15, Math.ceil(p.kids.length / m)) + .35), sum = wide.reduce((a, b) => a + b, 0), r1 = Math.max(CLUMP * 1.5, sum * CLUMP * 1.05 / A - CLUMP * .25, parts.length * 12 / A), R = r1 + CLUMP * (most > 0 && parts.some(p => p.kids.length) ? m + .15 : 0); if (!best || R < best.R) best = { m, wide, sum, r1, R }; }
    g.fan = parts; g.best = best; return (best ? best.R : 0) + 8;
  }
  function layoutIslands(M) {
    const N = M.nodes, P = newPos(N.length), isles = []; P.room = new Float64Array(N.length); P.clump = {};
    M.fields.forEach(f => {
      const groups = [], loose = { cat: -1, ids: [] };
      const fill = (i, g) => { for (const k of N[i].kids) { if (N[k].lv === 2) { own(k); continue; } g.ids.push(k); fill(k, g); } };
      const own = i => { const g = { cat: i, ids: [] }; groups.push(g); fill(i, g); };
      fill(f, loose); if (loose.ids.length) groups.push(loose);
      for (const g of groups) { g.ids.sort((a, b) => N[a].lv - N[b].lv || N[b].imp - N[a].imp || a - b); g.r = cluster(M, g); }
      groups.sort((a, b) => b.r - a.r);
      /* the seal in the middle, the divisions at even angles round it: the larger ones on the outer ring, the smaller between them on the inner */
      const n = groups.length, out = groups.slice(0, Math.ceil(n / 2)), inn = groups.slice(Math.ceil(n / 2)), set = [];
      for (let k = 0; k < n; k++) set.push(k % 2 ? inn[(k - 1) / 2] : out[k / 2]);
      const at = (d0, d1) => set.forEach((g, k) => { const a = k * TAU / n, d = k % 2 ? d1 : d0; g.x = d * Math.sin(a); g.y = -d * Math.cos(a); }), clear = () => set.every((g, k) => set.every((q, m) => m <= k || Math.hypot(g.x - q.x, g.y - q.y) >= g.r + q.r + 5));
      let best = null; const lo = 58 + Math.max(0, ...inn.map(g => g.r)), lo0 = 58 + Math.max(...out.map(g => g.r));
      for (let d1 = lo; d1 < lo + 160; d1 += 4) for (let d0 = Math.max(lo0, d1); d0 < lo0 + 260; d0 += 4) { if (best && d0 >= best[0]) break; at(d0, d1); if (clear()) { best = [d0, d1]; break; } }
      if (!best) best = [lo0 + 260, lo + 160]; at(...best);
      /* the shore: how far the island reaches in each direction, smoothed */
      const K = 120, raw = Array.from({ length: K }, (_, k) => { const a = k * TAU / K, ux = Math.sin(a), uy = -Math.cos(a); let r = 64; for (const g of set) { const t = g.x * ux + g.y * uy, off = Math.abs(g.x * uy - g.y * ux), R = g.r + 13; if (t > 0 && off < R) r = Math.max(r, t + Math.sqrt(R * R - off * off)); } return r; });
      let shore = raw; for (let n = 0; n < 5; n++) { const q = shore; shore = q.map((v, k) => Math.max(raw[k], (q[(k + K - 1) % K] + 2 * v + q[(k + 1) % K]) / 4)); } /* it rounds the bays and never cuts a cluster */
      isles.push({ f, set, shore, x: 0, y: 0, r: Math.max(...shore) });
    });
    const reach = (q, dir) => { let m = 0; q.shore.forEach((r, k) => { const a = k * TAU / q.shore.length; m = Math.max(m, r * (dir === 'x+' ? Math.sin(a) : dir === 'x-' ? -Math.sin(a) : dir === 'y+' ? -Math.cos(a) : Math.cos(a))); }); return m; };
    for (const q of isles) { q.up = reach(q, 'y-'); q.down = reach(q, 'y+'); q.left = reach(q, 'x-'); q.right = reach(q, 'x+'); const at = SHELVES.findIndex(z => z.has.includes(N[q.f].id)); q.shelf = at < 0 ? 2 : at; q.row = SHELVES[q.shelf].row; q.at = at < 0 ? 99 : SHELVES[at].has.indexOf(N[q.f].id); } /* a new field joins the middle row until it is given a shelf */
    const GAP = 40, APART = 130, NAME = 170, HEAD = 84, rows = [0, 1, 2].map(r => isles.filter(q => SHELVES[q.shelf].row === r).sort((a, b) => a.shelf - b.shelf || a.at - b.at));
    let y = 0, half = 0;
    rows.forEach((L, r) => {
      const up = Math.max(0, ...L.map(q => q.up)), down = Math.max(0, ...L.map(q => q.down)); y += r === 1 ? 34 : HEAD;
      let x = 0; L.forEach((q, k) => { if (k) x += L[k - 1].shelf === q.shelf ? GAP : APART; const w = Math.max(q.left + q.right, 420); q.px = x + w / 2 + (q.left - q.right) / 2; x += w; q.cell = w + GAP; q.py = y + (up + down) / 2 + (q.up - q.down) / 2; });
      for (const q of L) q.px -= x / 2; half = Math.max(half, x / 2 + 40); y += up + down + NAME;
    });
    const ox = half, oy = y / 2, mid = rows[1][0];
    for (const q of isles) {
      q.x = q.px; q.y = q.py - oy;
      const put = (i, x, y, room) => { P.x[i] = q.x + x; P.y[i] = q.y + y; P.cx[i] = q.x; P.cy[i] = q.y; P.room[i] = room; };
      put(q.f, 0, 0, 0);
      for (const g of q.set) {
        if (g.cat >= 0) { put(g.cat, g.x, g.y, 6); P.clump[g.cat] = g.r - 8; }
        const { m, wide, sum, r1 } = g.best, A = TAU - g.gap; let a = Math.atan2(-g.y, -g.x) + g.gap / 2; /* the first sector starts beside the spoke that comes from the seal */
        g.fan.forEach((p, k) => {
          const w = A * wide[k] / sum, mid = a + w / 2; a += w; if (p.i >= 0) put(p.i, g.x + r1 * Math.cos(mid), g.y + r1 * Math.sin(mid), 4.6);
          const cols = Math.ceil(p.kids.length / m), step = A / sum; p.kids.forEach((i, z) => { const col = z % cols, row = Math.floor(z / cols), b = mid + (col - (cols - 1) / 2) * step, r = r1 + CLUMP * (row + 1.15); put(i, g.x + r * Math.cos(b), g.y + r * Math.sin(b), 3.1); });
        });
      }
    }
    /* the home page and the directory keep the middle row, one on either side of my own ideas */
    const away = (mid ? Math.max(mid.left, mid.right) : 0) + 190, rest = N.filter(n => n.lv === 0 && n.i !== M.root);
    P.x[M.root] = rest.length ? -away : 0; P.y[M.root] = mid ? (rest.length ? mid.y : mid.y - mid.up - 100) : 0; rest.forEach((n, k) => { P.x[n.i] = away; P.y[n.i] = (mid ? mid.y : 0) + 90 * k; });
    P.isles = isles; P.box = [-ox, -oy, ox, oy];
    /* a shelf: one soft shape under its islands and their names */
    P.shelves = SHELVES.map((z, k) => ({ name: z.name, isles: isles.filter(q => q.shelf === k) })).filter(z => z.name && z.isles.length > 1);
    for (const z of P.shelves) {
      z.box = [Math.min(...z.isles.map(q => Math.min(q.x - q.left, q.x - 165))) - 34, Math.min(...isles.filter(q => SHELVES[q.shelf].row === SHELVES[z.isles[0].shelf].row).map(q => q.y - q.up)) - 26, Math.max(...z.isles.map(q => Math.max(q.x + q.right, q.x + 165))) + 34, Math.max(...isles.filter(q => SHELVES[q.shelf].row === SHELVES[z.isles[0].shelf].row).map(q => q.y + q.down)) + 186]; z.x = (z.box[0] + z.box[2]) / 2; z.y = z.box[1];
    }
    return P;
  }

  /* ----------------------------------------------------------------- grid */
  function makeGrid(P, n, cell) {
    const g = new Map();
    for (let i = 0; i < n; i++) { const k = Math.floor(P.x[i] / cell) * 4096 + Math.floor(P.y[i] / cell); let a = g.get(k); if (!a) g.set(k, a = []); a.push(i); }
    return { g, cell };
  }
  function nearest(grid, P, x, y, reach, ok) {
    const c = grid.cell; let best = -1, bd = Infinity;
    for (let gx = Math.floor((x - reach) / c); gx <= Math.floor((x + reach) / c); gx++)
      for (let gy = Math.floor((y - reach) / c); gy <= Math.floor((y + reach) / c); gy++) {
        const a = grid.g.get(gx * 4096 + gy); if (!a) continue;
        for (const i of a) { const d = (P.x[i] - x) ** 2 + (P.y[i] - y) ** 2; if (d < bd && d <= reach * reach && (!ok || ok(i))) { bd = d; best = i; } }
      }
    return best;
  }

  /* a circle as 2*SEG points, the first half centred on angle a: the far side of an island */
  function circle(p, x, y, r, a) {
    for (let k = 0; k < SEG * 2; k++) { const u = k < SEG ? k / (SEG - 1) : 1 + (k - SEG) / (SEG - 1), q = a - Math.PI / 2 + Math.PI * u; p[2 * k] = x + r * Math.sin(q); p[2 * k + 1] = y - r * Math.cos(q); }
  }

  /* ------------------------------------------------------------ families
     A chosen branch spread out to be read: every page has a row of its own (dot and name), the rows of
     one family sit together on one tinted band under their parent's name, and no two rows touch.
     Sizes are "design pixels": what is seen when the map rests on the branch. */
  const ROW = 18, GAP = 16, READ = .78 /* from this scale on, every row is named; further out, the families only */;
  function families(M, top) {
    const N = M.nodes, out = [];
    const under = (i, depth, rows) => { for (const c of N[i].kids) { rows.push({ i: c, depth }); under(c, depth + 1, rows); } return rows; };
    const walk = i => {
      const kids = N[i].kids;
      if (N[i].lv >= 3 || kids.every(k => !N[k].kids.length)) { /* one family: the pages inside, deeper ones set in */
        if (kids.length) out.push({ head: -1, rows: under(i, 0, []) });
        return;
      }
      let loose = null;
      for (const k of kids) {
        if (!N[k].kids.length) { if (!loose) out.push(loose = { head: -1, rows: [] }); loose.rows.push({ i: k, depth: 0 }); continue; }
        loose = null;
        if (N[k].lv <= 2) { out.push({ head: k, title: true, rows: [{ i: k, depth: 0 }] }); walk(k); }
        else out.push({ head: k, rows: [{ i: k, depth: 0 }].concat(under(k, 1, [])) });
      }
    };
    walk(top);
    return out;
  }
  /* rows into columns of the same height; a family stays whole unless it is taller than a column */
  function flow(groups, height) {
    const cols = [[]]; let y = 0, tallest = 0;
    const next = () => { cols.push([]); y = 0; };
    groups.forEach((g, gi) => {
      const need = tallOf(g.rows) + (g.title && groups[gi + 1] ? Math.min(tallOf(groups[gi + 1].rows), 4) + .5 : 0);
      if (y && y + need > height && (need <= height || height - y < 4)) next();
      let from = 0;
      while (from < g.rows.length) {
        if (y >= height - .5) next();
        const more = from > 0 && g.head >= 0; if (more) y += 1; /* a line that says whose pages go on here */
        let take = 0, used = 0;
        while (from + take < g.rows.length && (!take || y + used + g.rows[from + take].n <= height)) used += g.rows[from + take++].n;
        cols[cols.length - 1].push({ g, gi, from, rows: g.rows.slice(from, from + take), y, more });
        from += take; y += used; tallest = Math.max(tallest, y);
      }
      y += .55;
    });
    return { cols, tallest };
  }
  const tallOf = rows => rows.reduce((s, r) => s + r.n, 0);
  const COLMIN = 215, COLMAX = 420, DOT_CELL = 12, FIT = .92 /* 13px names are still 12px at this */;
  /* one way to set the families in columns of width colW. With dots, subpages are small marks packed
     under the page that holds them; every other page has a named row of one or two lines */
  function setRows(N, base, colW, dots, wide13) {
    return base.map(g => {
      const rows = []; let open = null;
      for (const r of g.rows) {
        if (dots && g.head >= 0 && N[r.i].lv >= 4) {
          const per = Math.max(1, Math.floor((colW - 24) / DOT_CELL));
          if (!open || open.items.length >= per) rows.push(open = { items: [], n: DOT_CELL / ROW });
          open.items.push(r.i);
        } else { open = null; rows.push({ i: r.i, depth: r.depth, n: wide13(r.i) > colW - 26 - r.depth * 11 ? 2 : 1 }); }
      }
      return Object.assign({}, g, { rows });
    });
  }
  /* The whole width of a w by h space at reading size; if that is not enough height, the columns
     run on downwards and the view is moved over them. wide13(i): width of page i's name at 13px */
  function spreadBlock(M, top, w, h, dir, cards, wide13) {
    const N = M.nodes, base = families(M, top), dots = N[top].lv === 1;
    const spine = cards ? 0 : clamp(w * .16, 190, 230), room = [Math.max(120, cards ? w - 4 : w - spine - 62), cards ? h - 56 : h - 16];
    /* the largest size at which all of it fits, in columns that share the whole width. A field or
       category gets columns no wider than a name needs; a single page's family as few as will do */
    const many = N[top].lv <= 2, most = s => Math.max(1, Math.floor((room[0] / s + GAP) / (COLMIN + GAP)));
    const at = (m, s) => {
      const colW = clamp(room[0] / s / m - GAP, COLMIN, COLMAX), groups = setRows(N, base, colW, dots, wide13);
      let height = Math.max(6, Math.ceil(groups.reduce((t, g) => t + tallOf(g.rows) + .55, 0) / m)), f = flow(groups, height);
      while (f.cols.length > m) f = flow(groups, height = height * 1.03 + 1);
      return { f, groups, colW, scale: s, wide: f.cols.length * (colW + GAP), tall: Math.max(1, f.tallest) * ROW };
    };
    let pick = null;
    for (const s of [1.2, 1.1, 1, FIT]) {
      const last = most(s), first = many ? clamp(Math.ceil((room[0] / s + GAP) / (COLMAX + GAP)), 1, last) : 1;
      for (let m = first; m <= last && !pick; m++) { const c = at(m, s); if (c.wide * s <= room[0] + 1 && c.tall * s <= room[1]) pick = c; }
      if (pick) break;
    }
    const best = pick;
    if (!pick) { pick = at(most(1), 1); pick.scale = Math.min(1, room[0] / pick.wide); } /* longer than the view */
    const { f, wide, tall, colW, scale, groups } = pick, cells = new Map(), bands = [];
    const empty = !groups.length, over = !best && tall * scale > room[1];
    const up = !cards && over ? -40 : -tall / 2; /* a long branch starts beside its own page */
    f.cols.forEach((col, c) => {
      /* near: the side of the column that faces the branch's own page */
      const near = cards ? -wide / 2 + c * (colW + GAP) + GAP / 2 : dir * (spine / scale + c * (colW + GAP));
      const side = cards ? 1 : dir, top_ = cards ? 46 : up;
      for (const part of col) {
        const y0 = top_ + part.y * ROW, y1 = y0 + tallOf(part.rows) * ROW, x0 = Math.min(near, near + side * colW), x1 = Math.max(near, near + side * colW);
        let at = y0;
        bands.push({ x0, x1, y0: y0 - 2, y1: y1 + 2, head: part.g.head, title: !!part.g.title, tone: part.gi % 2, col: c, more: !!part.more });
        if (part.more) bands[bands.length - 1].y0 -= ROW;
        part.rows.forEach(row => {
          const tall_ = row.n * ROW, y = at + tall_ / 2; at += tall_;
          if (row.items) return row.items.forEach((i, j) => { const x = near + side * (18 + j * DOT_CELL); cells.set(i, { x, y, side, dot: true, head: false, family: part.g.head, x0: x - DOT_CELL / 2, x1: x + DOT_CELL / 2, n: row.n, y0: y - tall_ / 2, y1: y + tall_ / 2, room: 0 }); });
          const head = row.i === part.g.head, in_ = 11 + row.depth * 11, x = near + side * in_;
          cells.set(row.i, { x, y, side, head, family: part.g.head, x0, x1, n: row.n, y0: y - tall_ / 2, y1: y + tall_ / 2, room: colW - in_ - 12 });
        });
      }
    });
    const sp = spine / scale;
    const box = empty ? [-150, -60, 150, 60] : cards ? [-wide / 2, -34, wide / 2, 46 + tall + 6] : [Math.min(dir * -60, dir * (sp + wide)), up - 8, Math.max(dir * -60, dir * (sp + wide)), up + tall + 8];
    return { top, dir, cards, cells, bands, box, wide, tall, spine: sp, colW, scale };
  }
  /* design pixels to world units around the point (ox, oy) */
  function placeBlock(b, ox, oy, unit) {
    const X = v => ox + v * unit, Y = v => oy + v * unit, rect = q => Object.assign({}, q, { x0: X(q.x0), x1: X(q.x1), y0: Y(q.y0), y1: Y(q.y1) });
    const cells = new Map(); for (const [i, q] of b.cells) cells.set(i, Object.assign(rect(q), { x: X(q.x), y: Y(q.y) }));
    cells.set(b.top, { x: ox, y: oy, root: true });
    return { top: b.top, dir: b.dir, cards: b.cards, spine: b.spine, colW: b.colW, scale: b.scale, unit, ox, oy, cells, bands: b.bands.map(rect), x0: X(b.box[0]), y0: Y(b.box[1]), x1: X(b.box[2]), y1: Y(b.box[3]) };
  }

  /* ------------------------------------------------------------------ app */
  class MapApp {
    constructor(root, host) {
      this.host = host; this.root = root; this.doc = root.ownerDocument; this.win = this.doc.defaultView;
      /* what is shown, in one place: which view, which slice (-1 the whole map), whether that slice is
         alone, how far the wheel is turned, and which way a slice on its own fans out (1 right, -1 left) */
      this.view = { kind: 'wheel', slice: -1, alone: false, rot: 0, dir: 1 }; this.members = new Set(); this.homeRot = 0; this.labels = []; this.rad = null;
      this.writtenOnly = false; this.weak = false; this.kind = ''; this.current = null; this.seals = new Map();
      this.sel = -1; this.hover = -1; this.focus = -1; this.levelPick = -1; this.hotF = -1; this.history = []; this.stats = {}; this.widths = new Map(); this.sprites = new Map(); this.inFocus = new Set();
      this.cam = { x: 0, y: 0, s: 1 }; this.movedAt = -1e9; this.raf = 0; this.stamps = new Map(); this.words = new Map(); this.sheet = this.heap = this.laid = null; this.dirty = true; this.topDirty = true; this.alive = true; this.instant = false;
      const saved = host.view && host.view();
      this.listOn = false; 
      this.opened = new Set(); this.cursor = -1; this.keyOpen = false;
      this.build();
    }
    get mode() { return this.listOn ? 'list' : this.view.kind; }
    still() { return this.instant || this.listOn || !!(this.win.matchMedia && this.win.matchMedia('(prefers-reduced-motion: reduce)').matches); }
    el(tag, cls, text, parent) { const e = this.doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (parent) parent.appendChild(e); return e; }
    btn(parent, label, fn, cls) { const b = this.el('button', cls, label, parent); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); if (e.detail) this.root.focus({ preventScroll: true }); fn(); }); return b; }

    build() {
      const r = this.root; r.textContent = ''; r.classList.add('emap'); r.tabIndex = 0;
      const bar = this.bar = this.el('div', 'emap-bar', undefined, r); bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'Map tools');
      const group = cls => this.el('div', 'emap-group ' + cls, undefined, bar);
      const seg = (parent, label, items, fn) => { const s = this.el('div', 'emap-seg', undefined, parent), m = {}; s.setAttribute('role', 'group'); s.setAttribute('aria-label', label); for (const [k, t] of items) m[k] = this.btn(s, t, () => fn(k)); return m; };
      const lead = group('emap-lead');
      this.bBack = this.btn(lead, '‹ Back', () => this.back());
      this.bAll = this.btn(lead, 'Whole map', () => this.wholeMap());
      this.bMode = seg(group('emap-views'), 'View', [['wheel', 'Wheel'], ['islands', 'Islands'], ['list', 'List']], k => this.setMode(k));
      const shows = group('emap-shows');
      this.bWeak = this.btn(shows, 'Weak places', () => this.setWeak(!this.weak));
      this.kinds = this.el('select', 'emap-kind', undefined, shows); this.kinds.setAttribute('aria-label', 'Show one kind of page');
      for (const k of [''].concat(KINDS)) { const o = this.el('option', '', !k ? 'Every kind' : k === 'body' ? 'Bodies only' : k[0].toUpperCase() + k.slice(1) + 's only', this.kinds); o.value = k; }
      this.kinds.addEventListener('change', () => this.setKind(this.kinds.value));
      this.bWritten = this.btn(shows, 'Written only', () => this.setWritten(!this.writtenOnly));
      this.bHere = this.btn(shows, '', () => this.showCurrent(), 'emap-herebtn'); this.bHere.hidden = true;
      const nav = group('emap-nav');
      const find = this.el('div', 'emap-find', undefined, nav);
      this.q = this.el('input', '', undefined, find); this.q.type = 'search'; this.q.placeholder = 'Search  ( / )'; this.q.setAttribute('aria-label', 'Search pages');
      this.list = this.el('ul', 'emap-results', undefined, find); this.list.hidden = true;
      const where = this.where = this.el('div', 'emap-where', undefined, r);
      this.trail = this.el('nav', 'emap-path', undefined, where); this.trail.setAttribute('aria-label', 'Where you are');
      this.isoBtn = this.btn(where, 'Isolate this slice  (I)', () => this.isolate(this.view.slice), 'emap-iso'); this.isoBtn.hidden = true;
      this.bInfo = this.btn(where, 'Details', () => { if (this.side.hidden) this.panel(); else this.side.hidden = true; if (this.view.alone && !this.listOn) this.morph(() => {}, null, 400); else { if (this.view.slice >= 0 && !this.listOn) { this.apply(); this.cam = this.camFor(); } this.redraw(); } }, 'emap-info'); this.bInfo.hidden = true;
      this.hint = this.el('span', 'emap-hint', '', where);
      const st = this.stage = this.el('div', 'emap-stage', undefined, r);
      this.base = this.el('canvas', 'emap-base', undefined, st); this.top = this.el('canvas', 'emap-top', undefined, st);
      this.ctx = this.base.getContext('2d'); this.tctx = this.top.getContext('2d');
      this.tree = this.el('div', 'emap-tree', undefined, st); this.tree.hidden = true;
      this.menu = this.el('div', 'emap-menu', undefined, st); this.menu.hidden = true; this.menu.setAttribute('role', 'menu');
      this.offerBox = this.el('div', 'emap-offer', undefined, st); this.offerBox.hidden = true; this.offerBox.setAttribute('role', 'dialog');
      this.side = this.el('div', 'emap-side', undefined, st); this.side.hidden = true;
      this.note = this.el('div', 'emap-note', undefined, st); this.note.hidden = true;
      st.appendChild(where);
      this.legend = this.el('div', 'emap-legend', undefined, st);
      for (const [v, f] of [['--map-wood', 'art/wood.jpg'], ['--map-leather', 'art/leather.jpg']]) { const u = this.host.asset && this.host.asset(f); if (u) r.style.setProperty(v, `url("${u}")`); }
      this.readTheme();
      this.events();
      if (this.win.ResizeObserver) { this.ro = new this.win.ResizeObserver(() => this.resize()); this.ro.observe(st); }
      /* a theme is switched by classes on the body: read the colors again and draw again */
      if (this.win.MutationObserver && this.doc.body) { this.mo = new this.win.MutationObserver(() => this.theme()); this.mo.observe(this.doc.body, { attributes: true, attributeFilter: ['class'] }); }
    }

    /* ---- colors ---- */
    readTheme() {
      const style = this.win.getComputedStyle(this.root), c = this.doc.createElement('canvas'); c.width = c.height = 1;
      const x = c.getContext('2d', { willReadFrequently: true });
      const read = name => { x.clearRect(0, 0, 1, 1); x.fillStyle = style.getPropertyValue('--map-' + name).trim(); x.fillRect(0, 0, 1, 1); const d = x.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
      const rgb = this.rgb = {}; for (const k of THEME) rgb[k] = read(k);
      rgb.level = [0, 1, 2, 3, 4].map(k => read('level-' + k)); rgb.field = FIELD_ORDER.map((_, k) => read('field-' + (k + 1)));
      const T = this.T = {}; for (const k of THEME) T[k] = css(rgb[k]); T.level = rgb.level.map(v => css(v));
      /* the lamplight look: when a theme gives --map-bead, every page is a small amber card and the field colours stay in the ring, the names and the seals */
      this.bead = null; if (style.getPropertyValue('--map-bead').trim()) { const b0 = read('bead'); this.bead = [0, .5, 1].map(t => css(mixRGB(mixRGB(b0, rgb.bg, .06), rgb['text-strong'], t * .3))); }
      this.tones = new Map(); FONT = style.getPropertyValue('--map-font').trim() || PLAIN_FONT; this.toned = !!style.getPropertyValue('--map-font').trim(); if (this.widths) this.widths.clear();
    }
    theme() { if (!this.alive) return; this.readTheme(); this.sprites.clear(); this.stamps.clear(); this.words.clear(); this.sheet = this.heap = this.laid = null; if (this.M) { this.drawLegend(); if (!this.side.hidden) this.panel(); this.redraw(); } }

    destroy() { this.alive = false; this.win.clearTimeout(this.hoverTimer); if (this.ro) this.ro.disconnect(); if (this.mo) this.mo.disconnect(); if (this.raf) this.win.cancelAnimationFrame(this.raf); this.raf = 0; this.win.clearTimeout(this.restTimer); this.root.textContent = ''; }

    /* ---- data ---- */
    setData(records, pairs, rank, art, extra) {
      this.sheet = this.heap = this.laid = null;
      this.art = art || this.art || {};
      for (const n of records) { const file = this.art[n.id]; if (file && n.level === 'field' && !this.seals.has(n.id) && this.host.asset) { const img = this.doc.createElement('img'); img.onload = () => { if (this.alive) this.redraw(); }; img.src = this.host.asset('art/' + file.split('/').pop()); this.seals.set(n.id, img); } }
      const t0 = now(), old = this.M, keep = k => old && k >= 0 ? old.nodes[k].id : null;
      const selId = keep(this.sel), focusId = keep(this.focus), sliceId = keep(this.view.slice);
      const hist = this.history.map(h => Object.assign(h, { selId: keep(h.sel), focusId: keep(h.focus), sliceId: keep(h.view.slice) }));
      const openIds = old ? [...this.opened].map(k => old.nodes[k].id) : [], cursorId = keep(this.cursor);
      const M = this.M = buildModel(records, pairs, rank, extra);
      const t1 = now();
      this.pos = { wheel: layoutWheel(M), islands: layoutIslands(M) };
      this.stats.model = t1 - t0; this.stats.layout = now() - t1;
      const n = M.nodes.length;
      this.cur = newPos(n); this.gridStale = true; this.block = null;
      const at = id => id !== null && M.byId.has(id) ? M.byId.get(id) : -1;
      this.sel = at(selId); this.hover = -1; this.hotF = -1; this.glide = null; this.fly = null; this.rad = null; this.labels = [];
      this.view.slice = at(sliceId); if (this.view.slice < 0) this.view.alone = false;
      this.setFocus(at(focusId));
      this.opened = new Set(openIds.map(at).filter(k => k >= 0)); this.cursor = at(cursorId);
      for (const h of hist) { h.opened = (h.opened || []).map(k => at(old.nodes[k].id)).filter(k => k >= 0); h.cursor = h.cursor >= 0 ? at(old.nodes[h.cursor].id) : -1; }
      for (const h of hist) { h.sel = at(h.selId); h.focus = at(h.focusId); h.view.slice = at(h.sliceId); if (h.view.slice < 0) h.view.alone = false; }
      this.minSeen = false; this.setMembers(); this.drawLegend(); this.sync(); this.resize();
      if (!old && this.W) this.cam = this.fitAll();
      if (this.sel >= 0 && !this.side.hidden) this.panel(); else this.side.hidden = true;
      if (this.view.alone) { this.apply(); this.cam = this.camFor(); } else this.apply();
      if (!old) this.sync();
      this.redraw();
    }
    setMembers() {
      const s = this.members = new Set(); if (!this.view.alone) return;
      const st = [this.view.slice]; while (st.length) { const k = st.pop(); s.add(k); for (const c of this.M.nodes[k].kids) st.push(c); }
    }
    copyPos(p) { for (const k of ['x', 'y', 'cx', 'cy']) this.cur[k].set(p[k]); this.gridStale = true; }
    /* positions of the present view: the wheel as turned, the islands, or a slice on its own */
    positions(view) {
      if (view.alone) return this.aloneLayout(view);
      const P = view.kind === 'wheel' ? this.turned(view.rot) : this.pos.islands, top = this.spreadTop(view.slice);
      if (top < 0 || !this.W) return P;
      /* the chosen branch eases apart into the free room, starting from its own page */
      const out = view.kind === 'wheel' ? P : newPos(P.x.length); if (out !== P) for (const k of ['x', 'y', 'cx', 'cy']) out[k].set(P[k]);
      const ins = this.insets(), dir = view.kind === 'wheel' ? this.sideOf(view.slice, view.rot) : 1;
      const w = Math.max(240, this.W - ins.l - ins.r - 24), h = Math.max(200, this.H - ins.t - ins.b - 16);
      const b = out.block = placeBlock(spreadBlock(this.M, top, w, h, dir, view.kind !== 'wheel', this.nameWidth()), out.x[top], out.y[top], 1 / (this.minS * 8));
      for (const [i, q] of b.cells) { out.x[i] = q.x; out.y[i] = q.y; out.cx[i] = b.ox; out.cy[i] = b.oy; }
      return out;
    }
    turned(rot) {
      const P = this.pos.wheel, n = P.x.length, out = newPos(n), c = Math.cos(rot), s = Math.sin(rot);
      for (let i = 0; i < n; i++) { out.x[i] = P.x[i] * c - P.y[i] * s; out.y[i] = P.x[i] * s + P.y[i] * c; out.cx[i] = P.cx[i]; out.cy[i] = P.cy[i]; }
      return out;
    }
    /* whose family is spread out: the slice, or for a page with nothing inside, its parent */
    spreadTop(i) {
      if (!(i >= 0) || !this.M) return -1;
      const N = this.M.nodes; if (!N[i].kids.length && N[i].p >= 0) i = N[i].p;
      return N[i].lv > 0 ? i : -1;
    }
    apply() { const P = this.positions(this.view); this.shape = this.view.alone ? P : null; this.block = P.block || null; this.copyPos(P); }
    index() { if (this.gridStale) { this.grid = makeGrid(this.cur, this.M.nodes.length, 24); this.gridStale = false; } return this.grid; }
    shown(i) {
      if (this.view.alone) return this.members.has(i) && (!this.writtenOnly || i === this.view.slice || !unwritten(this.M.nodes[i]));
      return !this.writtenOnly || !unwritten(this.M.nodes[i]);
    }
    lit(i) {
      if (this.levelPick >= 0 && this.M.nodes[i].lv !== this.levelPick) return false;
      if (this.kind && this.M.nodes[i].lv > 1 && this.M.nodes[i].kind !== this.kind) return false;
      return this.focus < 0 || this.inFocus.has(i);
    }
    setFocus(i) {
      this.focus = i; const s = this.inFocus = new Set();
      if (i < 0) return;
      const st = [i]; while (st.length) { const k = st.pop(); s.add(k); for (const c of this.M.nodes[k].kids) st.push(c); }
      for (let k = this.M.nodes[i].p; k >= 0; k = this.M.nodes[k].p) s.add(k);
    }
    /* the fields that carry an accent: the picked one and the one under the pointer */
    accented(f) {
      if (f < 0) return false;
      const N = this.M.nodes;
      return f === this.hotF || (this.sel >= 0 && N[this.sel].f === f) || (this.focus >= 0 && N[this.focus].f === f);
    }
    accent(f, l, a) {
      const key = f + '|' + l + '|' + a; let v = this.tones.get(key); if (v !== undefined) return v;
      let c = f < 0 ? this.rgb.level[0] : this.rgb.field[fieldSlot(this.M.nodes[this.M.fields[f]].id)];
      l = l || 62; if (f >= 0 && l !== 62) c = l > 62 ? mixRGB(c, this.rgb['text-strong'], (l - 62) / 40) : mixRGB(c, this.rgb.bg, (62 - l) / 100);
      this.tones.set(key, v = css(c, a)); return v;
    }
    color(n) { return n.f < 0 ? this.T.level[0] : this.bead && n.lv > 1 ? this.bead[n.lv < 3 ? 2 : (n.i * 7 + n.id.length) % 3] : this.accent(n.f); }

    /* ---- camera ---- */
    insets() {
      const panel = this.side.hidden ? 0 : Math.min((this.side.offsetWidth || 320) + 12, this.W * .45);
      const whole = this.view.slice < 0 && !this.view.alone;
      return { l: 8, r: panel + 8, t: whole ? (this.sel < 0 ? 4 : 40) : 48, b: whole ? 4 : 8 };
    }
    fitBox(x0, y0, x1, y1, padX, padY, most) {
      const i = this.insets(), w = Math.max(100, this.W - i.l - i.r - 2 * (padX || 0)), h = Math.max(100, this.H - i.t - i.b - 2 * (padY || 0));
      const s = Math.min(w / Math.max(1, x1 - x0), h / Math.max(1, y1 - y0), most || Infinity);
      return { s, x: (x0 + x1) / 2 - (i.l - i.r) / 2 / s, y: (y0 + y1) / 2 - (i.t - i.b) / 2 / s };
    }
    fitAll(mode) {
      mode = mode || this.view.kind;
      if (mode !== 'islands') return this.fitBox(-RIM, -RIM, RIM, RIM, this.W > 900 ? 178 : 120, this.W > 900 ? 44 : 56);
      const [x0, y0, x1, y1] = this.pos.islands.box; return this.fitBox(x0, y0, x1, y1, this.W > 900 ? 40 : 12, this.W > 900 ? 22 : 40);
    }
    fitNode(i, mode) {
      mode = mode || this.view.kind;
      const P = this.pos[mode], N = this.M.nodes, ids = [i]; if (i === this.M.root) return this.fitAll(mode);
      for (let h = 0; h < ids.length; h++) for (const c of N[ids[h]].kids) ids.push(c);
      if (N[i].lv >= 3 && N[i].p >= 0) ids.push(N[i].p);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const k of ids) { x0 = Math.min(x0, P.x[k]); x1 = Math.max(x1, P.x[k]); y0 = Math.min(y0, P.y[k]); y1 = Math.max(y1, P.y[k]); }
      const min = 110; if (x1 - x0 < min) { const m = (x0 + x1) / 2; x0 = m - min / 2; x1 = m + min / 2; } if (y1 - y0 < min) { const m = (y0 + y1) / 2; y0 = m - min / 2; y1 = m + min / 2; }
      return this.fitBox(x0, y0, x1, y1, 70, 40);
    }

    /* a spread branch rests at reading size. If it is longer than the view it starts at the top */
    fitBlock(b) {
      const i = this.insets(), w = Math.max(100, this.W - i.l - i.r - 24), h = Math.max(100, this.H - i.t - i.b - 16);
      const s = Math.min(b.scale / b.unit, w / Math.max(1e-6, b.x1 - b.x0));
      const y = (b.y1 - b.y0) * s > h + 1 ? b.y0 + (this.H / 2 - i.t - 8) / s : (b.y0 + b.y1) / 2 - (i.t - i.b) / 2 / s;
      return { s, x: (b.x0 + b.x1) / 2 - (i.l - i.r) / 2 / s, y };
    }
    /* the mouse wheel moves down a branch that is longer than the view; with Ctrl it zooms as ever */
    pan(dy) {
      const b = this.block; if (!b || (b.y1 - b.y0) * this.cam.s <= this.H - 30) return false;
      const i = this.insets(), low = b.y0 + (this.H / 2 - i.t - 8) / this.cam.s, high = b.y1 - (this.H / 2 - i.b - 8) / this.cam.s;
      this.cam = { s: this.cam.s, x: this.cam.x, y: clamp(this.cam.y + dy / this.cam.s, Math.min(low, high), Math.max(low, high)) };
      this.hover = -1; this.movedAt = now(); this.redraw(); return true;
    }

    /* ---- slices of the wheel ---- */
    sliceAble(i) { return i >= 0 && this.M.nodes[i].lv > 0; }
    /* the turn that lays this slice's middle flat: the nearer of 3 and 9 o'clock, the shorter way */
    turnFor(i, from) {
      const W = this.pos.wheel, mid = (W.a0[i] + W.a1[i]) / 2;
      let d = Math.PI / 2 - (mid + from); d -= Math.PI * Math.round(d / Math.PI - 1e-9);
      return from + d;
    }
    sideOf(i, rot) { const W = this.pos.wheel; return Math.sin((W.a0[i] + W.a1[i]) / 2 + rot) >= 0 ? 1 : -1; }
    /* a slice as a piece of the ring: its angles and the radii it runs between */
    wedgeOf(i) {
      const W = this.pos.wheel, n = this.M.nodes[i];
      let a0 = W.a0[i], a1 = W.a1[i], r0 = Math.hypot(W.x[i], W.y[i]), r1 = RIM;
      if (n.lv >= 4) { const st = [i]; r1 = r0; while (st.length) { const k = st.pop(), r = Math.hypot(W.x[k], W.y[k]); r0 = Math.min(r0, r); r1 = Math.max(r1, r); for (const c of this.M.nodes[k].kids) st.push(c); } r0 -= 40; r1 += 40; }
      else r0 -= n.lv === 1 ? 45 : 30;
      return { a0, a1, r0: Math.max(HUB, r0), r1: Math.min(RIM, r1) };
    }
    fitSlice(i, rot) {
      const P = this.positions({ kind: 'wheel', slice: i, alone: false, rot, dir: this.view.dir }); if (P.block) return this.fitBlock(P.block);
      const q = this.wedgeOf(i), mid = (q.a0 + q.a1) / 2, half = Math.min(Math.PI, (q.a1 - q.a0) / 2), angles = [mid - half, mid, mid + half];
      for (let k = -8; k <= 8; k++) { const a = k * Math.PI / 2 - rot; if (a > mid - half && a < mid + half) angles.push(a); }
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const a of angles) for (const r of [q.r0, q.r1]) { const x = r * Math.sin(a + rot), y = -r * Math.cos(a + rot); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const min = 110; if (x1 - x0 < min) { const m = (x0 + x1) / 2; x0 = m - min / 2; x1 = m + min / 2; } if (y1 - y0 < min) { const m = (y0 + y1) / 2; y0 = m - min / 2; y1 = m + min / 2; }
      const wide = this.W > 900;
      return this.fitBox(x0, y0, x1, y1, wide ? 110 : 30, wide ? 34 : 20, this.minS * (this.M.nodes[i].kids.length ? 12 : 8));
    }
    /* the slice under a point of the wheel: -1 nothing there, the root for the centre */
    sliceAt(px, py) {
      if (this.view.alone || this.glide) return -1;
      const x = this.cam.x + (px - this.W / 2) / this.cam.s, y = this.cam.y + (py - this.H / 2) / this.cam.s, b = this.block;
      if (b) { /* on the spread branch: the family under the pointer, or the branch itself */
        const band = b.bands.find(q => x >= q.x0 && x <= q.x1 && y >= q.y0 && y <= q.y1);
        if (band) return band.head >= 0 ? band.head : this.view.slice;
        if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) return this.view.slice;
      }
      if (this.view.kind !== 'wheel') return -1;
      const r = Math.hypot(x, y), M = this.M, N = M.nodes, W = this.pos.wheel;
      if (r < HUB) return M.root;
      if (r > RIM + 12) return -1;
      let a = Math.atan2(x, -y) - this.view.rot; a -= TAU * Math.floor(a / TAU);
      const inside = i => a >= W.a0[i] && a <= W.a1[i];
      const f = M.fields.find(inside); if (f === undefined) return -1;
      let at = f;
      for (;;) {
        const next = N[at].kids.find(k => N[k].lv < 4 && N[k].lv > 0 && inside(k) && r >= Math.hypot(W.x[k], W.y[k]) - (N[k].lv === 3 ? 30 : 55));
        if (next === undefined) return at;
        at = next;
      }
    }

    /* ---- a slice on its own: its families spread over the whole view. World units are screen pixels. ---- */
    aloneLayout(view) {
      const M = this.M, N = M.nodes, top = view.slice, P = newPos(N.length), ins = this.insets(), wheel = view.kind === 'wheel', dir = wheel ? view.dir : 1;
      const w = Math.max(240, this.W - ins.l - ins.r - 24), h = Math.max(200, this.H - ins.t - ins.b - 16);
      const flat = spreadBlock(M, top, w, h, dir, !wheel, this.nameWidth());
      /* centred: its own page near one edge (wheel) or above its families (islands) */
      const ox = -(flat.box[0] + flat.box[2]) / 2, oy = -(flat.box[1] + flat.box[3]) / 2, b = P.block = placeBlock(flat, ox, oy, 1);
      let count = 1; const st = [top]; for (let k = 0; k < st.length; k++) for (const c of N[st[k]].kids) st.push(c); count = st.length;
      for (const [i, q] of b.cells) { P.x[i] = q.x; P.y[i] = q.y; P.cx[i] = ox; P.cy[i] = oy; }
      P.count = count; P.top = top; P.f = N[top].f; P.boost = 1; P.flat = wheel ? 1 : 0;
      const poly = P.poly = new Float64Array(SEG * 4), [x0, y0, x1, y1] = [flat.box[0] + ox, flat.box[1] + oy, flat.box[2] + ox, flat.box[3] + oy];
      /* along a path of corners, SEG points evenly by length */
      const run = (pts, at) => { const len = [0]; for (let k = 1; k < pts.length; k++) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); for (let n = 0; n < SEG; n++) { const d = len[len.length - 1] * n / (SEG - 1); let k = 1; while (k < pts.length - 1 && len[k] < d) k++; const u = len[k] > len[k - 1] ? (d - len[k - 1]) / (len[k] - len[k - 1]) : 0; poly[2 * (at + n)] = pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u; poly[2 * (at + n) + 1] = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u; } };
      if (wheel) { /* a slice: narrow at its own page, opening out to the far side */
        const far = dir > 0 ? x1 + 8 : x0 - 8, near = ox - dir * 34, open = ox + dir * (b.spine - 12), up = dir > 0 ? y0 - 4 : y1 + 4, down = dir > 0 ? y1 + 4 : y0 - 4;
        run([[far, up], [far + dir * 10, oy], [far, down]], 0);
        run([[far, down], [open, down], [near, oy + dir * 30], [near, oy - dir * 30], [open, up], [far, up]], SEG);
      } else { /* an island around them */
        const l = x0 - 10, r = x1 + 10, t = y0 - 6, q = y1 + 10, c = 30;
        run([[l + c, t], [r - c, t], [r, t + c], [r, q - c], [r - c, q]], 0);
        run([[r - c, q], [l + c, q], [l, q - c], [l, t + c], [l + c, t]], SEG);
      }
      return P;
    }
    radiiFor(view, cam, P) {
      if (view.alone) return [14, 11, 8, 6, 4.5].map(v => v * P.boost * clamp(Math.pow(cam.s, .82), .5, 3));
      return DOT.map((v, lv) => clamp(v * Math.pow(cam.s, .82), MINR[lv], MAXR[lv]));
    }
    /* where the camera rests for the present view */
    camFor() {
      const v = this.view;
      if (v.alone) return this.fitBlock((this.shape && this.shape.top === v.slice ? this.shape : this.aloneLayout(v)).block);
      if (v.slice >= 0 && v.kind === 'wheel') return this.fitSlice(v.slice, v.rot);
      if (v.slice >= 0) { const b = this.positions(v).block; return b ? this.fitBlock(b) : this.fitNode(v.slice, v.kind); }
      return this.focus >= 0 ? this.fitNode(this.focus) : this.fitAll();
    }

    /* ---- motion ---- */
    goal() { return this.glide ? this.glide.cam : this.fly ? this.fly.to : this.cam; }
    finish() { let changed = false; if (this.fly) { this.fly.t0 = -1e12; changed = true; } if (this.glide) { this.glide.t0 = -1e12; changed = true; } if (changed) this.step(now()); }
    /* camera and turn move together; the camera rides with the wheel, so the slice does not swerve */
    go(to, ms, rot) {
      if (rot === undefined) rot = this.view.rot;
      if (this.glide) return this.morph(() => {}, to, ms, rot);
      const interrupted = !!this.fly, turns = Math.abs(rot - this.view.rot) > 1e-9;
      if (this.still()) { this.fly = null; this.view.rot = rot; this.apply(); this.cam = { s: to.s, x: to.x, y: to.y }; this.rad = null; return this.redraw(); }
      const from = { s: this.cam.s, x: this.cam.x, y: this.cam.y }, fromRot = this.view.rot;
      let labels = null, path = null;
      if (this.W) {
        const before = this.anchors(this.labels), local0 = this.local(this.cur, fromRot);
        const save = { rot: this.view.rot, cam: this.cam, cur: this.cur };
        this.view.rot = rot; this.cam = { s: to.s, x: to.x, y: to.y }; this.cur = newPos(this.M.nodes.length);
        const P = this.positions(this.view); this.block = P.block || null; this.copyPos(P);
        const target = this.layoutNames(), anchor = this.anchors(target), local1 = this.local(this.cur, rot);
        this.view.rot = save.rot; this.cam = save.cam; this.cur = save.cur; this.gridStale = true;
        labels = this.pairLabels(this.labels, before, target, anchor);
        path = { a: local0, b: local1 };
        for (const k of ['cx', 'cy']) this.cur[k].set(P[k]);
      }
      const loc = (c, r) => { const [x, y] = this.view.kind === 'wheel' && !this.view.alone ? turnXY(c.x, c.y, -r) : [c.x, c.y]; return { s: c.s, x, y, rot: r }; };
      this.fly = { a: loc(from, fromRot), b: loc(to, rot), to: { s: to.s, x: to.x, y: to.y }, rot, t0: now(), ms: ms || 600, ease: interrupted ? easeOn : ease, labels, path, e: 0 };
      this.redraw();
    }
    /* positions with the turn taken out, so a page's way to its new place turns with the wheel */
    local(P, rot) {
      const n = P.x.length, x = new Float64Array(n), y = new Float64Array(n), r = this.view.kind === 'wheel' && !this.view.alone ? -rot : 0, c = Math.cos(r), s = Math.sin(r);
      for (let i = 0; i < n; i++) { x[i] = P.x[i] * c - P.y[i] * s; y[i] = P.x[i] * s + P.y[i] * c; }
      return { x, y };
    }
    ride(path, e, rot) {
      const r = this.view.kind === 'wheel' && !this.view.alone ? rot : 0, c = Math.cos(r), s = Math.sin(r), C = this.cur, a = path.a, b = path.b;
      for (let i = 0; i < C.x.length; i++) { const x = a.x[i] + (b.x[i] - a.x[i]) * e, y = a.y[i] + (b.y[i] - a.y[i]) * e; C.x[i] = x * c - y * s; C.y[i] = x * s + y * c; }
      this.gridStale = true;
    }

    /* Any change of layout (slice alone and back, one view into another): every dot, line and ground
       shape travels in screen space from where it is to where it will be. */
    morph(change, camTo, ms, rotTo) {
      const M = this.M, n = M.nodes.length, interrupted = !!(this.glide || this.fly);
      const before = { view: Object.assign({}, this.view), shown: new Uint8Array(n) };
      const alpha0 = new Float32Array(n); for (let i = 0; i < n; i++) alpha0[i] = this.glide ? this.glide.alpha[i] : this.shown(i) ? 1 : 0;
      const x0 = new Float64Array(n), y0 = new Float64Array(n), cx0 = new Float64Array(n), cy0 = new Float64Array(n);
      for (let i = 0; i < n; i++) { x0[i] = this.sx(this.cur.x[i]); y0[i] = this.sy(this.cur.y[i]); cx0[i] = this.sx(this.cur.cx[i]); cy0[i] = this.sy(this.cur.cy[i]); }
      const rad0 = [0, 1, 2, 3, 4].map(lv => this.radius(lv)), flat0 = this.flatness();
      const labels0 = this.labels, oldShapes = this.glide ? this.glide.shapes : null;
      const oldAlone = before.view.alone ? before.view.slice : -1;
      const shapeAt = (ref) => this.grounds(this.view, this.cam, this.shape, ref);
      let shapes0 = oldShapes;
      change();
      if (rotTo !== undefined) this.view.rot = rotTo;
      this.setMembers();
      const ref = this.view.alone ? this.view.slice : oldAlone;
      if (!shapes0) { const now_ = this.view, mem = this.members; this.view = before.view; this.setMembers(); shapes0 = shapeAt(ref); this.view = now_; this.members = mem; }
      const P = this.positions(this.view), cam = camTo || (this.shape = this.view.alone ? P : null, this.camFor());
      this.shape = this.view.alone ? P : null;
      const still = this.still() || !this.W;
      this.fly = null;
      this.block = P.block || null;
      if (still) { this.glide = null; this.rad = null; this.copyPos(P); this.cam = { s: cam.s, x: cam.x, y: cam.y }; this.labels = []; this.hover = -1; return this.redraw(); }
      const W = this.W, H = this.H, X = v => (v - cam.x) * cam.s + W / 2, Y = v => (v - cam.y) * cam.s + H / 2;
      const to = { x: new Float64Array(n), y: new Float64Array(n), cx: new Float64Array(n), cy: new Float64Array(n) }, from = { x: x0, y: y0, cx: cx0, cy: cy0 };
      const alpha1 = new Float32Array(n), away = (v, c) => c + (v - c) * 1.6 + (v < c ? -60 : 60);
      for (let i = 0; i < n; i++) {
        alpha1[i] = this.shown(i) ? 1 : 0;
        to.x[i] = X(P.x[i]); to.y[i] = Y(P.y[i]); to.cx[i] = X(P.cx[i]); to.cy[i] = Y(P.cy[i]);
        if (!alpha1[i]) { to.x[i] = away(x0[i], W / 2); to.y[i] = away(y0[i], H / 2); to.cx[i] = away(cx0[i], W / 2); to.cy[i] = away(cy0[i], H / 2); } /* leaving: slides outward */
        else if (!alpha0[i]) { x0[i] = away(to.x[i], W / 2); y0[i] = away(to.y[i], H / 2); cx0[i] = away(to.cx[i], W / 2); cy0[i] = away(to.cy[i], H / 2); }
      }
      const rad1 = this.radiiFor(this.view, cam, P), shapes1 = this.grounds(this.view, cam, this.shape, ref);
      /* names at the far end */
      const save = { cam: this.cam, cur: this.cur, rad: this.rad };
      this.cam = { s: cam.s, x: cam.x, y: cam.y }; this.cur = newPos(n); this.copyPos(P); this.rad = null; this.glide = null;
      const target = this.layoutNames(), a1 = this.anchorsDot(target);
      this.cam = save.cam; this.cur = save.cur; this.rad = save.rad;
      const a0 = labels0.map(l => [x0[l.i], y0[l.i]]);
      const z0 = this.zf(), z1 = this.view.alone ? 2 : Math.pow(clamp(cam.s / (this.minS || cam.s), .6, 40), .55);
      this.glide = { r0: before.view.rot, r1: this.view.rot, zf0: z0, zf1: z1, from, to, alpha0, alpha1, alpha: alpha0.slice(), rad0, rad1, flat0, flat1: this.view.alone ? P.flat : 0, shapes0, shapes1, shapes: shapes0, P, cam: { s: cam.s, x: cam.x, y: cam.y }, labels: this.pairLabels(labels0, a0, target, a1), t0: now(), ms: ms || 850, ease: interrupted ? easeOn : ease, e: 0 };
      this.hover = -1; this.rad = rad0.slice(); this.shape = null;
      this.cam = { s: 1, x: W / 2, y: H / 2 };
      for (const k of ['x', 'y', 'cx', 'cy']) this.cur[k].set(from[k]);
      this.gridStale = true; this.redraw();
    }
    flatness() { return this.glide ? this.glide.flat : this.view.alone && this.shape ? this.shape.flat : 0; }
    step(t) {
      let more = false;
      if (this.fly) {
        const F = this.fly, u = clamp((t - F.t0) / F.ms, 0, 1), e = F.ease(u), a = F.a, b = F.b;
        const s = a.s * Math.pow(b.s / a.s, e), k = Math.abs(a.s - b.s) < 1e-6 * a.s ? e : (1 / a.s - 1 / s) / (1 / a.s - 1 / b.s);
        const rot = a.rot + (b.rot - a.rot) * e;
        let x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
        if (this.view.kind === 'wheel' && !this.view.alone) [x, y] = turnXY(x, y, rot);
        this.cam = { s, x, y }; F.e = e;
        this.view.rot = rot; if (F.path) this.ride(F.path, e, rot);
        if (window.EncySound) window.EncySound.turn(rot, this);
        if (u >= 1) { this.fly = null; this.cam = F.to; this.view.rot = F.rot; this.apply(); } else more = true;
        this.dirty = true;
      }
      if (this.glide) {
        const G = this.glide, u = clamp((t - G.t0) / G.ms, 0, 1), e = G.ease(u), mix = (a, b) => a + (b - a) * e;
        if (window.EncySound) window.EncySound.turn(G.r0 + Math.atan2(Math.sin(G.r1 - G.r0), Math.cos(G.r1 - G.r0)) * e, this);
        for (const k of ['x', 'y', 'cx', 'cy']) { const a = G.from[k], b = G.to[k], c = this.cur[k]; for (let i = 0; i < c.length; i++) c[i] = a[i] + (b[i] - a[i]) * e; }
        for (let i = 0; i < G.alpha.length; i++) G.alpha[i] = G.alpha1[i] === G.alpha0[i] ? G.alpha1[i] : G.alpha1[i] ? mix(G.alpha0[i], 1) : G.alpha0[i] * Math.max(0, 1 - e * 1.5);
        const size = G.rad1[1] < G.rad0[1] ? Math.min(1, e * 2) : Math.max(0, e * 2 - 1); this.rad = G.rad0.map((v, lv) => v + (G.rad1[lv] - v) * size); G.flat = mix(G.flat0, G.flat1); G.e = e; this.gridStale = true; this.dirty = true;
        const shapes = G.shapes = new Map();
        for (const key of new Set([...G.shapes0.keys(), ...G.shapes1.keys()])) {
          let a = G.shapes0.get(key), b = G.shapes1.get(key);
          const push = q => ({ f: q.f, a: 0, full: q.full, pts: q.pts.map((v, j) => j % 2 ? this.H / 2 + (v - this.H / 2) * 1.6 : this.W / 2 + (v - this.W / 2) * 1.6) });
          if (!a) a = push(b); if (!b) b = push(a);
          const pts = new Float64Array(a.pts.length); for (let j = 0; j < pts.length; j++) pts[j] = mix(a.pts[j], b.pts[j]);
          shapes.set(key, { f: b.f, a: mix(a.a, b.a), full: mix(a.full, b.full), pts });
        }
        if (u >= 1) { this.glide = null; this.rad = null; this.cam = G.cam; this.apply(); } else more = true;
      }
      return more;
    }
    /* ground shapes in screen space, as 2*SEG points: the outer side first, then the inner side back */
    grounds(view, cam, shape, ref) {
      const out = new Map(), W = this.W, H = this.H;
      const screen = pts => pts.map((v, j) => j % 2 ? (v - cam.y) * cam.s + H / 2 : (v - cam.x) * cam.s + W / 2);
      if (view.alone) { const P = shape || this.aloneLayout(view); out.set('iso', { f: P.f, a: 1, full: P.flat ? 0 : 1, pts: screen(P.poly) }); return out; }
      const sector = (a0, a1, r0, r1) => { const p = new Float64Array(SEG * 4); for (let k = 0; k < SEG; k++) { const u = k / (SEG - 1), a = a0 + (a1 - a0) * u + view.rot, b = a1 - (a1 - a0) * u + view.rot; p[2 * k] = r1 * Math.sin(a); p[2 * k + 1] = -r1 * Math.cos(a); p[2 * (SEG + k)] = r0 * Math.sin(b); p[2 * (SEG + k) + 1] = -r0 * Math.cos(b); } return screen(p); };
      this.M.fields.forEach((i, f) => {
        if (view.kind === 'wheel') { const [a0, a1] = this.pos.wheel.spans[f]; out.set('f' + f, { f, a: 1, full: 0, pts: sector(a0, a1, HUB, RIM) }); }
        else { const q = this.pos.islands.isles[f], [a0, a1] = this.pos.wheel.spans[f], p = new Float64Array(SEG * 4); for (let k = 0; k < SEG * 2; k++) { const u = k < SEG ? k / (SEG - 1) : 1 + (k - SEG) / (SEG - 1), t = (a0 + a1) / 2 - Math.PI / 2 + Math.PI * u, n = q.shore.length, z = ((t / TAU) % 1 + 1) % 1 * n, r = q.shore[Math.floor(z) % n]; p[2 * k] = q.x + r * Math.sin(t); p[2 * k + 1] = q.y - r * Math.cos(t); } out.set('f' + f, { f, a: 1, full: 1, pts: screen(p) }); }
      });
      if (ref >= 0) { /* where the slice that is about to stand alone sits now */
        const n = this.M.nodes[ref];
        if (view.kind === 'wheel') { const q = this.wedgeOf(ref); out.set('iso', { f: n.f, a: 0, full: 0, pts: sector(q.a0, q.a1, q.r0, q.r1) }); }
        else { const P = this.pos.islands, st = [ref]; let r = 12; while (st.length) { const k = st.pop(); r = Math.max(r, Math.hypot(P.x[k] - P.x[ref], P.y[k] - P.y[ref])); for (const c of this.M.nodes[k].kids) st.push(c); } const p = new Float64Array(SEG * 4); circle(p, P.x[ref], P.y[ref], r + 8, view.dir * Math.PI / 2); out.set('iso', { f: n.f, a: 0, full: 1, pts: screen(p) }); }
      }
      return out;
    }

    /* ---- actions ---- */
    remember() { this.history.push({ view: Object.assign({}, this.view, this.fly ? { rot: this.fly.rot } : null), cam: Object.assign({}, this.goal()), sel: this.sel, focus: this.focus, panel: !this.side.hidden, listOn: this.listOn, opened: [...this.opened], cursor: this.cursor }); if (this.history.length > 60) this.history.shift(); this.bBack.disabled = false; }
    closePanel() { this.side.hidden = true; this.sel = -1; if (this.listOn) return this.redraw(); if (this.view.slice < 0 && !this.view.alone && this.focus < 0) return this.go(this.fitAll(), 400); if (this.block && !this.view.alone) { this.apply(); this.cam = this.camFor(); } if (this.view.alone) this.morph(() => {}, null, 400); else this.redraw(); }
    showPanel(on) { if (on && this.sel >= 0) this.panel(); else this.side.hidden = true; }
    back() {
      const h = this.history.pop(); if (!h) return;
      this.bBack.disabled = !this.history.length; this.closePops();
      const jumped = h.listOn !== this.listOn; this.listOn = h.listOn; if (jumped) this.saveView(h.listOn ? 'list' : h.view.kind);
      if (h.listOn) { this.opened = new Set(h.opened); this.cursor = h.cursor; this.sel = h.sel; this.showPanel(h.panel); this.sync(); this.drawLegend(); return this.redraw(); }
      if (jumped) { this.view = Object.assign({}, h.view); this.sel = h.sel; this.setFocus(h.focus); this.setMembers(); this.showPanel(h.panel); this.sync(); this.drawLegend(); this.apply(); this.cam = Object.assign({}, h.cam); return this.redraw(); }
      const was = this.view, v = Object.assign({}, h.view);
      /* leaving a slice for the whole map keeps the wheel as it is turned */
      if (!was.alone && !v.alone && v.slice < 0) v.rot = this.fly ? this.fly.rot : was.rot;
      const set = () => { this.view = v; this.sel = h.sel; this.setFocus(h.focus); this.showPanel(h.panel); this.sync(); this.drawLegend(); };
      if (v.alone || was.alone || v.kind !== was.kind) this.morph(set, v.alone || v.slice >= 0 ? null : h.cam);
      else {
        const rot = v.rot; v.rot = was.rot; set();
        this.go(v.slice >= 0 && v.kind === 'wheel' ? this.withRot(rot, () => this.camFor()) : h.cam, 700, rot);
      }
    }
    withRot(rot, fn) { const was = this.view.rot; this.view.rot = rot; const out = fn(); this.view.rot = was; return out; }
    wholeMap() {
      this.remember(); this.closePops(); this.opened.clear(); this.cursor = -1; this.toTop = true;
      const set = () => { this.sel = -1; this.levelPick = -1; this.setFocus(-1); this.side.hidden = true; this.view.slice = -1; if (this.view.alone) { this.view.alone = false; this.view.kind = 'wheel'; this.view.rot = this.homeRot; } this.sync(); this.drawLegend(); };
      if (this.view.alone) this.morph(set); else { set(); this.go(this.fitAll()); }
    }
    /* show one slice by itself; the same call moves on to a slice inside it, or back up the trail */
    isolate(i) {
      if (!this.sliceAble(i)) return;
      if (this.listOn) this.setMode(this.view.kind);
      this.closePops();
      if (this.view.alone && this.view.slice === i) return;
      this.remember();
      this.morph(() => {
        const v = this.view;
        if (!v.alone) { v.rot = this.fly ? this.fly.rot : v.rot; const rot = this.turnFor(i, v.rot); this.homeRot = v.rot = rot; v.dir = this.sideOf(i, rot); }
        v.alone = true; v.slice = i; this.sel = i; this.levelPick = -1; this.setFocus(-1);
        if (this.writtenOnly && unwritten(this.M.nodes[i])) this.setWritten(false);
        this.showPanel(!this.M.nodes[i].kids.length); this.sync(); this.drawLegend();
      });
    }
    inside(i, top) { for (let k = i; k >= 0; k = this.M.nodes[k].p) if (k === top) return true; return false; }
    closePops() { this.menu.hidden = true; this.offerBox.hidden = true; if (this.keyOpen) { this.keyOpen = false; this.drawLegend(); } }
    offer(i) { /* a page outside the slice that stands alone */
      const O = this.offerBox; O.textContent = ''; O.hidden = false;
      this.el('p', '', `“${this.M.nodes[i].id}” is outside this slice.`, O);
      this.btn(O, 'Leave and show it on the whole map', () => { this.leaveFor(i); }, 'emap-go');
      this.btn(O, 'Stay here', () => { O.hidden = true; });
    }
    leaveFor(i) {
      this.closePops(); this.remember();
      this.morph(() => { this.view.alone = false; this.view.slice = -1; this.view.rot = this.homeRot; this.side.hidden = true; this.sel = -1; this.setFocus(-1); this.sync(); this.drawLegend(); });
      this.choose(i, true);
    }
    choose(i, fly) { /* a click or a search result */
      const n = this.M.nodes[i];
      this.closePops();
      if (this.listOn) { this.remember(); this.sel = i; this.levelPick = -1; if (this.writtenOnly && unwritten(n)) this.setWritten(false); this.reveal(i); if (n.kids.length) this.opened.add(i); this.panel(); return this.redraw(); }
      if (this.view.alone) {
        if (i === this.view.slice) { const was = this.side.hidden; this.sel = i; this.panel(); if (was) this.morph(() => {}, null, 400); else this.redraw(); return; }
        if (i === this.M.root) return this.wholeMap();
        if (this.sliceAble(i) && (this.inside(i, this.view.slice) || this.inside(this.view.slice, i))) return this.isolate(i);
        return this.offer(i);
      }
      this.remember(); this.sel = i; this.levelPick = -1;
      if (this.writtenOnly && !this.shown(i)) this.setWritten(false);
      if (this.W >= 1000 || !n.kids.length) this.panel(); else this.side.hidden = true;
      if (!fly && this.block && !this.fly && !n.kids.length && this.block.cells.has(i)) return this.redraw(); /* a page with nothing inside is read where it stands */
      if (n.lv === 0) { if (i === this.M.root) { this.setFocus(-1); this.view.slice = -1; this.go(this.fitAll()); } else this.setFocus(-1); }
      else if (this.view.kind === 'wheel') {
        this.view.slice = i; this.setFocus(n.kids.length ? i : n.p);
        this.drawLegend();
        const rot = this.turnFor(i, this.view.rot);
        this.go(this.fitSlice(i, rot), 750, rot);
      } else {
        this.view.slice = n.lv <= 2 ? i : -1;
        if (n.lv <= 2) { this.setFocus(i); this.view.slice = i; this.go(this.camFor()); }
        else {
          if (this.focus >= 0 && !this.inFocus.has(i)) this.setFocus(-1);
          if (fly) {
            const s = clamp(this.fitNode(i).s, this.minS * (n.lv === 3 ? 6 : 10), this.minS * 14), ins = this.insets();
            this.go({ s, x: this.pos[this.view.kind].x[i] - (ins.l - ins.r) / 2 / s, y: this.pos[this.view.kind].y[i] - (ins.t - ins.b) / 2 / s });
          } else this.ensureVisible(i);
        }
      }
      this.drawLegend(); this.redraw();
    }
    ensureVisible(i) { /* slide the picked dot out from under the panel */
      const x = this.sx(this.cur.x[i]), right = this.W - this.insets().r - 30;
      if (x > right) this.go({ s: this.cam.s, x: this.cam.x + (x - right + 60) / this.cam.s, y: this.cam.y }, 300);
    }
    open(i) { this.host.open(this.M.nodes[i]); }
    openWork(k) { this.host.open(this.M.works[k]); }
    /* an idea on the whole map is chosen where it stands: its links and its card. A second click goes in */
    select(i) {
      this.closePops(); this.remember(); this.sel = i; this.panel();
      this.go(this.fitAll(), 450); this.redraw();
    }
    selectable(i) { return !this.view.alone && this.view.slice < 0 && !this.block && this.focus < 0 && this.M.nodes[i].lv >= 3 && this.sel !== i; }
    setWeak(v) { this.weak = v; this.sync(); this.drawLegend(); if (!this.side.hidden) this.panel(); this.redraw(); }
    setKind(k) { this.kind = k; this.kinds.value = k; this.redraw(); }
    /* the page now open in the editor */
    setCurrent(id) { this.current = id; if (this.M) { this.sync(); this.redraw(); } }
    currentNode() { const i = !this.M || this.current === null ? undefined : this.M.byId.get(this.current); return i !== undefined && this.M.nodes[i].f >= 0 ? i : -1; }
    showCurrent() { const i = this.currentNode(); if (i >= 0) this.choose(i, true); }
    saveView(v) { if (this.host.remember) this.host.remember(v); }
    /* open every row above a page, and bring its own row into sight */
    reveal(i) {
      const M = this.M; for (let k = M.nodes[i].p; k >= 0 && k !== M.root; k = M.nodes[k].p) this.opened.add(k);
      if (i !== M.root && M.nodes[i].lv) this.cursor = this.scrollTo = i;
    }
    setMode(mode) {
      if (mode === this.mode || (mode !== 'list' && !(this.pos && this.pos[mode]))) return;
      this.closePops(); this.saveView(mode);
      if (mode === 'list') { /* the list opens on the place the map was at */
        this.finish(); this.remember(); this.listOn = true; this.hover = -1;
        const at = this.sel >= 0 ? this.sel : this.view.slice >= 0 ? this.view.slice : this.focus;
        this.left = { sel: this.sel, at };
        if (at >= 0) { this.reveal(at); if (this.M.nodes[at].kids.length) this.opened.add(at); }
        this.sync(); this.drawLegend(); return this.redraw();
      }
      this.remember();
      if (this.listOn) { /* back to the map: show what was picked in the list */
        const pick = this.sel, moved = !this.left || pick !== this.left.sel, instant = this.instant, kept = this.history.length;
        this.instant = true; this.listOn = false; this.resize();
        if (this.view.kind !== mode) this.morph(() => { this.view.kind = mode; if (!this.view.alone && this.view.slice >= 0 && mode === 'wheel') this.view.rot = this.turnFor(this.view.slice, this.view.rot); });
        this.sync(); this.drawLegend();
        if (moved && pick >= 0) { if (this.view.alone) { this.view.alone = false; this.view.slice = -1; this.view.rot = this.homeRot; this.setMembers(); this.sync(); this.apply(); } this.choose(pick, true); }
        else { this.apply(); this.cam = this.camFor(); }
        this.history.length = Math.min(this.history.length, kept);
        this.instant = instant; return this.redraw();
      }
      this.morph(() => {
        this.view.kind = mode;
        if (!this.view.alone && this.view.slice >= 0 && mode === 'wheel') this.view.rot = this.turnFor(this.view.slice, this.view.rot);
        this.sync(); this.drawLegend();
      }, null, 900);
    }
    setWritten(v) { this.writtenOnly = v; this.hover = -1; this.hotF = -1; this.finish(); this.sync(); this.redraw(); }
    setColor(v) { this.colorBy = v; this.levelPick = -1; this.sync(); this.drawLegend(); if (this.focus < 0 && this.sel < 0 && !this.view.alone) this.go(this.fitAll(), 350); this.redraw(); }
    escape() {
      if (!this.menu.hidden || !this.offerBox.hidden || this.keyOpen) this.closePops();
      else if (!this.list.hidden || this.doc.activeElement === this.q) { this.list.hidden = true; this.q.value = ''; this.q.blur(); this.root.focus({ preventScroll: true }); }
      else if (this.listOn) { if (!this.side.hidden) this.closePanel(); else if (this.opened.size) this.wholeMap(); else this.back(); }
      else if (this.view.alone) { if (this.history.length) this.back(); else this.wholeMap(); }
      else if (this.view.slice >= 0) this.wholeMap();
      else if (!this.side.hidden) { this.side.hidden = true; this.sel = -1; this.redraw(); }
      else if (this.focus >= 0 || this.levelPick >= 0) this.wholeMap();
      else this.back();
    }
    sync() {
      const mode = this.mode, list = this.listOn;
      for (const k in this.bMode) this.bMode[k].setAttribute('aria-pressed', String(k === mode));
      this.bWeak.setAttribute('aria-pressed', String(this.weak));
      const cur = this.currentNode(); this.bHere.hidden = cur < 0; if (cur >= 0) { this.bHere.textContent = 'Open now: ' + this.M.nodes[cur].id; this.bHere.title = 'Show where the open page sits'; }
      this.bWritten.setAttribute('aria-pressed', String(this.writtenOnly));
      this.bBack.disabled = !this.history.length;
      this.bAll.textContent = list ? 'Close all' : 'Whole map';
      this.root.classList.toggle('emap-deep', !list && (this.view.slice >= 0 || this.view.alone)); this.tree.hidden = !list; this.base.hidden = this.top.hidden = list; this.root.classList.toggle('emap-listing', list);
      this.hint.textContent = list ? '↑ ↓ move   → ← open and close   double-click opens a page' : this.view.alone ? 'Esc goes back' : 'Click a seal or slice to go in, an idea to see its links';
      if (list) this.isoBtn.hidden = true;
      if (this.M) this.drawTrail();
    }
    /* the page the breadcrumb ends on */
    here() {
      const v = this.view;
      if (v.alone) return v.slice;
      if (this.sel >= 0) return this.sel;
      return this.listOn ? this.cursor : v.slice >= 0 ? v.slice : this.focus;
    }
    drawTrail() {
      const T = this.trail, v = this.view, M = this.M, alone = v.alone && !this.listOn, end = this.listOn && v.alone && this.sel < 0 ? this.cursor : this.here(); T.textContent = '';
      this.trailKey = this.placeKey();
      this.bInfo.hidden = !(this.sel >= 0 && this.W < 1000);
      if (alone) this.btn(T, 'Show the whole wheel', () => this.wholeMap(), 'emap-leave');
      const up = []; for (let k = end; k >= 0 && k !== M.root; k = M.nodes[k].p) up.unshift(k);
      const all = this.btn(T, 'All fields', () => this.wholeMap(), 'emap-home'); if (!up.length) all.setAttribute('aria-current', 'page');
      up.forEach((k, at) => {
        this.el('span', 'emap-sep', '›', T);
        const b = this.btn(T, M.nodes[k].id, () => alone ? this.isolate(k) : this.choose(k, true), 'emap-step'); b.title = LEVEL_NAMES[M.nodes[k].lv] + ': ' + M.nodes[k].id;
        if (at === up.length - 1) b.setAttribute('aria-current', 'page');
      });
      T.scrollLeft = T.scrollWidth; /* one line, so the drawing below never changes size: the end stays in sight */
    }
    placeKey() { return [this.mode, this.view.alone, this.view.slice, this.sel, this.focus, this.cursor].join(); }

    /* ---- the list ---- */
    drawList() {
      const T = this.tree, M = this.M, N = M.nodes, had = T.contains(this.doc.activeElement), top = T.scrollTop;
      const rows = this.rows = listRows(M, this.opened, this.writtenOnly);
      T.style.right = this.side.hidden ? '0px' : this.side.offsetWidth + 'px';
      T.textContent = '';
      const sheet = this.el('div', 'emap-sheet', undefined, T), head = this.el('div', 'emap-cols', undefined, sheet);
      for (const [cls, t] of [['', 'Name'], ['emap-c-about', 'About'], ['emap-c-level', 'Level'], ['emap-c-state', 'Status'], ['emap-c-n', 'Pages inside']]) this.el('span', cls, t, head);
      const body = this.el('div', 'emap-rows', undefined, sheet); body.setAttribute('role', 'tree'); body.setAttribute('aria-label', 'Fields and pages');
      let stop = rows.findIndex(r => r.i === this.cursor); if (stop < 0) stop = 0;
      this.rowEls = new Map();
      rows.forEach((r, k) => {
        const n = N[r.i], d = this.el('div', 'emap-row emap-l' + n.lv, undefined, body);
        d.setAttribute('role', 'treeitem'); d.setAttribute('aria-level', String(r.depth + 1)); d.setAttribute('aria-selected', String(r.i === this.sel)); d.tabIndex = k === stop ? 0 : -1;
        if (r.kids) d.setAttribute('aria-expanded', String(r.open));
        if (unwritten(n)) d.classList.add('emap-outline');
        if (this.levelPick === n.lv) d.classList.add('emap-picked');
        d.style.setProperty('--emap-hue', this.accent(n.f)); d.title = n.about ? n.id + '\n' + n.about : n.id;
        const name = this.el('span', 'emap-c-name', undefined, d);
        for (let g = 0; g < r.depth; g++) this.el('span', 'emap-guide', undefined, name);
        const tw = this.el('span', 'emap-twist', r.kids ? (r.open ? '▾' : '▸') : '', name); tw.setAttribute('aria-hidden', 'true');
        this.dot(this.color(n), name, unwritten(n), n);
        this.el('span', 'emap-name', n.id, name);
        this.el('span', 'emap-c-about', n.about, d);
        this.el('span', 'emap-c-level', LEVEL_NAMES[n.lv], d);
        this.el('span', 'emap-c-state', unwritten(n) ? 'not yet' : 'written', d);
        this.el('span', 'emap-c-n', n.below ? num(n.below) : '', d);
        d.addEventListener('click', e => { e.stopPropagation(); this.closePops(); if (e.target === tw && r.kids) this.toggle(r.i); else this.pickRow(r.i, e.detail); });
        d.addEventListener('keydown', e => this.rowKey(e, k));
        d.addEventListener('contextmenu', e => { e.preventDefault(); const b = this.stage.getBoundingClientRect(); this.showMenu(e.clientX - b.left, e.clientY - b.top, r.i); });
        this.rowEls.set(r.i, d);
      });
      T.scrollTop = this.toTop ? 0 : top; this.toTop = false;
      const goal = this.rowEls.get(this.scrollTo); this.scrollTo = undefined;
      if (goal) goal.scrollIntoView({ block: 'nearest' });
      if (had && rows.length) (this.rowEls.get(this.cursor) || body.firstChild).focus({ preventScroll: true });
      if (this.placeKey() !== this.trailKey) this.drawTrail();
    }
    toggle(i) { this.cursor = i; if (!this.opened.delete(i)) this.opened.add(i); this.drawList(); this.focusRow(i); }
    focusRow(i) { const d = this.rowEls.get(i); if (!d) return; for (const e of this.rowEls.values()) e.tabIndex = -1; d.tabIndex = 0; this.cursor = i; d.focus({ preventScroll: true }); d.scrollIntoView({ block: 'nearest' }); if (this.placeKey() !== this.trailKey) this.drawTrail(); }
    /* one click picks and opens or closes; the second click of a double click undoes that and opens the page */
    pickRow(i, clicks) {
      const kids = this.M.nodes[i].kids.length;
      if (clicks === 2) { if (kids && this.lastRow === i) this.toggle(i); return this.open(i); }
      this.lastRow = i; this.sel = this.cursor = i;
      if (kids && !this.opened.delete(i)) this.opened.add(i);
      if (this.W >= 1000 || !kids || !this.side.hidden) this.panel();
      this.drawList(); this.focusRow(i);
    }
    rowKey(e, k) {
      const rows = this.rows, r = rows[k], go = j => this.focusRow(rows[clamp(j, 0, rows.length - 1)].i);
      if (e.ctrlKey || e.metaKey) { if (e.key === 'Enter') { e.preventDefault(); this.open(r.i); } return; }
      if (e.key === 'ArrowDown') go(k + 1);
      else if (e.key === 'ArrowUp') go(k - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(rows.length - 1);
      else if (e.key === 'ArrowRight') { if (r.kids && !r.open) this.toggle(r.i); else if (r.kids) go(k + 1); }
      else if (e.key === 'ArrowLeft') { if (r.open) this.toggle(r.i); else { let j = k; while (j > 0 && rows[j].depth >= r.depth) j--; go(j); } }
      else if (e.key === 'Enter' || e.key === ' ') this.pickRow(r.i, 1);
      else return;
      e.preventDefault(); e.stopPropagation();
    }

    /* ---- legend, card, search ---- */
    dot(color, parent, dim, n) { const d = this.el('span', 'emap-dot', undefined, parent); d.style.setProperty('--emap-dot', color); if (dim) d.classList.add('emap-faded'); if (this.weak && n && n.weak >= 2) d.classList.add('emap-hollow'); return d; }
    drawLegend() {
      const L = this.legend, M = this.M; L.textContent = ''; L.style.display = this.view.kind === 'islands' && !this.view.alone && !this.weak ? 'none' : ''; if (!M) return;
      const key = (cls, text) => { const d = this.el('span', 'emap-keynote', undefined, L); this.el('span', 'emap-mark ' + cls, undefined, d); this.el('span', '', text, d); };
      if (this.weak) {
        this.el('span', 'emap-head', M.ranked ? 'Weak places, as reviewed' : 'No review yet: unwritten pages only', L);
        key('emap-ring', 'open ring: weak, the most urgent named'); key('emap-quiet', 'faint: sound');
      } else {
        this.el('span', 'emap-head', M.ranked ? 'A larger bead is a more important idea' : 'A larger bead holds more', L);
        key('emap-b5', 'first rank'); key('emap-b4', 'second'); key('emap-b1', 'detail');
      }
      key('emap-hues', this.bead ? 'the ring\'s colour is the field' : 'colour is the field');
      key('emap-line', 'point at an idea for its links');
      this.el('span', 'emap-count', `${num(M.nodes.filter(n => n.f >= 0).length)} pages in ${M.fields.length} fields`, L);
    }
    panel() {
      const i = this.sel, S = this.side, M = this.M; if (i < 0) { S.hidden = true; return; }
      const n = M.nodes[i]; S.hidden = false; S.textContent = '';
      S.style.setProperty('--emap-hue', this.accent(n.f));
      const head = this.el('header', '', undefined, S);
      this.btn(head, '×', () => this.closePanel(), 'emap-close').setAttribute('aria-label', 'Close card');
      const file = this.art && this.art[n.id];
      if (file && this.host.asset) { const img = this.el('img', 'emap-medal', undefined, head); img.alt = ''; img.src = this.host.asset('art/' + file.split('/').pop()); }
      const trail = this.el('div', 'emap-trail', undefined, head);
      const up = []; for (let k = n.p; k >= 0 && k !== M.root; k = M.nodes[k].p) up.unshift(k);
      up.forEach((k, at) => { if (at) this.el('span', '', ' › ', trail); this.btn(trail, M.nodes[k].id, () => this.choose(k, true), 'emap-crumb'); });
      this.el('h2', '', n.id, head);
      if (n.about) this.el('p', 'emap-about', n.about, head);
      const facts = [n.kind, M.ranked && n.lv > 1 ? `importance ${n.imp} of 5` : '', unwritten(n) ? 'not written yet' : '', n.below ? `${num(n.below)} pages inside` : '', this.weak && n.weak >= 2 ? 'content weak' : ''].filter(Boolean).join(' · ');
      if (facts) this.el('div', 'emap-facts', facts, head);
      const acts = this.el('div', 'emap-acts', undefined, head);
      this.btn(acts, 'Open this page', () => this.open(i), 'emap-open');
      if (n.lv > 0 && !(this.view.slice === i)) this.btn(acts, 'Go into its branch', () => this.choose(i, true), 'emap-into');
      const body = this.el('div', 'emap-body', undefined, S);
      for (const [type, title] of [['book', 'Books'], ['source', 'Outside works'], ['word', 'Words']]) {
        const ids = n.works.filter(k => M.works[k].type === type); if (!ids.length) continue;
        this.el('h3', '', title, body); const ul = this.el('ul', 'emap-' + type, undefined, body);
        for (const k of ids.slice(0, 8)) { const w = M.works[k], b = this.btn(this.el('li', '', undefined, ul), '', () => this.openWork(k), 'emap-link'); this.el('span', '', w.title, b); if (w.by) this.el('span', 'emap-n', w.by, b); }
      }
      const section = (title, ids) => {
        if (!ids.length) return;
        this.el('h3', '', `${title} (${ids.length})`, body);
        const ul = this.el('ul', '', undefined, body);
        for (const k of ids.slice(0, 14)) { const m = M.nodes[k], li = this.el('li', '', undefined, ul), b = this.btn(li, '', () => this.choose(k, true), 'emap-link'); this.dot(this.color(m), b, unwritten(m), m); this.el('span', '', m.id, b); if (unwritten(m)) b.classList.add('emap-outline'); }
      };
      if (n.lv > 2) { section('Linked in other fields', n.far); section('Linked in this field', n.near.filter(k => M.nodes[k].f === n.f)); section('Same books and material, other fields', n.shared); }
      section('Pages inside', n.kids.slice().sort((a, b) => M.nodes[b].imp - M.nodes[a].imp));
    }
    search(query) {
      const q = plain(query).trim(), out = []; if (!q) return out;
      const words = q.split(/\s+/);
      for (const n of this.M.nodes) {
        const t = n.pl || (n.pl = plain(n.id)), all = n.pa || (n.pa = plain([n.id].concat(n.aliases || []).join(' | ')));
        if (!words.every(w => all.includes(w))) continue;
        out.push([t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : 3, n.lv, t.length, n.i]);
      }
      return out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).slice(0, 12).map(r => r[3]);
    }
    showResults() {
      const ul = this.list; ul.textContent = ''; this.found = this.M ? this.search(this.q.value) : []; this.at = 0;
      ul.hidden = !this.q.value.trim();
      if (!this.found.length) { this.el('li', 'emap-none', 'No page with that name', ul); return; }
      this.found.forEach((i, k) => { const n = this.M.nodes[i], li = this.el('li', '', undefined, ul); this.dot(this.color(n), li, unwritten(n), n); this.el('span', '', n.id, li); this.el('span', 'emap-n', n.f >= 0 && n.lv > 1 ? this.M.nodes[this.M.fields[n.f]].id : LEVEL_NAMES[n.lv], li); li.addEventListener('pointerdown', e => { e.preventDefault(); this.take(k); }); li.setAttribute('aria-selected', String(k === 0)); });
    }
    take(k) { const i = this.found && this.found[k]; if (i === undefined) return; this.list.hidden = true; this.q.blur(); this.root.focus({ preventScroll: true }); this.choose(i, true); }

    /* ---- input ---- */
    setHover(i) {
      if (i === this.hover) return;
      this.hover = i;
      const n = i >= 0 ? this.M.nodes[i] : null, f = n && n.lv === 1 ? n.f : -1;
      this.hotF = f;
      this.win.clearTimeout(this.hoverTimer);
      this.redrawTop();
      /* a short rest before the whole drawing is made again, so a sweeping pointer costs nothing */
      this.hoverTimer = this.win.setTimeout(() => { if (this.alive) this.redraw(); }, this.instant ? 0 : 60);
    }
    events() {
      const c = this.top, pts = new Map(); let drag = null, pinch = 0, last = { t: 0, i: -1, x: 0, y: 0 };
      const xy = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
      c.addEventListener('pointerdown', e => {
        if (!this.M || e.button > 0) return;
        this.root.focus({ preventScroll: true }); this.list.hidden = true;
        const [x, y] = xy(e); pts.set(e.pointerId, [x, y]); c.setPointerCapture(e.pointerId);
        this.closePops();
        drag = { x, y, cx: this.cam.x, cy: this.cam.y, moved: false }; /* a motion keeps running: a click takes over from where it is */
        if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag.moved = true; }
      });
      c.addEventListener('pointermove', e => {
        if (!this.M) return;
        const [x, y] = xy(e);
        if (pts.has(e.pointerId)) pts.set(e.pointerId, [x, y]);
        if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) this.zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; return; }
        if (drag && pts.size) {
          if (Math.hypot(x - drag.x, y - drag.y) > 4 && !drag.moved) { drag.moved = true; this.finish(); drag.cx = this.cam.x + (x - drag.x) / this.cam.s; drag.cy = this.cam.y + (y - drag.y) / this.cam.s; }
          if (drag.moved) { this.cam.x = drag.cx - (x - drag.x) / this.cam.s; this.cam.y = drag.cy - (y - drag.y) / this.cam.s; this.movedAt = now(); this.redraw(); }
          return;
        }
        const i = this.pick(x, y), slice = i >= 0 ? -1 : this.sliceAt(x, y);
        const on = i < 0 ? this.shelfAt(x, y) : null; c.style.cursor = on || i >= 0 || slice >= 0 ? 'pointer' : 'grab'; if ((on ? on.name : '') !== (this.overShelf || '')) { this.overShelf = on ? on.name : ''; this.redraw(); }
        const hs = this.sliceAble(slice) ? slice : -1; if (hs !== this.hoverSlice) { this.hoverSlice = hs; this.redrawTop(); }
        this.setHover(i);
      });
      const up = e => {
        if (!pts.delete(e.pointerId)) return;
        pinch = 0;
        if (drag && !drag.moved && e.type === 'pointerup') {
          const [x, y] = xy(e), t = now(); let i = this.pick(x, y); const on = i < 0 ? this.shelfAt(x, y) : null;
          if (on) { last.i = -1; if (!pts.size) drag = null; return this.host.open({ id: on.name, path: 'Rooms/' + on.name + '.md' }); }
          const dot = i; if (i < 0) i = this.sliceAt(x, y);
          /* the first click may have flown the map, so a double click goes by screen spot */
          if (t - last.t < 400 && Math.hypot(x - last.x, y - last.y) < 8 && last.i >= 0) { this.open(last.i); last = { t: 0, i: -1, x: 0, y: 0 }; }
          else {
            last = { t, i, x, y };
            if (dot >= 0 && !this.M.nodes[dot].lv) { last.i = -1; this.open(dot); }
            else if (dot < 0 && i === this.M.root) { last.i = -1; if (this.view.slice >= 0 || this.focus >= 0) this.wholeMap(); }
            else if (i >= 0) { if (dot >= 0 && this.selectable(i)) this.select(i); else if (!(dot < 0 && i === this.view.slice && !this.view.alone)) this.choose(i, false); }
            else if (!this.view.alone && (this.view.slice >= 0 || this.focus >= 0)) this.wholeMap();
            else if (!this.side.hidden) this.closePanel();
          }
        }
        if (!pts.size) drag = null;
      };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      c.addEventListener('pointerleave', () => { if (this.M) { this.hoverSlice = -1; this.setHover(-1); this.redrawTop(); } });
      c.addEventListener('contextmenu', e => { if (!this.M) return; e.preventDefault(); const [x, y] = xy(e); this.showMenu(x, y); });
      c.addEventListener('wheel', e => { if (!this.M) return; e.preventDefault(); const [x, y] = xy(e); this.finish(); if (!e.ctrlKey && this.pan(e.deltaY * (e.deltaMode ? 16 : 1))) return; this.zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? .01 : .0016)), x, y); }, { passive: false });
      this.q.addEventListener('input', () => this.showResults());
      this.q.addEventListener('focus', () => { if (this.q.value) this.showResults(); });
      this.q.addEventListener('blur', () => { this.list.hidden = true; });
      this.q.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); this.take(this.at || 0); }
        else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && this.found && this.found.length) { e.preventDefault(); this.at = (this.at + (e.key === 'ArrowDown' ? 1 : this.found.length - 1)) % this.found.length; [...this.list.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === this.at))); this.list.children[this.at].scrollIntoView({ block: 'nearest' }); }
      });
      this.root.addEventListener('keydown', e => {
        if (!this.M) return;
        if (e.key === '/' && this.doc.activeElement !== this.q) { e.preventDefault(); e.stopPropagation(); this.q.focus(); this.q.select(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.escape(); }
        else if ((e.key === 'i' || e.key === 'I') && !e.ctrlKey && !e.metaKey && !e.altKey && this.doc.activeElement !== this.q) {
          const i = this.listOn ? this.cursor : this.hover >= 0 ? this.hover : this.view.slice >= 0 ? this.view.slice : this.sel;
          if (this.sliceAble(i)) { e.preventDefault(); e.stopPropagation(); this.isolate(i); }
        }
      });
    }
    showMenu(x, y, row) {
      this.closePops();
      let i = row; if (row === undefined) { i = this.pick(x, y); if (i < 0) i = this.sliceAt(x, y); if (i < 0) i = this.view.slice; }
      if (i < 0) return;
      const m = this.menu; m.textContent = ''; m.hidden = false;
      const item = (t, fn) => this.btn(m, t, () => { m.hidden = true; fn(); }).setAttribute('role', 'menuitem');
      this.el('div', 'emap-menuhead', this.M.nodes[i].id, m);
      if (this.sliceAble(i) && !(this.view.alone && this.view.slice === i)) item('Isolate this slice  (I)', () => this.isolate(i));
      if (!this.listOn && !this.view.alone && this.view.kind === 'wheel' && this.sliceAble(i)) item('Turn to this slice', () => this.choose(i, true));
      if (this.listOn) item('Show on the map', () => { this.sel = i; this.left = null; this.setMode(this.view.kind); });
      item('Open page', () => this.open(i));
      if (this.view.alone && !this.listOn) item('Show the whole wheel', () => this.wholeMap());
      m.style.left = clamp(x, 4, Math.max(4, this.W - m.offsetWidth - 4)) + 'px'; m.style.top = clamp(y, 4, Math.max(4, this.H - m.offsetHeight - 4)) + 'px';
    }
    zoomAt(f, px, py) {
      const low = this.view.alone ? Math.min(.5, this.camFor().s * .8) : this.minS * .6, high = this.view.alone ? 8 : this.minS * 90;
      const s = clamp(this.cam.s * f, low, high), wx = this.cam.x + (px - this.W / 2) / this.cam.s, wy = this.cam.y + (py - this.H / 2) / this.cam.s;
      this.cam = { s, x: wx - (px - this.W / 2) / s, y: wy - (py - this.H / 2) / s }; this.hover = -1; this.movedAt = now(); this.redraw();
    }
    /* how far things have grown with the zoom */
    zf() {
      if (this.glide) return this.glide.zf0 + (this.glide.zf1 - this.glide.zf0) * this.glide.e;
      if (this.view.alone) return 2;
      return Math.pow(clamp(this.cam.s / (this.minS || this.cam.s), .6, 40), .55);
    }
    size(i) {
      const n = this.M.nodes[i];
      if (n.lv <= 1) return this.radius(n.lv);
      const big = Math.min(BEAD[n.imp] * this.zf() * clamp((this.W || 1500) / 1700, .82, 1.12), 6 + n.imp * 1.6), room = !this.view.alone && !this.glide && this.pos[this.view.kind] ? this.pos[this.view.kind].room[i] : 0;
      return room ? Math.max(.7, Math.min(Math.max(big, n.lv === 2 ? 6.5 : n.lv === 3 ? 4 : 0), room * this.cam.s * (n.lv === 4 ? .8 + .05 * n.imp : 1))) : big; /* a dot never outgrows its place in the column */
    }
    radius(lv) {
      if (this.rad) return this.rad[lv];
      if (this.view.alone && this.shape) return [14, 11, 8, 6, 4.5][lv] * this.shape.boost * clamp(Math.pow(this.cam.s, .82), .5, 3);
      return clamp(DOT[lv] * Math.pow(this.cam.s, .82), MINR[lv], MAXR[lv]);
    }
    /* a page's dot: in the spread branch it grows with the pages it holds */
    dotSize(i) {
      const b = this.block, n = this.M.nodes[i];
      if (b && !this.glide && b.cells.has(i)) { const k = clamp(this.cam.s * b.unit, .5, 1.7); return (i === b.top ? 10 : n.lv === 1 ? 12 : [0, 2.4, 3, 3.8, 5.2, 6.6][n.imp] * (b.cells.get(i).dot ? .8 : 1)) * k; }
      return this.size(i);
    }
    shelfAt(x, y) { const I = this.pos && this.pos.islands; if (!I || this.fly || this.listOn || this.mode === 'wheel') return null; return I.shelves.find(z => z.hit && x >= z.hit[0] && x <= z.hit[2] && y >= z.hit[1] && y <= z.hit[3]) || null; }
    pick(px, py) {
      if (this.glide) { for (const b of this.nameBoxes || []) if (this.inName(b, px, py)) return b[4]; const g = nearest(this.index(), this.cur, px, py, 8, k => this.glide.alpha1[k] > 0); return g; }
      const wx = this.cam.x + (px - this.W / 2) / this.cam.s, wy = this.cam.y + (py - this.H / 2) / this.cam.s;
      const N = this.M.nodes, b = this.block;
      if (b && !this.fly) { /* the whole row is the target, not only its dot */
        if (Math.hypot(b.ox - wx, b.oy - wy) * this.cam.s <= this.dotSize(b.top) + 8 && this.shown(b.top)) return b.top;
        for (const [i, q] of b.cells) if (!q.root && wx >= q.x0 && wx <= q.x1 && wy >= q.y0 && wy < q.y1 && this.shown(i)) return i;
        for (const q of this.nameBoxes || []) if (this.inName(q, px, py)) return q[4];
        if (wx >= b.x0 && wx <= b.x1 && wy >= b.y0 && wy <= b.y1) return -1;
      }
      /* big dots first: they win anywhere inside their disc */
      for (const i of [...N.filter(n => !n.lv).map(n => n.i), ...this.M.fields]) if (this.shown(i) && Math.hypot(this.cur.x[i] - wx, this.cur.y[i] - wy) * this.cam.s <= this.radius(N[i].lv) + 3) return i;
      for (const q of this.nameBoxes || []) if (this.inName(q, px, py)) return q[4];
      this.index();
      let i = nearest(this.grid, this.cur, wx, wy, (this.view.alone ? 10 : 6) / this.cam.s, k => this.shown(k));
      if (i < 0) { const k = nearest(this.grid, this.cur, wx, wy, 16 / this.cam.s, j => this.shown(j)); if (k >= 0 && Math.hypot(this.cur.x[k] - wx, this.cur.y[k] - wy) * this.cam.s <= this.size(k) + 3) i = k; }
      if (i >= 0) return i;
      for (const b of this.nameBoxes || []) if (this.inName(b, px, py)) return b[4];
      return -1;
    }

    /* ---- drawing ---- */
    resize() {
      if (!this.toned && this.root.isConnected) this.theme(); /* built before it stood on the page: the colors could not be read until now */
      const w = this.stage.clientWidth, h = this.stage.clientHeight; if (!w || !h) return;
      const dpr = this.win.devicePixelRatio || 1;
      if (w === this.W && h === this.H && dpr === this.dpr) return;
      const first = !this.W; this.W = w; this.H = h; this.dpr = dpr;
      for (const c of [this.base, this.top]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      this.widths.clear();
      if (this.M) {
        this.finish(); this.closePops(); this.drawLegend(); this.sync(); this.minS = this.fitAll('wheel').s;
        const c0 = this.cam, h0 = this.fitted, still = h0 && Math.abs(c0.x - h0.x) < .5 && Math.abs(c0.y - h0.y) < .5 && Math.abs(c0.s - h0.s) < 1e-3 * h0.s;
        if (first || still) { this.cam = this.fitAll(); this.fitted = Object.assign({}, this.cam); } /* not moved by hand: keep the whole of it in sight */
        if (this.view.alone || this.view.slice >= 0) { this.apply(); if (this.view.alone || !first) this.cam = this.camFor(); }
        if (first) this.redraw(); else this.flush();
      }
    }
    redraw() { this.dirty = true; this.topDirty = true; this.schedule(); }
    redrawTop() { this.topDirty = true; this.schedule(); }
    schedule() { if (!this.raf && this.alive) this.raf = this.win.requestAnimationFrame(() => this.frame()); }
    flush() { if (this.raf) this.win.cancelAnimationFrame(this.raf); this.raf = 0; this.dirty = this.topDirty = true; this.frame(); }
    frame() {
      this.raf = 0; if (!this.M || !this.alive) return;
      if (!this.W) this.resize(); if (!this.W) return;
      if (this.listOn) { if (this.dirty) { this.drawList(); this.dirty = this.topDirty = false; } return; }
      if (!this.minS) this.minS = this.fitAll('wheel').s;
      const more = this.step(now());
      if (this.dirty) { const a = now(); this.paint(); this.stats.paint = now() - a; this.dirty = false; this.topDirty = true; }
      if (this.topDirty) { const a = now(); this.paintTop(); this.stats.top = now() - a; this.topDirty = false; }
      if (this.placeKey() !== this.trailKey) { this.drawTrail(); this.root.classList.toggle('emap-deep', this.view.slice >= 0 || this.view.alone); }
      if (more) this.schedule();
    }
    sx(x) { return (x - this.cam.x) * this.cam.s + this.W / 2; }
    sy(y) { return (y - this.cam.y) * this.cam.s + this.H / 2; }

    /* a soft curve from parent to child that leaves and arrives along the rings */
    /* the map at rest or being pointed at, not in the middle of changing shape */
    squared() { return !this.view.alone && !this.glide && !this.fly && !this.flatness() && !this.block; }
    polar(i) { const x = this.cur.x[i], y = this.cur.y[i]; return [Math.hypot(x, y), Math.atan2(y, x)]; }
    /* along a radius to a ring, round the ring the short way, along a radius again */
    ringPath(c, r0, a0, ring, r1, a1, fresh) {
      const X = this.sx(0), Y = this.sy(0), s = this.cam.s; let d = a1 - a0; d -= TAU * Math.round(d / TAU);
      const at = (r, a) => [X + r * s * Math.cos(a), Y + r * s * Math.sin(a)];
      if (fresh !== false) c.moveTo(...at(r0, a0));
      if (Math.abs(d) * ring * s < .6) { c.lineTo(...at(r1, a1)); return; }
      c.lineTo(...at(ring, a0)); c.arc(X, Y, ring * s, a0, a0 + d, d < 0); c.lineTo(...at(r1, a1));
    }
    curve(c, p, k) {
      if (this.view.kind === 'wheel' && this.squared()) {
        const N = this.M.nodes, [r0, a0] = this.polar(p), [r1, a1] = this.polar(k);
        if (r0 > 1 && r1 > 1) return this.ringPath(c, r0, a0, N[p].lv === 1 ? 356 : N[k].lv === 4 && this.pos.wheel.comb[k] || (r0 + r1) / 2, r1, a1);
      }
      if (this.view.kind === 'islands' && this.squared()) {
        const N = this.M.nodes; if (N[k].lv === 4) while (N[p].lv === 4) p = N[p].p; const o = N[k].lv === 4 && N[p].lv === 3 ? N[p].p : -1, X = this.cur.x, Y = this.cur.y;
        if (o >= 0) { const s = this.cam.s, x = this.sx(X[o]), y = this.sy(Y[o]), r0 = Math.hypot(X[p] - X[o], Y[p] - Y[o]), a0 = Math.atan2(Y[p] - Y[o], X[p] - X[o]), r1 = Math.hypot(X[k] - X[o], Y[k] - Y[o]), a1 = Math.atan2(Y[k] - Y[o], X[k] - X[o]), R = r0 + 5; let d = a1 - a0; d -= TAU * Math.round(d / TAU);
          c.moveTo(this.sx(X[p]), this.sy(Y[p])); if (Math.abs(d) > .004) { c.lineTo(x + R * s * Math.cos(a0), y + R * s * Math.sin(a0)); c.arc(x, y, R * s, a0, a0 + d, d < 0); } c.lineTo(this.sx(X[k]), this.sy(Y[k])); return; }
        c.moveTo(this.sx(this.cur.x[p]), this.sy(this.cur.y[p])); c.lineTo(this.sx(this.cur.x[k]), this.sy(this.cur.y[k])); return; }
      const C = this.cur, px = C.x[p], py = C.y[p], kx = C.x[k], ky = C.y[k], ox = C.cx[k], oy = C.cy[k];
      const x0 = this.sx(px), y0 = this.sy(py), x1 = this.sx(kx), y1 = this.sy(ky);
      c.moveTo(x0, y0);
      const flat = this.flatness(), mx = (x0 + x1) / 2;
      if (flat >= 1) { c.bezierCurveTo(mx, y0, mx, y1, x1, y1); return; }
      const r0 = Math.hypot(px - ox, py - oy), r1 = Math.hypot(kx - ox, ky - oy), rm = (r0 + r1) / 2;
      const straight = r0 < 1 || r1 < 1 || Math.abs(x1 - x0) + Math.abs(y1 - y0) < 9;
      if (straight && !flat) { c.lineTo(x1, y1); return; }
      let ax = straight ? x0 + (x1 - x0) / 3 : this.sx(ox + (px - ox) * rm / r0), ay = straight ? y0 + (y1 - y0) / 3 : this.sy(oy + (py - oy) * rm / r0);
      let bx = straight ? x1 - (x1 - x0) / 3 : this.sx(ox + (kx - ox) * rm / r1), by = straight ? y1 - (y1 - y0) / 3 : this.sy(oy + (ky - oy) * rm / r1);
      if (flat) { ax += (mx - ax) * flat; ay += (y0 - ay) * flat; bx += (mx - bx) * flat; by += (y1 - by) * flat; }
      c.bezierCurveTo(ax, ay, bx, by, x1, y1);
    }

    /* one dot, drawn once for each color and size */
    stamp(color, style, r) {
      const key = color + style + r + '|' + this.dpr; let q = this.stamps.get(key); if (q) return q;
      if (this.stamps.size > 600) this.stamps.clear();
      const k = Math.max(2, this.dpr), px = Math.ceil((r * 1.25 + 1.5) * k) * 2, half = px / 2 / k, e = this.doc.createElement('canvas'); e.width = e.height = px;
      const c = e.getContext('2d'); c.scale(k, k); c.beginPath(); c.arc(half, half, r, 0, TAU);
      if (style === 'ring') { c.strokeStyle = color; c.lineWidth = Math.max(1, r * .42); c.stroke(); }
      else {
        c.fillStyle = color; c.fill();
        if (style === 'bead') { c.fillStyle = this.T.disc; c.globalAlpha = 1; c.beginPath(); c.arc(half, half, r * .5, 0, TAU); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(half, half, r * .22, 0, TAU); c.fill(); } /* a division: a set stone, so it is told from the ideas in it */
      }
      this.stamps.set(key, q = [e, half]); return q;
    }

    sprite(color) {
      let s = this.sprites.get(color); if (s) return s;
      s = this.doc.createElement('canvas'); s.width = s.height = 64;
      const c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 4, 32, 32, 32);
      g.addColorStop(0, color); g.addColorStop(1, 'transparent');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64); this.sprites.set(color, s); return s;
    }

    paint() {
      const c = this.ctx, M = this.M, N = M.nodes, C = this.cur, W = this.W, H = this.H, s = this.cam.s;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.globalAlpha = 1; c.clearRect(0, 0, W, H);
      const G = this.glide, alone = this.view.alone, rot = this.view.rot;
      const wheelness = this.view.kind === 'wheel' ? 1 : 0, alpha = i => G ? G.alpha[i] : 1;
      const vis = i => G ? G.alpha[i] > .02 && (!this.writtenOnly || !unwritten(N[i])) : this.shown(i);
      const focusF = this.focus >= 0 ? N[this.focus].f : -1, faded = f => focusF >= 0 && f !== focusF;

      const shapes = G ? G.shapes : alone ? this.grounds(this.view, this.cam, this.shape) : null;
      if (shapes) for (const q of shapes.values()) { /* ground shapes, also while they reshape */
        if (q.a < .02) continue;
        const p = q.pts, hot = this.accented(q.f), k = q.a * (faded(q.f) ? .3 : 1);
        c.globalAlpha = k; c.fillStyle = this.accent(q.f, 60, hot || alone ? .075 : q.f % 2 ? .03 : .05);
        c.beginPath(); c.moveTo(p[0], p[1]); for (let j = 2; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]); c.closePath(); c.fill();
        c.strokeStyle = this.accent(q.f); c.lineWidth = hot ? 3 : 2; c.globalAlpha = k * .9;
        c.beginPath(); c.moveTo(p[0], p[1]); for (let j = 2; j < SEG * 2; j += 2) c.lineTo(p[j], p[j + 1]); c.stroke();
        if (q.full > .02) { c.globalAlpha = k * .9 * q.full; c.beginPath(); c.moveTo(p[SEG * 2 - 2], p[SEG * 2 - 1]); for (let j = SEG * 2; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]); c.lineTo(p[0], p[1]); c.stroke(); }
      }
      else if (wheelness && !(this.block && !this.fly)) { /* slices and rims */
        const X = this.sx(0), Y = this.sy(0), spans = this.pos.wheel.spans;
        /* the dial the wheel is cut into, with bronze rings */
        c.fillStyle = this.T.disc; c.beginPath(); c.arc(X, Y, (RIM + 14) * s, 0, TAU); c.fill();
        c.strokeStyle = this.T.bronze; for (const [r, w, al] of [[RIM + 16, 1.6, .8], [RIM + 22, .7, .45], [HUB, 1, .45]]) { c.globalAlpha = al; c.lineWidth = w; c.beginPath(); c.arc(X, Y, r * s, 0, TAU); c.stroke(); }
        spans.forEach(([a0, a1], f) => {
          const t0 = a0 + rot - Math.PI / 2, t1 = a1 + rot - Math.PI / 2, k = wheelness * (faded(f) ? .3 : 1), hot = this.accented(f);
          c.globalAlpha = k; c.fillStyle = hot ? this.accent(f, 62, .16) : this.accent(f, 62, f % 2 ? .05 : .085);
          c.beginPath(); c.arc(X, Y, RIM * s, t0, t1); c.arc(X, Y, HUB * s, t1, t0, true); c.fill();
          for (const [r, w, al] of hot ? [[RIM + 4, 14, 1]] : [[RIM + 2, 9, .95]]) { c.globalAlpha = k * al; c.strokeStyle = this.accent(f); c.lineWidth = Math.max(1.5, Math.min(w * s, w * 2.2)); c.beginPath(); c.arc(X, Y, r * s, t0, t1); c.stroke(); }
        });
      }
      else { /* the shelves the islands stand on, then the islands */
        const I = this.pos.islands, k0 = 1 - wheelness;
        const line = (c, q, pad) => { const n = q.shore.length, at = k => { const a = (k % n) * TAU / n, r = q.shore[k % n] + pad; return [this.sx(q.x + r * Math.sin(a)), this.sy(q.y - r * Math.cos(a))]; }; let [px, py] = at(0), [mx, my] = at(n - 1); c.moveTo((px + mx) / 2, (py + my) / 2); for (let k = 0; k < n; k++) { const [x, y] = at(k), [nx, ny] = at(k + 1); c.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); } c.closePath(); };
        for (const z of I.shelves) {
          const g = this.shelfSheet || (this.shelfSheet = this.doc.createElement('canvas')), d = this.dpr; if (g.width !== Math.round(W * d) || g.height !== Math.round(H * d)) { g.width = Math.round(W * d); g.height = Math.round(H * d); }
          const e = g.getContext('2d'); e.setTransform(d, 0, 0, d, 0, 0); e.clearRect(0, 0, W, H); e.fillStyle = e.strokeStyle = this.T.bronze;
          { const [x0, y0, x1, y1] = z.box, X = this.sx(x0), Y = this.sy(y0), w = (x1 - x0) * s, h = (y1 - y0) * s; e.beginPath(); if (e.roundRect) e.roundRect(X, Y, w, h, 150 * s); else e.rect(X, Y, w, h); e.fill(); }
          c.globalAlpha = .13 * k0; c.drawImage(g, 0, 0, W, H);
          const px = clamp(38 * s, 13, 20); c.globalAlpha = k0 * (s > .9 ? 0 : this.focus >= 0 ? .4 : 1); c.fillStyle = this.T.muted; c.font = `italic 400 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; { const X = this.sx(z.x), Y = this.sy(z.y) - 7, w = c.measureText(z.name).width / 2 + 10, on = this.overShelf === z.name; if (on) { c.fillStyle = this.T.ink || this.T.muted; } c.fillText(z.name, X, Y); z.hit = c.globalAlpha > .5 ? [X - w, Y - px * 1.25, X + w, Y + px * .55] : null; if (on) c.fillRect(X - w + 10, Y + 4, w * 2 - 20, 1); } c.textAlign = 'left';
        }
        c.globalAlpha = 1;
        I.isles.forEach((q, f) => {
          const X = this.sx(q.x), Y = this.sy(q.y), r = (q.r + 14) * s, k = k0 * (faded(f) ? .3 : 1), hot = this.accented(f);
          if (X + r < 0 || X - r > W || Y + r < 0 || Y - r > H) return;
          c.globalAlpha = k; c.beginPath(); line(c, q, 0); c.fillStyle = this.T.disc; c.fill(); c.fillStyle = this.accent(f, 55, hot ? .24 : .13); c.fill();
          c.strokeStyle = this.accent(f, 62, hot ? 1 : .8); c.lineWidth = hot ? 3 : 1.8; c.stroke();
        });
      }
      if (!shapes && wheelness && this.view.slice >= 0 && !this.fly && !this.block) this.drawWedge(c, this.view.slice, .1, .55);
      c.globalAlpha = 1;

      /* what is on screen */
      const m = 60, on = new Uint8Array(N.length), X = new Float32Array(N.length), Y = new Float32Array(N.length);
      const mx = W / 2 - this.cam.x * s, my = H / 2 - this.cam.y * s;
      for (let i = 0; i < N.length; i++) { X[i] = C.x[i] * s + mx; Y[i] = C.y[i] * s + my; on[i] = X[i] > -m && X[i] < W + m && Y[i] > -m && Y[i] < H + m ? 1 : 0; }

      /* with a branch spread out, everything else steps back and its own lines give way to the bands */
      const blk = this.block, mine = i => !!blk && blk.cells.has(i), quiet = i => blk && !blk.cells.has(i) ? 1 - .86 * (G ? G.e : this.fly ? this.fly.e : 1) : 1;
      const zoom = alone ? 2 : G ? 1 : s / this.minS;
      const moving = !this.instant && (this.fly || G || now() - this.movedAt < 120), skipFine = moving && !!(this.fly || G) && (G ? G.P.count > 1200 || !alone : true);
      if (moving) { this.win.clearTimeout(this.restTimer); this.restTimer = this.win.setTimeout(() => this.redraw(), 160); }
      /* tree links are drawn once on a sheet of their own; while the map moves, the sheet moves */
      const look = [this.view.kind, this.view.slice, alone, this.writtenOnly, this.focus, this.levelPick, this.kind, W, H, this.dpr].join('|');
      const spot = [this.cam.x, this.cam.y, s, rot].join('|'), sheet = this.sheet;
      const live = c, ride = !G && !blk && !(this.fly && this.fly.path) && sheet && sheet.look === look, same = ride && sheet.spot === spot;
      const drawLinks = c => {
      /* tree links, faintly tinted by their field: one stroke per field, level and brightness */
      const links = new Map();
      for (const n of N) {
        if (n.p < 0 || n.p === M.root || !vis(n.i) || !vis(n.p)) continue;
        const p = n.p;
        if (mine(n.i) && mine(p)) continue;
        if (!on[n.i] && !on[p] && ((X[n.i] < 0 && X[p] < 0) || (X[n.i] > W && X[p] > W) || (Y[n.i] < 0 && Y[p] < 0) || (Y[n.i] > H && Y[p] > H))) continue;
        const key = Math.round(Math.min(alpha(n.i) * quiet(n.i), alpha(p) * quiet(p)) * 8) * 4096 + (n.f + 1) * 16 + n.lv * 2 + (this.lit(n.i) ? 1 : 0);
        let a = links.get(key); if (!a) links.set(key, a = []); a.push(n.i);
      }
      const own = alone ? clamp(5 / Math.sqrt(this.members.size || 1), .22, .6) : 0;
      for (const key of [...links.keys()].sort((a, b) => (b % 16 >> 1) - (a % 16 >> 1))) {
        const f = ((key % 4096) >> 4) - 1, lv = (key >> 1) & 7, bright = key & 1;
        if (lv === 4 && (skipFine || (wheelness && !alone && zoom < 1.7 && this.view.slice < 0))) continue; /* the small pages' lines come with closeness */
        c.strokeStyle = f < 0 ? this.T.link : this.accent(f);
        c.globalAlpha = Math.max(own, [0, .5, .34, .17, clamp(.02 + .05 * zoom, .07, .3)][lv]) * (bright ? 1 : .18) * (lv === 1 ? 1 - .72 * (1 - wheelness) : 1) * ((key >> 12) / 8);
        c.lineWidth = [0, 2, 1.3, .85, .6][lv] * clamp(Math.sqrt(zoom), 1, 1.8);
        const ids = links.get(key);
        for (let h = 0; h < ids.length; h += 24) { c.beginPath(); for (const i of ids.slice(h, h + 24)) this.curve(c, N[i].p, i); c.stroke(); }
      }

      };
      if (G || blk || (this.fly && !ride)) drawLinks(live);
      else {
        if (!same && !(moving && ride)) {
          const q = sheet && sheet.c.width === this.base.width && sheet.c.height === this.base.height ? sheet.c : this.doc.createElement('canvas'), k = q.getContext('2d');
          if (q !== (sheet && sheet.c)) { q.width = this.base.width; q.height = this.base.height; }
          k.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); k.globalAlpha = 1; k.clearRect(0, 0, W, H); drawLinks(k);
          this.sheet = { c: q, look, spot, x: this.cam.x, y: this.cam.y, s, rot };
        }
        const q = this.sheet; live.globalAlpha = 1; live.save();
        if (q.spot !== spot) { live.translate(W / 2 - this.cam.x * s, H / 2 - this.cam.y * s); if (wheelness && !alone) live.rotate(rot - q.rot); live.scale(s / q.s, s / q.s); live.translate(q.x * q.s - W / 2, q.y * q.s - H / 2); }
        live.drawImage(q.c, 0, 0, W, H); live.restore();
      }

      const idea = this.idea();
      if (!shapes && !blk && !this.fly) {
        if (idea >= 0 && vis(idea) && N[idea].lv > 1) this.drawLinks(c, idea);
      }
      /* dots in batches: the small quiet ones first, the big ideas on top */
      const linked = idea >= 0 && N[idea].lv > 1 && !blk ? new Set([idea, ...this.linksOf(idea)]) : null;
      const steady = !G && !blk, mark = steady ? look + '|' + idea + '|' + (this.weak ? 1 : 0) : '';
      const dots = keep => {
        if (steady && this.heap && this.heap.mark === mark) { /* the same dots as before, somewhere else */
          for (const [style, color, al, ids] of this.heap.list) {
            const [stamp, half] = this.stamp(color, style, +this.size(ids[0]).toFixed(1)), d = 2 * half; c.globalAlpha = al;
            for (const i of ids) if (on[i]) c.drawImage(stamp, X[i] - half, Y[i] - half, d, d);
          }
          return;
        }
        const batches = new Map();
        for (let i = N.length - 1; i >= 0; i--) {
          const n = N[i];
          if (n.lv === 1 || !(on[i] || steady) || !vis(i) || !keep(i)) continue;
          const r = mine(i) && !G ? this.dotSize(i) : this.size(i), weak = this.weak && i !== M.root && n.weak >= 2;
          let a = unwritten(n) ? UNWRITTEN_ALPHA : n.lv < 4 || n.imp >= 4 ? 1 : n.imp === 3 ? .9 : .74;
          if (this.weak) a = weak ? 1 : .2;
          if (linked && !linked.has(i) && !mine(i)) a *= .32;
          if (!this.lit(i) && !mine(i)) a = .12;
          const style = weak ? 'ring' : n.lv === 2 && !mine(i) ? 'bead' : 'dot';
          const key = (style === 'bead' ? 2 : style === 'ring' ? 1 : 0) + '|' + this.color(n) + '|' + style + '|' + Math.round(a * alpha(i) * quiet(i) * 16) + '|' + r.toFixed(1) + '|' + (steady ? n.lv < 2 ? 9 : n.imp : 0);
          let q = batches.get(key); if (!q) batches.set(key, q = []); q.push(i);
        }
        const sorted = [...batches].sort((a, b) => a[0][0] - b[0][0] || +a[0].split('|')[4] - +b[0].split('|')[4]);
        if (steady) { this.heap = { mark, list: sorted.map(([key, ids]) => { const q = key.split('|'); return [q[2], q[1], q[3] / 16, ids]; }) }; return dots(keep); }
        for (const [key, ids] of sorted) {
          const [, color, style, al, size] = key.split('|'), r = +size;
          const [stamp, half] = this.stamp(color, style, r); c.globalAlpha = al / 16;
          for (const i of ids) c.drawImage(stamp, X[i] - half, Y[i] - half, 2 * half, 2 * half);
        }
      };
      if (blk) { dots(i => !mine(i)); this.drawBlock(c, blk, G ? G.e : this.fly ? this.fly.e : 1); dots(mine); }
      else dots(() => true);
      for (const i of M.fields) if (on[i] && vis(i) && !(blk && !mine(i) && !this.fly && !G)) this.drawSeal(c, i, X[i], Y[i], mine(i) && !G ? this.dotSize(i) : this.radius(1), (this.lit(i) ? 1 : .3) * alpha(i) * quiet(i));
      c.globalAlpha = 1;
      this.placeIso();
      const M_ = this.fly || G;
      if (M_ && M_.labels) this.movingNames(c, M_.labels, M_.e);
      else {
        const L = this.laid, k = L ? s / L.s : 0, far = L ? Math.hypot((this.cam.x - L.x) * s, (this.cam.y - L.y) * s) : 0;
        if (moving && !this.fly && L && L.look === look && L.idea === idea && k > .8 && k < 1.25 && far < 220) this.carryNames(c, L);
        else { const list = this.layoutNames(); this.drawNames(c, list); this.laid = { list, at: this.anchors(list), look, idea, s, x: this.cam.x, y: this.cam.y }; }
      }
    }
    carryNames(c, L) {
      this.labels = []; this.nameBoxes = []; this.placed = []; c.textBaseline = 'middle';
      const at = this.anchors(L.list);
      L.list.forEach((l, k) => {
        const dx = at[k][0] - L.at[k][0], dy = at[k][1] - L.at[k][1], q = Object.assign({}, l, { x: l.x + dx, y: l.y + dy, leader: l.leader ? Object.assign({}, l.leader, { ax: l.leader.ax + dx, ay: l.leader.ay + dy }) : null });
        this.labels.push(q); if (q.x > this.W + 260 || q.x + q.w < -260 || q.y > this.H + 260 || q.y + q.h < -260) return;
        this.drawName(c, q, q.x, q.y, 1); this.keep(q, q.x, q.y);
      });
    }
    /* the backing of a spread branch: a calm sheet, one tinted band per family, fine lines from its own page */
    drawBlock(c, b, e) {
      const N = this.M.nodes, f = N[b.top].f, X = v => this.sx(v), Y = v => this.sy(v), k = this.cam.s * b.unit;
      const box = (x0, y0, x1, y1, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, x1 - x0, y1 - y0, r); else c.rect(x0, y0, x1 - x0, y1 - y0); };
      c.globalAlpha = e; c.fillStyle = this.T.sheet;
      box(X(b.x0) - 8, Y(b.y0) - 8, X(b.x1) + 8, Y(b.y1) + 8, 14); c.fill();
      for (const q of b.bands) {
        const y0 = Y(q.y0) + 1, y1 = Y(q.y1) - 1; if (y1 < 0 || y0 > this.H || X(q.x1) < 0 || X(q.x0) > this.W) continue;
        c.globalAlpha = e; c.fillStyle = this.accent(f, 60, q.title ? .24 : q.tone ? .075 : .125); box(X(q.x0), y0, X(q.x1), y1, Math.min(8, 7 * k)); c.fill();
        /* a bracket on the side that faces the branch's page ties the family together */
        c.fillStyle = this.accent(f, 66, .8); const side = b.cards || b.dir > 0 ? X(q.x0) : X(q.x1) - 2; c.fillRect(side, y0 + 3, 2, Math.max(1, y1 - y0 - 6));
      }
      if (b.bands.length) { /* lines only through the empty room between the page and its first column */
        c.globalAlpha = .5 * e; c.strokeStyle = this.accent(f, 66); c.lineWidth = 1.1; c.beginPath();
        for (const q of b.bands) {
          if (b.cards ? true : q.col !== 0) continue;
          const x0 = X(b.ox) + b.dir * 14, y0 = Y(b.oy), x1 = X(b.dir > 0 ? q.x0 : q.x1), y1 = Y((q.y0 + q.y1) / 2), mx = (x0 + x1) / 2;
          c.moveTo(x0, y0); c.bezierCurveTo(mx, y0, mx, y1, x1, y1);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    /* the idea whose links are showing: under the pointer, else chosen */
    idea() { const i = this.hover >= 0 ? this.hover : this.sel; return i >= 0 && this.M.nodes[i].lv > 0 ? i : -1; }
    drawSeal(c, i, x, y, r, a) {
      const n = this.M.nodes[i], img = this.seals.get(n.id), hot = this.accented(n.f);
      c.globalAlpha = a; c.fillStyle = this.T.halo; c.beginPath(); c.arc(x, y, r + 2, 0, TAU); c.fill();
      if (img && img.complete && img.naturalWidth) c.drawImage(img, x - r, y - r, 2 * r, 2 * r);
      else { c.fillStyle = this.accent(n.f); c.beginPath(); c.arc(x, y, r * .7, 0, TAU); c.fill(); }
      c.strokeStyle = this.accent(n.f); c.lineWidth = hot ? 4 : 2.4; c.beginPath(); c.arc(x, y, r + 2, 0, TAU); c.stroke();
    }
    /* a curve from one page to another that goes by way of the middle */
    through(c, i, j, pull) {
      const C = this.cur, cx = (C.cx[i] + C.cx[j]) / 2, cy = (C.cy[i] + C.cy[j]) / 2;
      const ax = C.x[i] + (cx - C.x[i]) * pull, ay = C.y[i] + (cy - C.y[i]) * pull, bx = C.x[j] + (cx - C.x[j]) * pull, by = C.y[j] + (cy - C.y[j]) * pull;
      c.moveTo(this.sx(C.x[i]), this.sy(C.y[i])); c.bezierCurveTo(this.sx(ax), this.sy(ay), this.sx(bx), this.sy(by), this.sx(C.x[j]), this.sy(C.y[j]));
    }
    tone(c, i, j) {
      const g = c.createLinearGradient(this.sx(this.cur.x[i]), this.sy(this.cur.y[i]), this.sx(this.cur.x[j]), this.sy(this.cur.y[j]));
      g.addColorStop(0, this.color(this.M.nodes[i])); g.addColorStop(1, this.color(this.M.nodes[j])); return g;
    }
    /* what an idea is joined to: ideas of other fields first, then those near it in its own */
    linksOf(i) { const n = this.M.nodes[i]; return [...n.far.slice(0, 18), ...n.near.filter(k => this.M.nodes[k].f === n.f && this.M.nodes[k].lv > 1).slice(0, 8)]; }
    shorePath(c, q, pad) {
      const n = q.shore.length, at = k => { const a = (k % n) * TAU / n, r = q.shore[k % n] + pad; return [this.sx(q.x + r * Math.sin(a)), this.sy(q.y - r * Math.cos(a))]; };
      let [px, py] = at(0), [qx, qy] = at(1); c.moveTo((px + qx) / 2, (py + qy) / 2); for (let k = 1; k <= n; k++) { const [x1, y1] = at(k), [x2, y2] = at(k + 1); c.quadraticCurveTo(x1, y1, (x1 + x2) / 2, (y1 + y2) / 2); } c.closePath();
    }
    /* the links of the page pointed at, drawn to rule */
    ruled(c, i) {
      const M = this.M, N = M.nodes, n = N[i], wheel = this.view.kind === 'wheel', L = this.linksOf(i).filter(k => this.shown(k) && N[k].f >= 0); if (n.f < 0) return;
      const home = M.fields[n.f], far = [...new Set(L.filter(k => N[k].f !== n.f).map(k => N[k].f))], X = this.cur.x, Y = this.cur.y, way = k => { const p = []; for (let q = k; q >= 0 && N[q].lv > 1; q = N[q].p) p.push(q); return p; };
      c.lineJoin = 'round';
      if (wheel) {
        const [R, A] = this.polar(home), turn = f => { let d = this.polar(M.fields[f])[1] - A; return Math.abs(d - TAU * Math.round(d / TAU)); };
        far.sort((a, b) => turn(a) - turn(b)); const gap = Math.min(9, 96 / Math.max(1, far.length));
        far.forEach((f, z) => { /* each field reached has a ring of its own inside the hub */
          const seal = M.fields[f], [r1, a1] = this.polar(seal); c.strokeStyle = this.accent(f, 74); c.globalAlpha = .95; c.lineWidth = 1.6; c.beginPath(); this.ringPath(c, R, A, HUB - 14 - gap * z, r1, a1);
          const done = new Set(); for (const k of L) if (N[k].f === f) for (const q of way(k)) if (!done.has(q)) { done.add(q); this.curve(c, N[q].p, q); }
          c.stroke();
        });
        const [r0, a0] = this.polar(i); c.strokeStyle = this.accent(n.f, 74); c.globalAlpha = .6; c.lineWidth = 1.1; c.beginPath();
        for (const k of L) if (N[k].f === n.f && N[k].p !== i && n.p !== k) { const [r1, a1] = this.polar(k); this.ringPath(c, r0, a0, r0, r1, a1); } /* within the field: round at its own height, then along the other's radius */
        c.stroke(); c.globalAlpha = 1; return;
      }
      /* between islands: one straight line from shore to shore, passing behind any island in its way */
      c.save(); c.beginPath(); c.rect(0, 0, this.W, this.H); for (const q of this.pos.islands.isles) this.shorePath(c, q, 3); c.clip('evenodd');
      for (const f of far) { const seal = M.fields[f]; c.strokeStyle = this.accent(f, 74); c.globalAlpha = .95; c.lineWidth = 1.8; c.beginPath(); const I = this.pos.islands.isles, x0 = this.sx(X[home]), y0 = this.sy(Y[home]), x1 = this.sx(X[seal]), y1 = this.sy(Y[seal]);
        if (I[f].row === I[n.f].row) { const lo = Math.min(X[home], X[seal]), hi = Math.max(X[home], X[seal]), rx = Math.abs(x1 - x0) / 2, top = Math.max(...I.filter(q => q.x >= lo - 1 && q.x <= hi + 1 && q.row === I[f].row).map(q => q.up)), y = (y0 + y1) / 2; c.ellipse((x0 + x1) / 2, y, rx, (top + 26) * this.cam.s + rx * .1, 0, Math.PI, TAU); } /* neighbours in one row: an arch over the islands between */
        else { c.moveTo(x0, y0); c.lineTo(x1, y1); } c.stroke(); }
      c.restore();
      for (const f of far) { /* the island reached lights its shore, and the way in to the pages linked */
        c.strokeStyle = this.accent(f, 74); c.lineWidth = 2; c.globalAlpha = 1; c.beginPath(); this.shorePath(c, this.pos.islands.isles[f], 0); c.stroke(); c.lineWidth = 1.6; c.beginPath();
        const done = new Set(); for (const k of L) if (N[k].f === f) for (const q of way(k)) if (!done.has(q)) { done.add(q); this.curve(c, N[q].p, q); }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    drawLinks(c, i) {
      const N = this.M.nodes;
      if (this.squared()) return this.ruled(c, i);
      for (const k of this.linksOf(i)) {
        if (!this.shown(k)) continue;
        const far = N[k].f !== N[i].f;
        c.strokeStyle = this.tone(c, i, k);
        for (const [w, al] of [[far ? 1.5 : 1.1, far ? .9 : .55]]) { c.globalAlpha = al; c.lineWidth = w; c.beginPath(); this.through(c, i, k, far ? .7 : .25); c.stroke(); }
      }
      c.globalAlpha = 1;
    }
    drawWedge(c, i, fill, line) {
      const q = this.wedgeOf(i), X = this.sx(0), Y = this.sy(0), s = this.cam.s, t0 = q.a0 + this.view.rot - Math.PI / 2, t1 = q.a1 + this.view.rot - Math.PI / 2, f = this.M.nodes[i].f;
      c.beginPath(); c.arc(X, Y, q.r1 * s, t0, t1); c.arc(X, Y, q.r0 * s, t1, t0, true); c.closePath();
      c.globalAlpha = 1; c.fillStyle = this.accent(f, 60, fill); c.fill(); c.strokeStyle = this.accent(f, 72, line); c.lineWidth = 1.2; c.stroke();
    }
    /* the Isolate button stands at the end of the breadcrumb row while a slice is chosen */
    placeIso() {
      const v = this.view;
      this.isoBtn.hidden = this.listOn || v.alone || v.slice < 0 || !!this.fly || !!this.glide || !this.sliceAble(v.slice);
    }

    textW(t, font) { const k = font + t; let v = this.widths.get(k); if (v === undefined) { this.ctx.font = font; v = this.ctx.measureText(t).width; this.widths.set(k, v); } return v; }
    /* a name with its dark edge, written once and kept as a picture: drawing the edge anew each time is what made the map slow */
    halo(c, t, x, y, color, turned) {
      const font = c.font, sharp = turned ? Math.max(2, this.dpr * 2) : this.dpr, key = font + '|' + color + '|' + sharp + '|' + t; let q = this.words.get(key);
      if (!q) {
        if (this.words.size > 1500) this.words.clear();
        const w = this.textW(t, font), px = +(/([\d.]+)px/.exec(font) || [0, 16])[1], e = this.doc.createElement('canvas'), pad = 11, h = Math.ceil(px * 1.7) + 2 * pad, k = e.getContext('2d');
        e.width = Math.ceil((w + 2 * pad) * sharp); e.height = Math.ceil(h * sharp); k.scale(sharp, sharp); k.font = font; k.textBaseline = 'middle';
        /* a soft dark ground first, so dots and lines do not show between the letters */
        k.lineJoin = 'round'; k.strokeStyle = this.T.halo; k.lineWidth = 4; k.globalAlpha = .8; k.strokeText(t, pad, h / 2); k.globalAlpha = 1; k.fillStyle = color; k.fillText(t, pad, h / 2);
        this.words.set(key, q = { e, w, pad, h, dw: e.width / sharp, dh: e.height / sharp });
      }
      let left = x - (c.textAlign === 'right' ? q.w : c.textAlign === 'center' ? q.w / 2 : 0) - q.pad, up = y - q.h / 2;
      if (!turned) { left = Math.round(left * sharp) / sharp; up = Math.round(up * sharp) / sharp; }
      c.drawImage(q.e, left, up, q.dw, q.dh);
    }

    /* names never cover each other: each takes a box, later ones must find a free one */
    layoutNames() {
      const M = this.M, N = M.nodes, W = this.W, H = this.H, s = this.cam.s, alone = this.view.alone, zoom = alone ? 1 : s / this.minS, c = this.ctx, out_ = [];
      const m = 60, on = new Uint8Array(N.length), X = new Float32Array(N.length), Y = new Float32Array(N.length);
      for (let i = 0; i < N.length; i++) { X[i] = this.sx(this.cur.x[i]); Y[i] = this.sy(this.cur.y[i]); on[i] = X[i] > -m && X[i] < W + m && Y[i] > -m && Y[i] < H + m ? 1 : 0; }
      const cells = new Map(), C = 64;
      const each = (b, fn) => { for (let gx = Math.floor(b[0] / C); gx <= Math.floor(b[2] / C); gx++) for (let gy = Math.floor(b[1] / C); gy <= Math.floor(b[3] / C); gy++) if (fn(gx * 4096 + gy)) return true; return false; };
      const free = b => !each(b, k => (cells.get(k) || []).some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]));
      const take = b => { each(b, k => { let a = cells.get(k); if (!a) cells.set(k, a = []); a.push(b); }); };
      const root = this.stage.getBoundingClientRect();
      for (const e of [this.side]) { if (e.hidden) continue; const r = e.getBoundingClientRect(); take([r.left - root.left - 4, r.top - root.top - 4, r.right - root.left + 4, r.bottom - root.top + 4]); }
      const ins = this.insets(), view = [ins.l, ins.t - 6, W - ins.r, H - 4];
      const inView = b => b[0] >= view[0] && b[2] <= view[2] && b[1] >= view[1] && b[3] <= view[3];

      if (this.block) return this.blockNames(free, take, inView, X, Y);
      /* fields: always named, whatever the zoom */
      const small = W < (this.view.kind === 'islands' ? 1750 : 1400), big = `700 ${small ? 15 : 19}px ${FONT}`, sub = `italic 400 ${small ? 12 : 13.5}px ${FONT}`, lh = small ? 18 : 22, widest = small ? 172 : 196;
      const ringX = this.sx(0), ringY = this.sy(0), ringR = (RIM + 12) * s, outside = b => Math.hypot(clamp(ringX, b[0], b[2]) - ringX, clamp(ringY, b[1], b[3]) - ringY) >= ringR;
      /* what lies over the drawing is not written under */
      for (const e of [this.where, this.legend]) { if (!e) continue; for (const q of e === this.where ? e.children : [e]) { if (q.hidden || !q.offsetWidth) continue; const r = q.getBoundingClientRect(); take([r.left - root.left - 4, r.top - root.top - 2, r.right - root.left + 4, r.bottom - root.top + 2]); } }
      /* around the whole wheel the names stand in two columns that follow the rim */
      const beside = new Map();
      if (!alone && this.view.kind === 'wheel' && this.view.slice < 0 && ringR <= H * .62) {
        for (const side of [1, -1]) {
          const list = [];
          M.fields.forEach((i, f) => {
            const a = (this.pos.wheel.spans[f][0] + this.pos.wheel.spans[f][1]) / 2 + this.view.rot, sn = Math.sin(a), cs = Math.cos(a);
            if ((sn >= 0 ? 1 : -1) !== side) return;
            const lines = this.wrap(N[i].id, big, widest), h = lines.length * lh + 17;
            list.push({ f, a, h, y: clamp(ringY - cs * (ringR + 20) - h / 2, view[1] + 2, view[3] - h - 2) });
          });
          list.sort((p, q) => p.y - q.y);
          for (let k = 1; k < list.length; k++) list[k].y = Math.max(list[k].y, list[k - 1].y + list[k - 1].h + 2);
          for (let k = list.length - 1, low = view[3]; k >= 0; k--) { list[k].y = Math.min(list[k].y, low - list[k].h); low = list[k].y - 2; }
          for (const q of list) {
            const dy = q.y + q.h < ringY ? ringY - q.y - q.h : q.y > ringY ? q.y - ringY : 0;
            beside.set(q.f, { side, y: q.y, x: ringX + side * (Math.sqrt(Math.max(0, ringR * ringR - dy * dy)) + 8), a: q.a });
          }
        }
      }
      if (!alone) M.fields.forEach((i, f) => {
        if (!this.shown(i)) return;
        const name = N[i].id, count = this.weak ? num(this.weakUnder(f)) + ' weak' : num(N[i].below) + ' pages';
        const lines = this.view.kind === 'islands' ? this.snug(name, big, Math.min(widest, Math.max(112, this.pos.islands.isles[f].cell * s - 12)), widest) : this.wrap(name, big, widest), w = Math.max(this.widest(lines, big), this.textW(count, sub)), bh = lines.length * lh + 17;
        let ax, ay, side = 0, anchor = null;
        const set = beside.get(f);
        if (set) {
          side = set.side; ax = side > 0 ? set.x : set.x - w; ax = clamp(ax, view[0] + 3, view[2] - w - 3); ay = set.y;
          anchor = [this.sx((RIM + 4) * Math.sin(set.a)), this.sy(-(RIM + 4) * Math.cos(set.a))];
        } else if (this.view.kind === 'wheel') {
          const rot = this.view.rot, a0 = this.pos.wheel.spans[f][0] + rot, a1 = this.pos.wheel.spans[f][1] + rot, a = (a0 + a1) / 2, sn = Math.sin(a), cs = Math.cos(a);
          anchor = [this.sx((RIM + 4) * sn), this.sy(-(RIM + 4) * cs)];
          side = sn >= 0 ? 1 : -1;
          const x0 = this.sx((RIM + 56) * sn) + (side > 0 ? 0 : -w), y0 = this.sy(-(RIM + 56) * cs) - bh / 2;
          /* clear of the wheel if it can be, then anywhere free */
            for (const clear of [true, false]) for (let k = 0; k <= 14 && ax === undefined; k++) for (let d = 0; d <= (clear ? 8 : 0) && ax === undefined; d++) { const tx = x0 + side * d * 10, ty = y0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10, b = [tx - 3, ty, tx + w + 3, ty + bh]; if (inView(b) && free(b) && (!clear || outside(b))) { ax = tx; ay = ty; } }
          if (ax === undefined) { /* the rim is off screen: name the part of the slice in view */
            anchor = null; side = 0;
            const spots = [];
            for (let u = .06; u < 1; u += .11) for (let r = 180; r <= RIM; r += 25) { const q = a0 + (a1 - a0) * u, x = this.sx(r * Math.sin(q)), y = this.sy(-r * Math.cos(q)); if (x > view[0] && x < view[2] && y > view[1] && y < view[3]) spots.push([x, y, Math.abs(u - .5) * 400 - r * .3]); }
            spots.sort((p, q) => p[2] - q[2]);
            for (const [x, y] of spots) { const bx = clamp(x - w / 2, view[0] + 3, view[2] - w - 3), by = clamp(y - bh / 2, view[1], view[3] - bh), b = [bx - 3, by, bx + w + 3, by + bh]; if (free(b)) { ax = bx; ay = by; break; } }
          }
        } else {
          const q = this.pos.islands.isles[f], x = this.sx(q.x), y = this.sy(q.y), r = q.r * s;
          if (x + r < view[0] || x - r > view[2] || y + r < view[1] || y - r > view[3]) return;
          const px = clamp(x - w / 2, view[0] + 3, view[2] - w - 3);
          const off = (b, ox, oy, r) => Math.hypot(clamp(ox, b[0], b[2]) - ox, clamp(oy, b[1], b[3]) - oy) >= r;
          const clear = (b, part) => off(b, this.sx(0), this.sy(0), 16) && this.pos.islands.isles.every(o => off(b, this.sx(o.x), this.sy(o.y), o.r * s * part));
          { const by = this.sy(q.y + q.down) + 5, b = [x - w / 2 - 3, by, x + w / 2 + 3, by + bh]; if (inView(b) && free(b)) { ax = x - w / 2; ay = by; } }
          /* else all round its own island, nearest the top first */
          for (const [part, d] of [[1, 3], [1, 12], [1, 24], [.82, 0]]) for (const deg of [0, 180, 30, -30, 150, -150, 60, -60, 120, -120, 90, -90, 15, -15, 165, -165, 45, -45, 135, -135]) { if (ax !== undefined) break; const a = deg * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a), bx = x + (r + d) * sn - w / 2 + sn * w / 2, by = y - (r + d) * cs - bh / 2 - cs * bh / 2, b = [bx - 3, by, bx + w + 3, by + bh]; if (inView(b) && free(b) && clear(b, part)) { ax = bx; ay = by; } }
          if (ax === undefined) for (const t of [y - r - bh - 3, y + r + 3, y - r - bh * .5, y - r + 8, y + r - bh - 8, view[1] + 2, view[3] - bh - 2]) { const py = clamp(t, view[1], view[3] - bh), b = [px - 3, py, px + w + 3, py + bh]; if (free(b)) { ax = px; ay = py; break; } }
        }
        if (ax === undefined) return;
        const b = [ax - 3, ay, ax + w + 3, ay + bh]; take(b);
        const hot = this.accented(f);
        out_.push({ i, key: 'f' + i, field: true, x: ax, y: ay, w, h: bh, align: side < 0 ? 'right' : side ? 'left' : 'center', alpha: this.focus >= 0 && !this.inFocus.has(i) ? .35 : 1,
          leader: anchor ? { ax: anchor[0], ay: anchor[1], side, color: this.accent(f, 62, hot ? 1 : .65), width: hot ? 1.8 : 1.2 } : null,
          rows: lines.map((t, j) => ({ t, font: big, color: this.accent(f, hot ? 90 : 78), at: (j + .5) * lh / bh })).concat({ t: count, font: sub, color: this.T.muted, at: (lines.length * lh + 9) / bh }) });
      });

      /* seals and the centre are never written over */
      for (const i of [M.root, ...M.fields]) if (on[i] && this.shown(i) && !alone) { const r = this.radius(N[i].lv) + 3; take([X[i] - r, Y[i] - r, X[i] + r, Y[i] + r]); }
      /* then the chosen idea and the far ends of its links, then ideas in the order of their rank */
      const want = [], first = new Set(), idea = this.idea(), cur = this.currentNode();
      if (idea >= 0 && N[idea].lv > 1) { want.push(...(this.hover === idea ? [] : [idea]), ...this.linksOf(idea).filter(k => N[k].f !== N[idea].f).slice(0, 10)); } /* the card already names the page pointed at */
      if (this.sel >= 0) want.push(this.sel);
      if (cur >= 0) want.push(cur);
      for (const i of want) first.add(i);
      const core = alone || this.weak || this.kind ? [] : N.filter(n => n.p < 0 && n.i !== M.root).map(n => n.i);
      if (!alone) { want.push(M.root, ...core); for (const i of core) first.add(i); }
      let cap;
      if (alone) { const st = [this.view.slice]; for (let h = 0; h < st.length; h++) for (const k of N[st[h]].kids) st.push(k); want.push(...st); cap = 450; }
      else {
        const sliced = this.view.slice >= 0 || this.focus >= 0;
        const least = sliced || zoom > 3.2 ? 1 : zoom > 1.9 ? 3 : 4;
        cap = Math.round(clamp(W * H / 21000, 24, 84) * clamp(Math.pow(zoom, 1.3), 1, 6));
        if (this.view.kind === 'islands' && !this.weak && !sliced && this.cam.s < 1.5) { if (this.cam.s > .72) for (const i of M.order) if (on[i] && N[i].lv === 2) want.push(i); }
        else if (this.view.kind === 'wheel' && !this.weak && !sliced) { /* the divisions first, then their ideas, then the pages, each as it is come closer to */
          const mid = i => Math.hypot(X[i] - W / 2, Y[i] - H / 2);
          for (const [lv, from] of [[2, 1.7], [3, 3.4], [4, 6]]) if (zoom > from) want.push(...M.order.filter(i => on[i] && N[i].lv === lv).sort((a, b) => N[b].imp - N[a].imp || mid(a) - mid(b)));
          cap = zoom > 5 ? 90 : 60;
        }
        else if (this.view.kind !== 'wheel' || this.weak || zoom > 1.7 || sliced) for (const i of this.weak ? M.urgent : M.order) if (on[i] && (this.weak || N[i].imp >= least)) want.push(i);
      }
      /* the names that must show are placed first; the rest also keep off the dots and beads */
      let beads = () => {
      if (alone || zoom >= 3) { /* close in: names also keep off the dots */
        const seen = [];
        for (let i = 0; i < N.length && seen.length <= 1500; i++) if (on[i] && this.shown(i) && this.lit(i)) seen.push(i);
        if (seen.length <= 1500) for (const i of seen) { const r = this.size(i) * .7; take([X[i] - r, Y[i] - r, X[i] + r, Y[i] + r]); }
      } else if (idea < 0 || N[idea].lv <= 2) { /* from further out: off the beads */
        for (let i = 0; i < N.length; i++) if (on[i] && N[i].lv > 1 && (this.weak ? N[i].weak >= 2 && N[i].imp >= 5 : N[i].imp >= 5) && this.shown(i)) { const r = this.size(i) - 1; take([X[i] - r, Y[i] - r, X[i] + r, Y[i] + r]); }
      }
        beads = null;
      };
      let count = 0; const done = new Set();
      const spokes = null;
      if (spokes) cap = Math.round(cap * 1.5);
      for (const i of want) {
        if (count >= cap) break;
        if (done.has(i) || !on[i] || !this.shown(i) || (!this.lit(i) && !first.has(i))) continue; done.add(i);
        if (beads && !first.has(i)) beads();
        if (idea >= 0 && N[idea].lv > 2 && !alone && this.view.slice < 0 && !first.has(i) && N[i].lv > 1) continue;
        const n = N[i], lead = n.imp >= 5 || i === idea || !n.lv, px = alone && i === this.view.slice ? 16 : Math.round((lead || n.lv === 2 ? 15.5 : 14) * (alone ? 1 : clamp(H / 900, 1, 1.22)) * 2) / 2;
        const font = `${lead || n.lv === 2 ? 700 : 600} ${px}px ${FONT}`;
        if (spokes && i !== M.root && n.f >= 0) {
          if (spokes.place(i, font, px, first.has(i), name => { count++; const quiet = idea >= 0 && !first.has(i) && N[idea].lv > 1; out_.push(Object.assign(name, { i, key: 'p' + i, alpha: quiet ? .5 : 1, leader: null, chip: i === idea, color: i === idea ? this.T['text-strong'] : unwritten(n) ? this.T['name-dim'] : lead ? this.T['name-head'] : this.T.name, font })); }, out_.filter(q => !q.radial))) continue;
          continue;
        }
        const lines = this.view.kind === 'islands' && !alone && n.lv === 2 ? this.snug(n.id, font, Math.max(118, this.pos.islands.clump[i] * s * 2.3), 230) : this.wrap(i === M.root ? 'Home page' : SHORT.get(n.id) || n.id, font, 210);
        const w = this.widest(lines, font), h = lines.length * (px + 1.5) + 2, r = this.size(i) + (i === this.sel ? 8 : 3.5), x = X[i], y = Y[i];
        const out = alone && this.view.kind === 'wheel' ? this.view.dir > 0 : x >= this.sx(this.cur.cx[i]);
        const right = [x + r, y - h / 2], left = [x - r - w, y - h / 2];
        const above = [x - w / 2, y - r - h], below = [x - w / 2, y + r];
        const cl = this.view.kind === 'islands' && !alone && n.lv === 2 ? this.pos.islands.clump[i] * s : 0;
        const spots = cl ? [[x - w / 2, y + cl - 1], [x - w / 2 - 14, y + cl - 1], [x - w / 2 + 14, y + cl - 1], [x - w / 2, y - cl - h + 1]] : !n.lv ? [[x - w / 2, y + r + 1]] : alone && i === this.view.slice ? [above, below, out ? left : right, out ? right : left] : [out ? right : left, out ? left : right, above, below];
        if (!alone && this.view.kind === 'wheel' && n.f >= 0) { /* a name stays in its own field's slice when it can */
          const span = this.pos.wheel.spans[n.f], cx = this.sx(0), cy = this.sy(0), own = q => { let t = Math.atan2(q[0] + w / 2 - cx, cy - q[1] - h / 2) - this.view.rot; t -= Math.PI * 2 * Math.floor(t / (Math.PI * 2)); return t >= span[0] && t <= span[1] ? 0 : 1; };
          spots.sort((p, q) => own(p) - own(q));
        }
        if (zoom >= 10 || first.has(i)) for (const d of [-h, h, -2 * h, 2 * h]) spots.push([right[0], right[1] + d], [left[0], left[1] + d]);
        let inside = null; if (!alone && this.view.kind === 'wheel' && n.f >= 0 && !first.has(i)) { const sp = this.pos.wheel.spans[n.f], cx = this.sx(0), cy = this.sy(0), e = .012; inside = q => { const dx = q[0] - cx, dy = q[1] - cy; if (Math.hypot(dx, dy) < HUB * s) return true; let t = Math.atan2(dx, -dy) - this.view.rot; t -= TAU * Math.floor(t / TAU); return t < sp[0] - e || t > sp[1] + e; }; }
        for (const [bx, by] of spots) {
          const pd = n.lv ? 2 : 0, b = [bx - 3 - pd, by - (n.lv ? 2 : 1), bx + w + 3 + pd, by + h + (n.lv ? 2 : 1)];
          if (!inView(b) || !free(b)) continue;
          if (inside && [[bx, by], [bx + w, by], [bx, by + h], [bx + w, by + h]].some(q => inside(q))) continue; /* a name never stands in another field's slice */
          if (this.view.kind === 'islands' && !alone && n.f >= 0 && this.pos.islands.isles.some((o, f) => f !== n.f && Math.hypot(clamp(this.sx(o.x), b[0], b[2]) - this.sx(o.x), clamp(this.sy(o.y), b[1], b[3]) - this.sy(o.y)) < o.r * s)) continue;
          take(b); count++;
          const quiet = idea >= 0 && !first.has(i) && N[idea].lv > 1;
          out_.push({ i, key: 'p' + i, x: bx, y: by, w, h, align: 'left', alpha: quiet ? .5 : 1, leader: null, chip: i === idea, rows: lines.map((t, j) => ({ t, font, color: i === idea ? this.T['text-strong'] : unwritten(n) ? this.T['name-dim'] : lead ? this.T['name-head'] : this.T.name, at: (j + .5) / lines.length })) });
          break;
        }
      }
      return out_;
    }
    /* a name written along the radius from its dot: outward if it fits there, else inward. It is taken only
       when the whole of it lies inside its own field's slice, inside the rim, outside the seals and clear of
       the other names and big beads */
    spokes(X, Y, on) {
      const N = this.M.nodes, s = this.cam.s, ox = this.sx(0), oy = this.sy(0), rot = this.view.rot, two = Math.PI * 2;
      const polar = (x, y) => { let a = Math.atan2(x - ox, oy - y) - rot; a -= two * Math.floor(a / two); return [a, Math.hypot(x - ox, y - oy)]; };
      const taken = [], beads = [];
      for (let i = 0; i < N.length; i++) if (on[i] && N[i].lv > 1 && this.shown(i) && (this.weak ? N[i].weak >= 2 && N[i].imp >= 5 : N[i].imp >= 5)) { const [a, r] = polar(X[i], Y[i]); beads.push({ i, a, r, q: this.size(i) }); }
      const inner = WHEEL.field * s + this.radius(1) + 6, outer = (RIM - 8) * s;
      const place = (i, font, px, forced, done, level) => {
        const n = N[i], span = this.pos.wheel.spans[n.f], [a0_, r] = polar(X[i], Y[i]), gap = this.size(i) + 3, h = px + 2;
        for (const two_ of [false, true]) {
          if (two_ && !forced && n.imp < 5) return false;
          const lines = two_ ? this.wrap(n.id, font, this.widest([n.id], font) * .62) : [n.id];
          if (two_ && (lines.length < 2 || lines.some(t_ => t_.endsWith('…')))) return false;
          const w = this.widest(lines, font) + 2, tall = lines.length * h;
          for (const way of [1, -1]) {
            const r0 = way > 0 ? r + gap : r - gap - w, r1 = r0 + w;
            if (r0 < inner || r1 > outer) continue;
            const half = (tall / 2 + 1) / r0;
            /* a dot close to a border: its name moves a few pixels into its own slice */
            if (span[1] - span[0] < 2 * half) continue;
            const a = clamp(a0_, span[0] + half, span[1] - half); if (Math.abs(a - a0_) * r > (forced ? 18 : 9)) continue;
            if (taken.some(t => r0 < t.r1 + 4 && r1 > t.r0 - 4 && Math.abs(t.a - a) * Math.max(r0, t.r0) < (tall + t.tall) / 2)) continue;
            if (!forced && beads.some(b => b.i !== i && b.r + b.q > r0 && b.r - b.q < r1 && Math.abs(b.a - a) * b.r < tall / 2 - 3)) continue;
            const t = a + rot, sn = Math.sin(t), cs = Math.cos(t);
            const xs = [], ys = [];
            for (const rr of [r0, r1]) for (const v of [-tall / 2, tall / 2]) { xs.push(ox + rr * sn + v * cs); ys.push(oy - rr * cs + v * sn); }
            const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
            if (box[0] < 2 || box[2] > this.W - 2 || box[1] < 2 || box[3] > this.H - 2) continue;
            /* nor across a level name: a field's, or the home page's */
            let hit = false;
            for (let u = r0; u <= r1 + 3 && !hit; u += 4) for (const v of [-tall / 2 - 2, -tall / 4, 0, tall / 4, tall / 2 + 2]) { const px_ = ox + u * sn + v * cs, py_ = oy - u * cs + v * sn; if (level.some(q => px_ > q.x - 6 && px_ < q.x + q.w + 6 && py_ > q.y - 3 && py_ < q.y + q.h + 3)) { hit = true; break; } }
            if (hit) continue;
            const s_ = this.insets(); if (!this.side.hidden && box[2] > this.W - s_.r) continue;
            taken.push({ a, r0, r1, tall });
            done({ radial: true, x: ox + r * sn, y: oy - r * cs, w, h: tall, from: way > 0 ? gap : -gap - w, rows: lines.map((t_, j) => ({ t: t_, at: (j + .5) * h - tall / 2 })) });
            return true;
          }
        }
        return false;
      };
      return { place };
    }
    /* how a radial name lies now: the turn of its text, and the near and far end along that line */
    lie(l, x, y) {
      let t = Math.atan2(x - this.sx(0), this.sy(0) - y), turn = t - Math.PI / 2, a = l.from, b = l.from + l.w;
      if (Math.sin(t) < 0) { turn += Math.PI; [a, b] = [-b, -a]; } /* none reads upside down */
      return { turn, a, b };
    }
    inName(q, px, py) {
      if (px < q[0] || px > q[2] || py < q[1] || py > q[3]) return false;
      const k = q[5]; if (!k) return true;
      const c = Math.cos(k.turn), s = Math.sin(k.turn), dx = px - k.x, dy = py - k.y, u = dx * c + dy * s, v = dy * c - dx * s;
      return u >= k.a && u <= k.b && Math.abs(v) <= k.h / 2;
    }
    weakUnder(f) { let n = 0; for (const q of this.M.nodes) if (q.f === f && q.weak >= 2) n++; return n; }
    /* t on one line, or on two of about the same length; cut only when two are not enough */
    snug(t, font, w, most) { for (;; w += 14) { const L = this.wrap(t, font, w); if (w >= most || !L.some(q => q.endsWith('…'))) return L; } } /* as narrow as it goes without cutting a word */
    wrap(t, font, w) {
      if (this.textW(t, font) <= w) return [t];
      const words = t.split(' '); let best = null;
      for (let k = 1; k < words.length; k++) {
        const a = words.slice(0, k).join(' '), b = words.slice(k).join(' '), wa = this.textW(a, font), wb = this.textW(b, font), over = Math.max(wa, wb);
        if (!best || over < best.over) best = { a, b, over };
      }
      return best ? [this.clip(best.a, font, w), this.clip(best.b, font, w)] : [this.clip(t, font, w)];
    }
    /* how wide a page's name is in a spread branch */
    nameWidth() { return i => this.textW(this.M.nodes[i].id, `600 13px ${FONT}`); }
    widest(lines, font) { return Math.max(...lines.map(t => this.textW(t, font))); }
    /* t cut to fit w */
    clip(t, font, w) {
      if (this.textW(t, font) <= w) return t;
      let a = 1, b = t.length; while (a < b) { const m = (a + b + 1) >> 1; if (this.textW(t.slice(0, m) + '…', font) <= w) a = m; else b = m - 1; }
      return t.slice(0, a) + '…';
    }
    /* names in a spread branch. Close enough, every row has its own; further out, the branch, then
       family names, then whatever else finds room */
    blockNames(free, take, inView, X, Y) {
      const b = this.block, N = this.M.nodes, s = this.cam.s, k = s * b.unit, out = [], ins = this.insets(), edge = [ins.l, ins.t - 8, this.W - ins.r - 9, this.H];
      const put = (i, lines, font, color, x, y, h, left) => {
        const w = this.widest(lines, font), bx = left ? x - w : x, box = [bx - 2, y - h / 2, bx + w + 2, y + h / 2];
        /* rows may run a little past the top or bottom edge: a half-seen name is better than a bare dot */
        if (box[0] < edge[0] || box[2] > edge[2] || y < edge[1] || y > this.H || !free(box)) return false;
        take(box); out.push({ i, key: 'p' + i, x: bx, y: y - h / 2, w, h, align: left ? 'right' : 'left', alpha: 1, leader: null, rows: lines.map((t, j) => ({ t, font, color, at: (j + .5) / lines.length })) });
        return true;
      };
      const tint = i => i === this.sel ? this.T['text-strong'] : unwritten(N[i]) ? this.T['name-dim'] : N[i].kids.length ? this.T['name-head'] : this.T['name-row'];
      const top = b.top;
      if (this.shown(top) && X[top] > edge[0] - 8 && X[top] < edge[2] + 8) { /* the branch's own name, above its page, while its page is in view */
        const font = `700 15px ${FONT}`, t = this.wrap(N[top].id, font, Math.min(b.cards ? 300 : Math.max(190, b.spine * k - 4), edge[2] - edge[0] - 8)), w = this.widest(t, font), x = X[top], y = Y[top], r = this.dotSize(top), h = t.length * 18 + 2;
        const mid = clamp(x - w / 2, edge[0] + 3, Math.max(edge[0] + 3, edge[2] - w - 3)), above = y - r - 3 - h / 2, below = y + r + 3 + h / 2;
        /* above its page, or under it; a fanned branch first tries starting just short of the page */
        (!b.cards && put(top, t, font, this.T['text-strong'], b.dir > 0 ? x - 14 : x + 14, above, h, b.dir < 0)) || put(top, t, font, this.T['text-strong'], mid, above, h) || put(top, t, font, this.T['text-strong'], mid, below, h);
        take([x - r, y - r, x + r, y + r]);
      }
      const all = k >= READ, size = all ? clamp(Math.round(13 * k * 2) / 2, 12, 16) : 12;
      const rows = [];
      for (const [i, q] of b.cells) if (!q.root && !q.dot && this.shown(i) && X[i] > -240 && X[i] < this.W + 240 && Y[i] > -20 && Y[i] < this.H + 20) rows.push([i, q]);
      for (const q of b.bands) { /* "…, continued" above the rows that run over */
        if (!q.more || !this.shown(q.head)) continue;
        const near = b.cards || b.dir > 0 ? this.sx(q.x0) + 7 : this.sx(q.x1) - 7, font = `italic 400 ${size}px ${FONT}`;
        put(q.head, [this.clip(N[q.head].id + ', continued', font, Math.max(30, (q.x1 - q.x0) * s - 14))], font, this.T.muted, near, this.sy(q.y0) + 2 + ROW * k / 2, Math.max(12, Math.min(ROW * k, 15)), !b.cards && b.dir < 0);
      }
      if (!all) { for (let j = rows.length - 1; j >= 0; j--) if (!N[rows[j][0]].kids.length) rows.splice(j, 1); /* from a distance: the families */
        rows.sort((a, c) => N[a[0]].lv - N[c[0]].lv || N[c[0]].below - N[a[0]].below); for (const [i] of rows) if (N[i].kids.length) { const r = this.dotSize(i); take([X[i] - r, Y[i] - r, X[i] + r, Y[i] + r]); } }
      /* every row first takes its own side; only what is left over (at the very edge) tries the other one */
      let n = 0; const late = [], row = (i, q, side) => {
        const bold = q.head || N[i].lv <= 2, font = `${bold || i === this.sel ? 600 : 400} ${size}px ${FONT}`, gap = this.dotSize(i) + 4;
        /* a name that would run off the view is cut to what is left */
        const left = side > 0 ? edge[2] - X[i] - gap - 3 : X[i] - gap - edge[0] - 3;
        if (all && left < 20) return false;
        const room = all ? Math.max(14, Math.min(q.room * k + 6, left)) : Math.max(60, Math.min(b.colW - 30, (b.colW + GAP) * k - 14, left));
        const tall = all ? q.n * ROW * k : Math.max(size + 3, q.n * ROW * k + 2);
        const lines = tall >= 2 * size - 2 ? this.wrap(N[i].id, font, room) : [this.clip(N[i].id, font, room)];
        return put(i, lines, font, tint(i), X[i] + side * gap, Y[i], lines.length > 1 ? Math.min(tall, lines.length * (size + 1)) : Math.min(tall - .5, size + 3), side < 0);
      };
      for (const [i, q] of rows) {
        if (!all && n > 500) break;
        if (row(i, q, q.side)) n++; else if (all) late.push([i, q]);
      }
      for (const [i, q] of late) row(i, q, -q.side);
      return out;
    }
    drawName(c, l, x, y, alpha) {
      c.globalAlpha = l.alpha * alpha;
      if (l.radial) {
        const k = this.lie(l, x, y);
        c.save(); c.translate(x, y); c.rotate(k.turn); c.font = l.font; c.textAlign = 'left';
        if (l.chip) { c.fillStyle = this.T.tip; c.strokeStyle = this.T.border; c.lineWidth = 1; c.beginPath(); if (c.roundRect) c.roundRect(k.a - 4, -l.h / 2 - 2, l.w + 8, l.h + 4, 5); else c.rect(k.a - 4, -l.h / 2 - 2, l.w + 8, l.h + 4); c.fill(); c.stroke(); }
        for (const row of l.rows) this.halo(c, row.t, k.a, row.at, l.color, true);
        c.restore(); c.globalAlpha = 1; return;
      }
      const d = l.leader;
      if (d) { c.strokeStyle = d.color; c.lineWidth = d.width; c.beginPath(); c.moveTo(d.ax, d.ay); c.lineTo(d.side > 0 ? x - 4 : x + l.w + 4, y + l.h / 2); c.stroke(); }
      const n_ = this.M.nodes[l.i], over = this.view.kind === 'wheel' && !this.view.alone && (l.field ? !d && this.cam.s > this.minS * 1.15 : n_.lv > 1);
      if (l.chip || over) { const a = c.globalAlpha; c.globalAlpha = a * (l.chip ? 1 : .9); c.fillStyle = this.T.tip; c.beginPath(); if (c.roundRect) c.roundRect(x - 5, y - 1, l.w + 10, l.h + 2, 4); else c.rect(x - 5, y - 1, l.w + 10, l.h + 2); c.fill(); c.globalAlpha = a; c.strokeStyle = this.accent(n_.f, 60, l.chip ? 1 : .45); c.lineWidth = 1; c.stroke(); }
      c.textAlign = l.align;
      const tx = l.align === 'right' ? x + l.w : l.align === 'left' ? x : x + l.w / 2;
      for (const row of l.rows) { c.font = row.font; this.halo(c, row.t, tx, y + l.h * row.at, row.color); }
      c.textAlign = 'left'; c.globalAlpha = 1;
    }
    keep(l, x, y) {
      if (l.radial) {
        const k = this.lie(l, x, y), c = Math.cos(k.turn), s = Math.sin(k.turn), xs = [], ys = [];
        for (const u of [k.a, k.b]) for (const v of [-l.h / 2, l.h / 2]) { xs.push(x + u * c - v * s); ys.push(y + u * s + v * c); }
        const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
        this.placed.push(box); this.nameBoxes.push([...box, l.i, { turn: k.turn, a: k.a, b: k.b, h: l.h, x, y }]); return;
      }
      const b = [x - (l.field ? 3 : 2), y, x + l.w + (l.field ? 3 : 2), y + l.h]; this.placed.push(b); this.nameBoxes.push([...b, l.i]); }
    drawNames(c, list) {
      this.labels = list; this.nameBoxes = []; this.placed = []; c.textBaseline = 'middle';
      for (const l of list) { this.drawName(c, l, l.x, l.y, 1); this.keep(l, l.x, l.y); }
    }
    /* what each name hangs from while the wheel turns: its dot, or for a field its spot on the rim */
    anchors(list) {
      return list.map(l => {
        if (l.field && this.view.kind === 'wheel') { const [a0, a1] = this.pos.wheel.spans[this.M.nodes[l.i].f], a = (a0 + a1) / 2 + this.view.rot; return [this.sx((RIM + 4) * Math.sin(a)), this.sy(-(RIM + 4) * Math.cos(a))]; }
        return [this.sx(this.cur.x[l.i]), this.sy(this.cur.y[l.i])];
      });
    }
    anchorsDot(list) { return list.map(l => [this.sx(this.cur.x[l.i]), this.sy(this.cur.y[l.i])]); }
    /* names shown before and after a motion, matched up: they are chosen once, so none blinks on the way */
    pairLabels(a, aAt, b, bAt) {
      const map = new Map();
      a.forEach((l, k) => map.set(l.key, { a: l, ax: l.x - aAt[k][0], ay: l.y - aAt[k][1] }));
      b.forEach((l, k) => { const q = map.get(l.key) || {}; q.b = l; q.bx = l.x - bAt[k][0]; q.by = l.y - bAt[k][1]; map.set(l.key, q); });
      return [...map.values()];
    }
    movingNames(c, pairs, e) {
      this.nameBoxes = []; this.placed = []; c.textBaseline = 'middle';
      const drawn = [], list = pairs.map(q => q.b && e > .5 || !q.a ? q.b : q.a), at = this.glide ? this.anchorsDot(list) : this.anchors(list);
      pairs.forEach((q, k) => {
        const l = list[k], both = q.a && q.b;
        const x = at[k][0] + (both ? q.ax + (q.bx - q.ax) * e : q.a ? q.ax : q.bx), y = at[k][1] + (both ? q.ay + (q.by - q.ay) * e : q.a ? q.ay : q.by);
        const alpha = both ? 1 : q.a ? Math.max(0, 1 - e * 2) : clamp(e * 2 - 1, 0, 1);
        if (alpha < .02 || x > this.W || y > this.H || x + l.w < 0 || y + l.h < 0) return;
        if (l.radial && (this.view.alone || this.view.kind !== 'wheel' || (this.glide && this.glide.e > .02))) return;
        const copy = Object.assign({}, l, { leader: null });
        this.drawName(c, copy, x, y, alpha); this.keep(l, x, y); drawn.push(Object.assign({}, copy, { x, y, alpha: l.alpha }));
      });
      this.labels = drawn; /* an interrupting click takes over from these */
    }

    paintTop() {
      const c = this.tctx, M = this.M, N = M.nodes;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.clearRect(0, 0, this.W, this.H);
      if (this.glide) return;
      const X = i => this.sx(this.cur.x[i]), Y = i => this.sy(this.cur.y[i]);
      const ring = (i, color, extra, w) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(X(i), Y(i), this.dotSize(i) + extra, 0, TAU); c.stroke(); };
      const glowPath = i => {
        for (const [w, al] of [[2.4, 1]]) {
          c.globalAlpha = al; c.lineWidth = w; c.strokeStyle = this.accent(N[i].f, w < 3 ? 82 : 62); c.beginPath();
          for (let k = i; N[k].p >= 0 && N[k].p !== M.root && this.shown(N[k].p); k = N[k].p) this.curve(c, N[k].p, k); /* the way in ends at the field: nothing is tied to the home page */
          c.stroke();
        }
        c.globalAlpha = 1;
        for (let k = i; k >= 0 && k !== M.root && this.shown(k); k = N[k].p) ring(k, this.accent(N[i].f, 82), 2, 1.4);
      };
      const connections = i => {
        const n = N[i]; if (!n.lv) return;
        c.globalAlpha = .7; c.lineWidth = 1.2; c.strokeStyle = this.accent(n.f, 74); c.beginPath();
        for (const k of n.kids) if (this.shown(k)) this.curve(c, i, k);
        c.stroke(); c.globalAlpha = 1;
        for (const k of this.linksOf(i)) if (this.shown(k)) ring(k, this.accent(N[k].f, 80), 2.5, 1.3);
      };
      const hs = this.hoverSlice;
      const blk = this.fly ? null : this.block, at = this.hover >= 0 ? this.hover : hs;
      if (blk && at >= 0 && blk.cells.has(at) && at !== blk.top) { /* lift the whole family, and the row */
        const q = blk.cells.get(at), head = N[at].kids.length && blk.bands.some(b => b.head === at) ? at : q.family, f = N[at].f;
        for (const b of blk.bands) if (b.head === head && (head >= 0 || (q.x >= b.x0 && q.x <= b.x1 && q.y >= b.y0 && q.y <= b.y1))) {
          c.fillStyle = this.accent(f, 66, .1); c.strokeStyle = this.accent(f, 72); c.lineWidth = 1.6;
          c.beginPath(); c.rect(this.sx(b.x0), this.sy(b.y0), (b.x1 - b.x0) * this.cam.s, (b.y1 - b.y0) * this.cam.s); c.fill(); c.stroke();
        }
      } else if (!blk && this.hover < 0 && hs >= 0 && hs !== this.view.slice && this.view.kind === 'wheel' && !this.view.alone && !this.fly) this.drawWedge(c, hs, .06, .5);
      const inBlock = i => blk && blk.cells.has(i);
      if (this.sel >= 0 && this.shown(this.sel)) { if (!this.view.alone && !inBlock(this.sel)) { connections(this.sel); glowPath(this.sel); } ring(this.sel, this.T['text-strong'], inBlock(this.sel) ? 3 : 6, 2); }
      const h = this.hover;
      if (h >= 0) {
        if (inBlock(h)) { ring(h, this.T['text-strong'], 3, 1.6); for (const k of N[h].near) if (inBlock(k) && this.shown(k)) ring(k, this.T.near, 2.5, 1.3); }
        else if (h !== this.sel) { connections(h); glowPath(h); }
        const n = N[h];
        const F1 = `600 15px ${FONT}`, F2 = `italic 400 12.5px ${FONT}`, F3 = `400 13.5px ${FONT}`, up = n.p >= 0 && N[n.p].lv > 1 ? N[n.p].id : '';
        const u = [n.f >= 0 && n.lv > 1 ? N[this.M.fields[n.f]].id : LEVEL_NAMES[n.lv], up, unwritten(n) ? 'not written yet' : ''].filter(Boolean).join(' › '), v = [n.below ? num(n.below) + ' pages inside' : '', n.far.length ? n.far.length + ' ties to other fields' : ''].filter(Boolean).join(' · ');
        const rows = [], say = []; for (const word of String(n.about || '').split(/\s+/)) { const k = say.length - 1; if (k >= 0 && this.textW(say[k] + ' ' + word, F3) < 300) say[k] += ' ' + word; else if (say.length < 3) say.push(word); else { say[2] = say[2].replace(/[\s,;:]*$/, '') + '…'; break; } }
        for (const t of this.wrap(n.id, F1, 300)) rows.push([t, F1, this.T['text-strong'], 19]); rows.push([this.clip(u, F2, 300), F2, this.accent(n.f, 74), 18]); for (const t of say) if (t) rows.push([t, F3, this.T.text, 18]); if (v) rows.push([v, F2, this.T.muted, 19]);
        const w = Math.max(...rows.map(r => this.textW(r[0], r[1]))) + 24, tall = rows.reduce((t, r) => t + r[3], 0) + 14, gap_ = this.dotSize(h) + 14;
        /* it stands on the outer side of its dot, clear of the lines, which run inward */
        const out = this.view.kind === 'wheel' && !this.view.alone ? X(h) >= this.sx(0) : X(h) < this.W / 2;
        let x = out ? X(h) + gap_ : X(h) - gap_ - w, y = clamp(Y(h) - tall / 2, 6, this.H - tall - 6); if (x + w > this.W - 6) x = X(h) - gap_ - w; if (x < 6) x = Math.min(X(h) + gap_, this.W - w - 6);
        if (n.lv === 1 && this.view.kind === 'islands' && !this.view.alone) { const q = this.pos.islands.isles[n.f], z = this.cam.s; x = clamp(X(h) - w / 2, 6, this.W - w - 6); y = this.sy(q.y + q.down) + 66; if (y + tall > this.H - 6) y = this.sy(q.y - q.up) - tall - 8; y = clamp(y, 6, this.H - tall - 6); } /* an island's card stands under it, or over it */
        c.fillStyle = this.T.tip; c.strokeStyle = this.accent(n.f); c.lineWidth = 1.2; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, tall, 6); else c.rect(x, y, w, tall); c.fill(); c.stroke();
        c.textBaseline = 'middle'; c.textAlign = 'left'; let at__ = y + 7; for (const [t, font, color, lh] of rows) { c.font = font; c.fillStyle = color; c.fillText(t, x + 12, at__ + lh / 2); at__ += lh; }
      }
    }
  }

  return { LEVELS, READ, KINDS, listRows, buildModel, layoutWheel, layoutIslands, makeGrid, nearest, MapApp };
})();

/* ================================================================ the cards */
const Cards = (function () {
  const LEVELS = ['front', 'field', 'category', 'core', 'subpage'];
  const LEVEL_NAMES = ['Home page', 'Field', 'Category', 'Core page', 'Subpage'];
  const KINDS = ['idea', 'argument', 'system', 'test', 'event', 'text', 'body', 'person', 'place'];
  const WEAK_WORDS = ['sound', 'slightly weak', 'weak in places', 'weak', 'very weak', 'barely there'];
  const plain = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  const num = n => n.toLocaleString('en-GB');
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const workTitle = w => String(w.title || w.id).replace(/ \(book\)$/, '');

  /* rank: {"Page title": {imp: 1-5, weak: 0-5}} or nothing */
  function buildModel(data, rank) {
    const lvOf = r => { const k = LEVELS.indexOf(r.level); return k < 0 ? 4 : k; };
    const nodes = data.records.map(r => Object.assign({}, r, { lv: lvOf(r), number: String(r.number || ''), about: r.about || '', kind: r.kind || '' }));
    nodes.sort((a, b) => a.lv - b.lv || cmp(a.number, b.number) || cmp(a.id, b.id));
    const byId = new Map();
    nodes.forEach((n, i) => { n.i = i; n.p = -1; n.kids = []; n.near = []; n.works = []; n.f = -1; n.below = 0; byId.set(n.id, i); });
    const fields = nodes.filter(n => n.lv === 1).map(n => n.i);
    for (const n of nodes) {
      if (n.lv < 2) continue;
      let p = byId.get(n.parent);
      if (p === undefined || p === n.i) p = byId.get(n.field);
      if (p !== undefined && p !== n.i) n.p = p;
    }
    for (const n of nodes) { const seen = new Set(); for (let k = n.i; k >= 0; k = nodes[k].p) { if (seen.has(k)) { nodes[k].p = -1; break; } seen.add(k); } }
    for (const n of nodes) if (n.p >= 0) nodes[n.p].kids.push(n.i);
    for (const n of nodes) n.kids.sort((a, b) => cmp(nodes[a].number, nodes[b].number) || cmp(nodes[a].id, nodes[b].id));
    const under = fields.map(() => []);
    fields.forEach((fi, f) => { const st = [fi]; while (st.length) { const k = st.pop(); nodes[k].f = f; under[f].push(k); for (const c of nodes[k].kids) st.push(c); } });
    for (const list of under) for (let h = list.length - 1; h >= 0; h--) { const n = nodes[list[h]]; if (n.p >= 0) nodes[n.p].below += n.below + 1; }

    /* importance and weakness: from the review when there is one, else from what the pages say of themselves */
    let ranked = 0;
    for (const n of nodes) {
      const q = rank && rank[n.id];
      if (q && Number.isFinite(+q.imp)) { n.imp = clamp(Math.round(+q.imp), 1, 5); n.weak = clamp(Math.round(+q.weak || 0), 0, 5); ranked++; continue; }
      n.imp = n.lv <= 1 ? 5 : n.lv === 2 ? 4 : n.lv === 3 ? (n.below >= 8 ? 3 : 2) : 1;
      const full = n.target ? (n.words || 0) / n.target : 1;
      n.weak = n.state === 'outline' ? 5 : full < .35 ? 3 : full < .6 ? 2 : 0;
    }

    /* links between pages, and the books, outside works and words that belong to a page */
    const seen = new Set();
    for (const [a, b] of data.pairs || []) {
      const i = byId.get(a), j = byId.get(b);
      if (i === undefined || j === undefined || i === j || !nodes[i].lv || !nodes[j].lv || nodes[i].p === j || nodes[j].p === i) continue;
      const key = Math.min(i, j) * 100000 + Math.max(i, j); if (seen.has(key)) continue; seen.add(key);
      nodes[i].near.push(j); nodes[j].near.push(i);
    }
    const works = (data.works || []).map(w => Object.assign({}, w, { title: workTitle(w) }));
    const workBy = new Map(works.map((w, k) => [w.id, k])), titleBy = new Map(works.filter(w => w.type !== 'word').map((w, k) => [plain(w.title), workBy.get(w.id)]));
    const attach = (i, k) => { if (!nodes[i].works.includes(k)) nodes[i].works.push(k); };
    for (const [page, work] of data.uses || []) { const i = byId.get(page), k = workBy.get(work); if (i !== undefined && k !== undefined) attach(i, k); }
    for (const n of nodes) for (const t of n.built || []) {
      const k = titleBy.get(plain(String(t).replace(/ - Chapter \d+.*$/, '')));
      if (k !== undefined) attach(n.i, k);
    }
    for (const n of nodes) n.near.sort((a, b) => nodes[b].imp - nodes[a].imp || cmp(nodes[a].id, nodes[b].id));
    return { nodes, byId, fields, under, works, ranked };
  }

  const weight = (M, i, j) => M.nodes[j].imp - M.nodes[i].imp || M.nodes[j].below - M.nodes[i].below || cmp(M.nodes[i].number, M.nodes[j].number);
  const byImportance = (M, ids) => ids.slice().sort((i, j) => weight(M, i, j));
  const urgency = n => n.weak >= 2 ? n.imp * n.weak : 0;
  const byUrgency = (M, ids) => ids.filter(i => urgency(M.nodes[i])).sort((i, j) => urgency(M.nodes[j]) - urgency(M.nodes[i]) || weight(M, i, j));

  /* what a field shows on the whole map */
  function headline(M, f, count, weakMode, kind) {
    const ids = M.under[f].filter(i => M.nodes[i].lv > 1 && (!kind || M.nodes[i].kind === kind));
    return (weakMode ? byUrgency(M, ids) : byImportance(M, ids)).slice(0, count);
  }
  function weakCount(M, ids) {
    let weak = 0, important = 0;
    for (const i of ids) { const n = M.nodes[i]; if (n.weak >= 2) { weak++; if (n.imp >= 4) important++; } }
    return { weak, important };
  }
  const chain = (M, i) => { const out = []; for (let k = i; k >= 0; k = M.nodes[k].p) out.unshift(k); return out; };

  function search(M, query, most) {
    const q = plain(query).trim(), out = []; if (!q) return out;
    const words = q.split(/\s+/);
    for (const n of M.nodes) {
      if (!n.lv) continue;
      const t = n.pl || (n.pl = plain(n.id)), all = n.pa || (n.pa = plain([n.id].concat(n.aliases || []).join(' | ')));
      if (!words.every(w => all.includes(w))) continue;
      const how = t === q ? 0 : t.startsWith(q) ? 1 : t.includes(q) ? 2 : words.every(w => t.includes(w)) ? 3 : 4;
      out.push([how, -n.imp, n.lv, t.length, n.i]);
    }
    return out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]).slice(0, most || 12).map(r => r[4]);
  }

  /* the tree as rows, for the list */
  function listRows(M, open) {
    const out = [], walk = (ids, depth) => { for (const i of ids) { const n = M.nodes[i]; out.push({ i, depth, kids: n.kids.length, open: open.has(i) }); if (open.has(i)) walk(n.kids, depth + 1); } };
    walk(M.fields, 0);
    return out;
  }

  /* ------------------------------------------------------------------ app */
  class MapApp {
    constructor(root, host) {
      this.host = host; this.root = root; this.doc = root.ownerDocument; this.win = this.doc.defaultView;
      this.at = { scale: 'whole', i: -1 }; this.history = []; this.mode = 'map'; this.weak = false; this.kind = '';
      this.current = null; this.open_ = new Set(); this.more = new Set(); this.last = { t: 0, i: -1, x: 0, y: 0 };
      this.build();
      if (this.win.ResizeObserver) { this.ro = new this.win.ResizeObserver(() => { if (this.M && this.mode === 'map' && this.at.scale === 'whole' && this.stage.clientHeight && this.rowsFit() !== this.drawnRows) this.draw(); }); this.ro.observe(this.stage); }
    }
    rowsFit() { return clamp(Math.floor(((this.stage.clientHeight || 800) / 3 - 112) / 27), 3, 8); }
    el(tag, cls, text, parent) { const e = this.doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== '') e.textContent = text; if (parent) parent.appendChild(e); return e; }
    /* anything that can be pressed: not a <button>, so no theme restyles it */
    hit(e, fn, label) {
      e.setAttribute('role', 'button'); e.tabIndex = 0; if (label) e.setAttribute('aria-label', label);
      e.addEventListener('click', ev => { ev.stopPropagation(); if (e.getAttribute('aria-disabled') !== 'true') fn(ev); });
      e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); fn(ev); } });
      return e;
    }
    btn(parent, text, fn, cls) { return this.hit(this.el('span', 'km-btn' + (cls ? ' ' + cls : ''), text, parent), fn); }
    pic(name, cls, parent) { const url = this.host.asset && this.host.asset(name); if (!url) return null; const i = this.el('img', cls, '', parent); i.alt = ''; i.src = url; return i; }
    seal(i, cls, parent) { const file = this.art && this.art[this.M.nodes[i].id]; return file ? this.pic('art/' + file.split('/').pop(), cls, parent) : null; }

    build() {
      const r = this.root; r.textContent = ''; r.classList.add('km'); r.tabIndex = 0;
      for (const [v, f] of [['--km-wood', 'art/wood.jpg'], ['--km-leather', 'art/leather.jpg']]) { const u = this.host.asset && this.host.asset(f); if (u) r.style.setProperty(v, `url("${u}")`); }
      const bar = this.el('div', 'km-bar', '', r);
      this.bBack = this.btn(bar, '‹ Back', () => this.back());
      this.bHome = this.btn(bar, 'All fields', () => this.go('whole'));
      const seg = this.el('span', 'km-seg', '', bar);
      this.bMap = this.btn(seg, 'Map', () => this.setMode('map'));
      this.bList = this.btn(seg, 'List', () => this.setMode('list'));
      this.bWeak = this.btn(bar, 'Weak places', () => this.setWeak(!this.weak), 'km-weakbtn');
      this.kinds = this.el('select', 'km-kind', '', bar); this.kinds.setAttribute('aria-label', 'Show one kind of page');
      for (const k of [''].concat(KINDS)) { const o = this.el('option', '', k ? k[0].toUpperCase() + k.slice(1) + 's only' : 'Every kind', this.kinds); o.value = k; if (k === 'body') o.textContent = 'Bodies only'; }
      this.kinds.addEventListener('change', () => this.setKind(this.kinds.value));
      this.bHere = this.btn(bar, '', () => this.showCurrent(), 'km-herebtn'); this.bHere.hidden = true;
      const find = this.el('span', 'km-find', '', bar);
      this.q = this.el('input', '', '', find); this.q.type = 'search'; this.q.placeholder = 'Find a page  ( / )'; this.q.setAttribute('aria-label', 'Find a page');
      this.results = this.el('div', 'km-results', '', find); this.results.hidden = true;
      this.trail = this.el('nav', 'km-trail', '', r); this.trail.setAttribute('aria-label', 'Where you are');
      this.stage = this.el('div', 'km-stage', '', r);
      this.key = this.el('div', 'km-key', '', r);
      /* the first click has already moved the map, so a double click is known by the spot on screen */
      this.stage.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || Date.now() - this.last.t >= 400 || Math.hypot(e.clientX - this.last.x, e.clientY - this.last.y) >= 8) return;
        e.stopPropagation(); this.last.t = 0; this.openPage(this.last.i);
      }, true);
      this.q.addEventListener('input', () => this.showResults());
      this.q.addEventListener('blur', () => { this.win.setTimeout(() => { this.results.hidden = true; }, 150); });
      this.q.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); this.take(this.pickAt || 0); }
        else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && this.found && this.found.length) {
          e.preventDefault(); this.pickAt = (this.pickAt + (e.key === 'ArrowDown' ? 1 : this.found.length - 1)) % this.found.length;
          [...this.results.children].forEach((li, k) => li.setAttribute('aria-selected', String(k === this.pickAt)));
        }
      });
      r.addEventListener('keydown', e => {
        if (e.key === '/' && this.doc.activeElement !== this.q) { e.preventDefault(); e.stopPropagation(); this.q.focus(); this.q.select(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!this.results.hidden || this.q.value) { this.q.value = ''; this.results.hidden = true; this.q.blur(); r.focus({ preventScroll: true }); } else this.back(); }
        else if (e.key === 'Backspace' && this.doc.activeElement !== this.q) { e.preventDefault(); this.back(); }
      });
    }

    setData(data, rank, art) {
      const old = this.M, idOf = s => s.i >= 0 && old ? old.nodes[s.i].id : null;
      const place = old ? [this.at, ...this.history].map(s => ({ scale: s.scale, id: idOf(s) })) : null;
      const openIds = old ? [...this.open_].map(i => old.nodes[i].id) : [];
      this.M = buildModel(data, rank); this.art = art || {};
      const back = s => { if (s.scale === 'whole') return { scale: 'whole', i: -1 }; const i = this.M.byId.get(s.id); return i === undefined ? { scale: 'whole', i: -1 } : { scale: s.scale, i }; };
      if (place) { const all = place.map(back); this.at = all[0]; this.history = all.slice(1); }
      this.open_ = new Set(openIds.map(id => this.M.byId.get(id)).filter(i => i !== undefined));
      const top = this.stage.scrollTop; this.draw(); this.stage.scrollTop = top; /* a reload keeps the place */
    }

    /* ---- moving about ---- */
    scaleOf(i) { return i < 0 ? 'whole' : this.M.nodes[i].lv === 1 ? 'field' : 'page'; }
    go(scale, i, from) {
      i = scale === 'whole' ? -1 : i;
      if (this.mode !== 'map') this.mode = 'map';
      else if (scale === this.at.scale && i === this.at.i) return this.draw();
      this.history.push(this.at); if (this.history.length > 80) this.history.shift();
      this.at = { scale, i }; this.results.hidden = true;
      this.draw(); this.stage.scrollTop = 0; this.arrive(from);
    }
    back() {
      if (this.history.length) this.at = this.history.pop();
      else if (this.at.scale === 'page') this.at = { scale: 'field', i: this.M.fields[this.M.nodes[this.at.i].f] };
      else if (this.at.scale === 'field') this.at = { scale: 'whole', i: -1 };
      else return;
      this.draw(); this.stage.scrollTop = 0; this.arrive();
    }
    /* the new view opens out of the thing that was pressed */
    arrive(from) {
      const v = this.stage.firstChild; if (!v || !v.animate || (this.win.matchMedia && this.win.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
      v.style.transformOrigin = from ? `${from.x}px ${from.y}px` : '50% 30%';
      v.animate([{ opacity: .15, transform: `scale(${from ? .9 : .97})` }, { opacity: 1, transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
    choose(i, ev) {
      if (i < 0) return;
      const x = ev && ev.clientX || 0, y = ev && ev.clientY || 0, t = Date.now();
      if (ev && ev.type === 'click' && (ev.ctrlKey || ev.metaKey)) return this.openPage(i, true);
      this.last = { t, i, x, y };
      const b = this.stage.getBoundingClientRect();
      this.go(this.scaleOf(i), i, x ? { x: x - b.left, y: y - b.top + this.stage.scrollTop } : null);
    }
    openPage(i, tab) { this.host.open(this.M.nodes[i], tab); }
    openWork(k) { this.host.open(this.M.works[k]); }
    setMode(m) {
      if (m === this.mode) return;
      this.mode = m;
      if (m === 'list' && this.at.i >= 0) for (const k of chain(this.M, this.at.i)) this.open_.add(k);
      this.draw();
      if (m === 'list' && this.at.i >= 0) { const e = this.stage.querySelector('.km-row.km-chosen'); if (e) e.scrollIntoView({ block: 'center' }); }
    }
    setWeak(v) { this.weak = v; this.draw(); }
    setKind(k) { this.kind = k; this.kinds.value = k; this.draw(); }
    /* the page now open in the editor */
    setCurrent(id) {
      this.current = id;
      if (!this.M) return;
      const i = this.M.byId.get(id);
      if (i !== undefined && this.M.nodes[i].f >= 0 && this.root.clientWidth && this.root.clientWidth < 700 && this.mode === 'map') return this.go(this.scaleOf(i), i);
      const top = this.stage.scrollTop; this.draw(); this.stage.scrollTop = top;
    }
    currentNode() { const i = this.current === null ? undefined : this.M.byId.get(this.current); return i !== undefined && this.M.nodes[i].f >= 0 ? i : -1; }
    showCurrent() { const i = this.currentNode(); if (i >= 0) { this.mode = 'map'; this.go(this.scaleOf(i), i); } }

    /* ---- the parts every view is made of ---- */
    mark(e, i) {
      const n = this.M.nodes[i], h = this.here;
      e.dataset.i = i;
      if (this.kind && n.kind !== this.kind) e.classList.add('km-dim');
      if (h.has(i)) e.classList.add(h.get(i) ? 'km-here' : 'km-holds');
    }
    bead(i, parent) {
      const n = this.M.nodes[i], b = this.el('i', 'km-bead km-imp' + n.imp + (this.weak ? ' km-weak' + n.weak : ''), '', parent);
      if (n.state === 'outline') b.classList.add('km-blank');
      return b;
    }
    tip(n) { return n.id + (n.about ? '\n' + n.about : '') + (this.weak && n.weak >= 2 ? '\nContent: ' + WEAK_WORDS[n.weak] : '') + '\nClick to see its place, double-click to open it'; }
    /* a bead with its name: the unit of the map */
    idea(i, parent, extra) {
      const n = this.M.nodes[i], e = this.el('div', 'km-idea km-i' + n.imp, '', parent);
      this.bead(i, e); this.el('span', 'km-name', n.id, e);
      if (extra) this.el('span', 'km-note', extra, e);
      e.title = this.tip(n); this.mark(e, i);
      return this.hit(e, ev => this.choose(i, ev));
    }
    /* a list that shows the first few and can be opened out */
    some(ids, most, key, parent, make) {
      const all = this.more.has(key), show = all || ids.length <= most + 2 ? ids : ids.slice(0, most);
      for (const i of show) make(i, parent);
      if (show.length < ids.length || (all && ids.length > most + 2)) this.btn(parent, all ? 'Show fewer' : `${num(ids.length - show.length)} more`, () => { if (all) this.more.delete(key); else this.more.add(key); const top = this.stage.scrollTop; this.draw(); this.stage.scrollTop = top; }, 'km-more');
    }

    draw() {
      if (!this.M) return;
      const M = this.M, S = this.stage, cur = this.currentNode();
      this.here = new Map(); if (cur >= 0) for (const k of chain(M, cur)) this.here.set(k, k === cur);
      S.textContent = '';
      this.root.classList.toggle('km-weakmode', this.weak);
      this.bMap.setAttribute('aria-pressed', String(this.mode === 'map')); this.bList.setAttribute('aria-pressed', String(this.mode === 'list'));
      this.bWeak.setAttribute('aria-pressed', String(this.weak));
      this.bBack.setAttribute('aria-disabled', String(!this.history.length && this.at.scale === 'whole'));
      this.bHere.hidden = cur < 0; if (cur >= 0) { this.bHere.textContent = 'Open now: ' + M.nodes[cur].id; this.bHere.title = 'Show where the open page sits'; }
      this.drawTrail(); this.drawKey();
      const v = this.el('div', 'km-view km-at-' + (this.mode === 'list' ? 'list' : this.at.scale), '', S);
      if (this.mode === 'list') this.drawList(v);
      else if (this.at.scale === 'whole') this.drawWhole(v);
      else if (this.at.scale === 'field') this.drawField(v, this.at.i);
      else this.drawPage(v, this.at.i);
    }
    drawTrail() {
      const T = this.trail, M = this.M; T.textContent = '';
      const path = this.at.i >= 0 && this.mode === 'map' ? chain(M, this.at.i) : [];
      const all = this.btn(T, 'All fields', () => this.go('whole'), 'km-step'); if (!path.length) all.setAttribute('aria-current', 'page');
      path.forEach((k, at) => {
        this.el('span', 'km-sep', '›', T);
        const b = this.btn(T, M.nodes[k].id, ev => this.choose(k, ev), 'km-step'); if (at === path.length - 1) b.setAttribute('aria-current', 'page');
      });
    }
    drawKey() {
      const K = this.key, M = this.M; K.textContent = '';
      const item = (cls, text) => { const s = this.el('span', 'km-keyitem', '', K); this.el('i', 'km-bead ' + cls, '', s); this.el('span', '', text, s); };
      if (this.weak) {
        this.el('span', 'km-keyhead', M.ranked ? 'Content, as reviewed' : 'No review yet: unwritten and short pages only', K);
        item('km-imp3 km-weak0', 'sound'); item('km-imp3 km-weak2', 'weak in places'); item('km-imp3 km-weak3', 'weak'); item('km-imp3 km-weak5', 'barely there');
      } else {
        this.el('span', 'km-keyhead', M.ranked ? 'A larger bead is a more important idea' : 'A larger bead holds more (no ranking yet)', K);
        item('km-imp5', 'first rank'); item('km-imp3', 'middle'); item('km-imp1', 'detail');
      }
      item('km-imp3 km-blank', 'not written yet');
      this.el('span', 'km-count', `${num(M.nodes.filter(n => n.f >= 0).length)} pages in ${M.fields.length} fields`, K);
    }

    /* ---- whole ---- */
    drawWhole(v) {
      const M = this.M, count = this.drawnRows = this.rowsFit();
      const grid = this.el('div', 'km-fields', '', v);
      M.fields.forEach((fi, f) => {
        const n = M.nodes[fi], card = this.el('section', 'km-field km-dye' + (f % 5), '', grid);
        this.mark(card, fi); card.classList.remove('km-dim');
        const head = this.el('div', 'km-fieldhead', '', card);
        this.seal(fi, 'km-seal', head);
        const t = this.el('div', '', '', head);
        this.el('div', 'km-h2', n.id, t);
        if (this.weak) { const c = weakCount(M, M.under[f]); this.el('div', 'km-sub km-alarm', c.weak ? `${num(c.weak)} weak, ${num(c.important)} of them important` : 'Nothing marked weak', t); }
        else this.el('div', 'km-sub', `${num(n.below)} pages`, t);
        head.title = n.about ? n.id + '\n' + n.about : n.id;
        this.hit(head, ev => this.choose(fi, ev), 'Field: ' + n.id);
        card.addEventListener('click', ev => this.choose(fi, ev));
        const list = this.el('div', 'km-ideas', '', card);
        for (const i of headline(M, f, count, this.weak, this.kind)) this.idea(i, list);
      });
    }

    /* ---- field ---- */
    drawField(v, fi) {
      const M = this.M, n = M.nodes[fi];
      const head = this.el('header', 'km-crest', '', v);
      this.seal(fi, 'km-seal km-big', head);
      const t = this.el('div', '', '', head);
      this.el('div', 'km-h1', n.id, t);
      if (n.about) this.el('div', 'km-about', n.about, t);
      const c = weakCount(M, M.under[n.f]);
      this.el('div', 'km-sub', `${num(n.kids.length)} categories · ${num(n.below)} pages` + (this.weak ? ` · ${num(c.weak)} weak, ${num(c.important)} of them important` : ''), t);
      const acts = this.el('div', 'km-acts', '', t);
      this.btn(acts, 'Open the field’s page', () => this.openPage(fi), 'km-openbtn');
      const boards = this.el('div', 'km-boards', '', v);
      const cats = n.kids.slice();
      if (this.weak) cats.sort((a, b) => this.under(b).reduce((s, i) => s + urgency(M.nodes[i]), 0) - this.under(a).reduce((s, i) => s + urgency(M.nodes[i]), 0));
      for (const ci of cats) {
        const cat = M.nodes[ci], board = this.el('section', 'km-board km-dye' + (n.f % 5), '', boards);
        const h = this.el('div', 'km-boardhead', '', board);
        this.seal(ci, 'km-medal', h) || this.bead(ci, h);
        const ht = this.el('div', '', '', h);
        this.el('div', 'km-h3', cat.id, ht);
        this.el('div', 'km-sub', this.weak ? `${num(weakCount(M, this.under(ci)).weak)} weak of ${num(cat.below + 1)}` : `${num(cat.below)} pages`, ht);
        h.title = this.tip(cat); this.mark(h, ci);
        this.hit(h, ev => this.choose(ci, ev), 'Category: ' + cat.id);
        const list = this.el('div', 'km-ideas', '', board);
        const ids = this.weak ? cat.kids.slice().sort((a, b) => urgency(M.nodes[b]) - urgency(M.nodes[a]) || weight(M, a, b)) : byImportance(M, cat.kids);
        for (const i of ids) {
          const k = M.nodes[i];
          this.idea(i, list);
          if (k.kids.length) this.beads(k.kids, list);
        }
      }
    }
    under(i) { const out = [i]; for (let h = 0; h < out.length; h++) for (const c of this.M.nodes[out[h]].kids) out.push(c); return out; }
    /* the pages inside an idea, as beads in a row: named when you point at one */
    beads(ids, parent) {
      const row = this.el('div', 'km-beads', '', parent);
      for (const i of byImportance(this.M, ids)) {
        const n = this.M.nodes[i], s = this.el('span', 'km-tap', '', row);
        this.bead(i, s); s.title = this.tip(n); this.mark(s, i);
        this.hit(s, ev => this.choose(i, ev), n.id);
        s.addEventListener('mouseenter', () => this.say(n.id));
        s.addEventListener('mouseleave', () => this.say(''));
      }
    }
    say(text) { if (!this.tag) this.tag = this.el('div', 'km-say', '', this.root); this.tag.textContent = text; this.tag.hidden = !text; if (text && !this.tag.parentElement) this.root.appendChild(this.tag); }

    /* ---- one page in its place ---- */
    drawPage(v, i) {
      const M = this.M, n = M.nodes[i], fi = M.fields[n.f];
      const cols = this.el('div', 'km-place', '', v);
      const panel = (parent, title, cls) => { const s = this.el('section', 'km-panel' + (cls ? ' ' + cls : ''), '', parent); if (title) this.el('div', 'km-h3 km-title', title, s); return s; };

      /* where it sits: the way down to it, and what stands beside it */
      const left = this.el('div', 'km-col km-left', '', cols);
      if (n.p >= 0) {
        const up = panel(left, 'Above it'), path = chain(M, i).slice(0, -1);
        const f = this.el('div', 'km-fieldchip', '', up); this.seal(fi, 'km-seal km-small', f); this.el('span', '', M.nodes[fi].id, f); this.hit(f, ev => this.choose(fi, ev));
        path.slice(1).forEach(k => this.idea(k, up));
        const sibs = M.nodes[n.p].kids.filter(k => k !== i);
        if (sibs.length) this.some(byImportance(M, sibs), 14, 's' + i, panel(left, `Beside it, in ${M.nodes[n.p].id}`), (k, box) => this.idea(k, box));
      }

      const mid = this.el('div', 'km-col km-mid', '', cols);
      const card = this.el('article', 'km-card km-dye' + (n.f % 5), '', mid);
      this.mark(card, i); card.classList.remove('km-dim');
      this.seal(i, 'km-seal km-own', card);
      this.el('div', 'km-kindword', [n.kind, LEVEL_NAMES[n.lv].toLowerCase()].filter(Boolean).join(' · '), card);
      this.el('div', 'km-h1', n.id, card);
      if (n.about) this.el('div', 'km-about', n.about, card);
      const facts = this.el('div', 'km-facts', '', card);
      this.bead(i, facts);
      this.el('span', '', [M.ranked ? `importance ${n.imp} of 5` : '', n.state === 'outline' ? 'not written yet' : n.words ? num(n.words) + ' words' : '', n.weak >= 2 ? 'content ' + WEAK_WORDS[n.weak] : '', this.here.get(i) ? 'open now' : ''].filter(Boolean).join(' · '), facts);
      this.btn(card, 'Open this page', () => this.openPage(i), 'km-openbtn');
      if (n.kids.length) {
        this.el('div', 'km-stem', '', mid);
        const inside = panel(mid, `Inside it · ${num(n.below)} ${n.below === 1 ? 'page' : 'pages'}`, 'km-inside'), grid = this.el('div', 'km-grid', '', inside);
        this.some(byImportance(M, n.kids), 40, 'k' + i, grid, (k, box) => { const g = this.el('div', 'km-branch', '', box); this.idea(k, g); if (M.nodes[k].kids.length) this.beads(M.nodes[k].kids, g); });
      }

      const right = this.el('div', 'km-col km-right', '', cols);
      const kind = t => n.works.filter(k => M.works[k].type === t);
      for (const [type, title] of [['book', 'Books'], ['source', 'Outside works'], ['word', 'Words']]) {
        const ids = kind(type); if (!ids.length) continue;
        this.some(ids, 10, type + i, panel(right, title, 'km-shelf km-' + type), (k, box) => {
          const w = M.works[k], e = this.el('div', 'km-work', '', box);
          this.el('i', 'km-spine', '', e); this.el('span', 'km-name', w.title, e); if (w.by) this.el('span', 'km-note', w.by, e);
          this.hit(e, () => this.openWork(k), 'Open ' + w.title);
        });
      }
      if (n.near.length) this.some(n.near, 16, 'n' + i, panel(right, 'Linked ideas'), (k, box) => this.idea(k, box, M.nodes[k].f === n.f ? '' : M.nodes[M.fields[M.nodes[k].f]].id));
      if (!right.firstChild) this.el('div', 'km-none', 'No books, works or links recorded for this page yet.', panel(right, ''));
    }

    /* ---- list ---- */
    drawList(v) {
      const M = this.M, rows = listRows(M, this.open_);
      const sheet = this.el('div', 'km-sheet', '', v); sheet.setAttribute('role', 'tree');
      for (const r of rows) {
        const n = M.nodes[r.i], e = this.el('div', 'km-row km-l' + n.lv, '', sheet);
        e.style.paddingLeft = (10 + r.depth * 24) + 'px'; if (r.i === this.at.i) e.classList.add('km-chosen');
        e.setAttribute('role', 'treeitem'); if (r.kids) e.setAttribute('aria-expanded', String(r.open));
        const tw = this.el('span', 'km-twist', r.kids ? (r.open ? '▾' : '▸') : '', e);
        if (r.kids) this.hit(tw, () => { if (!this.open_.delete(r.i)) this.open_.add(r.i); const top = this.stage.scrollTop; this.draw(); this.stage.scrollTop = top; }, (r.open ? 'Close ' : 'Open ') + n.id);
        this.bead(r.i, e); this.el('span', 'km-name', n.id, e);
        this.el('span', 'km-note', n.below ? num(n.below) : '', e);
        e.title = this.tip(n); this.mark(e, r.i);
        this.hit(e, ev => this.choose(r.i, ev));
      }
    }

    /* ---- search ---- */
    showResults() {
      const ul = this.results, M = this.M; ul.textContent = ''; this.found = M ? search(M, this.q.value) : []; this.pickAt = 0;
      ul.hidden = !this.q.value.trim();
      if (!this.found.length) { this.el('div', 'km-none', 'No page with that name', ul); return; }
      this.found.forEach((i, k) => {
        const n = M.nodes[i], li = this.el('div', 'km-result', '', ul);
        this.bead(i, li); this.el('span', 'km-name', n.id, li); this.el('span', 'km-note', n.lv > 1 ? M.nodes[M.fields[n.f]] && M.nodes[M.fields[n.f]].id : 'Field', li);
        li.setAttribute('aria-selected', String(k === 0));
        li.addEventListener('pointerdown', e => { e.preventDefault(); this.take(k); });
      });
    }
    take(k) {
      const i = this.found && this.found[k]; if (i === undefined) return;
      this.results.hidden = true; this.q.value = ''; this.q.blur(); this.root.focus({ preventScroll: true });
      this.mode = 'map'; this.go(this.scaleOf(i), i);
      const e = this.stage.querySelector('.km-card, .km-crest'); if (e) e.classList.add('km-found');
    }
    destroy() { if (this.ro) this.ro.disconnect(); this.root.textContent = ''; }
  }

  return { buildModel, byImportance, byUrgency, headline, weakCount, chain, search, listRows, MapApp, LEVEL_NAMES, KINDS };
})();

module.exports = class {};
module.exports.core = Cards;
module.exports.wheel = Wheel;

