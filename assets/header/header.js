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
   Turning a block shows its back: muslin, the subject's sentences, and the seams that join it to its neighbours. */
KPiece.kinds['field-body'] = function (root, d, t) {
  var P = 'fbq', e = t.esc;
  function link(page, text, cls) { return '<a class="internal-link ' + (cls || '') + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  function cut(b) { var c = b.cloth; return "background-image:url('" + e(c.src) + "');background-size:" + c.zoom + '%;background-position:' + c.x + '% ' + c.y + '%'; }
  var tilt = [-1.2, .8, -.5, .9, -.6, 1.1, .6, -1, .7];
  root.className = 'kpc kpc-field-body';
  root.innerHTML = '<div class="' + P + '-top"><p>' + link(d.up) + '</p><div class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</div><p class="' + P + '-rule">' + e(d.rule) + '</p><p class="' + P + '-hint">' + e(d.hint) + '</p></div>' +
    '<div class="' + P + '-bed"><div class="' + P + '-quilt">' + d.blocks.map(function (b, i) {
      return '<div class="' + P + '-block" style="--tilt:' + tilt[i] + 'deg"><button type="button" class="' + P + '-cloth" data-turn="' + i + '" style="' + cut(b) + '" aria-label="' + e(d.turn + ': ' + b.page) + '"></button>' + link(b.page, b.page, P + '-label') + '</div>';
    }).join('') + '</div><div class="' + P + '-back" hidden></div></div>' +
    '<div class="' + P + '-credits"><p>' + e(d.credit) + '</p><ul>' + d.blocks.map(function (b) { return '<li><a class="external-link" href="' + e(b.cloth.page) + '" target="_blank" rel="noopener">' + e(b.cloth.credit) + '</a></li>'; }).join('') + '</ul></div>';
  var quilt = root.querySelector('.' + P + '-quilt'), back = root.querySelector('.' + P + '-back'), at = null;
  function side(a, b) { return b === a - 3 ? 'top' : b === a + 3 ? 'bottom' : b === a - 1 ? 'left' : 'right'; }
  function show(i, quiet) {
    var from = at; at = i;
    if (i == null) {
      back.hidden = true; quilt.hidden = false;
      if (!quiet && from != null) quilt.querySelector('[data-turn="' + from + '"]').focus({ preventScroll: true });
      return;
    }
    var b = d.blocks[i], seams = {};
    // the neighbours that are really there, joined with words where the pages give them
    [i - 3, i - 1, i + 1, i + 3].forEach(function (n) {
      if (n < 0 || n > 8 || (Math.abs(n - i) === 1 && Math.floor(n / 3) !== Math.floor(i / 3))) return;
      var s = d.seams.filter(function (x) { return (x.a === i && x.b === n) || (x.b === i && x.a === n); })[0], o = d.blocks[n];
      seams[side(i, n)] = '<div class="' + P + '-seam ' + P + '-s' + side(i, n) + '"><button type="button" class="' + P + '-swatch" data-turn="' + n + '" style="background-image:url(\'' + e(o.cloth.src) + '\');background-position:' + o.cloth.x + '% ' + o.cloth.y + '%" aria-label="' + e(d.turn + ': ' + o.page) + '"></button><div><p class="' + P + '-to">' + link(o.page) + '</p>' + (s ? '<p>' + e(s.words) + '</p>' : '') + '</div></div>';
    });
    back.innerHTML = '<div class="' + P + '-muslin">' + (seams.top || '') + (seams.left || '') +
      '<div class="' + P + '-mid"><div class="' + P + '-name" role="heading" aria-level="2">' + link(b.page) + '</div>' + b.words.map(function (w) { return '<p>' + e(w) + '</p>'; }).join('') + '<button type="button" class="' + P + '-turn">' + e(d.back) + '</button></div>' +
      (seams.right || '') + (seams.bottom || '') + '</div>';
    back.className = P + '-back' + (seams.left ? ' ' + P + '-hl' : '') + (seams.right ? ' ' + P + '-hr' : '');
    quilt.hidden = true; back.hidden = false;
    if (!t.calm && !quiet) { back.classList.add(P + '-turning'); }
    if (!quiet) back.querySelector('.' + P + '-turn').focus({ preventScroll: true });
  }
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link'), b = ev.target.closest('[data-turn]');
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); } }
    else if (b) show(+b.getAttribute('data-turn'));
    else if (ev.target.closest('.' + P + '-turn')) show(null);
  });
  root.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && at != null) { ev.preventDefault(); ev.stopPropagation(); show(null); } });
  // wider than the reading column: up to 960, centred on the pane
  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(960, view.clientWidth - 24)));
    root.style.width = w + 'px'; root.style.maxWidth = 'none';
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + 'px';
  }
  var watched = false;
  function fit() { widen(); var view = root.closest('.markdown-preview-view'); if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(fit).observe(view); } }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
  fit();
  if (d.show != null) show(d.show, true);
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

