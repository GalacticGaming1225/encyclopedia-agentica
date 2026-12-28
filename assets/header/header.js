const KMS_DRAW=function(H,A,go){
const lines=A.parts;
const S=A.headers;const order=Object.keys(A.parts);let now;   // back to front: a part listed later lies on top
const paint=(s,c)=>`<g fill="${c}" stroke="${c}">${s}</g>`;
const uid='ag'+Math.random().toString(36).slice(2,9); // two copies of a page can be open at once: each keeps its own masks
function draw(id){now=S[id]?id:A.header;const s=S[now],ar=s.areas,ks=order.filter(k=>ar[k]);
 H.style.setProperty('--ground',s.ground||'');if(!s.ground)H.style.removeProperty('--ground');H.className='ag ag-'+s.layout;
 const box=`0 0 ${s.w} ${s.h}`,mask=k=>`<mask id="${uid}-${k}" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1500" height="1500"><rect x="-200" y="-200" width="1500" height="1500" fill="#fff"/>${paint(ar[k],'#000')}${ks.slice(ks.indexOf(k)+1).filter(x=>!(A.parts[k].holds||[]).includes(x)).map(x=>paint(ar[x],'#fff')).join('')}</mask>`;
 const row=k=>{const p=lines[k];return `<li><a data-k="${k}" href="${p.href}"><span>${p.name}</span>${p.note||p.page}</a></li>`};
 H.innerHTML=`<div class="ag-top"><div class="ag-stage"><div class="ag-pic"><img alt="${s.alt}" src="${s.src}"><svg viewBox="${box}" style="overflow:hidden;border-radius:${s.layout==='hung'?'50%':0}"><defs>${ks.map(mask).join('')}</defs><rect class="ag-dim" x="-200" y="-200" width="1500" height="1500" fill="#080505"/>${ks.map(k=>`<g class="hit" data-k="${k}" fill="transparent" stroke="transparent" pointer-events="all">${ar[k].replace(/fill="none"/g,'fill="none" pointer-events="stroke"')}</g>`).join('')}</svg></div></div><div class="ag-side"><div class="t"><h1>${A.title}</h1><p class="line">${A.about}</p></div><ul>${ks.slice().reverse().map(row).join('')}</ul></div></div><div class="ag-foot" aria-live="polite"></div>`;
 const foot=H.querySelector('.ag-foot'),dim=H.querySelector('.ag-dim');let was;
 const say=k=>{if(k===was&&foot.innerHTML)return;was=k;H.classList.toggle('lit',!!k);H.querySelectorAll('li a').forEach(a=>a.classList.toggle('on',a.dataset.k===k));if(!k){foot.innerHTML=`<p class="q">“${A.quote}”</p>`;return}
  const p=lines[k];dim.setAttribute('mask',`url(#${uid}-${k})`);foot.innerHTML=`<div><p>${p.name}</p><p>${p.role}</p></div><p>${p.about}${p.page?` <b>${p.page}</b>`:``}</p>`};
 say('');H.querySelectorAll('[data-k]').forEach(e=>{const k=e.dataset.k;e.addEventListener('mouseenter',()=>say(k));e.addEventListener('focus',()=>say(k));if(e.tagName!=='A')e.addEventListener('click',()=>{go(lines[k].href)})});
 H.onmouseleave=()=>say('')}
draw(A.header);return{options:Object.keys(S).map(id=>({id,label:S[id].label})),apply:draw,now:()=>now}};
for(const s of document.querySelectorAll('script.ag-data')){const H=s.previousElementSibling,A=JSON.parse(s.textContent);const go=h=>{if(location.protocol==='file:'&&!h.startsWith('#'))h=h.replace(/(^|\/)(#.*)?$/,(m,a,f)=>a+'index.html'+(f||''));location.href=h};KMS_DRAW(H,A,go);}
/* Picture plate engine. KPlate(element, data, options). The picture is data.image.src (a painting
   or photograph) or data.image.svg (a drawing's inner markup, same coordinate size); nothing else differs. */
function KPlate(root, data, opt) {
  opt = opt || {};
  var W = data.image.width, H = data.image.height, NS = "http://www.w3.org/2000/svg";
  var uid = "kp" + Math.random().toString(36).slice(2, 7);
  var lit = 0, chosen = 0, over = 0, touch = false, byN = {};
  var regions = data.regions.slice().sort(function (a, b) { return a.n - b.n; });
  regions.forEach(function (r) { byN[r.n] = r; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function href(p) { return opt.href(p); }
  function link(p) { return '<a href="' + href(p.page) + '">' + esc(p.name) + "</a>" + (p.note ? " <em>(" + esc(p.note) + ")</em>" : ""); }
  function links(list) { return list.map(link).join(' <span aria-hidden="true">\u00b7</span> '); }
  var more = (data.parent ? "Part of " + link(data.parent) : "") +
    (data.list && data.list.length ? (data.parent ? '<span class="kp-sep"></span>' : "") + "Also from this page: " + links(data.list) : "");
  var credit = esc(data.credit) + ' <a href="' + esc(data.license.url) + '">' + esc(data.license.name) + ", " + esc(data.license.via) + "</a>.";
  function picture() {
    return data.image.svg ? data.image.svg : '<image href="' + esc(data.image.src) + '" width="' + W + '" height="' + H + '"/>' +
      // a bare black and white photograph takes the color of old paper, so it sits on a dark page
      (data.image.tint ? '<rect width="' + W + '" height="' + H + '" fill="' + esc(data.image.tint) + '" style="mix-blend-mode:multiply"/>' : "");
  }
  var box = 'viewBox="0 0 ' + W + " " + H + '" xmlns="' + NS + '"';
  var back = regions.filter(function (r) { return r.behind; }), front = regions.filter(function (r) { return !r.behind; });

  root.className = "kp" + (data.image.tint || data.image.pale ? " kp-pale" : "");
  root.innerHTML =
    '<div class="kp-top">' + (data.seal ? '<img class="kp-seal" src="' + esc(data.seal.src) + '" alt="' + esc(data.seal.alt) + '">' : "") + '<div class="kp-head' + (data.seal ? " has-seal" : "") + '"><h1>' + esc(data.title) + "</h1><p>" + esc(data.line || "") + "</p></div>" +
    '<div class="kp-stage"><div class="kp-cam">' +
    '<svg class="kp-pic" ' + box + ' role="img" aria-label="' + esc(data.image.alt) + '">' + picture() + "</svg>" +
    '<svg ' + box + ' aria-hidden="true"><defs><mask id="' + uid + 'd" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"></mask>' +
    '<mask id="' + uid + 'e" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"></mask></defs>' +
    '<rect class="kp-dim" width="' + W + '" height="' + H + '" mask="url(#' + uid + 'd)"/><path class="kp-edge" mask="url(#' + uid + 'e)"/>' +
    back.concat(front).map(function (r) { return '<path class="kp-hit" data-n="' + r.n + '" d="' + r.shape + '"/>'; }).join("") +
    regions.map(function (r) { return '<line class="kp-lead" x1="' + r.label[0] + '" y1="' + r.label[1] + '" x2="' + r.anchor[0] + '" y2="' + r.anchor[1] + '"/>'; }).join("") +
    "</svg>" +
    regions.map(function (r) {
      return '<button type="button" class="kp-mark' + (r.page ? " has-page" : "") + '" data-n="' + r.n + '" style="left:' + r.label[0] / W * 100 + "%;top:" + r.label[1] / H * 100 + '%" aria-label="' +
        esc(r.n + ". " + r.name + ". " + r.shows) + '"><i>' + r.n + "</i>" + esc(r.short || r.name) + "</button>";
    }).join("") +
    "</div></div></div>" +
    '<div class="kp-rail" aria-live="polite"></div>' +
    '<ol class="kp-parts">' + regions.map(function (r) { return '<li><button type="button" data-n="' + r.n + '"></button></li>'; }).join("") + "</ol>" +
    '<div class="kp-foot"><p class="kp-more">' + more + '</p><p class="kp-credit">' + credit + "</p></div>";

  var $ = function (s) { return root.querySelector(s); }, all = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var stage = $(".kp-stage"), cam = $(".kp-cam"), rail = $(".kp-rail"), edge = $(".kp-edge");

  function bbox(n) {
    var b = root.querySelector('.kp-hit[data-n="' + n + '"]').getBBox();
    return [b.x, b.y, b.width, b.height];
  }
  // narrow screens: each part is shown as a detail cut from the picture itself
  regions.forEach(function (r) {
    var b = r.thumb, bb;
    if (!b) { bb = bbox(r.n); var side = Math.max(bb[2], Math.min(bb[3], bb[2] * 1.5)); b = [bb[0] + bb[2] / 2 - side / 2, bb[1], side, side]; }
    var pic = data.image.svg ? picture().replace(/\bid="/g, 'id="t' + r.n) : picture();
    var id = uid + "t" + r.n, all_ = "<rect width='" + W + "' height='" + H + "' ";
    var veil = "<mask id='" + id + "' maskUnits='userSpaceOnUse' x='0' y='0' width='" + W + "' height='" + H + "'>" + all_ + "fill='#fff'/><path fill='#000' d='" + r.shape + "'/>" +
      (r.behind ? front.map(function (f) { return "<path fill='#777' d='" + f.shape + "'/>"; }).join("") : "") + "</mask>" + all_ + "class='kp-veil' mask='url(#" + id + ")'/>";
    root.querySelector('.kp-parts button[data-n="' + r.n + '"]').innerHTML =
      "<svg viewBox='" + b.join(" ") + "' preserveAspectRatio='xMidYMid slice' aria-hidden='true'>" + pic + veil + "</svg>" +
      "<span><b><i>" + r.n + "</i>" + esc(r.name) + "</b><span>" + esc(r.shows) + "</span></span>";
  });

  function camera() {
    var w = root.clientWidth, narrow = w < 700;
    root.classList.toggle("kp-narrow", narrow);
    // a tall picture has its words beside it, following the reader down, so pointing never changes words out of sight
    root.classList.toggle("kp-side", w >= 900 && H / W > 1);
    w = stage.clientWidth;
    var h = Math.round(w * H / W);
    stage.style.height = h + "px";
    var base = w / W; cam.style.width = w + "px"; cam.style.height = H * base + "px";
  }

  function section(r) { return r.section || r.page && r.page.indexOf("#") > 0; }
  // the banner: what is shown, the claim, more of the page's own words, the way on
  function say(r) {
    return '<div class="kp-say"><h2>' + esc(r.name) + '</h2><p class="kp-shows">' + esc(r.shows) + '</p><p class="kp-words">' + esc(r.words) + "</p>" +
      (r.more ? "<p>" + esc(r.more) + "</p>" : "") + (r.also ? '<p class="kp-also">See also: ' + links(r.also) + "</p>" : "") + "</div>" +
      (r.page ? '<div class="kp-acts"><a class="kp-go" href="' + href(r.page) + '">' + (section(r) ? "Read the section" : "Open the page") + "</a></div>" : "");
  }
  function rest() {
    return '<div class="kp-say kp-rest">' + (data.scene ? '<h2>' + esc(data.scene.title) + '</h2><p class="kp-words">' + esc(data.scene.words) + "</p>" : "") +
      '<p class="kp-shows">' + esc(data.prompt) + '</p><p class="kp-more">' + more + "</p></div>";
  }
  // the banner always has room for its longest text, so nothing below it moves
  function room() {
    var t = document.createElement("div"), most = 0; t.className = "kp-rail"; t.style.cssText = "position:absolute;visibility:hidden;left:0;right:0;min-height:0"; root.appendChild(t);
    regions.forEach(function (r) { t.innerHTML = say(r); most = Math.max(most, t.offsetHeight); }); t.innerHTML = rest(); most = Math.max(most, t.offsetHeight); root.removeChild(t);
    rail.style.minHeight = /kp-narrow|kp-side/.test(root.className) ? "" : most + "px";
  }
  function paint() {
    var n = lit || chosen, r = byN[n];
    root.classList.toggle("kp-lit", !!n);
    
    all(".kp-mark").forEach(function (m) { m.classList.toggle("on", +m.dataset.n === n); });
    if (r) {
      // figures standing in front of a region are half dimmed, so they never read as holes in it
      var cover = r.behind ? front.map(function (f) { return f.shape; }).join("") : "";
      var full = '<rect width="' + W + '" height="' + H + '" fill="';
      $("#" + uid + "d").innerHTML = full + '#fff"/><path fill="#000" d="' + r.shape + '"/>' + (cover ? '<path fill="#777" d="' + cover + '"/>' : "");
      // the edge shows only outside the shape, so overlapping pieces (haloes, bodies) read as one outline
      $("#" + uid + "e").innerHTML = full + '#fff"/><path fill="#000" d="' + r.shape + '"/>' + (cover ? '<path fill="#000" d="' + cover + '"/>' : "");
      edge.setAttribute("d", r.shape);
      rail.innerHTML = say(r);
    } else {
      edge.setAttribute("d", "");
      rail.innerHTML = rest();
    }
  }
  function choose(n) { chosen = n; lit = 0; paint(); }
  function open(n) {
    var p = byN[n].page; if (!p) return choose(n);
    var h = section(byN[n]) && [].slice.call(root.ownerDocument.querySelectorAll("h2,h3")).filter(function (e) { return !root.contains(e) && e.textContent.trim() === p.split("#")[1]; })[0];
    if (h) h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
    else if (opt.go) opt.go(href(p)); else window.location.href = href(p);
  }
  // pointing fills the banner; a click goes to the page. By touch, the first tap fills the banner and the second goes.
  all(".kp-hit,.kp-mark").forEach(function (el) {
    var n = +el.getAttribute("data-n");
    el.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { clearTimeout(over); lit = n; paint(); } });
    el.addEventListener("pointerdown", function (e) { touch = e.pointerType !== "mouse"; });
    el.addEventListener("click", function (e) { e.stopPropagation(); if (touch && chosen !== n) { touch = false; choose(n); } else open(n); });
  });
  all(".kp-mark").forEach(function (el) {
    el.addEventListener("focus", function () { if (el.matches(":focus-visible")) { lit = +el.dataset.n; paint(); } });
  });
  // the text stays while the pointer is anywhere on the plate, so its links can be reached
  root.addEventListener("pointerenter", function () { clearTimeout(over); });
  root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") over = setTimeout(function () { lit = 0; paint(); }, 250); });
  all(".kp-parts button").forEach(function (el) {
    el.addEventListener("click", function () { choose(+el.dataset.n); stage.scrollIntoView({ block: "start", behavior: "smooth" }); });
  });
  stage.addEventListener("click", function () { if (chosen) choose(0); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && (chosen || lit)) choose(0); });
  var seen = 0; new ResizeObserver(function () { var w = root.clientWidth; if (w && Math.abs(w - seen) > 1) { seen = w; camera(); room(); } }).observe(root);

  var q = new URLSearchParams(location.search);
  var start = +(opt.open || q.get("open") || 0);
  cam.style.transition = "none";
  camera(); room(); paint();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(room);
  if (byN[start]) choose(start);
  if (byN[opt.lit]) { lit = opt.lit; paint(); }   // proofing view of the pointed-at state
  cam.offsetWidth; cam.style.transition = "";

  if (opt.outlines || q.get("outlines")) {          // proofing view: every outline at once
    var svg = edge.parentNode, hues = ["#00e5ff", "#ffe600", "#ff4dd2", "#6dff5c", "#ffffff"];
    root.classList.add("kp-outlines");
    regions.forEach(function (r, i) {
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", r.shape);
      p.setAttribute("style", "fill:" + hues[i % 5] + ";fill-opacity:.14;stroke:" + hues[i % 5] + ";stroke-width:1.5px;vector-effect:non-scaling-stroke;pointer-events:none");
      svg.appendChild(p);
    });
  }
  return { choose: choose };
}

for(const s of document.querySelectorAll('script.kp-data')){const fix=h=>location.protocol==='file:'&&!h.startsWith('#')?h.replace(/(^|\/)(#.*)?$/,(m,a,f)=>a+'index.html'+(f||'')):h;KPlate(s.previousElementSibling,JSON.parse(s.textContent),{href:fix,go:h=>{location.href=h}});}

/* Pieces: a part of a page made for that page alone (```piece blocks). The data is nv/pieces/<name>.json.
   KPiece(element, data) draws it. Each kind below is one idea about how a subject can be shown;
   a new subject may add a new kind. Everything can be read without touching it. */
function KPiece(root, d) {
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var calm = matchMedia("(prefers-reduced-motion:reduce)").matches, touched = false, timers = [];
  function later(f, ms) { timers.push(setTimeout(function () { if (!touched) f(); }, ms)); }
  function stop() { touched = true; timers.forEach(clearTimeout); }
  // play once, when the piece first comes into view
  function onSight(f) { var o = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); f(); } }, { threshold: .45 }); o.observe(root); }
  root.className = "kpc kpc-" + d.kind;
  var make = {
    // choices still open to someone, closing as each step is taken
    closing: function () {
      var S = d.steps, C = d.choices, at = calm ? S.length : 0;
      root.innerHTML = '<div class="kpc-h"><h3>' + esc(d.title) + "</h3><p>" + esc(d.line) + "</p></div>" +
        '<div class="kpc-two"><ol class="kpc-steps">' + S.map(function (s, i) {
          return '<li><button type="button" data-i="' + (i + 1) + '"><b>' + esc(s.name) + "</b><span>" + esc(s.passes) + "</span></button></li>"; }).join("") + "</ol>" +
        '<div class="kpc-open"><p class="kpc-count" aria-live="polite"></p><ul>' + C.map(function (c) {
          return '<li data-by="' + c.by + '"' + (c.by ? "" : ' class="last"') + "><span>" + esc(c.name) + "</span></li>"; }).join("") + "</ul></div></div>" +
        '<div class="kpc-f"><button type="button" data-i="0">' + esc(d.start) + "</button><p>" + esc(d.end) + "</p></div>";
      function show(n) {
        at = n;
        root.querySelectorAll(".kpc-steps button").forEach(function (b) { var i = +b.dataset.i; b.classList.toggle("on", i <= n); b.classList.toggle("now", i === n); b.setAttribute("aria-pressed", i <= n); });
        var open = 0;
        root.querySelectorAll(".kpc-open li").forEach(function (l) { var by = +l.dataset.by, shut = by && by <= n; l.classList.toggle("shut", !!shut); l.classList.toggle("just", shut && by === n); if (!shut) open++; });
        root.querySelector(".kpc-count").innerHTML = "<b>" + open + "</b> of " + C.length + " still open";
        root.classList.toggle("done", n === S.length);
      }
      root.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { stop(); show(+b.dataset.i); }); });
      show(at);
      if (!calm) onSight(function () { S.forEach(function (s, i) { later(function () { show(i + 1); }, 1300 + i * 1700); }); });
    },
    // a drawn body made of a hundred bands, lit or dark, one for each thing counted
    hundred: function () {
      var V = d.states;
      root.innerHTML = '<div class="kpc-ring"><svg viewBox="' + d.box + '" role="img" aria-label="' + esc(d.alt) + '">' + d.art[0] +
        '<g class="kpc-bands">' + d.bands.map(function (b, i) { return '<path d="' + b + '" style="transition-delay:' + (100 - i) * 14 + 'ms"/>'; }).join("") + "</g>" + d.art[1] + "</svg>" +
        '<div class="kpc-mid"><b></b><span></span></div></div>' +
        '<div class="kpc-side"><h1>' + esc(d.title) + '</h1><p class="kpc-line">' + esc(d.line) + '</p><div class="kpc-tabs">' +
        V.map(function (v, i) { return '<button type="button" data-i="' + i + '">' + esc(v.tab) + "</button>"; }).join("") + '</div><div class="kpc-say" aria-live="polite">' +
        V.map(function (v) { return "<div><h2>" + esc(v.head) + "</h2><p>" + esc(v.words) + "</p></div>"; }).join("") + '</div><p class="kpc-note">' + esc(d.note) + "</p></div>";
      function show(n) {
        var v = V[n];
        root.querySelectorAll(".kpc-bands path").forEach(function (p, i) { p.classList.toggle("dark", i >= v.lit); });
        root.querySelectorAll(".kpc-tabs button").forEach(function (b, i) { b.classList.toggle("on", i === n); b.setAttribute("aria-pressed", i === n); });
        root.querySelectorAll(".kpc-say>div").forEach(function (b, i) { b.classList.toggle("on", i === n); });
        root.querySelector(".kpc-mid b").textContent = v.lit; root.querySelector(".kpc-mid span").textContent = v.unit || d.unit;
      }
      root.querySelectorAll(".kpc-tabs button").forEach(function (b) { b.addEventListener("click", function () { stop(); show(+b.dataset.i); }); });
      show(calm ? V.length - 1 : 0);
      if (!calm) onSight(function () { V.slice(1).forEach(function (v, i) { later(function () { show(i + 1); }, 2600 + i * 5000); }); });
    }
    ,
    // a count that grows year by year, with what the law did set against it
    years: function () {
      var B = d.bars, M = d.marks, W = 1000, H = 400, L = 14, R = 14, base = 352, top = 40, y0 = B[0][0], y1 = B[B.length - 1][0], step = (W - L - R) / B.length, max = Math.max.apply(0, B.map(function (b) { return b[1]; }));
      function X(y) { return L + step / 2 + (y - y0) / (y1 - y0) * (W - L - R - step); }
      function Y(v) { return base - v / max * (base - top); }
      function n(v) { return v >= 1e6 ? (v / 1e6).toFixed(2) + " million" : v.toLocaleString("en-US"); }
      root.innerHTML = '<div class="kpc-h"><h3>' + esc(d.title) + "</h3><p>" + esc(d.line) + '</p></div><div class="kpc-graph"><svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(d.line + " " + B.map(function (b) { return b[0] + ": " + n(b[1]); }).join("; ")) + '">' +
        M.map(function (m, i) { return '<g class="law" data-i="' + i + '"><path class="rule" d="M' + X(m.year) + ',12V' + base + '"/><circle cx="' + X(m.year) + '" cy="12" r="5"/></g>'; }).join("") +
        B.map(function (b) { var x = X(b[0]), y = Y(b[1]), w = step * .56; return '<g class="bar" data-y="' + b[0] + '"><path d="M' + (x - w / 2) + "," + base + "V" + y + "H" + (x + w / 2) + "V" + base + 'Z"/><text class="v" x="' + x + '" y="' + (y - 9) + '">' + n(b[1]) + '</text><text class="y" x="' + x + '" y="' + (base + 26) + '">' + b[0] + "</text></g>"; }).join("") +
        '<path class="floor" d="M' + L + "," + base + "H" + (W - R) + '"/>' +
        M.map(function (m, i) { return '<path class="hit" data-i="' + i + '" d="M' + (X(m.year) - 16) + ',0h32V' + base + 'h-32Z"/>'; }).join("") +
        '</svg></div><ul class="kpc-laws">' + M.map(function (m, i) { return '<li><button type="button" data-i="' + i + '"><i>' + m.year + "</i><b>" + esc(m.name) + "</b><span>" + esc(m.words) + "</span></button></li>"; }).join("") + '</ul><p class="kpc-src">' + (d.url ? '<a href="' + esc(d.url) + '">' + esc(d.source) + "</a>" : esc(d.source)) + "</p>";
      function show(i) {
        root.querySelectorAll("[data-i]").forEach(function (e) { e.classList.toggle("on", +e.dataset.i === i); });
        root.querySelectorAll(".bar").forEach(function (e) { e.classList.toggle("before", +e.dataset.y < M[i].year); });
      }
      root.querySelectorAll("[data-i]").forEach(function (e) { var i = +e.getAttribute("data-i"); e.addEventListener("pointerenter", function () { show(i); }); e.addEventListener("focus", function () { show(i); }); e.addEventListener("click", function () { show(i); }); });
      show(d.start || 0);
    }
  };
  if (make[d.kind]) make[d.kind]();
  // a kind kept in its own file, nv/pieces/kinds/<kind>.js: KPiece.kinds.<kind> = function (root, d, t) {...}
  else if (KPiece.kinds[d.kind]) KPiece.kinds[d.kind](root, d, { esc: esc, calm: calm, later: later, stop: stop, onSight: onSight });
}
KPiece.kinds = {};
if (typeof window !== "undefined") window.KPiece = KPiece;   // inside Obsidian this file is a module, so the pieces could not find the sound by name

/* sound for a piece: made on the spot, no files, and only ever after the reader has pressed something.
   KPiece.sound.hit({noise:1, f:3200, q:1.2, gain:.2, decay:.03, at:0})  one struck or rubbed sound: noise through a filter at f, or a tone at f (to: slides to), ringing down over decay seconds, at seconds from now
   KPiece.sound.stop()  silences what is still to come; KPiece.sound.toggle(root)  puts a small Sound on / Sound off button in root, remembered on every page */
KPiece.sound = (function () {
  var c, out, hiss, KEY = "kpc-sound";
  function on() { try { return localStorage.getItem(KEY) !== "off"; } catch (e) { return true; } }
  function ready() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A || !on()) return null;
    if (!c) { c = new A(); hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); var b = hiss.getChannelData(0); for (var i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1; }
    if (c.state === "suspended") c.resume();
    if (!out) { out = c.createGain(); out.gain.value = .5; out.connect(c.destination); }
    return c;
  }
  var S = {
    get on() { return on(); },
    warm: function () { ready(); },   // when the pointer comes near, so the first sound is not late
    hit: function (o) {
      if (!ready()) return;
      var t = c.currentTime + (o.at || 0) + .005, d = o.decay || .05, g = c.createGain(), s;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain || .2, t + (o.attack || .002)); g.gain.exponentialRampToValueAtTime(.0001, t + (o.attack || .002) + d);
      if (o.noise) { s = c.createBufferSource(); s.buffer = hiss; s.loop = true; var f = c.createBiquadFilter(); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 2000, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d); f.Q.value = o.q || 1; s.connect(f); f.connect(g); s.start(t, Math.random() * .8); }
      else { s = c.createOscillator(); s.type = o.type || "sine"; s.frequency.setValueAtTime(o.f || 440, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); s.connect(g); s.start(t); }
      g.connect(out); s.stop(t + d + .06);
    },
    stop: function () { if (out) { out.disconnect(); out = null; } },
    rest: function () { if (c && c.state === "running") c.suspend(); },   // nothing to play: let the machine sleep; the next sound wakes it
    toggle: function (root) {
      var b = document.createElement("button"); b.type = "button"; b.className = "kpc-sound";
      function say() { b.textContent = on() ? "Sound on" : "Sound off"; b.setAttribute("aria-pressed", on()); }
      b.addEventListener("click", function (e) { e.stopPropagation(); try { localStorage.setItem(KEY, on() ? "off" : "on"); } catch (x) {} if (!on()) S.stop(); say(); });
      say(); root.appendChild(b); return b;
    }
  };
  return S;
})();

/* amended: each amendment in its own words, and beside them what narrowed or got round them. All shown at rest. */
KPiece.kinds.amended = function (root, d, t) {
  function mark(text, list) { var s = t.esc(text); (list || []).forEach(function (m) { s = s.replace(t.esc(m), function (x) { return "<em>" + x + "</em>"; }); }); return s; }
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + "</p></div>" + d.rows.map(function (r) {
    return '<div class="kpc-amended-row"><div class="kpc-amended-text"><h2>' + t.esc(r.name) + "</h2><p>" + mark(r.words, r.marks) + '</p></div><div class="kpc-amended-did">' +
      r.did.map(function (x) { return "<p><b>" + t.esc(x[0]) + "</b>" + t.esc(x[1]) + "</p>"; }).join("") + "</div></div>";
  }).join("") + '<div class="kpc-amended-foot"><p>' + t.esc(d.note) + "</p></div>";
};

/* results weighed between two accounts: what each account expected stands on its own side, and the verdict between them */
KPiece.kinds.balance = function (root, d, t) {
  function side(yes) { return '<span class="side ' + (yes ? "yes" : "no") + '">' + (yes ? "expects it" : "does not") + "</span>"; }
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + "</p></div>" + d.cases.map(function (c) {
    return '<section><div class="head"><b class="a">' + t.esc(c.a) + "</b><i>" + t.esc(c.name) + '</i><b class="b">' + t.esc(c.b) + "</b></div>" + c.rows.map(function (r) {
      var tilt = r.a === r.b ? 0 : r.a ? -1 : 1;
      return '<div class="row' + (tilt ? "" : " level") + '">' + side(r.a) + '<div class="mid"><p class="seen">' + t.esc(r.seen) + "</p>" + '<p class="verdict">' + t.esc(r.verdict) + "</p></div>" + side(r.b) + "</div>"; }).join("") + "</section>";
  }).join("") + '<p class="foot">' + t.esc(d.foot) + "</p>";
};

/* bench: the words of a statute, then the court's reading and the dissent's, side by side. All shown at rest. */
KPiece.kinds.bench = function (root, d, t) {
  function ps(a) { return a.map(function (x) { return "<p>" + t.esc(x) + "</p>"; }).join(""); }
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="kpc-bench-law"><h2>' + t.esc(d.law.name) + "</h2><p>" + t.esc(d.law.words) + '</p></div><div class="kpc-bench-two">' +
    d.sides.map(function (s) { return "<div><h2>" + t.esc(s.who) + "</h2><h4>" + t.esc(s.name) + "</h4>" + ps(s.words) + "</div>"; }).join("") + '</div><div class="kpc-bench-foot"><p>' + t.esc(d.note) + "</p></div>";
};

/* borne: a public loan priced two ways; the interest saved, less any fee, is the public claim. */
KPiece.kinds.borne = function (root, d, t) {
  var v = { private: d.private, public: d.public, fee: d.fee };
  var R = [["private", "A private lender would charge", 3, 15], ["public", "The public loan charges", 0, 10], ["fee", "Guarantee fee paid", 0, 6]];
  function money(x) { return "$" + x.toFixed(1) + " million"; }
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="kpc-borne-b"><div class="kpc-borne-in">' +
    R.map(function (r) { return "<label><span>" + r[1] + '</span><b data-k="' + r[0] + '"></b><input type="range" data-k="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="0.5" value="' + v[r[0]] + '"></label>'; }).join("") +
    '</div><div class="kpc-borne-out" aria-live="polite"><p class="kpc-borne-big"></p><p class="kpc-borne-sum"></p><div class="kpc-borne-bar"><i class="paid"></i><i class="fee"></i><i class="claim"></i></div>' +
    '<ul><li class="paid">Paid as interest</li><li class="fee">Paid as fee</li><li class="claim">Saved: the public claim</li></ul></div></div><div class="kpc-borne-f"><p>' + t.esc(d.note) + "</p></div>";
  function show() {
    var saved = Math.max(0, v.private - v.public - v.fee), all = Math.max(v.private, v.public + v.fee);
    R.forEach(function (r) { root.querySelector("b[data-k=" + r[0] + "]").textContent = v[r[0]] + "%"; });
    root.querySelector(".kpc-borne-big").innerHTML = "<b>" + money(d.sum * saved / 100) + "</b> a year";
    root.querySelector(".kpc-borne-sum").textContent = saved ? saved + " points on $" + d.sum + " million" : "No saving, so no claim on this measure";
    [["paid", v.public], ["fee", v.fee], ["claim", saved]].forEach(function (p) { root.querySelector(".kpc-borne-bar ." + p[0]).style.width = (all ? p[1] / all * 100 : 0) + "%"; });
  }
  root.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", function () { t.stop(); v[i.dataset.k] = +i.value; show(); }); });
  show();
};

/* declared: what was said afterwards, then what the conventions wrote at the time, state by state. All shown at rest. */
KPiece.kinds.declared = function (root, d, t) {
  function mark(text, m) { return t.esc(text).replace(t.esc(m), function (x) { return "<em>" + x + "</em>"; }); }
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="kpc-declared-later"><h2>' + t.esc(d.later.head) + "</h2><p>" + t.esc(d.later.words) + "</p><small>" + t.esc(d.later.who) + '</small></div><h2 class="kpc-declared-then">' + t.esc(d.then) + "</h2>" +
    d.rows.map(function (r) { return '<div class="kpc-declared-row"><h4>' + t.esc(r.state) + "<span>" + t.esc(r.when) + "</span></h4><p>" + mark(r.words, r.mark) + "</p></div>"; }).join("") +
    '<div class="kpc-declared-foot"><p>' + t.esc(d.note) + "</p></div>";
};

/* field-body: a quilt of nine blocks, one for each subject, cut from photographs of nine historic quilts.
   Pressing a block brings that quilt down over the bed and an old stitching machine sews it on.
   Pressing the sewn quilt draws the subject's card: its sentences and what ties it to other subjects. */
KPiece.kinds['field-body'] = function (root, d, t) {
  var P = 'fbq', e = t.esc, snd = (window.KPiece && KPiece.sound) || null;
  function link(page, text, cls) { return '<a class="internal-link ' + (cls || '') + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  function cut(b) { var c = b.cloth; return "background-image:url('" + e(c.src) + "');background-size:" + c.zoom + '%;background-position:' + c.x + '% ' + c.y + '%'; }

  // the quilting of each block, following what is pieced there (on a 200 by 200 square)
  function ring(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  function many(n, f) { var s = '', i; for (i = 0; i < n; i++) s += f(i); return s; }
  var QUILT = [
    many(4, function (i) { var r = 30 + i * 30; return 'M100 ' + (100 - r) + 'L' + (100 + r) + ' 100L100 ' + (100 + r) + 'L' + (100 - r) + ' 100Z'; }),           // barn raising: diamonds
    ring(100, 100, 42) + ring(100, 100, 72) + many(8, function (i) { var a = (i + .5) * Math.PI / 4; return 'M' + (100 + 76 * Math.cos(a)) + ' ' + (100 + 76 * Math.sin(a)) + 'L' + (100 + 118 * Math.cos(a)) + ' ' + (100 + 118 * Math.sin(a)); }), // compass
    many(5, function (i) { var r = 46 + i * 36; return 'M0 ' + r + 'A' + r + ' ' + r + ' 0 0 0 ' + r + ' 0'; }),                                                      // sun rays: arcs
    many(9, function (i) { var k = -200 + i * 50; return 'M' + k + ' 0l200 200M' + (k + 200) + ' 0l-200 200'; }),                                                     // album: crosshatch
    many(5, function (i) { var k = 20 + i * 40; return 'M' + k + ' 4V196M4 ' + k + 'H196'; }),                                                                        // sampler: squares
    many(4, function (i) { var x = 26 + i * 50; return 'M' + x + ' 4V196' + many(5, function (j) { var y = 18 + j * 40; return 'M' + (x - 14) + ' ' + (y + 14) + 'L' + x + ' ' + y + 'L' + (x + 14) + ' ' + (y + 14); }); }), // geese and bars
    'M4 62L46 50L70 78L118 66L140 30L196 44M46 50L38 4M70 78L58 130L4 146M58 130L104 142L118 66M104 142L96 196M104 142L158 120L196 134M158 120L140 30M158 120L166 196', // crazy
    many(4, function (i) { var k = 18 + i * 22; return 'M' + k + ' ' + k + 'H' + (200 - k) + 'V' + (200 - k) + 'H' + k + 'Z'; }),                                     // barn door: squares
    many(4, function (i) { var r = 28 + i * 28, c = r * .42; return 'M' + (100 - c) + ' ' + (100 - r) + 'H' + (100 + c) + 'L' + (100 + r) + ' ' + (100 - c) + 'V' + (100 + c) + 'L' + (100 + c) + ' ' + (100 + r) + 'H' + (100 - c) + 'L' + (100 - r) + ' ' + (100 + c) + 'V' + (100 - c) + 'Z'; }) // pineapple
  ];
  function quilting(i) {
    var p = '<path d="' + QUILT[i] + '"/>';
    return '<svg class="' + P + '-quilting" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true"><g class="' + P + '-hollow">' + p + '</g><g class="' + P + '-puff">' + p + '</g><g class="' + P + '-thread">' + p + '</g></svg>';
  }
  // pins, and the corner turned back
  function pin(cls, head) {
    return '<svg class="' + P + '-pin ' + P + '-' + cls + '" viewBox="0 0 92 20" aria-hidden="true"><path d="M8 14H36M58 13H88" stroke="rgba(30,10,4,.45)" stroke-width="3" fill="none"/>' +
      '<path d="M9 9.6H34" stroke="#59606a" stroke-width="2.4"/><path d="M9 9H34" stroke="#e8ecf0" stroke-width="1"/><path d="M56 9.6H84L91 9" stroke="#59606a" stroke-width="2.2" fill="none"/><path d="M56 9H86" stroke="#e8ecf0" stroke-width=".9"/>' +
      '<circle cx="8" cy="10" r="6.6" fill="' + head + '"/><circle cx="6" cy="7.6" r="2" fill="rgba(255,255,255,.75)"/></svg>';
  }
  var corner = '<svg class="' + P + '-corner" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="' + P + 'fl" x1="1" y1="1" x2="0" y2="0"><stop offset=".5" stop-color="#8e7a58"/><stop offset=".62" stop-color="#e9dcbd"/><stop offset="1" stop-color="#cdbd99"/></linearGradient></defs>' +
    '<path d="M100 18V100H18Z" fill="#4a1620"/><path d="M100 14L14 100" stroke="#f1ead8" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 4"/><path d="M100 17L17 100" stroke="#cfc4aa" stroke-width="3" stroke-dasharray="2 3"/>' +
    '<path d="M100 12L12 100Q22 70 20 32Q62 26 100 12Z" fill="rgba(20,6,2,.35)" transform="translate(-4 -3)"/><path d="M100 14L14 100Q24 68 22 30Q60 28 100 14Z" fill="url(#' + P + 'fl)"/>' +
    '<path d="M27 37Q58 34 85 26M27 37Q29 62 22 84" fill="none" stroke="#8f3b37" stroke-width="1.4" stroke-dasharray="5 4"/></svg>';

  root.className = 'kpc kpc-field-body';
  root.innerHTML = '<div class="' + P + '-top"><p>' + link(d.up) + '</p><div class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</div><p class="' + P + '-rule">' + e(d.rule) + '</p></div>' +
    '<div class="' + P + '-bed"><div class="' + P + '-quilt">' + d.blocks.map(function (b, i) {
      return '<div class="' + P + '-block"><button type="button" class="' + P + '-cloth" data-lay="' + i + '" style="' + cut(b) + '" aria-label="' + e(d.lay + ': ' + b.page) + '">' + quilting(i) + '</button>' + link(b.page, b.page, P + '-label') + '</div>';
    }).join('') + many(16, function (i) { return '<span class="' + P + '-post" style="--c:' + i % 4 + ';--r:' + Math.floor(i / 4) + '"></span>'; }) +
    corner + pin('p1', '#eee6d2') + pin('p2', '#27201d') + pin('p3', '#eee6d2') + '</div>' +
    '<button type="button" class="' + P + '-sewn" hidden></button><canvas class="' + P + '-stage" aria-hidden="true"></canvas><div class="' + P + '-name" hidden></div></div>' +
    '<div class="' + P + '-tape"><p class="' + P + '-hint">' + e(d.hint) + '</p><div class="' + P + '-tray" hidden>' + d.blocks.map(function (b, i) {
      return '<button type="button" class="' + P + '-mini" data-lay="' + i + '" style="' + cut(b) + '" title="' + e(b.page) + '" aria-label="' + e(d.lay + ': ' + b.page) + '"></button>';
    }).join('') + '<button type="button" class="' + P + '-fold">' + e(d.fold) + '</button></div></div>' +
    '<div class="' + P + '-credits"><p>' + e(d.credit) + '</p><ul>' + d.blocks.map(function (b) { return '<li><a class="external-link" href="' + e(b.cloth.page) + '" target="_blank" rel="noopener">' + e(b.cloth.credit) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="' + P + '-card" role="dialog" tabindex="-1" hidden></div>';

  function $(c) { return root.querySelector('.' + P + '-' + c); }
  var bed = $('bed'), quilt = $('quilt'), sewn = $('sewn'), stage = $('stage'), nameTag = $('name'), tray = $('tray'), hint = $('hint'), card = $('card'), g = stage.getContext('2d');
  if (snd && snd.toggle) snd.toggle($('tape'));

  var work = null, shadeMap = null, litMap = null, at = null, run = null, raf = 0, images = [], S = 0, M = 0, dpr = 1, face = null, path = null, lift = 0, liftTo = 0, liftRaf = 0;
  function image(i) {
    if (!images[i]) { var m = images[i] = new Image(); m.ready = new Promise(function (ok) { m.onload = m.onerror = ok; setTimeout(ok, 2500); }); m.src = d.blocks[i].cloth.src; }
    return images[i];
  }

  /* ---------- the large quilt ---------- */
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function measure() {
    S = bed.clientWidth; dpr = Math.min(window.devicePixelRatio || 1, 2);
    var view = root.closest('.markdown-preview-view') || document.documentElement, b = bed.getBoundingClientRect(), v = view.getBoundingClientRect();
    M = Math.max(16, Math.min(110, Math.floor(Math.min(b.left - v.left, v.left + view.clientWidth - b.right)) - 1));
    stage.width = (S + 2 * M) * dpr; stage.height = (S + 2 * M) * dpr;
    stage.style.width = stage.style.height = (S + 2 * M) + 'px'; stage.style.left = stage.style.top = -M + 'px';
    path = seamPath();
  }
  function makeFace(i) {
    var c = canvas(S * dpr, S * dpr), x = c.getContext('2d'), m = image(i), b = Math.max(10, S * .024), k;
    x.scale(dpr, dpr); x.fillStyle = '#8a6a55'; x.fillRect(0, 0, S, S);
    if (m.naturalWidth) {   // the whole quilt, filling the square, without the museum's margin
      var w = m.naturalWidth, h = m.naturalHeight, side = Math.min(w, h) * .93;
      x.drawImage(m, (w - side) / 2, (h - side) / 2, side, side, 0, 0, S, S);
    }
    // quilted: each line sinks, with the cloth puffed beside it
    var lines = new Path2D(QUILT[i]), n = 2, u = S / n / 200;
    for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) {
      x.save(); x.translate(q * S / n, r * S / n); x.scale(u, u); x.lineCap = 'round';
      x.strokeStyle = 'rgba(30,12,4,.16)'; x.lineWidth = 7 / u; x.stroke(lines);
      x.translate(0, -3 / u); x.strokeStyle = 'rgba(255,240,215,.13)'; x.lineWidth = 4 / u; x.stroke(lines);
      x.translate(0, 3 / u); x.setLineDash([5 / u, 4 / u]); x.strokeStyle = 'rgba(246,236,210,.5)'; x.lineWidth = 1.2 / u; x.stroke(lines);
      x.restore();
    }
    // weave and the fall of light
    for (k = 0; k < S; k += 3) { x.fillStyle = 'rgba(255,246,225,.045)'; x.fillRect(k, 0, 1, S); x.fillStyle = 'rgba(30,14,6,.06)'; x.fillRect(0, k, S, 1); }
    var light = x.createLinearGradient(0, 0, S, S); light.addColorStop(0, 'rgba(255,238,205,.14)'); light.addColorStop(.5, 'rgba(0,0,0,0)'); light.addColorStop(1, 'rgba(20,6,2,.28)');
    x.fillStyle = light; x.fillRect(0, 0, S, S);
    // bound edge, mitred
    [['#6e2a34', 0], ['#54202a', 1], ['#491b23', 2], ['#62262f', 3]].forEach(function (s) {
      x.save(); x.translate(S / 2, S / 2); x.rotate(s[1] * Math.PI / 2); x.translate(-S / 2, -S / 2);
      x.beginPath(); x.moveTo(0, 0); x.lineTo(S, 0); x.lineTo(S - b, b); x.lineTo(b, b); x.closePath(); x.fillStyle = s[0]; x.fill(); x.clip();
      x.strokeStyle = 'rgba(255,225,210,.09)'; x.lineWidth = 1; for (var j = -b; j < S; j += 4) { x.beginPath(); x.moveTo(j, b); x.lineTo(j + b, 0); x.stroke(); }
      x.fillStyle = 'rgba(255,230,210,.2)'; x.fillRect(0, 1, S, 1.5); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, b - 2, S, 2);
      x.setLineDash([6, 4]); x.strokeStyle = 'rgba(244,228,196,.75)'; x.beginPath(); x.moveTo(b * .55, b * .55); x.lineTo(S - b * .55, b * .55); x.stroke();
      x.restore();
      x.save(); x.strokeStyle = 'rgba(0,0,0,.55)'; x.translate(S / 2, S / 2); x.rotate(s[1] * Math.PI / 2); x.translate(-S / 2, -S / 2); x.beginPath(); x.moveTo(0, 0); x.lineTo(b, b); x.stroke(); x.restore();
    });
    return c;
  }
  // the cloth as a mesh: z is height above the bed
  function mesh(z, alpha) {
    var N = 18, v = [], i, j, step = S / N, sum = 0, L = 40;
    if (!work) { work = canvas(1, 1); shadeMap = canvas(L, L); litMap = canvas(L, L); }
    if (work.width !== face.width) { work.width = face.width; work.height = face.height; }
    var w2 = work.getContext('2d'), dk = shadeMap.getContext('2d'), lt = litMap.getContext('2d'), dd = dk.createImageData(L, L), ld = lt.createImageData(L, L);
    for (j = 0; j < L; j++) for (i = 0; i < L; i++) {
      var a0 = i / (L - 1), b0 = j / (L - 1), slope = (z(a0 + .01, b0) - z(a0 - .01, b0) + z(a0, b0 + .01) - z(a0, b0 - .01)) / (.02 * S), o = (j * L + i) * 4;
      dd.data[o] = 22; dd.data[o + 1] = 5; dd.data[o + 3] = Math.max(0, Math.min(.66, -slope * .8)) * 255;
      ld.data[o] = 255; ld.data[o + 1] = 236; ld.data[o + 2] = 205; ld.data[o + 3] = Math.max(0, Math.min(.34, slope * .55)) * 255;
    }
    dk.putImageData(dd, 0, 0); lt.putImageData(ld, 0, 0);
    w2.globalCompositeOperation = 'copy'; w2.drawImage(face, 0, 0); w2.globalCompositeOperation = 'source-over';
    w2.drawImage(shadeMap, 0, 0, work.width, work.height); w2.drawImage(litMap, 0, 0, work.width, work.height);
    for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) {
      var h = z(i / N, j / N), s = 1 + h / 1300, x = i * step, y = j * step;
      v.push({ x: M + S / 2 + (x - S / 2) * s, y: M + S / 2 + (y - S / 2) * s - h * .42, z: h }); sum += h;
    }
    var mean = Math.max(0, sum / v.length);
    g.save(); g.globalAlpha = alpha * .6; g.shadowColor = '#000'; g.shadowBlur = (12 + mean * .5) * dpr; g.shadowOffsetX = 4000 * dpr; g.shadowOffsetY = (10 + mean * .5) * dpr;
    g.fillRect(M - 4000 + 5, M + 3, S - 10, S - 8); g.restore();
    g.globalAlpha = alpha;
    function tri(a, b, c, sx, sy, up) {
      // the affine map from the flat face to the three lifted points
      var x1 = up ? sx + step : sx + step, y1 = up ? sy : sy + step, x2 = up ? sx + step : sx, y2 = sy + step;
      var ax = x1 - sx, ay = y1 - sy, bx = x2 - sx, by = y2 - sy, det = ax * by - bx * ay;
      var A = ((b.x - a.x) * by - (c.x - a.x) * ay) / det, C = ((c.x - a.x) * ax - (b.x - a.x) * bx) / det, B = ((b.y - a.y) * by - (c.y - a.y) * ay) / det, D = ((c.y - a.y) * ax - (b.y - a.y) * bx) / det;
      var mx = (a.x + b.x + c.x) / 3, my = (a.y + b.y + c.y) / 3;
      function out(p) { var dx = p.x - mx, dy = p.y - my, l = Math.hypot(dx, dy) || 1; return [p.x + dx / l * .9, p.y + dy / l * .9]; }
      g.save(); g.beginPath(); var p = out(a), q = out(b), r = out(c); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineTo(r[0], r[1]); g.closePath(); g.clip();
      g.save(); g.transform(A, B, C, D, a.x - A * sx - C * sy, a.y - B * sx - D * sy);
      var u = Math.max(0, sx - 2), w = Math.max(0, sy - 2), uw = Math.min(step + 4, S - u), wh = Math.min(step + 4, S - w);
      g.drawImage(work, u * dpr, w * dpr, uw * dpr, wh * dpr, u, w, uw, wh); g.restore();
      g.restore();
    }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var k = j * (N + 1) + i, p00 = v[k], p10 = v[k + 1], p01 = v[k + N + 1], p11 = v[k + N + 2];
      tri(p00, p10, p11, i * step, j * step, true); tri(p00, p11, p01, i * step, j * step, false);
    }
    g.globalAlpha = 1;
  }
  function clamp(n) { return n < 0 ? 0 : n > 1 ? 1 : n; }
  // falling: the far corner trails, folds run across and settle
  function falling(p) {
    return function (u, v) {
      var q = clamp((p - (u * .5 + (1 - v) * .5) * .26) / .6), h = S * .34 * (1 - q * q), rest = Math.pow(1 - p, 1.4);
      h += S * .12 * rest * Math.sin(u * 10.5 + v * 3.6 - p * 8) + S * .05 * rest * Math.sin(v * 13 - u * 5 + p * 10);
      if (q >= 1) h += S * .03 * (1 - p) * Math.abs(Math.sin(u * 8 + v * 5.5));
      return h;
    };
  }
  function flat() { g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 11 * dpr; g.shadowOffsetY = 6 * dpr; g.drawImage(face, M, M, S, S); g.restore(); }
  function clear() { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, stage.width, stage.height); g.setTransform(dpr, 0, 0, dpr, 0, 0); }

  /* ---------- the seam ---------- */
  function seamPath() {
    var m = Math.max(22, S * .056), r = Math.max(14, S * .032), a = m, b = S - m, pts = [], corners = [], len = 0, last;
    function add(x, y) { if (last) len += Math.hypot(x - last[0], y - last[1]); last = [x, y]; pts.push([x, y, len]); }
    function line(x0, y0, x1, y1) { var n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4); for (var i = 0; i <= n; i++) add(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); }
    function arc(cx, cy, a0) { for (var i = 1; i <= 10; i++) { var q = a0 + i / 10 * Math.PI / 2; add(cx + r * Math.cos(q), cy + r * Math.sin(q)); if (i === 5) corners.push(len); } }
    var start = a + (b - a) * .14;
    line(start, a, b - r, a); arc(b - r, a + r, -Math.PI / 2); line(b, a + r, b, b - r); arc(b - r, b - r, 0); line(b - r, b, a + r, b); arc(a + r, b - r, Math.PI / 2);
    line(a, b - r, a, a + r); arc(a + r, a + r, Math.PI); line(a + r, a, start + 14, a);
    var n = Math.round(Math.max(64, Math.min(108, len / 24)));
    return { pts: pts, len: len, corners: corners, n: n, pitch: len / n };
  }
  function where(s) {
    var p = path.pts, lo = 0, hi = p.length - 1;
    s = Math.max(0, Math.min(path.len, s));
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (p[mid][2] < s) lo = mid; else hi = mid; }
    var a = p[lo], b = p[hi], k = (s - a[2]) / ((b[2] - a[2]) || 1);
    return { x: M + a[0] + (b[0] - a[0]) * k, y: M + a[1] + (b[1] - a[1]) * k };
  }
  function heading(s) { var a = where(s - 17), b = where(s + 17); return Math.atan2(b.y - a.y, b.x - a.x); }
  // when each stitch is struck, in seconds: a slow start, easing at the corners, running down at the end
  function beats() {
    var out = [], at = 0, i, n = path.n;
    for (i = 0; i < n; i++) {
      var s = (i + .5) * path.pitch, near = Math.min.apply(null, path.corners.map(function (c) { return Math.abs(c - s); }));
      var gap = .023 + .042 * Math.max(0, 1 - near / (path.pitch * 3.5)) + .075 * Math.pow(Math.max(0, 1 - i / 7), 2) + .11 * Math.pow(Math.max(0, 1 - (n - 1 - i) / 8), 2);
      at += gap * (.94 + .12 * Math.abs(Math.sin(i * 12.9898))); out.push(at);
    }
    return out;
  }
  function stitches(count) {
    var i, q = path.pitch;
    g.lineCap = 'round';
    for (i = 0; i < count; i++) {
      var a = where(i * q + q * .12), b = where(i * q + q * .88), m = where(i * q + q * .5), j = Math.sin(i * 7.3) * .5;
      var nx = -(b.y - a.y), ny = b.x - a.x, l = Math.hypot(nx, ny) || 1; nx = nx / l * j; ny = ny / l * j;
      // the cloth draws in along the seam
      g.strokeStyle = 'rgba(25,8,2,.3)'; g.lineWidth = 9; g.beginPath(); g.moveTo(a.x, a.y + 1.5); g.quadraticCurveTo(m.x, m.y + 1.5, b.x, b.y + 1.5); g.stroke();
      [a, b].forEach(function (h) { g.fillStyle = 'rgba(20,6,2,.6)'; g.beginPath(); g.arc(h.x, h.y, 3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,240,215,.35)'; g.beginPath(); g.arc(h.x, h.y + 3.4, 1.5, 0, 7); g.fill(); });
      [['rgba(25,6,2,.6)', 4.2, 2.6], ['#b7a077', 4, .4], ['#f2e4c2', 2.6, -.3], ['rgba(255,252,238,.85)', 1, -1]].forEach(function (k) {
        g.strokeStyle = k[0]; g.lineWidth = k[1]; g.beginPath(); g.moveTo(a.x, a.y + k[2]); g.quadraticCurveTo(m.x + nx, m.y + ny + k[2] - .6, b.x, b.y + k[2]); g.stroke();
      });
    }
  }

  /* ---------- the machine: cast iron and steel, drawn solid from any side ---------- */
  // each metal from its shaded side to its glint
  function ramp(stops) {
    var rgb = stops.map(function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }), out = [], i;
    for (i = 0; i < 9; i++) { var x = i / 8 * (rgb.length - 1), k = Math.min(rgb.length - 2, Math.floor(x)), f = x - k; out.push('rgb(' + [0, 1, 2].map(function (c) { return Math.round(rgb[k][c] + (rgb[k + 1][c] - rgb[k][c]) * f); }).join(',') + ')'); }
    return out;
  }
  var IRON = ramp(['#030303', '#0c0b0a', '#161412', '#1d1b18', '#2b2824', '#8f877b']), STEEL = ramp(['#1d2025', '#474d55', '#868e97', '#5f666f', '#c9d0d8', '#ffffff']),
      WOOD = ramp(['#1b0c05', '#3d200e', '#5e3418', '#7a4722', '#a87040', '#dfb68a']), BRASS = ramp(['#24190a', '#523d16', '#8a6b2c', '#6f5521', '#c4a258', '#fbeec2']),
      COTTON = ramp(['#6d5d3e', '#a8956a', '#cdbb90', '#dccb9f', '#eadcb6', '#fff7e0']);
  function machine(px, py, th, high, down, turn, alpha) {
    var k = Math.max(.72, Math.min(1.45, S / 520)), c = Math.cos(th), s = Math.sin(th), parts = [], shade = [];
    function pr(p) { var x = (p[0] * c - p[1] * s) * k, y = (p[0] * s + p[1] * c) * k; return { x: px + x, y: py + y - (p[2] + high) * k * .72, gx: px + x + (p[2] + high) * k * .3, gy: py + y + (p[2] + high) * k * .22, d: y * .7 + (p[2] + high) * k }; }
    function tube(pts, r, col, bias) {   // a rounded bar through the points
      var list = [], depth = 0, i, j;
      for (i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], ra = Array.isArray(r) ? r[i] : r, rb = Array.isArray(r) ? r[i + 1] : r;
        var n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.6));
        for (j = 0; j <= n; j++) { var q = pr([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, a[2] + (b[2] - a[2]) * j / n]); q.r = (ra + (rb - ra) * j / n) * k; list.push(q); depth += q.d; }
      }
      parts.push({ d: depth / list.length + (bias || 0), list: list, col: col }); shade.push(list);
    }
    function arcPts(cx, cy, cz, R, spin, n, a0, a1) { var o = []; for (var i = 0; i <= n; i++) { var a = spin + a0 + (a1 - a0) * i / n; o.push([cx + R * Math.cos(a), cy, cz + R * Math.sin(a)]); } return o; }
    var bob = (1 - down) * 13;
    function plate(pts, col, bias) {   // a flat piece of steel
      var list = pts.map(pr), depth = 0; list.forEach(function (q) { depth += q.d; }); parts.push({ d: depth / list.length + bias, poly: list, col: col });
    }
    function disc(p, rad, h, col, bias) { tube([p, [p[0], p[1], p[2] + h]], rad, col, bias); }
    // presser foot: a flat slotted toe on the cloth, and its bar
    plate([[13, -6, 1.5], [15, -3, 3], [3, -2.2, 1.5], [-2, 0, 1.5], [3, 2.2, 1.5], [15, 3, 3], [13, 6, 1.5], [-7, 5, 1.5], [-10, 0, 1.5], [-7, -5, 1.5]], STEEL, -34);
    tube([[-8, -1.5, 3], [-9, -3, 22], [-7, -6, 46]], 2, STEEL, -6);
    // needle, needle bar and its clamp
    tube([[0, 0, bob - 1], [0, 0, bob + 25]], [.3, 1.1], STEEL, 2);
    tube([[0, 0, bob + 23], [0, 0, bob + 46]], 2.7, STEEL, 3);
    tube([[0, 0, bob + 24], [0, 0, bob + 29]], 3.9, STEEL, 4);
    tube([[1, 3, bob + 26.5], [2, 6.5, bob + 26.5]], 1.7, BRASS, 5);
    // the japanned iron: head, the long arched arm, pillar and lower limb
    tube([[0, -1, 45], [-1, -4, 57]], [6.5, 8], IRON, 8);
    tube([[-1, -4, 57], [-6, -18, 66], [-16, -31, 70], [-30, -40, 67], [-42, -44, 59], [-50, -45, 46], [-53, -44, 30], [-52, -43, 14]], [8, 7, 6.4, 6.4, 7, 8.5, 9.5, 10.5], IRON);
    tube([[-52, -43, 13], [-38, -36, 8], [-24, -22, 6], [-13, -12, 6], [-9, -7, 4]], [8.5, 6, 4.6, 3.6, 2], IRON, -18);
    disc([-52, -43, 8], 12.5, 3, IRON, -19);
    disc([-1, -4, 62], 5.6, 2.4, STEEL, 14); disc([-1, -4, 64.4], 1.8, 1.6, BRASS, 15);          // head cap and screw
    disc([-33, -41.5, 72], 3.6, 3, STEEL, 15); disc([-33, -41.5, 75], 1.4, 2, BRASS, 16);       // thread tension
    tube([[-4, -11, 70], [-10, -23, 74.5], [-19, -33, 76]], .55, BRASS, 16);                     // what is left of the gilt line
    // turned wooden grip
    tube([[-48, -45, 52], [-58, -50, 62], [-65, -53, 66], [-76, -55, 67], [-86, -57, 66], [-91, -58, 65]], [3.5, 4, 6.4, 7, 5.6, 3], WOOD, 2);
    tube([[-59, -50.4, 62.6], [-62, -52, 64.4]], 5.6, BRASS, 3); tube([[-90, -57.8, 65], [-93, -58.4, 64.6]], 3.4, BRASS, 3);
    // spoked hand wheel
    tube(arcPts(-52, -59, 36, 21, -turn, 40, 0, Math.PI * 2), 2.7, IRON, -3);
    tube(arcPts(-52, -60.5, 36, 21, -turn, 40, 0, Math.PI * 2), .8, STEEL, -2.9);
    for (var w = 0; w < 6; w++) tube([[-52, -59, 36], arcPts(-52, -59, 36, 20, -turn, 1, w * Math.PI / 3, w * Math.PI / 3)[0]], [2, 1.1], IRON, -4);
    tube([[-52, -52, 36], [-52, -63, 36]], 4, STEEL, -2);
    tube([arcPts(-52, -61, 36, 21, -turn, 1, 0, 0)[0], arcPts(-52, -71, 36, 21, -turn, 1, 0, 0)[0]], 2.2, WOOD, 6);
    // the reel of thread on its pin
    tube([[-24, -36, 66], [-24, -36, 97]], 1.1, STEEL, 17);
    disc([-24, -36, 72], 8.4, 2, WOOD, 18); tube([[-24, -36, 75], [-24, -36, 87]], 6.3, COTTON, 19); disc([-24, -36, 87], 8.4, 2, WOOD, 20);
    disc([-24, -36, 89.6], 2.8, .4, COTTON, 21); disc([-24, -36, 96], 1.6, 1.5, STEEL, 22);
    parts.sort(function (a, b) { return a.d - b.d; });
    g.save(); g.globalAlpha = alpha;
    // shadow on the cloth, closing as the machine comes down
    g.fillStyle = 'rgba(10,2,0,' + Math.max(.12, .34 - high * .002) + ')'; g.beginPath();
    shade.forEach(function (l) { for (var i = 0; i < l.length; i += 2) { g.moveTo(l[i].gx + l[i].r, l[i].gy); g.arc(l[i].gx, l[i].gy, l[i].r * 1.05, 0, 7); } });
    g.fill();
    parts.forEach(function (p) {
      if (p.poly) {
        g.beginPath(); p.poly.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q.x, q.y); }); g.closePath();
        var a = p.poly[9], b = p.poly[2], gr = g.createLinearGradient(a.x, a.y, b.x + 1, b.y + 1); gr.addColorStop(0, p.col[7]); gr.addColorStop(.45, p.col[3]); gr.addColorStop(1, p.col[6]);
        g.fillStyle = gr; g.fill(); g.lineWidth = .8; g.strokeStyle = p.col[0]; g.stroke(); return;
      }
      for (var n = 0; n < 9; n++) {   // dark rim first, then narrower and lighter toward the lamp
        var shrink = n === 0 ? 1 : n === 8 ? .11 : 1 - n * .105, off = Math.min(.5, n * .066);
        g.fillStyle = p.col[n]; g.beginPath();
        p.list.forEach(function (q) { var r = Math.max(.35, q.r * shrink) + (n === 0 ? .35 : 0), x = q.x - q.r * off, y = q.y - q.r * off; g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); });
        g.fill();
      }
    });
    // thread from spool through the guide to the needle
    var A = pr([-19, -34, 83]), B = pr([-33, -41.5, 76]), C = pr([1, -2, 63]), E = pr([0, 0, bob + 8]);
    g.strokeStyle = '#efe1bd'; g.lineWidth = 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(A.x, A.y); g.quadraticCurveTo((A.x + B.x) / 2, (A.y + B.y) / 2 + 4, B.x, B.y); g.quadraticCurveTo((B.x + C.x) / 2, (B.y + C.y) / 2 + 3, C.x, C.y); g.quadraticCurveTo(C.x + 4, C.y + 10, E.x, E.y); g.stroke();
    g.restore();
  }

  /* ---------- the timeline: one clock for eye and ear ---------- */
  var DROP = .9, LAND = .32, AWAY = .62;
  function sounds(T) {
    if (!snd) return;
    var h = snd.hit;
    h({ noise: 1, type: 'lowpass', f: 320, to: 110, q: .7, gain: .5, decay: .24, attack: .015, at: T.t0 + DROP * .66 });
    h({ f: 92, to: 46, gain: .3, decay: .2, attack: .01, at: T.t0 + DROP * .66 });
    T.beats.forEach(function (b, i) {
      var at = T.sew + b, v = .9 + .2 * Math.abs(Math.sin(i * 4.7)), gap = (T.beats[i + 1] || b + .14) - b;
      h({ f: 162 * (.95 + .1 * Math.abs(Math.sin(i * 2.3))), to: 118, type: 'triangle', gain: .3 * v, decay: .02, attack: .002, at: at });         // punch
      h({ noise: 1, f: 3100 * (.9 + .22 * Math.abs(Math.sin(i * 3.1))), q: 1.8, gain: .2 * v, decay: .009, attack: .001, at: at });              // the click of it
      h({ noise: 1, f: 1900, q: 3, gain: .06 * v, decay: .006, at: at + Math.min(.05, gap * .55) });                                              // the lighter return
      h({ noise: 1, type: 'lowpass', f: 170, q: .8, gain: .075, decay: Math.max(.05, gap * 1.5), attack: .012, at: at });                         // motor
      h({ f: 88 + 1.6 / gap * .5, type: 'sine', gain: .045, decay: gap * 1.4, attack: .012, at: at });
    });
    var end = T.sew + T.beats[T.beats.length - 1];
    h({ noise: 1, type: 'highpass', f: 5200, q: .8, gain: .22, decay: .018, at: end + .24 });
    h({ noise: 1, type: 'highpass', f: 4200, q: .8, gain: .3, decay: .025, at: end + .31 });
    h({ f: 3300, to: 2700, gain: .05, decay: .09, at: end + .31 });
  }
  function frame(t) {   // t: seconds since the press
    var T = run;
    clear();
    if (T.from && t < T.t0) { var o = t / T.t0, keep = face; face = T.from; mesh(function (u, v) { return S * .3 * o * o * (.5 + .9 * u) + S * .05 * o * Math.sin(u * 7 + v * 4); }, 1 - o * o); face = keep; return; }
    var p = clamp((t - T.t0) / DROP);
    if (p < 1) { mesh(falling(p), clamp(p * 6)); return; }
    flat();
    var b = t - T.sew, n = 0, len = T.beats.length, last = T.beats[len - 1];
    while (n < len && T.beats[n] <= b) n++;
    stitches(n);
    var arrive = clamp((t - (T.sew - LAND)) / LAND), leave = clamp((b - last - .36) / AWAY);
    if (arrive <= 0) return;
    var prev = n ? T.beats[n - 1] : 0, next = n < len ? T.beats[n] : last + .1, f = clamp((b - prev) / (next - prev));
    var dist = Math.min(n + (n < len && b > 0 ? f * f * (3 - 2 * f) : 0), len) * path.pitch, pt = where(dist), th = heading(dist);
    var down = n >= len || b < 0 ? 0 : Math.pow(Math.abs(Math.cos(f * Math.PI)), 1.6);   // in the cloth at each beat
    if (b - last > .3) {   // cut: two ends left standing
      var z = where(path.len);
      g.strokeStyle = '#f2e4c2'; g.lineWidth = 2; g.beginPath(); g.moveTo(z.x, z.y); g.quadraticCurveTo(z.x + 10, z.y - 2, z.x + 14, z.y + 9); g.moveTo(z.x, z.y); g.quadraticCurveTo(z.x + 6, z.y - 9, z.x + 17, z.y - 8); g.stroke();
    } else if (n >= len) { var z2 = where(path.len), q = clamp((b - last) / .3); g.strokeStyle = '#f2e4c2'; g.lineWidth = 2; g.beginPath(); g.moveTo(z2.x, z2.y); g.lineTo(z2.x + 24 * q, z2.y - 16 * q); g.stroke(); }
    if (leave < 1) {
      var e1 = 1 - (1 - arrive) * (1 - arrive), away = leave * leave;
      machine(pt.x - Math.cos(th) * 0 - away * M * .5, pt.y - away * M * .8, th, (1 - e1) * 90 + away * 130 + (b - last > .1 ? clamp((b - last - .1) * 5) * 14 : 0), down, (n + f) * .55, Math.min(clamp(arrive * 2.5), 1 - away));
    }
  }
  function tick(now) {
    if (!run) return;
    if (!root.isConnected) { stop(); return; }
    var t = (now - run.began) / 1000;
    frame(t);
    if (t >= run.end) { settle(); return; }
    raf = requestAnimationFrame(tick);
  }
  function stop() { cancelAnimationFrame(raf); run = null; if (snd) snd.stop(); }
  function settle() { stop(); clear(); flat(); stitches(path.n); var z = where(path.len); g.strokeStyle = '#f2e4c2'; g.lineWidth = 2; g.beginPath(); g.moveTo(z.x, z.y); g.quadraticCurveTo(z.x + 10, z.y - 2, z.x + 14, z.y + 9); g.moveTo(z.x, z.y); g.quadraticCurveTo(z.x + 6, z.y - 9, z.x + 17, z.y - 8); g.stroke(); root.classList.add(P + '-done'); }

  /* ---------- pressing ---------- */
  var asked = 0;
  function lay(i, quiet) {
    if (i === at && !quiet) return;
    var from = at != null && face ? face : null, mine = ++asked;
    closeCard(true); stop(); at = i; lift = liftTo = 0; root.classList.remove(P + '-done');
    var b = d.blocks[i];
    root.classList.add(P + '-down'); sewn.hidden = false; nameTag.hidden = false; tray.hidden = false; hint.hidden = true; quilt.setAttribute('inert', '');
    sewn.setAttribute('aria-label', d.open + ': ' + b.page); sewn.setAttribute('aria-expanded', 'false'); nameTag.innerHTML = link(b.page);
    tray.querySelectorAll('[data-lay]').forEach(function (m) { m.setAttribute('aria-pressed', +m.getAttribute('data-lay') === i); });
    if (!quiet) { sewn.focus({ preventScroll: true }); if (snd && !t.calm) snd.hit({ gain: .0002, f: 60, decay: .01 }); }
    image(i).ready.then(function () {
      if (mine !== asked || at !== i) return;
      measure(); face = makeFace(i);
      var m = image(i);
      if (!m.naturalWidth) m.addEventListener('load', function () { if (at === i && mine === asked) { face = makeFace(i); if (!run) { clear(); settle(); } } });
      if (quiet || t.calm) { settle(); if (d.frame != null) hold(d.frame); root.setAttribute('data-laid', i); return; }
      var T = { from: from, t0: from ? .36 : 0, beats: beats() };
      T.sew = T.t0 + DROP + LAND; T.end = T.sew + T.beats[T.beats.length - 1] + .36 + AWAY;
      T.began = performance.now(); run = T; sounds(T); raf = requestAnimationFrame(tick);
    });
  }
  // for the proof pictures: one moment of the timeline, held still
  function hold(x) {
    var T = { from: null, t0: 0, beats: beats() }; T.sew = DROP + LAND; run = T; root.classList.remove(P + '-done');
    var at2 = x.drop != null ? x.drop * DROP : T.sew + (x.corner != null ? T.beats[Math.round(path.corners[x.corner] / path.pitch) - 1] + .004 : x.t);
    frame(at2); run = null;
  }
  function putAway() {
    if (at == null) return;
    var i = at; closeCard(true); stop(); asked++; at = null; face = null; clear(); root.classList.remove(P + '-down', P + '-done');
    sewn.hidden = true; nameTag.hidden = true; tray.hidden = true; hint.hidden = false; quilt.removeAttribute('inert');
    quilt.querySelector('[data-lay="' + i + '"]').focus({ preventScroll: true });
  }
  // the right edge lifts a little under the pointer
  function raise(to) {
    if (run || !face || t.calm || !card.hidden) return;
    liftTo = to; cancelAnimationFrame(liftRaf);
    (function step() {
      if (run || !face) return;
      lift += (liftTo - lift) * .28; if (Math.abs(liftTo - lift) < .02) lift = liftTo;
      if (!lift) { settle(); return; }
      clear(); mesh(function (u, v) { return lift * S * .045 * Math.pow(u, 6) * (.55 + .45 * Math.sin(v * Math.PI)); }, 1);
      var m = M + S * .5; g.save(); g.beginPath(); g.rect(0, 0, m, S + 2 * M); g.clip(); stitches(path.n); g.restore();
      g.save(); g.beginPath(); g.rect(m, 0, m + M, S + 2 * M); g.clip(); g.translate(0, -lift * 2.5); stitches(path.n); g.restore();
      if (lift !== liftTo) liftRaf = requestAnimationFrame(step);
    })();
  }
  sewn.addEventListener('pointerenter', function () { raise(1); });
  sewn.addEventListener('pointerleave', function () { raise(0); });

  /* ---------- the card ---------- */
  function openCard(quiet) {
    var b = d.blocks[at];
    if (run) settle(); cancelAnimationFrame(liftRaf); lift = 0; settle();
    var ties = d.ties.filter(function (x) { return x.a === at || x.b === at; });
    card.innerHTML = '<div class="' + P + '-paper"><button type="button" class="' + P + '-close" aria-label="' + e(d.close) + '">\u00d7</button>' +
      '<div class="' + P + '-cardname" role="heading" aria-level="2">' + link(b.page) + '</div>' + b.words.map(function (w) { return '<p>' + e(w) + '</p>'; }).join('') +
      '<div class="' + P + '-tied" role="heading" aria-level="3">' + e(d.tied) + '</div><ul>' + ties.map(function (x) {
        var n = x.a === at ? x.b : x.a, o = d.blocks[n];
        return '<li><button type="button" class="' + P + '-swatch" data-lay="' + n + '" style="' + cut(o) + '" aria-label="' + e(d.lay + ': ' + o.page) + '"></button><div><p class="' + P + '-to">' + link(o.page) + '</p><p>' + e(x.words) + '</p><p class="' + P + '-from">' + link(x.page) + '</p></div></li>';
      }).join('') + '</ul></div><div class="' + P + '-pocket" aria-hidden="true"></div>' + pin('cardpin', '#27201d');
    card.setAttribute('aria-label', b.page);
    card.hidden = false; sewn.setAttribute('aria-expanded', 'true'); root.classList.add(P + '-open');
    place();
    card.querySelector('.' + P + '-paper').scrollTop = 0;
    if (!quiet) card.focus({ preventScroll: true });
  }
  function closeCard(quiet) {
    if (card.hidden) return;
    card.hidden = true; sewn.setAttribute('aria-expanded', 'false'); root.classList.remove(P + '-open'); nameTag.style.cssText = '';
    if (!quiet) sewn.focus({ preventScroll: true });
  }
  // beside the stitched frame when there is room there; otherwise on the quilt, inside the frame
  function place() {
    if (card.hidden) return;
    var view = root.closest('.markdown-preview-view'), sizer = root.closest('.markdown-preview-sizer'), r = root.getBoundingClientRect(), b = bed.getBoundingClientRect();
    var room = view && sizer ? view.getBoundingClientRect().left + view.clientWidth - sizer.getBoundingClientRect().right : 0;
    var top = b.top - r.top, w = b.width, h = b.height, st = card.style, mode;
    nameTag.style.cssText = '';
    if (room >= 296) {
      mode = 'beside'; var cw = Math.min(380, room - 26);
      st.left = (sizer.getBoundingClientRect().right - r.left + 13) + 'px'; st.width = cw + 'px'; st.top = top + 'px'; st.height = h + 'px';
    } else if (w >= 520) {
      mode = 'over'; var ow = Math.round(Math.min(360, w * .53)), pad = Math.round(w * .068);
      st.left = (b.left - r.left + w - ow - pad) + 'px'; st.width = ow + 'px'; st.top = (top + pad) + 'px'; st.height = (h - 2 * pad) + 'px';
      nameTag.style.right = (ow + pad) + 'px';
    } else {
      mode = 'under'; st.left = (b.left - r.left + 6) + 'px'; st.width = (w - 12) + 'px'; var foot = tray.parentNode.getBoundingClientRect().bottom - b.top;   // down to the end of the tape, never part way over the credits
      st.top = (top + h * .28) + 'px'; st.height = (foot - h * .28) + 'px';
      nameTag.style.bottom = '72%';
    }
    card.className = P + '-card ' + P + '-' + mode + (t.calm ? '' : ' ' + P + '-slide');
  }

  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link'), b = ev.target.closest('[data-lay]');
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); } }
    else if (b) lay(+b.getAttribute('data-lay'));
    else if (ev.target.closest('.' + P + '-sewn')) { if (card.hidden) openCard(); else closeCard(); }
    else if (ev.target.closest('.' + P + '-close')) closeCard();
    else if (ev.target.closest('.' + P + '-fold')) putAway();
  });
  root.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || at == null) return;
    ev.preventDefault(); ev.stopPropagation();
    if (!card.hidden) closeCard(); else putAway();
  });
  quilt.addEventListener('pointerenter', function () { d.blocks.forEach(function (b, i) { image(i); }); }, { once: true });
  if (window.ResizeObserver) {
    var was = 0, seen = false;
    new ResizeObserver(function () {
      var w = bed.clientWidth; if (!w) return;
      if (was && Math.abs(w - was) > 1 && at != null && face) { stop(); measure(); face = makeFace(at); settle(); }
      was = w; place();
      var view = root.closest('.markdown-preview-view'); if (view && !seen) { seen = true; new ResizeObserver(place).observe(view); }
    }).observe(root);
  }
  if (d.show != null) {
    lay(d.show, true);
    if (d.card) image(d.show).ready.then(function () { setTimeout(function () { openCard(true); }, 50); });
  }
};

/* field-ethics: a fitted case of standards. The twelve subjects are twelve turned weights in a velvet tray.
   A weight lifted out rests on the leather of the lid; two side by side show how they bear on each other. */
KPiece.kinds['field-ethics'] = function (root, d, t) {
  var P = 'fet', e = t.esc, W = d.weights, N = W.length;
  var slot = (d.show || d.open).slice(), older = 0, last = slot[1] != null ? slot[1] : slot[0];
  while (slot.length < 2) slot.push(null);
  function link(page, text) { return '<a class="internal-link" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  root.className = 'kpc kpc-field-ethics';

  // ---- materials, drawn once and the same every time ----
  var seed = 7; function r() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function noise(x, y, px, py) {   // smooth value noise, 0..1; with a period given it tiles without a seam
    function h(a, b) { if (px) a %= px; if (py) b %= py; var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  }
  function paint(w, h, fn) {
    var c = canvas(w, h), x = c.getContext('2d'); if (!x) return 'none';
    var im = x.createImageData(w, h), p = im.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var o = fn(i, j), k = (j * w + i) * 4; p[k] = o[0]; p[k + 1] = o[1]; p[k + 2] = o[2]; p[k + 3] = o.length > 3 ? o[3] : 255; }
    x.putImageData(im, 0, 0); return 'url(' + c.toDataURL() + ')';
  }
  // a turned weight seen from above: chamfered rim, engraved shoulder, raised knob, lit from the upper left
  function weight(metal, n) {
    var S = 320, R = S / 2 - 1, L = [-.5, -.62, .6], K = .35, ox = n * 17.3, oy = n * 5.9, rings = [];
    for (var q = 0; q < 400; q++) rings.push(r() - .5);
    function z(a) {   // height across the radius
      if (a > .93) return .09 - (a - .93) / .07 * .085;
      if (a > K) { var g = 0; [.875, .405].forEach(function (m) { var u = Math.abs(a - m) / .014; if (u < 1) g = Math.max(g, (1 - u * u) * .012); }); return .09 - g; }
      if (a > K - .07) { var v = (K - a) / .07; return .09 + .11 * Math.sqrt(1 - (1 - v) * (1 - v)); }
      return .2 + .035 * (1 - a * a / ((K - .07) * (K - .07))) - (a < .035 ? .022 : 0);
    }
    return paint(S, S, function (i, j) {
      var x = (i - S / 2 + .5) / R, y = (j - S / 2 + .5) / R, a = Math.sqrt(x * x + y * y) || 1e-4;
      var cover = Math.min(1, Math.max(0, (1 - a) * R + .5)); if (!cover) return [0, 0, 0, 0];
      var dz = (z(Math.min(1, a + .004)) - z(a - .004)) / .008, nx = -dz * x / a, ny = -dz * y / a, l = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= l; ny /= l; var nz = 1 / l;
      var lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      var hx = L[0], hy = L[1], hz = L[2] + 1, hl = Math.sqrt(hx * hx + hy * hy + hz * hz);
      var spec = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 26) * .5;
      var az = Math.atan2(y, x), bow = Math.pow(Math.abs(Math.cos(az + 2.25)), 5) * .17 * Math.min(1, a * 3) - Math.pow(Math.abs(Math.sin(az + 2.25)), 4) * .07;
      var turn = rings[Math.floor(a * 380)] * .085 + rings[Math.floor(a * 90)] * .06;
      var pat = noise(x * 2.6 + ox, y * 2.6 + oy), fine = noise(x * 11 + oy, y * 11 + ox);
      var tone = .46 + .66 * lam + bow + turn - Math.max(0, pat - .52) * .5 - (fine - .5) * .09;
      // shadow the knob throws across the shoulder
      if (a > K) { var sx = x - .075, sy = y - .09, s = Math.sqrt(sx * sx + sy * sy); tone *= 1 - .42 * Math.min(1, Math.max(0, (K + .04 - s) / .08)); }
      if (Math.abs(a - .875) < .012 || Math.abs(a - .405) < .012) tone *= .74;
      tone *= 1 - .22 * Math.max(0, (a - .975) / .025);
      var dull = Math.max(0, pat - .6) * 1.3;   // brown-green tarnish in places
      return [metal[0] * tone * (1 - dull * .22) + spec * 120, metal[1] * tone * (1 - dull * .08) + spec * 102, metal[2] * tone + spec * 70, 255 * cover];
    });
  }
  var BRASS = [172, 141, 86], BRONZE = [164, 122, 82];
  var tex = W.map(function (w, i) { return weight((i + Math.floor(i / 6)) % 2 ? BRONZE : BRASS, i); });
  var wood = paint(640, 256, function (i, j) {
    var warp = noise(i / 160, j / 64, 4, 4) * 26 + noise(i / 40, j / 16, 16, 16) * 5, y = j + warp;
    var g = noise(i / 320, y / 3.2, 2, 80), h = noise(i / 80, y / 12.8, 8, 20), f = noise(i / 3.2, j / 1.6, 200, 160);
    var v = .62 + g * .5 + h * .3 + (f - .5) * .12;
    return [70 * v, 31 * v, 19 * v];
  });
  var velvet = paint(240, 240, function (i, j) { var v = 1 + (r() - .5) * .34 + (noise(i / 30, j / 30, 8, 8) - .5) * .34; return [58 * v, 22 * v, 30 * v]; });
  var hide = paint(336, 336, function (i, j) {
    var a = noise(i / 4.2, j / 4.2, 80, 80), b = noise(i / 4.2 + .35, j / 4.2 + .35, 80, 80), c = noise(i / 56, j / 56, 6, 6);
    var v = .9 + (a - b) * .55 + (c - .5) * .24;
    return [37 * v, 50 * v, 40 * v];
  });
  [['wood', wood], ['velvet', velvet], ['hide', hide]].forEach(function (m) { root.style.setProperty('--' + m[0], m[1]); });
  tex.forEach(function (u, i) { root.style.setProperty('--m' + i, u); });

  // ---- the weight, with its name engraved round the shoulder ----
  function face(i) {
    var a = W[i].arc;
    function arc(id, rad, sweep) { return '<path id="' + id + '" d="M' + (66 - rad) + ' 66A' + rad + ' ' + rad + ' 0 0 ' + sweep + ' ' + (66 + rad) + ' 66"/>'; }
    var u = 'fet-' + i + '-' + (face.n = (face.n || 0) + 1) + '-' + d.uid;
    function text(id, s) { return '<text class="fet-hi" transform="translate(.7 .9)"><textPath href="#' + u + id + '" startOffset="50%">' + e(s) + '</textPath></text><text class="fet-cut"><textPath href="#' + u + id + '" startOffset="50%">' + e(s) + '</textPath></text>'; }
    return '<span class="fet-w" style="background-image:var(--m' + i + ')"><svg viewBox="0 0 132 132" aria-hidden="true"><defs>' + arc(u + 't', 40, 1) + arc(u + 'b', 52, 0) + '</defs>' + text('t', a[0]) + (a[1] ? text('b', a[1]) : '') + '</svg></span>';
  }
  d.uid = Math.floor(Math.random() * 1e6);

  root.innerHTML = '<div class="fet-top"><p>' + link(d.up) + '</p><div class="fet-title" role="heading" aria-level="1">' + e(d.title) + '</div><p class="fet-lead">' + e(d.lead) + '</p></div>' +
    '<div class="fet-wrap"><div class="fet-clip"><div class="fet-case">' +
      '<div class="fet-lid"><i class="fet-edge" aria-hidden="true"></i><i class="fet-outer" aria-hidden="true"></i><div class="fet-hide"><div class="fet-places"><div class="fet-place"></div><div class="fet-place"></div></div>' +
        '<div class="fet-slip" aria-live="polite"><p></p></div></div></div>' +
      '<div class="fet-hinges" aria-hidden="true"><i></i><i></i></div>' +
      '<div class="fet-base"><div class="fet-tray">' + W.map(function (w, i) {
          return '<div class="fet-hollow"><button type="button" class="fet-take" data-w="' + i + '" aria-label="' + e(w.page) + '">' + face(i) + '</button><span class="fet-left" aria-hidden="true">' + e(w.page) + '</span></div>'; }).join('') + '</div>' +
        '<div class="fet-card">' + W.map(function (w) { return link(w.page); }).join('') + '</div></div>' +
    '</div>' +
    '<div class="fet-stage" aria-hidden="true"><div class="fet-slab"><div class="fet-slabtop"></div><div class="fet-slabfront"></div></div><div class="fet-scale"></div></div></div>' +
    '<button type="button" class="fet-clasp" aria-label="' + e(d.shut) + '"><i></i></button></div>';
  var lid = root.querySelector('.fet-lid'), places = root.querySelectorAll('.fet-place'), slip = root.querySelector('.fet-slip'),
    takes = root.querySelectorAll('.fet-take');
  function pair(a, b) { if (a == null || b == null) return ''; for (var i = 0; i < d.pairs.length; i++) { var p = d.pairs[i]; if ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) return p[2]; } return ''; }
  function show(fresh) {
    var both = slot[0] != null && slot[1] != null;
    lid.classList.toggle('fet-two', both);
    places.forEach(function (el, k) {
      var i = slot[k];
      if (el.getAttribute('data-has') !== String(i)) {
        el.setAttribute('data-has', i);
        el.innerHTML = i == null ? '<span class="fet-ring" aria-hidden="true"></span>' :
          '<button type="button" class="fet-back" data-w="' + i + '" aria-label="' + e(d.back + ' ' + W[i].page) + '">' + face(i) + '</button><div class="fet-name" role="heading" aria-level="2">' + link(W[i].page) + '</div>' +
          W[i].words.map(function (s) { return '<p>' + e(s) + '</p>'; }).join('');
        if (i != null && i === fresh && !t.calm) el.classList.remove('fet-new'), void el.offsetWidth, el.classList.add('fet-new');
      }
    });
    var s = pair(slot[0], slot[1]);
    slip.firstChild.textContent = s; slip.classList.toggle('fet-blank', !s);
    takes.forEach(function (b, i) {
      var out = slot.indexOf(i) >= 0;
      b.parentNode.classList.toggle('fet-out', out);
      b.parentNode.classList.toggle('fet-near', !out && !!pair(last, i));
      b.setAttribute('aria-pressed', out);
    });
  }
  function put(i, k) {   // lift weight i on to the lid, into place k if one is named
    var at = slot.indexOf(i);
    if (at >= 0) { if (k != null && k !== at) { slot[at] = slot[k]; slot[k] = i; } last = i; show(); return; }
    if (k == null) k = slot[0] == null ? 0 : slot[1] == null ? 1 : older;
    slot[k] = i; older = 1 - k; last = i; show(i);
  }
  function back(i) {
    var at = slot.indexOf(i); if (at < 0) return;
    slot[at] = null; older = at; last = slot[1 - at] != null ? slot[1 - at] : null; show();
  }

  // ---- working it: press, drag, keys ----
  var drag = null, swallow = 0;
  root.addEventListener('pointerdown', function (ev) {
    var b = ev.target.closest('.fet-take,.fet-back'); if (!b || ev.button) return;
    var i = +b.getAttribute('data-w'); if (b.classList.contains('fet-take') && slot.indexOf(i) >= 0) return;
    drag = { i: i, x: ev.clientX, y: ev.clientY, el: b, lid: b.classList.contains('fet-back'), ghost: null };
    try { b.setPointerCapture(ev.pointerId); } catch (z) {}
  });
  root.addEventListener('pointermove', function (ev) {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.abs(ev.clientX - drag.x) + Math.abs(ev.clientY - drag.y) < 7) return;
      var g = document.createElement('div'); g.className = 'fet-ghost'; g.innerHTML = face(drag.i); root.appendChild(g); drag.ghost = g; drag.el.classList.add('fet-lifting');
    }
    var box = root.getBoundingClientRect(), k = box.width / root.offsetWidth || 1;
    drag.ghost.style.transform = 'translate(' + ((ev.clientX - box.left) / k - 66) + 'px,' + ((ev.clientY - box.top) / k - 66) + 'px)';
  });
  function drop(ev) {
    var g = drag; if (!g) return; drag = null;
    if (!g.ghost) return;
    g.ghost.remove(); g.el.classList.remove('fet-lifting'); swallow = Date.now();
    if (ev.type !== 'pointerup') return;
    var b = lid.getBoundingClientRect(), x = ev.clientX, y = ev.clientY;
    if (x > b.left && x < b.right && y > b.top && y < b.bottom) {
      var q = places[1].getBoundingClientRect();
      put(g.i, y > q.bottom ? null : (q.left > places[0].getBoundingClientRect().left + 20 ? x >= q.left : y >= q.top) ? 1 : 0);
    } else if (g.lid) back(g.i);
  }
  root.addEventListener('pointerup', drop); root.addEventListener('pointercancel', drop);
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link'), b = ev.target.closest('.fet-take,.fet-back');
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); return; }
    if (!b || (ev.detail && Date.now() - swallow < 250)) return;
    var i = +b.getAttribute('data-w');
    if (slot.indexOf(i) >= 0) { var had = b.classList.contains('fet-back'); back(i); if (had) takes[i].focus({ preventScroll: true }); } else put(i);
  });
  root.addEventListener('keydown', function (ev) {
    var b = ev.target.closest('.fet-take'); if (!b) return;
    var cols = getComputedStyle(root.querySelector('.fet-tray')).gridTemplateColumns.split(' ').length, i = +b.getAttribute('data-w');
    var n = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: N - 1 }[ev.key];
    if (n != null && takes[n]) { ev.preventDefault(); ev.stopPropagation(); takes[n].focus({ preventScroll: true }); }
  });

  // ---- the clasp: the case shuts, is laid on its side, and becomes the foot of a balance ----
  var wrap = root.querySelector('.fet-wrap'), box = root.querySelector('.fet-case'), base = root.querySelector('.fet-base'), stage = root.querySelector('.fet-stage'),
    slab = root.querySelector('.fet-slab'), sTop = root.querySelector('.fet-slabtop'), sFront = root.querySelector('.fet-slabfront'), scale = root.querySelector('.fet-scale'),
    clasp = root.querySelector('.fet-clasp'), run = null, snd = KPiece.sound;
  if (snd) snd.toggle(root.querySelector('.fet-top'));
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function span(t, a, b) { return clamp((t - a) / (b - a)); }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function out(x) { return 1 - Math.pow(1 - x, 3); }
  // made on the spot and timed with the movement: brass, padded wood, chain, bronze
  function sounds(still) {
    if (!snd) return;
    function rub(at, f, q, gain, decay, type, to, attack) { at = at > LEAD ? at - LEAD : at; snd.hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
    function ring(at, f, gain, decay, to) { at = at > LEAD ? at - LEAD : at; snd.hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
    function clasped(at) { rub(at, 3400, 3, .16, .022); ring(at + .004, 1850, .05, .035); rub(at + .045, 2500, 4, .09, .018); }
    function clink(at, f) { rub(at, 4200, 2, .07, .012); ring(at, f, .085, .24); ring(at, f * 2.71, .04, .15); ring(at, f * 4.2, .018, .08); ring(at, f * .31, .07, .07); }
    function seat(at) { ring(at, 150, .2, .15, 90); rub(at, 1800, 1.4, .09, .04); ring(at + .006, 1460, .045, .3); ring(at + .006, 3320, .018, .18); }
    if (still) { seat(0); clink(.18, 820); clink(.36, 740); return; }
    clasped(0);
    rub(.02, 260, 1.2, .035, .7, 'bandpass', 420, .35);                                 // the hinges taking the weight
    ring(1.04, 118, .34, .2, 66); rub(1.04, 520, .8, .2, .11, 'lowpass');               // the lid meets the case
    clasped(1.2);
    rub(1.26, 420, .9, .075, .62, 'bandpass', 250, .18); rub(1.34, 900, 2, .022, .5, 'bandpass', 600, .2); ring(2.0, 170, .2, .13, 105); rub(2.0, 700, 1, .09, .06, 'lowpass');
    seat(2.54);
    [2.6, 2.63, 2.67, 2.72, 2.79, 2.81, 2.86, 2.93, 3.02, 3.05, 3.12, 3.22].forEach(function (at, k) { rub(at, 5200 + (k * 977 % 2300), 7, .06 - k * .0035, .014); });
    clink(2.76, 820); if (run.g.pair[1] != null) clink(2.98, 740);
    [.41, .82, 1.23].forEach(function (x, k) { rub(2.74 + x, 6200, 9, .03 - k * .009, .008); });   // the pointer passes the middle
  }
  function chosen() { var s = slot.filter(function (i) { return i != null; }); return s.length === 2 ? s : s.length ? [s[0], null] : d.scale.slice(); }
  function leads(p) {   // two weights open the page where they meet; one opens its own; an untouched case opens the page on deciding
    if (p[1] == null) return W[p[0]].page;
    if (slot[0] == null && slot[1] == null) return d.opens;
    return d.meets[Math.min(p[0], p[1]) + '-' + Math.max(p[0], p[1])] || d.opens;
  }
  var ready = null;
  function prepare() {   // the balance is built while the pointer is on its way, so the lid can fall the moment the clasp is pressed
    if (run) return; var k = chosen().join() + ':' + box.offsetWidth + ':' + box.offsetHeight;
    if (!ready || ready.k !== k) { ready = { k: k, g: setup() }; if (snd && snd.warm) snd.warm(); }
    return ready.g;
  }
  function setup() {   // measure the open case and make the instrument to fit it
    var Wd = box.offsetWidth, H = box.offsetHeight, narrow = Wd < 620;
    var g = { pair: chosen(), W: Wd, H: H, T: narrow ? 78 : 108, lidH: lid.offsetHeight, baseH: base.offsetHeight, baseY: base.offsetTop, gap: base.offsetTop - lid.offsetHeight };
    g.edge = H - g.T - (narrow ? 40 : 46);                  // where the front edge of the lying case comes to rest
    g.strip = Math.min(130, g.baseH * .17);                 // how much of its top is then seen
    g.foot = g.edge - g.strip * .5;
    g.cx = Wd / 2;
    g.B = Math.min(300, Wd * (narrow ? .25 : .262)); g.Rp = Math.min(132, Wd * (narrow ? .215 : .228)); g.Dw = g.Rp * 1.46;
    g.L = narrow ? 215 : 268; g.P = g.L + (narrow ? 86 : 118);
    g.pivot = g.foot - g.P;
    sTop.style.height = g.baseH + 'px'; sFront.style.height = g.T + 'px';
    slab.style.cssText = 'top:' + g.baseY + 'px;width:' + Wd + 'px;height:' + g.baseH + 'px';
    stage.style.perspectiveOrigin = '50% ' + (g.edge - 260) + 'px';
    box.style.perspectiveOrigin = '50% ' + g.lidH + 'px';
    g.lift = g.edge + g.T * .5 - (clasp.offsetTop + clasp.offsetHeight / 2);     // the clasp rides to the seam of the lying case
    draw(g, narrow);
    return g;
  }
  function draw(g, narrow) {
    var id = 'fets' + d.uid, o = [], cx = g.cx, py = g.pivot, Rp = g.Rp, ry = Rp * .3, r = g.Dw / 2;
    function grad(n, x2, y2, stops) { return '<linearGradient id="' + id + n + '" x1="0" y1="0" x2="' + x2 + '" y2="' + y2 + '">' + stops.map(function (c, k) { return '<stop offset="' + k / (stops.length - 1) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; }
    function u(n) { return 'url(#' + id + n + ')'; }
    function turned(y, w, h) { return '<rect x="' + (cx - w / 2) + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + h / 2.6 + '" fill="' + u('c') + '" stroke="#241806" stroke-width=".8"/>' +
      '<path d="M' + (cx - w / 2 + 3) + ' ' + (y + 1.4) + 'h' + (w - 6) + '" stroke="rgba(255,240,200,.5)" stroke-width="1" fill="none"/>'; }
    function chain(x1, y1, x2, y2) { var p = 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2;
      return '<path class="fet-ch0" d="' + p + '"/><path class="fet-ch1" d="' + p + '"/><path class="fet-ch2" d="' + p + '"/>'; }
    function disc(dy, rx, rh, fill, line) { return '<ellipse cx="' + cx + '" cy="' + (g.foot - dy) + '" rx="' + rx + '" ry="' + rh + '" fill="' + fill + '" stroke="' + (line || '#2a1c08') + '"/>'; }
    o.push('<svg width="' + g.W + '" height="' + g.H + '" viewBox="0 0 ' + g.W + ' ' + g.H + '"><defs>' +
      grad('c', 1, 0, ['#3a2a10', '#8a6b35', '#f0d99e', '#b39252', '#6b5027', '#a8884c', '#2e200a']) +
      grad('v', 0, 1, ['#f1dca4', '#bd9c5a', '#7a5d2d', '#b0904f', '#3d2c10']) +
      grad('p', 1, 1, ['#f3e0aa', '#a98a4c', '#d9bd7c', '#6f542a', '#ab8d52']) +
      grad('s', 1, 0, ['#2b1c0a', '#8c6a38', '#c9a562', '#77592b', '#241705']) +
      '<radialGradient id="' + id + 'sh"><stop offset="0" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>' +
      '<ellipse class="fet-shade" cx="' + (cx + 14) + '" cy="' + (g.foot + 6) + '" rx="' + (narrow ? 110 : 170) + '" ry="' + (narrow ? 20 : 28) + '" fill="url(#' + id + 'sh)"/><g class="fet-inst">');
    // foot and pillar
    var f = narrow ? .72 : 1;
    o.push(disc(0, 92 * f, 17 * f, u('s')) + disc(8 * f, 92 * f, 17 * f, u('p')) + disc(9 * f, 74 * f, 12 * f, 'none', 'rgba(50,34,8,.65)') + disc(18 * f, 48 * f, 10 * f, u('s')) + disc(23 * f, 48 * f, 10 * f, u('p')));
    var top = py + 16, bot = g.foot - 24 * f;
    o.push('<path d="M' + (cx - 7) + ' ' + top + 'L' + (cx + 7) + ' ' + top + 'L' + (cx + 13 * f) + ' ' + bot + 'L' + (cx - 13 * f) + ' ' + bot + 'Z" fill="' + u('c') + '" stroke="#241806" stroke-width=".8"/>' +
      turned(bot - 14, 44 * f, 14) + turned(bot - 24, 30 * f, 9) + turned(py + g.P * .42, 27, 8) + turned(py + g.P * .42 + 10, 20, 5) + turned(top + 18, 24, 9) + turned(top + 6, 18, 6));
    // the small arc the pointer reads against
    var R = narrow ? 78 : 104, ticks = '';
    function at(rad, deg) { var a = (deg - 90) * Math.PI / 180; return (cx + rad * Math.cos(a)) + ' ' + (py + rad * Math.sin(a)); }
    for (var k = -10; k <= 10; k++) ticks += 'M' + at(R - 3, k * 2.2) + 'L' + at(R - 3 - (k % 5 ? 5 : 10), k * 2.2);
    o.push('<path d="M' + (cx - 5) + ' ' + py + 'L' + at(R - 14, -22) + 'M' + (cx + 5) + ' ' + py + 'L' + at(R - 14, 22) + '" stroke="#80622f" stroke-width="2.4"/>' +
      '<path d="M' + at(R + 6, -26) + 'A' + (R + 6) + ' ' + (R + 6) + ' 0 0 1 ' + at(R + 6, 26) + 'L' + at(R - 17, 26) + 'A' + (R - 17) + ' ' + (R - 17) + ' 0 0 0 ' + at(R - 17, -26) + 'Z" fill="' + u('p') + '" stroke="#2a1c08" stroke-width="1.2"/><path d="' + ticks + '" stroke="#24180a" stroke-width="1.3"/>');
    // beam with its pointer, turning on the knife edge
    var B = g.B;
    function half(s) { return 'M' + cx + ' ' + (py - 12) + 'C' + (cx + s * B * .3) + ' ' + (py - 11) + ' ' + (cx + s * B * .6) + ' ' + (py - 4) + ' ' + (cx + s * (B - 8)) + ' ' + (py - 4) + 'L' + (cx + s * (B - 8)) + ' ' + (py + 4) + 'C' + (cx + s * B * .6) + ' ' + (py + 5) + ' ' + (cx + s * B * .3) + ' ' + (py + 12) + ' ' + cx + ' ' + (py + 12) + 'Z'; }
    var beam = '<g class="fet-beam"><path d="M' + (cx - 2.8) + ' ' + py + 'L' + (cx - .8) + ' ' + (py - R + 9) + 'L' + (cx + .8) + ' ' + (py - R + 9) + 'L' + (cx + 2.8) + ' ' + py + 'Z" fill="#161009" stroke="#8a6b35" stroke-width=".5"/>' +
      '<path d="' + half(-1) + half(1) + '" fill="' + u('v') + '" stroke="#2a1c08" stroke-width=".9"/><path d="M' + (cx - B + 16) + ' ' + py + 'H' + (cx + B - 16) + '" stroke="rgba(58,40,10,.6)" stroke-width="1.4"/>';
    [-1, 1].forEach(function (s) { beam += '<circle cx="' + (cx + s * B) + '" cy="' + py + '" r="9" fill="' + u('p') + '" stroke="#2a1c08"/><circle cx="' + (cx + s * B) + '" cy="' + py + '" r="3" fill="#2a1c08"/>'; });
    o.push(beam + '</g><circle cx="' + cx + '" cy="' + py + '" r="15" fill="' + u('p') + '" stroke="#2a1c08"/><circle cx="' + cx + '" cy="' + py + '" r="10" fill="none" stroke="rgba(50,34,8,.6)"/>' +
      '<path d="M' + (cx - 6) + ' ' + (py - 4) + 'h12L' + cx + ' ' + (py + 6) + 'Z" fill="#8e9094" stroke="#23252a"/>' + turned(py + 15, 30, 8));
    // the pans, hung from a ring at each end
    g.pair.forEach(function (wi, n) {
      var L = g.L, th = g.Dw * .17, k = g.Dw / 132, sq = .68, h = r * sq, cyw = L + ry * .28 - th - h * .5, uid = id + 'w' + n, a = wi == null ? null : W[wi].arc;
      var p = '<g class="fet-pan"><circle cx="0" cy="12" r="6" fill="none" stroke="#b79a5e" stroke-width="2.6"/>' + chain(0, 18, 0, L - ry) + chain(0, 18, -Rp + 4, L) + chain(0, 18, Rp - 4, L) +
        '<path d="M' + -Rp + ' ' + L + 'C' + -Rp * .82 + ' ' + (L + Rp * .5) + ' ' + Rp * .82 + ' ' + (L + Rp * .5) + ' ' + Rp + ' ' + L + 'Z" fill="' + u('s') + '" stroke="#1c1205"/>' +
        '<ellipse cx="0" cy="' + L + '" rx="' + Rp + '" ry="' + ry + '" fill="' + u('p') + '" stroke="#3a2a10" stroke-width="1.4"/>' +
        '<ellipse cx="0" cy="' + (L + 2) + '" rx="' + (Rp - 9) + '" ry="' + (ry - 4) + '" fill="rgba(52,36,10,.38)" stroke="rgba(255,236,190,.45)"/>';
      if (wi == null) { o.push(p + '<g class="fet-load"></g></g>'); return; }
      // the weight: a squat cylinder, its engraved head tipped a little toward the reader
      function arcp(i2, rad, sweep) { return '<path id="' + uid + i2 + '" d="M' + (66 - rad) + ' 66A' + rad + ' ' + rad + ' 0 0 ' + sweep + ' ' + (66 + rad) + ' 66" fill="none"/>'; }
      function txt(i2, str) { return '<text class="fet-hi" transform="translate(.7 1)"><textPath href="#' + uid + i2 + '" startOffset="50%">' + e(str) + '</textPath></text><text class="fet-cut"><textPath href="#' + uid + i2 + '" startOffset="50%">' + e(str) + '</textPath></text>'; }
      var metal = (wi + Math.floor(wi / 6)) % 2 ? ['#2c1a0c', '#8a6036', '#b88a55', '#5d3d20', '#1f1206'] : ['#2e210d', '#8e7240', '#c4a466', '#5f4a22', '#1f1505'];
      o.push(p + '<g class="fet-load"><defs>' + grad('m' + n, 1, 0, metal) + arcp('t', 40, 1) + arcp('b', 52, 0) + '</defs>' +
        '<ellipse cx="8" cy="' + (cyw + th + 5) + '" rx="' + r * 1.04 + '" ry="' + h * .9 + '" fill="url(#' + id + 'sh)"/>' +
        '<path d="M' + -r + ' ' + cyw + 'v' + th + 'A' + r + ' ' + h + ' 0 0 0 ' + r + ' ' + (cyw + th) + 'v' + -th + 'Z" fill="' + u('m' + n) + '" stroke="#170d03"/>' +
        '<g transform="translate(0 ' + cyw + ') scale(' + k + ' ' + k * sq + ') translate(-66 -66)"><image width="132" height="132" href="' + tex[wi].slice(4, -1) + '"/>' + txt('t', a[0]) + txt('b', a[1] || '') + '</g></g></g>');
    });
    o.push('</g></svg>');
    scale.innerHTML = o.join('');
  }
  var REST = 4.3, OPEN = 4.75, LEAD = .25;   // everything after the lid comes LEAD seconds sooner than its own mark
  function frame(t) {
    var g = run.g, shut = Math.pow(span(t, 0, .8), 1.5); t += LEAD; var turn = ease(span(t, 1.22, 2.02)), down = out(span(t, 1.85, 2.55));
    // the lid comes over on its hinges and lands
    lid.style.transform = 'translateY(' + g.gap * shut + 'px) rotateX(' + -180 * shut + 'deg) scaleY(' + (1 + (g.baseH / g.lidH - 1) * shut) + ')';
    wrap.classList.toggle('fet-shut', t >= 1.2);
    // the shut case is laid back until its long side faces the room
    slab.style.transform = 'translateY(' + (g.edge - g.H) * turn + 'px) rotateX(' + 80 * turn + 'deg) scaleX(' + (1 - .05 * turn) + ')';
    var drop = span(t, 1.02, 1.22), lifted = t < .12 ? -7 * span(t, 0, .12) : t < 1.02 ? -7 : -7 * (1 - drop * drop);
    clasp.style.transform = 'translate(-50%,' + (g.lift * turn + lifted) + 'px)';
    // the balance is let down on to it
    var seat = t > 2.55 && t < 2.72 ? -5 * Math.sin((t - 2.55) / .17 * Math.PI) : 0;
    scale.style.visibility = t >= 1.85 ? 'visible' : 'hidden';
    scale.querySelector('.fet-inst').setAttribute('transform', 'translate(0 ' + (-(g.foot + 20) * (1 - down) + seat) + ')');
    scale.querySelector('.fet-shade').style.opacity = down * down;
    // two weights are set in the pans; the beam swings, and each swing is smaller than the last
    function swing(x) { return x <= 0 ? 0 : Math.exp(-x / .55) * Math.sin(x * 2 * Math.PI / .82) * (1 - span(x, 1.3, 1.75)); }
    var x = t - 2.74, one = g.pair[1] == null, th = one ? (x <= 0 ? 0 : -9 * (1 - Math.exp(-x / .38) * Math.cos(x * 2 * Math.PI / .82))) : -11.5 * swing(x), a = th * Math.PI / 180;
    scale.querySelector('.fet-beam').setAttribute('transform', 'rotate(' + th + ' ' + g.cx + ' ' + g.pivot + ')');
    [].forEach.call(scale.querySelectorAll('.fet-pan'), function (p, n) {
      var side = n ? 1 : -1, hang = (g.W < 620 ? 3.5 : 6) * swing(x - .16) * (n ? .8 : 1);
      p.setAttribute('transform', 'translate(' + (g.cx + side * g.B * Math.cos(a)) + ' ' + (g.pivot + side * g.B * Math.sin(a)) + ') rotate(' + hang + ')');
      var set = span(t, n ? 2.72 : 2.5, n ? 2.98 : 2.76), load = p.querySelector('.fet-load');
      load.setAttribute('transform', 'translate(0 ' + -150 * (1 - set * set) + ')'); load.style.opacity = clamp(set * 3);
    });
  }
  function reset() {
    var r = run; if (!r) return; run = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); if (snd && !r.opened) snd.stop();
    document.removeEventListener('keydown', esc, true);
    wrap.classList.remove('fet-run', 'fet-shut'); lid.style.transform = ''; clasp.style.transform = ''; box.style.perspectiveOrigin = ''; scale.innerHTML = '';
    clasp.setAttribute('aria-label', d.shut);
  }
  function esc(ev) { if (ev.key === 'Escape' && run) { ev.preventDefault(); ev.stopPropagation(); reset(); } }
  function open() {   // the same road as any link on the page, so that going back leads home again
    var r = run; if (!r || r.opened) return;
    if (!root.isConnected || !root.offsetWidth) { reset(); return; }
    r.opened = true;
    var a = [].filter.call(root.querySelectorAll('.fet-card a'), function (x) { return x.textContent === r.to; })[0];
    if (!a) { var h = document.createElement('span'); h.hidden = true; h.innerHTML = link(r.to); root.appendChild(h); a = h.querySelector('a'); r.timers.push(setTimeout(function () { h.remove(); }, 900)); }
    a.click();
    r.timers.push(setTimeout(reset, 450));
  }
  function start() {
    if (run) { reset(); return; }
    var still = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
    var prepared = prepare(); ready = null;
    run = { timers: [], raf: 0, opened: false };
    wrap.classList.add('fet-run'); run.g = prepared; run.to = leads(prepared.pair);
    clasp.setAttribute('aria-label', d.again);
    document.addEventListener('keydown', esc, true);
    if (still) { sounds(true); frame(REST); run.timers.push(setTimeout(open, 1400)); return; }
    var t0 = performance.now() - 16, mine = run; frame(.016);
    requestAnimationFrame(function () { if (run === mine) sounds(false); });
    (function tick() {
      if (run !== mine) return;
      if (!root.isConnected) { reset(); return; }
      var x = (performance.now() - t0) / 1000;
      frame(Math.min(x, REST));
      if (x < REST) mine.raf = requestAnimationFrame(tick);
    })();
    run.timers.push(setTimeout(function () { if (run === mine) { frame(REST); open(); } }, OPEN * 1000));
  }
  // a mouse sets it going as it goes down; a finger or a key as it is let go
  var pressed = 0;
  clasp.addEventListener('pointerenter', prepare); clasp.addEventListener('focus', prepare);
  clasp.addEventListener('pointerdown', function (ev) { if (ev.button || ev.pointerType !== 'mouse') return; pressed = Date.now(); start(); });
  clasp.addEventListener('click', function (ev) { if (ev.detail && Date.now() - pressed < 1500) return; start(); });
  window.addEventListener('pagehide', reset); window.addEventListener('pageshow', reset);

  // wider than the reading column: up to 1060, centred on the pane. Only the pane's width is watched, and nothing is
  // written unless the answer changes, so the case can never set itself off.
  var was = '';
  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1060, view.clientWidth - 24)));
    var left = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left);
    if (w + ':' + left === was) return; was = w + ':' + left;
    root.style.width = w + 'px'; root.style.maxWidth = 'none'; root.style.marginLeft = left + 'px';
  }
  var watched = false, pane = 0;
  function watch() {
    var view = root.closest('.markdown-preview-view');
    if (!view || watched || !window.ResizeObserver) return;
    watched = true; new ResizeObserver(function () { if (view.clientWidth !== pane) { pane = view.clientWidth; widen(); } }).observe(view);
  }
  show(); widen(); watch();
  if (!watched) setTimeout(function () { widen(); watch(); }, 60);
};

/* history: a window onto all of time. One dense point; it goes off; the reader is carried forward through every age.
   Under it, the dated chart of what people have recorded. Classes: khx- the flight, kfh- the chart. */
KPiece.kinds["field-history"] = function (root, d, t) {
  var e = t.esc, S = d.stations, LAST_S = S.length - 1, snd = KPiece.sound, uid = Math.floor(Math.random() * 1e6);
  function calm() { return t.calm || matchMedia("(prefers-reduced-motion:reduce)").matches; }
  function link(n, words, cls) { return '<a class="internal-link ' + (cls || "") + '" data-href="' + e(n) + '" href="' + e(n) + '">' + e(words) + "</a>"; }
  function clip(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) { x = clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  root.className = "kpc kpc-field-history";

  var lever = '<svg viewBox="0 0 132 92" aria-hidden="true"><defs>' +
    '<linearGradient id="khxb' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0dca2"/><stop offset=".35" stop-color="#9a7b3e"/><stop offset=".62" stop-color="#d3b673"/><stop offset="1" stop-color="#4e3b17"/></linearGradient>' +
    '<linearGradient id="khxs' + uid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c3f43"/><stop offset=".45" stop-color="#e4e2da"/><stop offset="1" stop-color="#4a4c50"/></linearGradient>' +
    '<radialGradient id="khxk' + uid + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8a5a3a"/><stop offset=".45" stop-color="#3b1c10"/><stop offset="1" stop-color="#120804"/></radialGradient></defs>' +
    '<rect x="6" y="54" width="120" height="34" rx="6" fill="url(#khxb' + uid + ')" stroke="#140d04"/><rect x="12" y="60" width="108" height="22" rx="3" fill="#1b1710" stroke="#6b5426"/>' +
    '<rect x="26" y="68" width="80" height="6" rx="3" fill="#000"/>' + [14, 118].map(function (x) { return '<circle cx="' + x + '" cy="57" r="2.6" fill="#2b2110"/><circle cx="' + x + '" cy="85" r="2.6" fill="#2b2110"/>'; }).join("") +
    '<g class="khx-arm"><rect x="62" y="14" width="8" height="58" rx="3" fill="url(#khxs' + uid + ')" stroke="#1a1a1a" stroke-width=".8"/><circle cx="66" cy="15" r="13" fill="url(#khxk' + uid + ')" stroke="#000"/></g>' +
    '<circle cx="66" cy="71" r="10" fill="url(#khxb' + uid + ')" stroke="#140d04"/><circle cx="66" cy="71" r="3" fill="#221a0a"/></svg>';

  var cards = S.map(function (s, i) {
    return '<section class="khx-card" aria-hidden="true"><p class="khx-date">' + e(s.date) + '</p><p class="khx-name" role="heading" aria-level="2">' + e(s.name) + "</p><p>" + e(s.say) + "</p>" +
      (s.links.length ? '<p class="khx-links">' + s.links.map(function (l) { return link(l, l); }).join("") + "</p>" : "") +
      (s.pic ? '<p class="khx-credit"><a href="' + e(s.pic.page) + '" target="_blank" rel="noopener">' + e(s.pic.credit) + "</a></p>" : "") + "</section>";
  }).join("");

  root.innerHTML = '<div class="khx"><div class="khx-head"><div class="khx-title" role="heading" aria-level="1">' + e(d.title) + "</div><p>" + e(d.lead) + "</p></div>" +
    '<div class="khx-stage" tabindex="0" role="group" aria-label="A flight through all of time. Arrow keys move through it.">' +
    '<div class="khx-sky"></div><div class="khx-shade"></div>' +
    '<p class="khx-ask">All of it was once packed hot and dense.<br><b>Press the point.</b></p>' +
    '<button type="button" class="khx-point" aria-label="Begin"></button>' +
    '<div class="khx-clock" aria-live="off"><p class="khx-year">13.8 billion years ago</p></div>' +
    '<div class="khx-cards">' + cards + "</div>" +
    '<div class="khx-rail" role="slider" tabindex="0" aria-label="Where you are in time" aria-orientation="vertical" aria-valuemin="1" aria-valuemax="' + S.length + '"><span class="khx-r0">beginning</span><div class="khx-track">' +
    S.map(function (s, i) { return '<i style="top:' + (i / LAST_S * 100).toFixed(2) + '%"></i>'; }).join("") + '<b></b></div><span class="khx-r1">today</span><small>steps are not even in time</small></div>' +
    '<div class="khx-desk"><button type="button" class="khx-step" data-step="-1">Earlier</button><button type="button" class="khx-lever">' + lever + '<span>Begin</span></button><button type="button" class="khx-step" data-step="1">Later</button></div>' +
    '<div class="khx-true"><div class="khx-line"><b></b></div><p>True scale: 13.8 billion years, left to right. All of written history is the last 1 part in 2.6 million of this line, far thinner than the mark that ends it.</p></div>' +
    "</div></div><div class=\"kfh\"></div>";

  var q = function (s) { return root.querySelector(s); };
  var stage = q(".khx-stage"), sky = q(".khx-sky"), ask = q(".khx-ask"), point = q(".khx-point"), yearEl = q(".khx-year"), rail = q(".khx-rail"), knob = q(".khx-track b"), mark = q(".khx-line b"), leverB = q(".khx-lever"), leverT = q(".khx-lever span");
  var cardEls = root.querySelectorAll(".khx-card");
  if (snd) snd.toggle(q(".khx-head"));

  // ---- chance, the same every visit ----
  var seed = 1; function R() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function G() { return (R() + R() + R() - 1.5) / 1.5; }
  function vn(x, y, z) {
    function h(a, b, c) { var n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); }
    var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    function m(a, b, f) { return a + (b - a) * f; }
    return m(m(m(h(i, j, k), h(i + 1, j, k), u), m(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), m(m(h(i, j, k + 1), h(i + 1, j, k + 1), u), m(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
  }
  function fbm(x, y, z) { return vn(x, y, z) * .6 + vn(x * 2.3, y * 2.3, z * 2.3) * .28 + vn(x * 5.1, y * 5.1, z * 5.1) * .12; }
  function dir() { var z = R() * 2 - 1, a = R() * 6.2832, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), s * Math.sin(a), z]; }
  function mixc(a, b, f) { return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }
  function hex(h) { return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)]; }
  function pick(list) { return hex(list[Math.floor(R() * list.length)]); }

  // ---- the shape of each age: N particles, a place and a colour; "m" says how it lives while it stands ----
  var N = d.particles || 56000, globes = {};
  function onGlobe(P, C, i, rad, map, tint, cx, cy) {
    var z = R() * 2 - 1, lon = R() * 6.2832 - 3.1416, s = Math.sqrt(1 - z * z), lat = Math.asin(z), c = tint;
    if (map) {
      var mx = Math.floor((lon + 3.1416) / 6.2832 * (map.w - 1)), my = Math.floor((1.5708 - lat) / 3.1416 * (map.h - 1)), k = (my * map.w + mx) * 4;
      c = [map.d[k], map.d[k + 1], map.d[k + 2]];
    }
    P[i * 3] = rad * s * Math.sin(lon) + (cx || 0); P[i * 3 + 1] = rad * z + (cy || 0); P[i * 3 + 2] = rad * s * Math.cos(lon);
    return c;
  }
  var SHAPES = {
    seed: { m: 4, bg: "000000", f: function (P, C, i) { var v = dir(), r = i % 9 ? .075 * Math.pow(R(), .7) : .08 + .09 * Math.pow(R(), 2.5); set(P, C, i, v[0] * r, v[1] * r, v[2] * r, mixc([255, 252, 240], [255, 140, 50], smooth(.02, .13, r)), i % 9 ? 40 : 90); } },
    plasma: { m: 4, bg: "1a0705", f: function (P, C, i) { var v = dir(), r = 1.35 * Math.pow(R(), .45), n = fbm(v[0] * r * 3 + 5, v[1] * r * 3, v[2] * r * 3); r *= .7 + n * .6; set(P, C, i, v[0] * r, v[1] * r, v[2] * r, mixc([190, 40, 20], [255, 214, 140], smooth(.3, .75, n)), 70); } },
    cmb: { m: 6, bg: "060912", f: function (P, C, i) { var v = dir(), n = fbm(v[0] * 7 + 3, v[1] * 7, v[2] * 7), c = n < .5 ? mixc([20, 50, 170], [90, 190, 200], smooth(.3, .5, n)) : mixc([220, 190, 90], [210, 60, 30], smooth(.5, .72, n)); set(P, C, i, v[0] * .86, v[1] * .86, v[2] * .86, c, 150); } },
    web: { m: 1, bg: "04040c", f: function (P, C, i) {
      var W = SHAPES.web, n = W.n;
      if (!n) { n = W.n = []; for (var k = 0; k < 46; k++) n.push([G() * 2.6, G() * 1.6, G() * 1.5]); W.e = []; n.forEach(function (a, x) { n.map(function (b, y) { return [y, Math.pow(a[0] - b[0], 2) + Math.pow(a[1] - b[1], 2) + Math.pow(a[2] - b[2], 2)]; }).sort(function (p, q2) { return p[1] - q2[1]; }).slice(1, 4).forEach(function (p) { W.e.push([x, p[0]]); }); }); }
      var ed = W.e[i % W.e.length], a = n[ed[0]], b = n[ed[1]], f = R(), knot = i % 7 === 0, j = knot ? .09 : .025 + .03 * Math.sin(f * 3.14);
      if (knot) f = 0;
      set(P, C, i, a[0] + (b[0] - a[0]) * f + G() * j, a[1] + (b[1] - a[1]) * f + G() * j, a[2] + (b[2] - a[2]) * f + G() * j, knot ? [210, 190, 255] : [90, 88, 200], knot ? 90 : 75);
    } },
    stars: { m: 1, bg: "03040b", f: function (P, C, i) {
      var c = i % 90, cx = Math.sin(c * 91.7) * 1.5, cy = Math.sin(c * 47.3) * .95, cz = Math.sin(c * 13.1) * .8, core = i % 4 === 0;
      var r = core ? .022 : .28 * Math.pow(R(), 2), v = dir();
      set(P, C, i, cx + v[0] * r, cy + v[1] * r, cz + v[2] * r, core ? pick(["cfe4ff", "ffffff", "ffdca8"]) : pick(["35408a", "5a3f8c", "24546e"]), core ? 60 : 45);
    } },
    galaxy: { m: 7, bg: "04040a", f: function (P, C, i) {
      var bulge = i % 5 === 0, r = bulge ? Math.abs(G()) * .3 : .12 + 1.35 * Math.pow(R(), .8), a = bulge ? R() * 6.28 : (i % 2) * 3.14159 + Math.log(r + .15) * 2.7 + G() * .34;
      var x = r * Math.cos(a), z = r * Math.sin(a), y = G() * (bulge ? .14 : .03), c = bulge ? [255, 222, 170] : R() < .1 ? [255, 120, 140] : mixc([170, 200, 255], [110, 120, 200], R());
      var tl = 1.02; set(P, C, i, x, y * Math.cos(tl) - z * Math.sin(tl), y * Math.sin(tl) + z * Math.cos(tl), c, bulge ? 80 : 110);
    } },
    sun: { m: 4, bg: "0d0500", f: function (P, C, i) {
      var v = dir();
      if (i % 3 === 0) { var r = .75 + 1.1 * Math.pow(R(), .9), a = R() * 6.28, x = r * Math.cos(a), z = r * Math.sin(a); set(P, C, i, x, -z * .27 + G() * .015, z * .96, mixc([200, 120, 60], [110, 80, 70], R()), 55); }
      else { var n = fbm(v[0] * 6, v[1] * 6, v[2] * 6), rr = .46 + (i % 11 ? 0 : Math.pow(R(), 3) * .3); set(P, C, i, v[0] * rr, v[1] * rr, v[2] * rr, mixc([220, 80, 0], [255, 226, 120], smooth(.3, .7, n)), 80); }
    } },
    molten: { m: 6, bg: "0a0302", f: function (P, C, i) {
      if (i % 6 === 0) { var a = R() * 6.28, r = 1.05 + G() * .14; set(P, C, i, r * Math.cos(a), -r * Math.sin(a) * .2 + G() * .03, r * Math.sin(a), [150, 100, 80], 70); }
      else if (i % 13 === 0) { var v = dir(), n = fbm(v[0] * 5, v[1] * 5, v[2] * 5); set(P, C, i, 1.18 + v[0] * .17, .5 + v[1] * .17, v[2] * .17, mixc([80, 76, 72], [200, 190, 175], n), 190); }
      else { var w = dir(), m = fbm(w[0] * 4 + 9, w[1] * 4, w[2] * 4), crack = Math.abs(m - .5) < .035; set(P, C, i, w[0] * .68, w[1] * .68, w[2] * .68, crack ? [255, 190, 60] : mixc([60, 14, 8], [190, 52, 10], smooth(.35, .8, m)), crack ? 220 : 150); }
    } },
    ocean: { m: 3, bg: "01101a", f: function (P, C, i) {
      if (i % 4) { var x = G() * 2.8, z = R() * 3 - 2, h = fbm(x * 2.2, z * 2.2, 0); set(P, C, i, x, -.62 + h * .26, z, mixc([8, 60, 105], [120, 220, 220], smooth(.45, .8, h)), 110); }
      else { var c = i % 56, cx = Math.sin(c * 31.1) * 1.5, cy = -.05 + Math.abs(Math.sin(c * 7.7)) * .9, cz = Math.sin(c * 19.3) * .5, a = R() * 6.28, rr = .04 + (c % 4) * .022; if (i % 16 === 0) rr *= .35; set(P, C, i, cx + rr * Math.cos(a), cy + rr * Math.sin(a), cz, [150, 235, 190], 55); }
    } },
    swarm: { m: 3, bg: "01141b", f: function (P, C, i) {
      var k = i % 34, a = R() * 6.28, f = R();
      var x = Math.sin(k * 12.9) * 1.6 + (f - .5) * .55, y = Math.sin(k * 4.7) * .9 + Math.sin(f * 7 + k) * .08, z = Math.sin(k * 8.3) * .8, w = .05 * Math.sin(f * 3.14159);
      set(P, C, i, x + G() * .01, y + w * Math.sin(a), z + w * Math.cos(a), pick(["4fd6c0", "8fe6ff", "d8f08a", "ff9a7a"]), i % 3 ? 70 : 110);
    } },
    forest: { m: 2, bg: "030f06", f: function (P, C, i) {
      var k = i % 42, x = Math.sin(k * 45.3) * 2.1, z = Math.sin(k * 17.9) * 1.2 - .3, f = R();
      if (i % 3) set(P, C, i, x + G() * .022, -.95 + f * 1.55, z + G() * .022, mixc([40, 70, 25], [130, 150, 60], R()), 75);
      else set(P, C, i, x + G() * .34, .55 + G() * .3, z + G() * .34, pick(["2f8f3a", "77b84a", "b6d66a", "1f5c38"]), 80);
    } },
    dust: { m: 4, bg: "120c04", f: function (P, C, i) { var x = G() * 2.8, z = R() * 3 - 2; if (i % 4) { var h = fbm(x * 1.6 + 2, z * 1.6, 0); set(P, C, i, x, -.95 + h * .5, z, mixc([80, 46, 18], [206, 150, 74], smooth(.35, .75, h)), 90); } else set(P, C, i, G() * 2.4, G() * 1.3, G(), [200, 165, 100], 60); } },
    impact: { m: 4, bg: "160502", f: function (P, C, i) {
      var a = R() * 6.28, f = R();
      if (i % 3 === 0) { var r = .25 + 1.6 * f * f; set(P, C, i, r * Math.cos(a), -.7 + G() * .03, r * Math.sin(a) * .7, mixc([255, 230, 170], [190, 60, 10], f), 130); }
      else if (i % 3 === 1) { var h = R() * R() * 1.7, sp = .08 + h * .55 * R(); set(P, C, i, sp * Math.cos(a), -.7 + h, sp * Math.sin(a) * .6, mixc([255, 244, 210], [200, 70, 14], smooth(0, 1.2, h)), 90); }
      else set(P, C, i, G() * 2.5, .75 + G() * .5, G(), mixc([70, 40, 30], [30, 20, 18], R()), 110);
    } },
    grass: { m: 3, bg: "0e0d03", f: function (P, C, i) { var k = i % 1900, x = Math.sin(k * 78.2) * 2.6, z = Math.sin(k * 37.7) * 1.4 - .3, f = R(), h = .2 + .22 * Math.abs(Math.sin(k)); set(P, C, i, x + f * f * .12 * Math.sin(k * 3), -.95 + f * h + Math.sin(x * 1.5) * .07, z, mixc([70, 76, 22], [238, 208, 102], f), 110); } },
    fire: { m: 2, bg: "0c0401", f: function (P, C, i) { var f = Math.pow(R(), 1.6), a = R() * 6.28, r = (i % 9 ? .38 * (1 - f * .8) * Math.sqrt(R()) : .9 * R()); set(P, C, i, r * Math.cos(a) + Math.sin(f * 9) * .06 * f, -.9 + f * 1.9, r * Math.sin(a), mixc([255, 208, 90], [170, 34, 6], smooth(0, .75, f)), i % 9 ? 80 : 190); } },
    rock: { m: 0, bg: "0d0603", f: function (P, C, i) { var x = (R() - .5) * 4.6, y = (R() - .5) * 2.6, n = fbm(x * 1.7, y * 1.7, 4), o = fbm(x * 3.1 + 7, y * 3.1, 1); set(P, C, i, x, y, -.7 + n * .7, o > .62 ? [150, 56, 24] : mixc([40, 24, 15], [176, 128, 80], smooth(.3, .75, n)), 80); } },
    field: { m: 3, bg: "0b0e04", f: function (P, C, i) { var row = i % 46, z = R() * 3.4 - 2.4, x = (row - 23) * .14 + G() * .012; set(P, C, i, x, -.72 + Math.abs(G()) * .09 * (row % 2 ? 1 : .4), z, row % 2 ? mixc([120, 140, 40], [240, 205, 90], R()) : [95, 58, 30], 120); } },
    sand: { m: 0, bg: "0e0904", f: function (P, C, i) { var x = (R() - .5) * 5, z = R() * 3.4 - 2.3, r = Math.sin((x + Math.sin(z * 2.2) * .35) * 9); set(P, C, i, x, -.82 + r * .045 + fbm(x, z, 2) * .2, z, mixc([96, 62, 30], [232, 188, 112], (r + 1) / 2), 110); } },
    molt: { m: 2, bg: "100602", f: function (P, C, i) { if (i % 3) { var a = R() * 6.28, r = Math.sqrt(R()) * 1.15, n = fbm(r * Math.cos(a) * 4, r * Math.sin(a) * 4, 0); set(P, C, i, r * Math.cos(a), -.78 + n * .05, r * Math.sin(a) * .6, mixc([120, 40, 4], [255, 196, 80], smooth(.35, .75, n)), 130); } else set(P, C, i, G() * 1.5, (R() - .5) * 2.4, G() * .7, [255, 150, 50], 60); } },
    gold: { m: 1, bg: "0d0a03", f: function (P, C, i) { var k = i % 5, a = R() * 6.28, r = .55 + k * .24 + G() * .025, tl = .5 + k * .22; var x = r * Math.cos(a), z = r * Math.sin(a); set(P, C, i, x, -z * Math.sin(tl) * .55 + G() * .02, z * Math.cos(tl), pick(["e8c46a", "b98a3c", "f4e2ac", "9c6a34"]), 34); } },
    worlds: { m: 0, bg: "04070d", map: "day", f: function (P, C, i, map) { var k = i % 3, cx = [-1.2, 0, 1.2][k], rad = .44; var c = onGlobe(P, C, i, rad, map, [70, 110, 130], 0, 0); P[i * 3] += cx; P[i * 3 + 1] += k === 1 ? .28 : -.2; setc(C, i, c, 185); } },
    joined: { m: 6, bg: "04070e", map: "day", f: function (P, C, i, map) {
      if (i % 7) { setc(C, i, onGlobe(P, C, i, .82, map, [60, 100, 120]), 180); return; }
      var rt = d.routes[i % d.routes.length], f = R(), a = ll(rt[0], rt[1]), b = ll(rt[2], rt[3]), m = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], l = Math.sqrt(m[0] * m[0] + m[1] * m[1] + m[2] * m[2]) || 1, r = .835 + Math.sin(f * 3.14159) * .07;
      set(P, C, i, m[0] / l * r, m[1] / l * r, m[2] / l * r, [255, 214, 130], 210);
    } },
    paper: { m: 5, bg: "0c0a07", f: function (P, C, i) { var k = i % 70, cx = Math.sin(k * 33.3) * 2.2, cy = Math.sin(k * 61.7) * 1.2, cz = Math.sin(k * 11.9) * .9, a = k, u = (R() - .5) * .16, row = Math.floor(R() * 9), v = (row - 4) * .024; set(P, C, i, cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) * .5 + v, cz + u * .5, i % 5 ? [225, 212, 180] : [150, 60, 40], 80); } },
    sails: { m: 3, bg: "02101a", map: "", f: function (P, C, i) { var x = (R() - .5) * 5.4, z = R() * 3.2 - 2.2, h = Math.sin(x * 3 + z * 4) * .5 + fbm(x * 3, z * 3, 0); set(P, C, i, x, -.68 + h * .11, z, mixc([10, 46, 80], [170, 210, 215], smooth(.55, 1.2, h)), 120); } },
    steam: { m: 2, bg: "0b0908", f: function (P, C, i) { var k = i % 7, f = R(), x = -1.5 + k * .5; if (i % 8) set(P, C, i, x + G() * (.04 + f * .32) + f * f * .5, -.95 + f * 2, G() * (.05 + f * .3), mixc([120, 108, 100], [215, 208, 200], R()), 34); else set(P, C, i, x + G() * .08, -.95 + f * f * .9, G() * .1, [255, 140, 40], 170); } },
    ash: { m: 5, bg: "0c0807", f: function (P, C, i) { if (i % 5) set(P, C, i, G() * 2.8, (R() - .5) * 2.4, G() * 1.2, mixc([120, 112, 108], [60, 56, 54], R()), 90); else { var x = G() * 2.8, z = R() * 3 - 2; set(P, C, i, x, -.9 + fbm(x * 3, z * 3, 1) * .2, z, mixc([70, 30, 20], [160, 60, 20], R() * R()), 130); } } },
    orbit: { m: 6, bg: "02030a", map: "day", f: function (P, C, i, map) { if (i % 2) setc(C, i, onGlobe(P, C, i, .66, map, [60, 100, 130]), 170); else if (i % 10 === 0) { var a = R() * 6.28, r = 1.04 + G() * .004; set(P, C, i, r * Math.cos(a), r * Math.sin(a) * .34, r * Math.sin(a) * .94, [200, 220, 255], 150); } else set(P, C, i, G() * 3, G() * 1.7, -1 - R(), [220, 225, 255], R() < .05 ? 220 : 60); } },
    night: { m: 6, bg: "01020a", map: "night", f: function (P, C, i, map) { var at = seed, c = onGlobe(P, C, i, .9, map, [30, 40, 70]), lum = (c[0] + c[1]) / 2; if (lum > 45) { setc(C, i, mixc(c, [255, 220, 140], .5), 255); return; } var land = [20, 34, 80], a = 70; if (globes.day) { var then = seed; seed = at; var dc = onGlobe(P, C, i, .9, globes.day, land); seed = then; if (dc[2] < dc[0] + dc[1] * .2 + 8) { land = [70, 82, 96]; a = 120; } } setc(C, i, land, a); } },
    now: { m: 4, bg: "020308", f: function (P, C, i) { if (i % 4 === 0) { var v = dir(), r = .045 * R(); set(P, C, i, v[0] * r, v[1] * r, v[2] * r, [255, 244, 220], 30); } else if (i % 4 === 1) { var a = R() * 6.28, rr = .34 + G() * .006; set(P, C, i, rr * Math.cos(a), rr * Math.sin(a), 0, [200, 190, 170], 34); } else set(P, C, i, G() * 3, G() * 1.8, G() - .5, pick(["9fb4ff", "ffffff", "ffd9a0"]), R() < .03 ? 230 : 45); } }
  };
  function ll(lat, lon) { var a = lat * .01745, o = lon * .01745; return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)]; }
  function setc(C, i, c, a) { C[i * 4] = c[0]; C[i * 4 + 1] = c[1]; C[i * 4 + 2] = c[2]; C[i * 4 + 3] = a; }
  function set(P, C, i, x, y, z, c, a) { P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; setc(C, i, c, a); }
  function make(i) {
    var sh = SHAPES[S[i].shape], buf = new ArrayBuffer(N * 16), P = new Float32Array(N * 3), C = new Uint8Array(N * 4), map = sh.map ? globes[sh.map] : null;
    seed = 1000 + i * 77;
    for (var k = 0; k < N; k++) sh.f(P, C, k, map);
    var F = new Float32Array(buf), B = new Uint8Array(buf);
    for (var j = 0; j < N; j++) { F[j * 4] = P[j * 3]; F[j * 4 + 1] = P[j * 3 + 1]; F[j * 4 + 2] = P[j * 3 + 2]; B.set(C.subarray(j * 4, j * 4 + 4), j * 16 + 12); }
    return buf;
  }

  // ---- pictures of real things, loaded before the flight and cut from their grounds ----
  var pics = S.map(function () { return null; });
  function keyed(img, mode) {
    var k = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight)), w = Math.max(2, Math.round(img.naturalWidth * k)), h = Math.max(2, Math.round(img.naturalHeight * k));
    var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
    var im = x.getImageData(0, 0, w, h), p = im.data, i;
    if (mode === "k" || mode === "f" || mode === "m") {
      var corner = [0, (w - 1) * 4, (h - 1) * w * 4, (h * w - 1) * 4], bg = [0, 1, 2].map(function (n) { return corner.map(function (o) { return p[o + n]; }).sort(function (a, b) { return a - b; })[mode === "f" ? 2 : 0]; });
      var black = mode !== "f", tol = black ? 30 : 34, seen = new Uint8Array(w * h), stack = [];
      var near = function (n) { var o = n * 4; return black ? p[o] < tol && p[o + 1] < tol && p[o + 2] < tol : p[o + 3] < 20 || Math.abs(p[o] - bg[0]) + Math.abs(p[o + 1] - bg[1]) + Math.abs(p[o + 2] - bg[2]) < tol; };
      var push = function (n) { if (!seen[n] && near(n)) { seen[n] = 1; stack.push(n); } };
      for (i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
      for (i = 0; i < h; i++) { push(i * w); push(i * w + w - 1); }
      while (stack.length) { var n = stack.pop(), X = n % w; p[n * 4 + 3] = 0; if (X) push(n - 1); if (X < w - 1) push(n + 1); if (n >= w) push(n - w); if (n < w * (h - 1)) push(n + w); }
      if (mode === "m") for (i = 0; i < w * h; i++) { var mx = (i % w - w / 2) / (w / 2), my = (Math.floor(i / w) - h / 2) / (h / 2); if (mx * mx + my * my > .97) p[i * 4 + 3] = 0; }
    } else if (mode === "o") {
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) { var dx = (xx - w / 2) / (w / 2), dy = (yy - h / 2) / (h / 2); if (dx * dx + dy * dy > .985) p[(yy * w + xx) * 4 + 3] = 0; }
    }
    x.putImageData(im, 0, 0);
    var pts = [], tries = 0; seed = 5 + w;
    while (pts.length < 3200 * 7 && tries++ < 30000) { var u = R(), v = R(), o = (Math.floor(v * h) * w + Math.floor(u * w)) * 4; if (p[o + 3] > 128) pts.push(u, v, p[o] / 255, p[o + 1] / 255, p[o + 2] / 255, R(), R()); }
    return { canvas: c, ar: w / h, pts: new Float32Array(pts), slab: mode === "r" };
  }
  function load() {
    S.forEach(function (s, i) {
      if (!s.pic) return;
      var img = new Image(); img.crossOrigin = "anonymous";
      img.onload = function () { try { pics[i] = keyed(img, s.pic.cut); if (V) V.pic(i); kick(); } catch (x) {} };
      img.src = s.pic.file;
    });
    Object.keys(d.maps).forEach(function (name) {
      var img = new Image(); img.crossOrigin = "anonymous";
      img.onload = function () {
        try {
          var c = document.createElement("canvas"); c.width = 720; c.height = 360; var x = c.getContext("2d"); x.drawImage(img, 0, 0, 720, 360);
          globes[name] = { w: 720, h: 360, d: x.getImageData(0, 0, 720, 360).data };
          S.forEach(function (s, i) { if ((SHAPES[s.shape].map === name || (name === "day" && SHAPES[s.shape].map === "night")) && V) V.drop(i); });
          queue(); kick();
        } catch (z) {}
      };
      img.src = d.maps[name];
    });
  }
  // the ages are built one at a time in idle moments, so that none has to be built while flying
  var queued = 0;
  function queue() {
    if (queued) return;
    queued = setTimeout(function step() {
      queued = 0; if (!V) return;
      for (var i = 0; i < S.length; i++) if (!V.has(i)) { V.shape(i); queued = setTimeout(step, 30); return; }
      warm();
    }, 60);
  }

  // every part is drawn once while still at rest, so the graphics card has nothing left to prepare when the point goes off
  var warmed = false;
  function warm() {
    if (warmed || !V || begun || !size[0] || !V.gl) return;
    warmed = true;
    var keep = [u, shownU, boomAt];
    begun = true; boomAt = performance.now() - 2500;
    S.forEach(function (s, i) { if (pics[i]) { u = shownU = i - .4; V.draw(frameData(performance.now())); } });
    begun = false; u = keep[0]; shownU = keep[1]; boomAt = keep[2]; V.draw(frameData(performance.now()));
  }

  // ---- the window: WebGL, with a plain canvas where there is none ----
  var V = null;
  function view() {
    var c = document.createElement("canvas"); c.className = "khx-canvas"; sky.appendChild(c);
    var gl = null; try { gl = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); } catch (x) {}
    return gl ? glView(c, gl) : flatView(c);
  }
  var QUAD = [0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1];
  function glView(c, gl) {
    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, "precision mediump float;" + f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var out = { p: p, a: {}, u: {} }, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES), k;
      for (k = 0; k < n; k++) { var an = gl.getActiveAttrib(p, k).name; out.a[an] = gl.getAttribLocation(p, an); }
      n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (k = 0; k < n; k++) { var un = gl.getActiveUniform(p, k).name; out.u[un] = gl.getUniformLocation(p, un); }
      return out;
    }
    var PROJ = "uniform float asp,yaw,pit;uniform vec2 shift;uniform float fit;" +
      "vec3 turn(vec3 p){float c=cos(yaw),s=sin(yaw);p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);c=cos(pit);s=sin(pit);return vec3(p.x,p.y*c-p.z*s,p.z*c+p.y*s);}" +
      "vec4 proj(vec3 p){float w=max(.05,3.2-p.z);return vec4(p.x*3.2*fit/asp+shift.x*w,p.y*3.2*fit+shift.y*w,0.,w);}";
    var DOT = "varying vec4 col;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.08,r);gl_FragColor=vec4(col.rgb,col.a*a);}";
    var morph = prog("attribute vec3 pa,pb;attribute vec4 ca,cb,sd;uniform float f,time,size,ma,mb,dim,rush,zoom;varying vec4 col;" + PROJ +
      "vec3 live(vec3 p,float m){if(m<.5)return p;" +
      "if(m<1.5){float a=time*.045;float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}" +
      "if(m<2.5){float y=mod(p.y+1.05+time*(.04+sd.y*.16),2.1)-1.05;return vec3(p.x+sin(time*2.+sd.z*30.+y*5.)*.025,y,p.z);}" +
      "if(m<3.5){p.y+=sin(time*1.4+p.x*3.+p.z*2.)*.028;p.x+=sin(time*.7+sd.w*20.)*.012;return p;}" +
      "if(m<4.5){return p+vec3(sin(time*2.3+sd.x*40.),cos(time*1.9+sd.y*40.),sin(time*2.7+sd.z*40.))*(.006+.022*sd.w*sd.w*sd.w);}" +
      "if(m<5.5){float y=mod(p.y+1.3-time*(.05+sd.y*.1),2.6)-1.3;return vec3(p.x+sin(time+sd.z*20.)*.05,y,p.z);}" +
      "if(m<6.5){float a=time*.09;float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}" +
      "vec3 n=vec3(0.,.5225,.8526);float a=time*.04*(1.6-min(1.3,length(p)));return p*cos(a)+cross(n,p)*sin(a)+n*dot(n,p)*(1.-cos(a));}" +
      "void main(){float s=clamp((f-sd.x*.3)/.7,0.,1.);s=s*s*(3.-2.*s);float m=sin(3.14159*s);vec3 p=mix(live(pa,ma),live(pb,mb),s);" +
      "p*=zoom*(1.+m*sd.y*sd.y*.9);p.xy+=vec2(sin(sd.z*31.+time),cos(sd.w*31.+time))*m*.2;p.z+=m*(sd.x*2.2-.5)+rush*sd.y*.6;p=turn(p);" +
      "gl_Position=proj(p);float w=max(.05,3.2-p.z);gl_PointSize=min(26.,size*(.55+sd.w*.9+step(.985,sd.z)*2.2)*3.2/w);" +
      "col=mix(ca,cb,s);col.a*=dim*smoothstep(.1,.7,w);" +
      "float mm=s<.5?ma:mb;if(mm>5.5&&mm<6.5)col.a*=mix(1.,smoothstep(-.35,.15,p.z),1.-m);}", DOT);
    var boom = prog("attribute vec4 dr,sd;attribute float end;uniform float T,size,kind;varying vec4 col;" + PROJ +
      "void main(){float tt=max(0.,T-end*(.028+.03*sd.z));float sp=.35+3.4*sd.x*sd.x;float k=1.7+sd.y;" +
      "float r=sp*(1.-exp(-tt*k))/k+tt*sp*.07;vec3 v=dr.xyz;" +
      "if(dr.w>.5){r=tt*2.5*(.78+sd.y*.3+sd.w*sd.w*.2);v.y+=(sd.z-.5)*.22;}" +
      "vec3 p=v*r;p+=vec3(sin(sd.z*40.+tt*3.),cos(sd.w*40.+tt*2.6),sin(sd.x*40.+tt*2.))*.06*smoothstep(.2,2.,tt)*(1.-dr.w);" +
      "p=turn(p);gl_Position=proj(p);float w=max(.05,3.2-p.z);" +
      "float heat=exp(-tt*(.55+sd.y*.9))*(1.15-sd.x*.35);" +
      "vec3 c=heat>.6?mix(vec3(1.,.82,.45),vec3(.86,.93,1.),(heat-.6)*2.5):heat>.25?mix(vec3(.95,.3,.05),vec3(1.,.82,.45),(heat-.25)/.35):mix(vec3(.28,.03,.04),vec3(.95,.3,.05),heat*4.);" +
      "float a=(1.-smoothstep(3.,5.6,T))*smoothstep(0.,.015,T)*(1.-end*.85);" +
      "if(dr.w>.5){c=mix(vec3(.6,.75,1.),vec3(1.,.8,.55),sd.w);a*=exp(-tt*1.8)*.3;}" +
      "float s=size*(.6+sd.w*1.6)*3.2/w;if(kind>.5){s=size*(22.+sd.w*44.)*3.2/w*(.35+min(1.4,tt));a*=.085*(1.-smoothstep(1.2,3.6,T));}" +
      "gl_PointSize=min(kind>.5?240.:22.,s);col=vec4(c,a*smoothstep(.08,.6,w));}", DOT);
    var tun = prog("attribute vec4 st;attribute float end;uniform float go,len,alpha;varying vec4 col;" + PROJ +
      "void main(){float z=mod(st.z+go,7.)-4.2;vec3 p=vec3(st.x,st.y,z-end*len);gl_Position=proj(p);col=vec4(mix(vec3(.62,.72,1.),vec3(1.,.82,.6),st.w),alpha*(1.-end)*smoothstep(-4.2,-2.,z)*(1.-smoothstep(1.6,2.8,z)));}",
      "varying vec4 col;void main(){gl_FragColor=col;}");
    var pq = prog("attribute vec2 k;uniform vec3 at;uniform vec2 hs;uniform float spin;varying vec2 uv;varying float side;" + PROJ +
      "void main(){uv=k;vec2 o=(k-.5)*2.*hs*vec2(1.,-1.);vec3 p=at+vec3(o.x*cos(spin),o.y,-o.x*sin(spin));side=o.x;gl_Position=proj(turn(p));}",
      "uniform sampler2D tex;uniform float diss,dark;uniform vec3 tint;varying vec2 uv;varying float side;" +
      "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}" +
      "void main(){vec4 c=texture2D(tex,uv);if(c.a<.5)discard;float q=n(uv*14.)*.7+n(uv*47.)*.3;if(q<diss*1.02)discard;" +
      "float rim=clamp(c.a-texture2D(tex,uv+vec2(-.008,-.008)).a,0.,1.)+step(uv.x,.008)+step(uv.y,.008);" +
      "float lit=1.14-.3*uv.y-.16*uv.x;vec3 col=c.rgb*lit*dark+tint*min(1.,rim)*.55*dark;col+=tint*smoothstep(.09,0.,q-diss*1.02)*step(.001,diss)*1.7;gl_FragColor=vec4(col,1.);}");
    var pp = prog("attribute vec2 k,sd;attribute vec3 rgb;uniform vec3 at;uniform vec2 hs;uniform float spin,sc,size,time,alpha;varying vec4 col;" + PROJ +
      "void main(){vec2 o=(k-.5)*2.*hs*vec2(1.,-1.);vec3 p=at+vec3(o.x*cos(spin),o.y,-o.x*sin(spin));" +
      "float s=sc*sc;p+=vec3((sd.x-.5)*2.4+sin(sd.y*40.+time)*.3,(sd.y-.5)*1.7+cos(sd.x*40.+time)*.3,(fract(sd.x*13.)-.4)*2.2)*s;" +
      "p=turn(p);gl_Position=proj(p);float w=max(.05,3.2-p.z);gl_PointSize=min(14.,size*(1.+sd.x)*3.2/w);col=vec4(rgb*1.15,alpha*smoothstep(.1,.7,w));}", DOT);
    var flash = prog("attribute vec2 k;varying vec2 uv;void main(){uv=k*2.-1.;gl_Position=vec4(uv,0.,1.);}",
      "uniform vec4 c;uniform vec2 mid;uniform float asp,fall;varying vec2 uv;void main(){vec2 d=(uv-mid)*vec2(asp,1.);gl_FragColor=vec4(c.rgb,c.a*exp(-dot(d,d)*fall));}");
    function buffer(data) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; }
    seed = 99;
    var i, sds = new Uint8Array(N * 4); for (i = 0; i < N * 4; i++) sds[i] = R() * 256;
    var sdb = buffer(sds), shapes = [];
    var NB = 22000, pts = new Float32Array(NB * 9), lines = new Float32Array(NB * 18);
    for (i = 0; i < NB; i++) {
      var v = dir(), ring = i % 11 === 0 ? 1 : 0;
      if (ring) { var a = R() * 6.2832; v = [Math.cos(a), Math.sin(a) * .42, Math.sin(a) * .9]; }
      var o = [v[0], v[1], v[2], ring, R(), R(), R(), R(), 0];
      pts.set(o, i * 9); lines.set(o, i * 18); o[8] = 1; lines.set(o, i * 18 + 9);
    }
    var bp = buffer(pts), bl = buffer(lines);
    var NT = 2400, tl = new Float32Array(NT * 10);
    for (i = 0; i < NT; i++) { var an = R() * 6.2832, rr = .35 + 2.6 * Math.sqrt(R()), s = [rr * Math.cos(an) * 1.3, rr * Math.sin(an), R() * 7, R(), 0]; tl.set(s, i * 10); s[4] = 1; tl.set(s, i * 10 + 5); }
    var bt = buffer(tl), quad = buffer(new Float32Array(QUAD)), tex = [];
    function use(p) { gl.useProgram(p.p); for (var k = 0; k < 8; k++) gl.disableVertexAttribArray(k); }
    function attr(p, name, n, type, norm, stride, off) { var l = p.a[name]; if (l === undefined) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, type, norm, stride, off); }
    var W = 1, Ht = 1;
    function common(p, F) { gl.uniform1f(p.u.asp, W / Ht); gl.uniform1f(p.u.yaw, F.yaw); gl.uniform1f(p.u.pit, F.pit); gl.uniform2f(p.u.shift, F.sx, F.sy); gl.uniform1f(p.u.fit, F.fit); }
    function one(p, n, v) { if (p.u[n]) gl.uniform1f(p.u[n], v); }
    c.addEventListener("webglcontextlost", function (ev) { ev.preventDefault(); });
    return {
      el: c, gl: true,
      size: function (w, h) { var r = Math.min(window.devicePixelRatio || 1, w * h > 900000 ? 1 : 1.5); W = Math.round(w * r); Ht = Math.round(h * r); c.width = W; c.height = Ht; this.ratio = r; },
      has: function (i) { return !!shapes[i]; },
      drop: function (i) { if (shapes[i]) { gl.deleteBuffer(shapes[i]); shapes[i] = null; } },
      shape: function (i) { if (!shapes[i]) shapes[i] = buffer(make(i)); },
      pic: function (i) {
        var p = pics[i], t2 = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t2);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.canvas);
        tex[i] = { t: t2, b: buffer(p.pts), n: p.pts.length / 7 };
      },
      draw: function (F) {
        var bg = F.bg, px = this.ratio * F.px;
        gl.viewport(0, 0, W, Ht); gl.clearColor(bg[0] / 255, bg[1] / 255, bg[2] / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        function light(cr, cg, cb, a, fall) { use(flash); gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(flash, "k", 2, gl.FLOAT, false, 0, 0); gl.uniform4f(flash.u.c, cr, cg, cb, a); gl.uniform2f(flash.u.mid, F.sx, F.sy); gl.uniform1f(flash.u.asp, W / Ht); gl.uniform1f(flash.u.fall, fall); gl.drawArrays(gl.TRIANGLES, 0, 6); }
        light(F.air[0] / 255, F.air[1] / 255, F.air[2] / 255, F.airA, 1.6);
        if (F.tun > .01) { use(tun); common(tun, F); one(tun, "go", F.go); one(tun, "len", F.len); one(tun, "alpha", F.tun); gl.bindBuffer(gl.ARRAY_BUFFER, bt); attr(tun, "st", 4, gl.FLOAT, false, 20, 0); attr(tun, "end", 1, gl.FLOAT, false, 20, 16); gl.drawArrays(gl.LINES, 0, NT * 2); }
        if (F.dim > .01) {
          this.shape(F.a); this.shape(F.b);
          use(morph); common(morph, F);
          gl.bindBuffer(gl.ARRAY_BUFFER, shapes[F.a]); attr(morph, "pa", 3, gl.FLOAT, false, 16, 0); attr(morph, "ca", 4, gl.UNSIGNED_BYTE, true, 16, 12);
          gl.bindBuffer(gl.ARRAY_BUFFER, shapes[F.b]); attr(morph, "pb", 3, gl.FLOAT, false, 16, 0); attr(morph, "cb", 4, gl.UNSIGNED_BYTE, true, 16, 12);
          gl.bindBuffer(gl.ARRAY_BUFFER, sdb); attr(morph, "sd", 4, gl.UNSIGNED_BYTE, true, 0, 0);
          one(morph, "f", F.f); one(morph, "time", F.time); one(morph, "size", 3.3 * px); one(morph, "ma", F.ma); one(morph, "mb", F.mb); one(morph, "dim", F.dim); one(morph, "rush", F.rush); one(morph, "zoom", F.zoom);
          gl.drawArrays(gl.POINTS, 0, N);
        }
        if (F.T >= 0 && F.T < 5.7) {
          use(boom); common(boom, F); one(boom, "T", F.T); one(boom, "size", 2.6 * px);
          gl.bindBuffer(gl.ARRAY_BUFFER, bp); attr(boom, "dr", 4, gl.FLOAT, false, 36, 0); attr(boom, "sd", 4, gl.FLOAT, false, 36, 16); attr(boom, "end", 1, gl.FLOAT, false, 36, 32);
          one(boom, "kind", 1); gl.drawArrays(gl.POINTS, 1, 700); one(boom, "kind", 0); gl.drawArrays(gl.POINTS, 0, NB);
          gl.bindBuffer(gl.ARRAY_BUFFER, bl); attr(boom, "dr", 4, gl.FLOAT, false, 36, 0); attr(boom, "sd", 4, gl.FLOAT, false, 36, 16); attr(boom, "end", 1, gl.FLOAT, false, 36, 32);
          gl.drawArrays(gl.LINES, 0, NB * 2);
        }
        if (F.core > .01) { light(1, .55, .2, .38 * F.core, 60); light(1, .96, .9, .9 * F.core, 900); }
        if (F.flash > .004) { light(.86, .92, 1, Math.min(1, F.flash), 1.1); light(1, 1, 1, F.flash * .8, 8); }
        // the solid things stand in front of the dust
        for (var n = 0; n < F.pics.length; n++) {
          var P = F.pics[n], T = tex[P.i]; if (!T) continue;
          if (P.diss < .995) {
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
            use(pq); common(pq, F); gl.bindBuffer(gl.ARRAY_BUFFER, quad); attr(pq, "k", 2, gl.FLOAT, false, 0, 0); gl.bindTexture(gl.TEXTURE_2D, T.t);
            gl.uniform2f(pq.u.hs, P.hw, P.hh); one(pq, "spin", P.spin); one(pq, "diss", P.diss); gl.uniform3f(pq.u.tint, P.tint[0] / 255, P.tint[1] / 255, P.tint[2] / 255);
            for (var k = 7; k >= 0; k--) { gl.uniform3f(pq.u.at, P.x - Math.sin(P.spin) * k * .009 + k * .0035, P.y - k * .0035, P.z - k * .009); one(pq, "dark", k ? .2 + .025 * (7 - k) : 1); gl.drawArrays(gl.TRIANGLES, 0, 6); }
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          }
          if (P.diss > .004 && P.diss < .999) {
            use(pp); common(pp, F); gl.bindBuffer(gl.ARRAY_BUFFER, T.b); attr(pp, "k", 2, gl.FLOAT, false, 28, 0); attr(pp, "rgb", 3, gl.FLOAT, false, 28, 8); attr(pp, "sd", 2, gl.FLOAT, false, 28, 20);
            gl.uniform3f(pp.u.at, P.x, P.y, P.z); gl.uniform2f(pp.u.hs, P.hw, P.hh); one(pp, "spin", P.spin); one(pp, "sc", P.diss); one(pp, "size", 3 * px); one(pp, "time", F.time); one(pp, "alpha", Math.min(1, P.diss * 5) * (1 - P.diss * P.diss));
            gl.drawArrays(gl.POINTS, 0, T.n);
          }
        }
      },
      free: function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); c.remove(); }
    };
  }
  // no WebGL: the same ages drawn thinly on a flat canvas
  function flatView(c) {
    var x = c.getContext("2d"), made = [], W = 1, H = 1, STEP = 9;
    return {
      el: c, size: function (w, h) { c.width = W = Math.round(w); c.height = H = Math.round(h); },
      has: function (i) { return !!made[i]; }, drop: function (i) { made[i] = null; }, pic: function () {},
      shape: function (i) { if (!made[i]) { var b = make(i); made[i] = { f: new Float32Array(b), c: new Uint8Array(b) }; } },
      draw: function (F) {
        x.globalCompositeOperation = "source-over"; x.fillStyle = "rgb(" + F.bg.join(",") + ")"; x.fillRect(0, 0, W, H);
        var cx = W / 2 * (1 + F.sx), cy = H / 2 * (1 - F.sy), k = H / 2 * F.fit;
        x.globalCompositeOperation = "lighter";
        function dot(px, py, pz, col, a) { var w = 3.2 / Math.max(.3, 3.2 - pz); x.fillStyle = "rgba(" + col + "," + a + ")"; x.fillRect(cx + px * k * w, cy - py * k * w, 2.2 * w, 2.2 * w); }
        this.shape(F.a); this.shape(F.b);
        if (F.dim > .01) for (var i = 0; i < N; i += STEP) { var A = made[F.a], B = made[F.b], f = F.f, o = i * 4, m = Math.sin(f * 3.14159) * ((i % 97) / 97);
          var from = f < .5 ? A : B; dot((A.f[o] + (B.f[o] - A.f[o]) * f) * (1 + m), (A.f[o + 1] + (B.f[o + 1] - A.f[o + 1]) * f) * (1 + m), A.f[o + 2] + (B.f[o + 2] - A.f[o + 2]) * f, from.c[i * 16 + 12] + "," + from.c[i * 16 + 13] + "," + from.c[i * 16 + 14], (from.c[i * 16 + 15] / 255 * F.dim).toFixed(2)); }
        if (F.T >= 0 && F.T < 5) { seed = 3; for (var j = 0; j < 2600; j++) { var v = dir(), sp = .35 + 3 * Math.pow(R(), 2), r = sp * (1 - Math.exp(-F.T * 2)) / 2; dot(v[0] * r, v[1] * r, v[2] * r, F.T < .6 ? "230,240,255" : F.T < 1.8 ? "255,190,90" : "190,60,20", (1 - smooth(3, 5, F.T)).toFixed(2)); } }
        x.globalCompositeOperation = "source-over";
        if (F.flash > .004) { x.fillStyle = "rgba(230,238,255," + Math.min(1, F.flash) + ")"; x.fillRect(0, 0, W, H); }
        F.pics.forEach(function (P) { var p = pics[P.i]; if (!p) return; var w = 3.2 / Math.max(.3, 3.2 - P.z); x.globalAlpha = 1 - P.diss; x.drawImage(p.canvas, cx + (P.x - P.hw) * k * w, cy - (P.y + P.hh) * k * w, 2 * P.hw * k * w, 2 * P.hh * k * w); x.globalAlpha = 1; });
      },
      free: function () { c.remove(); }
    };
  }

  // ---- time: u counts the stations; u between two of them is between two ages ----
  var u = 0, shownU = 0, begun = false, running = false, boomAt = -1e9, held = false, armed = false, card = -1, seen = false, raf = 0, last = 0, clock = 0, go = 0, vel = 0, drift = false, wide = true, size = [0, 0], px = 0, py = 0, ambient = 0;
  var NOW = 2026;
  function ago(y) {
    if (y >= 9.95e8) return (y / 1e9).toFixed(y >= 1.36e10 ? 1 : y >= 1e10 ? 1 : 1) + " billion years ago";
    if (y >= 1e6) return (y >= 1e7 ? Math.round(y / 1e6) : (y / 1e6).toFixed(1)) + " million years ago";
    if (y >= 12000) return (Math.round(y / 1000) * 1000).toLocaleString("en-US") + " years ago";
    var cal = Math.round(NOW - y);
    if (cal <= 0) return (Math.round(-cal / 100) * 100 || 1) + " BCE";
    return cal >= NOW ? "today" : cal < 1000 ? cal + " CE" : String(cal);
  }
  function yearsAt(v) { var i = Math.min(LAST_S - 1, Math.floor(v)), f = v - i, a = Math.log(S[i].y + 1), b = Math.log(S[i + 1].y + 1); return Math.exp(a + (b - a) * f) - 1; }
  function showCard(i) {
    if (i === card) return; card = i;
    [].forEach.call(cardEls, function (c, k) { c.classList.toggle("khx-on", k === i); c.setAttribute("aria-hidden", k !== i); });
  }
  function hud() {
    var near = Math.round(shownU), at = Math.abs(shownU - near) < .2;
    yearEl.textContent = at && S[near].clock ? S[near].clock : ago(yearsAt(shownU));
    knob.style.top = (shownU / LAST_S * 100) + "%";
    mark.style.left = ((1 - yearsAt(shownU) / 13.8e9) * 100).toFixed(3) + "%";
    rail.setAttribute("aria-valuenow", near + 1); rail.setAttribute("aria-valuetext", S[near].name + ", " + S[near].date);
    var T = (performance.now() - boomAt) / 1000;
    showCard(begun && (shownU > .25 || T > 2.2 || calm()) && Math.abs(shownU - near) < .42 ? near : -1);
    var label = !begun ? "Begin" : running ? "Stop" : u >= LAST_S ? "Again" : "Run";
    if (leverT.textContent !== label) { leverT.textContent = label; leverB.classList.toggle("khx-down", running); }
  }
  function frameData(now) {
    var T = begun ? (now - boomAt) / 1000 : -1, a = Math.min(LAST_S, Math.floor(shownU)), b = Math.min(LAST_S, a + 1), f = shownU - a;
    var A = SHAPES[S[a].shape], B = SHAPES[S[b].shape], bg = mixc(hex(A.bg), hex(B.bg), f);
    var shake = T >= 0 && T < 1.6 ? Math.exp(-T * 3.2) * .035 : 0;
    var F = { a: begun && a === 0 ? 1 : a, b: b, zoom: begun && a === 0 ? .55 + .45 * f : 1, f: smooth(.12, .88, f), ma: A.m, mb: B.m, time: clock, bg: bg.map(Math.round), T: calm() ? -1 : T,
      yaw: Math.sin(clock * .13) * .1 + px * .16, pit: Math.sin(clock * .1) * .045 + py * .08,
      sx: (wide ? .2 : -.14) + Math.sin(T * 71) * shake, sy: (wide ? .02 : .5) + Math.cos(T * 53) * shake, fit: wide ? .93 : .62,
      px: wide ? size[1] / 660 : .75, go: go, len: .03 + Math.min(1.1, Math.abs(vel) * .55), tun: !begun ? 0 : Math.min(.7, .1 + Math.abs(vel) * .6) * smooth(1.5, 3.5, T),
      rush: clip(vel, -1, 1) * .4, air: [255, 150, 80], airA: 0, core: 0, flash: 0, pics: [], dim: 1 };
    if (!begun) { F.core = .75 + .25 * Math.sin(clock * 2.6) * Math.sin(clock * 1.3); F.sx = 0; F.sy = wide ? .04 : .12; F.yaw = px * .2; }
    else if (!calm()) {
      if (shownU < 1) F.dim = Math.max(smooth(2.4, 5, T), smooth(.15, .8, shownU));
      F.flash = T < 1.4 ? Math.exp(-T * 6.5) * 1.15 : 0;
      F.sx *= smooth(1.6, 4, T); if (!wide) F.sy = .12 + (F.sy - .12) * smooth(1.6, 4, T); F.core = shownU < .5 ? Math.exp(-T * 1.6) * (1 - shownU * 2) : 0;
    }
    var glow = mixc(hex(A.bg), hex(B.bg), f); F.air = [Math.min(255, glow[0] * 7), Math.min(255, glow[1] * 7), Math.min(255, glow[2] * 7)]; F.airA = begun ? .11 : 0;
    var solid = 0;
    for (var i = Math.max(0, a - 0); i <= b; i++) {
      var p = pics[i]; if (!p || !begun) continue;
      var r = shownU - i; if (r <= -.72 || r >= .72) continue;
      var diss = calm() ? (Math.abs(r) < .5 ? 0 : 1) : r < -.24 ? smooth(.24, .68, -r) : smooth(.3, .7, r);
      var maxW = wide ? Math.min(1.15, size[0] / size[1] * .52) : size[0] / size[1] * 1.16, maxH = wide ? .64 : .5, hw = maxH * p.ar, hh = maxH;
      if (hw > maxW) { hw = maxW; hh = hw / p.ar; }
      F.pics.push({ i: i, hw: hw, hh: hh, diss: diss, x: (wide ? .12 : 0) + (r > 0 ? r * r * 3.4 : r * -.5), y: (wide ? .06 : .06) + Math.sin(clock * .5 + i) * .016,
        z: r < 0 ? r * 4.4 : r * 2.2, spin: r * .75 + Math.sin(clock * .33 + i) * .07, tint: F.air.map(function (c) { return Math.min(255, c * .6 + 110); }) });
      solid = Math.max(solid, 1 - diss);
    }
    F.dim *= 1 - .55 * solid;
    return F;
  }
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    wide = w >= 700; stage.classList.toggle("khx-narrow", !wide);
    if (V && (w !== size[0] || h !== size[1])) { size = [w, h]; V.size(w, h); }
  }
  function render(now) { if (!V) return; resize(); if (size[0]) V.draw(frameData(now)); hud(); }
  function frame(now) {
    raf = 0;
    if (!root.isConnected) return free();
    if (!seen || document.hidden || !V) return;
    var dt = last ? Math.min(.05, Math.max(0, (now - last) / 1000)) : .016; last = now; clock += dt;
    var T = (performance.now() - boomAt) / 1000;
    if (running && T > 3.4) {
      var f = u - Math.floor(u), s = Math.sin(Math.PI * f); u += dt * (.35 + 1.3 * s * s);        // slower at each station: about forty seconds in all
      if (u >= LAST_S) { u = LAST_S; running = false; }
    } else if (drift && !held && begun && u < LAST_S && !running) u = Math.min(LAST_S, u + dt * .025);
    var was = shownU; shownU += (u - shownU) * Math.min(1, dt * 7); if (Math.abs(u - shownU) < .0005) shownU = u;
    vel += ((shownU - was) / dt - vel) * Math.min(1, dt * 5); go += dt * (.06 + vel * 3.4);
    render(performance.now());
    sound(dt);
    raf = requestAnimationFrame(frame);
  }
  function kick() {
    if (!V) return;
    if (calm()) { u = Math.round(u); shownU = u; render(performance.now()); return; }
    if (!raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
  }

  // ---- sound, all made here, and only after a press ----
  function hit(o) { if (snd) snd.hit(o); }
  function blast() {
    hit({ f: 320, to: 24, gain: .5, decay: .55, attack: .004 });                                             // the air drops away
    hit({ noise: 1, type: "lowpass", f: 5200, to: 90, q: .5, gain: .85, decay: 1.6, attack: .004 });
    hit({ noise: 1, type: "lowpass", f: 420, to: 36, q: .9, gain: .95, decay: 4.2, attack: .02 });
    hit({ f: 58, to: 21, gain: .8, decay: 3.4, attack: .01 }); hit({ f: 91, to: 30, type: "triangle", gain: .28, decay: 2.2 });
    [[230, .25, 5.5], [130, .6, 6.5], [72, 1.2, 7]].forEach(function (p) { hit({ noise: 1, f: p[0], to: p[0] * .45, q: 1.4, gain: .4, attack: p[1], decay: p[2], at: .25 }); });
    for (var i = 0; i < 26; i++) hit({ noise: 1, f: 300 + Math.random() * 2600, q: 3, gain: .09 * (1 - i / 30), decay: .05 + Math.random() * .12, at: .12 + i * i * .0042 + Math.random() * .06 });
  }
  var VOICE = {
    rumble: function () { hit({ noise: 1, type: "lowpass", f: 110, q: .8, gain: .2, attack: .5, decay: 1.1 }); hit({ f: 41 + Math.random() * 6, gain: .1, attack: .4, decay: 1 }); },
    space: function () { [110, 164.8, 220.6].forEach(function (f, i) { hit({ f: f * (1 + Math.random() * .004), gain: .022 - i * .004, attack: .7, decay: 1.2 }); }); },
    fire: function () { hit({ noise: 1, type: "lowpass", f: 500, gain: .09, attack: .2, decay: 1 }); for (var i = 0; i < 9; i++) hit({ noise: 1, f: 900 + Math.random() * 3600, q: 6, gain: .05 + Math.random() * .08, decay: .008 + Math.random() * .03, at: Math.random() }); },
    rain: function () { hit({ noise: 1, type: "highpass", f: 2600, q: .4, gain: .045, attack: .3, decay: .9 }); for (var i = 0; i < 16; i++) hit({ noise: 1, f: 1800 + Math.random() * 4000, q: 8, gain: .05, decay: .01, at: Math.random() }); },
    sea: function () { hit({ noise: 1, type: "lowpass", f: 260, to: 1100, q: .6, gain: .14, attack: .75, decay: 1.3 }); },
    wind: function () { hit({ noise: 1, f: 380, to: 620, q: 3.5, gain: .06, attack: .6, decay: 1.1 }); },
    hammer: function () { [0, .34, .68].forEach(function (at) { [[1, .1, .5], [2.76, .045, .3], [5.4, .02, .18]].forEach(function (p) { hit({ f: 620 * p[0], gain: p[1], decay: p[2], at: at }); }); hit({ noise: 1, f: 3200, q: 2, gain: .1, decay: .018, at: at }); }); },
    press: function () { hit({ f: 96, to: 62, gain: .3, decay: .14 }); hit({ noise: 1, type: "lowpass", f: 700, gain: .2, decay: .09 }); hit({ noise: 1, f: 1900, q: 9, gain: .07, decay: .12, at: .45 }); },
    steam: function () { [0, .26, .52, .78].forEach(function (at, i) { hit({ noise: 1, f: i ? 1500 : 2300, q: 1.2, gain: i ? .08 : .14, attack: .02, decay: .17, at: at }); hit({ f: 68, gain: .13, decay: .09, at: at }); }); },
    radio: function () { hit({ f: 1180, gain: .03, attack: .01, decay: .1 }); hit({ f: 1180, gain: .03, attack: .01, decay: .1, at: .7 }); hit({ noise: 1, f: 2400, q: 5, gain: .02, attack: .2, decay: .7 }); }
  };
  function sound(dt) {
    if (!begun || calm() || (performance.now() - boomAt) < 5000 || (!running && Math.abs(vel) < .01 && !drift)) return;
    ambient -= dt; if (ambient > 0) return; ambient = 1.05;
    var v = VOICE[S[Math.round(shownU)].sound]; if (v) v();
  }
  function hush() { if (snd) snd.stop(); ambient = 0; }

  // ---- the hands ----
  function begin() {
    if (begun) return;
    begun = true; armed = true; boomAt = performance.now() - 25; u = shownU = 0; running = !calm(); drift = true;
    stage.classList.add("khx-begun"); hush();
    if (calm()) { u = 1; } else blast();
    if (V) { render(performance.now()); }          // the same instant
    kick();
  }
  function move(to) { drift = true; running = false; u = clip(to, 0, LAST_S); if (performance.now() - boomAt < 5000 && u > .05) { boomAt -= 5000; hush(); } kick(); }
  function step(n) { if (!begun) return begin(); move(n > 0 ? Math.floor(u + .5 + .02) + 1 : Math.ceil(u - .5 - .02) - 1); }
  function lead() {
    if (!begun) return begin();
    if (running) { running = false; drift = false; hush(); }
    else if (u >= LAST_S - .01) { begun = false; running = false; u = shownU = 0; boomAt = -1e9; stage.classList.remove("khx-begun"); hush(); begin(); }
    else { running = true; if (u < .1 && performance.now() - boomAt > 5000) boomAt = performance.now() - 4000; }
    hud(); kick();
  }
  point.addEventListener("pointerdown", function (ev) { if (!ev.button) { ev.preventDefault(); begin(); try { stage.focus({ preventScroll: true }); } catch (x) {} } });
  point.addEventListener("click", begin);                                   // keyboard
  leverB.addEventListener("click", function () { lead(); });
  root.querySelectorAll(".khx-step").forEach(function (b) { b.addEventListener("click", function () { step(+b.getAttribute("data-step")); }); });
  stage.addEventListener("keydown", function (ev) {
    var k = { ArrowRight: 1, ArrowDown: 1, PageDown: 3, ArrowLeft: -1, ArrowUp: -1, PageUp: -3 }[ev.key];
    if (k) { ev.preventDefault(); if (!begun) return begin(); move(Math.round(u) + k); }
    else if (ev.key === "Home" && begun) { ev.preventDefault(); move(0); }
    else if (ev.key === "End") { ev.preventDefault(); if (!begun) begin(); move(LAST_S); }
  });
  function drag(node, fn) {
    node.addEventListener("pointerdown", function (ev) {
      if (ev.button || ev.target.closest("a,button") || !begun) return;
      var id = ev.pointerId, x0 = ev.clientX, y0 = ev.clientY, u0 = shownU, far = false;
      armed = true;
      if (node === rail) { held = true; fn(ev); ev.preventDefault(); try { node.setPointerCapture(id); } catch (z) {} }
      function m(mv) {
        if (mv.pointerId !== id) return;
        if (mv.pointerType === "mouse" && !(mv.buttons & 1)) return up(mv);
        if (node === rail) return fn(mv);
        var dx = mv.clientX - x0, dy = mv.pointerType === "touch" ? 0 : mv.clientY - y0;
        if (!far && Math.abs(dx) + Math.abs(dy) < 6) return;
        if (!far) { far = held = true; try { node.setPointerCapture(id); } catch (z) {} }
        move(u0 - (dx + dy) / 170);
      }
      function up(mv) { if (mv.pointerId !== id) return; held = false; window.removeEventListener("pointermove", m); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); }
      window.addEventListener("pointermove", m); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  }
  drag(stage, null);
  drag(rail, function (ev) { var b = q(".khx-track").getBoundingClientRect(); move((ev.clientY - b.top) / b.height * LAST_S); });
  stage.addEventListener("pointerdown", function () { armed = true; });
  stage.addEventListener("pointerenter", function () { if (snd && snd.warm) snd.warm(); });
  stage.addEventListener("pointerleave", function () { armed = false; px = py = 0; if (document.activeElement && stage.contains(document.activeElement)) armed = true; });
  stage.addEventListener("pointermove", function (ev) { if (ev.pointerType === "touch") return; var b = stage.getBoundingClientRect(); px = (ev.clientX - b.left) / b.width - .5; py = (ev.clientY - b.top) / b.height - .5; });
  stage.addEventListener("focusout", function (ev) { if (!stage.contains(ev.relatedTarget)) armed = false; });
  // the wheel is taken only after the reader has pressed or focused the window, and given back at either end
  stage.addEventListener("wheel", function (ev) {
    if (!begun || !(armed || stage.contains(document.activeElement)) || ev.ctrlKey) return;
    var dy = (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) ? ev.deltaY : ev.deltaX) * (ev.deltaMode === 1 ? 33 : ev.deltaMode === 2 ? 600 : 1);
    if ((dy < 0 && u <= 0) || (dy > 0 && u >= LAST_S)) return;
    ev.preventDefault(); move(u + clip(dy, -240, 240) / 300);
  }, { passive: false });
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); }
  });

  (function () {
  // ---- the dated chart, second: the names stand in their own column, so nothing ever runs under them ----
  var LA = d.lanes, EV = d.events, Y1 = 2030, LAST = 2026, at = d.chartAt, sx = 0, view = 0, items = [];
  // five stretches, each with its own scale: the older the time, the closer it is pressed
  var FIRST = Math.min.apply(null, [300].concat(EV.map(function (v) { return v.a; })));
  var CUTS = [FIRST - 40, -12000, -3000, 500, 1750, Y1].filter(function (y, i) { return !i || y > FIRST - 40; }), WIDE = { "-12000": 800, "-3000": 1700, "500": 2800, "1750": 620, "2030": (Y1 - 1750) * 8 };
  var XS = [0]; CUTS.slice(1).forEach(function (y, i) { XS.push(XS[i] + WIDE[y]); });
  var TURN = 1750, OLD = XS[CUTS.indexOf(1750)], END = XS[XS.length - 1] + 190;
  function x(y) { var i = 1; while (i < CUTS.length - 1 && y > CUTS[i]) i++; return XS[i - 1] + (y - CUTS[i - 1]) / (CUTS[i] - CUTS[i - 1]) * (XS[i] - XS[i - 1]); }
  function year(px) { var i = 1; while (i < XS.length - 1 && px > XS[i]) i++; return Math.round(CUTS[i - 1] + (px - XS[i - 1]) / (XS[i] - XS[i - 1]) * (CUTS[i] - CUTS[i - 1])); }
  function clamp(y) { return Math.max(FIRST, Math.min(LAST, y)); }
  function yn(y) { return y < 0 ? (-y >= 10000 ? (-y).toLocaleString("en-US") : -y) + " BCE" : String(y); }
  function when(v) { return v.kind === "century" ? (v.a < 1000 ? "late 4th century" : v.a < 1700 ? "mid 14th century" : "late 18th century") : v.a === v.b ? yn(v.a) : yn(v.a) + "–" + yn(v.b); }
  var years = [-600000, -300000, -100000, -50000, -10000, -8000, -6000, -4000, -3000, -2500, -2000, -1500, -1000, -500, 1, 250, 500, 750, 1000, 1250, 1500].filter(function (y) { return y > FIRST; }), grid = "";
  for (var yy = TURN + 10; yy <= Y1; yy += 10) years.push(yy);
  years.forEach(function (y) { grid += '<i style="left:' + x(y) + 'px"></i>'; });
  var chart = root.querySelector(".kfh");
  chart.innerHTML = '<div class="kfh-head"><p class="kfh-title" role="heading" aria-level="2">The dated chart of what people have recorded</p>' +
    '<ul class="kfh-key"><li class="kfh-k-date">a single year</li><li class="kfh-k-span">a span of years</li><li class="kfh-k-cent">dated only by century</li><li class="kfh-k-none">no year given: holds throughout</li><li><u>underlined</u> has its own page</li><li>the older the time, the closer it is pressed</li></ul></div>' +
    '<div class="kfh-body"><div class="kfh-row kfh-ruler"><div class="kfh-name kfh-yeartag"></div><div class="kfh-view"><div class="kfh-pan" style="width:' + END + 'px">' +
    years.map(function (y) { return '<span style="left:' + x(y) + 'px">' + yn(y) + "</span>"; }).join("") + '<div class="kfh-hand" role="slider" tabindex="0" aria-label="Year" aria-valuemin="' + FIRST + '" aria-valuemax="' + LAST + '"></div></div></div></div>' +
    LA.map(function (l, n) {
      return '<div class="kfh-row kfh-lane' + (l.undated ? " kfh-undated" : "") + '"><div class="kfh-name">' + link(l.name, l.name) + "</div>" +
        (l.undated ? '<div class="kfh-view"><p class="kfh-idea">' + e(l.undated) + "</p></div>" :
          '<div class="kfh-view"><div class="kfh-pan" style="width:' + END + 'px">' + grid + '<i class="kfh-age" style="left:' + OLD + 'px"></i><i class="kfh-line"></i>' + EV.map(function (v, i) {
            if (v.lane !== n) return "";
            return '<div class="kfh-ev kfh-' + v.kind + '" data-i="' + i + '" style="left:' + x(v.a).toFixed(1) + 'px"><s style="width:' + Math.max(0, x(v.b) - x(v.a)).toFixed(1) + 'px"></s>' +
              (v.link ? link(v.link, v.label) : '<button type="button" data-y="' + v.a + '">' + e(v.label) + "</button>") + "</div>";
          }).join("") + '</div><button type="button" class="kfh-nudge kfh-before"></button><button type="button" class="kfh-nudge kfh-after"></button></div>') + "</div>";
    }).join("") + "</div>" +
    '<div class="kfh-over" aria-hidden="true">' + EV.map(function (v) { return '<i style="left:' + (x(v.a) / END * 100).toFixed(2) + "%;top:" + (6 + v.lane * 3) + 'px"></i>'; }).join("") + "<span></span><b></b>" + [-3000, 500, 1750, 1900, 2000].filter(function (y) { return y > FIRST; }).map(function (y) { return '<u style="left:' + (x(y) / END * 100) + '%">' + yn(y) + "</u>"; }).join("") + "</div>" +
    '<div class="kfh-gather" aria-live="polite"></div>';
  var hnd = chart.querySelector(".kfh-hand"), over = chart.querySelector(".kfh-over"), gather = chart.querySelector(".kfh-gather"), lanes = chart.querySelectorAll(".kfh-lane"), pans = chart.querySelectorAll(".kfh-pan"),
    lines = chart.querySelectorAll(".kfh-line"), window0 = chart.querySelector(".kfh-ruler .kfh-view");
  // measured once for each width: where every name stands, and how many rows its lane needs
  function pack() {
    [].forEach.call(lanes, function (lane) {
      var list = lane.querySelectorAll(".kfh-ev"), rows = [];
      if (!list.length) return;
      var mine = [];
      [].forEach.call(list, function (node) {
        var v = EV[node.getAttribute("data-i")], name = node.lastElementChild, a = x(v.a);
        node.classList.remove("flip");
        var w = name.offsetWidth + 10, flip = a + w + 6 > END, lo = flip ? a - w - 4 : a - 6, hi = flip ? a + 8 : Math.max(a + w, x(v.b));
        node.classList.toggle("flip", flip);
        var k = 0; while (rows[k] > lo) k++;
        rows[k] = hi + 12; node.style.top = (k * 24 + 3) + "px";
        mine.push({ node: node, v: v, lo: lo, hi: flip ? a + 8 : a + w, a: a, b: x(v.b) });
      });
      lane.kfh = mine; lane.querySelector(".kfh-view").style.height = rows.length * 24 + 8 + "px";
    });
  }
  // while the chart is carried along only numbers are compared: a name shows whole or not at all
  function place() {
    [].forEach.call(pans, function (p) { p.style.transform = "translateX(" + (-sx).toFixed(1) + "px)"; });
    [].forEach.call(lanes, function (lane) {
      if (!lane.kfh) return;
      var inView = false, before = null, after = null;
      lane.kfh.forEach(function (m) {
        var whole = m.lo >= sx - 2 && m.hi <= sx + view;
        m.node.classList.toggle("gone", !whole);
        if (m.b >= sx + 4 && m.a <= sx + view - 4) inView = true;
        else if (m.b < sx + 4) { if (!before || m.v.a > before.v.a) before = m; }
        else if (!after || m.v.a < after.v.a) after = m;
      });
      var l = lane.querySelector(".kfh-before"), r2 = lane.querySelector(".kfh-after");
      l.hidden = inView || !before; r2.hidden = inView || !after;
      if (!l.hidden) { l.textContent = "← " + yn(before.v.a); l.setAttribute("data-y", before.v.a); }
      if (!r2.hidden) { r2.textContent = yn(after.v.a) + " →"; r2.setAttribute("data-y", after.v.a); }
    });
    var s = over.querySelector("span"); s.style.left = sx / END * 100 + "%"; s.style.width = Math.min(1, view / END) * 100 + "%";
  }
  function pan(to) { sx = Math.max(0, Math.min(END - view, to)); place(); }
  function entries(y) {
    return '<div class="kfh-year">' + yn(y) + "</div><dl>" + LA.map(function (l, n) {
      var head = '<div><dt>' + link(l.name, l.name), mine = EV.filter(function (v) { return v.lane === n && v.a <= y; });
      if (l.undated) return head + "<small>no year given</small></dt><dd>" + e(l.undated) + "</dd></div>";
      if (!mine.length) return head + '</dt><dd class="kfh-nil">Nothing dated yet.</dd></div>';
      var now = mine.filter(function (v) { return v.b >= y && (v.b > v.a || v.a === y); });
      var v = now.length ? now[now.length - 1] : mine.sort(function (p, r3) { return p.b - r3.b; })[mine.length - 1];
      return head + "<small>" + (now.length ? "" : "last before: ") + when(v) + "</small></dt><dd" + (now.length ? ' class="kfh-now"' : "") + ">" + e(v.say) + "</dd></div>";
    }).join("") + "</dl>";
  }
  var lit = [];
  function setYear(y, follow) {
    at = clamp(y); var px = x(at);
    hnd.style.left = px + "px"; hnd.textContent = yn(at); hnd.setAttribute("aria-valuenow", at);
    [].forEach.call(lines, function (l) { l.style.left = px + "px"; });
    [].forEach.call(chart.querySelectorAll(".kfh-ev"), function (node) { var v = EV[node.getAttribute("data-i")]; node.classList.toggle("on", v.a <= at && (v.b > v.a ? v.b >= at : v.a === at)); });
    over.querySelector("b").style.left = px / END * 100 + "%";
    if (follow) pan(px - view / 2); else if (px < sx + 34) pan(px - 34); else if (px > sx + view - 34) pan(px - view + 34); else place();
    gather.innerHTML = entries(at);
  }
  // the year's entries take the room of the fullest year, so nothing below ever moves
  function room() {
    var seenY = {}, tall = 0; gather.style.height = "";
    EV.forEach(function (v) { [v.a, v.b].forEach(function (y) { seenY[y] = 1; }); });
    Object.keys(seenY).concat([FIRST, LAST]).forEach(function (y) { gather.innerHTML = entries(+y); tall = Math.max(tall, gather.offsetHeight); });
    gather.style.height = tall + "px"; gather.innerHTML = entries(at);
  }
  function drag(node, f, slide) {
    node.addEventListener("pointerdown", function (ev) {
      if (ev.button || ev.target.closest("a,button")) return;
      var x0 = ev.clientX, s0 = sx, far = false, id = ev.pointerId;
      if (!slide) { f(ev); ev.preventDefault(); }
      function move(m) {
        if (m.pointerId !== id) return;
        if (m.pointerType === "mouse" && !(m.buttons & 1)) return up(m);
        if (!slide) return f(m);
        if (!far && Math.abs(m.clientX - x0) < 6) return;
        if (!far) { far = true; try { node.setPointerCapture(id); } catch (z) {} }
        pan(s0 - (m.clientX - x0));
      }
      function up(m) {
        if (m.pointerId !== id) return;
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (slide && !far && m.type === "pointerup") setYear(year(m.clientX - window0.getBoundingClientRect().left + sx));
      }
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });
  }
  chart.querySelectorAll(".kfh-view").forEach(function (v) { if (!v.querySelector(".kfh-idea")) drag(v, null, true); v.addEventListener("wheel", function (ev) { var dx = ev.deltaX || (ev.shiftKey ? ev.deltaY : 0); if (dx) { ev.preventDefault(); pan(sx + dx); } }, { passive: false }); });
  drag(hnd, function (ev) { setYear(year(ev.clientX - window0.getBoundingClientRect().left + sx)); });
  drag(over, function (ev) { var b = over.getBoundingClientRect(); setYear(year((ev.clientX - b.left) / b.width * END), true); });
  hnd.addEventListener("keydown", function (ev) {
    var k = { ArrowLeft: at - 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowUp: at + 1, PageDown: at - 10, PageUp: at + 10, Home: FIRST, End: LAST }[ev.key];
    if (k !== undefined) { ev.preventDefault(); setYear(k); }
  });
  chart.addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-y]"); if (b) setYear(+b.getAttribute("data-y"), b.classList.contains("kfh-nudge"));
  });
  // laid out again only when the width it has been given changes; the year in the middle stays in the middle
  var wide = 0;
  function fit() {
    var w = window0.clientWidth; if (!w || w === wide) return;
    var mid = wide ? sx + view / 2 : null; wide = view = w;
    pack(); room();
    setYear(at, mid == null); if (mid != null) pan(mid - view / 2); else if (w > 700) pan(x(1766));
  }
  fit();
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(window0);
  if (document.fonts) document.fonts.ready.then(function () { wide = 0; fit(); });
  })();

  // ---- alive only while it can be seen ----
  var mo = null, io = null, loaded = false;
  function boot() {
    if (V) return;
    try { V = view(); } catch (x) { sky.textContent = ""; var c = document.createElement("canvas"); sky.appendChild(c); V = flatView(c); if (window.console) console.warn(x); }
    size = [0, 0]; resize();
    warmed = false; pics.forEach(function (p, i) { if (p) V.pic(i); });
    if (!loaded) { loaded = true; load(); }
    queue();
    if (window.MutationObserver && !mo) { mo = new MutationObserver(function () { if (!root.isConnected) free(); }); mo.observe(document.body, { childList: true, subtree: true }); }
  }
  function free() { if (raf) cancelAnimationFrame(raf); raf = 0; if (mo) mo.disconnect(); mo = null; if (V) V.free(); V = null; clearTimeout(queued); queued = 0; hush(); }
  if (window.IntersectionObserver) {
    io = new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { boot(); render(performance.now()); kick(); } else { if (raf) cancelAnimationFrame(raf); raf = 0; hush(); } }, { rootMargin: "120px" });
    io.observe(stage);
  } else { seen = true; boot(); kick(); }
  document.addEventListener("visibilitychange", function again() { if (!root.isConnected) return document.removeEventListener("visibilitychange", again); if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; hush(); } else kick(); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (V && seen) requestAnimationFrame(function () { render(performance.now()); }); }).observe(stage);
  // for looking at a single moment
  root.khx = { at: function (v, T) { boot(); seen = false; if (v == null) { begun = false; u = shownU = 0; } else { begun = true; stage.classList.add("khx-begun"); u = shownU = v; boomAt = performance.now() - (T == null ? 60 : T) * 1000; } clock = 3; for (var i = Math.floor(shownU); i <= Math.min(LAST_S, Math.floor(shownU) + 1); i++) V.shape(i); render(performance.now()); }, begin: begin, ready: function () { return pics.filter(function (p, i) { return S[i].pic && !p; }).length; } };
};

/* the card catalogue: twelve drawers, one for each subject of the field. Pulling a drawer brings its typed index cards
   out beneath the cabinet, to be leafed through one at a time. A "see also" line pulls another drawer. */
KPiece.kinds["field-knowledge"] = function (root, d, t) {
  var esc = t.esc, D = d.drawers, at = 0, card = 0;
  root.className = "kpc kpc-field-knowledge";
  function link(page, words, cls, label) { return '<a class="internal-link ' + (cls || "") + '" href="' + esc(page) + '" data-href="' + esc(page) + '"' + (label ? ' aria-label="' + esc(label) + '" title="' + esc(label) + '"' : "") + ">" + words + "</a>"; }
  // oak: long wavering grain and short open pores, drawn once, the same every time
  function oak(w, h) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), s = 11; if (!x) return "none";
    function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
    for (var i = 0; i < 230; i++) { var y = r() * h, a = r() * 3 - 1.5; x.strokeStyle = r() < .65 ? "rgba(24,12,3," + (.1 + r() * .3) + ")" : "rgba(214,164,100," + (.03 + r() * .1) + ")"; x.lineWidth = .5 + r() * 2.2; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + a * 5, w * .65, y - a * 5, w, y); x.stroke(); }
    for (var j = 0; j < 1500; j++) { x.fillStyle = "rgba(20,10,2," + (.15 + r() * .4) + ")"; x.fillRect(r() * w, r() * h, 2 + r() * 7, 1); }
    return "url(" + c.toDataURL() + ")";
  }
  root.style.setProperty("--oak", oak(640, 300));
  root.innerHTML = '<div class="kn">' +
    '<header class="kn-top"><p class="kn-up">' + link(d.up, esc(d.up)) + '</p><h1>' + esc(d.title) + '</h1><p class="kn-lead">' + esc(d.lead) + "</p></header>" +
    '<div class="kn-cab" role="group" aria-label="Drawers">' + D.map(function (w, i) {
      return '<div class="kn-cell"><button type="button" class="kn-dr" data-i="' + i + '" aria-pressed="false"><span class="kn-hold"><span class="kn-lab"><i>' + w.no + "</i>" + esc(w.page) + '</span></span><span class="kn-pull" aria-hidden="true"></span></button>' + link(w.page, "\u2197", "kn-open", "Open " + w.page) + "</div>";
    }).join("") + "</div>" +
    '<section class="kn-tray" aria-live="polite"></section></div>';
  var tray = root.querySelector(".kn-tray"), drs = [].slice.call(root.querySelectorAll(".kn-dr"));
  function body(w, c) {
    if (c.see) return '<ul class="kn-see">' + c.see.map(function (s) {
      return "<li><p>" + esc(s.words) + '</p><button type="button" class="kn-go" data-i="' + s.to + '"><span>See also</span> ' + esc(D[s.to].page) + " \u2192</button></li>"; }).join("") + "</ul>";
    return (c.head ? '<p class="kn-head">' + esc(c.head) + "</p>" : "") + c.words.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("");
  }
  // sound: struck and rubbed things, made on the spot; only 10 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 10) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1.8 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  function flick(at, g) { rub(at, 3900, .8, .11 * g, .018); rub(at + .006, 1700, 1.2, .05 * g, .012); }
  function setDown(at) { rub(at, 1500, .7, .2, .03, "lowpass"); rub(at, 2700, 2, .06, .012); ring(at, 190, .05, .03, 140); }
  function riffle(at, n) { for (var i = 0; i < n; i++) flick(at + i * .028 + Math.random() * .008, .6 + .4 * i / n); }
  // oak on oak, running out: grain catching as it goes, then the stop
  function slide(at, g, len, out) {
    rub(at, out ? 480 : 640, 1.3, .2 * g, len, "bandpass", out ? 720 : 420, .035); rub(at, 260, .7, .16 * g, len, "lowpass", 0, .03);
    for (var i = 1; i < 5; i++) rub(at + len * i / 5 + Math.random() * .012, 1100, 3, .04 * g, .012);
    rub(at + len + .02, 800, 3, .17 * g, .03); ring(at + len + .02, 165, .1 * g, .06, 120);
  }
  function brass(at) { rub(at, 4300, 3, .09, .012); ring(at, 2150, .035, .08); ring(at, 3540, .018, .05); ring(at + .03, 2180, .012, .05); }
  function show(move) {
    var w = D[at], c = w.cards[card], n = w.cards.length;
    drs.forEach(function (b, i) { b.classList.toggle("out", i === at); b.setAttribute("aria-pressed", i === at); });
    tray.innerHTML = '<div class="kn-tabs">' + w.cards.map(function (x, i) {
        return '<button type="button" class="kn-tab' + (i === card ? " on" : "") + '" data-c="' + i + '" aria-pressed="' + (i === card) + '">' + esc(x.tab) + "</button>"; }).join("") + "</div>" +
      '<div class="kn-stack" style="--behind:' + (n - 1 - card) + '"><i></i><i></i><i></i>' +
      '<article class="kn-card' + (move && !t.calm ? " in" : "") + '"><header><span>' + w.no + '</span><b class="kn-cn">' + esc(w.page) + "</b>" + link(w.page, "Read the page \u2192", "kn-read", "Read " + w.page) + "</header>" +
      '<div class="kn-text">' + body(w, c) + '</div><footer><button type="button" class="kn-step" data-s="-1" aria-label="Previous card">\u2039</button><b aria-hidden="true"></b>' +
      "<span>" + (card + 1) + " of " + n + '</span><button type="button" class="kn-step" data-s="1">Next card \u203a</button></footer></article></div>';
  }
  function pull(i) {
    var was = at; at = i; card = 0; show(true);
    if (was !== i) { brass(0); slide(.02, 1, .17, true); slide(.05, .5, .1, false); }
    riffle(was === i ? 0 : .2, was === i ? 2 : Math.min(5, D[i].cards.length + 1)); setDown(t.calm ? .1 : .3);
    var r = tray.getBoundingClientRect(); if (r.top + 160 > innerHeight) tray.scrollIntoView({ block: "nearest", behavior: t.calm ? "auto" : "smooth" });
  }
  function leaf(i, sel) { var was = card; card = (i + D[at].cards.length) % D[at].cards.length; show(true);
    if (card !== was) { riffle(0, Math.min(5, Math.abs(card - was))); setDown(t.calm ? .06 : .27); } else flick(0, .7); var f = tray.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link"), b = e.target.closest("button");
    if (a && window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); return; }
    if (!b) return;
    if (b.classList.contains("kn-dr")) pull(+b.dataset.i);
    else if (b.classList.contains("kn-go")) { pull(+b.dataset.i); tray.querySelector(".kn-tab").focus({ preventScroll: true }); }
    else if (b.classList.contains("kn-tab")) leaf(+b.dataset.c, '.kn-tab[data-c="' + b.dataset.c + '"]');
    else if (b.classList.contains("kn-step")) leaf(card + +b.dataset.s, '.kn-step[data-s="' + b.dataset.s + '"]');
  });
  tray.addEventListener("keydown", function (e) {
    var s = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (s) { e.preventDefault(); leaf(card + s, ".kn-tab.on"); }
  });
  // the cabinet is wider than a narrow reading column: take the width of the pane, up to 1140
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none";
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  var watched = false;
  function soon() {
    requestAnimationFrame(function () {
      widen(); var view = root.closest(".markdown-preview-view");
      if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(function () { requestAnimationFrame(widen); }).observe(view); }
    });
  }
  if (window.ResizeObserver) new ResizeObserver(soon).observe(root);
  show(false);
  if (snd) snd.toggle(root);
};

/* field-law: a bound volume lying open, a leather thumb tab for each title. A tab turns to its two facing pages.
   Every page is in the book from the start, so each side is as tall as its longest page and nothing jumps. */
KPiece.kinds["field-law"] = function (root, d, t) {
  var P = "lw", e = t.esc, T = d.titles, N = T.length, at = 0, leaf = null, settle = null;
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  function link(page, words) { return '<a class="internal-link" href="' + e(page) + '" data-href="' + e(page) + '">' + e(words || page) + "</a>"; }
  var sec = 0, first = [];
  function run(a, b, c) { return '<div class="lw-run"><span>' + a + "</span><span>" + b + "</span><span>" + c + "</span></div>"; }
  function turn(to, words, cls) { return '<button type="button" class="lw-turn ' + cls + '" data-go="' + to + '">' + words + "</button>"; }
  // one page of a title: its sections, then the authorities they cite at the foot
  function page(i, side) {
    var x = T[i - 1], list = side ? x.right : x.left, before = side ? x.left.reduce(function (n, s) { return n + s.n.length; }, 0) : 0, mark = before, notes = [];
    var body = list.map(function (s) {
      var sups = s.n.map(function (k) { notes.push(x.notes[k]); return "<sup>" + (++mark) + "</sup>"; }).join("<sup>,</sup>");
      return '<div class="lw-sec"><p class="lw-catch">' + e(s.c) + '</p><p class="lw-t"><b>§ ' + (++sec) + ".</b> " + e(s.t) + sups + "</p></div>";
    }).join("");
    var no = i * 2 + side, head = side ? run("", "Title " + ROMAN[i - 1] + " · " + e(x.page), no) : run(no, e(d.title), "");
    var top = side ? "" : '<div class="lw-head"><span>Title ' + ROMAN[i - 1] + '</span><p role="heading" aria-level="2">' + link(x.page) + "</p></div>";
    var foot = notes.length ? '<ol class="lw-notes">' + notes.map(function (n, k) { return '<li><sup>' + (before + k + 1) + "</sup> " + link(n.page) + (n.page.indexOf(n.words) < 0 ? ", " + e(n.words) : "") + ".</li>"; }).join("") + "</ol>" : "";
    return top + body + '<div class="lw-foot">' + foot + "</div>" + (side ? (i < N ? turn(i + 1, "Title " + ROMAN[i] + " →", "lw-on") : turn(0, "The titles →", "lw-on")) : turn(i - 1, i > 1 ? "← Title " + ROMAN[i - 2] : "← The titles", "lw-back")) + head;
  }
  var left = [], right = [];
  left[0] = '<div class="lw-title"><p class="lw-small">' + link(d.up) + '</p><p class="lw-name" role="heading" aria-level="1">' + e(d.title) + '</p><i></i>' +
    d.lead.map(function (s) { return "<p>" + e(s) + "</p>"; }).join("") + "</div>";
  right[0] = run("", "Table of titles", "") + '<ol class="lw-toc">' + T.map(function (x, i) {
    return "<li><span>" + ROMAN[i] + "</span>" + link(x.page) + '<button type="button" data-go="' + (i + 1) + '" aria-label="Turn to ' + e(x.page) + '">' + (i * 2 + 2) + "</button></li>"; }).join("") + "</ol>" +
    turn(1, "Title I →", "lw-on");
  for (var i = 1; i <= N; i++) { first[i] = sec + 1; left[i] = page(i, 0); right[i] = page(i, 1); }
  function side(list, cls) { return '<div class="lw-side ' + cls + '">' + list.map(function (h, i) { return '<div class="lw-pg" data-s="' + i + '">' + h + "</div>"; }).join("") + "</div>"; }
  root.className = "kpc kpc-field-law";
  root.setAttribute("lang", "en");
  root.innerHTML = '<div class="lw-wrap"><div class="lw-board"><div class="lw-edge lw-el" aria-hidden="true"></div><div class="lw-spread">' + side(left, "lw-v") + side(right, "lw-r") +
    '</div><div class="lw-edge lw-er" aria-hidden="true"></div></div><nav class="lw-index" aria-label="Titles">' + T.map(function (x, i) {
      return '<button type="button" class="lw-tab" data-go="' + (i + 1) + '"><i>' + ROMAN[i] + "</i><span>" + e(x.page) + "</span></button>"; }).join("") +
    '<button type="button" class="lw-all" data-go="0">Table of titles</button></nav></div>';

  var board = root.querySelector(".lw-board"), spread = root.querySelector(".lw-spread"), V = root.querySelectorAll(".lw-v>.lw-pg"), Rr = root.querySelectorAll(".lw-r>.lw-pg");
  function show(list, i) { list.forEach(function (p, k) { p.classList.toggle("lw-cur", k === i); }); }
  function mark(i) {
    // the leaves already turned lie to the left, those still to come to the right
    board.style.setProperty("--l", (4 + i * 2) + "px"); board.style.setProperty("--r", (4 + (N - i) * 2) + "px");
    root.querySelectorAll(".lw-tab,.lw-all").forEach(function (b) { var on = +b.dataset.go === i; b.classList.toggle("lw-cur", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  }
  // sound: struck and rubbed things, made on the spot; only 10 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 10) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1.5 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  // the leather tab under the thumb, then paper: n leaves go over together, so a far title is a thicker fall of pages
  function thumb() { rub(0, 900, 1.2, .16, .025); rub(.004, 2600, 2, .04, .01); }
  function sweep(n, len) {
    var g = .8 + Math.min(.5, n / 12);
    rub(.03, 2100, .9, .06 * g, len * .3, "bandpass", 3800, len * .15);
    rub(len * .34, 3600, .7, .075 * g, len * .42, "bandpass", 1600, len * .2);
    for (var i = 0; i < Math.min(6, n); i++) rub(.05 + i * .045 + Math.random() * .015, 4600, 1.2, .08, .014);
  }
  function settled(n) { var g = .8 + Math.min(.6, n / 10); rub(0, 1100, .6, .2 * g, .05, "lowpass"); rub(0, 2900, 1.2, .08 * g, .03); ring(0, 130, .08 * g, .07, 85); }
  function land() { if (leaf) { leaf.remove(); leaf = null; } if (settle) { var f = settle; settle = null; f(); } }
  function go(i) {
    if (i === at || i < 0 || i > N) return;
    land();
    var from = at, on = i > from; at = i; mark(i); thumb();
    if (t.calm || !spread.animate || spread.clientWidth < 700) { show(V, i); show(Rr, i); rub(.03, 3400, .8, .11, .09, "bandpass", 1800, .03); return; }
    sweep(Math.abs(i - from), 1.0);
    // one leaf lifts from one side and comes down on the other: its face is the page left behind, its back the page arrived at
    function face(node, cls) { var c = node.cloneNode(true); c.className = "lw-pg lw-cur"; var f = document.createElement("div"); f.className = "lw-face " + cls; f.appendChild(c); return f; }
    leaf = document.createElement("div"); leaf.className = "lw-leaf " + (on ? "lw-fwd" : "lw-bwd"); leaf.setAttribute("aria-hidden", "true"); leaf.setAttribute("inert", "");
    var a = face((on ? Rr : V)[from], on ? "lw-r" : "lw-v"), b = face((on ? V : Rr)[i], (on ? "lw-v" : "lw-r") + " lw-under");
    leaf.appendChild(a); leaf.appendChild(b); spread.appendChild(leaf);
    if (on) show(Rr, i); else show(V, i);
    settle = function () { show(V, i); show(Rr, i); };
    var deg = on ? -180 : 180, me = leaf;
    leaf.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + deg * .12 + "deg)", offset: .24 }, { transform: "rotateY(" + deg * .72 + "deg)", offset: .64 }, { transform: "rotateY(" + deg + "deg)" }],
      { duration: 1050, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }).onfinish = function () { if (leaf === me) { land(); settled(Math.abs(i - from)); } };
  }
  show(V, 0); show(Rr, 0); mark(0);
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); return; }
    var b = ev.target.closest("[data-go]"); if (!b) return;
    var i = +b.dataset.go, inPage = !!b.closest(".lw-pg");
    go(i);
    // a button on a page goes with the page: keep the keyboard on the matching tab, and on a narrow screen bring the page up
    if (inPage) root.querySelector('.lw-index [data-go="' + i + '"]').focus({ preventScroll: true });
    if (spread.clientWidth < 700) board.scrollIntoView({ block: "start", behavior: t.calm ? "auto" : "smooth" });
  });
  root.addEventListener("keydown", function (ev) {
    var to = ev.key === "ArrowRight" || ev.key === "PageDown" ? at + 1 : ev.key === "ArrowLeft" || ev.key === "PageUp" ? at - 1 : null;
    if (to === null || to < 0 || to > N) return;
    ev.preventDefault(); var inPage = !!ev.target.closest(".lw-pg"); go(to); if (inPage) root.querySelector('.lw-index [data-go="' + to + '"]').focus({ preventScroll: true });
  });
  // the open book is wider than a narrow reading column: take the width of the pane, up to 1140
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) { var watched = false, fit = function () { widen(); var v = root.closest(".markdown-preview-view"); if (v && !watched) { watched = true; new ResizeObserver(fit).observe(v); } }; new ResizeObserver(fit).observe(root); fit(); }
  if (snd) snd.toggle(root);
};

/* field-mind: a brass and leather kaleidoscope seen from the eye end. The pieces are cut from photographs of
   real glass and stone; each subject has its own glass and its own lie of it. The ring carries the ten names. */
KPiece.kinds["field-mind"] = function (root, d, t) {
  var esc = t.esc, S = d.subjects, N = S.length, TAU = Math.PI * 2, W = TAU / 12;
  var pos = 0, vel = 0, goal = 0, shown = -1, held = null, moving = false, seen = true, raf = 0, last = 0, clock = 0, drawnAt = 0;
  function link(page, words) { return '<a class="internal-link" href="' + esc(page) + '" data-href="' + esc(page) + '">' + words + "</a>"; }
  function mod(n) { return ((n % N) + N) % N; }
  root.className = "kpc kpc-field-mind";
  root.innerHTML = '<div class="kl"><div class="kl-eye"><div class="kl-barrel"><canvas aria-hidden="true"></canvas><svg class="kl-ring" tabindex="0" role="group" aria-label="The ring. Drag it, or use the left and right arrows."></svg></div></div>' +
    '<div class="kl-side"><p class="kl-up">' + link(d.up, esc(d.up)) + '</p><p class="kl-title" role="heading" aria-level="1">' + esc(d.title) + '</p><p class="kl-lead">' + esc(d.lead) + '</p><div class="kl-cards" aria-live="polite">' +
    S.map(function (s) {
      return '<section class="kl-card"><p class="kl-name" role="heading" aria-level="2">' + link(s.page, esc(s.page)) + "</p>" + s.words.map(function (w) { return "<p>" + esc(w) + "</p>"; }).join("") +
        '<p class="kl-credit">Glass: <a class="kl-src" href="' + esc(s.glass.page) + '" target="_blank" rel="noopener">' + esc(s.glass.credit) + "</a></p></section>"; }).join("") +
    "</div></div></div>";
  var barrel = root.querySelector(".kl-barrel"), cv = root.querySelector("canvas"), svg = root.querySelector("svg"), cards = root.querySelectorAll(".kl-card"), cx = cv.getContext("2d");
  var chamber = document.createElement("canvas"), ch = chamber.getContext("2d");

  /* ---- the glass: one photograph for each subject, and a fixed lie of pieces cut from it ---- */
  function rng(a) { return function () { a = a + 0x6D2B79F5 | 0; var x = Math.imul(a ^ a >>> 15, 1 | a); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  var SETS = S.map(function (s, i) {
    var r = rng(1009 + i * 77), P = [], n = 30;
    for (var k = 0; k < n; k++) {
      var kind = k % 7 === 3 ? 2 : k % 5 === 1 ? 1 : 0, big = k < 9, sides = 3 + Math.floor(r() * 4), v = [];
      for (var j = 0; j < sides; j++) { var a = (j + r() * .6) / sides * TAU, m = .65 + r() * .5; v.push([Math.cos(a) * m * (kind === 1 ? 1.9 : 1), Math.sin(a) * m * (kind === 1 ? .34 : 1)]); }
      P.push({ kind: kind, v: v, r: (.08 + .92 * Math.sqrt((k + r()) / n)), a: r() * (W + .24) - .12, s: (big ? .12 + r() * .1 : .045 + r() * .075) * (kind === 2 ? .7 : 1),
        rot: r() * TAU, u: r(), w: r(), z: .16 + r() * .34, d: r(), ph: r() * TAU, tint: s.tints[Math.floor(r() * s.tints.length)], deep: r() });
    }
    P.sort(function () { return r() - .5; });
    return { P: P, u: r(), w: r(), img: null, tints: s.tints };
  });
  function load(i) {
    var im = new Image(), g = S[i].glass;
    im.onload = function () {
      var c = document.createElement("canvas"), side = Math.min(im.naturalWidth, im.naturalHeight), crop = g.crop || 1;
      c.width = c.height = 900; side *= crop;
      c.getContext("2d").drawImage(im, (im.naturalWidth - side) * (g.x == null ? .5 : g.x), (im.naturalHeight - side) * (g.y == null ? .5 : g.y), side, side, 0, 0, 900, 900);
      SETS[i].img = c; draw();
    };
    im.src = g.src;
  }

  function path(ch, p, s) {
    ch.beginPath();
    if (p.kind === 2) ch.arc(0, 0, s, 0, TAU);
    else p.v.forEach(function (q, j) { ch[j ? "lineTo" : "moveTo"](q[0] * s, q[1] * s); });
    ch.closePath();
  }
  // one piece of glass: the photograph, a stain of old colour, the light across it, and the dark of its edge
  // cut and shaded once for each size, then only moved: turning and drifting cost next to nothing
  function cut(set, p, R) {
    var s = p.s * R, half = Math.ceil(s * 3), el = p.sprite || (p.sprite = document.createElement("canvas")), ch = el.getContext("2d");
    el.width = el.height = half * 2; ch.translate(half, half);
    ch.shadowColor = "rgba(8,4,2,.6)"; ch.shadowBlur = s * .35; ch.shadowOffsetY = s * .12;
    path(ch, p, s); ch.fillStyle = p.tint; ch.fill(); ch.shadowColor = "transparent"; ch.clip();
    if (set.img) { var w = p.z * 900; ch.drawImage(set.img, p.u * (900 - w), p.w * (900 - w), w, w, -s * 1.9, -s * 1.9, s * 3.8, s * 3.8); }
    if (p.deep < (p.kind === 2 ? 0 : .62)) { ch.globalCompositeOperation = p.deep < .3 ? "multiply" : "soft-light"; ch.globalAlpha = p.deep < .3 ? .66 : .9; ch.fillStyle = p.tint; ch.fillRect(-s * 2, -s * 2, s * 4, s * 4); ch.globalAlpha = 1; ch.globalCompositeOperation = "source-over"; }
    var g = p.kind === 2 ? ch.createRadialGradient(-s * .35, -s * .4, 0, 0, 0, s) : ch.createLinearGradient(-s, -s, s, s);
    g.addColorStop(0, "rgba(255,246,220," + (p.kind === 2 ? .7 : .34) + ")"); g.addColorStop(.45, "rgba(255,240,210,0)"); g.addColorStop(1, p.kind === 2 ? "rgba(10,4,2,.22)" : "rgba(10,4,2,.55)");
    ch.fillStyle = g; ch.fillRect(-s * 2, -s * 2, s * 4, s * 4);
    path(ch, p, s); ch.lineWidth = Math.max(2, R * .013); ch.strokeStyle = "rgba(14,9,5,.82)"; ch.stroke();
    ch.lineWidth = Math.max(1, R * .003); ch.strokeStyle = "rgba(255,238,200,.42)"; ch.stroke();
  }
  function piece(set, p, R, r, a, rot) {
    var key = R + (set.img ? "+" : "");
    if (p.key !== key) { p.key = key; cut(set, p, R); }
    ch.save(); ch.translate(Math.cos(a) * r * R, Math.sin(a) * r * R); ch.rotate(rot); ch.drawImage(p.sprite, -p.sprite.width / 2, -p.sprite.height / 2); ch.restore();
  }
  function ground(set, R, alpha) {
    ch.globalAlpha = alpha; ch.fillStyle = set.tints[0]; ch.fillRect(-R, -R, R * 3, R * 2);
    if (set.img) ch.drawImage(set.img, set.u * 200, set.w * 200, 700, 700, -R * .08, -R * .5, R * 1.2, R * 1.2);
    ch.globalCompositeOperation = "soft-light"; ch.globalAlpha = alpha * .8; ch.fillStyle = set.tints[0]; ch.fillRect(-R, -R, R * 3, R * 2); ch.globalCompositeOperation = "source-over";
    ch.globalAlpha = 1;
  }
  function ease(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
  // between two subjects the old pieces swirl out past the rim and the new ones fall in behind them
  function fill(R) {
    var i = Math.floor(pos + 1e-6), f = pos - i; if (f < .001) f = 0;
    var A = SETS[mod(i)], B = SETS[mod(i + 1)], wob = t.calm ? 0 : 1;
    ch.setTransform(1, 0, 0, 1, 2, 2); ch.clearRect(-2, -2, chamber.width, chamber.height);
    ground(A, R, 1); if (f) ground(B, R, ease(f));
    function lay(set, p, e, way) {
      if (e >= 1) return;
      var sway = Math.sin(clock * .00032 + p.ph) * wob;
      piece(set, p, R, p.r + e * 1.15 + sway * .006, p.a + way * e * (.9 + p.d) + sway * .012, p.rot + way * e * (2 + p.ph) + sway * .09);
    }
    A.P.forEach(function (p) { lay(A, p, f ? ease((f - p.d * .42) / .5) : 0, 1); });
    if (f) B.P.forEach(function (p) { lay(B, p, 1 - ease((f - .08 - p.d * .42) / .5), -1); });
  }
  function draw() {
    var C = cv.width; if (!C) return;
    var R = C / 2;
    fill(R);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, C, C);
    for (var k = 0; k < 12; k++) {
      // two mirrors at thirty degrees: every other wedge is the chamber seen in reverse
      cx.setTransform(1, 0, 0, 1, R, R); cx.rotate(pos * Math.PI / 10 - Math.PI / 2 + (k + k % 2) * W);
      if (k % 2) cx.scale(1, -1);
      cx.beginPath(); cx.moveTo(-1, 0); cx.arc(0, 0, R, -.003, W + .003); cx.closePath();
      cx.save(); cx.clip(); cx.drawImage(chamber, -2, -2); cx.restore();
    }
    // daylight through the glass: it lifts the colour toward the middle without bleaching it
    cx.setTransform(1, 0, 0, 1, R, R); cx.globalCompositeOperation = "soft-light";
    var day = cx.createRadialGradient(-R * .15, -R * .2, 0, 0, 0, R);
    day.addColorStop(0, "rgba(255,240,205,.85)"); day.addColorStop(.75, "rgba(255,226,180,.3)"); day.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = day; cx.fillRect(-R, -R, C, C); cx.globalCompositeOperation = "source-over";
    var g = cx.createRadialGradient(0, 0, R * .1, 0, 0, R);
    g.addColorStop(0, "rgba(255,232,190,.14)"); g.addColorStop(.55, "rgba(0,0,0,0)"); g.addColorStop(.86, "rgba(10,5,2,.34)"); g.addColorStop(1, "rgba(6,3,1,.92)");
    cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, R, 0, TAU); cx.fill();
    drawnAt = clock;
  }

  /* ---- the brass ring: knurled rim, the ten names engraved in two lines, a pin that rides to the one in view ---- */
  var size = 0, knurl, pin;
  function arc(r, deg, flip) {
    var a0 = (deg - 17.5 - 90) * Math.PI / 180, a1 = (deg + 17.5 - 90) * Math.PI / 180;
    if (flip) { var h = a0; a0 = a1; a1 = h; }
    return "M" + r * Math.cos(a0) + " " + r * Math.sin(a0) + "A" + r + " " + r + " 0 0 " + (flip ? 0 : 1) + " " + r * Math.cos(a1) + " " + r * Math.sin(a1);
  }
  function halves(name) {
    var w = name.split(" "), best = 1, score = 1e9;
    for (var k = 1; k < w.length; k++) { var n = Math.max(w.slice(0, k).join(" ").length, w.slice(k).join(" ").length); if (n < score) { score = n; best = k; } }
    return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
  }
  function build(D) {
    var R = D / 2, fs = Math.max(15, Math.min(18, D / 40)), lh = fs * 1.02, leather = Math.max(7, D * .034), rim = Math.max(10, D * .031), band = lh * 2 + Math.max(8, fs * .55);
    var r0 = R - leather, r1 = r0 - rim, r2 = r1 - band, eye = r2 - Math.max(5, D * .012);
    var ring = function (a, b) { return "M" + -a + " 0a" + a + " " + a + " 0 1 0 " + 2 * a + " 0a" + a + " " + a + " 0 1 0 " + -2 * a + " 0M" + -b + " 0a" + b + " " + b + " 0 1 0 " + 2 * b + " 0a" + b + " " + b + " 0 1 0 " + -2 * b + " 0"; };
    var teeth = Math.round(TAU * r0 / 7), defs = "", text = "", ticks = "";
    for (var k = 0; k < teeth; k++) { var a = k / teeth * TAU, c = Math.cos(a), s = Math.sin(a); ticks += "M" + c * (r1 + 1.5) + " " + s * (r1 + 1.5) + "L" + c * (r0 - 1.5) + " " + s * (r0 - 1.5); }
    S.forEach(function (sub, i) {
      var deg = i * 360 / N, flip = deg > 90 && deg < 270, two = halves(sub.page), mid = (r1 + r2) / 2, lines = "";
      two.forEach(function (words, j) {
        // under the middle of the ring the line is laid the other way about, so no name hangs upside down
        var r = flip ? mid + (j ? 1 : -1) * lh * .5 + fs * .32 : mid + (j ? -1 : 1) * lh * .5 - fs * .32, id = "kl-a" + i + "-" + j;
        defs += '<path id="' + id + '" d="' + arc(r, deg, flip) + '"/>';
        lines += '<text><textPath href="#' + id + '" startOffset="50%" data-max="' + (r * TAU / N * .93) + '">' + esc(words) + "</textPath></text>";
      });
      var b0 = (deg - 108) * Math.PI / 180, b1 = (deg - 72) * Math.PI / 180;
      text += '<g class="kl-n" role="button" tabindex="0" data-i="' + i + '" aria-label="' + esc(sub.page) + '"><path class="kl-hit" d="M' + r1 * Math.cos(b0) + " " + r1 * Math.sin(b0) + "A" + r1 + " " + r1 + " 0 0 1 " + r1 * Math.cos(b1) + " " + r1 * Math.sin(b1) + "L" + r2 * Math.cos(b1) + " " + r2 * Math.sin(b1) + "A" + r2 + " " + r2 + " 0 0 0 " + r2 * Math.cos(b0) + " " + r2 * Math.sin(b0) + 'Z"/>' + lines + "</g>" +
        '<line class="kl-cut" x1="' + r1 * Math.cos(b0) + '" y1="' + r1 * Math.sin(b0) + '" x2="' + r2 * Math.cos(b0) + '" y2="' + r2 * Math.sin(b0) + '"/>';
    });
    var stops = function (id, list) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + -R * .7 + '" y1="' + -R * .72 + '" x2="' + R * .7 + '" y2="' + R * .72 + '">' + list.map(function (c, k) { return '<stop offset="' + k / (list.length - 1) + '" stop-color="' + c + '"/>'; }).join("") + "</linearGradient>"; };
    svg.setAttribute("viewBox", [-R, -R, D, D].join(" "));
    var hide = R - leather * .45;
    svg.innerHTML = '<circle class="kl-stitch" r="' + hide + '"/>' + "<defs>" + stops("kl-brass", ["#e3cc92", "#9a7a44", "#c9ac6e", "#6b5029", "#a88a50", "#4d3819"]) + stops("kl-face", ["#c6aa70", "#b0925a", "#c3a568", "#94763f", "#ab8d55", "#83683a"]) + defs + "</defs>" +
      '<path fill="url(#kl-brass)" fill-rule="evenodd" d="' + ring(r0, r1) + '"/><g class="kl-knurl"><path d="' + ticks + '" class="kl-t1"/><path d="' + ticks + '" class="kl-t2" transform="rotate(' + 120 / teeth + ')"/></g>' +
      '<path fill="url(#kl-face)" fill-rule="evenodd" d="' + ring(r1, r2) + '"/><path fill="url(#kl-brass)" fill-rule="evenodd" transform="rotate(180)" d="' + ring(r2, eye) + '"/>' +
      '<circle class="kl-edge" r="' + r0 + '"/><circle class="kl-edge" r="' + r1 + '"/><circle class="kl-lip" r="' + (r1 - 2.5) + '"/><circle class="kl-edge" r="' + r2 + '"/><circle class="kl-edge" r="' + eye + '" style="stroke-width:4"/>' +
      '<g style="font-size:' + fs + 'px">' + text + '</g><g class="kl-pin"><path d="M' + -rim * .48 + " " + -(r0 + 1) + "h" + rim * .96 + "L0 " + -(r1 - 5) + 'Z"/></g>';
    [].forEach.call(svg.querySelectorAll("textPath"), function (p) { var max = +p.getAttribute("data-max"); if (p.getComputedTextLength && p.getComputedTextLength() > max) { p.setAttribute("textLength", max); p.setAttribute("lengthAdjust", "spacingAndGlyphs"); } });
    knurl = svg.querySelector(".kl-knurl"); pin = svg.querySelector(".kl-pin");
    var px = Math.round(eye * 2 + 4), dpr = Math.min(1.5, window.devicePixelRatio || 1);
    cv.style.width = cv.style.height = px + "px"; cv.width = cv.height = Math.round(px * dpr);
    chamber.width = Math.ceil(cv.width / 2) + 6; chamber.height = Math.ceil(cv.width / 2 * .52) + 6;
    shown = -1; show();
  }
  // sound: struck and rubbed things, made on the spot; only 9 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 9) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1.8 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  var live = false, heard = 0, when = 0, loose = 0, ticked = 0;
  // the more the ring turns, and the faster, the more the pieces tumble
  function tumble() {
    var moved = Math.abs(pos - heard), now = performance.now(), fast = moved / Math.max(.016, Math.min(.3, (now - when) / 1000)), was = heard;
    if (!moved) return;
    heard = pos; when = now; if (!live) return;
    loose += moved * 11;
    var n = Math.min(5, Math.floor(loose)), hard = Math.min(1, .35 + fast / 4);
    loose = Math.min(1, loose - n);
    for (var i = 0; i < n; i++) {
      var at = Math.random() * .06, f = 2300 + Math.random() * 3400;
      ring(at, f, .05 * hard, .025 + Math.random() * .05); ring(at, f * (1.52 + Math.random() * .3), .022 * hard, .02);
      rub(at, f * 1.4, 2.5, .07 * hard, .006);
    }
    // the knurled brass: one small catch as each name goes by the top
    if (Math.floor(pos + .5) !== Math.floor(was + .5) && now - ticked > 70) { ticked = now; rub(0, 2100, 5, .1, .012); ring(0, 1320, .02, .03); }
  }
  function show() {
    tumble();
    var i = mod(Math.round(held || Math.abs(goal - pos) < .02 ? pos : goal));
    if (pin) { pin.setAttribute("transform", "rotate(" + pos * 36 + ")"); knurl.setAttribute("transform", "rotate(" + pos * 36 + ")"); }
    if (i === shown) return;
    shown = i;
    [].forEach.call(cards, function (c, k) { c.classList.toggle("kl-on", k === i); });
    [].forEach.call(svg.querySelectorAll(".kl-n"), function (g, k) { g.classList.toggle("kl-on", k === i); g.setAttribute("aria-current", k === i ? "true" : "false"); });
  }

  // at rest the pointer, the darkened name, the glass and the words are one position, whatever happened on the way
  var resting = 0;
  function settle() { if (held) return; clearTimeout(resting); pos = goal; vel = 0; moving = false; show(); draw(); }

  /* ---- weight: the ring is drawn to its stop by a damped spring; at rest the glass barely stirs ---- */
  function wake() { if (!raf && seen) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; if (!root.isConnected) return;
    if (!seen || document.hidden) { if (moving || pos !== goal) settle(); return; }
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; clock = now;
    if (!held) { vel += ((goal - pos) * 22 - vel * 8.4) * dt; vel = Math.max(-5, Math.min(5, vel)); pos += vel * dt; }
    moving = !!held || Math.abs(goal - pos) > .0015 || Math.abs(vel) > .004;
    if (!moving) { pos = goal; vel = 0; }
    show();
    if (moving || now - drawnAt > 66) draw();
    if (moving || !t.calm) raf = requestAnimationFrame(tick); else draw();
  }
  function turn(to) {
    live = true; if (snd) snd.warm(); goal = to; clearTimeout(resting);
    if (t.calm || !seen || document.hidden) settle(); else { resting = setTimeout(settle, 2600); wake(); show(); }
  }
  function nearest(i) { var from = Math.round(goal), k = mod(i - from); return from + (k > N / 2 ? k - N : k); }
  function angle(e) { var b = svg.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }
  var drop = null;
  svg.addEventListener("pointerdown", function (e) {
    if (e.button) return;
    if (drop) drop();
    var a = angle(e);
    var down = { a: a, x: e.clientX, y: e.clientY, far: false, id: e.pointerId };
    function move(ev) {
      if (ev.pointerId !== down.id) return;
      if (ev.pointerType === "mouse" && !(ev.buttons & 1)) { up(); return; }   // the button came up somewhere else
      if (!down.far && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 6) return;
      if (!down.far) { down.far = true; live = true; held = down; clearTimeout(resting); try { svg.setPointerCapture(down.id); } catch (x) {} svg.classList.add("kl-held"); }
      var b = angle(ev), step = Math.atan2(Math.sin(b - down.a), Math.cos(b - down.a)); down.a = b;
      var by = step / (TAU / N), when = ev.timeStamp;
      pos += by; goal = pos; vel = down.when ? by / Math.max(.008, (when - down.when) / 1000) : 0; down.when = when;
      if (t.calm) { show(); draw(); } else wake();
      ev.preventDefault();
    }
    function up(ev) {
      if (ev && ev.pointerId !== undefined && ev.pointerId !== down.id) return;
      svg.removeEventListener("pointermove", move); svg.removeEventListener("lostpointercapture", up); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); window.removeEventListener("blur", up); svg.classList.remove("kl-held"); drop = null;
      if (!down.far) return;
      held = null; svg.kld = Date.now(); turn(Math.round(pos + Math.max(-.6, Math.min(.6, vel * .14))));
    }
    drop = up;
    svg.addEventListener("pointermove", move); svg.addEventListener("lostpointercapture", up); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); window.addEventListener("blur", up);
  });
  svg.addEventListener("click", function (e) {
    var g = e.target.closest(".kl-n"); if (!g || Date.now() - (svg.kld || 0) < 250) return;
    turn(nearest(+g.getAttribute("data-i")));
  });
  svg.addEventListener("keydown", function (e) {
    var g = e.target.closest(".kl-n"), step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); turn(nearest(+g.getAttribute("data-i"))); }
    else if (step) { e.preventDefault(); turn(Math.round(goal) + step); }
  });
  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); }
  });

  /* ---- fitting the pane: only the width is read, and the ring is rebuilt only when it changes ---- */
  function fit() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (view && col && col.clientWidth) {
      var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24))), left = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left + (parseFloat(root.style.marginLeft) || 0) * 0);
      root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = left + "px";
    }
    root.classList.toggle("kl-stack", root.clientWidth < 880);
    var D = Math.floor(Math.min(root.querySelector(".kl-eye").clientWidth, 730));
    if (D > 200 && D !== size) { size = D; barrel.style.width = barrel.style.height = D + "px"; build(D); draw(); }
  }
  var seenW = "";
  function soon() {
    requestAnimationFrame(function () {
      var view = root.closest(".markdown-preview-view"), now = (view ? view.clientWidth : 0) + "/" + (root.parentElement ? root.parentElement.clientWidth : 0);
      if (now !== seenW) { seenW = now; fit(); }
    });
  }
  fit();
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(soon); ro.observe(root.parentElement || root);
    requestAnimationFrame(function () { var v = root.closest(".markdown-preview-view"); if (v) ro.observe(v); });
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) wake(); }).observe(root);
  document.addEventListener("visibilitychange", function again() { if (root.isConnected) wake(); else document.removeEventListener("visibilitychange", again); });
  S.forEach(function (s, i) { load(i); });
  wake();
  if (snd) snd.toggle(root);
};

/* numbered propositions, printed like a geometry: three axioms, twelve propositions, each naming what it rests on.
   Resting on one lights its whole line of support down to the axioms, and marks what stands upon it. */
KPiece.kinds["field-own"] = function (root, d, t) {
  var e = t.esc, A = d.axioms, P = d.props, on = -1, R = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  root.className = "kpc kpc-field-own";
  function link(n) { return '<a class="internal-link" data-href="' + e(n) + '" href="' + e(n) + '">' + e(n) + "</a>"; }
  // every axiom and proposition beneath each one
  var under = P.map(function () { return []; });
  P.forEach(function (p, i) {
    p.rests.forEach(function (r) { [r.on].concat(typeof r.on === "number" ? under[r.on] : []).forEach(function (x) { if (under[i].indexOf(x) < 0) under[i].push(x); }); });
  });
  var last = ["a1", "a2", "a3"].map(function (a) { var n = -1; under.forEach(function (u, i) { if (u.indexOf(a) >= 0) n = i; }); return n; });
  // the three strands in the margin, one colour to an axiom; row < 0 is the axiom's own place
  function strands(row) {
    return '<span class="kfo-strands" aria-hidden="true">' + [0, 1, 2].map(function (k) {
      var here = row < 0 ? row + 3 === k : under[row].indexOf("a" + (k + 1)) >= 0;
      var line = last[k] < 0 ? "" : row < 0 ? (row + 3 === k ? "from" : row + 3 > k ? "thru" : "") : row < last[k] ? "thru" : row === last[k] ? "to" : "";
      return '<span class="kfo-s kfo-c' + (k + 1) + " " + line + (here ? " has" : "") + '"></span>';
    }).join("") + "</span>";
  }
  function cite(r) { return typeof r === "number" ? "Prop. " + R[r] : "Axiom " + r.charAt(1); }
  root.innerHTML = '<div class="kfo-page"><div class="kfo-head"><div class="kfo-title">' + e(d.title) + "</div><p>" + e(d.lead) + "</p></div>" +
    '<div class="kfo-part">Axioms</div><ol class="kfo-ax">' + A.map(function (a, k) {
      return '<li class="kfo-row" data-a="a' + (k + 1) + '">' + strands(k - 3) + '<div class="kfo-body"><span class="kfo-label">Axiom ' + (k + 1) + "</span><p>" + e(a) + "</p>" + (last[k] < 0 ? '<p class="kfo-rests">No proposition is stated to rest on it.</p>' : "") + "</div></li>";
    }).join("") + '</ol><div class="kfo-part">Propositions</div><ol class="kfo-pr">' + P.map(function (p, i) {
      return '<li class="kfo-row" data-i="' + i + '">' + strands(i) + '<div class="kfo-body"><div class="kfo-line"><button type="button" class="kfo-num" aria-pressed="false" data-i="' + i + '">Prop. ' + R[i] + "</button>" +
        '<span class="kfo-name">' + link(p.name) + '</span><span class="kfo-mark"></span></div><p class="kfo-say">' + e(p.say) + '</p><p class="kfo-rests">' +
        (p.rests.length ? "Rests on " + p.rests.map(function (r) {
          return typeof r.on === "number" ? '<button type="button" data-i="' + r.on + '">' + cite(r.on) + "</button>" : "<span>" + cite(r.on) + "</span>";
        }).join(", ") + "." : "Rests on no earlier proposition.") +
        (p.joined ? ' Joined with <button type="button" data-i="' + p.joined.on + '">' + cite(p.joined.on) + "</button>." : "") + "</p>" +
        (p.rests.length || p.joined ? '<dl class="kfo-proof">' + p.rests.map(function (r) { return "<div><dt>By " + cite(r.on) + "</dt><dd>" + e(r.say) + (/\.$/.test(r.say) ? "" : ".") + "</dd></div>"; }).join("") +
          (p.joined ? "<div><dt>Joined with " + cite(p.joined.on) + "</dt><dd>" + e(p.joined.say) + "</dd></div>" : "") + "</dl>" : "") + "</div></li>";
    }).join("") + '</ol><button type="button" class="kfo-clear">Take up the whole again</button></div>';
  var rows = root.querySelectorAll(".kfo-pr>li"), axes = root.querySelectorAll(".kfo-ax>li");
  // sound: struck and rubbed things, made on the spot; only 7 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 7) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 4 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  // a pencil drawn down the strands: the farther down the support goes, the longer the stroke, a touch at each prop it meets
  function ruled(n) {
    var len = .09 + .045 * n;
    rub(0, 3300, 1.4, .075, len, "bandpass", 2500, .025);
    for (var i = 0; i < Math.min(6, n); i++) rub(.03 + len * i / Math.max(1, n), 1700, 3, .09, .012);
  }
  function rest(i) {
    on = i === on ? -1 : i;
    if (on < 0) rub(0, 2400, .8, .08, .09, "bandpass", 1300, .025);
    else { rub(0, 1200, 1.5, .15, .022); rub(.02, 3800, .8, .045, .11, "bandpass", 2400, .035); ruled(under[on].length); }
    root.classList.toggle("resting", on >= 0);
    var below = on < 0 ? [] : under[on], upon = 0;
    rows.forEach(function (li, j) {
      var sup = below.indexOf(j) >= 0, up = on >= 0 && under[j].indexOf(on) >= 0, with_ = on >= 0 && P[on].joined && P[on].joined.on === j;
      li.classList.toggle("with", !!with_);
      li.classList.toggle("at", j === on); li.classList.toggle("sup", sup); li.classList.toggle("up", up);
      li.querySelector(".kfo-num").setAttribute("aria-pressed", j === on);
      li.querySelector(".kfo-mark").textContent = sup ? "beneath " + R[on] : up ? "stands upon " + R[on] : with_ ? "joined with " + R[on] : "";
      if (up) upon++;
    });
    if (on >= 0) rows[on].querySelector(".kfo-mark").textContent = upon ? (upon === 1 ? "one stands upon it" : upon + " stand upon it") : "nothing yet stands upon it";
    axes.forEach(function (li) { li.classList.toggle("sup", below.indexOf(li.getAttribute("data-a")) >= 0); });
    // only the strands that carry this proposition stay in full colour
    root.querySelectorAll(".kfo-s").forEach(function (s) { var k = s.className.match(/kfo-c(\d)/)[1]; s.classList.toggle("off", on >= 0 && below.indexOf("a" + k) < 0); });
  }
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); } return; }
    if (ev.target.closest(".kfo-clear")) return rest(on);
    var b = ev.target.closest("button[data-i]");
    if (b) { rest(+b.getAttribute("data-i")); if (b.parentElement.className === "kfo-rests" && on >= 0) rows[on].querySelector(".kfo-num").focus(); return; }
    var li = ev.target.closest(".kfo-pr>li"); if (li) rest(+li.dataset.i);
  });
  root.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && on >= 0) rest(on); });
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none";
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) new ResizeObserver(widen).observe(root.parentElement);
  widen();
  if (snd) snd.toggle(root);
};

/* field-person: one statement about a person that grows with a life. Under it a boxwood folding rule of six leaves,
   one for each stage from birth to death; the leaf chosen decides which sentences stand in the statement above. All words and stages come from the data. */
KPiece.kinds['field-person'] = function (root, d, t) {
  var P = 'fpn', e = t.esc, N = d.stages.length, now = d.show == null ? d.start : d.show;
  function link(page, text) { return '<a class="internal-link" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  root.className = 'kpc kpc-field-person';
  // the pebble of the leather the statement is pressed into
  var h = document.createElement('canvas'); h.width = h.height = 300;
  var y_ = h.getContext('2d'), q = 7; function rr() { return (q = q * 16807 % 2147483647) / 2147483647; }
  if (y_) {
    for (var m = 0; m < 2600; m++) { var px = rr() * 300, py = rr() * 300, pr = 1 + rr() * 3.4; y_.fillStyle = 'rgba(0,0,0,' + (.1 + rr() * .24) + ')'; y_.beginPath(); y_.ellipse(px, py, pr, pr * .7, rr() * 3, 0, 7); y_.fill(); y_.fillStyle = 'rgba(255,200,150,' + (.02 + rr() * .05) + ')'; y_.beginPath(); y_.ellipse(px - .8, py - .9, pr * .7, pr * .45, rr() * 3, 0, 7); y_.fill(); }
    root.style.setProperty('--hide', 'url(' + h.toDataURL() + ')');
  }
  function words(s) { return e(s).split(' ').map(function (w, i) { return '<b style="--n:' + i + '">' + w + '</b>'; }).join(' '); }
  // the six leaves, drawn once and the same every time. A life is read along them in the graduations and the wear:
  // close and fine at birth, opening out through childhood, full at maturity, broken in illness, worn bare at the end.
  function leaf(k, W, H) {
    var c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2;
    var x = c.getContext('2d'); if (!x) return 'none'; x.scale(2, 2);
    var s = 101 + k * 37; function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
    function rgba(v, a) { return 'rgba(' + v + ',' + a + ')'; }
    var base = [['#f3e0ab', '#e9d194'], ['#efd99d', '#e3c67f'], ['#e9cd8b', '#dbb76c'], ['#e6c57f', '#d3ab5f'], ['#dfc48a', '#cdac6e'], ['#e3d3ad', '#d2bf96']][k];
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, base[0]); g.addColorStop(1, base[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    // boxwood: a very tight, quiet grain with the odd fleck
    for (var i = 0; i < H * 1.3; i++) { var y = r() * H, len = 20 + r() * W; x.strokeStyle = r() < .65 ? rgba('150,108,40', .05 + r() * .13) : rgba('255,246,212', .08 + r() * .2); x.lineWidth = .3 + r() * .9; var u = r() * (W + len) - len; x.beginPath(); x.moveTo(u, y); x.quadraticCurveTo(u + len / 2, y + r() * 3 - 1.5, u + len, y + r() * 2 - 1); x.stroke(); }
    for (var f = 0; f < W * H / 260; f++) { x.fillStyle = rgba('132,90,30', .08 + r() * .14); x.fillRect(r() * W, r() * H, .6 + r() * 2.2, .7); }
    var long = W > H * 2, deep = long ? [6, 9, 13, 17] : [9, 14, 21, 28];
    function tick(px, d, a) {   // one cut line at the top edge and its fellow at the foot
      x.fillStyle = rgba('30,17,4', a); x.fillRect(px, 0, d > deep[1] ? 1.4 : .9, d); x.fillRect(px, H - d * .8, d > deep[1] ? 1.4 : .9, d * .8);
      x.fillStyle = rgba('255,244,205', a * .5); x.fillRect(px + 1.2, 0, .7, d); x.fillRect(px + 1.2, H - d * .8, .7, d * .8);
    }
    function marks(from, to, step, grow, a, gap) {
      for (var px = from, n = 0; px < to; px += step + grow * (px - from) / (to - from), n++) {
        if (gap && r() < gap) continue;
        tick(px, n % 10 === 0 ? deep[3] : n % 5 === 0 ? deep[2] : n % 2 === 0 ? deep[1] : deep[0], typeof a === 'function' ? a((px - from) / (to - from)) : a);
      }
    }
    var m = long ? 1.4 : 1;
    if (k === 0) marks(7, W - 5, 2.7 * m, 0, .82);
    if (k === 1) marks(5, W - 5, 3.2 * m, 4.6 * m, .86);
    if (k === 2) marks(6, W - 5, 6.4 * m, 3 * m, .9);
    if (k === 3) marks(7, W - 5, 4.3 * m, 0, .93);
    if (k === 4) marks(7, W - 5, 9 * m, 3 * m, function (q) { return .8 - q * .38 + r() * .12; }, .22);
    if (k === 5) marks(8, W * .46, 11 * m, 8 * m, function (q) { return .4 * (1 - q) + .03; }, .2);
    // the maker's lines, ruled the length of the leaf; they wear away with the rest
    var lines = long ? [H * .27, H * .73] : [H * .205, H * .23, H * .80];
    lines.forEach(function (y) { x.strokeStyle = rgba('40,24,6', k === 5 ? .2 : k === 4 ? .45 : .66); x.lineWidth = .8; x.beginPath(); x.moveTo(7, y); x.lineTo(k === 5 ? W * .6 : W - 7, y); x.stroke(); });
    // a diagonal scale, the finest thing on a good rule: begun in youth, whole at maturity, fading after
    if (k >= 2 && k <= 4) {
      var top = long ? H * .76 : H * .815, bot = long ? H * .9 : H * .885, from = k === 2 ? W * .5 : 7, to = k === 4 ? W * .56 : W - 7;
      x.lineWidth = .6; x.strokeStyle = rgba('36,20,5', k === 4 ? .34 : .72); x.beginPath();
      for (var q = 0; q < 4; q++) { var yy = top + (bot - top) * q / 3; x.moveTo(from, yy); x.lineTo(to, yy); }
      for (var px2 = from; px2 <= to - 9; px2 += 9) { x.moveTo(px2, bot); x.lineTo(px2 + 9, top); x.moveTo(px2, top); x.lineTo(px2, bot); }
      x.stroke();
    }
    function patch(px, py, rx, ry, colour, a) { x.save(); x.translate(px, py); x.scale(rx, ry); var p = x.createRadialGradient(0, 0, 0, 0, 0, 1); p.addColorStop(0, rgba(colour, a)); p.addColorStop(1, rgba(colour, 0)); x.fillStyle = p; x.fillRect(-1, -1, 2, 2); x.restore(); }
    // handling: the warm darkening where thumbs take hold, low on the middle leaves; the end is polished pale
    if (k >= 1 && k <= 4) patch(W * (k % 2 ? .72 : .3), H * .97, W * .42, H * .26, '112,66,18', [0, .2, .32, .5, .46][k]);
    if (k === 3) patch(W * .9, H * .04, W * .3, H * .18, '112,66,18', .3);
    if (k === 4) {
      for (var z = 0; z < 26; z++) { x.strokeStyle = rgba('76,46,14', .12 + r() * .3); x.lineWidth = .5; var qx = r() * W, qy = r() < .5 ? r() * H * .2 : H * (.8 + r() * .2); x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + r() * 26 - 13, qy + r() * 8 - 4); x.stroke(); }
      x.strokeStyle = rgba('52,30,8', .62); x.lineWidth = .9; x.beginPath(); var cx = W, cy = H * .84; x.moveTo(cx, cy); while (cx > W * .55) { cx -= 4 + r() * 9; cy += r() * 4 - 2; x.lineTo(cx, cy); } x.stroke();
      patch(W * .82, H * .1, W * .2, H * .12, '96,80,44', .35);
    }
    if (k === 5) { patch(W * .66, H * .5, W * .55, H * .62, '248,240,220', .6); patch(W * .74, H * .9, W * .4, H * .18, '150,130,96', .28); }
    if (k === 0) patch(W * .3, H * .2, W * .7, H * .5, '255,250,222', .35);
    return 'url(' + c.toDataURL() + ')';
  }
  for (var k = 0; k < N; k++) { root.style.setProperty('--w' + k, leaf(k, 180, 200)); root.style.setProperty('--n' + k, leaf(k, 420, 92)); }
  root.innerHTML = '<div class="' + P + '-top"><span>' + link(d.up) + '</span><span class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</span></div>' +
    '<div class="' + P + '-say" aria-live="polite"><p>' + d.lines.map(function (l, i) { return '<span data-i="' + i + '">' + words(l.words) + ' </span>'; }).join('') + '</p></div>' +
    '<div class="' + P + '-rule" role="group" aria-label="' + e(d.rule) + '">' + d.stages.map(function (n, i) {
      return '<div class="' + P + '-col" data-s="' + i + '"><div class="' + P + '-leaf" style="--face:var(--w' + i + ');--long:var(--n' + i + ')">' + (i ? '<i class="' + P + '-hinge" aria-hidden="true"></i>' : '') + '<div class="' + P + '-stage">' + link(n) + '</div></div>' +
        '<div class="' + P + '-under">' + d.enter[i].map(function (p) { return link(p); }).join('') + '</div></div>'; }).join('') + '</div>' +
    '<div class="' + P + '-band"><div class="' + P + '-strap"><span>' + e(d.band) + '</span></div><div class="' + P + '-holds">' + d.hold.map(function (p) { return link(p); }).join('') + '</div>' +
    '<p class="' + P + '-held">' + d.held.map(function (l) { return '<span>' + e(l.words) + ' </span>'; }).join('') + '</p></div>';
  var rule = root.querySelector('.' + P + '-rule'), say = root.querySelector('.' + P + '-say'), spans = say.querySelectorAll('span'), held_ = root.querySelectorAll('.fpn-held span'), cols = root.querySelectorAll('.' + P + '-col');
  function set(n, moving) {
    root.classList.toggle(P + '-end', n === N - 1);
    d.lines.forEach(function (l, i) {
      var on = l.at <= n && !(l.until != null && n >= l.until), el = spans[i];
      el.className = !on ? P + '-off' : l.at === n ? P + '-new' : '';
      if (on && moving && l.at === n && !t.calm) { void el.offsetWidth; el.classList.add(P + '-in'); }
    });
    d.held.forEach(function (l, i) { held_[i].className = l.lost != null && n >= l.lost ? P + '-pale' : ''; });
  }
  function go(n, moving) {
    now = Math.max(0, Math.min(N - 1, n)); set(now, moving);
    cols.forEach(function (c, i) { c.classList.toggle(P + '-now', i === now); var a = c.querySelector('.' + P + '-stage a'); if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  // sound: struck and rubbed things, made on the spot; only 10 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 10) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 3.2 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  var NOTE = [1180, 1040, 930, 850, 790, 720];
  // a boxwood leaf: a small hard knock with a little body under it; a brass hinge: a dry catch and a very short ring
  function wood(i, at, g) { var f = NOTE[i % 6]; rub(at, f, 5, .3 * g, .026); ring(at, f * .43, .07 * g, .035, f * .36); rub(at, f * 3.1, 3, .06 * g, .008); }
  function brass(i, at, g) { rub(at, 3900 - i * 140, 4, .08 * g, .01); ring(at, 2650 - i * 110, .018 * g, .05); }
  // the rule lies a little folded until it is first taken up, then straightens
  function move(n) {
    if (n < 0 || n >= N) return;
    var first = !rule.classList.contains(P + '-open'), from = now;
    rule.classList.add(P + '-open');
    if (first && !t.calm) for (var i = 0; i < N; i++) { brass(i, .02 + i * .03, .8); wood(i, .34 + i * .022, .45); }
    if (n !== now) {
      // every leaf passed over is touched on the way
      for (var k = 1, far = Math.abs(n - from), way = n > from ? 1 : -1; k <= far; k++) wood(from + way * k, (k - 1) * .045, k === far ? 1 : .45);
      brass(n, far * .045, 1);
      go(n, true);
      // the new words come down into the leather
      if (!t.calm && d.lines.some(function (l) { return l.at === n; })) rub(.34, 620, .7, .18, .04, "lowpass");
    } else if (!first) wood(n, 0, .6);
  }
  function under(ev) { for (var i = 0; i < N; i++) { var b = cols[i].firstChild.getBoundingClientRect(); if (ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top - 12 && ev.clientY <= b.bottom + 12) return i; } return -1; }
  var held = false;
  rule.addEventListener('pointerdown', function (ev) { if (ev.target.closest('a') || ev.button) return; var i = under(ev); if (i < 0) return; held = true; try { rule.setPointerCapture(ev.pointerId); } catch (z) {} move(i); });
  rule.addEventListener('pointermove', function (ev) { if (!held) return; var i = under(ev); if (i >= 0) move(i); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { rule.addEventListener(k, function () { held = false; }); });
  rule.addEventListener('focusin', function (ev) { var c = ev.target.closest('.' + P + '-col'); if (c && ev.target.matches(':focus-visible')) move(+c.getAttribute('data-s')); });
  rule.addEventListener('keydown', function (ev) {
    var k = ev.key, c = ev.target.closest('.' + P + '-col'), at = c ? +c.getAttribute('data-s') : now;
    var n = k === 'ArrowRight' || k === 'ArrowDown' ? at + 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? at - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : null;
    if (n == null || n < 0 || n >= N) return;
    ev.preventDefault(); ev.stopPropagation(); cols[n].querySelector('.' + P + '-stage a').focus({ preventScroll: true }); move(n);
  });
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link');
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); }
  });
  // the statement keeps the height of its longest state, so the rule never moves under the hand
  function measure() {
    say.style.minHeight = ''; var h = 0;
    for (var i = 0; i < N; i++) { set(i); h = Math.max(h, say.offsetHeight); }
    set(now); if (h) say.style.minHeight = h + 'px';
  }
  // wider than the reading column: it takes the width of the pane, up to 1100, and stays centred
  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1100, view.clientWidth - 24)));
    root.style.width = w + 'px'; root.style.maxWidth = 'none';
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + 'px';
  }
  var seen = 0, watched = false;
  function fit() {
    widen(); var w = Math.round(root.clientWidth); if (w && w !== seen) { seen = w; measure(); }
    var view = root.closest('.markdown-preview-view');
    if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(fit).observe(view); }
  }
  go(now); if (window.ResizeObserver) new ResizeObserver(fit).observe(root); fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { seen = 0; fit(); });
  if (snd) snd.toggle(root);
};

/* the posted bills: a wall of letterpress notices, one for each main subject of the field, set the way a job printer set them.
   Positions are in units of a wall 1140 wide; each bill scales as one sheet. Every line of a headline is set to the measure. */
KPiece.kinds["field-power"] = function (root, d, t) {
  var W = d.width, esc = t.esc;
  root.className = "kpc kpc-field-power";   // the engine's class is the same; kept explicit for the style sheet
  // paper tooth, ink that did not take, and wood grain: small tiles drawn once, the same every time
  function tile(w, h, f) { var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), s = 7; if (!x) return "none"; f(x, function () { return (s = s * 16807 % 2147483647) / 2147483647; }, w, h); return "url(" + c.toDataURL() + ")"; }
  root.style.setProperty("--speck", tile(260, 260, function (x, r, w, h) {
    for (var i = 0; i < 2600; i++) { x.fillStyle = "rgba(233,226,207," + (.25 + r() * .6) + ")"; x.fillRect(r() * w, r() * h, r() < .93 ? 1 : 2, 1); }
    for (var j = 0; j < 26; j++) { var a = r() * w, b = r() * h, g = x.createRadialGradient(a, b, 0, a, b, 8 + r() * 24); g.addColorStop(0, "rgba(233,226,207,.07)"); g.addColorStop(1, "rgba(233,226,207,0)"); x.fillStyle = g; x.fillRect(a - 34, b - 34, 68, 68); } }));
  root.style.setProperty("--tooth", tile(240, 240, function (x, r, w, h) {
    for (var i = 0; i < 5200; i++) { x.fillStyle = r() < .5 ? "rgba(90,70,40," + r() * .16 + ")" : "rgba(255,252,240," + r() * .4 + ")"; x.fillRect(r() * w, r() * h, 1 + r() * 1.6, 1); } }));
  root.style.setProperty("--grain", tile(380, 900, function (x, r, w, h) {
    for (var i = 0; i < 520; i++) { var a = r() * w, b = r() * h, l = 60 + r() * 420; x.strokeStyle = r() < .62 ? "rgba(0,0,0," + (.12 + r() * .34) + ")" : "rgba(150,112,76," + (.025 + r() * .06) + ")"; x.lineWidth = .5 + r() * 1.7; x.beginPath(); x.moveTo(a, b); x.bezierCurveTo(a + r() * 7 - 3.5, b + l * .33, a + r() * 9 - 4.5, b + l * .66, a + r() * 6 - 3, b + l); x.stroke(); } }));

  function link(page, words) { return '<a class="internal-link" href="' + esc(page) + '" data-href="' + esc(page) + '">' + words + "</a>"; }
  function place(b) {
    var ox = b.x / Math.max(1, W - b.w) * 100, oy = b.y / Math.max(1, d.height - b.h) * 100;
    return "--x:" + b.x + ";--y:" + b.y + ";--w:" + b.w + ";--h:" + b.h + ";--r:" + b.rot + "deg;--s:" + b.lift + ";--z:" + b.z + ";--o:" + Math.min(100, Math.max(0, ox)) + "% " + Math.min(100, Math.max(0, oy)) + "%";
  }
  root.innerHTML = '<div class="wall" style="--H:' + d.height + '">' + d.bills.map(function (b) {
    if (b.img) return '<figure class="bill old" tabindex="0" style="' + place(b) + '"><div class="sheet"><img src="' + esc(b.img) + '" alt="' + esc(b.alt) + '"><figcaption>' + esc(b.cap) + ' <a class="external-link" href="' + esc(b.source) + '">Public domain</a></figcaption></div></figure>';
    return '<div class="bill ' + (b.cls || "") + " " + b.paper + '" style="' + place(b) + '"><div class="sheet"><div class="set">' + b.set.map(function (l) {
      if (typeof l === "string") return '<i class="rule ' + l + '"></i>';
      if (l.sub) return '<p class="sub">' + esc(l.sub) + "</p>";
      return '<div class="ln ' + l[1] + " " + (l[3] || "") + '" data-max="' + l[2] + '"><span>' + esc(l[0]) + "</span></div>";
    }).join("") + '</div><p class="go">' + link(b.to || b.page, '<b aria-hidden="true">☞</b> ' + esc(b.label || b.page)) + "</p></div></div>";
  }).join("") + "</div>";

  var bills = [].slice.call(root.querySelectorAll(".bill"));
  // set each line to the measure, then take the whole setting down a little if the sheet is too short for it
  function set() {
    bills.forEach(function (el, i) {
      var b = d.bills[i]; if (b.img) return;
      var measure = b.w - 2 * (b.pad || 18), lines = [].slice.call(el.querySelectorAll(".ln")), box = el.querySelector(".set");
      var size = lines.map(function (ln) {
        var s = ln.firstChild; ln.style.cssText = ""; s.style.cssText = "font-size:100px;letter-spacing:" + (ln.classList.contains("track") ? ".12em" : "normal");
        var cs = getComputedStyle(s), sx = parseFloat(cs.getPropertyValue("--sx")) || 1, w = s.offsetWidth * sx / 100;
        return { ln: ln, s: s, n: s.textContent.length, w: w, z: Math.min(+ln.dataset.max, measure / w) };
      });
      function put(k) {
        size.forEach(function (o) {
          var z = o.z * k; o.s.style.fontSize = "calc(var(--u)*" + z.toFixed(2) + ")";
          var short = measure - o.w * z;   // a job printer spaces a short line out to fill it
          if (o.ln.classList.contains("track") && short > 0) o.s.style.letterSpacing = "calc(.12em + var(--u)*" + Math.min(short / o.n, z * .24).toFixed(2) + ")";
        });
      }
      var go = el.querySelector(".go"); go.style.fontSize = "";
      var u = el.querySelector(".sheet").clientWidth / b.w, gz = b.cls ? 16 : 13.2;   // the page name keeps to one line
      while (u && go.scrollWidth > go.clientWidth + 1 && gz > 9.6) { gz -= .4; go.style.setProperty("font-size", "calc(var(--u)*" + gz.toFixed(1) + ")", "important"); }
      var k = 1; put(k);
      var sheet = el.querySelector(".sheet");
      if (!sheet.clientHeight) return;
      while (box.scrollHeight > box.clientHeight + 1 && k > .6) { k -= .03; put(k); }
    });
  }
  set();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(set);
  // the wall is wider than the reading column: it takes the width of the pane, up to 1140, and stays centred on the column
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(W, view.clientWidth - 24)));
    var at = view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left;
    root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = Math.round(at) + "px";
  }
  var seen = 0, watched = false;
  function fit() {
    widen();
    var w = Math.round(root.clientWidth); if (w && w !== seen) { seen = w; set(); }
    var view = root.closest(".markdown-preview-view");
    if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(fit).observe(view); }
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
  fit();

  // one bill is raised at a time: the one whose own place on the wall is under the pointer. A raised bill hides its neighbours' edges,
  // so the question is always asked of the places they hang in and never of the raised sheet.
  var wall = root.querySelector(".wall"), up = null, stacked = false, press = null;
  function raise(el) {
    if (el === up) return;
    if (el && press) press.soon(el);
    if (up) up.classList.remove("up"); up = el; if (up) up.classList.add("up"); wall.classList.toggle("lit", !!up);
  }
  function under(e) {
    if (stacked) return e.target.closest(".bill");
    var r = wall.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * d.height, best = -1;
    d.bills.forEach(function (b, i) { if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && (best < 0 || b.z > d.bills[best].z)) best = i; });
    return best < 0 ? null : bills[best];
  }
  var last = null, due = 0;
  wall.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || press.running()) return; last = e;
    if (!due) due = requestAnimationFrame(function () { due = 0; if (last) raise(under(last)); });
  });
  wall.addEventListener("pointerleave", function () { last = null; raise(null); });
  wall.addEventListener("pointerenter", function () { stacked = getComputedStyle(bills[0]).position !== "absolute"; });
  window.addEventListener("blur", function () { last = null; raise(null); });
  root.addEventListener("focusin", function (e) { var b = e.target.closest(".bill"); if (b && e.target.matches(":focus-visible")) raise(b); });
  root.addEventListener("focusout", function (e) { if (!last && !root.contains(e.relatedTarget)) raise(null); });
  function follow(a, e) {
    raise(null); if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
    if (window.app && window.app.workspace) window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey);
    else if (!e.fromLink) a.click();
  }
  // a click anywhere on a bill opens its page; under a finger the first tap raises it and the second opens it
  var touch = false, was = null;
  root.addEventListener("pointerdown", function (e) { touch = e.pointerType !== "mouse"; was = up; });
  root.addEventListener("click", function (e) {
    if (press && press.passing()) return;
    var a = e.target.closest("a");
    if (a && !a.classList.contains("internal-link")) return;
    if (a) {
      var own = a.closest(".bill");
      if (own && !own.classList.contains("old") && !(e.ctrlKey || e.metaKey || e.shiftKey || e.button)) { e.preventDefault(); e.stopPropagation(); if (touch && e.detail && was !== own) raise(own); else press.start(own, a); return; }
      if (window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); follow(a, e); } else raise(null); return; }
    var b = e.target.closest(".bill"); if (!b) { raise(null); return; }
    if (String(getSelection())) return;
    if (touch && was !== b) { raise(b); return; }
    a = b.querySelector("a.internal-link"); if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey) follow(a, e); else press.start(b, a);
  });
  press = pressSequence(root, wall, d, bills, function (a) { follow(a, { fromLink: false, ctrlKey: false, metaKey: false }); }, function () { raise(null); }, t);
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.contains(document.activeElement)) { raise(null); document.activeElement.blur(); } });
};

/* Pressing a bill: the others roll up like newspapers, the boards part, an iron rotary press prints the chosen headline
   on one side while a terminal types and sends it on the other, and the bill then fills the wall and opens its page.
   Every picture is drawn on canvases while the pointer is on its way; what moves afterwards is moved by transform and opacity alone. */
function pressSequence(root, wall, d, bills, go, lower, t) {
  var FALL = .72, OPEN = 6.25, run = null, ready = null, swallow = false, passing = false, snd = pressSound();
  var box = document.createElement("div"); box.className = "fp-tools"; root.appendChild(box);
  if (KPiece.sound) KPiece.sound.toggle(box).addEventListener("click", function () { if (localStorage.getItem("kpc-sound") === "off") snd.stop(); });
  function calm() { return t.calm || matchMedia("(prefers-reduced-motion:reduce)").matches; }
  var seed = 11; function r() { return (seed = seed * 16807 % 2147483647) / 2147483647; }

  // ---- drawing ----
  function el(cls, parent, css) { var e = document.createElement("div"); if (cls) e.className = cls; if (css) e.style.cssText = css; if (parent) parent.appendChild(e); return e; }
  function cv(parent, x, y, w, h, k, fn, cls) {   // a canvas of w by h design units placed at x, y, drawn at k pixels a unit
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
    c.style.cssText = "position:absolute;left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px";
    if (cls) c.className = cls;
    var g = c.getContext("2d"); if (g) { g.scale(k, k); if (fn) fn(g, w, h); }
    if (parent) parent.appendChild(c); return c;
  }
  function lin(g, x0, y0, x1, y1, stops) { var q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s, i) { var at = Array.isArray(s); q.addColorStop(at ? s[1] : i / (stops.length - 1), at ? s[0] : s); }); return q; }
  function rad(g, x, y, r0, r1, stops) { var q = g.createRadialGradient(x - r1 * .3, y - r1 * .3, r0, x, y, r1); stops.forEach(function (c, i) { q.addColorStop(i / (stops.length - 1), c); }); return q; }
  function rect(g, x, y, w, h, fill, round) { g.fillStyle = fill; g.beginPath(); if (round && g.roundRect) g.roundRect(x, y, w, h, round); else g.rect(x, y, w, h); g.fill(); }
  function path(g, pts, fill, line, lw) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw || 1; g.stroke(); } }
  function disc(g, x, y, rr, fill, line) { g.beginPath(); g.arc(x, y, rr, 0, 6.2832); g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 1; g.stroke(); } }
  var tiles = {};
  function tile(name, n, dot) { if (!tiles[name]) { var c = document.createElement("canvas"); c.width = c.height = 256; var g = c.getContext("2d"); for (var i = 0; i < n; i++) dot(g); tiles[name] = c; } return tiles[name]; }
  function lay(g, c, x, y, w, h) { g.fillStyle = g.createPattern(c, "repeat"); g.fillRect(x, y, w, h); }
  function wear(g, x, y, w, h, n, light) {   // scratches, pitting and a little rust, only where something is already painted
    g.save(); g.globalCompositeOperation = "source-atop";
    lay(g, tile("wear" + (light || ""), 900, function (c) {
      var k = r();
      c.fillStyle = k < .45 ? "rgba(0,0,0," + (.1 + r() * .25) + ")" : k < .93 ? "rgba(" + (light || "200,196,186") + "," + (.04 + r() * .12) + ")" : "rgba(128,66,28," + (.1 + r() * .2) + ")";
      c.fillRect(r() * 256, r() * 256, k < .45 ? 1 + r() * 2 : r() < .2 ? 3 + r() * 14 : 1.2, k > .93 ? 2 + r() * 2 : 1);
    }), x, y, w, h);
    g.restore();
  }
  var IRON = ["#57534d", "#2c2a27", "#171614", "#262421", "#0c0b0a"], STEEL = ["#2e3032", "#9da0a1", "#e9e8e2", "#8b8e90", "#4b4e51", "#777a7c", "#1d1e20"], BRASS = ["#4a3716", "#b08f4e", "#f0dba4", "#9d7c3f", "#3c2c10"];
  function roller(g, x, y, w, h, stops) {   // a cylinder lying level, with its journal ends
    rect(g, x, y, w, h, lin(g, 0, y, 0, y + h, stops || STEEL), 2);
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x + 4, y, 2, h); g.fillRect(x + w - 6, y, 2, h);
    [x - 7, x + w].forEach(function (a) { rect(g, a, y + h * .28, 7, h * .44, lin(g, 0, y + h * .28, 0, y + h * .72, IRON), 1); });
  }
  function bolt(g, x, y, rr) { disc(g, x + 1, y + 1.5, rr, "rgba(0,0,0,.55)"); disc(g, x, y, rr, rad(g, x, y, 0, rr, ["#c9c6bc", "#6b6862", "#22211f"])); disc(g, x, y, rr * .34, "#2a2826"); }
  function gear(parent, x, y, rr, teeth, k, spokes, metal) {
    return cv(parent, x - rr - 6, y - rr - 6, 2 * rr + 12, 2 * rr + 12, k, function (g) {
      var c = rr + 6, i, pts = [];
      for (i = 0; i < teeth * 4; i++) { var a = i / teeth / 4 * 6.2832, q = i % 4 < 2 ? rr + 3 : rr - 3; pts.push([c + q * Math.cos(a), c + q * Math.sin(a)]); }
      path(g, pts, lin(g, 0, 0, 2 * c, 2 * c, metal || ["#8d8a82", "#3a3835", "#1c1b19", "#4a4742"]), "#0a0a09");
      disc(g, c, c, rr * .76, "#14130f", "#55524b");
      for (i = 0; i < spokes; i++) { g.save(); g.translate(c, c); g.rotate(i / spokes * 6.2832); path(g, [[-rr * .09, 0], [-rr * .06, -rr * .78], [rr * .06, -rr * .78], [rr * .09, 0]], lin(g, -rr * .09, 0, rr * .09, 0, ["#77746d", "#34322f", "#1a1917"])); g.restore(); }
      disc(g, c, c, rr * .26, rad(g, c, c, 1, rr * .26, ["#a19e95", "#45433e", "#161513"])); bolt(g, c, c, rr * .09); wear(g, 0, 0, 2 * c, 2 * c, teeth * 5);
    });
  }
  function words(b) { return (b.set || []).filter(function (l) { return typeof l !== "string" && !l.sub && l[3] !== "track"; }); }
  var faces = null;
  function readFaces() {
    if (faces) return;
    faces = bills.map(function (bill) {
      var sheet = bill.querySelector(".sheet"), spans = [].slice.call(bill.querySelectorAll(".ln")).filter(function (l) { return !l.classList.contains("track"); });
      return { paper: getComputedStyle(sheet).getPropertyValue("--paper") || "#e7ddc3", lines: spans.map(function (l) {
        var cs = getComputedStyle(l.firstChild);
        return { font: cs.fontStyle + " " + cs.fontWeight + " 100px " + cs.fontFamily, sx: parseFloat(cs.getPropertyValue("--sx")) || 1, up: cs.textTransform === "uppercase", rev: l.classList.contains("rev"), f: l.classList.contains("f") || l.classList.contains("shade") };
      }) };
    });
  }
  // the chosen bill's own headline, in its own faces, as a printed sheet
  function proofSheet(g, x, y, w, h, bill, b, gap) {
    var lines = words(b), face = faces[bills.indexOf(bill)].lines;
    if (!lines.length) { var im = bill.querySelector("img"); if (im && im.complete && im.naturalWidth) g.drawImage(im, x, y, w, h); return; }
    var all = lines.map(function (l, i) {
      var o = face[i], s = o.up ? l[0].toUpperCase() : l[0]; g.font = o.font;
      return { s: s, font: o.font, sx: o.sx, z: Math.min(w / (g.measureText(s).width * o.sx) * 100, l[2] * w / 290), rev: o.rev, f: o.f };
    });
    var sum = all.reduce(function (a, o) { return a + o.z * (o.rev ? 1.22 : 1.04) + gap; }, 0), k = Math.min(1, h / sum), yy = y + Math.max(0, (h - sum * k) / 2);
    g.textAlign = "center"; g.textBaseline = "middle";
    all.forEach(function (o) {
      var z = o.z * k, lh = z * (o.rev ? 1.22 : 1.04);
      if (o.rev) { g.fillStyle = o.f ? "#a9540f" : "#17130f"; g.fillRect(x, yy, w, lh); }
      g.save(); g.translate(x + w / 2, yy + lh / 2); g.scale(o.sx, 1);
      g.font = o.font.replace("100px", z.toFixed(1) + "px"); g.fillStyle = o.rev ? "#e6dcc3" : o.f ? "#a9540f" : "#17130f"; g.fillText(o.s, 0, z * .03, w / o.sx); g.restore();
      yy += lh + gap * k;
    });
  }
  function newsprint(g, x, y, w, h, tone) {
    rect(g, x, y, w, h, tone || "#d9d1bb");
    lay(g, tile("paper", 2500, function (c) { c.fillStyle = r() < .5 ? "rgba(80,64,40," + r() * .18 + ")" : "rgba(255,252,240," + r() * .32 + ")"; c.fillRect(r() * 256, r() * 256, 1 + r(), 1); }), x, y, w, h);
  }

  // ---- a rolled newspaper: the bill's print on the outside, the layers of paper showing at each end ----
  function rolled(parent, len, dia, k, bill, b, paper) {
    return cv(parent, 0, 0, len, dia, k, function (g) {
      var e = dia * .26;
      g.save(); g.beginPath(); g.moveTo(e, 0); g.lineTo(len - e, 0); g.ellipse(len - e, dia / 2, e, dia / 2, 0, -1.571, 1.571); g.lineTo(e, dia); g.ellipse(e, dia / 2, e, dia / 2, 0, 1.571, 4.712); g.closePath(); g.clip();
      newsprint(g, 0, 0, len, dia, paper);
      g.globalAlpha = .7; g.save(); g.scale(1, dia / (len * .5)); proofSheet(g, e + 6, 0, len - 2 * e - 12, len * .5, bill, b, 2); g.restore(); g.globalAlpha = 1;
      rect(g, 0, 0, len, dia, lin(g, 0, 0, 0, dia, [["rgba(20,12,4,.55)", 0], ["rgba(60,44,20,.12)", .14], ["rgba(255,250,232,.42)", .33], ["rgba(80,60,30,.1)", .55], ["rgba(30,20,8,.55)", .86], ["rgba(12,8,3,.8)", 1]]));
      g.restore();
      g.strokeStyle = "rgba(255,248,226,.55)"; g.lineWidth = .8; g.beginPath(); g.moveTo(e, dia * .13); g.lineTo(len - e, dia * .1); g.stroke();   // the loose edge of the sheet
      g.strokeStyle = "rgba(35,24,10,.6)"; g.beginPath(); g.moveTo(e, dia * .2); g.lineTo(len - e, dia * .17); g.stroke();
      [e, len - e].forEach(function (x, side) {
        g.beginPath(); g.ellipse(x, dia / 2, e, dia / 2 - .4, 0, 0, 6.2832); g.fillStyle = side ? "#c9bd9e" : "#8d8166"; g.fill();
        for (var i = 0; i < 6; i++) { var q = 1 - i * .15; g.strokeStyle = i % 2 ? "rgba(255,248,224,.8)" : "rgba(60,44,22,.7)"; g.lineWidth = .9; g.beginPath(); g.ellipse(x + (side ? -1 : 1) * i * .25, dia / 2 + i * .2, Math.max(.4, e * q), Math.max(.4, (dia / 2 - .8) * q), 0, i * 1.3, i * 1.3 + 5.7); g.stroke(); }
      });
    });
  }
  var kept = {};
  function keep(key, parent, make) { var c = kept[key]; if (c) parent.appendChild(c); else kept[key] = make(); return kept[key]; }
  function string(parent, len, dia, k) {   // two turns of twine and a knot
    return cv(parent, 0, -8, len, dia + 16, k, function (g) {
      [len * .3, len * .68].forEach(function (x, n) {
        [["rgba(20,12,4,.55)", 3.6, 1.5], ["#8c7248", 2.4, 0], ["#d0b783", .8, -.5]].forEach(function (s) {
          g.strokeStyle = s[0]; g.lineWidth = s[1]; g.beginPath(); g.moveTo(x + s[2], 8); g.quadraticCurveTo(x + 5 + s[2], 8 + dia / 2, x + s[2], 8 + dia); g.stroke();
        });
        if (!n) { g.strokeStyle = "#a88d5c"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 9); g.bezierCurveTo(x - 13, -3, x - 15, 12, x, 9); g.bezierCurveTo(x + 13, -3, x + 15, 12, x, 9); g.moveTo(x, 9); g.lineTo(x - 6, 18); g.moveTo(x, 9); g.lineTo(x + 9, 16); g.stroke(); disc(g, x, 9, 2.6, "#8c7248", "#3d2e15"); }
      });
    });
  }

  // ---- the geometry of the part of the wall that can be seen ----
  function seen() {
    var rr = root.getBoundingClientRect(), cx = Math.max(1, Math.min(innerWidth - 2, rr.left + rr.width * .5));
    var a = Math.max(rr.top, 0), z = Math.min(rr.bottom, innerHeight);
    function mine(y) { var e = document.elementFromPoint(cx, y); return e && root.contains(e); }
    for (var i = 0; i < 40 && a < z - 40 && !mine(a + 1); i++) a += 6;
    for (var j = 0; j < 40 && z > a + 40 && !mine(z - 2); j++) z -= 6;
    var w = wall.offsetWidth, H = wall.offsetHeight, top = Math.round(a - rr.top), h = Math.round(z - a);
    if (h < 360) { h = Math.min(H, 360); top = Math.max(0, Math.min(H - h, top)); }
    return { top: top, h: h, w: w, H: H, narrow: w < 700 };
  }

  // ---- the two machines, drawn in a room 500 wide and 460 high, with whatever height is over above them ----
  function room(bay, bw, bh, k, floor, side, narrow) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var sc = Math.min(bw / 500, (bh - floor) / 460), over = Math.max(0, (bh - floor) / sc - 460);
    cv(bay, 0, 0, bw, bh, 1, function (g) {   // lime-washed brick gone brown, and a board floor
      rect(g, 0, 0, bw, bh, "#17110d");
      for (var y = 0, n = 0; y < bh - floor; y += 17, n++) for (var x = -(n % 2) * 22; x < bw; x += 44) { var q = 30 + r() * 20; rect(g, x + 1, y + 1, 42, 15, "rgb(" + (q * 1.35 | 0) + "," + (q * .92 | 0) + "," + (q * .7 | 0) + ")", 1.5); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 1, y + 13, 42, 3); }
      wear(g, 0, 0, bw, bh, bw * bh / 90);
      rect(g, 0, 0, bw, bh - floor, rad(g, bw * .55, bh * .55, 40, Math.max(bw, bh) * .8, ["rgba(0,0,0,.1)", "rgba(0,0,0,.45)", "rgba(0,0,0,.82)"]));
      rect(g, 0, bh - floor, bw, floor, lin(g, 0, bh - floor, 0, bh, ["#4a3726", "#241a12", "#100b07"]));
      for (var i = 0; i < 70; i++) { g.fillStyle = "rgba(0,0,0," + r() * .35 + ")"; g.fillRect(r() * bw, bh - floor + r() * floor, 20 + r() * 80, 1); }
      g.fillStyle = "#0007"; g.fillRect(0, bh - floor, bw, 3);
      rect(g, 0, 0, bw, bh, lin(g, side < 0 ? bw : 0, 0, side < 0 ? bw - 40 : 40, 0, ["rgba(0,0,0,.7)", "rgba(0,0,0,0)"]));
    });
    var stage = el("fp-room", bay, "left:" + ((bw - 500 * sc) / 2) + "px;top:" + (bh - floor - 460 * sc) + "px;transform:scale(" + sc + ")");
    return { el: stage, k: Math.min(2.2, sc * dpr), over: over, sc: sc };
  }

  function press(R, bill, b) {
    var k = R.k, E = R.el, over = R.over, m = {};
    var top = -Math.min(over, 420);
    // the web of newsprint, printed with the chosen headline again and again
    var P = 172;
    function webTile(g) { for (var i = 0; i * P < g.canvas.height / k; i++) { newsprint(g, 0, i * P, 190, P); proofSheet(g, 16, i * P + 12, 158, P - 30, bill, b, 1); g.fillStyle = "rgba(40,30,16,.35)"; for (var x = 4; x < 188; x += 6) g.fillRect(x, i * P + P - 7, 3, .8); } }
    var reelY = over > 130 ? Math.max(top + 60, -250) : -70;
    cv(E, 0, top - 4, 500, 470 - top, k, function (g) {   // the far side frames and, where there is height, the shafting overhead
      g.translate(0, 4 - top);
      if (over > 130) {
        [112, 388].forEach(function (x) { rect(g, x - 7, reelY - 6, 14, 50 - reelY, lin(g, x - 7, 0, x + 7, 0, IRON)); bolt(g, x, reelY + 40, 4); bolt(g, x, -12, 4); });
        rect(g, 100, reelY - 16, 300, 12, lin(g, 0, reelY - 16, 0, reelY - 4, IRON), 2);
        if (over > 250) { var sy = Math.max(top + 30, reelY - 90); roller(g, 20, sy, 470, 9); [150, 350].forEach(function (x) { path(g, [[x - 26, top], [x + 26, top], [x + 8, sy + 2], [x - 8, sy + 2]], lin(g, x - 26, 0, x + 26, 0, IRON), "#000"); bolt(g, x, top + 12, 3.5); });
          g.strokeStyle = "#2a1b10"; g.lineWidth = 11; g.beginPath(); g.moveTo(440, sy + 4); g.lineTo(440, 250); g.moveTo(474, sy + 4); g.lineTo(474, 250); g.stroke(); g.strokeStyle = "rgba(160,120,80,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(436, sy + 4); g.lineTo(436, 250); g.moveTo(470, sy + 4); g.lineTo(470, 250); g.stroke(); }
      }
      [[112, 1], [388, -1]].forEach(function (f) {
        var x = f[0];
        path(g, [[x - 14, 20], [x + 14, 20], [x + 22, 200], [x + 44, 430], [x - 44, 430], [x - 22, 200]], lin(g, x - 44, 0, x + 44, 0, IRON), "#000", 1.5);
        g.globalCompositeOperation = "destination-out"; path(g, [[x - 10, 320], [x, 268], [x + 10, 320], [x + 20, 405], [x - 20, 405]], "#000"); g.globalCompositeOperation = "source-over";
        g.strokeStyle = "rgba(220,214,200,.2)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - 13, 22); g.lineTo(x - 21, 200); g.lineTo(x - 42, 428); g.stroke();
        [34, 120, 215, 420].forEach(function (y) { bolt(g, x - (y > 400 ? 30 : 0), y, 4.5); if (y > 400) bolt(g, x + 30, y, 4.5); });
      });
      wear(g, 0, top, 500, 470 - top, 1700);
      rect(g, 40, 428, 420, 14, lin(g, 0, 428, 0, 442, ["#6a6660", "#2a2825", "#0d0c0b"]), 2); rect(g, 30, 442, 440, 18, lin(g, 0, 442, 0, 460, ["#3b3833", "#12110f"]), 1);
      [52, 110, 250, 390, 448].forEach(function (x) { bolt(g, x, 435, 3.4); });
      g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(34, 458, 432, 4);
    });
    // drum behind the web
    cv(E, 118, 52, 264, 150, k, function (g) {
      roller(g, 12, 14, 240, 122, ["#1a1b1c", "#6f7274", "#c9c8c1", "#67696b", "#2a2c2e", "#404244", "#101112"]);
      wear(g, 12, 14, 240, 122, 500);
      [12, 244].forEach(function (x) { rect(g, x, 12, 8, 126, lin(g, 0, 12, 0, 138, BRASS)); });
    });
    var upper = reelY - 0, webH = 268 - upper;
    var clip = el("fp-clip", E, "left:155px;top:" + upper + "px;width:190px;height:" + webH + "px");
    m.web = el("", clip, "position:absolute;left:0;top:" + (-P) + "px;width:190px;height:" + (webH + P) + "px");
    cv(m.web, 0, 0, 190, Math.ceil((webH + P) / P) * P, k, webTile);
    cv(E, 155, upper, 190, webH, k, function (g) {   // the light on the paper where it wraps the drum
      rect(g, 0, 68 - upper, 190, 122, lin(g, 0, 68 - upper, 0, 190 - upper, [["rgba(40,28,10,.38)", 0], ["rgba(255,250,235,.24)", .3], ["rgba(60,44,20,.08)", .62], ["rgba(20,12,4,.5)", 1]]));
      rect(g, 0, 0, 190, webH, lin(g, 0, 0, 190, 0, [["rgba(30,20,8,.4)", 0], ["rgba(0,0,0,0)", .09], ["rgba(0,0,0,0)", .9], ["rgba(30,20,8,.4)", 1]]));
      rect(g, 0, webH - 30, 190, 30, lin(g, 0, webH - 30, 0, webH, ["rgba(0,0,0,0)", "rgba(0,0,0,.55)"]));
    });
    if (over > 40) cv(E, 130, reelY - 52, 240, 104, k, function (g) {   // the great reel of newsprint
      rect(g, 25, 6, 190, 92, lin(g, 0, 6, 0, 98, ["#6f6752", "#d8d0b8", "#f0eada", "#c3bba2", "#7d755f", "#3f3a2c"]), 3);
      for (var i = 0; i < 40; i++) { g.fillStyle = "rgba(90,76,50," + r() * .2 + ")"; g.fillRect(25, 8 + r() * 88, 190, .8); }
      [[25, "#a79e85"], [215, "#d6cdb2"]].forEach(function (s) { g.beginPath(); g.ellipse(s[0], 52, 15, 46, 0, 0, 6.2832); g.fillStyle = s[1]; g.fill(); for (var q = .88; q > .2; q -= .11) { g.strokeStyle = "rgba(80,66,40,.45)"; g.lineWidth = .8; g.beginPath(); g.ellipse(s[0], 52, 15 * q, 46 * q, 0, 0, 6.2832); g.stroke(); } g.beginPath(); g.ellipse(s[0], 52, 4, 11, 0, 0, 6.2832); g.fillStyle = "#2a2622"; g.fill(); });
      rect(g, 0, 47, 14, 10, lin(g, 0, 47, 0, 57, STEEL)); rect(g, 226, 47, 14, 10, lin(g, 0, 47, 0, 57, STEEL));
    });
    // ink drum and rollers in front of the web
    cv(E, 110, 0, 280, 270, k, function (g) {
      roller(g, 30, 22, 220, 30, ["#000", "#3b3a3c", "#8d8a86", "#262527", "#060606", "#19181a", "#000"]);
      roller(g, 36, 56, 208, 12);
      roller(g, 30, 194, 220, 17); roller(g, 34, 236, 212, 22);
      [30, 61, 202, 247].forEach(function (y, i) { [20, 260].forEach(function (x) { rect(g, x - 9, y - (i ? 0 : 4), 18, i === 0 ? 24 : 14, lin(g, x - 9, 0, x + 9, 0, IRON), 3); bolt(g, x, y + 6, 3.4); }); });
      rect(g, 8, 2, 264, 13, lin(g, 0, 2, 0, 15, ["#716d65", "#2e2b28", "#141311"]), 3); for (var x = 40; x < 250; x += 34) { rect(g, x, 8, 7, 12, lin(g, x, 0, x + 7, 0, BRASS)); disc(g, x + 3.5, 6, 4, rad(g, x + 3.5, 6, 0, 4, ["#f0dba4", "#8d6d33", "#3a2a10"])); }
      wear(g, 0, 0, 280, 270, 160);
    });
    m.gears = [[gear(E, 397, 90, 34, 24, k, 6), 1], [gear(E, 410, 148, 22, 16, k, 4, BRASS), -1.5], [gear(E, 392, 214, 40, 28, k, 6), .85], [gear(E, 104, 222, 24, 17, k, 4), -1.3]];
    // flywheel
    m.wheel = cv(E, 392, 236, 124, 124, k, function (g) {
      var c = 62; disc(g, c, c, 58, lin(g, 10, 10, 112, 112, ["#8b877e", "#34322e", "#171614", "#4b4842"]), "#000"); g.globalCompositeOperation = "destination-out"; disc(g, c, c, 45, "#000"); g.globalCompositeOperation = "source-over";
      g.strokeStyle = "rgba(235,230,214,.35)"; g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, 53, 3.4, 5.2); g.stroke();
      for (var i = 0; i < 6; i++) { g.save(); g.translate(c, c); g.rotate(i * 1.0472); g.strokeStyle = "#2c2a26"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(15, -14, -8, -30, 5, -47); g.stroke(); g.strokeStyle = "rgba(200,194,178,.35)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, -1); g.bezierCurveTo(12, -15, -11, -30, 2, -46); g.stroke(); g.restore(); }
      disc(g, c, c, 13, rad(g, c, c, 1, 13, ["#d8d4c8", "#5f5c55", "#1b1a18"])); bolt(g, c, c, 5); wear(g, 0, 0, 124, 124, 260);
    });
    // delivery: table, belt, pile, fly
    cv(E, 0, 292, 390, 140, k, function (g) {
      [[30, 8], [180, 8], [338, 8]].forEach(function (p) { path(g, [[p[0], 76], [p[0] + 16, 76], [p[0] + 26, 140], [p[0] - 10, 140]], lin(g, p[0] - 10, 0, p[0] + 26, 0, IRON), "#000"); });
      rect(g, -20, 62, 384, 17, lin(g, 0, 62, 0, 79, ["#8a7458", "#4b3b29", "#1c140c"]), 8);   // the leather belt
      for (var x = 0; x < 360; x += 23) { g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x, 63, 1.5, 15); g.fillStyle = "rgba(255,225,180,.16)"; g.fillRect(x + 1.5, 63, 1, 15); }
      rect(g, -20, 79, 384, 9, lin(g, 0, 79, 0, 88, IRON));
      [14, 350].forEach(function (x) { disc(g, x, 75, 15, rad(g, x, 75, 1, 15, ["#b9b5aa", "#56534d", "#171614"]), "#000"); bolt(g, x, 75, 5); });
    });
    m.pile = el("fp-pile", E, "left:0;top:0");
    m.fold = el("", m.pile, "position:absolute;left:175px;top:0;width:170px;transform-origin:85px 362px");
    m.sheets = [];
    for (var n = 0; n < 7; n++) {
      var sheet = cv(m.fold, 7, 250, 156, 172, k, function (g) { newsprint(g, 0, 0, 156, 172, n % 2 ? "#ddd5c0" : "#d5ccb4"); proofSheet(g, 11, 12, 134, 148, bill, b, 2); g.strokeStyle = "rgba(60,44,20,.6)"; g.strokeRect(.5, .5, 155, 171); });
      m.sheets.push(sheet);
    }
    m.string = cv(m.fold, -4, 312, 178, 84, k, function (g) {
      [["rgba(10,6,2,.6)", 4.2], ["#9a7f50", 2.6], ["#dcc491", .8]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(12, 48); g.quadraticCurveTo(89, 62, 166, 48); g.moveTo(68, 20); g.lineTo(58, 78); g.moveTo(120, 20); g.lineTo(132, 74); g.stroke(); });
      g.strokeStyle = "#b09563"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(63, 54); g.bezierCurveTo(42, 34, 36, 68, 63, 54); g.bezierCurveTo(88, 32, 94, 66, 63, 54); g.lineTo(50, 76); g.stroke(); disc(g, 63, 55, 3.6, "#8c7248", "#33250f");
    });
    m.fly = el("", E, "position:absolute;left:250px;top:284px;width:0;height:0");
    cv(m.fly, -74, -78, 148, 84, k, function (g) {   // the fly: a comb of ash sticks on a steel shaft
      for (var x = 22; x <= 118; x += 16) rect(g, x, 4, 6, 72, lin(g, x, 0, x + 6, 0, ["#c2a372", "#8e7047", "#4e3a20"]), 3);
      roller(g, 8, 72, 132, 9);
    });
    return m;
  }

  var ROWS = ["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"];
  function terminal(R, bill, b, text) {
    var k = R.k, E = R.el, over = R.over, top = -Math.min(over, 420), m = { keys: {}, lines: [] };
    var BEIGE = ["#d9d0b9", "#c2b8a0", "#9d937c"];
    cv(E, 0, top, 540, 462 - top, k, function (g) {
      g.translate(0, -top);
      if (over > 100) {   // on the wall above: the conduit, a shelf of manuals without titles, the line panel
        var py = Math.max(top + 40, -230);
        g.lineCap = "round";
        [["#141210", 9], ["#3b3833", 5], ["rgba(220,212,190,.18)", 1.2]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(540, py + 30); g.lineTo(420, py + 30); g.quadraticCurveTo(404, py + 30, 404, py + 48); g.lineTo(404, 250); g.quadraticCurveTo(404, 290, 440, 302); g.stroke(); g.beginPath(); g.moveTo(360, py + 58); g.bezierCurveTo(360, py + 130, 404, py + 90, 404, py + 160); g.stroke(); });
        rect(g, 300, py - 8, 186, 68, lin(g, 0, py - 8, 0, py + 60, ["#57544d", "#34322e", "#1a1917"]), 4);
        for (var i = 0; i < 16; i++) { var x = 314 + (i % 8) * 21, y = py + 26 + (i >> 3) * 18; rect(g, x, y, 13, 11, "#0b0a09", 2); g.fillStyle = "#8d7a4c"; g.fillRect(x + 3, y + 7, 7, 2); }
        [398, 444].forEach(function (x, i) { bolt(g, i ? 478 : 308, py, 3); });
        var sy = Math.max(top + 90, -110);
        rect(g, 30, sy, 250, 12, lin(g, 0, sy, 0, sy + 12, ["#8b6a46", "#4f3a24", "#24180d"]), 1); path(g, [[52, sy + 12], [62, sy + 12], [52, sy + 40]], "#1b1714"); path(g, [[250, sy + 12], [260, sy + 12], [260, sy + 40]], "#1b1714");
        var x2 = 44, cols = ["#4a2e26", "#2f3b39", "#74664a", "#373246", "#5a4a30", "#2b2b2e"];
        for (var j = 0; j < 9; j++) { var w = 14 + r() * 13, h = 56 + r() * 22; rect(g, x2, sy - h, w, h, lin(g, x2, 0, x2 + w, 0, [cols[j % 6], cols[j % 6], "#110c09"]), 2); g.fillStyle = "rgba(225,205,160,.35)"; g.fillRect(x2 + 2, sy - h + 8, w - 4, 2); g.fillRect(x2 + 2, sy - 12, w - 4, 2); x2 += w + 1; }
        wear(g, 0, top, 540, 240, 700);
      }
      // desk
      path(g, [[14, 322], [486, 322], [506, 388], [-6, 388]], lin(g, 0, 322, 0, 388, ["#3f2b1b", "#6b4a2d", "#7a5634"]));
      g.save(); g.beginPath(); g.rect(-6, 322, 512, 84); g.clip(); for (var q = 0; q < 90; q++) { g.strokeStyle = "rgba(" + (r() < .6 ? "20,10,4," : "200,150,100,") + (.06 + r() * .2) + ")"; g.lineWidth = .5 + r(); var yy = 322 + r() * 84; g.beginPath(); g.moveTo(-10, yy); g.bezierCurveTo(150, yy + r() * 8 - 4, 330, yy + r() * 8 - 4, 510, yy + r() * 6 - 3); g.stroke(); } g.restore();
      rect(g, -6, 388, 512, 18, lin(g, 0, 388, 0, 406, ["#8a653f", "#452f1c", "#231609"]));
      [10, 466].forEach(function (x) { rect(g, x, 406, 24, 56, lin(g, x, 0, x + 24, 0, ["#5a3f27", "#2f2013", "#160e07"])); });
      rect(g, 150, 406, 200, 30, lin(g, 0, 406, 0, 436, ["#2a1b0e", "#4a321e", "#2b1c10"]), 2); rect(g, 228, 416, 44, 7, lin(g, 0, 416, 0, 423, BRASS), 3);
      g.fillStyle = "rgba(0,0,0,.5)"; g.fillRect(-6, 406, 512, 5);
      // shadow of the monitor, its foot and deep case
      g.fillStyle = "rgba(0,0,0,.34)"; path(g, [[60, 330], [396, 330], [372, 348], [40, 348]], "rgba(0,0,0,.34)");
      path(g, [[110, 300], [270, 300], [296, 336], [84, 336]], lin(g, 0, 300, 0, 336, ["#8d846f", "#c3b9a1", "#8a806b"]), "#4c4536");
      rect(g, 135, 284, 110, 22, lin(g, 135, 0, 245, 0, ["#776f5c", "#b6ac94", "#6b6352"]));
      path(g, [[334, 26], [392, 52], [390, 262], [334, 288]], lin(g, 334, 0, 392, 0, ["#b4aa92", "#8a816c", "#5f5848"]), "#46402f");
      path(g, [[40, 26], [334, 26], [392, 52], [96, 44]], lin(g, 0, 26, 0, 52, ["#e6ddc6", "#b7ad95"]));
      for (var v = 0; v < 9; v++) { g.strokeStyle = "rgba(50,44,30,.55)"; g.lineWidth = 2.4; g.beginPath(); g.moveTo(346, 74 + v * 9); g.lineTo(380, 86 + v * 8); g.stroke(); }
      rect(g, 32, 34, 308, 256, lin(g, 32, 34, 340, 290, ["#ded6bf", "#c6bca4", "#a89e86"]), 9);
      rect(g, 46, 48, 280, 214, lin(g, 46, 48, 326, 262, ["#6e6654", "#a89e87", "#e3dcc8"]), 12);
      rect(g, 55, 56, 262, 198, "#0d100f", 20);
      g.fillStyle = "rgba(90,80,56,.5)"; for (var s = 66; s < 150; s += 6) g.fillRect(s, 270, 2.5, 13);
      rect(g, 290, 269, 24, 13, lin(g, 0, 269, 0, 282, BEIGE), 3); g.strokeStyle = "#5f5746"; g.strokeRect(290.5, 269.5, 23, 12); disc(g, 272, 276, 3, "#74a356", "#2b3a1f");
      wear(g, 30, 24, 364, 320, 420, "255,250,230");
      // keyboard case
      path(g, [[44, 346], [338, 346], [356, 398], [28, 398]], "rgba(0,0,0,.4)");
      path(g, [[46, 340], [334, 340], [350, 390], [30, 390]], lin(g, 0, 340, 0, 390, ["#b9af97", "#d8cfb8"]), "#57503f"); rect(g, 30, 390, 320, 8, lin(g, 0, 390, 0, 398, ["#a0967f", "#665e4c"]), 2);
      // modem
      path(g, [[366, 372], [486, 372], [492, 382], [372, 382]], "rgba(0,0,0,.4)");
      rect(g, 362, 318, 122, 16, lin(g, 0, 318, 0, 334, ["#e0d8c2", "#b9af97"]), 3); rect(g, 362, 332, 122, 44, lin(g, 0, 332, 0, 376, ["#c9bfa7", "#a39981", "#77705c"]), 4);
      rect(g, 370, 342, 106, 20, "#191714", 3); for (var l = 0; l < 8; l++) disc(g, 380 + l * 12.4, 352, 3, "#3b2a22", "#000");
      g.fillStyle = "rgba(60,52,36,.5)"; for (var h2 = 374; h2 < 470; h2 += 5) g.fillRect(h2, 322, 2, 8);
      wear(g, 360, 316, 130, 62, 90, "255,250,230");
      // cables: keyboard to the case, case to modem, modem to the world
      function cord(pts, w) { [["rgba(0,0,0,.45)", w + 1, 3], ["#1c1a17", w, 0], ["rgba(220,212,190,.22)", 1, -1]].forEach(function (q) { g.strokeStyle = q[0]; g.lineWidth = q[1]; g.beginPath(); g.moveTo(pts[0], pts[1] + q[2]); g.bezierCurveTo(pts[2], pts[3] + q[2], pts[4], pts[5] + q[2], pts[6], pts[7] + q[2]); g.stroke(); }); }
      cord([190, 340, 190, 326, 300, 344, 350, 322], 4); cord([392, 260, 436, 262, 440, 300, 430, 318], 5); cord([484, 352, 505, 352, 510, 344, 560, 340], 7);
    });
    // the screen: its own dim light, the words typed one letter at a time, a bar of sending
    var scr = el("fp-screen", E, "left:55px;top:56px;width:262px;height:198px");
    var probe = document.createElement("canvas").getContext("2d"), fs = 26, cw, cols, out;
    for (;;) {
      probe.font = "700 " + fs + "px Consolas,'Courier New',monospace"; cw = probe.measureText("M").width; cols = Math.floor(230 / cw);
      out = [""]; text.split(" ").forEach(function (w) { var l = out[out.length - 1]; if ((l + " " + w).trim().length > cols && l) out.push(w); else out[out.length - 1] = (l + " " + w).trim(); });
      if (out.length * fs * 1.34 <= 138 || fs < 12) break; fs -= 1;
    }
    out.forEach(function (line, i) {
      var w = Math.ceil(cw * line.length) + 1, lh = Math.round(fs * 1.34), y = 16 + i * lh;
      var o = el("fp-type", scr, "left:16px;top:" + y + "px;width:" + w + "px;height:" + lh + "px"), c = el("", o, "width:100%;height:100%;overflow:hidden"), inner = el("", c, "width:100%;height:100%");
      cv(inner, 0, 0, w, lh, k, function (g) { g.font = probe.font; g.textBaseline = "middle"; g.fillStyle = "#b9d6bd"; g.fillText(line, 0, lh / 2); });
      var cur = el("fp-cursor", scr, "left:" + 16 + "px;top:" + (y + 3) + "px;width:" + (cw * .85) + "px;height:" + (lh - 6) + "px");
      m.lines.push({ line: line, clip: c, inner: inner, cur: cur, w: cw * line.length, W: w });
    });
    cv(scr, 16, 168, 230, 16, k, function (g) { g.strokeStyle = "#6f8b76"; g.lineWidth = 1.2; g.strokeRect(.6, .6, 228.8, 14.8); });
    m.bar = el("fp-bar", scr, "left:19px;top:171px;width:224px;height:10px");
    cv(E, 55, 56, 262, 198, k, function (g) {   // the curve of the glass
      for (var y = 0; y < 198; y += 3) { g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, y, 262, 1); }
      rect(g, 0, 0, 262, 198, rad(g, 131, 99, 60, 170, ["rgba(0,0,0,0)", "rgba(0,0,0,.08)", "rgba(0,0,0,.7)"]), 20);
      g.beginPath(); g.moveTo(14, 70); g.quadraticCurveTo(18, 14, 90, 9); g.lineTo(150, 8); g.quadraticCurveTo(50, 26, 14, 70); g.fillStyle = "rgba(235,242,240,.07)"; g.fill();
    });
    // the keys, each able to go down by itself
    ROWS.forEach(function (row, j) {
      var w = 19, x0 = 57 - j * 3 + [0, 8, 15, 22][j], y = 344 + j * 8.6;
      row.split("").forEach(function (ch, i) { m.keys[ch] = el("fp-key", E, "left:" + (x0 + i * (w + 2 + j * .5)) + "px;top:" + y + "px;width:" + (w + j * .4) + "px;height:8px"); });
      if (j < 3) el("fp-key fp-grey", E, "left:" + (x0 + row.length * (w + 2 + j * .5)) + "px;top:" + y + "px;width:" + (325 + j * 6 - (x0 + row.length * (w + 2 + j * .5))) + "px;height:8px");
    });
    m.keys[" "] = el("fp-key", E, "left:104px;top:379px;width:150px;height:8px");
    el("fp-key fp-grey", E, "left:50px;top:379px;width:46px;height:8px"); el("fp-key fp-grey", E, "left:262px;top:379px;width:62px;height:8px");
    m.lamps = []; for (var l = 0; l < 8; l++) m.lamps.push(el("fp-lamp" + (l % 3 === 1 ? " fp-amber" : ""), E, "left:" + (377.5 + l * 12.4) + "px;top:349.5px"));
    m.panel = [];
    if (over > 100) { var py = Math.max(top + 40, -230); for (var q = 0; q < 8; q++) m.panel.push(el("fp-lamp fp-amber", E, "left:" + (318 + q * 21) + "px;top:" + (py + 8) + "px")); }
    m.way = over > 100 ? [[440, 302], [404, 254], [404, Math.max(top + 40, -230) + 48], [424, Math.max(top + 40, -230) + 30], [560, Math.max(top + 40, -230) + 30]] : [[482, 352], [510, 346], [610, 340]];
    m.chips = text.split(" ").map(function (w) {
      var c = document.createElement("span"); c.className = "fp-chip"; c.textContent = w; E.appendChild(c); return c;
    });
    m.text = out.join(" ");
    return m;
  }

  // ---- everything for one bill, built out of sight ----
  function* build(chosen, hold) {   // in short strides, so that nothing under the pointer ever waits for it
    readFaces();
    var places = bills.map(function (e) { return { x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight, origin: getComputedStyle(e).transformOrigin }; });
    var i = bills.indexOf(chosen), b = d.bills[i], s = seen(), n, W = s.w, H = s.h, narrow = s.narrow, dpr = Math.min(2, window.devicePixelRatio || 1);
    var g = { i: i, b: b, s: s, rolls: [], key: i + ":" + s.top + ":" + W + ":" + H };
    var stage = g.stage = hold.stage = el("fp-stage", root, "opacity:.001;top:" + s.top + "px;height:" + H + "px;width:" + W + "px");
    var bg = getComputedStyle(wall).background;
    function boards(parent, x, y) { return el("fp-boards", parent, "background:" + bg + ";left:" + (-x) + "px;top:" + (-s.top - y) + "px;width:" + W + "px;height:" + s.H + "px"); }
    boards(stage, 0, 0);
    var bw = narrow ? W : Math.round(W * .398), bh = narrow ? Math.round(H * .428) : H, floor = narrow ? 10 : Math.min(62, H * .08);
    g.bays = []; g.doors = []; g.narrow = narrow; g.bw = bw; g.bh = bh;
    var rects = narrow ? [[0, 0], [0, H - bh]] : [[0, 0], [W - bw, 0]];
    var head = words(b).map(function (l) { return l[0]; }).join(" ");
    for (var n = 0; n < 2; n++) {
      yield; var p = rects[n];
      var bay = el("fp-bay", stage, "left:" + p[0] + "px;top:" + p[1] + "px;width:" + bw + "px;height:" + bh + "px");
      var R = room(bay, bw, bh, 1, floor, n ? 1 : -1, narrow);
      g[n ? "term" : "press"] = n ? terminal(R, chosen, b, head) : press(R, chosen, b);
      g.bays.push(bay);
      var door = el("fp-door", stage, "left:" + p[0] + "px;top:" + p[1] + "px;width:" + bw + "px;height:" + bh + "px"); boards(door, p[0], p[1]);
      el("fp-edge " + (narrow ? (n ? "fp-et" : "fp-eb") : (n ? "fp-el" : "fp-er")), door);
      g.doors.push(door);
    }
    // the other bills, as they hang, each able to roll itself up
    var floorY = H - (narrow ? 8 : floor * .5), k = Math.min(1.5, dpr);
    var order = bills.map(function (e, j) { return j; }).filter(function (j) { return j !== i; }); n = 0;
    for (var q = 0; q < order.length; q++) {
      var j = order[q]; if (q % 3 === 0) yield;
      var src = bills[j], x = places[j].x, y = places[j].y - s.top, w = places[j].w, h = places[j].h;
      if (y > H || y + h < 0) continue;
      var tf = "rotate(" + d.bills[j].rot + "deg)", hold = el("fp-hold", stage, "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px;z-index:" + (20 + d.bills[j].z) + ";transform:" + tf + ";transform-origin:" + places[j].origin);
      var way = narrow ? (y + h / 2 < H / 2 ? 1 : 0) : [0, 1, 0, 2, 0, 1, 3, 0, 2, 1, 0, 3, 1][n % 13];   // from the foot, from the head, from a side
      var clip = el("fp-curl", hold), inner = el("", clip, "width:100%;height:100%"), copy = src.cloneNode(true);
      copy.classList.remove("up"); copy.removeAttribute("tabindex"); copy.setAttribute("aria-hidden", "true"); copy.style.cssText += ";position:absolute;left:0;top:0;width:100%;height:100%;margin:0;transform:none;transition:none";
      inner.appendChild(copy);
      var side = way > 1, len = side ? h : w, span = side ? w : h, dia = Math.max(20, Math.min(46, 12 + span * .085));
      var shade = el("fp-cast", hold, side ? "width:" + dia * 1.3 + "px;height:" + h + "px;left:0;top:0" : "width:" + w + "px;height:" + dia * 1.3 + "px;left:0;top:0");
      shade.classList.add("fp-c" + way);
      var fall = el("fp-fall", hold), turn = el("", fall, "position:absolute;left:0;top:0;width:" + len + "px;height:" + dia + "px;margin:" + (-dia / 2) + "px 0 0 " + (-len / 2) + "px");
      var grow = el("", turn, "position:absolute;inset:0");
      var id = j + ":" + len + ":" + dia;
      keep("r" + id, grow, function () { return rolled(grow, len, dia, k, src, d.bills[j], faces[j].paper); });
      var tie = keep("s" + id, turn, function () { return string(turn, len, dia, k); });
      g.rolls.push({ hold: hold, clip: clip, inner: inner, shade: shade, fall: fall, grow: grow, tie: tie, way: way, w: w, h: h, x: x, y: y, len: len, dia: dia, n: n, floorY: floorY });
      n++;
    }
    yield;
    // the chosen one
    var x0 = places[i].x, y0 = places[i].y - s.top, w0 = places[i].w, h0 = places[i].h;
    g.hero = el("fp-hero", stage, "left:" + x0 + "px;top:" + y0 + "px;width:" + w0 + "px;height:" + h0 + "px");
    var hc = chosen.cloneNode(true); hc.removeAttribute("tabindex"); hc.setAttribute("aria-hidden", "true"); hc.style.cssText += ";position:absolute;left:0;top:0;width:100%;height:100%;margin:0;transform:none;transition:none"; g.hero.appendChild(hc);
    g.h0 = { x: x0, y: y0, w: w0, h: h0, origin: places[i].origin };
    g.shade = el("fp-shade", stage);
    var hw, hh, cx, cy;
    if (narrow) { hh = H - 2 * bh - 8; hw = w0 * hh / h0; cx = W / 2; cy = H / 2; }
    else { hw = Math.min(W - 2 * bw - 14, w0); hh = h0 * hw / w0; if (hh > H * .62) { hh = H * .62; hw = w0 * hh / h0; } cx = W / 2; cy = Math.max(hh / 2 + 18, H * .36); }
    g.mid = { x: cx, y: cy, s: hw / w0 };
    // and the same bill reset to the full span
    g.back = el("fp-paper " + b.paper, stage); if (/framed/.test(b.cls || "")) g.back.classList.add("fp-framed");
    g.final = el("bill fp-final " + (b.cls || "") + " " + b.paper, stage);
    g.key = i + ":" + s.top + ":" + W + ":" + H;
    yield g;   // all that moves is here; the last setting of type is not needed until the bill comes forward
    var sheet = el("sheet", g.final); sheet.innerHTML = chosen.querySelector(".sheet").innerHTML;
    var u = Math.min(W / 560, H / 640); if (narrow) u = Math.min(W / 420, H / 660);
    sheet.style.setProperty("--u", u + "px");
    var measure = W - Math.max(40, W * .11), lines = [].slice.call(sheet.querySelectorAll(".ln")), boxEl = sheet.querySelector(".set");
    var info = lines.map(function (ln, j) {
      var sp = ln.firstChild; sp.style.cssText = "font-size:100px;letter-spacing:" + (ln.classList.contains("track") ? ".12em" : "normal");
      var sx = ln.classList.contains("track") ? 1 : faces[i].lines[lines.filter(function (o) { return !o.classList.contains("track"); }).indexOf(ln)].sx;
      return { ln: ln, sp: sp, sx: sx, w: sp.offsetWidth / 100, max: +ln.getAttribute("data-max") };
    });
    var go2 = sheet.querySelector(".go"); if (go2) go2.style.fontSize = "";
    var sub = sheet.querySelector(".sub"); if (sub) { sub.style.maxWidth = Math.min(measure, 46 * u * 14.4) + "px"; sub.style.alignSelf = "center"; }
    var f = 1.7;
    function put() { info.forEach(function (o) { o.z = Math.min(o.max * u * f, measure / (o.w * o.sx)); o.sp.style.fontSize = o.z + "px"; o.sp.style.setProperty("--sx", o.sx); }); }
    put();
    for (var go3 = 0; go3 < 6 && boxEl.scrollHeight > boxEl.clientHeight + 1 && f > .45; go3++) { f = Math.max(.45, f * Math.max(.7, boxEl.clientHeight / boxEl.scrollHeight) - .02); put(); }
    info.forEach(function (o) {   // wood type comes wide: each line is drawn out toward the measure
      var have = o.w * o.z * o.sx; if (have < measure * .97) o.sp.style.setProperty("--sx", (o.sx * Math.min(1.45, measure * .98 / have)).toFixed(3));
    });
    return g;
  }
  var making = null, waiting = 0;
  function keyOf(bill, s) { return bills.indexOf(bill) + ":" + s.top + ":" + s.w + ":" + s.h; }
  function drop() { if (making) { clearTimeout(making.timer); if (making.stage) making.stage.remove(); making = null; } if (ready) { ready.stage.remove(); ready = null; } }
  function stride(m) { var x = m.it.next(); if (x.value) m.g = x.value; if (x.done) { if (making === m) making = null; ready = x.value; } return x.done; }
  function begin(bill) { var m = { key: keyOf(bill, seen()), stage: null }; m.it = build(bill, m); return (making = m); }
  function prepare(bill) {
    if (run || cold || !root.isConnected || !bill || bill.classList.contains("old") || calm()) return;
    var k = keyOf(bill, seen());
    if ((ready && ready.key === k) || (making && making.key === k)) return;
    drop(); if (KPiece.sound) snd.warm();
    var m = begin(bill); (function on() { if (making === m && !stride(m)) m.timer = setTimeout(on, 4); })();
  }
  function whole(bill) {   // what is ready, or the rest of it at once
    var k = keyOf(bill, seen()), m;
    if (ready && ready.key === k) { var g = ready; ready = null; return g; }
    if (making && making.key === k) { m = making; clearTimeout(m.timer); } else { drop(); m = begin(bill); }
    while ((calm() || !m.g) && !stride(m)) {}
    making = null; if (ready) { var out = ready; ready = null; return out; }
    setTimeout(function () { if (m.g.stage.isConnected) while (!m.it.next().done) {} }, 420);   // the type is set while the machines are already moving
    return m.g;
  }
  function soon(bill) { clearTimeout(waiting); waiting = setTimeout(function () { prepare(bill); }, 200); }   // only where the pointer comes to rest
  var settle = 0;   // after a scroll the room is measured afresh
  addEventListener("scroll", function () { if (run) return; drop(); clearTimeout(settle); settle = setTimeout(function () { var b = wall.querySelector(":scope > .bill.up"); if (b) prepare(b); }, 220); }, true);
  addEventListener("resize", function () { reset(); drop(); });

  // ---- the run ----
  function an(e, frames, at, dur, ease, extra) {
    var o = { delay: at * 1000, duration: Math.max(1, dur * 1000), fill: "both", easing: ease || "linear" }; for (var q in extra) o[q] = extra[q];
    var a = e.animate(frames, o); if (run) run.anims.push(a); return a;
  }
  function add(e, frames, at, dur, ease) { var a = e.animate(frames, { delay: at * 1000, duration: dur * 1000, fill: "forwards", easing: ease || "linear" }); run.anims.push(a); }
  function tr(x, y, more) { return { transform: "translate(" + x + "px," + y + "px)" + (more || "") }; }
  function move(g) {
    var W = g.s.w, H = g.s.h, rr = 5, cue = { keys: [], claps: [] };
    g.rolls.forEach(function (o) {
      var at = o.n ? Math.min(.3, .025 * o.n + r() * .06) : 0, T = .7, way = o.way, side = way > 1, E = "cubic-bezier(.35,.08,.45,1)";
      var full = side ? o.w : o.h, d0 = .28;
      // where the roll is when the sheet is flat, and when it is all wound up
      var a = way === 0 ? [o.w / 2, o.h] : way === 1 ? [o.w / 2, 0] : way === 2 ? [o.w, o.h / 2] : [0, o.h / 2];
      var z = way === 0 ? [o.w / 2, 0] : way === 1 ? [o.w / 2, o.h] : way === 2 ? [0, o.h / 2] : [o.w, o.h / 2];
      var dx = way === 2 ? -o.w : way === 3 ? o.w : 0, dy = way === 0 ? -o.h : way === 1 ? o.h : 0;
      an(o.clip, [tr(0, 0), tr(dx, dy)], at, T, E); an(o.inner, [tr(0, 0), tr(-dx, -dy)], at, T, E);
      var rot = side ? " rotate(90deg)" : "";
      an(o.fall, [tr(a[0], a[1]), tr(z[0], z[1])], at, T, E);
      an(o.grow.parentNode, [{ transform: "rotate(" + (side ? 90 : 0) + "deg) scale(1," + d0 + ")" }, { transform: "rotate(" + (side ? 90 : 0) + "deg) scale(1,1)" }], at, T, E);
      var sh = o.dia * 1.3, off = way === 0 ? [0, o.dia * .1] : way === 1 ? [0, -sh - o.dia * .1] : way === 2 ? [o.dia * .1, 0] : [-sh - o.dia * .1, 0];
      var s0 = way === 0 ? [off[0], o.h + off[1]] : way === 1 ? [off[0], off[1]] : way === 2 ? [o.w + off[0], 0] : [off[0], 0];
      an(o.shade, [tr(s0[0], s0[1]), tr(s0[0] + dx, s0[1] + dy)], at, T, E);
      an(o.shade, [{ opacity: .2 }, { opacity: 1, offset: .3 }, { opacity: 1, offset: .9 }, { opacity: 0 }], at, T + .06);
      an(o.clip.parentNode.firstChild, [{ opacity: 1 }, { opacity: 0 }], at + T, .02);
      an(o.tie, [{ opacity: 0, transform: "scaleY(1.7)" }, { opacity: 1, transform: "scaleY(1)" }], at + T - .04, .14, "ease-out");
      // it drops to the floor of the wall, turns as it goes, bounces once and lies there, smaller for being further back
      var sc = g.narrow ? .5 : .62, lie = o.floorY - o.y - (o.n % 4) * 6 - o.dia * .3;
      var toX = (g.narrow ? r() * W : W * (.06 + .88 * ((o.n * .618 + .13) % 1))) - o.x, spin = (r() - .5) * 26 + (side ? 0 : (r() < .5 ? 0 : 180));
      var t1 = at + T + .1 + r() * .12, fall = .42 + (lie - z[1]) / H * .3;
      var mid = (o.fall);
      var x1 = z[0], y1 = z[1];
      add(mid, [
        { transform: "translate(" + x1 + "px," + y1 + "px) rotate(0deg) scale(1)", offset: 0, easing: "cubic-bezier(.45,0,1,.75)" },
        { transform: "translate(" + toX + "px," + lie + "px) rotate(" + (spin - (side ? 90 : 0)) + "deg) scale(" + sc + ")", offset: .76, easing: "cubic-bezier(.2,.6,.5,1)" },
        { transform: "translate(" + (toX + (r() - .5) * 24) + "px," + (lie - 13) + "px) rotate(" + (spin - (side ? 90 : 0) + 5) + "deg) scale(" + sc + ")", offset: .88, easing: "ease-in" },
        { transform: "translate(" + (toX + (r() - .5) * 30) + "px," + lie + "px) rotate(" + (spin - (side ? 90 : 0)) + "deg) scale(" + sc + ")", offset: 1 }], t1, fall);
      cue.claps.push(t1 + fall * .76);
      if (g.narrow) an(o.hold, [{ opacity: 1 }, { opacity: 0 }], 1.75, .3);
    });
    // the chosen bill steps back to the middle
    var h = g.h0, mx = g.mid.x - (h.x + h.w / 2), my = g.mid.y - (h.y + h.h / 2), ms = g.mid.s;
    g.hero.style.transformOrigin = "50% 50%";
    var ox = parseFloat(h.origin) - h.w / 2, oy = parseFloat(h.origin.split(" ")[1]) - h.h / 2;
    var S0 = g.up ? g.b.lift : 1, turn = g.up ? 0 : g.b.rot, tx = (1 - S0) * ox, ty = (1 - S0) * oy;   // the same place as the raised sheet
    var from = "translate(" + tx + "px," + ty + "px) scale(" + S0 + ") rotate(" + turn + "deg)", mid = "translate(" + mx + "px," + my + "px) scale(" + ms + ") rotate(0deg)";
    if (g.up) an(g.shade, [{ opacity: 1 }, { opacity: 0 }], 0, .22);
    an(g.hero, [{ transform: from }, { transform: mid }], 0, 1.15, "cubic-bezier(.3,.3,.3,1)");
    // the boards part
    g.doors.forEach(function (door, n) {
      var way = n ? 1 : -1, to = g.narrow ? tr(0, way * (g.bh + 2)) : tr(way * (g.bw + 2), 0);
      an(door, [tr(0, 0), tr(g.narrow ? 0 : -way * 5, g.narrow ? -way * 4 : 0), to], 1.0, .7, "cubic-bezier(.55,0,.35,1)");
      add(door, [to, tr(0, 0)], 4.62, .46, "cubic-bezier(.6,0,.6,1)");
      an(door.lastChild, [{ opacity: 0 }, { opacity: 1 }], 1.0, .1);
      add(door.lastChild, [{ opacity: 1 }, { opacity: 0 }], 5.0, .12);
    });
    g.bays.forEach(function (bay, n) { an(bay, [{ transform: "scale(.94)" }, { transform: "scale(1)" }], 1.05, .75, "ease-out"); add(bay, [{ opacity: 1 }, { opacity: 0 }], 5.08, .1); });
    // the press
    var P = g.press, t0 = 1.35, t1 = 4.3, run1 = t1 - t0;
    an(P.web, [tr(0, 0), tr(0, 172)], t0, .5, "linear", { iterations: run1 / .5 });
    P.gears.forEach(function (q) { an(q[0], [{ transform: "rotate(0deg)" }, { transform: "rotate(" + 360 * q[1] * 2 + "deg)" }], t0, run1 + .5, "cubic-bezier(.2,.15,.7,.9)"); });
    an(P.wheel, [{ transform: "rotate(0deg)" }, { transform: "rotate(1440deg)" }], t0 - .15, run1 + .7, "cubic-bezier(.3,.2,.6,.95)");
    var beat = .34;
    P.sheets.forEach(function (sh, n) {
      var at = 1.55 + n * beat, rest = "translate(" + ((n * 7) % 5 - 2) + "px," + (32 - n * 4) + "px) scale(1.02,.36) rotate(" + ((n * 5) % 3 - 1) + "deg)";
      cue.claps.push(-at);
      an(sh, [{ transform: "translate(0,-70px) scale(.9,.2)", opacity: 0 }, { transform: "translate(0,-44px) scale(.95,1)", opacity: 1, offset: .3 }, { transform: "translate(0,-6px) scale(1,.8)", opacity: 1, offset: .65 }, { transform: rest, opacity: 1 }], at, beat * 1.15, "ease-in");
      add(P.fly, [{ transform: "rotate(-4deg)" }, { transform: "rotate(52deg)", offset: .55 }, { transform: "rotate(-4deg)" }], at + beat * .3, beat * .7, "ease-in-out");
    });
    an(P.fly, [{ transform: "rotate(-4deg)" }, { transform: "rotate(-4deg)" }], 0, .1);
    an(P.fold, [{ transform: "scale(1,1)" }, { transform: "scale(.82,1)", offset: .5 }, { transform: "scale(.86,.92)" }], 3.95, .2, "ease-in-out");
    an(P.string, [{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(1)" }], 4.1, .14, "ease-out");
    an(P.pile, [tr(0, 0), tr(8, 0), tr(-440, 0)], 4.22, .55, "cubic-bezier(.5,0,.7,1)");
    // the terminal types the same words
    var T = g.term, n = T.text.length, start = 1.55, per = Math.min(.075, 1.95 / Math.max(1, n)), at = start;
    T.lines.forEach(function (L, li) {
      var m = L.line.length, dur = m * per, E = "steps(" + Math.max(1, m) + ",end)";
      an(L.clip, [tr(-L.W, 0), tr(0, 0)], at, dur, E); an(L.inner, [tr(L.W, 0), tr(0, 0)], at, dur, E);
      an(L.cur, [tr(0, 0), tr(L.w, 0)], at, dur, E);
      an(L.cur, [{ opacity: 1 }, { opacity: 1 }], at, dur + (li === T.lines.length - 1 ? 1.4 : 0), "linear", { fill: "none" });
      for (var c = 0; c < m; c++) {
        var ch = L.line[c].toUpperCase(), when = at + c * per, key = T.keys[ch] || T.keys[ch === "’" ? "'" : ch === "?" ? "/" : " "];
        add(key, [{ transform: "translateY(0)", filter: "none" }, { transform: "translateY(3.5px)", offset: .35 }, { transform: "translateY(0)" }], when, .11);
        cue.keys.push([when, ch === " "]);
      }
      at += dur + per;
    });
    var sent = at + .08;
    an(T.bar, [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], Math.min(sent, 3.6), 1.0, "steps(22,end)");
    T.lamps.forEach(function (l, i) {
      var f = [{ opacity: 0 }]; for (var q = 1; q < 12; q++) f.push({ opacity: i < 2 ? 1 : r() < .55 ? 1 : .08 }); f.push({ opacity: i < 2 ? 1 : 0 });
      an(l, f, i < 2 ? 1.3 + i * .1 : 3.45, i < 2 ? .3 : 1.15, "steps(1,end)");
    });
    T.panel.forEach(function (l, i) { an(l, [{ opacity: 0 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .3 }], 3.7 + i * .05, .9, "steps(1,end)"); });
    var long = T.way.length > 3, dist = [0];
    T.way.forEach(function (p, i) { if (i) dist.push(dist[i - 1] + Math.hypot(p[0] - T.way[i - 1][0], p[1] - T.way[i - 1][1])); });
    var dur = long ? .85 : .36, per2 = Math.min(long ? .11 : .14, .75 / T.chips.length);
    T.chips.forEach(function (c, i) {
      an(c, T.way.map(function (p, j) { return { transform: "translate(" + p[0] + "px," + p[1] + "px)", offset: dist[j] / dist[dist.length - 1] }; }), 3.6 + i * per2, dur);
      an(c, [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }], 3.6 + i * per2, dur);
    });
    // the sides draw back and the bill comes forward to the whole span
    var full = "translate(0px,0px) scale(1)";
    var bx = g.mid.x - W / 2, by = g.mid.y - H / 2, hw = h.w * ms, hh = h.h * ms, fs = Math.min(hw / W, hh / H);
    var small = "translate(" + bx + "px," + by + "px) scale(" + hw / W + "," + hh / H + ")";
    var E2 = "cubic-bezier(.6,0,.25,1)", at2 = 4.95, dur2 = .85;
    an(g.back, [{ transform: small }, { transform: full }], at2, dur2, E2);
    an(g.back, [{ opacity: 0 }, { opacity: 1 }], at2, .08);
    an(g.final, [{ transform: "translate(" + bx + "px," + by + "px) scale(" + fs + ")" }, { transform: full }], at2, dur2, E2);
    an(g.final, [{ opacity: 0 }, { opacity: 0, offset: .2 }, { opacity: 1, offset: .6 }, { opacity: 1 }], at2, dur2);
    add(g.hero, [{ transform: mid }, { transform: "translate(" + (W / 2 - h.x - h.w / 2) + "px," + (H / 2 - h.y - h.h / 2) + "px) scale(" + Math.min(W / h.w, H / h.h) + ")" }], at2, dur2, E2);
    add(g.hero, [{ opacity: 1 }, { opacity: 1, offset: .12 }, { opacity: 0, offset: .45 }, { opacity: 0 }], at2, dur2);
    cue.grow = at2; cue.sent = sent;
    return cue;
  }

  function reset() {
    undip(); var q = run; if (!q) return; run = null;
    clearTimeout(q.timer); clearTimeout(q.after); if (!q.opened) snd.stop();
    q.g.stage.remove(); lower();
    document.removeEventListener("keydown", keys, true);
  }
  function open() {
    var q = run; if (!q || q.opened) return;
    if (!root.isConnected || !root.offsetWidth) { reset(); return; }
    q.opened = true; clearTimeout(q.timer); snd.stop();
    passing = true; try { go(q.a); } finally { passing = false; }
    q.after = setTimeout(reset, /#/.test(q.a.getAttribute("href") || q.a.getAttribute("data-href") || "") ? 120 : 650);   // the page's own article: clear the way at once
  }
  function keys(e) {
    if (!run) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); if (!run.opened) reset(); }
    else if (e.key === "Enter" && !e.repeat) { e.preventDefault(); e.stopPropagation(); open(); }
  }
  var cold = 0, dipped = null;
  function start(bill, a) {
    if (run) { open(); return; }
    if (cold) { var link = a; undip(); passing = true; try { go(link); } finally { passing = false; } return; }
    // the sheet gives under the press in the very next frame; the rest follows as soon as that frame is on the screen
    clearTimeout(waiting); var held = d.bills[bills.indexOf(bill)], was = bill.classList.contains("up") ? "scale(" + held.lift + ")" : "rotate(" + held.rot + "deg)";
    dipped = bill.animate([{ transform: was + " scale(.965)" }, { transform: was + " scale(.965)" }], { duration: 1, fill: "forwards" });   // no style sheet is asked, so it costs nothing
    cold = requestAnimationFrame(function () { cold = setTimeout(function () { cold = 0; go2(bill, a); }, 0); });
  }
  function undip() { cancelAnimationFrame(cold); clearTimeout(cold); cold = 0; if (dipped) dipped.cancel(); dipped = null; }
  function go2(bill, a) {
    clearTimeout(waiting); var still = calm(), g = whole(bill);
    g.up = bill.classList.contains("up"); if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
    run = { g: g, a: a, anims: [], opened: false, timer: 0, at: performance.now() };
    document.addEventListener("keydown", keys, true);
    g.stage.style.opacity = "";
    if (still) {
      g.stage.classList.add("fp-still"); run.timer = setTimeout(open, 900); return;
    }
    var cue = move(g);
    run.cue = cue;
    var mine = run;
    requestAnimationFrame(function () { if (run === mine) snd.play(cue, (performance.now() - mine.at) / 1000); });
    run.timer = setTimeout(open, OPEN * 1000);
  }
  // a mouse sets it going as it goes down; a finger or a key as it is let go
  root.addEventListener("pointerdown", function (e) {
    swallow = false;
    if (e.target.closest(".fp-tools")) return;
    if (run) { e.preventDefault(); e.stopPropagation(); if (e.button === 0) { swallow = true; open(); } return; }
    if (e.pointerType !== "mouse" || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var b = e.target.closest(".bill"); if (!b || b.classList.contains("old") || e.target.closest("a.external-link")) return;
    var a = b.querySelector("a.internal-link"); if (!a) return;
    e.preventDefault(); e.stopPropagation(); swallow = true; start(b, a);
  }, true);
  root.addEventListener("click", function (e) { if (swallow && !passing) { swallow = false; e.preventDefault(); e.stopPropagation(); } }, true);
  root.addEventListener("focusin", function (e) { var b = e.target.closest(".bill"); if (b) soon(b); });
  setTimeout(function () {   // the first drawing of all is the slow one: it is made while nothing is happening yet
    var s = root.isConnected && seen(), first = s && bills.filter(function (b) { return !b.classList.contains("old") && b.offsetTop < s.top + s.h && b.offsetTop + b.offsetHeight > s.top; })[0];
    if (first && !ready && !making && root.getBoundingClientRect().top < innerHeight) prepare(first);
  }, 500);
  addEventListener("pagehide", reset); addEventListener("pageshow", reset);
  return { start: start, soon: soon, running: function () { return !!run; }, passing: function () { return passing; }, reset: reset };
}

/* the sound, made on the spot: paper, iron, keys and a dial-up line. A copy of KPiece.sound.hit with a pan added. */
function pressSound() {
  var c = null, out = null, noise = null;
  function on() { try { return localStorage.getItem("kpc-sound") !== "off"; } catch (e) { return true; } }
  function ready() {
    var A = window.AudioContext || window.webkitAudioContext; if (!A || !on()) return null;
    if (!c) c = new A();
    if (c.state === "suspended") c.resume();
    return c;
  }
  function score(ctx, dest, cue, late) {   // everything is set down on the audio clock at once
    if (!noise || noise.sampleRate !== ctx.sampleRate) { noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noise.getChannelData(0), s = 5; for (var i = 0; i < d.length; i++) d[i] = (s = s * 16807 % 2147483647) / 1073741823.5 - 1; }
    var t0 = ctx.currentTime + .01 - (late || 0), seed = 3; function r() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
    function chain(node, t, o) {
      var g = ctx.createGain(), a = o.attack || .002, len = o.decay || .05;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(o.gain, t + a);
      if (o.hold) g.gain.setValueAtTime(o.gain, t + a + o.hold);
      g.gain.exponentialRampToValueAtTime(.0001, t + a + (o.hold || 0) + len);
      node.connect(g);
      if (o.pan && ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); } else g.connect(dest);
      return t + a + (o.hold || 0) + len + .03;
    }
    function hit(o) {
      var t = Math.max(ctx.currentTime, t0 + o.at), s, end;
      if (t0 + o.at < ctx.currentTime - .12) return;
      if (o.noise) {
        s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
        var f = ctx.createBiquadFilter(); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.decay || .05) + (o.hold || 0)); f.Q.value = o.q || 1;
        s.connect(f); end = chain(f, t, o); s.start(t, r() * .8);
      } else {
        s = ctx.createOscillator(); s.type = o.type || "sine"; s.frequency.setValueAtTime(o.f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.decay || .05));
        end = chain(s, t, o); s.start(t);
      }
      s.stop(end);
    }
    var L = -.65, R = .65;
    // paper rolling up, then the rolls landing
    for (var i = 0; i < 16; i++) hit({ at: i * .045 + r() * .02, noise: 1, f: 1600 + r() * 3000, to: 900 + r() * 1200, q: .9, gain: .07 + r() * .05, decay: .06 + r() * .08, attack: .012 });
    hit({ at: 0, noise: 1, f: 900, to: 2600, q: .6, gain: .11, decay: .4, attack: .2 });
    cue.claps.filter(function (x) { return x > 0; }).forEach(function (at, i) { if (i % 2) return; hit({ at: at, noise: 1, type: "lowpass", f: 420, gain: .16, decay: .07 }); hit({ at: at, f: 130, to: 80, gain: .08, decay: .08 }); });
    // the boards sliding
    hit({ at: 1.0, noise: 1, type: "lowpass", f: 260, to: 480, gain: .2, decay: .3, attack: .1, hold: .25 }); hit({ at: 1.66, f: 85, to: 52, gain: .22, decay: .16 });
    // the press: thump, hiss of paper, clack of the fly
    cue.claps.filter(function (x) { return x < 0; }).forEach(function (x) {
      var at = -x;
      hit({ at: at, f: 96, to: 46, gain: .3, decay: .13, pan: L }); hit({ at: at, noise: 1, type: "lowpass", f: 300, gain: .22, decay: .07, pan: L });
      hit({ at: at + .09, noise: 1, type: "highpass", f: 4200, to: 6800, gain: .06, decay: .12, attack: .04, pan: L });
      hit({ at: at + .3, noise: 1, f: 1750, q: 5, gain: .2, decay: .03, pan: L }); hit({ at: at + .3, f: 910, gain: .045, decay: .09, type: "triangle", pan: L });
    });
    hit({ at: 4.22, noise: 1, type: "lowpass", f: 700, to: 200, gain: .14, decay: .4, attack: .05, pan: L });
    // keys, in time with the letters
    cue.keys.forEach(function (k) {
      hit({ at: k[0] + .03, noise: 1, f: k[1] ? 1500 : 2600 + r() * 900, q: 2.4, gain: k[1] ? .13 : .11, decay: .018, pan: R });
      hit({ at: k[0] + .035, f: k[1] ? 190 : 250 + r() * 60, gain: .05, decay: .03, type: "triangle", pan: R });
    });
    // the line: dial tone, dialling, the answering tone, the warble, the rush
    var at = 3.42;
    function tone(f, a, dur, gain, type) { hit({ at: a, f: f, gain: gain, attack: .008, hold: Math.max(0, dur - .02), decay: .012, pan: R, type: type }); }
    tone(350, at, .24, .045); tone(440, at, .24, .045); at += .27;
    [[770, 1336], [697, 1209], [852, 1477], [941, 1336], [697, 1477]].forEach(function (p) { tone(p[0], at, .055, .05); tone(p[1], at, .055, .05); at += .085; });
    at += .03; tone(2100, at, .28, .04); at += .3;
    for (var w = 0; w < 8; w++) { tone(w % 2 ? 1270 : 1070, at, .04, .038); tone(w % 2 ? 2225 : 2025, at, .04, .03); at += .04; }
    hit({ at: at, noise: 1, f: 1700, q: .55, gain: .11, attack: .02, hold: .55, decay: .04, pan: R });
    hit({ at: at, noise: 1, f: 2800, q: 3, gain: .07, attack: .02, hold: .55, decay: .04, pan: R });
    tone(1800, at, .57, .012);
    // the bill comes forward
    hit({ at: cue.grow, noise: 1, f: 500, to: 2400, q: .7, gain: .16, attack: .4, decay: .35 });
    hit({ at: cue.grow + .84, f: 92, to: 50, gain: .3, decay: .2 }); hit({ at: cue.grow + .84, noise: 1, type: "lowpass", f: 500, gain: .2, decay: .1 });
  }
  return {
    score: score,
    warm: function () { ready(); },   // opening the line takes a moment: done while the pointer is on its way
    play: function (cue, late) { if (!ready()) return; this.stop(); out = c.createGain(); out.gain.value = .5; out.connect(c.destination); score(c, out, cue, late); },
    stop: function () { if (out) { out.disconnect(); out = null; } }
  };
}
KPiece.kinds["field-power"].sound = pressSound;

/* field-reality: the descent. One fall through the scales of what exists, in photographs that melt
   into one another. The main subjects of the field stand at the depth where they belong.
   d.scenes: [{id, photo, at, h, num, of, subjects:[{name, words, x, y}]}], d.credits, d.label.
   d.full shows the whole fall at once, d.at opens it at one depth (both for proof pictures). */
KPiece.kinds["field-reality"] = function (root, d, t) {
  var p = "kpc-field-reality", e = t.esc;
  function link(n) { return '<a class="internal-link" data-href="' + e(n) + '" href="' + e(n) + '">' + e(n) + "</a>"; }
  root.innerHTML = '<div class="' + p + '-frame"><div class="' + p + '-win" tabindex="0" role="region" aria-label="' + e(d.label) + '">' +
    d.scenes.map(function (s, i) {
      return '<section class="' + p + "-scene " + p + "-" + s.id + '" style="--h:' + s.h + "px;--hs:" + (s.hs || s.h) + 'px">' +
        (s.photo ? '<img alt="' + e(s.alt) + '" ' + (i && !d.full ? 'loading="lazy" ' : "") + 'decoding="async" src="' + e(s.photo) + '" style="object-position:' + (s.pos || "50% 50%") + '">' : "") +
        (s.num ? '<p class="' + p + '-size"><b>' + e(s.num) + "</b><span>" + e(s.of) + "</span></p>" : "") +
        s.subjects.map(function (u) {
          return '<div class="' + p + '-say" style="--x:' + u.x + "%;--y:" + u.y + '%"><p class="' + p + '-name">' + link(u.name) + '</p><p class="' + p + '-words">' + e(u.words) + "</p></div>";
        }).join("") +
        (s.id === "dark" ? '<p class="' + p + '-credits">' + d.credits.map(function (c) { return '<a href="' + e(c.url) + '">' + e(c.what) + "</a>: " + e(c.by) + ", " + e(c.lic); }).join(". ") + ".</p>" : "") +
        "</section>";
    }).join("") + '</div><nav class="' + p + '-rail" aria-label="Depths">' +
    d.scenes.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" aria-label="' + e(s.jump) + '"><span>' + e(s.jump) + "</span></button>";
    }).join("") + '</nav><button type="button" class="' + p + '-down"></button></div>';
  if (d.full) root.classList.add(p + "-whole");
  var win = root.querySelector("." + p + "-win"), secs = win.querySelectorAll("section"), btns = root.querySelectorAll("nav button"), down = root.querySelector("." + p + "-down"), here = 0;
  function top(i) { return i ? secs[i].offsetTop + 40 : 0; }
  function mark() {
    var y = win.scrollTop + win.clientHeight * .5, n = 0;
    secs.forEach(function (s, i) { if (s.offsetTop + 80 <= y) n = i; });
    here = n;
    var next = d.scenes[n + 1];
    down.hidden = !next;
    if (next) down.innerHTML = '<span>' + (n ? "Farther down" : "Go down") + "</span> " + e(next.jump) + ' <b aria-hidden="true">↓</b>';
    btns.forEach(function (b, i) { b.classList.toggle("on", i === n); if (i === n) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
  }
  // sound: struck and rubbed things, made on the spot; only 4 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 4) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1.6 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  var live = false, was = 0, gust = 0;
  // the air of the fall: louder and brighter the faster it goes, darker the deeper it is. Not for the wheel.
  function fall() {
    var y = win.scrollTop, gone = y - was, now = performance.now();
    if (!live) { was = y; return; }
    if (Math.abs(gone) < 30 || now - gust < 90) return;
    var fast = Math.min(1, Math.abs(gone) / Math.max(16, now - gust) / 3), deep = y / Math.max(1, win.scrollHeight), f = (900 - 550 * deep) * (.7 + .8 * fast);
    was = y; gust = now;
    rub(0, f, .6, .07 + .16 * fast, .26, "bandpass", gone > 0 ? f * .7 : f * 1.35, .08); rub(0, 220, .5, .05 + .1 * fast, .24, "lowpass", 0, .09);
  }
  function wakeUp() { live = true; was = win.scrollTop; if (snd) snd.warm(); }
  root.addEventListener("pointerdown", wakeUp); root.addEventListener("keydown", wakeUp);
  win.addEventListener("wheel", function () { live = false; }, { passive: true });
  win.addEventListener("scroll", fall, { passive: true });
  var waiting = false;
  win.addEventListener("scroll", function () { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; mark(); }); } }, { passive: true });
  btns.forEach(function (b) { b.addEventListener("click", function () { win.scrollTo({ top: top(+b.dataset.i), behavior: t.calm ? "auto" : "smooth" }); }); });
  down.addEventListener("click", function () { win.scrollTo({ top: top(here + 1), behavior: t.calm ? "auto" : "smooth" }); });
  if (d.at) win.scrollTop = top(d.at);
  mark();
  if (snd) snd.toggle(root);
};

/* field-religion: the organ loft. A mosaic wall that re-lays itself, an organ whose drawknobs are the subjects, the choir book
   on its desk, and one ebony stop that turns the whole loft to stained glass and breaks it. */
KPiece.kinds['field-religion'] = function (root, d, t) {
  var P = 'kpc-field-religion', e = t.esc, calm = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var S = d.subjects, N = 2 + S.length * 2;
  var loft = religionLoft(root, d, t, P);
  var ROM = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx', 'xxi', 'xxii', 'xxiii', 'xxiv'];
  function link(page, text, cls) { return '<a class="internal-link' + (cls ? ' ' + P + '-' + cls : '') + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  function byKey(k) { for (var i = 0; i < S.length; i++) if (S[i].k === k) return i; return 0; }
  function marked(s) {
    return e(s).replace(/\{(\w)\|([^}]+)\}/g, function (x, k, w) {
      var i = w.indexOf(' '), a = i < 0 ? w : w.slice(0, i), z = i < 0 ? '' : w.slice(i);
      return '<span class="' + P + '-lem" role="button" tabindex="0" data-go="' + byKey(k) + '" title="' + e(S[byKey(k)].page) + '"><span class="' + P + '-nb">' + a + '<sup>' + k + '</sup></span>' + z + '</span>';
    });
  }
  function art(a) {
    var c = a.crop, full = !c;
    c = c || [0, 0, 1, 1];
    return '<figure class="' + P + '-art' + (a.cls ? ' ' + P + '-' + a.cls : '') + '" style="--w:' + Math.round(a.w * .82) + 'px;--a:' + a.ratio + '">' +
      '<img draggable="false" src="' + e(a.src) + '" alt="' + e(a.alt) + '" style="width:' + (100 / c[2]) + '%;height:' + (100 / c[3]) + '%;left:' + (-c[0] / c[2] * 100) + '%;top:' + (-c[1] / c[3] * 100) + '%"></figure>';
  }
  function credit(a) { return '<p class="' + P + '-credit">' + e(a.credit) + ' <a class="external-link" href="' + e(a.page) + '" target="_blank" rel="noopener">Source</a></p>'; }
  function para(s, hand) { return '<p class="' + P + '-t' + (hand ? ' ' + P + '-pressed' : '') + '">' + (hand ? '<span class="' + P + '-hand" aria-hidden="true">\u261E</span>' : '') + e(s) + '</p>'; }
  function head(left, right, n) {
    return '<div class="' + P + '-run"><span>' + left + '</span><span>' + right + '</span><span class="' + P + '-fol">' + ROM[n + 1] + '</span></div>';
  }
  function catchword(i) {
    return i < S.length ? '<button type="button" class="' + P + '-catch" data-go="' + i + '">' + e(S[i].page) + '</button>' : '';
  }
  // the pages as they are written
  function raw(n) {
    var o = d.opening, out, s, i;
    if (n === 0) {
      return head(link(d.up), '', n) + '<div class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</div>' +
        '<div class="' + P + '-body ' + P + '-first">' + art(o.art) +
        '<p class="' + P + '-open"><span class="' + P + '-sr">R</span><span class="' + P + '-inc">' + e(o.incipit) + '</span> ' + marked(o.open) + '</p>' +
        '<p class="' + P + '-lead">' + e(o.lead) + '</p><p class="' + P + '-thesis">' + marked(o.thesis) + '</p></div>' + credit(o.art);
    }
    if (n === 1) {
      return head('', e(d.title), n) + '<div class="' + P + '-body ' + P + '-two ' + P + '-keyed"><div class="' + P + '-main">' +
        o.after.map(function (a) { return '<p class="' + P + '-t">' + marked(a) + '</p>'; }).join('') +
        '</div>' +
        '<ol class="' + P + '-key">' + S.slice().sort(function (a, b) { return a.k < b.k ? -1 : 1; }).map(function (x) {
          return '<li><button type="button" data-go="' + byKey(x.k) + '" aria-label="Turn to ' + e(x.page) + '">' + x.k + '</button>' + link(x.page) + '</li>';
        }).join('') + '</ol></div>';
    }
    i = (n - 2) >> 1; s = S[i];
    if (n % 2 === 0) {
      return head(link(d.up), e(d.title), n) + '<h2 class="' + P + '-name">' + link(s.page) + '</h2>' +
        '<div class="' + P + '-body">' + art(s.art) + '<p class="' + P + '-t ' + P + '-versal">' + e(s.first) + '</p></div>' +
        credit(s.art);
    }
    out = head(e(d.title), e(s.page), n) + '<div class="' + P + '-body ' + P + '-two"><div class="' + P + '-main">' +
      s.more.map(function (m, j) { return para(m, j === s.hand); }).join('') +
      '</div><aside class="' + P + '-gloss"><p><span class="' + P + '-rub">' + e(s.rub) + '.</span> ' + e(s.gloss) + '</p></aside></div>' +
      catchword(i + 1);
    return out;
  }

  root.className = 'kpc ' + P;
  root.setAttribute('lang', 'en');
  root.innerHTML = '<div class="' + P + '-loft">' + loft.top +
    '<div class="' + P + '-desk" tabindex="0" role="group" aria-label="' + e(d.title) + ': the book on the music desk. Arrow keys turn the leaves."><div class="' + P + '-book">' +
      '<div class="' + P + '-boards"><i></i><i></i><i></i><i></i></div>' +
      '<div class="' + P + '-leaves ' + P + '-ll"></div><div class="' + P + '-leaves ' + P + '-lr"></div>' +
      '<div class="' + P + '-open-pages">' +
        '<section class="' + P + '-pg ' + P + '-v"></section><section class="' + P + '-pg ' + P + '-r"></section>' +
        '<div class="' + P + '-gutter" aria-hidden="true"></div>' +
        '<div class="' + P + '-shadow" aria-hidden="true"></div>' +
        '<div class="' + P + '-leaf" aria-hidden="true" inert></div>' +
        '<button type="button" class="' + P + '-corner ' + P + '-back" aria-label="Turn back a leaf"></button>' +
        '<button type="button" class="' + P + '-corner ' + P + '-fwd" aria-label="Turn the leaf"></button>' +
      '</div></div></div>' + loft.bottom + '</div>';
  function $(c) { return root.querySelector('.' + P + '-' + c); }
  var desk = $('desk'), book = $('book'), pages = $('open-pages'), verso = $('v'), recto = $('r'), leaf = $('leaf'), shadow = $('shadow'), ll = $('ll'), lr = $('lr');
  var turned = loft.follow;

  // ---- sound: only after a press ----
  function hit(o) { if (KPiece.sound) KPiece.sound.hit(o); }
  var snd = {
    lift: function () { hit({ noise: 1, f: 700, to: 3200, q: .7, gain: .11, attack: .07, decay: .26 }); hit({ noise: 1, f: 5200, q: 1.5, gain: .04, decay: .05, at: .04 }); },
    drag: function (v) { hit({ noise: 1, f: 1500 + Math.random() * 1800, q: 1.1, gain: Math.min(.09, .02 + v * .5), attack: .02, decay: .09 }); },
    fall: function (at) { hit({ noise: 1, type: 'lowpass', f: 900, q: .5, gain: .26, decay: .13, at: at }); hit({ f: 105, to: 52, gain: .14, decay: .16, at: at }); hit({ noise: 1, f: 3400, q: 1, gain: .05, decay: .04, at: at + .015 }); },
    clasp: function () { hit({ type: 'triangle', f: 2350, gain: .07, decay: .05 }); hit({ noise: 1, f: 4200, q: 3, gain: .13, decay: .025 }); hit({ type: 'triangle', f: 1580, gain: .08, decay: .09, at: .09 }); hit({ noise: 1, type: 'lowpass', f: 700, gain: .16, decay: .06, at: .09 }); }
  };

  // ---- pages ----
  var cache = {}, at = 0, single = false, busy = null;
  function subjectAt(p) { return p < 2 ? 0 : ((p - 2) >> 1) + 1; }
  function fill(el) {
    // line fillers: the last line of a passage is drawn out to the ruled edge
    el.querySelectorAll('p.' + P + '-t').forEach(function (p) {
      var w = document.createRange(), tail = p.lastChild;
      if (!tail) return;
      w.selectNodeContents(tail);
      var r = w.getClientRects(), b = p.getBoundingClientRect();
      if (!r.length || !b.width) return;
      var z = r[r.length - 1], k = b.width / p.offsetWidth || 1, x = (z.right - b.left) / k + 9, room = p.offsetWidth - x;
      if (room < 34) return;
      var f = document.createElement('i'); f.className = P + '-filler'; f.setAttribute('aria-hidden', 'true');
      f.style.cssText = 'left:' + x + 'px;top:' + ((z.top - b.top) / k + z.height / k / 2 - 4) + 'px;width:' + room + 'px';
      p.appendChild(f);
    });
  }
  // the other side of a leaf shows faintly through the parchment
  function behind(n) { var m = n % 2 ? n + 1 : n - 1; return m >= 0 && m < N ? m : -1; }
  function html(n) {
    if (n < 0 || n >= N) return '';
    if (cache[n] == null) {
      var m = document.createElement('section');
      m.className = P + '-pg ' + P + (n % 2 ? '-r' : '-v') + ' ' + P + '-meas';
      m.innerHTML = '<div class="' + P + '-in">' + raw(n) + '</div>';
      pages.appendChild(m);
      var laid = m.offsetWidth > 0;
      if (laid) fit(m.firstChild);
      fill(m);
      var h = m.innerHTML; pages.removeChild(m);
      if (!laid) return h;
      cache[n] = h;
    }
    return cache[n];
  }
  // a leaf that would run over its foot is set a little closer, step by step, until every line stands clear
  function over(box) {
    var foot = box.querySelector('.' + P + '-credit, .' + P + '-catch'), lim = box.getBoundingClientRect().bottom - 1;
    if (foot) lim = Math.min(lim, foot.getBoundingClientRect().top - 3);
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), n, range = document.createRange();
    while ((n = w.nextNode())) { if (!n.data.trim() || (foot && foot.contains(n))) continue; range.selectNodeContents(n); if (range.getBoundingClientRect().bottom > lim) return true; }
    return false;
  }
  function fit(box) { for (var k = 1; k <= 5 && over(box); k++) box.classList.add(P + '-f' + k); }
  function ghost(n) {
    var h = n < 0 ? '' : html(n);
    return h ? '<div class="' + P + '-ghost" aria-hidden="true" inert>' + h.replace(/<a /g, '<span ').replace(/<\/a>/g, '</span>') + '</div>' : '';
  }
  function put(el, n, parity) {
    el.className = P + '-pg ' + P + '-' + parity + (n < 0 ? ' ' + P + '-blank' : '');
    el.innerHTML = n < 0 ? '' : ghost(behind(n)) + html(n);
  }
  function show() {
    if (single) { at = Math.max(0, Math.min(N - 1, at)); verso.innerHTML = ''; put(recto, at, at % 2 ? 'r' : 'v'); }
    else { at = Math.max(0, Math.min(N - 2, at - at % 2)); put(verso, at, 'v'); put(recto, at + 1, 'r'); }
    marks();
  }
  function marks() {
    var frac = at / (N - 2);
    ll.style.setProperty('--n', 5 + Math.round(frac * 13)); lr.style.setProperty('--n', 5 + Math.round((1 - frac) * 13));
    $('back').disabled = at <= 0; $('fwd').disabled = at >= (single ? N - 1 : N - 2);
    if (turned) turned(subjectAt(at));
  }

  // ---- the turning leaf: ten narrow strips hinged one to the next, so the parchment bends ----
  var K = 10;
  function face(n, i, back, w, parity, other) {
    var f = document.createElement('div'); f.className = P + '-face' + (back ? ' ' + P + '-under' : '');
    var s = document.createElement('section'); s.className = P + '-pg ' + P + '-' + parity + (n < 0 ? ' ' + P + '-blank' : '');
    s.style.cssText = 'width:' + w + 'px;left:' + (-(back ? K - 1 - i : i) * w / K) + 'px';
    s.innerHTML = ghost(other) + html(n);
    f.appendChild(s);
    var sh = document.createElement('b'); f.appendChild(sh);
    return f;
  }
  function build(front, back, fp, bp) {
    var w = recto.offsetWidth, parent = leaf, segs = [];
    leaf.innerHTML = '';
    leaf.style.width = w + 'px';
    for (var i = 0; i < K; i++) {
      var g = document.createElement('div'); g.className = P + '-seg';
      g.style.cssText = 'width:' + (w / K) + 'px;left:' + (i ? w / K : 0) + 'px';
      g.appendChild(face(front, i, false, w, fp, back));
      g.appendChild(face(back, i, true, w, bp, front));
      parent.appendChild(g); parent = g; segs.push(g);
    }
    leaf.classList.add(P + '-up');
    return { segs: segs, w: w };
  }
  function pose(T, p) {
    // p: 0 the leaf lies to the right, 1 it lies to the left. The fore edge lags behind the spine.
    var bend = Math.sin(Math.PI * p), a0 = -180 * p, curl = 62 * bend * (T.dir > 0 ? 1 : -1), prev = 0;
    for (var i = 0; i < K; i++) {
      var a = Math.max(-180, Math.min(0, a0 + curl * (i / (K - 1) - .42)));
      var g = T.segs[i];
      g.style.transform = 'rotateY(' + (a - prev) + 'deg)' + (i ? '' : ' translateZ(' + (bend * 2 + 1) + 'px)');
      var tilt = Math.sin(-a * Math.PI / 180);
      g.style.setProperty('--sh', (tilt * .34).toFixed(3));
      g.style.setProperty('--hi', (bend * Math.max(0, Math.cos(-a * Math.PI / 180 * 2)) * .10).toFixed(3));
      prev = a;
    }
    var x = Math.cos(Math.PI * p), w = T.w, spine = single ? 0 : w;
    shadow.style.opacity = (bend * .85).toFixed(3);
    shadow.style.width = (Math.abs(x) * w * .92 + 40 * bend) + 'px';
    shadow.style.left = (x >= 0 ? spine : spine - (Math.abs(x) * w * .92 + 40 * bend)) + 'px';
    shadow.className = P + '-shadow ' + P + (x >= 0 ? '-sr-r' : '-sr-l');
    T.p = p;
  }
  // to: the first page of the place gone to
  function begin(to) {
    var dir = to > at ? 1 : -1, T;
    if (single) {
      if (dir > 0) { put(recto, to, to % 2 ? 'r' : 'v'); T = build(at, -1, at % 2 ? 'r' : 'v', 'v'); }
      else T = build(to, -1, to % 2 ? 'r' : 'v', 'v');
    } else if (dir > 0) { put(recto, to + 1, 'r'); T = build(at + 1, to, 'r', 'v'); }
    else { put(verso, to, 'v'); T = build(to + 1, at, 'r', 'v'); }
    T.dir = dir; T.from = at; T.to = to;
    pose(T, dir > 0 ? 0 : 1);
    return T;
  }
  function end(T, done) {
    at = done ? T.to : T.from;
    leaf.classList.remove(P + '-up'); leaf.innerHTML = ''; shadow.style.opacity = 0;
    busy = null; show();
    if (focusNext) { var f = focusNext; focusNext = null; f(); }
  }
  var focusNext = null;
  function run(T, goal, ms) {
    var p0 = T.p, t0 = null, done = goal === (T.dir > 0 ? 1 : 0);
    T.running = true;
    (function step(now) {
      if (busy !== T) return;
      if (t0 === null) t0 = now;
      var u = Math.min(1, (now - t0) / ms), k = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      pose(T, p0 + (goal - p0) * k);
      if (u < 1) requestAnimationFrame(step); else end(T, done);
    })(performance.now());
  }
  function norm(n) { n = Math.max(0, Math.min(N - 1, n)); return single ? n : Math.min(N - 2, n - n % 2); }
  function go(n) {
    n = norm(n);
    if (busy) { var b = busy; busy = null; end(b, true); }
    if (n === at) return;
    if (calm) { at = n; show(); if (focusNext) { var f = focusNext; focusNext = null; f(); } snd.fall(0); return; }
    var many = Math.abs(n - at) > 3, T = busy = begin(n);
    snd.lift(); if (many) { snd.drag(.1); hit({ noise: 1, f: 2600, q: .9, gain: .08, decay: .1, at: .22 }); }
    snd.fall(.82);
    run(T, T.dir > 0 ? 1 : 0, 900);
  }
  function step(by) { go(at + by * (single ? 1 : 2)); }

  // ---- hands on the book ----
  var drag = null;
  function corner(dir) {
    var b = $(dir > 0 ? 'fwd' : 'back');
    b.addEventListener('pointerdown', function (ev) {
      if (ev.button || b.disabled || calm || busy) return;
      drag = { dir: dir, x: ev.clientX, y: ev.clientY, T: null, last: ev.clientX, when: 0, moved: false };
      b.setPointerCapture(ev.pointerId);
    });
    b.addEventListener('pointermove', function (ev) { if (drag && drag.dir === dir) pull(ev); });
    b.addEventListener('pointerup', function () { release(); });
    b.addEventListener('pointercancel', function () { release(); });
    b.addEventListener('click', function () { if (b.skip) { b.skip = false; return; } step(dir); });
    return b;
  }
  function pull(ev) {
    var w = recto.offsetWidth, dx = (drag.x - ev.clientX) * drag.dir;
    if (!drag.T) {
      if (Math.abs(dx) < 6) return;
      drag.T = busy = begin(norm(at + drag.dir * (single ? 1 : 2)));
      drag.moved = true; snd.lift();
    }
    var pr = Math.max(0, Math.min(1, dx / (w * (single ? 1.05 : 1.7)))), now = performance.now();
    pose(drag.T, drag.dir > 0 ? pr : 1 - pr);
    drag.pr = pr;
    if (now - drag.when > 110 && Math.abs(ev.clientX - drag.last) > 3) { snd.drag(Math.abs(ev.clientX - drag.last) / w); drag.when = now; drag.last = ev.clientX; }
  }
  function release() {
    var g = drag; drag = null;
    if (!g || !g.moved) return;
    var b = $(g.dir > 0 ? 'fwd' : 'back'); b.skip = true; setTimeout(function () { b.skip = false; }, 60);
    var done = g.pr > .28, goal = done === (g.dir > 0) ? 1 : 0, ms = 260 + 420 * (done ? 1 - g.pr : g.pr);
    if (done) snd.fall(ms / 1000 - .05); else snd.fall(ms / 1000 - .03);
    run(g.T, goal, ms);
  }
  corner(1); corner(-1);
  // a sideways stroke of the finger turns too
  var sw = null;
  pages.addEventListener('touchstart', function (ev) { var q = ev.touches[0]; sw = ev.target.closest('.' + P + '-corner, .' + P + '-pal') ? null : [q.clientX, q.clientY]; }, { passive: true });
  pages.addEventListener('touchend', function (ev) { if (!sw) return; var q = ev.changedTouches[0], dx = q.clientX - sw[0]; if (Math.abs(dx) > 55 && Math.abs(dx) > 2 * Math.abs(q.clientY - sw[1])) step(dx < 0 ? 1 : -1); sw = null; });

  root.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-go]');
    if (!b || !root.contains(b)) return;
    focusNext = function () { desk.focus({ preventScroll: true }); };
    go(2 + +b.getAttribute('data-go') * 2);
  });
  desk.addEventListener('keydown', function (ev) {
    var k = ev.key;
    if ((k === 'Enter' || k === ' ') && ev.target.classList.contains(P + '-lem')) { ev.preventDefault(); focusNext = function () { desk.focus({ preventScroll: true }); }; go(2 + +ev.target.getAttribute('data-go') * 2); return; }
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (k === 'ArrowRight') { ev.preventDefault(); step(1); }
    else if (k === 'ArrowLeft') { ev.preventDefault(); step(-1); }
    else if (k === 'Home') { ev.preventDefault(); go(0); }
    else if (k === 'End') { ev.preventDefault(); go(N); }
  });

  // ---- one page or two ----
  var wide = 0;
  function measure() {
    var w = root.clientWidth; if (!w) return;
    var one = w <= 900, key = Math.round(w);
    if (key === wide) return;
    wide = key; cache = {};
    if (busy) { var b = busy; busy = null; leaf.classList.remove(P + '-up'); leaf.innerHTML = ''; shadow.style.opacity = 0; at = b.to; }
    single = one; root.classList.toggle(P + '-single', one); show();
  }
  if (window.ResizeObserver) new ResizeObserver(measure).observe(root);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!busy) { cache = {}; show(); } });
  loft.wire({ turn: function (i) { go(2 * i); } });
  show(); measure();
  if (d.show) loft.proof(d.show, function (p) { at = norm(p); show(); });
  if (d.show && d.show.turn != null) { at = d.show.page; show(); busy = begin(norm(at + (single ? 1 : 2))); pose(busy, d.show.turn); }
};

/* ---- the loft: mosaic, organ, stops, and the breaking of the window ---- */
function religionLoft(root, d, t, P) {
  var e = t.esc, calm = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var M = d.mosaic, NAMES = [d.title].concat(d.subjects.map(function (s) { return s.page; }));
  var seed = 11; function rnd() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function hit(o) { if (KPiece.sound) KPiece.sound.hit(o); }
  var api = null, $ = function (c) { return root.querySelector('.' + P + '-' + c); };

  var top = '<div class="' + P + '-gallery"><canvas class="' + P + '-pipes ' + P + '-pl" aria-hidden="true"></canvas>' +
    '<div class="' + P + '-wall"><canvas class="' + P + '-mosaic" role="img"></canvas></div>' +
    '<canvas class="' + P + '-pipes ' + P + '-pr" aria-hidden="true"></canvas></div><div class="' + P + '-caption"></div>';
  var bottom = '<div class="' + P + '-console"><div class="' + P + '-knobs" role="group" aria-label="Stops">' +
    NAMES.map(function (n, i) { return '<button type="button" class="' + P + '-knob" data-i="' + i + '" aria-pressed="false"><span>' + e(n) + '</span></button>'; }).join('') + '</div>' +
    '<div class="' + P + '-manuals"><div class="' + P + '-tune" aria-live="polite"></div><canvas class="' + P + '-keys" aria-hidden="true"></canvas>' +
    '<button type="button" class="' + P + '-ebony"><span>' + e(d.against.page) + '</span></button></div>' +
    '<div class="' + P + '-foot"><a class="internal-link ' + P + '-way" data-href="' + e(d.against.page) + '" href="' + e(d.against.page) + '" tabindex="-1" aria-hidden="true">' + e(d.against.page) + '</a></div></div>';

  // ================= the mosaic =================
  var MW = 740, MH = 500, K = 1.5, laid = {}, cur = -1, shownI = -1, wave = 0, cap;
  var GROUND = [['#b08a3a', '#9a762f', '#c39c48', '#86662a'], ['#1d2f57', '#253a68', '#182744', '#31497a'], ['#2f4a3a', '#3b5b46', '#243a2e', '#4a6c52'], ['#5d2420', '#722c25', '#481a18', '#85382c']];
  function hexRGB(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function drawTile(g, q, sx, lift) {
    var c = q.c, hw = q.w / 2, hh = q.h / 2, v = q.v;
    g.save(); g.translate(q.x, q.y - (lift || 0)); g.rotate(q.a); if (sx != null) g.scale(1, Math.max(.06, sx));
    g.beginPath(); g.moveTo(-hw + v[0], -hh + v[1]); g.lineTo(hw + v[2], -hh + v[3]); g.lineTo(hw + v[4], hh + v[5]); g.lineTo(-hw + v[6], hh + v[7]); g.closePath();
    g.fillStyle = 'rgb(' + (c[0] * q.t | 0) + ',' + (c[1] * q.t | 0) + ',' + (c[2] * q.t | 0) + ')'; g.fill();
    // each cube sits a little askew: one edge catches the light, the other lies in shadow
    g.lineWidth = .9; g.strokeStyle = 'rgba(255,244,214,' + q.hi + ')'; g.beginPath(); g.moveTo(-hw + v[6], hh + v[7]); g.lineTo(-hw + v[0], -hh + v[1]); g.lineTo(hw + v[2], -hh + v[3]); g.stroke();
    g.strokeStyle = 'rgba(20,10,0,.38)'; g.beginPath(); g.moveTo(hw + v[2], -hh + v[3]); g.lineTo(hw + v[4], hh + v[5]); g.lineTo(-hw + v[6], hh + v[7]); g.stroke();
    g.restore();
  }
  function tile(x, y, a, w, h, rgb, worn) {
    var v = []; for (var i = 0; i < 8; i++) v.push((rnd() - .5) * Math.min(w, h) * .24);
    var tt = worn ? .86 + rnd() * .28 : .93 + rnd() * .2, hi = .12 + rnd() * .38;
    if (worn && rnd() < .018) { tt *= .55; hi = .05; }
    return { x: x, y: y, a: a, w: w, h: h, c: rgb, t: tt, hi: hi.toFixed(2), v: v };
  }
  // where the picture stands on the wall: whole, never cut, within a border
  function frameOf(img) {
    var iw = img.naturalWidth, ih = img.naturalHeight, k = Math.min((MW - 56) / iw, (MH - 40) / ih);
    var w = Math.round(iw * k), h = Math.round(ih * k); return { x: Math.round((MW - w) / 2), y: Math.round((MH - h) / 2), w: w, h: h };
  }
  function surround(tiles, F, pal) {
    var col = GROUND[pal].map(hexRGB), jewel = [[132, 28, 24], [28, 62, 112], [190, 154, 72], [38, 98, 74], [222, 210, 182]];
    // the ground is laid in arches that spring from the head of the picture
    var cx = MW / 2, cy = F.y + F.h * .34, step = 8.4;
    for (var r = 10; r < 620; r += step) {
      var n = Math.max(8, Math.floor(2 * Math.PI * r / 8.2));
      for (var i = 0; i < n; i++) {
        var a = (i + (rnd() - .5) * .14) / n * 2 * Math.PI, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        if (x < -4 || y < -4 || x > MW + 4 || y > MH + 4) continue;
        if (x > F.x - 15 && x < F.x + F.w + 15 && y > F.y - 15 && y < F.y + F.h + 15) continue;
        var band = Math.floor(r / step) % 9 === 0 ? 2 : Math.floor(rnd() * 4);
        tiles.push(tile(x, y, a + Math.PI / 2, 7.3, 7.4, col[band], true));
      }
    }
    // two rows of coloured stones about the picture
    [[3.4, 6.4, 0], [10.8, 7.2, 1]].forEach(function (row) {
      var o = row[0], s = row[1];
      function side(x0, y0, dx, dy, len, a) { var n = Math.round(len / (s + 1)); for (var i = 0; i < n; i++) { var u = (i + .5) / n * len, c = row[2] ? jewel[(Math.floor(i / 2) % 2) ? 4 : (Math.floor(i / 4) % 4)] : jewel[2]; tiles.push(tile(x0 + dx * u, y0 + dy * u, a, len / n - .9, s - .6, c, false)); } }
      side(F.x - o - 3, F.y - o, 1, 0, F.w + 2 * o + 6, 0); side(F.x - o - 3, F.y + F.h + o, 1, 0, F.w + 2 * o + 6, 0);
      side(F.x - o, F.y - o + 3.5, 0, 1, F.h + 2 * o - 7, Math.PI / 2); side(F.x + F.w + o, F.y - o + 3.5, 0, 1, F.h + 2 * o - 7, Math.PI / 2);
    });
  }
  function box(a, w, h, r) {
    var out = new Float32Array(w * h), tmp = new Float32Array(w * h), x, y, s, n = 2 * r + 1;
    for (y = 0; y < h; y++) { s = 0; for (x = -r; x <= r; x++) s += a[y * w + Math.max(0, Math.min(w - 1, x))]; for (x = 0; x < w; x++) { tmp[y * w + x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
    for (x = 0; x < w; x++) { s = 0; for (y = -r; y <= r; y++) s += tmp[Math.max(0, Math.min(h - 1, y)) * w + x]; for (y = 0; y < h; y++) { out[y * w + x] = s / n; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
    return out;
  }
  // rows of cubes running along the forms: small where much is happening, larger over plain ground
  function tessellate(img, F, tiles, lines) {
    var w = F.w, h = F.h, c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    var px = g.getImageData(0, 0, w, h).data, n = w * h, lum = new Float32Array(n), i, x, y;
    for (i = 0; i < n; i++) lum[i] = .3 * px[i * 4] + .59 * px[i * 4 + 1] + .11 * px[i * 4 + 2];
    var soft = box(lum, w, h, 1), jxx = new Float32Array(n), jyy = new Float32Array(n), jxy = new Float32Array(n), mag = new Float32Array(n);
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
      i = y * w + x; var gx = soft[i + 1] - soft[i - 1], gy = soft[i + w] - soft[i - w];
      jxx[i] = gx * gx; jyy[i] = gy * gy; jxy[i] = gx * gy; mag[i] = Math.sqrt(gx * gx + gy * gy);
    }
    jxx = box(jxx, w, h, 7); jyy = box(jyy, w, h, 7); jxy = box(jxy, w, h, 7);
    var detail = box(mag, w, h, 12), occ = new Uint8Array(n);
    function at(x, y) { return Math.max(0, Math.min(h - 1, y | 0)) * w + Math.max(0, Math.min(w - 1, x | 0)); }
    function dir(x, y) { var k = at(x, y); return .5 * Math.atan2(2 * jxy[k], jxx[k] - jyy[k]) + Math.PI / 2; }
    function size(x, y) { return 6.4 - 3.5 * clamp((detail[at(x, y)] - 4) / 15); }
    function free(x, y, a, tw, th) {
      var ca = Math.cos(a), sa = Math.sin(a), u, v;
      for (u = -.4; u <= .41; u += .4) for (v = -.4; v <= .41; v += .4) {
        var qx = x + ca * u * tw - sa * v * th, qy = y + sa * u * tw + ca * v * th;
        if (qx < 0 || qy < 0 || qx >= w || qy >= h || occ[(qy | 0) * w + (qx | 0)]) return false;
      }
      return true;
    }
    function lay(x, y, a, tw, th) {
      var ca = Math.cos(a), sa = Math.sin(a), r = Math.ceil(Math.max(tw, th) * .72), qx, qy, R = 0, G = 0, B = 0, m = 0;
      for (qy = Math.max(0, (y - r) | 0); qy <= Math.min(h - 1, y + r); qy++) for (qx = Math.max(0, (x - r) | 0); qx <= Math.min(w - 1, x + r); qx++) {
        var dx = qx + .5 - x, dy = qy + .5 - y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
        if (Math.abs(u) <= tw / 2 + .35 && Math.abs(v) <= th / 2 + .35) { var k = qy * w + qx; occ[k] = 1; R += px[k * 4]; G += px[k * 4 + 1]; B += px[k * 4 + 2]; m++; }
      }
      if (!m) return;
      var rgb = [R / m, G / m, B / m], grey = (rgb[0] + rgb[1] + rgb[2]) / 3;
      tiles.push(tile(F.x + x, F.y + y, a, tw - .25, th - .25, rgb.map(function (c) { return Math.max(0, Math.min(255, (grey + (c - grey) * 1.22) * 1.07 + 4)); }), false));
    }
    var seeds = [];
    for (y = 4; y < h - 4; y += 5) for (x = 4; x < w - 4; x += 5) { var best = 0, bk = 0; for (var v = 0; v < 5; v += 1) for (var u = 0; u < 5; u += 1) { var k = at(x + u - 2, y + v - 2); if (mag[k] > best) { best = mag[k]; bk = k; } } if (best > 22) seeds.push([bk % w, bk / w | 0, best]); }
    seeds.sort(function (a, b) { return b[2] - a[2]; });
    seeds.forEach(function (s) { if (lines.length < 2600) lines.push([F.x + s[0], F.y + s[1], dir(s[0], s[1]), s[2]]); });
    var queue = seeds, qi = 0;
    function trace(sx, sy) {
      var s = size(sx, sy), a = dir(sx, sy);
      if (!free(sx, sy, a, s, s)) return;
      lay(sx, sy, a, s, s);
      queue.push([sx - Math.sin(a) * (s + .5), sy + Math.cos(a) * (s + .5)], [sx + Math.sin(a) * (s + .5), sy - Math.cos(a) * (s + .5)]);
      [1, -1].forEach(function (sense) {
        var x = sx, y = sy, pa = a, ps = s;
        for (var j = 0; j < 90; j++) {
          var ns = size(x, y), step = (ps + ns) / 2 + .15, nx = x + Math.cos(pa) * step * sense, ny = y + Math.sin(pa) * step * sense, na = dir(nx, ny);
          while (na - pa > Math.PI / 2) na -= Math.PI; while (pa - na > Math.PI / 2) na += Math.PI;
          if (Math.abs(na - pa) > .75) na = pa;
          if (!free(nx, ny, na, ns * .9, ns * .9)) break;
          lay(nx, ny, na, ns, ns);
          if (j % 2 === 0) queue.push([nx - Math.sin(na) * (ns + .5), ny + Math.cos(na) * (ns + .5)], [nx + Math.sin(na) * (ns + .5), ny - Math.cos(na) * (ns + .5)]);
          x = nx; y = ny; pa = na; ps = ns;
        }
      });
    }
    while (qi < queue.length && qi < 60000) { var q = queue[qi++]; trace(q[0], q[1]); }
    // the gaps are filled with cut pieces
    [[1, 3, .92], [.66, 2, .9], [.45, 1.5, .85]].forEach(function (f) {
      for (var y = 1; y < h; y += f[1]) for (var x = 1; x < w; x += f[1]) { if (occ[at(x, y)]) continue; var s = Math.max(2.4, size(x, y) * f[0]), a = dir(x, y); if (free(x, y, a, s * f[2], s * f[2])) lay(x, y, a, s, s); }
    });
  }
  function grout(g) {
    g.fillStyle = '#4e463b'; g.fillRect(0, 0, MW, MH);
    var s = seed; seed = 5;
    for (var i = 0; i < 2600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,240,210,.09)' : 'rgba(0,0,0,.2)'; g.fillRect(rnd() * MW, rnd() * MH, 1 + rnd() * 2, 1 + rnd() * 2); }
    seed = s;
  }
  function light(g) {
    var gr = g.createRadialGradient(MW * .42, MH * .16, 20, MW * .5, MH * .5, MW * .72);
    gr.addColorStop(0, 'rgba(255,238,200,.10)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(12,6,0,.28)');
    g.fillStyle = gr; g.fillRect(0, 0, MW, MH);
  }
  function load(i, done) {
    var L = laid[i];
    if (L) { if (L.ready) done(L); else L.wait.push(done); return; }
    L = laid[i] = { wait: [done] };
    var img = new Image(), tries = 0; img.crossOrigin = 'anonymous';
    function finish(plain) {
      var c = canvas(MW * K, MH * K), g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0);
      var F = img.naturalWidth ? frameOf(img) : { x: 180, y: 20, w: 380, h: 460 };
      seed = 101 + i * 37; var tiles = [], lines = [];
      surround(tiles, F, M[i].ground);
      var ok = false;
      if (!plain && img.naturalWidth) { try { tessellate(img, F, tiles, lines); ok = true; } catch (x) {} }
      grout(g);
      // under the picture the mortar takes the colour of what was drawn on it, as the old setting beds did
      if (img.naturalWidth) { g.drawImage(img, F.x, F.y, F.w, F.h); g.fillStyle = 'rgba(46,34,20,.34)'; g.fillRect(F.x, F.y, F.w, F.h); }
      tiles.forEach(function (q) { drawTile(g, q); });
      if (!ok && img.naturalWidth) g.drawImage(img, F.x, F.y, F.w, F.h);
      light(g);
      L.c = c; L.tiles = tiles; L.F = F; L.lines = lines; L.img = img.naturalWidth ? img : null; L.ready = true;
      var w = L.wait; L.wait = []; w.forEach(function (f) { f(L); });
    }
    img.onload = function () { finish(false); };
    img.onerror = function () { if (++tries === 1) { setTimeout(function () { img.src = M[i].src + '?again'; }, 900); return; } if (tries === 2) { img.removeAttribute('crossorigin'); img.src = M[i].src; return; } finish(true); };
    img.src = M[i].src;
  }
  // the wall re-lays itself: a wave runs out from the foot, and each cube turns over into its new colour
  function relay(i, still) {
    if (i === cur) return; cur = i;
    var cv = $('mosaic');
    cv.setAttribute('aria-label', M[i].alt);
    cap.innerHTML = e(M[i].credit) + ' <a class="external-link" href="' + e(M[i].page) + '" target="_blank" rel="noopener">Source</a>';
    load(i, function (L) {
      if (cur !== i) return;
      var g = cv.getContext('2d'), my = ++wave;
      if (shownI < 0 || still || calm) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.c, 0, 0); shownI = i; return; }
      var old = laid[shownI], od = old.c.getContext('2d').getImageData !== undefined ? old.c : null, px = null;
      try { px = old.c.getContext('2d').getImageData(0, 0, old.c.width, old.c.height).data; } catch (x) {}
      shownI = i;
      var list = L.tiles.map(function (q) {
        var k = (Math.max(0, Math.min(old.c.height - 1, q.y * K | 0)) * old.c.width + Math.max(0, Math.min(old.c.width - 1, q.x * K | 0))) * 4;
        return { q: q, was: px ? [px[k], px[k + 1], px[k + 2]] : q.c, at: Math.hypot(q.x - MW / 2, (q.y - MH - 60) * 1.15) * 1.7 - 90 + rnd() * 60, done: false };
      }).sort(function (a, b) { return a.at - b.at; });
      var t0 = performance.now(), first = 0, FL = 330;
      (function step() {
        if (wave !== my) return;
        var now = performance.now() - t0, busy = false;
        g.setTransform(K, 0, 0, K, 0, 0);
        for (var j = first; j < list.length; j++) {
          var it = list[j], u = (now - it.at) / FL;
          if (u <= 0) { busy = true; break; }
          if (it.done) { if (j === first) first++; continue; }
          var q = it.q, s = Math.max(q.w, q.h) + 1.6;
          g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = '#453d33'; g.fillRect(-s / 2, -s / 2, s, s); g.restore();
          if (u >= 1) { drawTile(g, q); it.done = true; if (j === first) first++; continue; }
          busy = true;
          var lift = Math.sin(Math.PI * u) * 5;
          drawTile(g, u < .5 ? { x: q.x, y: q.y, a: q.a, w: q.w, h: q.h, c: it.was, t: 1 - u * .5, hi: q.hi, v: q.v } : q, Math.abs(Math.cos(Math.PI * u)), lift);
        }
        if (busy) requestAnimationFrame(step); else { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L.c, 0, 0); }
      })();
    });
  }

  // ================= the organ: what is seen =================
  var sounding = {}, pipes = [], keysDown = {};
  function paintPipes(side, time) {
    var cv = $(side ? 'pr' : 'pl'), g = cv.getContext('2d'), W = 130, H = 500, i;
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H);
    // dark oak case
    var wood = g.createLinearGradient(0, 0, W, 0); wood.addColorStop(0, '#2a170b'); wood.addColorStop(.5, '#3d2312'); wood.addColorStop(1, '#23130a');
    g.fillStyle = wood; g.fillRect(0, 0, W, H);
    var s = seed; seed = 41 + side;
    for (i = 0; i < 70; i++) { g.strokeStyle = rnd() < .5 ? 'rgba(0,0,0,.25)' : 'rgba(190,130,80,.09)'; g.lineWidth = .6 + rnd() * 1.6; var gx = rnd() * W; g.beginPath(); g.moveTo(gx, 0); g.bezierCurveTo(gx + 5 * rnd(), H * .3, gx - 5 * rnd(), H * .6, gx + 4 * rnd() - 2, H); g.stroke(); }
    seed = s;
    var hs = [236, 292, 340, 392, 340, 292, 236]; if (side) hs = hs.slice().reverse();
    for (i = 0; i < 7; i++) {
      var w = 14, x = 9 + i * 16.2, len = hs[i], base = 448, mouth = base - 58, id = side * 7 + i;
      var on = sounding[id % 14] > time, dx = on ? Math.sin(time / 14 + i) * .7 : 0;
      x += dx;
      var m = g.createLinearGradient(x, 0, x + w, 0);
      m.addColorStop(0, '#34373a'); m.addColorStop(.22, '#8e9296'); m.addColorStop(.34, '#d3d5d2'); m.addColorStop(.5, '#9a9c9b'); m.addColorStop(.8, '#55585b'); m.addColorStop(1, '#2b2d30');
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 4, mouth - len + 6, w, len + 40);
      g.fillStyle = m; g.fillRect(x, mouth - len, w, len);                                      // the speaking length
      g.beginPath(); g.moveTo(x, mouth + 4); g.lineTo(x + w, mouth + 4); g.lineTo(x + w / 2 + 2.5, base); g.lineTo(x + w / 2 - 2.5, base); g.closePath(); g.fill();  // the foot
      g.fillStyle = '#17120d'; g.beginPath(); g.moveTo(x + 2, mouth - 1); g.lineTo(x + w - 2, mouth - 1); g.lineTo(x + w - 3, mouth + 4); g.lineTo(x + 3, mouth + 4); g.fill();  // the mouth
      g.fillStyle = m; g.beginPath(); g.moveTo(x + 2, mouth + 5); g.quadraticCurveTo(x + w / 2, mouth + 16, x + w - 2, mouth + 5); g.lineTo(x + w - 2, mouth + 4); g.lineTo(x + 2, mouth + 4); g.fill();
      g.strokeStyle = 'rgba(25,20,15,.7)'; g.lineWidth = .7; g.strokeRect(x + .3, mouth - len, w - .6, len);
      g.fillStyle = '#1b1612'; g.beginPath(); g.ellipse(x + w / 2, mouth - len, w / 2, 2.4, 0, 0, 7); g.fill();
    }
    // the moulded rail the feet stand in, and the crest
    function mould(y, h) { var m = g.createLinearGradient(0, y, 0, y + h); m.addColorStop(0, '#73482a'); m.addColorStop(.25, '#4a2b16'); m.addColorStop(.6, '#2b170b'); m.addColorStop(.75, '#55331b'); m.addColorStop(1, '#1b0e06'); g.fillStyle = m; g.fillRect(0, y, W, h); }
    mould(440, 22); mould(0, 18);
    for (i = 0; i < 2; i++) { var px = 10 + i * 60; g.fillStyle = '#1d0f07'; g.fillRect(px, 468, 50, 26); g.strokeStyle = '#6b4327'; g.lineWidth = 1; g.strokeRect(px + 3.5, 471.5, 43, 19); }
    g.strokeStyle = '#1b0e06'; g.lineWidth = 5; for (i = 0; i < 6; i++) { g.beginPath(); g.arc(11 + i * 22, 18, 11, 0, Math.PI); g.stroke(); }
  }
  function isBlack(n) { return [1, 3, 6, 8, 10].indexOf(n % 12) >= 0; }
  function paintKeys() {
    var cv = $('keys'), g = cv.getContext('2d'), W = 620, H = 112;
    g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, W, H);
    [[0, 60, 36], [58, 36, 36]].forEach(function (man) {
      var y = man[0], lo = man[1], count = man[2], whites = [], n;
      for (n = lo; n < lo + count; n++) if (!isBlack(n)) whites.push(n);
      var ww = (W - 40) / whites.length;
      g.fillStyle = '#1a0d06'; g.fillRect(0, y, W, 54);
      var end = g.createLinearGradient(0, y, 0, y + 54); end.addColorStop(0, '#5a361e'); end.addColorStop(1, '#2a160a'); g.fillStyle = end; g.fillRect(0, y, 19, 54); g.fillRect(W - 19, y, 19, 54);
      whites.forEach(function (n, i) {
        var down = keysDown[n], x = 20 + i * ww, m = g.createLinearGradient(0, y + 2, 0, y + 52);
        m.addColorStop(0, '#b7a988'); m.addColorStop(.2, down ? '#d6c49a' : '#efe6cc'); m.addColorStop(1, down ? '#c9b487' : '#f7f0da');
        g.fillStyle = m; g.fillRect(x + .5, y + 2 + (down ? 2 : 0), ww - 1.2, 48);
        g.fillStyle = 'rgba(60,40,15,' + (down ? .2 : .45) + ')'; g.fillRect(x + .5, y + 50 + (down ? 2 : 0), ww - 1.2, down ? 1 : 3);
      });
      whites.forEach(function (n, i) {
        if (!isBlack(n + 1) || n + 1 >= lo + count) return;
        var down = keysDown[n + 1], x = 20 + (i + 1) * ww - ww * .3;
        g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 2, y + 2, ww * .6, 31);
        g.fillStyle = down ? '#3a2415' : '#15100c'; g.fillRect(x, y + 1 + (down ? 2 : 0), ww * .6, 29);
        g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(x + 1.5, y + 2 + (down ? 2 : 0), ww * .6 - 3, 22);
      });
    });
  }

  // ================= the organ: what is heard =================
  var ctx = null, bus = null, run = 0, playingI = -1, anim = 0;
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])(#|b)?(\d)$/.exec(s); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
  // "G4 G4:2 F#4" : note, and after the colon its length in beats
  function line(str) { var at = 0, out = []; str.trim().split(/\s+/).forEach(function (w) { var p = w.split(':'), len = +(p[1] || 1); if (p[0] !== 'r') out.push({ n: midi(p[0]), at: at, len: len }); at += len; }); return out; }
  function audio() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A || !KPiece.sound || !KPiece.sound.on) return null;
    if (!ctx) {
      ctx = new A();
      var len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (var c = 0; c < 2; c++) { var b = ir.getChannelData(c); for (var i = 0; i < len; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      ctx.ir = ir;
      var h = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), hb = h.getChannelData(0); for (i = 0; i < hb.length; i++) hb[i] = Math.random() * 2 - 1; ctx.hiss = h;
      var wave = function (amps) { var re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1); amps.forEach(function (a, i) { im[i + 1] = a; }); return ctx.createPeriodicWave(re, im); };
      ctx.w8 = wave([1, .5, .26, .14, .09, .05, .03, .02]); ctx.w4 = wave([1, .34, .14, .06]); ctx.wm = wave([1, .2, .05]);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function hush() {
    run++; playingI = -1; cancelAnimationFrame(anim); sounding = {}; keysDown = {};
    var b = bus; bus = null;
    if (b) { var n = ctx.currentTime; b.g.gain.cancelScheduledValues(n); b.g.gain.setTargetAtTime(0, n, .03); setTimeout(function () { b.g.disconnect(); b.lfo.stop(); }, 260); }
    paintPipes(0, 0); paintPipes(1, 0); paintKeys();
    var tn = $('tune'); if (tn) tn.textContent = '';
  }
  function openBus(level) {
    var g = ctx.createGain(), wind = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(), rv = ctx.createConvolver(), lfo = ctx.createOscillator(), depth = ctx.createGain(), comp = ctx.createDynamicsCompressor();
    g.gain.value = level; rv.buffer = ctx.ir; dry.gain.value = .75; wet.gain.value = .34;
    lfo.frequency.value = 4.6; depth.gain.value = .035; lfo.connect(depth); depth.connect(wind.gain); lfo.start();
    wind.connect(dry); wind.connect(rv); rv.connect(wet); dry.connect(g); wet.connect(g); g.connect(comp); comp.connect(ctx.destination);
    return { g: g, in: wind, lfo: lfo };
  }
  function pipeVoice(b, n, at, len, gain, full) {
    var f = 440 * Math.pow(2, (n - 69) / 12), ranks = [[1, 'w8', 1, 0], [2, 'w4', .42, 3.5], [3, 'wm', .16, -3], [4, 'wm', .09, 5], [6, 'wm', .05, -6]];
    if (full) ranks.push([.5, 'w8', .7, -2], [8, 'wm', .04, 7]);
    var env = ctx.createGain(); env.gain.setValueAtTime(0, at); env.gain.linearRampToValueAtTime(gain, at + .05); env.gain.setValueAtTime(gain, at + Math.max(.06, len - .05)); env.gain.linearRampToValueAtTime(0, at + len + .16); env.connect(b.in);
    ranks.forEach(function (r) {
      if (f * r[0] > 9000) return;
      var o = ctx.createOscillator(), a = ctx.createGain(); o.setPeriodicWave(ctx[r[1]]); o.frequency.value = f * r[0]; o.detune.value = r[3]; a.gain.value = r[2];
      o.connect(a); a.connect(env); o.start(at); o.stop(at + len + .2);
    });
    var s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), ch = ctx.createGain();   // the chiff as the pipe takes wind
    s.buffer = ctx.hiss; bp.type = 'bandpass'; bp.frequency.value = Math.min(8000, f * 4); bp.Q.value = 3;
    ch.gain.setValueAtTime(.0001, at); ch.gain.exponentialRampToValueAtTime(gain * .5, at + .012); ch.gain.exponentialRampToValueAtTime(.0001, at + .08);
    s.connect(bp); bp.connect(ch); ch.connect(b.in); s.start(at, Math.random() * .8); s.stop(at + .1);
  }
  // voices: [{notes, beat, gain}] ; the keys and pipes move with what is scheduled
  function perform(voices, beat, level, full, lead) {
    var now = performance.now() + (lead || .06) * 1000, events = [], end = 0;
    var A = audio(), t0 = 0;
    if (A) { bus = openBus(level); t0 = A.currentTime + (lead || .06); }
    voices.forEach(function (v) {
      v.notes.forEach(function (o) {
        var at = o.at * beat, len = o.len * beat * (v.hold || .94);
        if (A) pipeVoice(bus, o.n, t0 + at, len, v.gain, full);
        events.push({ n: o.n, on: at * 1000, off: (at + len) * 1000 }); end = Math.max(end, at + len);
      });
    });
    var my = run, last = '';
    (function tick() {
      if (run !== my) return;
      if (!root.isConnected) { hush(); return; }
      var x = performance.now() - now, key = '';
      keysDown = {};
      events.forEach(function (ev) { if (x >= ev.on && x < ev.off) { var n = ev.n; while (n < 36) n += 12; while (n > 95) n -= 12; keysDown[n] = 1; key += n + ','; sounding[ev.n % 14] = x + 60; if (full) sounding[(ev.n + 7) % 14] = x + 60; } });
      if (key !== last) { paintKeys(); last = key; }
      paintPipes(0, x); paintPipes(1, x);
      if (x < end * 1000 + 300) anim = requestAnimationFrame(tick); else { playingI = -1; sounding = {}; keysDown = {}; paintKeys(); paintPipes(0, 0); paintPipes(1, 0); }
    })();
    return end;
  }
  function phrase(i) {
    var m = d.tunes[i], v = [{ notes: line(m.tune), gain: .11 }];
    if (m.bass) v.push({ notes: line(m.bass), gain: .085, hold: .99 });
    playingI = i; perform(v, m.beat, .42, false, .34);
    $('tune').textContent = m.name;
  }

  // ================= pulling a stop =================
  var knobs = [];
  function mark(i) { knobs.forEach(function (k, j) { var on = j === i; k.classList.toggle(P + '-out', on); k.setAttribute('aria-pressed', on); }); }
  function follow(i) { if (!cap) return; mark(i); if (i !== cur) relay(i); }
  function pull(i) {
    var again = playingI === i;
    hush();
    if (again) return;
    if (KPiece.sound) KPiece.sound.stop();
    hit({ f: 150, to: 82, gain: .2, decay: .09 }); hit({ noise: 1, f: 950, q: 2, gain: .13, decay: .03 });
    hit({ noise: 1, type: 'lowpass', f: 420, gain: .09, attack: .22, decay: .45, at: .05 });
    api.turn(i); mark(i); phrase(i); relay(i);
  }

  // ================= the stained glass =================
  var JEWEL = { wall: ['#1f4f9c', '#8c1f1c', '#c98a1e', '#1f7a4c', '#5b2a7a', '#d9b24a', '#2a78a8'], book: ['#f3d998', '#efe2b6', '#e7c98a', '#d9e2cf', '#f0d4a8'], oak: ['#6b2a14', '#8a3a16', '#4d2a5e', '#7a1c22', '#a2631a'], pipe: ['#9fc3d6', '#c3d9d2', '#88a9c4', '#b7c8e0'], key: ['#f1e7c4', '#dfe9df', '#f4dfa8'], knob: ['#f6ecd0', '#e8d6a0'] };
  var window_ = null, G = null;   // what was made ready, and the run in progress
  function texture(w, h) {   // glass itself: streaks, seeds, bubbles, uneven thickness
    var c = canvas(w, h), g = c.getContext('2d'), i, x, y;
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
    for (i = 0; i < 260; i++) { x = rnd() * w; y = rnd() * h; var r = 20 + rnd() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r), l = rnd() < .5 ? '255,255,255' : '0,0,0'; gr.addColorStop(0, 'rgba(' + l + ',.2)'); gr.addColorStop(1, 'rgba(' + l + ',0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (i = 0; i < 700; i++) { x = rnd() * w; y = rnd() * h; var a = 1.25 + Math.sin(x / 130) * .5 + Math.sin(y / 170) * .4, len = 14 + rnd() * 70; g.strokeStyle = rnd() < .5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.13)'; g.lineWidth = .5 + rnd() * 2.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * len / 2 + 6 * (rnd() - .5), y + Math.sin(a) * len / 2, x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke(); }
    for (i = 0; i < 1500; i++) { x = rnd() * w; y = rnd() * h; var s = rnd() < .06 ? 1.6 + rnd() * 2.4 : .5 + rnd() * .8; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - s * .3, y - s * .35, s * .55, 0, 7); g.fill(); }
    return c;
  }
  function clip(poly, a, b, c) {   // the part of a polygon where a x + b y <= c
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c;
      if (u <= 0) out.push(p);
      if ((u < 0 && v > 0) || (u > 0 && v < 0)) { var k = u / (u - v); out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]); }
    }
    return out;
  }
  function cells(rect, size) {   // a rectangle leaded into irregular panes
    var x0 = rect[0], y0 = rect[1], w = rect[2], h = rect[3], nx = Math.max(1, Math.round(w / size)), ny = Math.max(1, Math.round(h / size)), pts = [], i, j;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) pts.push([x0 + (i + .12 + rnd() * .76) * w / nx, y0 + (j + .12 + rnd() * .76) * h / ny]);
    return pts.map(function (p, n) {
      var poly = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], ci = n % nx, cj = n / nx | 0;
      for (var dj = -2; dj <= 2; dj++) for (var di = -2; di <= 2; di++) {
        if ((!di && !dj) || ci + di < 0 || ci + di >= nx || cj + dj < 0 || cj + dj >= ny) continue;
        var q = pts[(cj + dj) * nx + ci + di], a = q[0] - p[0], b = q[1] - p[1];
        poly = clip(poly, a, b, (a * (p[0] + q[0]) + b * (p[1] + q[1])) / 2);
      }
      return poly;
    }).filter(function (p) { return p.length > 2; });
  }
  function path(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
  function centre(p) { var x = 0, y = 0; p.forEach(function (v) { x += v[0]; y += v[1]; }); return [x / p.length, y / p.length]; }
  function R(el, base) { var r = el.getBoundingClientRect(); return [r.left - base.left, r.top - base.top, r.width, r.height]; }
  // the loft as it now stands, drawn onto one sheet (it is only drawn from, never read back)
  function snapshot(W, H) {
    var c = canvas(W, H), g = c.getContext('2d'), base = root.getBoundingClientRect();
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2b211a'); bg.addColorStop(1, '#1a120c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    function solid(sel, col, round) { root.querySelectorAll(sel).forEach(function (el) { var r = R(el, base); if (!r[2]) return; g.fillStyle = col; g.beginPath(); if (round) g.ellipse(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2] / 2, r[3] / 2, 0, 0, 7); else g.rect(r[0], r[1], r[2], r[3]); g.fill(); }); }
    solid('.' + P + '-book', '#3a2012'); solid('.' + P + '-console', '#321c0e'); solid('.' + P + '-pg', '#e8dab6');
    solid('.' + P + '-knob', '#efe6cc'); solid('.' + P + '-ebony', '#14100d');
    root.querySelectorAll('.' + P + '-mosaic, .' + P + '-pipes, .' + P + '-keys').forEach(function (cv) { var r = R(cv, base); if (r[2]) g.drawImage(cv, r[0], r[1], r[2], r[3]); });
    root.querySelectorAll('.' + P + '-open-pages > .' + P + '-pg > .' + P + '-in figure').forEach(function (f) {
      var img = f.querySelector('img'), a = R(f, base), b = R(img, base); if (!img.naturalWidth || !a[2]) return;
      g.save(); g.beginPath(); g.rect(a[0], a[1], a[2], a[3]); g.clip(); g.drawImage(img, b[0], b[1], b[2], b[3]); g.restore();
    });
    root.querySelectorAll('.' + P + '-open-pages > .' + P + '-pg > .' + P + '-in, .' + P + '-knob, .' + P + '-ebony, .' + P + '-caption, .' + P + '-tune').forEach(function (box) {
      var walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), node, range = document.createRange();
      while ((node = walk.nextNode())) {
        if (node.parentElement.classList.contains(P + '-sr')) continue;
        var el = node.parentElement, cs = getComputedStyle(el), re = /\S+/g, m;
        g.font = cs.fontStyle + ' ' + (cs.fontVariantCaps === 'small-caps' ? 'small-caps ' : '') + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        g.fillStyle = cs.color; g.textBaseline = 'middle';
        while ((m = re.exec(node.data))) {
          range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length);
          var rc = range.getBoundingClientRect(); if (!rc.width) continue;
          g.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
          var word = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0];
          g.fillText(word, rc.left - base.left, rc.top - base.top + rc.height / 2, rc.width + 1);
        }
      }
    });
    return c;
  }
  function prepare() {
    var W = root.clientWidth, H = root.clientHeight, key = W + ':' + H + ':' + cur + ':' + recto.textContent.length + ':' + (recto.textContent.slice(0, 40));
    if (window_ && window_.key === key) return window_;
    if (!W) return null;
    var base = root.getBoundingClientRect(), L = laid[cur], S = snapshot(W, H), win = canvas(W, H), g = win.getContext('2d'), panes = [];
    seed = 1234;
    var tex = texture(W, H);
    function add(polys, pal, extra) { polys.forEach(function (p) { var c = centre(p); panes.push({ p: p, c: c, col: pal[(rnd() * pal.length) | 0], x: extra }); }); }
    var wallR = R($('mosaic'), base), F = L && L.F, k = wallR[2] / MW;
    // the console and its setting first, then what stands upon them
    add(cells([0, 0, W, H], 105), JEWEL.oak);
    add(cells(wallR, 54), JEWEL.wall);
    var fr = null;
    if (F && L.img) {
      fr = [wallR[0] + F.x * k, wallR[1] + F.y * k, F.w * k, F.h * k];
      cells(fr, 82).forEach(function (p) { var c = centre(p), q = null, best = 1e9; L.tiles.forEach(function (o) { var dx = wallR[0] + o.x * k - c[0], dy = wallR[1] + o.y * k - c[1], s = dx * dx + dy * dy; if (s < best) { best = s; q = o.c; } });
        var mx = Math.max(q[0], q[1], q[2]), mn = Math.min(q[0], q[1], q[2]), v = q.map(function (x) { return Math.max(0, Math.min(255, (x - (mx + mn) / 2) * 2.6 + (mx + mn) / 2 + 40)) | 0; });
        panes.push({ p: p, c: c, col: 'rgb(' + v.join() + ')', x: 'picture' }); });
    }
    ['pl', 'pr'].forEach(function (s) { var r = R($(s), base); if (!r[2]) return; var kx = r[2] / 130, ky = r[3] / 500; add(cells([r[0], r[1], r[2], r[3]], 80), JEWEL.oak);
      for (var i = 0; i < 7; i++) { var x = r[0] + (9 + i * 16.2) * kx, w = 14 * kx, hs = [236, 292, 340, 392, 340, 292, 236], len = hs[s === 'pl' ? i : 6 - i], y = r[1] + (390 - len) * ky, cut = y + (len * (.35 + rnd() * .3)) * ky;
        add([[[x, y], [x + w, y], [x + w, cut + 4], [x, cut - 4]], [[x, cut - 4], [x + w, cut + 4], [x + w, r[1] + 394 * ky], [x + w / 2 + 3, r[1] + 448 * ky], [x + w / 2 - 3, r[1] + 448 * ky], [x, r[1] + 394 * ky]]], JEWEL.pipe, 'pipe'); } });
    root.querySelectorAll('.' + P + '-open-pages > .' + P + '-pg').forEach(function (pg) { var r = R(pg, base); if (r[2]) add(cells(r, 128), JEWEL.book, 'book'); });
    var kr = R($('keys'), base); add(cells(kr, 46), JEWEL.key, 'book');
    root.querySelectorAll('.' + P + '-knob, .' + P + '-ebony').forEach(function (b) { var r = R(b, base), p = []; for (var i = 0; i < 14; i++) { var a = i / 14 * 2 * Math.PI; p.push([r[0] + r[2] / 2 + Math.cos(a) * r[2] * .52, r[1] + r[3] / 2 + Math.sin(a) * r[3] * .54]); }
      add([p], b.classList.contains(P + '-ebony') ? ['#7a1412'] : JEWEL.knob, 'book'); });
    // each pane: the drawing, coloured, lit from behind, and then the glass of it
    panes.forEach(function (q) {
      var pale = q.x === 'book' || q.x === 'pipe';
      g.save(); path(g, q.p); g.clip();
      g.drawImage(S, 0, 0);
      if (q.x === 'picture') { g.filter = 'blur(.6px) saturate(1.9) brightness(1.3) contrast(1.12)'; g.drawImage(L.img, fr[0], fr[1], fr[2], fr[3]); g.filter = 'none'; }
      var bx = q.c[0], by = q.c[1];
      g.globalCompositeOperation = 'screen'; g.fillStyle = q.col; g.globalAlpha = pale ? .1 : q.x === 'picture' ? .1 : .46; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = q.x === 'picture' ? .42 : pale ? .72 : .66; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'overlay'; g.globalAlpha = q.x === 'picture' ? .6 : .85; g.drawImage(tex, rnd() * 40 - 20, rnd() * 40 - 20);
      // daylight stands behind, brighter in the middle of each pane
      g.globalCompositeOperation = 'screen'; g.globalAlpha = 1;
      var gr = g.createRadialGradient(bx - 8, by - 14, 2, bx, by, 70); gr.addColorStop(0, 'rgba(255,240,205,' + (.16 + rnd() * .2).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = gr; g.fillRect(bx - 80, by - 80, 160, 160);
      g.restore();
    });
    // painted line, on the glass of the picture
    if (fr) { g.save(); g.beginPath(); g.rect(fr[0], fr[1], fr[2], fr[3]); g.clip(); g.lineCap = 'round'; g.strokeStyle = '#1d0f08';
      L.lines.forEach(function (s) { if (s[3] < 52) return; var x = wallR[0] + s[0] * k, y = wallR[1] + s[1] * k, ux = Math.cos(s[2]) * 3.4, uy = Math.sin(s[2]) * 3.4; g.globalAlpha = Math.min(.55, s[3] / 150); g.lineWidth = 1 + Math.min(1.2, s[3] / 90); g.beginPath(); g.moveTo(x - ux, y - uy); g.lineTo(x + ux, y + uy); g.stroke(); });
      g.restore(); }
    panes.forEach(function (q) { lead(g, q.p, q.x === 'picture' ? .7 : 1); });
    window_ = { key: key, W: W, H: H, S: S, win: win, panes: panes };
    return window_;
  }
  function lead(g, p, k) {
    k = k || 1; g.lineJoin = 'round';
    path(g, p); g.strokeStyle = '#23211e'; g.lineWidth = 4.6 * k; g.stroke();
    path(g, p); g.strokeStyle = 'rgba(160,156,144,.55)'; g.lineWidth = 1.1; g.stroke();
    p.forEach(function (v, i) { if (i % 2) return; g.fillStyle = '#4a4740'; g.beginPath(); g.ellipse(v[0], v[1], 3.6 * k, 3.1 * k, v[0] % 3, 0, 7); g.fill(); g.fillStyle = 'rgba(215,210,190,.5)'; g.beginPath(); g.arc(v[0] - 1, v[1] - 1.1, 1.2, 0, 7); g.fill(); });
  }
  // the panes cut into pieces about the point of the blow, each with its own thickness and its own fall
  // Made a little at a time (step(ms)), so the organ and the glazing never stop for it; step() with no limit finishes the job.
  function shards(w, P0) {
    var out = [], bars = [], n = 0, own = 4321; function rnd() { return (own = own * 16807 % 2147483647) / 2147483647; }
    function one(q) {
      var near = Math.hypot(q.c[0] - P0[0], q.c[1] - P0[1]), list = [q.p], cuts = near < 170 ? 2 : 1;
      for (var k = 0; k < cuts; k++) {
        var next = [];
        list.forEach(function (p) {
          var c = centre(p), a = Math.atan2(c[1] - P0[1], c[0] - P0[0]) + (k % 2 ? Math.PI / 2 : 0) + (rnd() - .5) * .9, nx = -Math.sin(a), ny = Math.cos(a), o = nx * (c[0] + (rnd() - .5) * 14) + ny * (c[1] + (rnd() - .5) * 14);
          [clip(p, nx, ny, o), clip(p, -nx, -ny, -o)].forEach(function (s) { if (s.length > 2) next.push(s); });
        });
        list = next;
      }
      list.forEach(function (p) {
        var xs = p.map(function (v) { return v[0]; }), ys = p.map(function (v) { return v[1]; }), x0 = Math.floor(Math.min.apply(0, xs)) - 2, y0 = Math.floor(Math.min.apply(0, ys)) - 2, bw = Math.ceil(Math.max.apply(0, xs)) - x0 + 6, bh = Math.ceil(Math.max.apply(0, ys)) - y0 + 7;
        if (bw < 9 || bh < 9 || x0 > w.W || y0 > w.H) return;
        var c = centre(p), s = canvas(bw, bh), g = s.getContext('2d'), local = p.map(function (v) { return [v[0] - x0, v[1] - y0]; });
        g.save(); g.translate(2.6, 3.4); path(g, local); g.fillStyle = '#2f4a40'; g.fill(); g.restore();        // the thickness of the glass
        var sx0 = Math.max(0, x0), sy0 = Math.max(0, y0), sw = Math.min(bw, w.W - sx0), sh = Math.min(bh, w.H - sy0);
        g.save(); path(g, local); g.clip(); if (sw > 0 && sh > 0) g.drawImage(w.win, sx0, sy0, sw, sh, sx0 - x0, sy0 - y0, sw, sh); g.restore();
        path(g, local); g.strokeStyle = 'rgba(225,255,242,.6)'; g.lineWidth = .9; g.stroke();
        var dx = c[0] - P0[0], dy = c[1] - P0[1], dist = Math.hypot(dx, dy) || 1, push = 520 * Math.exp(-dist / 300) + 40;
        out.push({ s: s, ox: c[0] - x0, oy: c[1] - y0, x: c[0], y: c[1], p: local, at: dist / 2600 + (rnd() < .08 ? .35 + rnd() * .55 : rnd() * .05),
          vx: dx / dist * push * (.5 + rnd()), vy: dy / dist * push * (.4 + rnd() * .8) - 90 - rnd() * 110, z: (rnd() - .35) * .9 * Math.exp(-dist / 500), spin: (rnd() - .5) * 5, flip: 2 + rnd() * 9, ph: rnd() * 6 });
      });
    }
    var job = { list: out, bars: bars, done: false, step: function (ms) {
      if (job.done) return job;
      var t1 = performance.now();
      while (n < w.panes.length) { one(w.panes[n++]); if (ms && performance.now() - t1 > ms) return job; }
      // some of the lead comes away, twisting
      w.panes.forEach(function (q) { if (rnd() > .28) return; var i = rnd() * q.p.length | 0, a = q.p[i], b = q.p[(i + 1) % q.p.length], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 16) return; var dx = x - P0[0], dy = y - P0[1], dist = Math.hypot(dx, dy) || 1;
      bars.push({ x: x, y: y, l: len / 2, a: Math.atan2(b[1] - a[1], b[0] - a[0]), at: dist / 1800 + rnd() * .25, vx: dx / dist * 90 * rnd(), vy: -40 * rnd(), spin: (rnd() - .5) * 4, bend: (rnd() - .5) * 46 }); });
      job.done = true; return job;
    } };
    return job;
  }
  function cracks(w, P0) {
    seed = 99; var rays = [];
    for (var i = 0; i < 15; i++) { var a = i / 15 * 6.283 + rnd() * .3, x = P0[0], y = P0[1], pts = [[x, y]], reach = 130 + rnd() * 480, gone = 0; while (gone < reach) { var s = 12 + rnd() * 30; a += (rnd() - .5) * .55; x += Math.cos(a) * s; y += Math.sin(a) * s; gone += s; pts.push([x, y]); } rays.push(pts); }
    for (i = 0; i < 9; i++) { var r = 30 + i * i * 4, ring = [], a0 = rnd() * 6; for (var j = 0; j < 5; j++) { var b = a0 + j * .22; ring.push([P0[0] + Math.cos(b) * r * (1 + (rnd() - .5) * .14), P0[1] + Math.sin(b) * r * (1 + (rnd() - .5) * .14)]); } rays.push(ring); }
    return rays;
  }

  // ---- what glass sounds like ----
  function breakSound() {
    hit({ f: 130, to: 48, gain: .34, decay: .22 }); hit({ noise: 1, type: 'lowpass', f: 1100, gain: .3, decay: .14 }); hit({ noise: 1, type: 'highpass', f: 2600, gain: .34, decay: .5 });
    hit({ noise: 1, type: 'highpass', f: 5200, gain: .14, decay: 1.1, at: .05 });
    var s = seed; seed = 77;
    for (var i = 0; i < 46; i++) hit({ type: i % 3 ? 'sine' : 'triangle', f: 1900 + rnd() * 6200, gain: .025 + rnd() * .06, decay: .03 + rnd() * .14, at: rnd() * rnd() * .34 });
    for (i = 0; i < 42; i++) { var at = .42 + Math.pow(rnd(), 1.3) * 1.7, f = 2300 + rnd() * 5200, v = .045 * (1 - (at - .4) / 2.1); hit({ f: f, gain: v + .006, decay: .05 + rnd() * .1, at: at }); if (i % 3 === 0) { hit({ f: f * 1.51, gain: v * .6, decay: .08, at: at + .012 }); hit({ noise: 1, f: 6200, q: 6, gain: v, decay: .02, at: at }); } }
    seed = s;
  }
  function crackSound() { [0, .07, .12, .2, .24, .31].forEach(function (at, i) { hit({ noise: 1, type: 'highpass', f: 3200 + i * 500, gain: .2 - i * .012, decay: .022, at: at }); hit({ f: 2400 + i * 610, gain: .03, decay: .05, at: at }); }); }
  function fullOrgan() {
    // the first two lines of the Dies irae over a low D, closed by the dominant and the major chord of D: ten seconds
    var top = line('F4 E4 F4 D4 E4 C4 D4 D4:2 F4 F4 G4 F4 E4 D4 C4 E4 F4 E4:2 D4:5'), low = line('F3 E3 F3 D3 E3 C3 D3 D3:2 F3 F3 G3 F3 E3 D3 C3 E3 F3 C#3:2 D3:5');
    var ped = line('D2:9 D2:9 A2:2 D2:5'), mid = line('A3:9 A3:9 A3:2 A3:5'), third = line('D3:9 D3:9 E3:2 F#3:5');
    return perform([{ notes: top, gain: .08 }, { notes: low, gain: .055 }, { notes: ped, gain: .095, hold: 1 }, { notes: mid, gain: .035, hold: 1 }, { notes: third, gain: .035, hold: 1 }], .4, .5, true, .03);
  }

  // ---- the run: stop, window, crack, fall, the page ----
  var T_CRACK = 10.8, T_BREAK = 11.65, T_OPEN = 14.4;   // the last chord has rung before the crack; the glass has fallen before the page
  function clearGlass() {
    var r = G; if (!r) return; G = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); document.removeEventListener('keydown', esc, true);
    r.layer.remove(); root.classList.remove(P + '-broken', P + '-glazing'); hush(); if (KPiece.sound && !r.opened) KPiece.sound.stop();
  }
  function esc(ev) { if (ev.key === 'Escape' && G) { ev.preventDefault(); ev.stopPropagation(); clearGlass(); } else if (ev.key === 'Enter' && G) { ev.preventDefault(); ev.stopPropagation(); openPage(); } }
  function openPage() {
    var r = G; if (!r || r.opened) return; r.opened = true;
    if (!root.isConnected || !root.offsetWidth) { clearGlass(); return; }
    $('way').click();
    r.timers.push(setTimeout(clearGlass, 600));
  }
  function stone(g, W, H, P0) {   // bare ashlar with the daylight on it
    seed = 31; g.fillStyle = '#6f675a'; g.fillRect(0, 0, W, H);
    for (var y = 0, row = 0; y < H; y += 74, row++) for (var x = -(row % 2) * 90; x < W;) { var w = 130 + rnd() * 110, l = 112 + rnd() * 46; g.fillStyle = 'rgb(' + (l | 0) + ',' + (l * .94 | 0) + ',' + (l * .83 | 0) + ')'; g.fillRect(x + 2, y + 2, w - 4, 70); g.fillStyle = 'rgba(255,245,215,.2)'; g.fillRect(x + 2, y + 2, w - 4, 2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, y + 70, w - 4, 2); x += w; }
    for (var i = 0; i < 26000; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,248,225,.14)' : 'rgba(40,30,15,.17)'; g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.2, 1 + rnd() * 2.2); }
    var gr = g.createRadialGradient(P0[0], P0[1] - 60, 40, P0[0], P0[1], Math.max(W, 560)); gr.addColorStop(0, 'rgba(255,246,216,.9)'); gr.addColorStop(.35, 'rgba(255,240,200,.45)'); gr.addColorStop(1, 'rgba(20,14,6,.55)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  function start() {
    if (G) { openPage(); return; }
    hush(); if (KPiece.sound) KPiece.sound.stop();
    var btn = $('ebony'); btn.classList.add(P + '-out'); mark(-1);
    hit({ f: 120, to: 60, gain: .28, decay: .12 }); hit({ noise: 1, f: 800, q: 2, gain: .16, decay: .035 });
    var w = prepare(); if (!w) return;
    var base = root.getBoundingClientRect(), br = R(btn, base);
    // the blow falls in the middle of what the reader can see
    var vy = Math.max(0, -base.top), vh = Math.min(w.H, (window.innerHeight || 800) - Math.max(0, base.top)) , P0 = [w.W * .5, Math.max(120, Math.min(w.H - 120, vy + Math.max(200, vh) * .46))];
    var layer = document.createElement('div'); layer.className = P + '-glass';
    layer.innerHTML = '<canvas class="' + P + '-behind"></canvas><p class="' + P + '-named" style="top:' + P0[1] + 'px">' + e(d.against.page) + '</p><canvas class="' + P + '-front"></canvas>';
    root.appendChild(layer);
    var back = layer.children[0], named = layer.children[1], cv = layer.children[2];
    cv.width = back.width = w.W; cv.height = back.height = w.H;
    var g = cv.getContext('2d');
    var r = G = { layer: layer, raf: 0, timers: [], opened: false, w: w };
    layer.addEventListener('click', openPage);
    document.addEventListener('keydown', esc, true);
    if (calm) { g.drawImage(w.win, 0, 0); r.timers.push(setTimeout(openPage, 1600)); return; }
    root.classList.add(P + '-glazing');
    fullOrgan();
    var src = [br[0] + br[2] / 2, br[1] + br[3] / 2], far = Math.hypot(Math.max(src[0], w.W - src[0]), src[1]) + 100;
    var order = w.panes.map(function (q) { return { q: q, at: Math.hypot(q.c[0] - src[0], q.c[1] - src[1]) / far * 8.8, done: 0 }; });
    // the panes nearest the stop turn in this very frame
    order.sort(function (a, b) { return a.at - b.at; }); var zero = order.length ? order[0].at : 0; order.forEach(function (o) { o.at -= zero; });
    var t0 = performance.now(), rays = cracks(w, P0), S = shards(w, P0), cracked = false, broke = false;
    function pane(o, alpha) { g.save(); g.globalAlpha = alpha; path(g, o.q.p); g.clip(); g.drawImage(w.win, 0, 0); g.restore(); if (alpha >= 1) lead(g, o.q.p, o.q.x === 'picture' ? .7 : 1); }
    function frame() {
      if (G !== r) return;
      if (!root.isConnected) { clearGlass(); return; }
      var x = (performance.now() - t0) / 1000;
      if (x > .2 && x < T_BREAK) S.step(7);
      if (x < T_CRACK - .05) {
        for (var i = 0; i < order.length; i++) { var o = order[i]; if (o.done === 2) continue; var u = (x - o.at) / .45; if (u < 0) break; if (u >= 1) { pane(o, 1); o.done = 2; } else pane(o, .25 + u * .55); }
      } else if (x < T_BREAK) {
        if (!cracked) { cracked = true; crackSound(); g.drawImage(w.win, 0, 0); }
        var u2 = clamp((x - T_CRACK) / .38);
        g.lineCap = 'round';
        rays.forEach(function (pts) { var n = Math.ceil(u2 * (pts.length - 1)); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j <= n; j++) g.lineTo(pts[j][0], pts[j][1]); g.strokeStyle = 'rgba(12,8,4,.75)'; g.lineWidth = 2.6; g.stroke(); g.save(); g.translate(1, -1); g.strokeStyle = 'rgba(248,255,250,.9)'; g.lineWidth = 1; g.stroke(); g.restore(); });
        var fl = g.createRadialGradient(P0[0], P0[1], 0, P0[0], P0[1], 16); fl.addColorStop(0, 'rgba(255,255,255,.9)'); fl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = fl; g.fillRect(P0[0] - 16, P0[1] - 16, 32, 32);
      } else {
        if (!broke) { broke = true; S.step(); stone(back.getContext('2d'), w.W, w.H, P0); root.classList.add(P + '-broken'); breakSound(); }
        var tt = x - T_BREAK;
        g.clearRect(0, 0, w.W, w.H);
        S.list.forEach(function (s) {
          var u = Math.max(0, tt - s.at), y = s.y + s.vy * u + 760 * u * u;
          if (y - 120 > w.H) return;
          var k = Math.max(.3, 1 + s.z * u), f = Math.cos(s.flip * u), sx = u ? (Math.abs(f) < .1 ? .1 : f) : 1;
          g.save(); g.translate(s.x + s.vx * u, y); g.rotate(s.spin * u); g.scale(k * sx, k);
          g.drawImage(s.s, -s.ox, -s.oy);
          var gl = u ? Math.pow(Math.max(0, Math.cos(s.flip * u * 2 + s.ph)), 14) : 0;
          if (gl > .08) { g.translate(-s.ox, -s.oy); path(g, s.p); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,228,' + (gl * .62).toFixed(2) + ')'; g.fill(); g.strokeStyle = 'rgba(255,255,255,' + gl.toFixed(2) + ')'; g.lineWidth = 1.6; g.stroke(); }
          g.restore();
        });
        S.bars.forEach(function (b) {
          var u = Math.max(0, tt - b.at), y = b.y + b.vy * u + 520 * u * u; if (y - 80 > w.H) return;
          g.save(); g.translate(b.x + b.vx * u, y); g.rotate(b.a + b.spin * u);
          var bend = b.bend * Math.min(1, u * 1.4);
          g.beginPath(); g.moveTo(-b.l, 0); g.quadraticCurveTo(0, bend, b.l, 0); g.strokeStyle = '#1f1d1a'; g.lineWidth = 3.8; g.stroke(); g.strokeStyle = 'rgba(180,176,160,.6)'; g.lineWidth = 1; g.stroke(); g.restore();
        });
        named.style.opacity = clamp((tt - .65) / .5);
      }
      if (x < T_OPEN) r.raf = requestAnimationFrame(frame);
    }
    frame();
    r.timers.push(setTimeout(function () { if (G === r) openPage(); }, T_OPEN * 1000));
  }

  var recto = null;
  function wire(a) {
    api = a; cap = $('caption'); recto = $('r');
    ['pl', 'pr'].forEach(function (s) { var c = $(s); c.width = 130 * K; c.height = 500 * K; });
    var m = $('mosaic'); m.width = MW * K; m.height = MH * K;
    var kc = $('keys'); kc.width = 620 * K; kc.height = 112 * K;
    paintPipes(0, 0); paintPipes(1, 0); paintKeys();
    knobs = [].slice.call(root.querySelectorAll('.' + P + '-knob'));
    knobs.forEach(function (b) { b.addEventListener('click', function () { pull(+b.getAttribute('data-i')); }); });
    var eb = $('ebony'), pressed = 0;
    function ready() { if (!G) { try { prepare(); } catch (x) {} } }
    eb.addEventListener('pointerenter', ready); eb.addEventListener('focus', ready);
    eb.addEventListener('pointerdown', function (ev) { if (ev.button || ev.pointerType !== 'mouse') return; pressed = Date.now(); start(); });
    eb.addEventListener('click', function (ev) { if (ev.detail && Date.now() - pressed < 1500) return; start(); });
    if (KPiece.sound && KPiece.sound.toggle) { var tg = KPiece.sound.toggle($('foot')); tg.addEventListener('click', function () { if (!KPiece.sound.on) hush(); }); }
    var back = function () { clearGlass(); $('ebony').classList.remove(P + '-out'); hush(); mark(cur); };
    window.addEventListener('pagehide', back); window.addEventListener('pageshow', back);
    if (window.IntersectionObserver) new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !root.offsetWidth) { if (G && !G.opened) clearGlass(); else if (playingI >= 0) hush(); } }).observe(root);   // only when the page itself is put away
    follow(0);
  }
  function proof(show, setPage) {   // for the proof pictures only
    var i = show.stop || 0;
    if (i) { setPage(2 * i); }
    if (show.keys) { keysDown = {}; show.keys.forEach(function (n) { keysDown[n] = 1; }); paintKeys(); }
    if (show.glass == null) return;
    load(i, function () { setTimeout(function () {
      var w = prepare(), t = show.glass, P0 = [w.W * .5, show.at || w.H * .5];
      var layer = document.createElement('div'); layer.className = P + '-glass'; layer.innerHTML = '<canvas class="' + P + '-behind"></canvas><p class="' + P + '-named" style="top:' + P0[1] + 'px">' + e(d.against.page) + '</p><canvas class="' + P + '-front"></canvas>';
      root.appendChild(layer); var cv = layer.children[2]; cv.width = layer.children[0].width = w.W; cv.height = layer.children[0].height = w.H; var g = cv.getContext('2d');
      if (!t) { g.drawImage(w.win, 0, 0); return; }
      var S = shards(w, P0).step(); stone(layer.children[0].getContext('2d'), w.W, w.H, P0); root.classList.add(P + '-broken');
      S.list.forEach(function (s) { var u = Math.max(0, t - s.at), k = Math.max(.3, 1 + s.z * u), f = Math.cos(s.flip * u), sx = u ? (Math.abs(f) < .1 ? .1 : f) : 1; g.save(); g.translate(s.x + s.vx * u, s.y + s.vy * u + 760 * u * u); g.rotate(s.spin * u); g.scale(k * sx, k); g.drawImage(s.s, -s.ox, -s.oy); g.restore(); });
      S.bars.forEach(function (b) { var u = Math.max(0, t - b.at); g.save(); g.translate(b.x + b.vx * u, b.y + b.vy * u + 520 * u * u); g.rotate(b.a + b.spin * u); g.beginPath(); g.moveTo(-b.l, 0); g.quadraticCurveTo(0, b.bend * Math.min(1, u * 1.4), b.l, 0); g.strokeStyle = '#1f1d1a'; g.lineWidth = 3.8; g.stroke(); g.restore(); });
      layer.children[1].style.opacity = t > .7 ? 1 : 0;
    }, 1200); });
  }
  return { top: top, bottom: bottom, wire: wire, follow: follow, proof: proof };
}

/* field-society: an old radio. The subjects of the field are the stations on its glass dial. The needle, the knob,
   the arrow keys and the names all tune it; between stations the neighbours' words are heard over one another.
   The left knob switches the set on: each station then plays one old recording (linked, not copied; see songs.md),
   with static and a heterodyne whistle between them. Silent until that knob is pressed. */
KPiece.kinds['field-society'] = function (root, d, t) {
  var P = 'fso', e = t.esc, S = d.stations, N = S.length, pos = d.show == null ? 0 : d.show, raf = 0;
  function link(page, text) { return '<a class="internal-link" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  root.className = 'kpc kpc-field-society';
  // the figure of the walnut, drawn once, the same every time
  var c = document.createElement('canvas'); c.width = 1000; c.height = 700;
  var x = c.getContext('2d'), s = 23; function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
  if (x) {
    for (var i = 0; i < 520; i++) {
      var y = r() * 760 - 30, a = 10 + r() * 26, f = .004 + r() * .004, ph = r() * .8;
      x.strokeStyle = r() < .68 ? 'rgba(14,6,2,' + (.08 + r() * .3) + ')' : 'rgba(198,128,72,' + (.03 + r() * .1) + ')'; x.lineWidth = .5 + r() * (r() < .1 ? 9 : 2);
      x.beginPath(); var from = r() * 500 - 100, len = 300 + r() * 900;
      for (var u = from; u < from + len; u += 16) x.lineTo(u, y + Math.sin(u * f + ph + y * .012) * a * .7 + Math.sin(u * .019 + y * .05) * 3);
      x.stroke();
    }
    root.style.setProperty('--walnut', 'url(' + c.toDataURL() + ')');
  }
  // the weave of the grille cloth: warp and weft in turn, with a gold thread now and then
  var w = document.createElement('canvas'); w.width = w.height = 96; var y_ = w.getContext('2d');
  if (y_) {
    y_.fillStyle = '#1c130b'; y_.fillRect(0, 0, 96, 96);
    for (var a_ = 0; a_ < 24; a_++) for (var b_ = 0; b_ < 24; b_++) {
      var over = (a_ + b_) % 2, gold = (over ? b_ : a_) % 8 === 3, lum = r() * 12;
      y_.fillStyle = gold ? 'rgb(' + (112 + lum | 0) + ',' + (86 + lum | 0) + ',' + (44 + lum / 2 | 0) + ')' : 'rgb(' + (62 + lum + over * 9 | 0) + ',' + (45 + lum + over * 6 | 0) + ',' + (27 + lum / 2 | 0) + ')';
      if (over) y_.fillRect(b_ * 4, a_ * 4 + 1, 4, 2.4); else y_.fillRect(b_ * 4 + 1, a_ * 4, 2.4, 4);
    }
    root.style.setProperty('--weave', 'url(' + w.toDataURL() + ')');
  }
  function x_(i) { return 12.5 + i * 75 / (N - 1); }
  // the fret over the speaker: a pointed window of three lights, cut from the same walnut
  var arch = 'M40 150V92C62 44 190 8 300 6C410 8 538 44 560 92V150Z',
    fret = '<svg class="' + P + '-fret" viewBox="0 0 600 160" aria-hidden="true"><defs><pattern id="fso-weave" patternUnits="userSpaceOnUse" width="34" height="34"><image width="34" height="34" href="' + (y_ ? w.toDataURL() : '') + '"/></pattern></defs>' +
      '<path fill="url(#fso-weave)" d="' + arch + '"/>' +
      '<g class="fso-bar"><path d="M205 150C205 96 182 62 146 45"/><path d="M205 150C205 92 246 40 300 6"/><path d="M395 150C395 96 418 62 454 45"/><path d="M395 150C395 92 354 40 300 6"/>' +
      '<path d="M40 112C90 70 150 78 205 118"/><path d="M560 112C510 70 450 78 395 118"/><path d="M205 118C232 74 368 74 395 118"/><circle cx="300" cy="60" r="21"/><path d="M300 39V81M279 60H321M300 81V150"/></g>' +
      '<path class="fso-rim" d="' + arch + '"/><circle class="fso-boss" cx="300" cy="60" r="6"/></svg>';
  function knobFace(cls, attrs, tag) { return '<' + tag + ' class="' + P + '-knob ' + cls + '" ' + attrs + '><i></i></' + tag + '>'; }
  root.innerHTML = '<div class="' + P + '-top"><p>' + link(d.up) + '</p><div class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</div><p class="' + P + '-rule">' + e(d.rule) + '</p></div>' +
    '<div class="' + P + '-case">' + fret +
      '<div class="' + P + '-bezel"><div class="' + P + '-glass"><div class="' + P + '-lamp" aria-hidden="true"></div><div class="' + P + '-scale" aria-hidden="true"></div>' +
        [55, 70, 90, 110, 130, 160].map(function (f, i) { return '<span class="' + P + '-kc" aria-hidden="true" style="left:' + (9 + i * 16.4).toFixed(1) + '%">' + f + '</span>'; }).join('') +
        S.map(function (st, i) { return '<button type="button" class="' + P + '-name" data-i="' + i + '" style="--x:' + x_(i).toFixed(2) + '%;--row:' + (i % 4) + '"><span>' + e(st.page) + '</span></button>'; }).join('') +
        '<div class="' + P + '-needle" aria-hidden="true"></div></div></div>' +
      '<p class="' + P + '-now" aria-live="polite"></p>' +
      '<div class="' + P + '-panel"><div class="' + P + '-ctl">' + knobFace(P + '-power', 'type="button" aria-pressed="false" aria-label="' + e(d.power) + '"', 'button') + '<span class="' + P + '-cap" aria-hidden="true">Off</span></div>' +
        '<div class="' + P + '-mid"><div class="' + P + '-meter" aria-hidden="true"><i></i></div><p class="' + P + '-hint">' + e(d.powerHint) + ' ' + e(d.hint) + '</p></div>' +
        '<div class="' + P + '-ctl">' + knobFace(P + '-tuner', 'tabindex="0" role="slider" aria-label="' + e(d.knob) + '" aria-valuemin="1" aria-valuemax="' + N + '"', 'div') + '<span class="' + P + '-cap" aria-hidden="true">' + e(d.knob) + '</span></div></div>' +
      '<div class="' + P + '-cloth"><div class="' + P + '-air">' + S.map(function (st) {
        return '<div class="' + P + '-st"><div class="' + P + '-head">' + link(st.page) + '</div>' + st.words.map(function (w) { return '<p>' + e(w) + '</p>'; }).join('') + '</div>'; }).join('') + '</div></div>' +
      '<div class="' + P + '-card"><div class="' + P + '-cardhead" role="heading" aria-level="2">' + e(d.card) + '</div><ol>' + S.map(function (st, i) {
        return '<li><button type="button" data-i="' + i + '"><b>' + e(st.page) + '</b><span>' + e(st.song.title) + ', ' + e(st.song.by) + ', ' + e(st.song.year) + '</span></button></li>'; }).join('') + '</ol></div>' +
    '</div>';
  var glass = root.querySelector('.' + P + '-glass'), needle = root.querySelector('.' + P + '-needle'), knob = root.querySelector('.' + P + '-tuner'),
    air = root.querySelectorAll('.' + P + '-st'), names = root.querySelectorAll('.' + P + '-name'),
    powerKnob = root.querySelector('.' + P + '-power'), nowLine = root.querySelector('.' + P + '-now'), meter = root.querySelector('.' + P + '-meter i'), cards = root.querySelectorAll('.' + P + '-card button');
  function paint() {
    var near = Math.round(pos), g = Math.min(1, Math.abs(pos - near) * 2);   // 0 on the station, 1 halfway between two
    air.forEach(function (el, i) {
      var w = Math.max(0, 1 - Math.abs(pos - i) / 1.5), me = i === near;
      var o = me ? 1 - .62 * g : w * g * .6;
      el.style.opacity = o.toFixed(3); el.style.visibility = o > .01 ? 'visible' : 'hidden';
      el.style.filter = g > .02 ? 'blur(' + (g * (me ? 1.1 : 2)).toFixed(2) + 'px)' : 'none';
      el.style.transform = g > .02 ? 'translate(' + ((i - pos) * 70).toFixed(1) + 'px,' + ((i % 2 ? -1 : 1) * 16 * g).toFixed(1) + 'px)' : 'none';
      el.style.pointerEvents = me && g < .5 ? '' : 'none';
    });
    needle.style.left = x_(pos) + '%';
    knob.firstChild.style.transform = 'rotate(' + (pos / (N - 1) * 300 - 150).toFixed(1) + 'deg)';
    knob.setAttribute('aria-valuenow', near + 1); knob.setAttribute('aria-valuetext', S[near].page);
    names.forEach(function (n, i) { n.classList.toggle(P + '-on', i === near && g < .5); n.setAttribute('aria-pressed', i === near); });
    cards.forEach(function (n, i) { if (i === near && g < .5) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); });
    hear();
  }
  /* ---------- the sound: nothing exists until the left knob is pressed ---------- */
  var live = false, vol = .7, cur = -1, ac = null, master, sg, wg, wosc, songG, hp, lp, el = null, plain = null, usePlain = false,
    failed = [], waiting = 0, blocked = false, playing = false, watch = 0, crackle = 0, home = null, lastMark = Math.round(pos);
  function click(o) { if (window.KPiece && KPiece.sound) KPiece.sound.hit(o); }
  function ramp(param, v, secs) { param.setTargetAtTime(v, ac.currentTime, secs || .06); }
  function build() {
    var A = window.AudioContext || window.webkitAudioContext; if (ac || !A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    var buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), ch = buf.getChannelData(0), slow = 0;
    for (var i = 0; i < ch.length; i++) { slow = slow * .96 + (Math.random() * 2 - 1) * .04; ch[i] = (Math.random() * 2 - 1) * .7 + slow * 3; }
    var src = ac.createBufferSource(), band = ac.createBiquadFilter(); src.buffer = buf; src.loop = true;
    band.type = 'bandpass'; band.frequency.value = 1700; band.Q.value = .5;
    sg = ac.createGain(); sg.gain.value = 0; src.connect(band); band.connect(sg); sg.connect(master); src.start();
    wosc = ac.createOscillator(); wg = ac.createGain(); wg.gain.value = 0; wosc.connect(wg); wg.connect(master); wosc.start();
    hp = ac.createBiquadFilter(); hp.type = 'highpass'; lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    songG = ac.createGain(); songG.gain.value = 0; hp.connect(lp); lp.connect(songG); songG.connect(master);
  }
  // one element for the whole set; it goes through the filters when the other site allows it, and plays plainly when it does not
  function player(cross) {
    var a = new Audio(); a.preload = 'auto';
    if (cross) { a.crossOrigin = 'anonymous'; try { ac.createMediaElementSource(a).connect(hp); } catch (z) { a.removeAttribute('crossorigin'); } }
    a.addEventListener('loadedmetadata', function () { a.currentTime = first(+a.dataset.i); });      // straight to the part people know
    a.addEventListener('ended', function () { if (live && a === active()) { a.currentTime = first(+a.dataset.i); a.play(); } });
    a.addEventListener('playing', function () { if (a === active()) { playing = true; paint(); } });
    a.addEventListener('error', function () {
      if (a !== active() || cur < 0 || !a.getAttribute('src')) return;
      var i = cur;
      if (a === el) { usePlain = true; a.removeAttribute('src'); cur = -1; cue(i); }        // try the same record without the filters
      else { failed[i] = true; usePlain = false; playing = false; paint(); }
    });
    return a;
  }
  function first(i) { return S[i] && S[i].song.from || 0; }
  function active() { return usePlain ? plain : el; }
  function cue(i) {
    clearTimeout(waiting);
    if (!live || i === cur) return;
    var a = active();
    if (el) el.pause(); if (plain) plain.pause();
    if (usePlain && a === plain && plain && plain.dataset.i !== String(i)) usePlain = false;   // each record gets the filtered path first
    cur = i; playing = false; blocked = false;
    if (failed[i]) return;
    if (usePlain) a = plain || (plain = player(false)); else a = el || (el = player(true));
    a.dataset.i = i; a.src = S[i].song.file; a.volume = 0;
    var p = a.play(); if (p && p.catch) p.catch(function (x) { if (x && x.name === 'NotAllowedError') { blocked = true; paint(); } });
  }
  function line(i, state) {
    var s = S[i].song, a = '<a class="external-link" href="' + e(s.page) + '" target="_blank" rel="noopener">' + e(s.title) + '</a>',
      by = ' \u00b7 ' + e(s.by) + (s.year ? ', ' + e(s.year) : '') + (s.label ? ', ' + e(s.label) : '') + (s.credit ? ' (' + e(s.credit) + ')' : '');
    return state === 'off' ? 'The set is off. On this station: ' + a + by : state === 'between' ? 'Between stations: static' :
      state === 'failed' ? 'This record would not load, soft static only: ' + a + by : state === 'blocked' ? 'Switch the set off and on again to hear ' + a + by :
      (state === 'wait' ? 'Warming up: ' : 'Playing: ') + a + by;
  }
  var said = '';
  function hear() {
    if (!nowLine) return;
    var near = Math.round(pos), off = Math.abs(pos - near);
    var g = off <= .12 ? 1 : Math.pow(Math.max(0, 1 - (off - .12) / .38), 1.6);   // how much of the record comes through
    if (live && near !== lastMark) { lastMark = near; click({ noise: 1, f: 3600, q: 2, gain: .09, decay: .012 }); }
    if (live && cur !== goal) { clearTimeout(waiting); waiting = setTimeout(function () { cue(goal); paint(); }, 90); }   // goal: where the needle is bound
    var have = live && cur >= 0 ? (function () { var f = Math.abs(pos - cur); return f <= .12 ? 1 : Math.pow(Math.max(0, 1 - (f - .12) / .38), 1.6); })() : 0;
    var broken = live && cur >= 0 && failed[cur];
    if (live && ac) {
      ramp(sg.gain, broken && off < .2 ? .01 : .0015 + .03 * (1 - g));
      wosc.frequency.setTargetAtTime(90 + Math.min(.5, off) * 2600, ac.currentTime, .03);
      ramp(wg.gain, .008 * Math.sin(Math.PI * Math.min(1, off / .5)), .05);
      hp.frequency.value = off <= .12 ? 60 : 380; lp.frequency.value = off <= .12 ? 9000 : 2600;
      ramp(songG.gain, usePlain ? 0 : have * .9 * (cur >= 0 && S[cur].song.gain || 1), .04);
    }
    var a = active(); if (a) a.volume = usePlain ? have * vol : 1;
    var state = !live ? 'off' : g < .12 ? 'between' : failed[near] ? 'failed' : blocked ? 'blocked' : (cur === near && playing) ? 'on' : 'wait';
    var html = line(near, state); if (html !== said) { said = html; nowLine.innerHTML = html; }
    meter.style.transform = 'rotate(' + (live ? -48 + (broken ? 0 : g) * 92 : -52).toFixed(1) + 'deg)';
  }
  function turned() {
    powerKnob.firstChild.style.transform = 'rotate(' + (live ? -100 + vol * 240 : -150).toFixed(0) + 'deg)';
    powerKnob.setAttribute('aria-pressed', live);
    powerKnob.nextSibling.textContent = live ? 'Volume ' + Math.round(vol * 100) : 'Off';
    root.classList.toggle(P + '-live', live);
    if (live && ac) ramp(master.gain, vol, .04);
  }
  function power(want) {
    if (want === live) return;
    if (want) {
      if (KPiece.radioOff) KPiece.radioOff();
      live = true; KPiece.radioOff = function () { power(false); };
      click({ noise: 1, f: 2200, q: 2, gain: .55, decay: .022 }); click({ f: 170, to: 80, gain: .4, decay: .07 });
      build(); if (ac && ac.state === 'suspended') ac.resume();
      cur = -1; turned(); cue(Math.round(pos)); lastMark = Math.round(pos); paint();
      home = whereAmI(); watch = setInterval(function () { if (gone()) power(false); }, 500);
      crackle = setInterval(function () {
        var far = Math.abs(pos - Math.round(pos));
        if (Math.random() < .01 + far * .4) click({ noise: 1, f: 900 + Math.random() * 4000, q: 1.5, gain: (.006 + far * .04) * vol, decay: .008 + Math.random() * .02 });
      }, 130);
    } else {
      live = false; clearTimeout(waiting); clearInterval(watch); clearInterval(crackle);
      if (el) el.pause(); if (plain) plain.pause(); cur = -1; playing = false; usePlain = false;
      if (window.KPiece && KPiece.sound) KPiece.sound.stop();
      click({ noise: 1, f: 1500, q: 2, gain: .45, decay: .022 });
      if (ac) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.value = 0; sg.gain.value = 0; wg.gain.value = 0; songG.gain.value = 0; ac.suspend(); }
      turned(); paint();
    }
  }
  // leaving the page stops the set. Obsidian takes far parts of a long note out while scrolling, so there the file is watched instead
  function whereAmI() {
    var found = null, w = window.app && window.app.workspace;
    if (w && w.iterateAllLeaves) w.iterateAllLeaves(function (l) { if (!found && l.view && l.view.containerEl && l.view.containerEl.contains(root)) found = { leaf: l, file: l.view.file && l.view.file.path }; });
    return found;
  }
  function gone() {
    if (!home) return !root.isConnected;
    var v = home.leaf.view, box = v && v.containerEl;
    return !box || !box.isConnected || !box.getClientRects().length || (v.file && v.file.path) !== home.file;
  }
  window.addEventListener('pagehide', function () { power(false); });
  // the left knob: press for on and off, turn or draw up and down for loudness
  var grip = null, dragged = false;
  powerKnob.addEventListener('pointerdown', function (ev) { grip = { y: ev.clientY, x: ev.clientX, v: vol }; dragged = false; try { powerKnob.setPointerCapture(ev.pointerId); } catch (z) {} });
  powerKnob.addEventListener('pointermove', function (ev) {
    if (!grip || !live) return;
    var by = (grip.y - ev.clientY) + (ev.clientX - grip.x); if (!dragged && Math.abs(by) < 5) return;
    dragged = true; vol = Math.max(.05, Math.min(1, grip.v + by / 160)); turned(); hear();
  });
  ['pointerup', 'pointercancel'].forEach(function (k) { powerKnob.addEventListener(k, function () { grip = null; }); });
  powerKnob.addEventListener('click', function (ev) { ev.stopPropagation(); if (dragged) { dragged = false; return; } power(!live); });
  powerKnob.addEventListener('keydown', function (ev) {
    var up = ev.key === 'ArrowUp' || ev.key === 'ArrowRight', down = ev.key === 'ArrowDown' || ev.key === 'ArrowLeft';
    if ((!up && !down) || !live) return;
    ev.preventDefault(); ev.stopPropagation(); vol = Math.max(.05, Math.min(1, vol + (up ? .1 : -.1))); turned(); hear();
  });

  var goal = Math.round(pos), late = 0;
  function set(p) { clearTimeout(late); cancelAnimationFrame(raf); pos = Math.max(0, Math.min(N - 1, p)); goal = Math.round(pos); paint(); }
  function tune(i) {
    i = Math.max(0, Math.min(N - 1, i)); cancelAnimationFrame(raf); goal = i;
    if (t.calm) { pos = i; cue(i); paint(); return; }
    cue(i);
    var from = pos, ms = 260 + Math.min(5, Math.abs(i - from)) * 80, t0 = null;
    raf = requestAnimationFrame(function step(now) {
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / ms), q = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      pos = from + (i - from) * q; paint(); if (k < 1) raf = requestAnimationFrame(step);
    });
    // should the browser stop drawing frames, the needle still arrives
    clearTimeout(late); late = setTimeout(function () { if (goal === i && pos !== i) { cancelAnimationFrame(raf); pos = i; paint(); } }, ms + 250);
  }
  // the needle: drag anywhere on the glass
  var drag = null;
  function atX(ev) { var b = glass.getBoundingClientRect(); return ((ev.clientX - b.left) / b.width * 100 - 12.5) / 75 * (N - 1); }
  glass.addEventListener('pointerdown', function (ev) { drag = { x: ev.clientX, moved: false }; });
  glass.addEventListener('pointermove', function (ev) {
    if (!drag || !ev.buttons) return;
    if (!drag.moved && Math.abs(ev.clientX - drag.x) < 5) return;
    drag.moved = true; try { glass.setPointerCapture(ev.pointerId); } catch (z) {} set(atX(ev));
  });
  function drop(ev) { if (!drag) return; var m = drag.moved; drag = null; if (m) tune(Math.round(pos)); else if (ev.type === 'pointerup' && !ev.target.closest('button')) tune(Math.round(atX(ev))); }
  glass.addEventListener('pointerup', drop); glass.addEventListener('pointercancel', drop);
  // the knob: turn it about its own centre
  var turn = null;
  function angle(ev) { var b = knob.getBoundingClientRect(); return Math.atan2(ev.clientY - b.top - b.height / 2, ev.clientX - b.left - b.width / 2) * 180 / Math.PI; }
  knob.addEventListener('pointerdown', function (ev) { ev.preventDefault(); knob.focus({ preventScroll: true }); cancelAnimationFrame(raf); turn = angle(ev); try { knob.setPointerCapture(ev.pointerId); } catch (z) {} });
  knob.addEventListener('pointermove', function (ev) {
    if (turn === null) return; var a = angle(ev), by = ((a - turn + 540) % 360) - 180; turn = a; set(pos + by / 300 * (N - 1));
  });
  ['pointerup', 'pointercancel'].forEach(function (k) { knob.addEventListener(k, function () { if (turn !== null) { turn = null; tune(Math.round(pos)); } }); });
  root.addEventListener('keydown', function (ev) {
    if (ev.target.closest('a') || ev.target === powerKnob) return;
    var k = ev.key, n = k === 'ArrowRight' || k === 'ArrowUp' ? goal + 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? goal - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : null;
    if (n != null) { ev.preventDefault(); ev.stopPropagation(); tune(n); }
  });
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link'), b = ev.target.closest('[data-i]');
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); }
    else if (b) {   // a name already in tune opens its page
      var i = +b.getAttribute('data-i');
      if (b.classList.contains(P + '-name') && i === goal && Math.abs(pos - i) < .01) air[i].querySelector('a').click(); else tune(i);
    }
  });
  // wider than the reading column: up to 1060, centred on the pane
  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1060, view.clientWidth - 24)));
    root.style.width = w + 'px'; root.style.maxWidth = 'none';
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + 'px';
  }
  var watched = false;
  function fit() { widen(); var view = root.closest('.markdown-preview-view'); if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(view); } }
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(root);
  turned(); paint(); fit();
};

/* a deck of eighty-column punched cards, one for each main subject. Titles are punched in the IBM 029 character set;
   feeding a card runs it under the reader column by column and prints its sentences on fanfold paper. */
KPiece.kinds["field-technology"] = function (root, d, t) {
  var e = t.esc, C = d.cards, cur = d.at || 0, timer = 0, CW = 87, X0 = 251, Y0 = 250, RH = 250, ROWS = [12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  root.className = "kpc kpc-field-technology";
  // IBM 029: a zone row and a digit row for letters, one row for digits, two or three for marks
  function code(c) {
    var i;
    if (c >= "0" && c <= "9") return [+c];
    if ((i = "ABCDEFGHI".indexOf(c)) >= 0) return [12, i + 1];
    if ((i = "JKLMNOPQR".indexOf(c)) >= 0) return [11, i + 1];
    if ((i = "STUVWXYZ".indexOf(c)) >= 0) return [0, i + 2];
    return { " ": [], "&": [12], "-": [11], "/": [0, 1], ",": [0, 3, 8], ".": [12, 3, 8], "'": [5, 8] }[c];
  }
  function cx(i) { return X0 + i * CW; }
  function holes(title, rows) {
    var o = "";
    title.split("").forEach(function (c, i) {
      (code(c) || []).forEach(function (r) { var k = ROWS.indexOf(r); if (k < rows) o += '<rect class="kft-hole" x="' + (cx(i) - 29) + '" y="' + (Y0 + k * RH - 64) + '" width="58" height="128" rx="6"/>'; });
    });
    return o;
  }
  function link(n, cls, inner) { return '<a class="internal-link ' + cls + '" data-href="' + e(n) + '" href="' + e(n) + '" aria-label="' + e(n) + '">' + inner + "</a>"; }
  function printed(title) {
    return title.split(" ").map(function (w, j, a) {
      var at = a.slice(0, j).join(" ").length + (j ? 1 : 0);
      return '<span class="kft-w">' + w.split("").map(function (c, i) { return '<i style="left:' + ((cx(at + i)) / 73.75).toFixed(3) + '%">' + e(c) + "</i>"; }).join("") + "</span>";
    }).join(" ");
  }
  var digits = "", nums = "";
  for (var r = 2; r < 12; r++) for (var c = 0; c < 80; c++) digits += '<text x="' + cx(c) + '" y="' + (Y0 + r * RH + 44) + '">' + ROWS[r] + "</text>";
  for (var n = 0; n < 80; n++) nums += '<text x="' + cx(n) + '" y="' + (Y0 + 2.5 * RH + 25) + '">' + (n + 1) + '</text><text x="' + cx(n) + '" y="' + 3185 + '">' + (n + 1) + "</text>";
  root.innerHTML =
    '<div class="kft-plate"><div><div class="kft-name">' + e(d.title) + '</div><p>' + e(d.lead) + '</p></div><button type="button" class="kft-feed">Feed next card</button></div>' +
    '<ol class="kft-deck" aria-label="The deck">' + C.map(function (k, i) {
      return '<li style="--j:' + [0, 5, -3, 3, -5, 1, 4, -4, 2, -2, 0][i % 11] + 'px"><div class="kft-strip" data-i="' + i + '"><svg viewBox="0 0 7375 340" preserveAspectRatio="none" aria-hidden="true">' + holes(k.punch, 1) + "</svg>" +
        link(k.name, "kft-title", printed(k.punch)) + '<button type="button" class="kft-read" data-i="' + i + '" aria-label="Read the card ' + e(k.name) + '">read</button></div></li>';
    }).join("") + "</ol>" +
    '<div class="kft-reader"><div class="kft-bed"><div class="kft-track"><svg class="kft-card" viewBox="0 0 7375 3250" role="img" aria-label="Punched card"></svg></div></div>' +
    '<div class="kft-readout" aria-hidden="true"><span class="kft-col"></span><span class="kft-rows"></span><span class="kft-letters"></span></div></div>' +
    '<div class="kft-paper" aria-live="polite"></div>';
  var card = root.querySelector(".kft-card"), track = root.querySelector(".kft-track"), bed = root.querySelector(".kft-bed"), paper = root.querySelector(".kft-paper");
  var colEl = root.querySelector(".kft-col"), rowEl = root.querySelector(".kft-rows"), letEl = root.querySelector(".kft-letters");
  function draw(k) {
    card.setAttribute("aria-label", "Punched card reading " + k.name);
    card.innerHTML = '<path class="kft-stock" d="M250,0H7300Q7375,0 7375,75V3175Q7375,3250 7300,3250H75Q0,3250 0,3175V290Z"/>' +
      '<g class="kft-digits">' + digits + '</g><g class="kft-nums">' + nums + '</g><rect class="kft-beam" x="0" y="0" width="87" height="3250"/>' +
      '<g>' + holes(k.punch, 12) + '</g><g class="kft-print">' + k.punch.split("").map(function (c, i) { return '<text x="' + cx(i) + '" y="140">' + e(c) + "</text>"; }).join("") + "</g>";
  }
  // the column under the reader; the card slides so that it stays in sight where the card is wider than the bed
  function at(k, i) {
    var beam = card.querySelector(".kft-beam"), c = k.punch.charAt(i);
    beam.setAttribute("x", cx(i) - 43.5);
    card.querySelectorAll(".kft-print text").forEach(function (x, j) { x.classList.toggle("on", j === i); });
    colEl.textContent = "Column " + (i < 9 ? "0" : "") + (i + 1);
    rowEl.textContent = c === " " ? "no punch" : "punched " + code(c).join(" · ");
    letEl.textContent = k.punch.slice(0, i + 1);
    var w = bed.clientWidth, cw = track.offsetWidth, x = cx(i) / 7375 * cw;
    track.style.transform = "translateX(" + -Math.max(0, Math.min(cw - w, x - w * .7)) + "px)";
  }
  function print(k, shown) {
    paper.innerHTML = '<div class="kft-head">' + link(k.name, "kft-ptitle", e(k.name)) + "</div>" +
      k.say.map(function (s, i) { return "<p" + (i < shown ? "" : ' class="kft-wait"') + ">" + e(s) + "</p>"; }).join("");
  }
  function mark() {
    root.querySelectorAll(".kft-strip").forEach(function (s, i) { s.classList.toggle("in", i === cur); });
    root.querySelectorAll(".kft-read").forEach(function (b, i) { b.setAttribute("aria-pressed", i === cur); b.textContent = i === cur ? "in reader" : "read"; });
  }
  // sound: struck and rubbed things, made on the spot; only 8 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 8) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1.6 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  // one column under the reader: brushes through the holes clack, a blank column only ticks along
  function column_(c) {
    var n = (code(c) || []).length;
    if (!n) return rub(0, 3100, 4, .05, .008);
    rub(0, 1850, 2, .13 + .04 * n, .016); ring(0, 215, .06, .028, 160); rub(.007, 3600, 4, .07, .008);
  }
  function printLine(s) { var n = Math.max(3, Math.min(6, Math.round(s.length / 18))); for (var i = 0; i < n; i++) rub(i * .022, 2500, 2.5, .08, .009); ring(n * .022, 240, .05, .03); }
  function feed(i, still) {
    clearTimeout(timer); cur = (i + C.length) % C.length; var k = C[cur], len = k.punch.length, p = 0, s = 0;
    draw(k); mark(); track.style.transform = "none";
    if (!still && t.calm) { rub(0, 1600, 1.6, .2, .03); ring(0, 180, .08, .05, 130); }
    if (still || t.calm) { print(k, k.say.length); at(k, len - 1); if (still) track.style.transform = "none"; return; }
    print(k, 0); card.classList.remove("kft-in"); void card.getBoundingClientRect(); card.classList.add("kft-in");
    // card stock drawn along the steel bed and stopped at the rollers
    rub(0, 2700, .8, .13, .25, "bandpass", 1500, .06); rub(0, 380, .7, .1, .18, "lowpass", 0, .05); rub(.29, 1300, 2, .2, .028); ring(.29, 170, .12, .06, 120);
    function column() { at(k, p); column_(k.punch.charAt(p)); if (++p < len) timer = setTimeout(column, 55); else timer = setTimeout(line, 180); }
    function line() { var q = paper.querySelector("p.kft-wait"); if (q) { q.classList.remove("kft-wait"); printLine(q.textContent); timer = setTimeout(line, 380); } }
    timer = setTimeout(column, 320);
  }
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); } return; }
    if (ev.target.closest(".kft-feed")) return feed(cur + 1);
    var s = ev.target.closest("[data-i]"); if (s) feed(+s.dataset.i);
  });
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none";
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) new ResizeObserver(widen).observe(root.parentElement);
  widen(); feed(cur, true);
  if (snd) snd.toggle(root);
};

/* field-war: a long wall of dark polished stone, walked along sideways. One slab for each subject; the names
   of all ten run along the foot, with a mark for where the reader stands. */
KPiece.kinds["field-war"] = function (root, d, t) {
  var e = t.esc;
  function link(page, words) { return '<a class="internal-link" href="' + e(page) + '" data-href="' + e(page) + '">' + e(words || page) + "</a>"; }
  root.className = "kpc kpc-field-war";
  root.innerHTML = '<div class="ww-walk" tabindex="0" role="region" aria-label="' + e(d.title) + ', the wall. Left and right arrows walk along it."><div class="ww-wall">' +
    '<div class="ww-slab ww-first"><p class="ww-up">' + link(d.up) + '</p><p class="ww-title" role="heading" aria-level="1">' + e(d.title) + "</p><p>" + e(d.line) + "</p><p>" + e(d.more) + '</p><p class="ww-how" aria-hidden="true">Drag along the wall, or use ← →</p></div>' +
    d.slabs.map(function (s) {
      // dated events stand in two rows, so a long record makes a wider slab and never a taller wall
      return '<div class="ww-slab" style="--c:' + Math.max(2, Math.ceil(s.events.length / 2)) + '"><p class="ww-head" role="heading" aria-level="2">' + link(s.page) + '</p><div class="ww-say">' + s.say.map(function (x) { return "<p>" + e(x) + "</p>"; }).join("") + '</div><ol class="ww-events">' +
        s.events.map(function (v) { return '<li><b>' + e(v.year) + "</b><p>" + e(v.words) + "</p>" + (v.page ? '<p class="ww-to">' + link(v.page) + "</p>" : "") + "</li>"; }).join("") + "</ol></div>";
    }).join("") +
    '</div></div><div class="ww-ground" aria-hidden="true"></div><nav class="ww-foot" aria-label="Along the wall"><div class="ww-line" aria-hidden="true"><i></i></div>' +
    d.slabs.map(function (s, i) { return '<button type="button" class="ww-name" data-i="' + (i + 1) + '">' + e(s.page).replace("itarianism", "itarian\u00adism") + "</button>"; }).join("") + "</nav>";

  var walk = root.querySelector(".ww-walk"), slabs = root.querySelectorAll(".ww-slab"), names = root.querySelectorAll(".ww-name"), thumb = root.querySelector(".ww-line i");
  // a long record takes more width until it stands no higher than the rest, so no slab leaves the others blank below
  function level() {
    if (root.clientWidth <= 620) return;
    for (var i = 1; i < slabs.length; i++) {
      var s = slabs[i], last = s.lastElementChild, n = last.children.length, c = Math.max(2, Math.ceil(n / 2));
      for (s.style.setProperty("--c", c); c < n && last.offsetTop + last.offsetHeight > 800; ) s.style.setProperty("--c", ++c);
    }
  }
  function start(i) { return slabs[i].offsetLeft - slabs[0].offsetLeft; }
  // where the reader stands, counted in slabs, so the mark runs under the matching name
  function place(x) {
    for (var i = slabs.length - 1; i > 0 && start(i) > x + 1; i--);
    return i + (x - start(i)) / slabs[i].offsetWidth;
  }
  function mark() {
    var x = walk.scrollLeft, a = place(x), b = place(x + walk.clientWidth), n = names.length;
    var from = Math.max(0, a - 1), to = Math.min(n, Math.max(0, b - 1));
    // where one slab fills the view, the wall is as tall as that slab
    var cur = slabs[Math.round(Math.min(slabs.length - 1, a))];
    walk.style.height = root.clientWidth <= 620 ? cur.offsetHeight + 4 + "px" : "";
    // the light on the polish stays with the reader, so it travels across the stone as one walks
    if (!t.calm) walk.style.setProperty("--lx", Math.round(46 + 34 * Math.sin(x / 620)) + "%");
    thumb.style.left = from / n * 100 + "%"; thumb.style.width = (to - from) / n * 100 + "%";
    names.forEach(function (el, i) { var seen = Math.min(to, i + 1) - Math.max(from, i); el.classList.toggle("ww-here", seen > .55); });
  }
  // sound: struck and rubbed things, made on the spot; only 6 at once, each a little different
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var now = performance.now() / 1000, a = now + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > now; });
    if (ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 6) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 1 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  // one footfall on polished stone for each stride of wall gone by; only after a press, a drag or a key, not the wheel
  var live = false, trod = 0, stepped = 0, foot = 0;
  function stride() {
    var x = walk.scrollLeft, gone = Math.abs(x - trod), now = performance.now();
    if (!live) { trod = x; return; }
    if (gone < 110 || now - stepped < 170) return;
    var hard = Math.min(1.25, .7 + gone / Math.max(1, now - stepped) / 6), f = (foot ^= 1) ? 1 : .9;
    trod = x; stepped = now;
    rub(0, 1900 * f, 1.5, .17 * hard, .022); ring(0, 115 * f, .13 * hard, .05, 75); rub(0, 420 * f, 1, .14 * hard, .045, "lowpass");
    rub(.035, 3400 * f, 1.2, .05 * hard, .03);
  }
  function wakeUp() { live = true; trod = walk.scrollLeft; if (snd) snd.warm(); }
  function to(x, now) { walk.scrollTo({ left: x, behavior: now || t.calm ? "auto" : "smooth" }); if (now || t.calm) mark(); }
  // to the next slab's edge; inside a slab wider than the view, most of a view at a time
  function step(by) {
    var x = walk.scrollLeft, i = 0, far = walk.clientWidth * .8;
    if (by > 0) { while (i < slabs.length - 1 && start(i) <= x + 8) i++; } else { i = slabs.length - 1; while (i > 0 && start(i) >= x - 8) i--; }
    var at = start(i);
    if (by > 0 ? at <= x + 8 || at - x > far * 1.3 : x - at > far * 1.3) at = x + by * far;
    to(at);
  }
  walk.addEventListener("scroll", function () { mark(); stride(); }, { passive: true });
  walk.addEventListener("wheel", function () { live = false; }, { passive: true });
  walk.addEventListener("pointerdown", wakeUp); root.querySelector(".ww-foot").addEventListener("pointerdown", wakeUp);
  root.addEventListener("keydown", wakeUp, true);
  walk.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowRight") step(1); else if (ev.key === "ArrowLeft") step(-1); else if (ev.key === "Home") to(0); else if (ev.key === "End") to(walk.scrollWidth); else return;
    ev.preventDefault();
  });
  var held = null, dragged = false;
  walk.addEventListener("pointerdown", function (ev) { dragged = false; if (ev.pointerType === "mouse" && !ev.button) held = { x: ev.clientX, s: walk.scrollLeft }; });
  addEventListener("pointermove", function (ev) {
    if (!held) return;
    if (!ev.buttons) { held = null; walk.classList.remove("ww-drag"); return; }
    var dx = ev.clientX - held.x; if (Math.abs(dx) > 5) { dragged = true; walk.classList.add("ww-drag"); walk.focus({ preventScroll: true }); }
    if (dragged) walk.scrollLeft = held.s - dx;
  });
  addEventListener("pointerup", function () { held = null; walk.classList.remove("ww-drag"); });
  walk.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
  root.addEventListener("click", function (ev) {
    if (dragged) { dragged = false; ev.preventDefault(); ev.stopPropagation(); return; }
    var a = ev.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); return; }
    var b = ev.target.closest(".ww-name"); if (b) to(start(+b.dataset.i));
  });
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) { var watched = false, fit = function () { widen(); level(); mark(); var v = root.closest(".markdown-preview-view"); if (v && !watched) { watched = true; new ResizeObserver(fit).observe(v); } }; new ResizeObserver(fit).observe(root); fit(); }
  level(); mark();
  if (snd) snd.toggle(root.querySelector('.ww-foot'));
};

/* field-work: a brass cash register. Each subject is a key on a stem. A key pressed goes down, its flag jumps up
   behind the glass, the drawer runs out and the account prints on a paper receipt. */
KPiece.kinds["field-work"] = function (root, d, t) {
  var e = t.esc, A = d.accounts, N = A.length, at = 0;
  function link(page, words) { return '<a class="internal-link" href="' + e(page) + '" data-href="' + e(page) + '">' + e(words || page) + "</a>"; }

  // ---- materials: every relief is a height map, drawn once and lit from the upper left ----
  var seed = 41; function r() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function cv(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function noise(x, y, px, py) {
    function h(a, b) { if (px) a = (a % px + px) % px; if (py) b = (b % py + py) % py; var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
    var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
  }
  function heights(w, h, src, blur, wrap) {   // the red channel of src, softened; a tile is softened across its own seam
    var c = cv(w, h), x = c.getContext("2d");
    if (blur) x.filter = "blur(" + blur + "px)";
    for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) if (wrap || (!i && !j)) x.drawImage(src, i * w, j * h);
    var p = x.getImageData(0, 0, w, h).data, o = new Float32Array(w * h);
    for (var k = 0; k < o.length; k++) o[k] = p[k * 4] / 255;
    return o;
  }
  // draw: white is high, black is low. cut: what is filled there is pierced right through
  function relief(w, h, draw, o) {
    o = o || {};
    var m = cv(w, h), g = m.getContext("2d"); if (!g) return "none";
    g.fillStyle = "#333"; g.fillRect(0, 0, w, h); draw(g);
    var near = heights(w, h, m, 1.1, o.wrap), round = heights(w, h, m, 3.5, o.wrap), wide = heights(w, h, m, 9, o.wrap), cut = null;
    if (o.cut) { var q = cv(w, h), z = q.getContext("2d"); z.fillStyle = "#000"; z.fillRect(0, 0, w, h); z.fillStyle = z.strokeStyle = "#fff"; o.cut(z); cut = heights(w, h, q, .7, o.wrap); }
    var H = new Float32Array(w * h), k;
    for (k = 0; k < H.length; k++) H[k] = near[k] * .55 + round[k] * .45;
    var out = cv(w, h), x = out.getContext("2d"), im = x.createImageData(w, h), p = im.data, base = o.col || [176, 136, 70], dark = o.dark || 1;
    function at_(i, j) { if (o.wrap) { i = (i + w) % w; j = (j + h) % h; } else { i = i < 0 ? 0 : i >= w ? w - 1 : i; j = j < 0 ? 0 : j >= h ? h - 1 : j; } return H[j * w + i]; }
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      k = j * w + i;
      var nx = (at_(i - 1, j) - at_(i + 1, j)) * 4.2, ny = (at_(i, j - 1) - at_(i, j + 1)) * 4.2, l = Math.sqrt(nx * nx + ny * ny + 1);
      nx /= l; ny /= l; var nz = 1 / l;
      var lam = Math.max(0, -nx * -.52 + -ny * -.64 + nz * .57); lam = Math.max(0, nx * -.52 + ny * -.64 + nz * .57);
      var spec = Math.pow(Math.max(0, nx * -.29 + ny * -.36 + nz * .886), 22);
      var hollow = Math.max(0, Math.min(1, (wide[k] - H[k]) * 4.5 + (.34 - H[k]) * 1.2));
      var pat = noise(i / 37, j / 37, o.wrap ? Math.round(w / 37) : 0, o.wrap ? Math.round(h / 37) : 0), grain = noise(i / 2.3, j / 2.3);
      var tone = (.3 + .86 * lam + (grain - .5) * .13 - (pat - .5) * .22) * dark;
      var a = cut ? 255 * (1 - cut[k]) : 255;
      var edge = cut ? Math.max(0, Math.min(1, cut[k] * 2)) : 0;
      var R = base[0] * tone + spec * 96, G = base[1] * tone + spec * 82, B = base[2] * tone + spec * 52;
      // the hollows keep their brown tarnish: brass is only bright where hands and cloth reach
      var tar = hollow * .82 + Math.max(0, pat - .62) * .7 + edge * .5;
      p[k * 4] = R * (1 - tar) + 34 * tar; p[k * 4 + 1] = G * (1 - tar) + 27 * tar; p[k * 4 + 2] = B * (1 - tar) + 15 * tar; p[k * 4 + 3] = a;
    }
    x.putImageData(im, 0, 0); return "url(" + out.toDataURL() + ")";
  }
  function grey(v) { return "rgb(" + v + "," + v + "," + v + ")"; }
  function dome(g, x, y, rx, ry, top, foot, turn) {
    g.save(); g.translate(x, y); g.rotate(turn || 0); g.scale(rx, ry);
    var f = g.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, grey(top)); f.addColorStop(.7, grey(Math.round(top * .8 + foot * .2))); f.addColorStop(1, grey(foot));
    g.fillStyle = f; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  }
  function beads(g, x0, x1, y, rad) { for (var x = x0 + rad; x < x1; x += rad * 2 + 1) dome(g, x, y, rad, rad, 255, 70); }
  function rosette(g, x, y, R, n) {
    for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; dome(g, x + Math.cos(a) * R * .56, y + Math.sin(a) * R * .56, R * .46, R * .24, 215, 60, a); }
    dome(g, x, y, R * .34, R * .34, 255, 110); dome(g, x, y, R * .12, R * .12, 90, 200);
  }
  // an acanthus scroll: a tapering spiral with leaves breaking from its back
  function scroll(g, x, y, R, dir, flip) {
    var pts = [], i;
    for (i = 0; i <= 60; i++) { var u = i / 60, a = Math.PI * .5 + u * Math.PI * 3.1, rr = R * (1 - u * .82); pts.push([x + dir * Math.cos(a) * rr, y + flip * Math.sin(a) * rr, (1 - u) * R * .2 + 2, a]); }
    for (i = 4; i < 34; i += 6) { var p = pts[i], an = Math.atan2(p[1] - y, p[0] - x); dome(g, p[0] + Math.cos(an) * p[2], p[1] + Math.sin(an) * p[2], p[2] * 1.5, p[2] * .62, 205, 55, an + dir * flip * .75); }
    pts.forEach(function (p) { dome(g, p[0], p[1], p[2] * .72, p[2] * .72, 232, 96); });
    var q = pts[60]; dome(g, q[0], q[1], R * .14, R * .14, 255, 90);
  }
  function rail(g, y, w, th, x0) { var f = g.createLinearGradient(0, y, 0, y + th); f.addColorStop(0, grey(60)); f.addColorStop(.45, grey(245)); f.addColorStop(1, grey(50)); g.fillStyle = f; g.fillRect(x0 || 0, y, w, th); }

  var M = {
    crest: relief(740, 150, function (g) {
      // the arched pediment: a moulded rim, a pair of scrolls on each shoulder, a plate in the middle
      g.strokeStyle = grey(235); g.lineWidth = 9; g.beginPath(); g.moveTo(8, 150); g.lineTo(8, 96); g.bezierCurveTo(90, 92, 120, 30, 220, 30); g.bezierCurveTo(290, 30, 300, 6, 370, 6); g.bezierCurveTo(440, 6, 450, 30, 520, 30); g.bezierCurveTo(620, 30, 650, 92, 732, 96); g.lineTo(732, 150); g.stroke();
      [[1, 86], [-1, 654]].forEach(function (s) { scroll(g, s[1], 108, 34, s[0], 1); scroll(g, s[1] + s[0] * 62, 84, 25, -s[0], 1); scroll(g, s[1] + s[0] * 58, 124, 17, s[0], -1); });
      rosette(g, 370, 25, 17, 10);
      g.fillStyle = grey(210); g.fillRect(176, 46, 388, 92); g.fillStyle = grey(20); g.fillRect(186, 55, 368, 74);
      beads(g, 178, 562, 50, 3.4); beads(g, 178, 562, 134, 3.4);
      rail(g, 141, 740, 9);
    }, { cut: function (z) {
      z.beginPath(); z.moveTo(0, 0); z.lineTo(740, 0); z.lineTo(740, 91); z.bezierCurveTo(650, 87, 620, 24, 520, 24); z.bezierCurveTo(450, 24, 440, 0, 370, 0); z.bezierCurveTo(300, 0, 290, 24, 220, 24); z.bezierCurveTo(120, 24, 90, 87, 0, 91); z.fill();
    } }),
    frieze: relief(148, 40, function (g) {
      rail(g, 0, 148, 7); rail(g, 33, 148, 7); beads(g, 0, 148, 10.5, 2.6); beads(g, 0, 148, 29.5, 2.6);
      rosette(g, 37, 20, 9, 8); scroll(g, 92, 20, 9, 1, 1); scroll(g, 130, 20, 9, -1, -1);
    }, { wrap: true }),
    pilaster: relief(34, 120, function (g) {
      for (var i = 0; i < 3; i++) { var x = 7 + i * 7.5, f = g.createLinearGradient(x, 0, x + 6, 0); f.addColorStop(0, grey(30)); f.addColorStop(.55, grey(210)); f.addColorStop(1, grey(40)); g.fillStyle = f; g.fillRect(x, 24, 6, 96); }
      rosette(g, 17, 12, 11, 8); g.fillStyle = grey(230); g.fillRect(0, 0, 3, 120); g.fillRect(31, 0, 3, 120);
    }, { wrap: true }),
    chased: relief(120, 120, function (g) {   // low chasing behind the keys, a diaper of small flowers
      g.strokeStyle = grey(112); g.lineWidth = 3;
      for (var i = -1; i <= 2; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.lineTo(i * 60 + 120, 120); g.moveTo(i * 60 + 120, 0); g.lineTo(i * 60, 120); g.stroke(); }
      [[0, 30], [120, 30], [60, 30], [30, 0], [30, 60], [30, 120], [90, 0], [90, 60], [90, 120], [0, 90], [60, 90], [120, 90]].forEach(function (p, i) { if (i % 2) dome(g, p[0], p[1], 5, 5, 150, 60); });
      [[30, 30], [90, 90], [90, 30], [30, 90]].forEach(function (p) { rosette(g, p[0], p[1], 11, 6); });
    }, { wrap: true, dark: .62 }),
    grille: relief(64, 64, function (g) {
      g.fillStyle = grey(190); g.fillRect(0, 0, 64, 64);
      [[0, 0], [64, 0], [0, 64], [64, 64], [32, 32]].forEach(function (p) { rosette(g, p[0], p[1], 9, 4); });
    }, { wrap: true, cut: function (z) {
      [[32, 0], [32, 64], [0, 32], [64, 32]].forEach(function (p) { for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2; z.beginPath(); z.arc(p[0] + Math.cos(a) * 6.5, p[1] + Math.sin(a) * 6.5, 6.6, 0, 7); z.fill(); } });
    } }),
    ring: relief(150, 150, function (g) {
      g.fillStyle = grey(0); g.fillRect(0, 0, 150, 150);
      dome(g, 75, 75, 73, 73, 140, 40);
      g.strokeStyle = grey(235); g.lineWidth = 9; g.beginPath(); g.arc(75, 75, 66, 0, 7); g.stroke();
      for (var i = 0; i < 40; i++) { var a = i / 40 * Math.PI * 2; dome(g, 75 + Math.cos(a) * 66, 75 + Math.sin(a) * 66, 3, 3, 255, 120); }
      g.fillStyle = grey(30); g.beginPath(); g.arc(75, 75, 60, 0, 7); g.fill();
    }, { cut: function (z) { z.beginPath(); z.rect(0, 0, 150, 150); z.arc(75, 75, 73, 0, 7, true); z.fill(); } }),
    coin: relief(46, 46, function (g) {
      g.fillStyle = grey(0); g.fillRect(0, 0, 46, 46); dome(g, 23, 23, 22, 22, 150, 90);
      g.strokeStyle = grey(235); g.lineWidth = 3; g.beginPath(); g.arc(23, 23, 19.5, 0, 7); g.stroke(); rosette(g, 23, 23, 11, 8);
    }, { col: [196, 150, 82], cut: function (z) { z.beginPath(); z.rect(0, 0, 46, 46); z.arc(23, 23, 22, 0, 7, true); z.fill(); } }),
    plate: relief(300, 58, function (g) {   // the pull plate on the drawer front
      g.fillStyle = grey(170); g.fillRect(40, 8, 220, 42); beads(g, 42, 258, 12, 2.6); beads(g, 42, 258, 46, 2.6);
      g.fillStyle = grey(45); g.fillRect(100, 18, 100, 22);
      scroll(g, 45, 30, 19, 1, 1); scroll(g, 255, 30, 19, -1, 1); rosette(g, 82, 29, 11, 8); rosette(g, 218, 29, 11, 8);
    }, { cut: function (z) { z.fillRect(0, 0, 18, 58); z.fillRect(282, 0, 18, 58); } })
  };
  function paint(w, h, fn) {
    var c = cv(w, h), x = c.getContext("2d"); if (!x) return "none";
    var im = x.createImageData(w, h), p = im.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) { var o = fn(i, j), k = (j * w + i) * 4; p[k] = o[0]; p[k + 1] = o[1]; p[k + 2] = o[2]; p[k + 3] = 255; }
    x.putImageData(im, 0, 0); return "url(" + c.toDataURL() + ")";
  }
  M.wood = paint(640, 200, function (i, j) {
    var warp = noise(i / 160, j / 50, 4, 4) * 24 + noise(i / 40, j / 20, 16, 10) * 5, y = j + warp;
    var g = noise(i / 320, y / 3.2, 2, 0), h = noise(i / 80, y / 11, 8, 0), f = noise(i / 3.2, j / 1.6, 200, 125);
    var v = .52 + g * .62 + h * .34 + (f - .5) * .16;
    return [96 * v, 52 * v, 27 * v];
  });
  M.marble = paint(760, 90, function (i, j) {
    var t1 = noise(i / 60, j / 30) * 1.6 + noise(i / 17, j / 9) * .5, v = Math.abs(Math.sin((i + j * 2.4) / 90 + t1 * 3.2));
    var vein = Math.pow(1 - v, 9), cloud = noise(i / 110, j / 60), f = noise(i / 2, j / 2) - .5;
    var b = 30 + cloud * 30 + f * 9;
    return [b + vein * 140, b + 4 + vein * 134, b + 2 + vein * 118];
  });
  for (var key in M) root.style.setProperty("--wt-" + key, M[key]);

  // ---- the machine ----
  function tape(a, i) {
    function line(x, side) {
      if (!x) return "";
      var cr = side === "cr";
      return '<div class="wt-entry"><p class="wt-side">' + (cr ? "Cost" : "Received") + "</p><p>" + e(x.t) + '</p><p class="wt-who"><span>' + (cr ? "Borne by" : "To") + "</span><b>" + e(x.who) + "</b></p></div>";
    }
    return '<div class="wt-tape" data-i="' + i + '"><p class="wt-name" role="heading" aria-level="2">' + link(a.page) + "</p>" +
      a.rows.map(function (w) { return line(w.dr, "dr") + line(w.cr, "cr"); }).join("") +
      '<div class="wt-owed"><p class="wt-side">Still owed</p><p>' + e(a.owed) + "</p></div></div>";
  }
  function tray(a, i) {
    var art = a.art || [];
    return '<div class="wt-comps" data-i="' + i + '" style="--n:' + art.length + '">' + art.map(function (x) {
      return '<figure class="wt-comp wt-' + (x.cls || "note") + '"><img src="https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(x.file) + '?width=' + (x.width || 500) + '" alt="' + e(x.alt) + '" loading="lazy">' +
        '<figcaption><a class="external-link" href="https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(x.file.replace(/ /g, "_")) + '" target="_blank" rel="noopener">' + e(x.cap) + "</a><span>" + e(x.credit) + "</span></figcaption></figure>";
    }).join("") + "</div>";
  }
  root.className = "kpc kpc-field-work";
  root.innerHTML = '<div class="wt-head"><p class="wt-up">' + link(d.up) + '</p></div><div class="wt-machine">' +
    '<div class="wt-crest"><p class="wt-title" role="heading" aria-level="1">' + e(d.title) + "</p></div>" +
    '<div class="wt-cab">' +
      '<div class="wt-window"><div class="wt-glass">' + A.map(function (a, i) { return '<p class="wt-flag" data-i="' + i + '">' + link(a.page) + "</p>"; }).join("") + "</div></div>" +
      '<div class="wt-frieze"></div>' +
      '<div class="wt-bank" role="group" aria-label="' + e(d.title) + '">' + A.map(function (a, i) {
        return '<button type="button" class="wt-key" data-i="' + i + '" aria-pressed="false"><span class="wt-stem"></span><span class="wt-cap"><span class="wt-face">' + e(a.page) + "</span></span></button>";
      }).join("") + "</div>" +
      '<div class="wt-grille"></div><div class="wt-frieze"></div>' +
      '<button type="button" class="wt-crank" aria-label="Pull the crank: ring the sale and open the page"><span class="wt-hub"></span><span class="wt-arm"><span class="wt-knob"></span></span></button>' +
    "</div>" +
    '<div class="wt-side-col"><div class="wt-slot"></div><div class="wt-roll">' + A.map(tape).join("") + "</div></div>" +
    '<div class="wt-base"><div class="wt-shelf"></div><div class="wt-well"><div class="wt-drawer"><div class="wt-tray">' + A.map(tray).join("") + '</div><div class="wt-front"><span class="wt-pull"></span></div></div></div><div class="wt-foot"></div></div>' +
    '</div><p class="wt-lead">' + e(d.line) + " " + e(d.more) + "</p>";

  var keys = root.querySelectorAll(".wt-key"), flags = root.querySelectorAll(".wt-flag"), tapes = root.querySelectorAll(".wt-tape"),
      comps = root.querySelectorAll(".wt-comps"), drawer = root.querySelector(".wt-drawer"), trayBox = root.querySelector(".wt-tray"), crank = root.querySelector(".wt-arm"), turns = 0, timer;
  function set(list, i) { list.forEach(function (x, k) { x.classList.toggle("wt-on", k === i); }); }
  // ---- sound: each movement is heard when it happens (seconds from the press), and only after a press ----
  var S = KPiece.sound;
  function hit(at, o) { if (!S) return; o.at = at; S.hit(o); }
  function ring() {
    // a small struck bell: partials that do not fit a harmonic series, each dying at its own rate, the lowest two beating
    [[1, .075, 1.9], [1.004, .045, 1.6], [2.32, .042, 1.15], [2.74, .03, .9], [4.18, .022, .55], [5.43, .016, .38], [8.9, .009, .2]].forEach(function (p) { hit(.37, { f: 1318 * p[0], gain: p[1], decay: p[2], attack: .002 }); });
    hit(.37, { noise: 1, f: 6500, q: 1, gain: .07, decay: .014 });
  }
  function clatter() {
    hit(0, { noise: 1, f: 2900, q: 2, gain: .2, decay: .024 });                 // the key leaves its catch
    hit(.075, { noise: 1, f: 900, q: 3, gain: .22, decay: .045 }); hit(.075, { f: 165, to: 85, gain: .2, decay: .07 });   // and bottoms on its stem
    hit(.02, { noise: 1, f: 520, to: 300, q: 1.4, gain: .09, decay: .17, attack: .03 });   // drawer home
    hit(.17, { f: 110, to: 70, gain: .12, decay: .07 });
    hit(.29, { noise: 1, f: 4300, q: 3, gain: .15, decay: .018 }); hit(.29, { f: 760, to: 420, type: "triangle", gain: .07, decay: .04 });   // the flag
    ring();
    hit(.27, { noise: 1, f: 330, to: 700, q: 1.1, gain: .12, decay: .34, attack: .09 });   // drawer running out
    hit(.605, { f: 98, to: 55, gain: .27, decay: .14 }); hit(.605, { noise: 1, f: 1300, q: 1.5, gain: .14, decay: .05 });   // against its catch
    [[.615, 4150], [.64, 5820], [.665, 4730], [.705, 6600], [.75, 5200]].forEach(function (c, n) { hit(c[0], { f: c[1], gain: .045 - n * .006, decay: .09 }); hit(c[0], { f: c[1] * 1.47, gain: .018, decay: .06 }); });   // the coins settle
    for (var n = 0; n < 22; n++) hit(.16 + n * .9 / 22, { noise: 1, f: n % 2 ? 3600 : 5200, q: 2.5, gain: .055, decay: .012 });   // paper feed
  }
  function show(i) {
    var was = at; at = i; var move = !t.calm && was !== i && drawer.animate;
    set(keys, i); set(flags, i); set(tapes, i);
    keys.forEach(function (k, n) { k.setAttribute("aria-pressed", n === i); });
    clearTimeout(timer);
    if (!move) { set(comps, i); return; }
    var h = trayBox.offsetHeight;
    // the drawer runs home, then out again with its own weight, and stops against its catch
    drawer.animate([{ transform: "translateY(0)", easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: "translateY(" + -h + "px)", offset: .24 }, { transform: "translateY(" + -h + "px)", offset: .36, easing: "cubic-bezier(.3,.1,.3,1)" },
      { transform: "translateY(5px)", offset: .84 }, { transform: "translateY(-3px)", offset: .92 }, { transform: "translateY(0)" }], { duration: 720 });
    timer = setTimeout(function () { set(comps, at); }, 200);
    flags[i].animate([{ transform: "translateY(105%)" }, { transform: "translateY(105%)", offset: .3 }, { transform: "translateY(-9%)", offset: .7 }, { transform: "translateY(3%)", offset: .86 }, { transform: "translateY(0)" }], { duration: 420, easing: "ease-out" });
    flags[was].animate([{ transform: "translateY(0)", visibility: "visible" }, { transform: "translateY(105%)", visibility: "visible" }], { duration: 110, easing: "ease-in" });
    tapes[i].animate([{ clipPath: "inset(0 0 100% 0)", transform: "translateY(-26px)" }, { clipPath: "inset(0 0 0 0)", transform: "translateY(0)" }], { duration: 900, delay: 160, fill: "backwards", easing: "steps(22,end)" });
  }
  show(0);
  function press(i) { if (i === at) return; if (S) { S.stop(); clatter(); } show(i); }
  if (S && S.toggle) S.toggle(root.querySelector(".wt-up"));
  // ---- the sale: the crank rings it up and the slip comes out to open its subject's page ----
  var run = null, END = 3.9, OPEN = 4.4;
  function span(x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }
  function ease(u) { return u * u * (3 - 2 * u); }
  function back(u) { u -= 1; return 1 + u * u * (2.4 * u + 1.4); }
  function saleSounds() {
    for (var n = 0; n < 11; n++) hit(n * .075, { noise: 1, f: 1900, q: 4, gain: .085, decay: .016 });
    for (n = 0; n < N; n++) { hit(.03 + n * .028, { noise: 1, f: 850 + n * 60, q: 3, gain: .15, decay: .035 }); hit(.03 + n * .028, { f: 160, to: 90, gain: .1, decay: .05 }); }
    for (n = 0; n < 9; n++) hit(.16 + n * .095, { noise: 1, f: 4300, q: 3, gain: .09, decay: .014 });
    hit(.38, { noise: 1, f: 520, to: 300, q: 1.4, gain: .1, decay: .17, attack: .03 }); hit(.55, { f: 110, to: 70, gain: .14, decay: .07 });
    [1.05, 1.23].forEach(function (at0, k) { [[1, .08, 2], [1.004, .05, 1.7], [2.32, .042, 1.2], [2.74, .03, .9], [4.18, .022, .55], [5.43, .016, .38]].forEach(function (p) { hit(at0, { f: 1318 * p[0], gain: p[1] * (k ? 1 : .7), decay: p[2] }); }); hit(at0, { noise: 1, f: 6500, q: 1, gain: .07, decay: .014 }); });
    hit(1.08, { noise: 1, f: 330, to: 780, q: 1.1, gain: .15, decay: .3, attack: .06 }); hit(1.4, { f: 98, to: 55, gain: .3, decay: .15 });
    for (n = 0; n < 24; n++) { var at1 = 1.45 + n * .045 + (n % 3) * .012; hit(at1, { f: 3900 + (n * 977) % 2900, gain: .035, decay: .08 }); hit(at1, { noise: 1, f: 5200, q: 5, gain: .03, decay: .012 }); }
    for (n = 0; n < 26; n++) hit(1.3 + n * 1.15 / 26, { noise: 1, f: n % 2 ? 3600 : 5200, q: 2.5, gain: .06, decay: .012 });
    hit(2.62, { noise: 1, f: 2400, to: 6200, q: .8, gain: .17, decay: .14, attack: .02 });
    hit(2.8, { noise: 1, f: 700, to: 1800, q: .7, gain: .06, decay: .8, attack: .3 });
  }
  function prepare() {   // measured before the press is finished, so the first stroke comes at once
    if (run) return;
    var r = { drop: trayBox.offsetHeight, wide: trayBox.offsetWidth, i: at, coins: [], opened: false, raf: 0, timers: [] };
    var tp = tapes[at], col = root.querySelector(".wt-roll"), view = root.closest(".markdown-preview-view"), B = root.getBoundingClientRect(), R = tp.getBoundingClientRect();
    var V = view ? view.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    var x0 = Math.max(0, V.left), x1 = Math.min(innerWidth, V.right), y0 = Math.max(0, V.top), y1 = Math.min(innerHeight, V.bottom);
    r.from = { x: R.left - B.left, y: R.top - B.top, w: R.width };
    r.k = Math.min(1.9, (y1 - y0) * .94 / R.height, (x1 - x0) * .94 / R.width);
    r.to = { x: (x0 + x1) / 2 - B.left - R.width * r.k / 2, y: (y0 + y1) / 2 - B.top - R.height * r.k / 2 };
    return r;
  }
  function frame(x) {
    var i = run.i, tp = tapes[i];
    crank.style.transform = "rotate(" + 720 * ease(span(x, 0, .95)) + "deg)";
    keys.forEach(function (k, n) {
      var down = x >= .02 + n * .028 && x < 1.05;
      k.classList.toggle("wt-on", down || (n === i && x >= 1.05) || (n === i && x < .02 + n * .028));
    });
    // the flags run round behind the glass and stop on the one rung up
    var f = x < .16 || x >= 1.05 ? i : (i + 1 + Math.floor((x - .16) / .095)) % N;
    set(flags, f); flags[f].style.transform = "translateY(" + (x >= 1.05 ? (1 - back(span(x, 1.05, 1.3))) * 105 : x >= .16 ? ((x - .16) / .095 % 1) * -8 : 0) + "%)";
    var out = x < 1.05 ? 1 - ease(span(x, .32, .55)) : back(span(x, 1.08, 1.42));
    drawer.style.transform = "translateY(" + -run.drop * (1 - out) + "px)";
    run.coins.forEach(function (c, n) {
      var u = span(x, 1.45 + n * .045, 1.95 + n * .045), fall = u < .65 ? Math.pow(u / .65, 2) : 1 - Math.sin((u - .65) / .35 * Math.PI) * .09;
      c.el.style.opacity = u ? 1 : 0;
      c.el.style.transform = "translate(" + c.x + "px," + (-50 + (c.y + 50) * fall) + "px) rotate(" + c.a * u + "deg)";
    });
    // the slip: the old one draws back, the new one is printed fast, tears, and comes forward
    var printed = x < .3 ? 1 - span(x, .05, .3) : Math.floor(span(x, 1.3, 2.5) * 30) / 30, torn = ease(span(x, 2.6, 2.75)), come = ease(span(x, 2.8, END));
    tp.style.clipPath = x >= 2.5 ? "" : "inset(0 0 " + (100 - printed * 100) + "% 0)";
    tp.style.visibility = come ? "hidden" : "";
    tp.style.transform = torn && !come ? "translate(0," + 16 * torn + "px) rotate(" + 1.6 * torn + "deg)" : "";
    var fl = run.flyer; fl.style.display = come ? "block" : "none";
    if (come) fl.style.transform = "translate(" + (run.from.x + (run.to.x - run.from.x) * come) + "px," + (run.from.y + 16 + (run.to.y - run.from.y - 16) * come) + "px) scale(" + (1 + (run.k - 1) * come) + ") rotate(" + 1.6 * (1 - come) + "deg)";
  }
  function reset() {
    var r = run; if (!r) return; run = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); if (S && !r.opened) S.stop();
    document.removeEventListener("keydown", esc, true);
    r.coins.forEach(function (c) { c.el.remove(); }); r.flyer.remove();
    crank.style.transform = drawer.style.transform = "";
    flags.forEach(function (f) { f.style.transform = ""; }); tapes.forEach(function (x) { x.style.cssText = ""; });
    root.classList.remove("wt-sale"); at = r.i; show(r.i);
  }
  function esc(ev) { if (ev.key === "Escape" && run) { ev.preventDefault(); ev.stopPropagation(); reset(); } }
  function open() {   // the same road as any link on the page, so going back leads home again
    var r = run; if (!r || r.opened) return;
    if (!root.isConnected || !root.offsetWidth) { reset(); return; }
    r.opened = true; tapes[r.i].querySelector(".wt-name a").click(); r.timers.push(setTimeout(reset, 450));
  }
  function begin(ready) {
    var r = ready || prepare(), still = t.calm || matchMedia("(prefers-reduced-motion:reduce)").matches;
    run = r; root.classList.add("wt-sale"); document.addEventListener("keydown", esc, true);
    keys.forEach(function (k, n) { k.setAttribute("aria-pressed", n === r.i); });
    set(comps, r.i);
    var fl = tapes[r.i].cloneNode(true); fl.className = "wt-tape wt-on wt-flyer"; fl.setAttribute("aria-hidden", "true"); fl.style.width = r.from.w + "px"; fl.style.display = "none"; root.appendChild(fl); r.flyer = fl;
    var floor = [].reduce.call(comps[r.i].querySelectorAll("figcaption"), function (m, f) { return Math.min(m, f.getBoundingClientRect().top - trayBox.getBoundingClientRect().top); }, r.drop - 14);
    for (var n = 0; n < 24; n++) {
      var c = document.createElement("span"); c.className = "wt-drop"; trayBox.appendChild(c);
      var col = (n * 7) % 24; r.coins.push({ el: c, x: 14 + col / 23 * (r.wide - 74), y: floor - 40 - (n % 3) * 7, a: (n * 53) % 90 - 45 });
    }
    return still;
  }
  function start(ready) {
    if (run) { open(); return; }   // a second pull opens at once
    var still = begin(ready);
    if (still) { frame(2.55); if (S) { ring(); } r0(); return; }
    var mine = run, t0 = performance.now() - 16; if (S) { S.stop(); saleSounds(); } frame(.016);
    (function tick() {
      if (run !== mine) return;
      if (!root.isConnected) { reset(); return; }
      var x = (performance.now() - t0) / 1000; frame(Math.min(x, END));
      if (x < END) mine.raf = requestAnimationFrame(tick);
    })();
    run.timers.push(setTimeout(function () { if (run === mine) { frame(END); open(); } }, OPEN * 1000));
  }
  function r0() { run.timers.push(setTimeout(open, 1400)); }
  root.wtShow = function (x) { reset(); begin(); frame(x); };   // one instant of the sale, for pictures

  var crankButton = root.querySelector(".wt-crank"), ready = null, pressed = 0;
  crankButton.addEventListener("pointerenter", function () { ready = prepare(); });
  crankButton.addEventListener("pointerdown", function (ev) { if (ev.button || ev.pointerType !== "mouse") return; pressed = Date.now(); ready = null; start(); });
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); return; }
    var b = ev.target.closest(".wt-key");
    if (b) { if (run) reset(); press(+b.dataset.i); return; }
    if (ev.target.closest(".wt-crank") && !(ev.detail && Date.now() - pressed < 1500)) start();
  });
  root.addEventListener("keydown", function (ev) {
    var step = ev.key === "ArrowRight" || ev.key === "ArrowDown" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowUp" ? -1 : 0;
    if (!step || run || !ev.target.closest(".wt-key,.wt-crank")) return;
    ev.preventDefault(); var i = (at + step + N) % N; press(i); keys[i].focus({ preventScroll: true });
  });
  window.addEventListener("pagehide", reset); window.addEventListener("pageshow", reset);
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) { var watched = false, fit = function () { widen(); var v = root.closest(".markdown-preview-view"); if (v && !watched) { watched = true; new ResizeObserver(fit).observe(v); } }; new ResizeObserver(fit).observe(root); fit(); }
};

/* premise: one fact held still while the value premise added to it is changed; the conclusion follows the premise. */
KPiece.kinds.premise = function (root, d, t) {
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="kpc-premise-tabs">' +
    d.cases.map(function (c, i) { return '<button type="button" data-c="' + i + '">' + t.esc(c.tab) + "</button>"; }).join("") + "</div>" +
    d.cases.map(function (c, i) { return '<div class="kpc-premise-case" data-c="' + i + '"><p class="fact"><i>Fact, which stays the same</i>' + t.esc(c.fact) + "</p>" +
      c.rows.map(function (r, j) { return '<button type="button" class="row" data-r="' + j + '"><span><i>' + (j ? "Premise added" : "Nothing added") + "</i>" + t.esc(r[0]) + '</span><span class="then"><i>Conclusion</i>' + t.esc(r[1]) + "</span></button>"; }).join("") + "</div>"; }).join("") +
    '<p class="kpc-premise-note">' + t.esc(d.note) + "</p>";
  var tabs = [].slice.call(root.querySelectorAll(".kpc-premise-tabs button")), cs = [].slice.call(root.querySelectorAll(".kpc-premise-case"));
  function show(n) { cs.forEach(function (c, i) { c.hidden = i !== n; }); tabs.forEach(function (b, i) { b.classList.toggle("on", i === n); b.setAttribute("aria-pressed", i === n); }); }
  function pick(c, n) { [].forEach.call(c.querySelectorAll(".row"), function (b, i) { b.classList.toggle("on", i === n); b.setAttribute("aria-pressed", i === n); }); c.classList.add("picked"); }
  tabs.forEach(function (b, i) { b.addEventListener("click", function () { t.stop(); show(i); }); });
  cs.forEach(function (c) { [].forEach.call(c.querySelectorAll(".row"), function (b, i) { b.addEventListener("click", function () { t.stop(); pick(c, i); }); }); });
  show(0);
};

/* four things a landlord might do; choosing one shows which of the four legal relations it touches */
KPiece.kinds["tenancy-acts"] = function (root, d, t) {
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="two"><div class="acts">' + d.acts.map(function (a, i) {
    return '<button type="button" data-i="' + i + '"><b>' + t.esc(a.act) + "</b><span>" + t.esc(a.result) + "</span></button>"; }).join("") + '</div><div class="pairs"><p class="cap"><i>' + t.esc(d.left) + "</i><i>" + t.esc(d.right) + "</i></p>" + d.pairs.map(function (p) {
    return '<p class="pair" data-k="' + t.esc(p.k) + '"><b>' + t.esc(p.a) + "</b><b>" + t.esc(p.b) + "</b></p>"; }).join("") + "</div></div>";
  function show(i) {
    var a = d.acts[i];
    root.querySelectorAll("button").forEach(function (b) { var on = +b.dataset.i === i; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    root.querySelectorAll(".pair").forEach(function (p) { p.classList.toggle("on", a.touches.indexOf(p.dataset.k) >= 0); });
  }
  root.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { t.stop(); show(+b.dataset.i); }); });
  show(d.start);
};

/* two nights at the same building: choose what decided each one and read what the tally can and cannot say */
KPiece.kinds["two-nights"] = function (root, d, t) {
  var at = d.start.slice();
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="nights">' + d.nights.map(function (n, i) {
    return '<div class="night"><h4>' + t.esc(n) + "</h4>" + d.ways.map(function (w, j) {
      return '<button type="button" data-n="' + i + '" data-w="' + j + '">' + t.esc(w.name) + "</button>"; }).join("") + '<p class="door" aria-live="polite"></p></div>'; }).join("") +
    '</div><div class="read"><p><i>' + t.esc(d.asRank) + '</i><span class="rank"></span></p><p><i>' + t.esc(d.asOwed) + '</i><span class="owed"></span></p></div>';
  function show() {
    var w = at.map(function (j) { return d.ways[j]; });
    var same = w[0].door === w[1].door, named = w[0].named && w[1].named;
    root.querySelectorAll("button").forEach(function (b) { var on = at[+b.dataset.n] === +b.dataset.w; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    root.querySelectorAll(".door").forEach(function (p, i) { p.textContent = d.doors[w[i].door]; });
    root.querySelector(".rank").textContent = same ? d.rank.same[w[0].door] : d.rank.differ;
    root.querySelector(".owed").textContent = d.owed[(named ? "named" : "unnamed") + (same ? "Same" : "Differ")];
  }
  root.querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { t.stop(); at[+b.dataset.n] = +b.dataset.w; show(); }); });
  show();
};

/* twocounts: the same cases read by two measures, side by side; a button brings one reading forward. */
KPiece.kinds.twocounts = function (root, d, t) {
  root.innerHTML = '<div class="kpc-h"><h3>' + t.esc(d.title) + "</h3><p>" + t.esc(d.line) + '</p></div><div class="kpc-twocounts-tabs">' +
    d.buttons.map(function (b, i) { return '<button type="button" data-i="' + i + '">' + t.esc(b) + "</button>"; }).join("") + "</div>" +
    '<div class="kpc-twocounts-g"><div class="row head">' + d.heads.map(function (h, i) { return '<span class="c' + i + '">' + t.esc(h) + "</span>"; }).join("") + "</div>" +
    d.rows.map(function (r) { return '<div class="row">' + r.map(function (c, i) { return '<span class="c' + i + '">' + t.esc(c) + "</span>"; }).join("") + "</div>"; }).join("") +
    '</div><p class="kpc-twocounts-note">' + t.esc(d.note) + "</p>";
  var b = [].slice.call(root.querySelectorAll("button"));
  function show(n) { root.setAttribute("data-read", n); b.forEach(function (x, i) { x.classList.toggle("on", i === n); x.setAttribute("aria-pressed", i === n); }); }
  b.forEach(function (x, i) { x.addEventListener("click", function () { t.stop(); show(i); }); });
  show(0);
};

for(const s of document.querySelectorAll('script.kpc-data')){const r=s.previousElementSibling,D=JSON.parse(s.textContent);KPiece(r,D);const way=()=>{for(const a of r.querySelectorAll('a[data-href]')){const u=(D.ways||{})[a.dataset.href];if(u!=null){a.setAttribute('href',u||'./');a.removeAttribute('data-href')}}};way();r.addEventListener('click',way,true);new MutationObserver(way).observe(r,{childList:true,subtree:true,attributes:true,attributeFilter:['data-href']})}
