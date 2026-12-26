(function () {
  const here = new URL('.', document.currentScript.src).href, disk = location.protocol === 'file:';
  const host = {
    asset: name => here + name.replace(/\.jpg$/, '.webp'),
    open: (node, tab) => {
      const u = URLS[node.path]; if (u === undefined) return;
      const to = new URL('../' + u + (disk ? 'index.html' : ''), here).href;
      if (tab === true) window.open(to); else location.href = to;
    },
  };
  const data = () => {
    const d = JSON.parse(JSON.stringify(TREE)), name = k => d.records[k].id;
    d.pairs = d.pairs.map(p => [name(p[0]), name(p[1])]); d.uses = d.uses.map(p => [name(p[0]), p[1]]); return d;
  };
  const plain = app => { for (const b of [app.bWeak, app.bWritten]) if (b) b.remove(); }; /* the owner's own review tools stay in Obsidian */
  const map = document.getElementById('m');
  if (map) {
    const app = window.MAP = new module.exports.wheel.MapApp(map, host), d = data();
    app.setData(d.fronts.concat(d.records), d.pairs, RANK, ART, d); plain(app); app.root.focus();
  }
  for (const box of document.querySelectorAll('.fields-cards')) {
    const app = window.CARDS = new module.exports.core.MapApp(box, host); plain(app);
    app.setData(data(), RANK, ART);
  }
})();