/* a long engraved chart of history: time runs sideways, each main subject is a lane, every dated entry stands at its year.
   A line in time is dragged along; at its year it gathers what stood in each lane. */
KPiece.kinds["field-history"] = function (root, d, t) {
  var e = t.esc, LA = d.lanes, EV = d.events, Y0 = 300, TURN = 1750, Y1 = 2030, OLD = 420, NEW = 8, END = OLD + (Y1 - TURN) * NEW + 190, FIRST = 370, LAST = 2026, at = d.at;
  root.className = "kpc kpc-field-history";
  function x(y) { return y < TURN ? (y - Y0) / (TURN - Y0) * OLD : OLD + (y - TURN) * NEW; }
  function year(px) { return Math.round(px < OLD ? Y0 + px / OLD * (TURN - Y0) : TURN + (px - OLD) / NEW); }
  function clamp(y) { return Math.max(FIRST, Math.min(LAST, y)); }
  function link(n, words, cls) { return '<a class="internal-link ' + (cls || "") + '" data-href="' + e(n) + '" href="' + e(n) + '">' + e(words) + "</a>"; }
  function when(v) { return v.kind === "century" ? (v.a < 1000 ? "late 4th century" : v.a < 1700 ? "mid 14th century" : "late 18th century") : v.a === v.b ? String(v.a) : v.a + "–" + v.b; }
  var ruler = "", grid = "";
  [500, 1000, 1500].concat((function () { var a = []; for (var y = TURN + 10; y <= Y1; y += 10) a.push(y); return a; })()).forEach(function (y) {
    ruler += '<span style="left:' + x(y) + 'px">' + y + "</span>"; grid += '<i style="left:' + x(y) + 'px"></i>';
  });
  // the paper: foxing and wash, one small tile drawn the same every time
  // specks in a small tile; the stains are painted once over the whole sheet, so none of them comes round again
  var c = document.createElement("canvas"); c.width = c.height = 320; var g = c.getContext("2d"), s = 11;
  function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
  if (g) {
    for (var j = 0; j < 1500; j++) { g.fillStyle = "rgba(90,62,28," + r() * .16 + ")"; g.fillRect(r() * 320, r() * 320, 1, 1); }
    root.style.setProperty("--fox", "url(" + c.toDataURL() + ")");
    c.width = 570; c.height = 1200; g = c.getContext("2d");
    for (var i = 0; i < 90; i++) {
      var a = r() * 570, b = r() * 1200, big = 8 + r() * r() * 110;
      for (var m = 0; m < 4; m++) {
        var u = a + (r() - .5) * big * 1.6, v = b + (r() - .5) * big * 1.6, R = big * (.35 + r() * .65), q = g.createRadialGradient(u, v, 0, u, v, R);
        q.addColorStop(0, "rgba(140,100,46," + (.012 + r() * .022) + ")"); q.addColorStop(1, "rgba(140,100,46,0)"); g.fillStyle = q; g.fillRect(u - R, v - R, 2 * R, 2 * R);
      }
    }
    root.style.setProperty("--age", "url(" + c.toDataURL() + ")");
  }
  root.innerHTML = '<div class="kfh-sheet"><div class="kfh-top"><div class="kfh-title">' + e(d.title) + "</div><p>" + e(d.lead) + "</p></div>" +
    '<ul class="kfh-key"><li class="kfh-k-date">a single year</li><li class="kfh-k-span">a span of years</li><li class="kfh-k-cent">dated only by century</li><li class="kfh-k-none">no year given: holds throughout</li><li><u>underlined</u> has its own page</li></ul>' +
    '<div class="kfh-win" tabindex="0" role="region" aria-label="The chart, scrolls sideways"><div class="kfh-chart" style="width:' + END + 'px">' +
    '<div class="kfh-age" style="width:' + OLD + 'px"></div><div class="kfh-grid">' + grid + "</div>" +
    '<div class="kfh-ruler">' + ruler + '<b style="left:' + OLD + 'px">1750: the scale changes</b></div>' +
    LA.map(function (l, n) {
      return '<div class="kfh-lane' + (l.undated ? " kfh-undated" : "") + '"><div class="kfh-name">' + link(l.name, l.name) + '</div><div class="kfh-rows">' +
        (l.undated ? '<p class="kfh-idea">' + e(l.undated) + "</p>" : EV.map(function (v, i) {
          if (v.lane !== n) return "";
          return '<div class="kfh-ev kfh-' + v.kind + '" data-i="' + i + '" style="left:' + x(v.a).toFixed(1) + 'px"><s style="width:' + Math.max(0, x(v.b) - x(v.a)).toFixed(1) + 'px"></s>' +
            (v.link ? link(v.link, v.label) : '<button type="button" data-y="' + v.a + '">' + e(v.label) + "</button>") + "</div>";
        }).join("")) + "</div></div>";
    }).join("") +
    '<div class="kfh-line"><div class="kfh-hand" role="slider" tabindex="0" aria-label="Year" aria-valuemin="' + FIRST + '" aria-valuemax="' + LAST + '"></div></div></div></div>' +
    '<div class="kfh-over" aria-hidden="true">' + EV.map(function (v) { return '<i style="left:' + (x(v.a) / END * 100).toFixed(2) + "%;top:" + (6 + v.lane * 3) + 'px"></i>'; }).join("") + '<span></span><b></b>' + [500, 1500, 1800, 1900, 2000].map(function (y) { return '<u style="left:' + (x(y) / END * 100) + '%">' + y + "</u>"; }).join("") + '<em style="left:' + (OLD / END * 100) + '%"></em></div>' +
    '<div class="kfh-gather" aria-live="polite"></div></div>';
  var win = root.querySelector(".kfh-win"), line = root.querySelector(".kfh-line"), hand = root.querySelector(".kfh-hand"), over = root.querySelector(".kfh-over"), gather = root.querySelector(".kfh-gather"), evs = root.querySelectorAll(".kfh-ev");
  // entries in one lane take as many rows as they need not to run into each other
  function pack() {
    root.querySelectorAll(".kfh-lane").forEach(function (lane) {
      var rows = [], list = lane.querySelectorAll(".kfh-ev");
      if (!list.length) return;
      list.forEach(function (el) {
        var v = EV[el.dataset.i], a = x(v.a), w = Math.max(el.lastElementChild.offsetWidth + 14, x(v.b) - a) + 10, k = 0;
        while (rows[k] > a) k++;
        rows[k] = a + w; el.style.top = k * 24 + "px";
      });
      lane.lastElementChild.style.height = rows.length * 24 + "px";
    });
  }
  // a name that would run off the right edge turns to the left of its mark where the row is free, else is shortened
  function trim() {
    var from = win.scrollLeft, to = from + win.clientWidth;
    if (!win.clientWidth) return;
    evs.forEach(function (el) {
      var v = EV[el.dataset.i], a = x(v.a), name = el.lastElementChild;
      el.classList.remove("gone", "short", "flip"); name.style.maxWidth = ""; name.removeAttribute("title");
      var w = name.offsetWidth + 10, room = to - a - 12;
      if (a + 4 < from) return el.classList.add("gone");
      if (a > to || w <= room + 2) return;
      var free = a - w - 4 > from && [].every.call(el.parentNode.children, function (o) {
        return o === el || o.style.top !== el.style.top || x(EV[o.dataset.i].a) + o.lastElementChild.offsetWidth + 14 < a - w || x(EV[o.dataset.i].a) > a;
      });
      if (free) return el.classList.add("flip");
      if (room < 48) return el.classList.add("gone");
      el.classList.add("short"); name.style.maxWidth = (room - 6) + "px"; name.title = v.label;
    });
  }
  function collect() {
    gather.innerHTML = '<div class="kfh-year">' + at + "</div><dl>" + LA.map(function (l, n) {
      var head = "<div><dt>" + link(l.name, l.name), mine = EV.filter(function (v) { return v.lane === n && v.a <= at; });
      if (l.undated) return head + "<small>no year given</small></dt><dd>" + e(l.undated) + "</dd></div>";
      if (!mine.length) return head + '</dt><dd class="kfh-nil">Nothing dated yet.</dd></div>';
      var now = mine.filter(function (v) { return v.b >= at && (v.b > v.a || v.a === at); });
      var v = now.length ? now[now.length - 1] : mine.sort(function (p, q) { return p.b - q.b; })[mine.length - 1];
      return head + "<small>" + (now.length ? "" : "last before: ") + when(v) + "</small></dt><dd" + (now.length ? ' class="kfh-now"' : "") + ">" + e(v.say) + "</dd></div>";
    }).join("") + "</dl>";
  }
  function go(y, follow) {
    at = clamp(y); var px = x(at);
    line.style.left = px + "px"; hand.textContent = at; hand.setAttribute("aria-valuenow", at);
    evs.forEach(function (el) { var v = EV[el.dataset.i]; el.classList.toggle("on", v.a <= at && (v.b > v.a ? v.b >= at : v.a === at)); });
    over.querySelector("b").style.left = px / END * 100 + "%";
    if (follow) win.scrollLeft = follow === "open" && win.clientWidth > 700 ? x(1766) : px - win.clientWidth * .55;
    else if (px < win.scrollLeft + 40) win.scrollLeft = px - 40; else if (px > win.scrollLeft + win.clientWidth - 60) win.scrollLeft = px - win.clientWidth + 60;
    seen(); trim(); collect();
  }
  function seen() { var s = over.querySelector("span"); s.style.left = win.scrollLeft / END * 100 + "%"; s.style.width = Math.min(1, win.clientWidth / END) * 100 + "%"; }
  win.addEventListener("scroll", function () { seen(); trim(); }, { passive: true });
  function drag(el, f) {
    el.addEventListener("pointerdown", function (ev) { el.setPointerCapture(ev.pointerId); f(ev); el.onpointermove = f; ev.preventDefault(); });
    el.addEventListener("pointerup", function () { el.onpointermove = null; }); el.addEventListener("pointercancel", function () { el.onpointermove = null; });
  }
  drag(root.querySelector(".kfh-ruler"), function (ev) { go(year(ev.clientX - root.querySelector(".kfh-chart").getBoundingClientRect().left)); });
  drag(hand, function (ev) { go(year(ev.clientX - root.querySelector(".kfh-chart").getBoundingClientRect().left)); });
  drag(over, function (ev) { var b = over.getBoundingClientRect(); go(year((ev.clientX - b.left) / b.width * END), true); });
  hand.addEventListener("keydown", function (ev) {
    var k = { ArrowLeft: at - 1, ArrowRight: at + 1, ArrowDown: at - 1, ArrowUp: at + 1, PageDown: at - 10, PageUp: at + 10, Home: FIRST, End: LAST }[ev.key];
    if (k !== undefined) { ev.preventDefault(); go(k); }
  });
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); } return; }
    var b = ev.target.closest("button[data-y]"); if (b) return go(+b.dataset.y);
    if (ev.target.closest(".kfh-rows")) go(year(ev.clientX - root.querySelector(".kfh-chart").getBoundingClientRect().left));
  });
  var last = 0;
  function fit() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (view && col && col.clientWidth) {
      var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
      root.style.width = w + "px"; root.style.maxWidth = "none";
      root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
    }
    if (win.clientWidth && win.clientWidth !== last) { last = win.clientWidth; pack(); go(at, "open"); }
  }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
  go(at, "open"); fit();
  if (document.fonts) document.fonts.ready.then(function () { pack(); trim(); });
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
    at = i; card = 0; show(true);
    var r = tray.getBoundingClientRect(); if (r.top + 160 > innerHeight) tray.scrollIntoView({ block: "nearest", behavior: t.calm ? "auto" : "smooth" });
  }
  function leaf(i, sel) { card = (i + D[at].cards.length) % D[at].cards.length; show(true); var f = tray.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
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
  function land() { if (leaf) { leaf.remove(); leaf = null; } if (settle) { var f = settle; settle = null; f(); } }
  function go(i) {
    if (i === at || i < 0 || i > N) return;
    land();
    var from = at, on = i > from; at = i; mark(i);
    if (t.calm || !spread.animate || spread.clientWidth < 700) { show(V, i); show(Rr, i); return; }
    // one leaf lifts from one side and comes down on the other: its face is the page left behind, its back the page arrived at
    function face(node, cls) { var c = node.cloneNode(true); c.className = "lw-pg lw-cur"; var f = document.createElement("div"); f.className = "lw-face " + cls; f.appendChild(c); return f; }
    leaf = document.createElement("div"); leaf.className = "lw-leaf " + (on ? "lw-fwd" : "lw-bwd"); leaf.setAttribute("aria-hidden", "true"); leaf.setAttribute("inert", "");
    var a = face((on ? Rr : V)[from], on ? "lw-r" : "lw-v"), b = face((on ? V : Rr)[i], (on ? "lw-v" : "lw-r") + " lw-under");
    leaf.appendChild(a); leaf.appendChild(b); spread.appendChild(leaf);
    if (on) show(Rr, i); else show(V, i);
    settle = function () { show(V, i); show(Rr, i); };
    var deg = on ? -180 : 180, me = leaf;
    leaf.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + deg * .12 + "deg)", offset: .24 }, { transform: "rotateY(" + deg * .72 + "deg)", offset: .64 }, { transform: "rotateY(" + deg + "deg)" }],
      { duration: 1050, easing: "cubic-bezier(.45,.05,.35,1)", fill: "forwards" }).onfinish = function () { if (leaf === me) land(); };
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
  function show() {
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
    goal = to; clearTimeout(resting);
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
      if (!down.far) { down.far = true; held = down; clearTimeout(resting); try { svg.setPointerCapture(down.id); } catch (x) {} svg.classList.add("kl-held"); }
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
  function rest(i) {
    on = i === on ? -1 : i;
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
  // the rule lies a little folded until it is first taken up, then straightens
  function move(n) { if (n < 0 || n >= N) return; rule.classList.add(P + '-open'); if (n !== now) go(n, true); }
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
  var wall = root.querySelector(".wall"), up = null, stacked = false;
  function raise(el) {
    if (el === up) return;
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
    if (e.pointerType !== "mouse") return; last = e;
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
    var a = e.target.closest("a");
    if (a && !a.classList.contains("internal-link")) return;
    if (a) { if (window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); follow(a, e); } else raise(null); return; }
    var b = e.target.closest(".bill"); if (!b) { raise(null); return; }
    if (String(getSelection())) return;
    if (touch && was !== b) { raise(b); return; }
    a = b.querySelector("a.internal-link"); if (a) follow(a, e);
  });
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.contains(document.activeElement)) { raise(null); document.activeElement.blur(); } });
};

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
  var waiting = false;
  win.addEventListener("scroll", function () { if (!waiting) { waiting = true; requestAnimationFrame(function () { waiting = false; mark(); }); } }, { passive: true });
  btns.forEach(function (b) { b.addEventListener("click", function () { win.scrollTo({ top: top(+b.dataset.i), behavior: t.calm ? "auto" : "smooth" }); }); });
  down.addEventListener("click", function () { win.scrollTo({ top: top(here + 1), behavior: t.calm ? "auto" : "smooth" }); });
  if (d.at) win.scrollTop = top(d.at);
  mark();
};

/* field-religion: a glossed page. One text in the middle, the subjects of the field as glosses around it.
   A marked word and its gloss light each other on hover, focus or touch. Everything can be read without touching it. */
KPiece.kinds['field-religion'] = function (root, d, t) {
  var P = 'kpc-field-religion', e = t.esc;
  function link(page, text) { return '<a class="internal-link" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  // "{c|God}" in the text becomes the word with its reference letter before it
  function marked(s) { return e(s).replace(/\{(\w)\|([^}]+)\}/g, function (x, k, w) {
    var i = w.indexOf(' '), first = i < 0 ? w : w.slice(0, i), rest = i < 0 ? '' : w.slice(i);
    return '<span class="' + P + '-lem" tabindex="0" role="button" data-k="' + k + '" aria-describedby="' + P + '-g' + k + '"><span class="' + P + '-nb"><sup aria-hidden="true">' + k + '</sup>' + first + '</span>' + rest + '</span>'; }); }
  function gloss(g) { return '<div class="' + P + '-gl" id="' + P + '-g' + g.k + '" data-k="' + g.k + '"><p><span class="' + P + '-mk" aria-hidden="true">' + g.k + '</span><span class="' + P + '-rub">' + e(g.rub) + '.</span> ' + e(g.words) + ' <span class="' + P + '-to">' + link(g.page) + '</span></p></div>'; }
  function col(name, keys) { return '<div class="' + P + '-' + name + '">' + keys.split('').map(function (k) { return gloss(d.glosses.filter(function (g) { return g.k === k; })[0]); }).join('') + '</div>'; }
  root.className = 'kpc ' + P + (d.ground === 'vellum' ? ' ' + P + '-vellum' : '');
  root.setAttribute('lang', 'en');
  root.innerHTML = '<div class="' + P + '-run"><span>' + link(d.up) + '</span><span class="' + P + '-name" role="heading" aria-level="1">' + e(d.title) + '</span><span class="' + P + '-fol">' + e(d.folio) + '</span></div>' +
    '<div class="' + P + '-sheet"><div class="' + P + '-text">' +
      '<figure class="' + P + '-init"><img src="' + e(d.initial.src) + '" alt="' + e(d.initial.alt) + '"></figure>' +
      '<p class="' + P + '-open"><span class="' + P + '-sr">R</span><span class="' + P + '-inc">' + e(d.incipit) + '</span> ' + marked(d.open) + '</p>' +
      '<p class="' + P + '-lead">' + e(d.lead) + '</p><p class="' + P + '-thesis">' + marked(d.thesis) + '</p>' +
      d.after.map(function (s) { return '<p class="' + P + '-after"><span class="' + P + '-pil" aria-hidden="true">¶</span>' + marked(s) + '</p>'; }).join('') +
    '</div>' + col('left', d.left) + col('right', d.right) + col('foot', d.foot) + '</div>' +
    '<div class="' + P + '-end"><p><span class="' + P + '-rub">' + e(d.below) + '</span> ' + d.sections.map(function (s) { return link(d.title + '#' + s, s); }).join('<span class="' + P + '-dot" aria-hidden="true"> · </span>') + '</p>' +
    '<p class="' + P + '-credit">' + e(d.initial.credit) + ' <a class="external-link" href="' + e(d.initial.page) + '" target="_blank" rel="noopener">Source</a></p></div>';

  // with no connection the painted R cannot come: a plain one in the field color keeps the first word whole
  var img = root.querySelector('img');
  img.addEventListener('error', function () { var f = img.parentNode; f.className = P + '-init ' + P + '-plain'; f.textContent = 'R'; f.setAttribute('aria-hidden', 'true'); root.querySelector('.' + P + '-credit').hidden = true; });

  var held = null, over = null, sheet = root.querySelector('.' + P + '-sheet');
  function paint() {
    var k = over || held;
    root.classList.toggle(P + '-on', !!k);
    root.querySelectorAll('[data-k]').forEach(function (x) { x.classList.toggle(P + '-lit', x.getAttribute('data-k') === k); });
  }
  root.querySelectorAll('[data-k]').forEach(function (x) {
    var k = x.getAttribute('data-k'), lem = x.classList.contains(P + '-lem');
    x.addEventListener('pointerenter', function (ev) { if (ev.pointerType !== 'touch') { over = k; paint(); } });
    x.addEventListener('pointerleave', function () { over = null; paint(); });
    x.addEventListener('focusin', function () { held = k; over = null; paint(); });
    x.addEventListener('focusout', function (ev) { if (!x.contains(ev.relatedTarget)) { held = null; paint(); } });
    if (!lem) return;
    // Enter, Space or a touch on the word goes to its gloss
    function go() { held = k; paint(); var g = root.querySelector('#' + P + '-g' + k); g.scrollIntoView({ block: 'nearest', behavior: t.calm ? 'auto' : 'smooth' }); return g; }
    x.addEventListener('click', go);
    x.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); go().querySelector('a').focus({ preventScroll: true }); } });
  });
  root.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { held = over = null; paint(); if (document.activeElement) document.activeElement.blur(); } });
  if (d.show) { held = d.show; paint(); }
};

/* field-society: an old radio. The subjects of the field are the stations on its glass dial. The needle, the knob,
   the arrow keys and the names all tune it; between stations the neighbours' words are heard over one another. */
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
  function x_(i) { return 12.5 + i * 75 / (N - 1); }
  root.innerHTML = '<div class="' + P + '-top"><p>' + link(d.up) + '</p><div class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</div><p class="' + P + '-rule">' + e(d.rule) + '</p></div>' +
    '<div class="' + P + '-case">' +
      '<div class="' + P + '-bezel"><div class="' + P + '-glass"><div class="' + P + '-scale" aria-hidden="true"></div>' +
        S.map(function (st, i) { return '<button type="button" class="' + P + '-name" data-i="' + i + '" style="--x:' + x_(i).toFixed(2) + '%;--row:' + (i % 4) + '"><span>' + e(st.page) + '</span></button>'; }).join('') +
        '<div class="' + P + '-needle" aria-hidden="true"></div></div></div>' +
      '<div class="' + P + '-cloth"><div class="' + P + '-air">' + S.map(function (st) {
        return '<div class="' + P + '-st"><div class="' + P + '-head">' + link(st.page) + '</div>' + st.words.map(function (w) { return '<p>' + e(w) + '</p>'; }).join('') + '</div>'; }).join('') + '</div></div>' +
      '<div class="' + P + '-panel"><p class="' + P + '-hint">' + e(d.hint) + '</p><div class="' + P + '-knob" tabindex="0" role="slider" aria-label="' + e(d.knob) + '" aria-valuemin="1" aria-valuemax="' + N + '"><i></i></div><span class="' + P + '-gap"></span></div>' +
    '</div>';
  var glass = root.querySelector('.' + P + '-glass'), needle = root.querySelector('.' + P + '-needle'), knob = root.querySelector('.' + P + '-knob'),
    air = root.querySelectorAll('.' + P + '-st'), names = root.querySelectorAll('.' + P + '-name');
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
  }
  var goal = Math.round(pos);
  function set(p) { cancelAnimationFrame(raf); pos = Math.max(0, Math.min(N - 1, p)); goal = Math.round(pos); paint(); }
  function tune(i) {
    i = Math.max(0, Math.min(N - 1, i)); cancelAnimationFrame(raf); goal = i;
    if (t.calm) { pos = i; paint(); return; }
    var from = pos, ms = 420 + Math.min(5, Math.abs(i - from)) * 170, t0 = null;
    raf = requestAnimationFrame(function step(now) {
      if (t0 === null) t0 = now;
      var k = Math.min(1, (now - t0) / ms), q = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      pos = from + (i - from) * q; paint(); if (k < 1) raf = requestAnimationFrame(step);
    });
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
    if (ev.target.closest('a')) return;
    var k = ev.key, n = k === 'ArrowRight' || k === 'ArrowUp' ? goal + 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? goal - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : null;
    if (n != null) { ev.preventDefault(); ev.stopPropagation(); tune(n); }
  });
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link'), b = ev.target.closest('[data-i]');
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); }
    else if (b) {   // a name already in tune opens its page
      var i = +b.getAttribute('data-i');
      if (i === goal && Math.abs(pos - i) < .01) air[i].querySelector('a').click(); else tune(i);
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
  function fit() { widen(); var view = root.closest('.markdown-preview-view'); if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(fit).observe(view); } }
  if (window.ResizeObserver) new ResizeObserver(fit).observe(root);
  paint(); fit();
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
  function feed(i, still) {
    clearTimeout(timer); cur = (i + C.length) % C.length; var k = C[cur], len = k.punch.length, p = 0, s = 0;
    draw(k); mark(); track.style.transform = "none";
    if (still || t.calm) { print(k, k.say.length); at(k, len - 1); if (still) track.style.transform = "none"; return; }
    print(k, 0); card.classList.remove("kft-in"); void card.getBoundingClientRect(); card.classList.add("kft-in");
    function column() { at(k, p); if (++p < len) timer = setTimeout(column, 55); else timer = setTimeout(line, 180); }
    function line() { var q = paper.querySelector("p.kft-wait"); if (q) { q.classList.remove("kft-wait"); timer = setTimeout(line, 380); } }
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
  function to(x, now) { walk.scrollTo({ left: x, behavior: now || t.calm ? "auto" : "smooth" }); if (now || t.calm) mark(); }
  // to the next slab's edge; inside a slab wider than the view, most of a view at a time
  function step(by) {
    var x = walk.scrollLeft, i = 0, far = walk.clientWidth * .8;
    if (by > 0) { while (i < slabs.length - 1 && start(i) <= x + 8) i++; } else { i = slabs.length - 1; while (i > 0 && start(i) >= x - 8) i--; }
    var at = start(i);
    if (by > 0 ? at <= x + 8 || at - x > far * 1.3 : x - at > far * 1.3) at = x + by * far;
    to(at);
  }
  walk.addEventListener("scroll", mark, { passive: true });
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
};

/* field-work: a double-entry account book. An index of accounts, then one opening per account: what is received
   on the left, what it costs and who bears it on the right, and a line of what is still owed carried forward. */
KPiece.kinds["field-work"] = function (root, d, t) {
  var e = t.esc, A = d.accounts, N = A.length, at = 0;
  function link(page, words) { return '<a class="internal-link" href="' + e(page) + '" data-href="' + e(page) + '">' + e(words || page) + "</a>"; }
  // the party stands in the last column in the page's own words, and is marked where it stands in the entry
  function entry(x, side, n) {
    var cr = side === "cr";
    return '<div class="wk-cell wk-' + side + '" style="grid-row:' + (n + 1) + '"><span class="wk-no">' + n + '</span><p><span class="wk-side">' + (cr ? "Cost" : "Received") + ". </span>" + e(x.t) +
      '</p><p class="wk-who"><span class="wk-side">' + (cr ? "Borne by " : "To ") + "</span>" + e(x.who) + "</p></div>";
  }
  function heads(side, b) { return '<div class="wk-heads wk-' + side + '"><span>No.</span><span>' + (side === "dr" ? "What is received" : "What it costs") + "</span><span>" + b + "</span></div>"; }
  function turn(i, words, cls) { return '<button type="button" class="wk-turn ' + cls + '" data-go="' + i + '">' + words + "</button>"; }
  root.className = "kpc kpc-field-work";
  root.innerHTML = '<div class="wk-book"><div class="wk-index"><div class="wk-front"><p class="wk-up">' + link(d.up) + '</p><p class="wk-title" role="heading" aria-level="1">' + e(d.title) + "</p><p>" + e(d.line) + "</p><p>" + e(d.more) + '</p></div><nav class="wk-list" aria-label="Index of accounts"><p class="wk-cap"><span>Index of accounts</span><span>Folio</span></p><ol>' +
    A.map(function (a, i) { return "<li>" + link(a.page) + '<button type="button" class="wk-open" data-go="' + i + '" aria-label="Open the account: ' + e(a.page) + '">' + (i + 2) + "</button></li>"; }).join("") + "</ol></nav></div>" +
    '<div class="wk-accounts">' + A.map(function (a, i) {
      return '<section class="wk-acc" data-i="' + i + '"><div class="wk-top"><span class="wk-fol">' + (i + 2) + '</span><span class="wk-dc">Dr.</span><p role="heading" aria-level="2">' + link(a.page) + '</p><span class="wk-dc">Cr.</span><span class="wk-fol">' + (i + 2) + "</span></div>" +
        '<div class="wk-rows" style="grid-template-rows:max-content repeat(' + a.rows.length + ',auto)">' + heads("dr", "To") + heads("cr", "Borne by") + a.rows.map(function (r, k) { return entry(r.dr, "dr", k + 1) + entry(r.cr, "cr", k + 1); }).join("") + "</div>" +
        '<div class="wk-owed"><p class="wk-carry">Still owed, carried forward</p><ul>' + A.slice(0, i + 1).map(function (b, k) { return "<li" + (k === i ? ' class="wk-new"' : "") + "><span>" + e(b.owed) + '</span><button type="button" data-go="' + k + '" aria-label="Back to the account: ' + e(b.page) + '">fol. ' + (k + 2) + "</button></li>"; }).join("") + "</ul></div>" +
        '<div class="wk-turns">' + (i ? turn(i - 1, "← " + e(A[i - 1].page), "wk-back") : "<span></span>") + (i < N - 1 ? turn(i + 1, e(A[i + 1].page) + " →", "wk-on") : "<span></span>") + "</div></section>";
    }).join("") + "</div></div>";

  var accs = root.querySelectorAll(".wk-acc"), box = root.querySelector(".wk-accounts");
  function show(i) {
    at = i;
    accs.forEach(function (s, k) { s.classList.toggle("wk-cur", k === i); });
    root.querySelectorAll(".wk-open").forEach(function (b, k) { b.parentNode.classList.toggle("wk-here", k === i); if (k === i) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  }
  function go(i) {
    if (i === at || i < 0 || i >= N) return;
    var on = i > at;
    show(i);
    // the leaf goes over: the new opening is uncovered from the side the hand turns it
    if (!t.calm && accs[i].animate) accs[i].animate([{ clipPath: on ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", filter: "brightness(.86)" }, { clipPath: "inset(0 0 0 0)", filter: "brightness(1)" }], { duration: 520, easing: "cubic-bezier(.4,0,.2,1)" });
  }
  show(0);
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); return; }
    var b = ev.target.closest("[data-go]"); if (!b) return;
    var i = +b.dataset.go, inPage = !!b.closest(".wk-acc"), far = b.classList.contains("wk-turn") || root.clientWidth < 700;
    go(i);
    if (inPage) root.querySelector('.wk-open[data-go="' + i + '"]').focus({ preventScroll: true });
    if (far) { var r = box.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .5) box.scrollIntoView({ block: "start", behavior: t.calm ? "auto" : "smooth" }); }
  });
  root.addEventListener("keydown", function (ev) {
    var to = ev.key === "ArrowRight" ? at + 1 : ev.key === "ArrowLeft" ? at - 1 : -1;
    if (to < 0 || to >= N) return;
    ev.preventDefault(); var inPage = !!ev.target.closest(".wk-acc"); go(to); if (inPage) root.querySelector('.wk-open[data-go="' + to + '"]').focus({ preventScroll: true });
  });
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

for(const s of document.querySelectorAll('script.kpc-data')){const r=s.previousElementSibling,D=JSON.parse(s.textContent);KPiece(r,D);for(const a of r.querySelectorAll('a[data-href]')){const u=(D.ways||{})[a.dataset.href];if(u!=null){a.setAttribute('href',u||'./');a.removeAttribute('data-href')}}}
