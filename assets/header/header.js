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

/* descent: one fall inward through the sizes of what exists. Each photograph grows toward the eye from its own point of
   interest and the next, smaller thing opens out of that spot. One measure rolls by powers of ten.
   d.title, d.emblem (data address), d.label, d.after (page opened when the whole fall ends),
   d.scenes: [{id, photo, size (log10 of meters), num, of, jump, alt, focus:[x,y] in the picture, pos:[x,y], zoom, black, filter,
   say:{name?, words, x, y}}] (the last one has no photo: the dark), d.credits.
   Two pictures are alive at once, each drawn once into a canvas with a soft edge, then moved by transform and opacity only. */
KPiece.kinds.descent = function (root, d, t) {
  var p = "kpc-descent", e = t.esc, S = d.scenes, N = S.length, ZOOM = t.calm ? 1 : 10;
  function link(n) { return '<a class="internal-link" data-href="' + e(n) + '" href="' + e(n) + '">' + e(n) + "</a>"; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function credits() { return d.credits.map(function (c) { return '<a href="' + e(c.url) + '">' + e(c.what) + "</a>: " + e(c.by) + ", " + e(c.lic); }).join(". ") + "."; }
  function said(u) { return u ? (u.name ? '<p class="' + p + '-name">' + link(u.name) + "</p>" : "") + '<p class="' + p + '-words">' + e(u.words) + "</p>" : ""; }
  function title() { return '<p class="' + p + '-title">' + (d.emblem ? '<img alt="" src="' + d.emblem + '">' : "") + "<span>" + e(d.title) + "</span></p>"; }

  var made = null, narrow = null;
  function choose() {
    var w = root.clientWidth; if (!w) return;
    var n = w < 760;
    if (n !== narrow) { if (made) made.end(); narrow = n; made = n ? plain() : deep(); }
    else if (made.size) made.size();
  }
  // a small screen: the pictures one under another with their words
  function plain() {
    root.classList.add(p + "-plain");
    root.innerHTML = title() + S.map(function (s) {
      return "<figure>" + (s.photo ? '<img loading="lazy" decoding="async" alt="' + e(s.alt) + '" src="' + e(s.photo) + '">' : "") +
        "<figcaption><b>" + e(s.num) + "</b><span>" + e(s.of) + "</span>" + said(s.say) + "</figcaption></figure>";
    }).join("") + '<p class="' + p + '-credits">' + credits() + "</p>";
    return { end: function () { root.classList.remove(p + "-plain"); } };
  }

  function deep() {
    var SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" }, TOP = 28, BOT = -19, PX = 46, marks = "";
    for (var k = TOP; k >= BOT; k--) marks += '<i style="top:' + (TOP - k) * PX + 'px">10' + String(k).split("").map(function (c) { return SUP[c]; }).join("") + " m</i>";
    root.innerHTML = '<div class="' + p + '-frame"><div class="' + p + '-win" tabindex="0" role="region" aria-label="' + e(d.label) + '">' +
      '<div class="' + p + '-pics" aria-hidden="true"></div><div class="' + p + '-scrim"></div>' +
      '<div class="' + p + '-rule" aria-hidden="true"><div style="height:' + (TOP - BOT) * PX + 'px">' + marks + "</div></div>" +
      '<div class="' + p + '-read"><b></b></div>' +
      S.map(function (s) { return '<p class="' + p + '-of">' + e(s.of) + "</p>"; }).join("") + title() +
      S.map(function (s) { var u = s.say || { x: 0, y: 0 }; return '<div class="' + p + "-say" + (u.name ? "" : " " + p + "-bare") + '" style="left:' + u.x + "%;top:" + u.y + '%">' + said(s.say) + "</div>"; }).join("") +
      '<p class="' + p + '-credits">' + credits() + "</p>" +
      '<p class="' + p + '-hint">Hold to fall</p><button type="button" class="' + p + '-all">Fall the whole way</button>' +
      '<div class="' + p + '-veil"></div></div>' +
      '<nav class="' + p + '-rail" aria-label="Depths">' + S.map(function (s, i) {
        return '<button type="button" data-i="' + i + '" aria-label="' + e(s.jump) + '"><span>' + e(s.jump) + "</span></button>";
      }).join("") + "</nav></div>";
    var frame = root.firstChild;
    function q(c) { return root.querySelector("." + p + "-" + c); }
    function all(c) { return root.querySelectorAll("." + p + "-" + c); }
    var win = q("win"), pics = q("pics"), strip = q("rule").firstChild, read = q("read").firstChild.appendChild(document.createTextNode("")), ofs = all("of"), says = all("say"), ttl = q("title"),
      creds = q("credits"), hint = q("hint"), whole = q("all"), veil = q("veil"), dots = root.querySelectorAll("nav button");
    var W = 0, H = 0, pos = 0, gone = false;

    // ---------- the pictures: loaded and decoded one at a time, kept small as bitmaps
    var bits = [], want = [], busy = false;
    function ready(i) { return i >= N || i < 0 || !S[i].photo || !!bits[i]; }
    function load() {
      if (busy || gone) return;
      var i = want.length ? want.shift() : -1;
      if (i < 0) for (var k = 0; k < N; k++) { var j = (Math.round(pos) + k) % N; if (!ready(j) && !failed[j]) { i = j; break; } }
      if (i < 0 || ready(i)) { if (want.length) load(); return; }
      busy = true;
      var img = new Image(); img.decoding = "async";
      img.onload = function () {
        var s = S[i], box = fit(s, img.naturalWidth, img.naturalHeight, W || 1100, H || 640), rw = Math.round(Math.min(img.naturalWidth, box.w * 1.15));
        createImageBitmap(img, { resizeWidth: rw, resizeQuality: "high" }).then(function (b) { bits[i] = b; busy = false; drop(i); draw(); if (!mode) prepare(); load(); }, fail);
      };
      img.onerror = fail;
      function fail() { failed[i] = (failed[i] || 0) + 1; busy = false; setTimeout(load, 1500); }
      img.src = S[i].photo;
    }
    var failed = [];
    function fit(s, iw, ih, w, h) { // where the whole photograph stands in the window
      var k = Math.max(w / iw, h / ih), z = s.zoom || 1; if (s.black) k = w / iw;
      var dw = iw * k * z, dh = ih * k * z, at = s.pos || [.5, .5];
      return s.black ? { x: at[0] * w - dw / 2, y: at[1] * h - dh / 2, w: dw, h: dh } : { x: (w - dw) * at[0], y: (h - dh) * at[1], w: dw, h: dh };
    }
    function spot(i) { // the point of depth i the next one opens out of, in the window
      var s = S[i], b = bits[i], f = s.focus || [.5, .5], r = b ? fit(s, b.width, b.height, W, H) : { x: 0, y: 0, w: W, h: H };
      return [clamp(r.x + f[0] * r.w, W * .18, W * .82), clamp(r.y + f[1] * r.h, H * .2, H * .8)];
    }

    // ---------- canvases: a few, used again. Each depth has a whole one and one with a soft elliptical edge that lies
    // wholly inside the photograph, so no frame and no repeated picture is ever seen while it opens.
    var Q = 1, pool = [], tmp = document.createElement("canvas");
    for (k = 0; k < 9; k++) { var c = document.createElement("canvas"); pics.appendChild(c); pool.push({ el: c, i: -1, soft: false, full: false }); }
    function drop(i) { pool.forEach(function (c) { if (c.i === i && !c.full) c.i = -1; }); }
    function sheet(i, soft, keep) {
      for (var k = 0; k < pool.length; k++) if (pool[k].i === i && pool[k].soft === soft) { if (!pool[k].full && ready(i)) paint(pool[k], i, soft); return pool[k]; }
      var free = null, far = -1;
      pool.forEach(function (c) { var f = c.i < 0 ? 1e6 : Math.abs(c.i - pos); if ((c.i < 0 || keep.indexOf(c.i) < 0) && f > far) { far = f; free = c; } });
      paint(free, i, soft); return free;
    }
    var made = 0;
    function ahead(k, keep) { // one canvas a frame for the depth after next, so that none is waited for
      if (k < 0 || k >= N || !ready(k) || performance.now() - made < 90) return;
      for (var n = 0; n < 2; n++) { var soft = !n; if (!pool.some(function (c) { return c.i === k && c.soft === soft && c.full; })) { made = performance.now(); hide(sheet(k, soft, keep.concat(k))); return; } }
    }
    function shade(g, w, h, stops) { // keep only an ellipse with a soft edge
      g.save(); g.globalCompositeOperation = "destination-in"; g.setTransform(w / 2, 0, 0, h / 2, w / 2, h / 2);
      var m = g.createRadialGradient(0, 0, 0, 0, 0, 1); stops.forEach(function (x) { m.addColorStop(x[0], "rgba(0,0,0," + x[1] + ")"); });
      g.fillStyle = m; g.fillRect(-1, -1, 2, 2); g.restore();
    }
    function paint(c, i, soft) {
      var s = S[i], el = c.el, cw = Math.round(W * Q), ch = Math.round(H * Q);
      if (el.width !== cw || el.height !== ch) { el.width = cw; el.height = ch; }
      var g = el.getContext("2d"); c.i = i; c.soft = soft; c.full = !s.photo || !!bits[i];
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over";
      g.fillStyle = s.photo ? "#000" : "#05080a"; g.fillRect(0, 0, cw, ch);
      if (s.photo && bits[i]) {
        var b = bits[i], r = fit(s, b.width, b.height, W, H);
        g.filter = s.filter || "none"; // the picture's tone, laid in once
        if (s.black) { // the photograph's own dark edge is melted into the black
          tmp.width = Math.round(r.w * Q); tmp.height = Math.round(r.h * Q); var h = tmp.getContext("2d"); h.drawImage(b, 0, 0, tmp.width, tmp.height);
          shade(h, tmp.width, tmp.height, [[0, 1], [.86, 1], [1, 0]]); g.drawImage(tmp, r.x * Q, r.y * Q);
        } else g.drawImage(b, r.x * Q, r.y * Q, r.w * Q, r.h * Q);
        g.filter = "none";
      }
      if (soft) shade(g, cw, ch, [[0, 1], [.46, 1], [.62, .86], [.76, .5], [.89, .15], [1, 0]]);
    }
    function place(c, cx, cy, fx, fy, k, o, z) { // the window point (fx,fy) of this picture goes to (cx,cy), grown k times about it
      var st = c.el.style;
      st.transform = "translate3d(" + (cx - fx) + "px," + (cy - fy) + "px,0) scale(" + k + ")";
      st.transformOrigin = fx + "px " + fy + "px"; st.opacity = o; st.zIndex = z; st.visibility = "visible"; c.on = true;
    }
    function hide(c) { if (c.on !== false) { c.on = false; c.el.style.opacity = 0; c.el.style.zIndex = 0; c.el.style.visibility = "visible"; } }

    // ---------- the measure
    function num(v) {
      if (v >= 1e9) return num(v / 1e9) + " billion";
      if (v >= 1e6) return num(v / 1e6) + " million";
      if (v >= 100) { var m = Math.pow(10, Math.floor(Math.log10(v)) - 2); return (Math.round(v / m) * m).toLocaleString("en-US"); }
      return v >= 10 ? String(Math.round(v)) : v >= 1 ? v.toFixed(1) : String(+v.toPrecision(2));
    }
    function measure(L) {
      var u = L >= 15 ? [15.976, "light-years"] : L >= 3 ? [3, "kilometers"] : L >= 0 ? [0, "meters"] : L >= -6 ? [-3, "millimeters"] : L >= -12 ? [-9, "nanometers"] : L >= -15 ? [-15, "femtometers"] : [-18, "attometers"];
      return num(Math.pow(10, L - u[0])) + " " + u[1];
    }

    // ---------- one frame
    var shown = [], lastRead = "", readAt = 0, lastDot = -1;
    function opac(el, o) { if (el.o === o) return; el.o = o; el.style.opacity = o; }
    function draw() {
      if (!W || gone) return;
      var i = Math.min(N - 1, Math.floor(pos + 1e-6)), u = clamp(pos - i, 0, 1); if (u < 1e-4) u = 0;
      var j = Math.min(N - 1, i + 1), keep = [i, j], A = sheet(i, false, keep), B = null, Bf = null, live = [A];
      if (u && j !== i) { B = sheet(j, true, keep); Bf = sheet(j, false, keep); live.push(B, Bf); }
      pool.forEach(function (c) { if (live.indexOf(c) < 0) hide(c); });
      if (u && live.length === 3) ahead(j + (dir > 0 ? 1 : -2), [i, j]);
      if (!u) place(A, 0, 0, 0, 0, 1, 1, 1);
      else {
        var F = spot(i), g = Math.min(1, u / .86), m = smooth(g), x = F[0] + (W / 2 - F[0]) * m, y = F[1] + (H / 2 - F[1]) * m;
        var a = Math.pow(ZOOM, Math.pow(u, 1.3)), b = Math.pow(ZOOM, -Math.pow(1 - g, 1.5)), seen = ready(j) ? 1 : 0;
        if (t.calm) place(A, 0, 0, 0, 0, 1, 1, 1); else place(A, x, y, F[0], F[1], a, 1, 1);
        if (B) {
          place(B, t.calm ? W / 2 : x, t.calm ? H / 2 : y, W / 2, H / 2, b, seen * smooth(u / (t.calm ? 1 : .22)), 2);
          place(Bf, t.calm ? W / 2 : x, t.calm ? H / 2 : y, W / 2, H / 2, b, seen * smooth((u - .86) / .14), 3);
        }
      }
      var near = Math.round(pos), still = Math.abs(pos - near) < .002;
      var L = S[i].size + (S[j].size - S[i].size) * u, words = still ? S[near].num : measure(L);
      if (words !== lastRead && (still || performance.now() - readAt > 66)) { read.nodeValue = lastRead = words; readAt = performance.now(); }
      strip.style.transform = "translate3d(0," + (H / 2 - (TOP - L) * PX) + "px,0)";
      for (var k = 0; k < N; k++) {
        var o = Math.round(clamp(1.25 - Math.abs(pos - k) * 3.4, 0, 1) * 100) / 100;
        if (o || shown[k]) { opac(ofs[k], o); opac(says[k], o); shown[k] = o; }
      }
      var small = Math.round((1 - .46 * smooth(pos * 1.6)) * 1000) / 1000; if (ttl.k !== small) { ttl.k = small; ttl.style.transform = "scale(" + small + ")"; }
      opac(creds, Math.round(clamp((pos - (N - 1.4)) / .4, 0, 1) * 100) / 100);
      opac(hint, pos > N - 1.05 ? 0 : 1);
      if (near !== lastDot) { lastDot = near; dots.forEach(function (b, n) { b.classList.toggle("on", n === near); if (n === near) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
    }

    // ---------- moving
    var mode = "", goal = 0, dir = 1, raf = 0, last = 0, speed = 0, wheelAt = 0, fall = null, after = 0, after2 = 0, holdT = 0, held = 0, heldKey = "";
    function run() { if (!raf && !gone) { last = 0; raf = requestAnimationFrame(tick); } }
    function tick(now) {
      raf = 0; if (gone) return; if (!root.isConnected) { rest(); return; }
      var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
      var was = pos;
      if (mode === "hold") {
        speed = Math.min(.62, speed + dt * 1.4); pos = clamp(pos + dir * speed * dt, 0, N - 1);
        if (!ready(Math.ceil(pos))) pos = was;
      } else if (mode === "wheel" || mode === "settle") {
        if (mode === "wheel" && now - wheelAt > 240) settle();
        var step = (goal - pos) * (1 - Math.exp(-dt * 4.6)), min = .12 * dt, max = 1.5 * dt;
        if (Math.abs(step) < min) step = Math.sign(goal - pos) * Math.min(min, Math.abs(goal - pos));
        var nx = pos + clamp(step, -max, max); if (ready(Math.ceil(nx))) pos = nx;
        if (mode === "settle" && Math.abs(goal - pos) < .001) { pos = goal; mode = ""; arrive(); }
      } else if (mode === "fall") {
        if (ready(Math.ceil(pos + .02))) fall.at += dt;
        var T = fall.times, k = fall.k; while (k < T.length - 1 && T[k + 1] <= fall.at) k++; fall.k = k;
        pos = k >= T.length - 1 ? N - 1 : (k + (fall.at - T[k]) / (T[k + 1] - T[k])) / fall.per;
        if (pos >= N - 1) { pos = N - 1; mode = ""; stopped(); after = setTimeout(open, 2200); }
      }
      draw(); sound(Math.abs(pos - was) / dt);
      if (mode) raf = requestAnimationFrame(tick); else { sound(0); prepare(); }
    }
    function prepare() { // while at rest, have the neighbors drawn
      var i = Math.round(pos);
      setTimeout(function () { if (gone || mode || !W) return; [[i + 1, true], [i + 1, false], [i - 1, false]].forEach(function (k) { if (k[0] >= 0 && k[0] < N && ready(k[0])) sheet(k[0], k[1], [i, i + 1, i - 1]); }); }, 30);
    }
    function settle() { // to a depth, leaning the way one was going
      goal = clamp(dir > 0 ? Math.ceil(goal - .12) : Math.floor(goal + .12), 0, N - 1); mode = "settle";
    }
    function arrive() { note(); }
    function stop() { // whatever moves stops where it is
      clearTimeout(after); clearTimeout(after2); clearTimeout(holdT); after = 0;
      if (mode === "fall") stopped();
      mode = ""; speed = 0;
    }
    function label(s) { whole.firstChild.nodeValue = s; } // the words alone, so that the page's styles are not all worked out again
    function stopped() { label("Fall the whole way"); }
    function open() { // the end of the whole fall: the first page inside opens
      after = 0; if (gone || !inView || !root.isConnected || !win.offsetParent || root.ownerDocument.visibilityState !== "visible") return;
      var a = document.createElement("a"); a.className = "internal-link"; a.setAttribute("data-href", d.after); a.setAttribute("href", d.after); a.style.display = "none"; a.textContent = d.after;
      win.appendChild(a); a.click(); a.remove();
    }
    function begin() { // the whole fall, about thirty seconds, slower where there is something to see
      stop(); var per = 40, T = [0], acc = 0;
      for (var k = 1; k <= (N - 1) * per; k++) {
        var x = (k - .5) / per, n = Math.round(x), u = S[n] && S[n].say, linger = u ? (u.name ? 3.6 : 1.5) : .5;
        acc += 1 + linger * Math.exp(-Math.pow((x - n) / .2, 2)) + (x < .4 ? 2 * (1 - x / .4) : 0); T.push(acc);
      }
      T = T.map(function (v) { return v / acc * 28; });
      function go() {
        fall = { times: T, per: per, at: 0, k: 0 }; var k0 = Math.round(pos * per); fall.k = k0; fall.at = T[k0];
        after2 = 0; mode = "fall"; label("Stop"); run();
      }
      if (pos > .01) leap(0, go); else after2 = setTimeout(go, 450); // the sound opens first, the fall after
    }
    var leaping = 0;
    function leap(to, then) { // a long way: through the dark, then the last step falls
      var near = to > pos ? to - 1 : to + 1; if (to === 0) near = 0;
      stop(); veil.classList.add("on"); want = [near, to]; load();
      var tries = 0; clearTimeout(leaping);
      leaping = setTimeout(function wait() {
        if (gone) return;
        if ((!ready(near) || !ready(to)) && tries++ < 80) { leaping = setTimeout(wait, 100); return; }
        pos = near; draw(); veil.classList.remove("on");
        if (then) then(); else { goal = to; dir = to > near ? 1 : -1; mode = "settle"; run(); }
      }, 260);
    }
    function go(i) { if (Math.abs(i - pos) > 2.2) leap(i); else { stop(); dir = i > pos ? 1 : -1; goal = i; mode = "settle"; run(); } }
    function hold(way) { stop(); dir = way; holdT = setTimeout(function () { mode = "hold"; speed = .12; held = 1; run(); }, 130); held = 0; }
    function release() {
      clearTimeout(holdT); if (mode !== "hold") { if (!mode && Math.abs(pos - Math.round(pos)) > .001) { goal = pos; settle(); run(); } return; }
      goal = pos; settle(); run();
    }

    // ---------- sound: two very low tones and a dark rumble, made here; wide, never a whoosh
    var ac = null, au = null, told = 0, sleep = 0;
    function soundOn() { return !!(KPiece.sound && KPiece.sound.on); }
    function wake() {
      if (!soundOn()) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      if (!ac) {
        ac = new A(); var out = ac.createGain(); out.gain.value = .7; out.connect(ac.destination);
        var buf = ac.createBuffer(2, ac.sampleRate * 4, ac.sampleRate);
        for (var c2 = 0; c2 < 2; c2++) { var b = buf.getChannelData(c2), v = 0; for (var n = 0; n < b.length; n++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; b[n] = v * 3.5; } }
        var src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
        var low = ac.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 300; var wind = ac.createGain(); wind.gain.value = 0; src.connect(low); low.connect(wind); wind.connect(out); src.start();
        var drone = ac.createGain(); drone.gain.value = 0; drone.connect(out);
        var osc = [[41.2, -.8], [41.55, .8], [61.7, 0]].map(function (f) { var o = ac.createOscillator(), pan = ac.createStereoPanner(); o.frequency.value = f[0]; pan.pan.value = f[1]; o.connect(pan); pan.connect(drone); o.start(); return o; });
        au = { out: out, low: low, wind: wind, drone: drone, osc: osc };
      }
      clearTimeout(sleep); if (ac.state === "suspended") ac.resume();
    }
    var atoms = S.findIndex(function (s) { return s.id === "atoms"; });
    function sound(v) {
      if (!ac || !au) return; var now = ac.currentTime;
      if (v && performance.now() - told < 60) return; told = performance.now();
      var on = soundOn() ? 1 : 0, fast = Math.min(1, v / .7), thin = 1 - .97 * smooth((pos - (atoms - 5)) / 5), rise = .45 + .55 * smooth(pos / 6);
      au.wind.gain.setTargetAtTime(on * .34 * fast * thin * rise, now, .25);
      au.low.frequency.setTargetAtTime(110 + 420 * fast * thin, now, .3);
      au.drone.gain.setTargetAtTime(on * (v ? .09 : 0) * thin, now, v ? .4 : .7);
      au.osc[2].frequency.setTargetAtTime(61.7 - 12 * pos / N, now, .3);
      clearTimeout(sleep); if (!v) sleep = setTimeout(function () { if (ac && ac.state === "running") ac.suspend(); }, 4000);
    }
    function note() { // arriving: one low, soft tone
      if (!ac || !soundOn()) return; wake();
      var now = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 98 - 40 * pos / N; g.gain.setValueAtTime(.0001, now); g.gain.exponentialRampToValueAtTime(.09 * (pos > atoms - 1 ? .25 : 1), now + .25); g.gain.exponentialRampToValueAtTime(.0001, now + 1.8);
      o.connect(g); g.connect(au.out); o.start(now); o.stop(now + 2);
    }

    // ---------- the one way to use it
    function inControl(x) { return x.target.closest("a, button"); }
    frame.addEventListener("pointerdown", function (x) {
      wake(); var was = mode;
      if (was === "fall" || after || after2) { stop(); if (x.target.closest("." + p + "-all")) whole.dataset.ate = "1"; x.preventDefault(); return; }
      if (x.button || inControl(x) || !x.target.closest("." + p + "-win")) return;
      x.preventDefault(); win.focus({ preventScroll: true }); try { win.setPointerCapture(x.pointerId); } catch (er) {}
      pressed = true; hold(1);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (n) { win.addEventListener(n, function () { if (pressed) { pressed = false; if (mode === "hold" || mode === "") release(); } }); });
    whole.addEventListener("click", function () { if (whole.dataset.ate) { delete whole.dataset.ate; return; } wake(); if (mode === "fall") stop(); else begin(); });
    dots.forEach(function (b) { b.addEventListener("click", function () { wake(); go(+b.dataset.i); }); });
    var inView = false, heard = null, pressed = false;
    function listen(yes) { // the two listeners outside the piece are there only while it is in view
      if (heard) { heard.removeEventListener("keydown", onKey, true); heard.removeEventListener("wheel", seen, true); heard = null; }
      if (yes) { heard = root.ownerDocument; heard.addEventListener("keydown", onKey, true); heard.addEventListener("wheel", seen, { capture: true, passive: true }); }
    }
    function rest() { // out of view: everything stops at the nearest depth, and nothing is left running or waiting
      stop(); clearTimeout(leaping); cancelAnimationFrame(raf); raf = 0; veil.classList.remove("on"); heldKey = ""; wheelAt = 0;
      pos = goal = clamp(Math.round(pos), 0, N - 1);
      if (ac) { clearTimeout(sleep); ac.close(); ac = au = null; } // made again at the next touch
    }
    function fresh() { pool.forEach(function (c) { c.i = -1; c.full = false; c.on = undefined; }); shown = []; lastRead = ""; lastDot = -1; W = 0; size(); load(); }
    var watch = new IntersectionObserver(function (es) {
      var now = es[es.length - 1].isIntersecting; if (now === inView) return; inView = now;
      if (now) { listen(true); fresh(); } else { listen(false); rest(); }
    });
    watch.observe(win);
    function onKey(x) {
      if (x.key === "Escape" && (mode === "fall" || after)) { stop(); x.preventDefault(); x.stopPropagation(); }
    }
    frame.addEventListener("keydown", function (x) {
      var way = x.key === "ArrowDown" ? 1 : x.key === "ArrowUp" ? -1 : 0; if (!way || x.ctrlKey || x.altKey || x.metaKey) return;
      if (mode !== "hold" && (way > 0 ? pos >= N - 1.001 : pos <= .001)) return; // at an end the page has the key
      x.preventDefault(); x.stopPropagation(); if (x.repeat) return; wake(); heldKey = x.key; hold(way);
      holdT && (held = 0);
    });
    frame.addEventListener("keyup", function (x) {
      if (x.key !== heldKey) return; heldKey = "";
      if (mode === "hold") release(); else { clearTimeout(holdT); go(clamp(Math.round(pos) + dir, 0, N - 1)); }
    });
    // the wheel falls only while the pointer is over the picture; a page already being scrolled passes through; at either end it goes back to the page
    var outside = 0, ended = 0;
    function seen(x) { if (!root.contains(x.target)) outside = performance.now(); }
    win.addEventListener("wheel", function (x) {
      var now = performance.now(), dy = x.deltaY * (x.deltaMode === 1 ? 32 : x.deltaMode === 2 ? H : 1);
      if (!dy || x.ctrlKey) return;
      if (now - outside < 260) { outside = now; return; }
      var way = dy > 0 ? 1 : -1, atEnd = way > 0 ? pos >= N - 1.001 : pos <= .001;
      if (atEnd && mode !== "fall") { if (now - ended > 350) return; ended = now; x.preventDefault(); return; }
      x.preventDefault(); wake();
      if (mode !== "wheel") { stop(); goal = pos; mode = "wheel"; }
      dir = way; wheelAt = now; goal = clamp(goal + clamp(dy, -240, 240) / 420, Math.max(0, pos - 1.3), Math.min(N - 1, pos + 1.3));
      if (goal <= 0 || goal >= N - 1) ended = now;
      run();
    }, { passive: false });

    function size() {
      var w = win.clientWidth, h = win.clientHeight; if (!w || (w === W && h === H)) return;
      W = w; H = h; pool.forEach(function (c) { c.i = -1; }); draw(); prepare();
    }
    function end() { gone = true; stop(); cancelAnimationFrame(raf); raf = 0; clearTimeout(leaping); watch.disconnect(); listen(false); if (ac) { ac.close(); ac = null; } }
    if (KPiece.sound) KPiece.sound.toggle(root);
    size(); load();
    root.descent = { // for proof pictures
      n: N, set: function (v) { stop(); pos = v; want = [Math.floor(v), Math.ceil(v)]; load(); draw(); }, ready: function (v) { return ready(Math.floor(v)) && ready(Math.ceil(v)); }, get pos() { return pos; }, get mode() { return mode; }
    };
    return { size: size, end: end };
  }

  new ResizeObserver(choose).observe(root);
  choose();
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

/* the darkroom over the card catalogue. Twelve drawers, one for each subject. Pulling one sends its negative up into the
   developing tray, where the print comes out of the paper, shadows first, and stands beside that drawer's typed cards.
   One thing at a time: the last print goes back to its peg, the negative comes up, the paper goes in, the picture comes.
   The drawers are the only way of choosing. Scrolling changes nothing. The cord lets in the white light: what was never fixed goes black. */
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
  var P = d.prints, uid = "kn" + Math.random().toString(36).slice(2, 7);
  function src(i) { return "https://commons.wikimedia.org/wiki/Special:FilePath/" + encodeURIComponent(P[i].file) + "?width=500"; }
  // one print: the picture on its paper. To be developed it is laid down in five still layers, each holding only what is
  // darker than its own threshold, so bringing them up in turn gives the shadows first and the highlights last. Each layer
  // is baked once, ahead of time, one to a frame, so that nothing is ever filtered while something moves
  var TONES = [.22, .42, .62, .82], baked = {}, jobs = [], pumping = 0;
  function sheet(i) { return '<span class="kn-stk"><img class="kn-b" src="' + esc(src(i)) + '" alt="" decoding="async"></span>'; }
  function pump() { pumping = requestAnimationFrame(function () { var j = jobs.shift(); if (j) j(); if (jobs.length && root.isConnected) pump(); else pumping = 0; }); }
  function job(f) { jobs.push(f); if (!pumping) pump(); }
  function bake(i, k) {
    var key = i + ":" + k, m = asked[i]; if (baked[key]) return baked[key];
    var c = document.createElement("canvas"), sm = Math.min(1, 560 / Math.max(m.naturalWidth, m.naturalHeight, 1)); c.width = Math.round(m.naturalWidth * sm) || 1; c.height = Math.round(m.naturalHeight * sm) || 1;
    var x = c.getContext("2d"); if (k < 4) x.filter = "url(#" + uid + "t" + k + ")"; if (m.naturalWidth) x.drawImage(m, 0, 0, c.width, c.height);
    c.className = "kn-b";
    return (baked[key] = c);
  }
  function prepare(i, f) {
    load(i, function () {
      [0, 1, 2, 3, 4].forEach(function (k) { if (!baked[i + ":" + k]) job(function () { bake(i, k); }); });
      if (f) job(f);
    });
  }
  // the five layers themselves, laid into a paper, still blank. There is one set to a print: whoever shows it holds it
  function lay5(box, i) {
    box.textContent = "";
    for (var k = 0; k < 5; k++) { var c = bake(i, k); if (c.getAnimations) c.getAnimations().forEach(function (a) { a.cancel(); }); c.style.opacity = 0; c.style.display = ""; box.appendChild(c); }
  }
  var filters = '<svg class="kn-defs" width="0" height="0" aria-hidden="true">' + TONES.map(function (T, k) {
    return '<filter id="' + uid + "t" + k + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 -3 -5.9 -1.1 0 ' + (T * 10).toFixed(1) + '"/></filter>';
  }).join("") + "</svg>";
  function tone(p, k) { return Math.max(0, Math.min(1, (p * 1.2 - k * .2) / .4)); }
  function developTo(box, p) {
    var L = box.querySelectorAll(".kn-b"), n = L.length;
    for (var k = 0; k < n; k++) { L[k].style.opacity = tone(p, k + 5 - n).toFixed(3); L[k].style.display = p >= 1 && k < n - 1 ? "none" : ""; }
  }
  function paint(w, h, draw) { var c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"), s = 29; if (!x) return "none"; draw(x, function () { return (s = s * 16807 % 2147483647) / 2147483647; }); return "url(" + c.toDataURL() + ")"; }
  // white enamel over steel: mottled, stained, and chipped to the black at the rim
  root.style.setProperty("--enamel", paint(600, 440, function (x, r) {
    for (var i = 0; i < 90; i++) { var a = r() * 600, b = r() * 440, q = 14 + r() * 60, g = x.createRadialGradient(a, b, 0, a, b, q); g.addColorStop(0, r() < .5 ? "rgba(255,252,240,.22)" : "rgba(120,96,60,.1)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2); }
    for (var j = 0; j < 2600; j++) { x.fillStyle = "rgba(40,30,20," + r() * .22 + ")"; x.fillRect(r() * 600, r() * 440, 1, 1); }
    for (var n = 0; n < 26; n++) { var side = n % 4, cx = side === 0 ? r() * 600 : side === 1 ? 596 : side === 2 ? r() * 600 : 4, cy = side === 0 ? 4 : side === 1 ? r() * 440 : side === 2 ? 436 : r() * 440; x.fillStyle = "#14100d"; x.beginPath(); for (var v = 0; v < 8; v++) { var R = 2 + r() * 6; x.lineTo(cx + Math.cos(v * .8) * R, cy + Math.sin(v * .8) * R * .7); } x.fill(); x.strokeStyle = "rgba(130,70,35,.8)"; x.lineWidth = 1.2; x.stroke(); }
  }));
  root.style.setProperty("--tongs", paint(300, 80, function (x, r) {
    [[1, 14], [-1, 66]].forEach(function (arm) {
      var d2 = arm[0], y = arm[1]; x.save(); x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 7; x.shadowOffsetY = 6;
      x.beginPath(); x.moveTo(292, 40 - 5 * d2); x.quadraticCurveTo(150, y - 8 * d2, 14, y - 2 * d2); x.quadraticCurveTo(0, y + 6 * d2, 16, y + 10 * d2); x.quadraticCurveTo(150, y + 9 * d2, 292, 40 + 3 * d2); x.closePath();
      var g = x.createLinearGradient(0, y - 10, 0, y + 12); g.addColorStop(0, "#d9ac6c"); g.addColorStop(.5, "#a8763c"); g.addColorStop(1, "#5d3b18"); x.fillStyle = g; x.fill(); x.restore(); x.save(); x.clip();
      for (var i = 0; i < 60; i++) { x.strokeStyle = "rgba(60,30,8," + (.1 + r() * .3) + ")"; x.lineWidth = r() * 1.2; var yy = r() * 80; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(100, yy + r() * 8 - 4, 200, yy + r() * 8 - 4, 300, yy); x.stroke(); }
      x.restore();
    });
    x.fillStyle = "#8b8578"; x.fillRect(268, 32, 16, 16); x.fillStyle = "#d8d2c2"; x.beginPath(); x.arc(276, 40, 4, 0, 7); x.fill();
  }));
  root.style.setProperty("--dial", paint(200, 200, function (x, r) {
    var g = x.createLinearGradient(20, 20, 180, 180); g.addColorStop(0, "#e9e3d2"); g.addColorStop(.4, "#6e685c"); g.addColorStop(.6, "#c5beac"); g.addColorStop(1, "#2b2822");
    x.fillStyle = g; x.beginPath(); x.arc(100, 100, 99, 0, 7); x.fill(); x.fillStyle = "#15120f"; x.beginPath(); x.arc(100, 100, 86, 0, 7); x.fill();
    x.strokeStyle = x.fillStyle = "#e6dcc0"; x.font = "bold 21px Courier New,monospace"; x.textAlign = "center"; x.textBaseline = "middle";
    for (var i = 0; i < 60; i++) { var a = i / 60 * 6.2832, L = i % 5 ? 6 : 13; x.lineWidth = i % 5 ? 1.2 : 2.6; x.beginPath(); x.moveTo(100 + Math.sin(a) * 82, 100 - Math.cos(a) * 82); x.lineTo(100 + Math.sin(a) * (82 - L), 100 - Math.cos(a) * (82 - L)); x.stroke(); if (i % 15 === 0) x.fillText(i || 60, 100 + Math.sin(a) * 54, 100 - Math.cos(a) * 54); }
    for (var n = 0; n < 700; n++) { x.fillStyle = "rgba(255,240,210," + r() * .08 + ")"; x.fillRect(14 + r() * 172, 14 + r() * 172, 1, 1); }
  }));
  var bench = '<div class="kn-bench">' +
    '<div class="kn-wire"><span class="kn-lamp" aria-hidden="true"><i></i></span><div class="kn-line" role="group" aria-label="Prints on the line">' + D.map(function (w, i) {
      return '<span class="kn-peg"><s aria-hidden="true"></s><span class="kn-leafp"></span><em>' + w.no + "</em></span>";
    }).join("") + '</div><button type="button" class="kn-cord"><i aria-hidden="true"></i><b aria-hidden="true"></b><span>White light</span></button></div>' +
    '<div class="kn-work"><div class="kn-wet"><div class="kn-bath" tabindex="0" role="button" aria-label="Rock the developing tray"><div class="kn-well"><div class="kn-paper"></div><canvas class="kn-water" aria-hidden="true"></canvas></div><i class="kn-tongs" aria-hidden="true"></i></div>' +
    '<div class="kn-ledge"><span class="kn-timer" aria-hidden="true"><i></i></span><p class="kn-credit" aria-live="polite"></p></div></div>' +
    '<section class="kn-tray" aria-live="polite"></section></div></div>';
  root.innerHTML = '<div class="kn">' + filters +
    '<header class="kn-top"><p class="kn-up">' + link(d.up, esc(d.up)) + '</p><h1>' + esc(d.title) + '</h1><p class="kn-lead">' + esc(d.lead) + "</p></header>" +
    bench + '<div class="kn-cab" role="group" aria-label="Drawers">' + D.map(function (w, i) {
      return '<div class="kn-cell"><button type="button" class="kn-dr" data-i="' + i + '" aria-pressed="false"><span class="kn-hold"><span class="kn-lab"><i>' + w.no + "</i>" + esc(w.page) + '</span></span><span class="kn-pull" aria-hidden="true"></span></button></div>';
    }).join("") + "</div>" +
    '</div><a class="internal-link kn-way" href="' + esc(d.show) + '" data-href="' + esc(d.show) + '" tabindex="-1" aria-hidden="true">' + esc(d.show) + "</a>";
  var SHADE = '<style>.kn-stk{display:block;position:relative;width:100%;height:100%;background:#f3eee0}' +
    '.kn-stk>.kn-b{will-change:opacity;position:absolute;left:0;top:0;width:100%!important;height:100%!important;max-width:none!important;margin:0!important}' +
    '.kn-dim{position:absolute;inset:0;background:#0b0302f5;will-change:opacity}' +
    '.kn-room{position:absolute;left:0;right:0;overflow:hidden}' +
    '.kn-safe{position:absolute;inset:0;background:radial-gradient(55% 45% at 4% 0,#e0341699,#8a120850 45%,transparent 75%),radial-gradient(90% 40% at 50% 100%,#3a0d0670,transparent),linear-gradient(#1d0906,#0c0403);will-change:opacity}' +
    '.kn-lit{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;will-change:opacity}' +
    '.kn-bulb{position:absolute;left:50%;top:-140px;width:520px;height:440px;margin-left:-260px;background:radial-gradient(closest-side,#fff3d0b0,#ffe2a040 55%,transparent);opacity:0;will-change:opacity}' +
    '.kn-twine{position:absolute;left:0;right:0;height:3px;background:repeating-linear-gradient(115deg,#8d6c46 0 3px,#4d3720 3px 5px);box-shadow:0 4px 4px #000a,0 12px 6px #0004}' +
    '.kn-hung{position:absolute;margin:0!important;will-change:transform}' +
    '.kn-hung>s{position:absolute;left:50%;top:-14px;width:12px;height:30px;margin-left:-6px;border-radius:3px;z-index:2;text-decoration:none;background:linear-gradient(transparent 11px,#6f685c 11px 14px,transparent 14px),linear-gradient(90deg,#e6b978,#b07c40 50%,#6c4419);box-shadow:2px 3px 4px #000a}' +
    '.kn-hung>div{position:relative;width:100%;height:100%;padding:5px;box-sizing:border-box;background:#f3eee0;border-radius:1px 2px 12px 3px/1px 2px 5px 2px;box-shadow:4px 8px 12px #000b}' +
    '.kn-hung>div>i{position:absolute;inset:0;border-radius:inherit;pointer-events:none}' +
    '.kn-red{background:radial-gradient(60% 34% at 28% 16%,#ffd9c055,transparent 70%),linear-gradient(112deg,transparent 30%,#ffe6d42e 38%,transparent 47%,transparent 68%,#ffd2bc1c 73%,transparent 80%),linear-gradient(105deg,#e2503050,#8a16085c 70%,#4a060070),linear-gradient(0deg,#3a060055,transparent 24%)}' +
    '.kn-shade{background:#120301}' +
    '.kn-black{background:#060505;opacity:0}' +
    '.kn-hung figcaption{position:absolute;left:-16px;right:-16px;top:calc(100% + 5px);margin:0;text-align:center;font:700 15px/1.15 "Courier New",Courier,monospace;opacity:0}' +
    '.kn-hung.told figcaption{opacity:1;color:#f7e9d8;text-shadow:0 1px 3px #000}' +
    '.kn-in.white .kn-hung.told figcaption{color:#170f07;text-shadow:0 0 4px #efe6cf,0 0 6px #efe6cf}' +
    '.kn-fixer{position:absolute;z-index:1;box-sizing:border-box;border-radius:20px;background:var(--enamel) center/100% 100%,#c9c0ab;box-shadow:inset 0 0 0 5px #151821,inset 0 0 0 6px #6b7287,0 12px 16px #000b}' +
    '.kn-fixer::after{content:"";position:absolute;inset:12px;border-radius:11px;background:linear-gradient(150deg,#5e2a1e,#96594a 45%,#6d382c);box-shadow:inset 4px 6px 10px #1a0502cc}' +
    '.kn-fixer b{position:absolute;z-index:1;left:50%;bottom:-11px;transform:translateX(-50%);padding:2px 12px;background:#e8dec3;color:#241b11;border-radius:2px;box-shadow:0 2px 4px #000a;font:700 15px/1.3 "Courier New",Courier,monospace;text-transform:uppercase}' +
    '.kn-liquid{position:absolute;z-index:5;border-radius:11px;pointer-events:none;background:linear-gradient(160deg,transparent 18%,#ffd9c838 30%,transparent 40%,transparent 62%,#ffd9c826 70%,transparent 80%)}' +
    'p.kn-named{position:absolute;z-index:6;left:50%;bottom:10px;transform:translate(-50%,0);box-sizing:border-box;width:min(680px,94%);padding:11px 18px 12px!important;background:#f1ead6;color:#1d140b;text-align:center;box-shadow:0 10px 22px #000b;opacity:0;font:700 19px/1.35 "Courier New",Courier,monospace}' +
    'p.kn-named b{display:block;margin-top:5px;color:#7a2d1f;text-transform:uppercase;font-size:16px}' +
    '.kn-mini{width:100%;height:auto;aspect-ratio:var(--a);box-shadow:3px 5px 7px #000b;border:3px solid #f3eee0}' +
    'p{margin:0}' +
    'p.kn-named em{display:block;font-style:normal;font-size:23px;margin-bottom:4px}' +
    'a.external-link{display:block;color:#7a2d1f;text-decoration:underline;font-weight:400}' +
    '.kn-negimg{display:block;width:100%;height:100%;object-fit:cover;filter:invert(1) grayscale(1) sepia(.7) brightness(.8)}</style>';
  function shut(el) { return el.shadowRoot || el.attachShadow({ mode: "open" }); }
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
  var sets = {}, showing = null;
  function typed() {
    var html = "";
    D.forEach(function (w, i) {
      var n = w.cards.length;
      w.cards.forEach(function (c, k) {
        html += '<div class="kn-set" data-k="' + i + "-" + k + '" style="display:none"><div class="kn-tabs">' + w.cards.map(function (x, j) {
            return '<button type="button" class="kn-tab' + (j === k ? " on" : "") + '" data-c="' + j + '" aria-pressed="' + (j === k) + '">' + esc(x.tab) + "</button>"; }).join("") + "</div>" +
          '<div class="kn-stack" style="--behind:' + (n - 1 - k) + '"><i></i><i></i><i></i>' +
          '<article class="kn-card"><header><span>' + w.no + '</span><b class="kn-cn">' + esc(w.page) + "</b>" + link(w.page, "Read the page \u2192", "kn-read", "Read " + w.page) + "</header>" +
          '<div class="kn-text">' + body(w, c) + '</div><footer><button type="button" class="kn-step" data-s="-1" aria-label="Previous card">\u2039</button><b aria-hidden="true"></b>' +
          "<span>" + (k + 1) + " of " + n + '</span><button type="button" class="kn-step" data-s="1">Next card \u203a</button></footer></article></div></div>';
      });
    });
    tray.innerHTML = html;
    [].forEach.call(tray.children, function (e) { sets[e.getAttribute("data-k")] = e; });
  }
  function show(move) {
    drs.forEach(function (b, i) { b.classList.toggle("out", i === at); b.setAttribute("aria-pressed", i === at); });
    if (showing) showing.style.display = "none";
    showing = sets[at + "-" + card]; showing.querySelector(".kn-card").classList.toggle("in", !!move && !t.calm); showing.style.display = "";
  }
  var busy = false, next = null, later = [], gen = 0;
  function then(f, ms) { later.push(setTimeout(function () { if (root.isConnected) f(); }, ms)); }
  function tell(i) {
    var p = P[i];
    shut(credit).innerHTML = i < 0 ? "" : SHADE + "<span>" + esc(p.cap) + '</span> <a class="external-link" href="' + esc(p.page) + '" target="_blank" rel="noopener">' + esc(p.credit) + "</a>";
    credit.style.visibility = i < 0 ? "hidden" : "";
  }
  // a print already standing in the tray, developed
  function stand(i) {
    inBath = i; done[i] = true; shut(paperEl).innerHTML = SHADE + sheet(i); paperEl.className = "kn-paper up";
    tell(i);
    hang(); fit();
  }
  // the cord stops the bench where it would have ended up, so nothing goes on underneath the wall
  function settle() {
    if (!busy) return;
    gen++; later.forEach(clearTimeout); later = []; busy = false; next = null; dev = null; hand.style.transform = "";
    if (paperEl.getAnimations) paperEl.getAnimations().forEach(function (a) { a.cancel(); });
    if (neg.getAnimations) neg.getAnimations().forEach(function (a) { a.cancel(); }); neg.style.display = "none";
    drs.forEach(function (b) { b.classList.remove("asked"); });
    if (inBath >= 0) done[inBath] = true; stand(at);
  }
  function pull(i) {
    if (busy) {   // the print in the tray is finished first; this drawer stands a little open until its turn
      next = i === at ? null : i; drs.forEach(function (b, k) { b.classList.toggle("asked", k === next); });
      slide(0, .5, .12, true); if (next !== null && dev) dev.hurry = 4; return;
    }
    if (i === inBath) { if (at !== i) { at = i; card = 0; show(true); } rock(2.4); slosh(0); return; }
    begin(i);
  }
  function begin(i) {
    var was = at, old = inBath; busy = true; next = null; at = i; card = 0; show(true);
    drs.forEach(function (b) { b.classList.remove("asked"); });
    if (was !== i) { brass(0); slide(.02, 1, .17, true); slide(.05, .5, .1, false); }
    riffle(.2, Math.min(5, D[i].cards.length + 1)); setDown(t.calm ? .1 : .3);
    var r = bathEl.getBoundingClientRect(), v = root.closest(".markdown-preview-view"), top = v ? Math.max(0, v.getBoundingClientRect().top) : 0;
    if (r.top < top - 4 || r.bottom > innerHeight + 4) work.scrollIntoView({ block: "start", behavior: t.calm ? "auto" : "smooth" });
    if (t.calm) { develop(i); return; }
    prepare(i);
    back(old, function () { fly(i, function () { develop(i); }); });
  }
  function leaf(i, sel) { var was = card; card = (i + D[at].cards.length) % D[at].cards.length; show(true);
    if (card !== was) { riffle(0, Math.min(5, Math.abs(card - was))); setDown(t.calm ? .06 : .27); } else flick(0, .7); var f = showing.querySelector(sel); if (f) f.focus({ preventScroll: true }); }
  // ---- the bench ----
  function $(c) { return root.querySelector(".kn-" + c); }
  var work = $("work"), bathEl = $("bath"), well = $("well"), paperEl = $("paper"), water = $("water"), hand = root.querySelector(".kn-timer i"), credit = $("credit"), way = $("way"), cord = $("cord");
  var neg = document.createElement("div"); neg.className = "kn-neg"; neg.setAttribute("aria-hidden", "true"); neg.style.display = "none"; root.appendChild(neg);
  var wallEl = document.createElement("div"); wallEl.className = "kn-wall"; root.querySelector(".kn").appendChild(wallEl); shut(wallEl);
  var pegs = [].slice.call(root.querySelectorAll(".kn-peg")), done = [], inBath = -1, dev = null, raf = 0, last = 0, ang = 0, vel = 0, wet = 0, phase = 0, drag = null, G = null, asked = {};
  function load(i, f) {
    var m = asked[i];
    if (!m) {
      m = asked[i] = new Image(); m.ready = [];
      var got = function () { m.got = true; m.ready.splice(0).forEach(function (g) { g(); }); };
      m.onload = function () { if (m.decode) m.decode().then(got, got); else got(); }; m.onerror = got; m.src = src(i);
    }
    if (f) { if (m.got) f(); else m.ready.push(f); }
  }
  function hang() {
    pegs.forEach(function (b, i) {
      var l = b.querySelector(".kn-leafp"), has = !!(done[i] && i !== inBath);
      b.classList.toggle("away", i === inBath);
      if (has === l.classList.contains("has")) return;
      l.classList.toggle("has", has); shut(l).innerHTML = has ? SHADE + sheet(i) : "";
      if (has) { var m = l.shadowRoot.lastChild; m.classList.add("kn-mini"); m.style.setProperty("--a", P[i].w + "/" + P[i].h); if (P[i].h > P[i].w) { m.style.width = "auto"; m.style.height = "100%"; } }
    });
  }
  function fit() {
    if (inBath < 0 || !well.clientWidth) return;
    var p = P[inBath], W = well.clientWidth - 34, H = well.clientHeight - 30, k = Math.min(W / p.w, H / p.h);
    paperEl.style.width = Math.round(p.w * k) + 16 + "px"; paperEl.style.height = Math.round(p.h * k) + 16 + "px";
    water.width = well.clientWidth; water.height = well.clientHeight; drawWater();
  }
  function develop(i) {
    inBath = i; hang();
    var p = P[i];
    paperEl.className = "kn-paper" + (t.calm ? "" : " slip"); shut(paperEl).innerHTML = SHADE + '<span class="kn-stk"></span>'; void paperEl.offsetWidth;
    var svg = paperEl.shadowRoot.lastChild; fit();
    tell(i);
    var me = dev = { i: i, p: 0, wait: .65, age: 0, tick: -1, svg: svg, quiet: false, ready: false, hurry: next === null ? 1 : 4 };
    if (t.calm) { svg.innerHTML = '<img class="kn-b" src="' + esc(src(i)) + '" alt="">'; finish(); return; }
    prepare(i, function () { if (dev !== me) return; lay5(svg, i); me.ready = true; wake(); });
    hum(0); slosh(.1); clink(.35); bathEl.classList.remove("dip"); void bathEl.offsetWidth; bathEl.classList.add("dip");
    rock(1.7); wake();
  }
  function finish() {
    var me = dev; dev = null; done[me.i] = true; developTo(me.svg, 1);
    paperEl.classList.add("up"); hand.style.transform = "rotate(0deg)";
    if (!me.quiet && !t.calm) { clink(0); drip(.18, 1); }
    // the print stands clear of the liquid before anything else may happen
    then(function () { busy = false; if (next !== null) { var n = next; next = null; if (n !== inBath) begin(n); } }, t.calm ? 0 : 750);
  }
  // the print that was in the tray goes back up to its own peg
  function back(i, go) {
    if (i < 0 || !paperEl.animate) { go(); return; }
    var a = paperEl.getBoundingClientRect(), b = pegs[i].querySelector(".kn-leafp").getBoundingClientRect();
    clink(0); rub(.08, 2600, 1, .05, .25, "bandpass", 900, .08);
    var g = gen, an = paperEl.animate([{}, { transform: "translate(-50%,-52%) translate(" + (b.left + b.width / 2 - a.left - a.width / 2) + "px," + (b.top + b.height / 2 - a.top - a.height / 2) + "px) scale(" + Math.min(1, b.width / a.width) + ")" }], { duration: 620, easing: "cubic-bezier(.4,.05,.3,1)", fill: "forwards" });
    an.onfinish = function () { if (g !== gen || !root.isConnected) return; done[i] = true; inBath = -1; shut(paperEl).innerHTML = ""; paperEl.className = "kn-paper empty"; tell(-1); an.cancel(); hang(); setDown(0); go(); };
  }
  // then the negative comes up out of the drawer to the tray
  function fly(i, go) {
    if (!bathEl.animate) { go(); return; }
    var g = gen;
    load(i, function () {
      if (g !== gen) return;
      var o = root.getBoundingClientRect(), a = drs[i].getBoundingClientRect(), b = well.getBoundingClientRect(), n = neg;
      shut(n).innerHTML = SHADE + '<img class="kn-negimg" src="' + esc(src(i)) + '" alt="">'; n.style.display = "";
      var x0 = a.left - o.left + a.width / 2 - 58, y0 = a.top - o.top + 10, x1 = b.left - o.left + b.width / 2 - 58, y1 = b.top - o.top + b.height / 2 - 46;
      rub(0, 3200, 1.2, .06, .3, "bandpass", 1400, .1);
      var an = n.animate([{ transform: "translate(" + x0 + "px," + y0 + "px) rotate(0deg) scale(.8)", opacity: 1 }, { transform: "translate(" + (x0 + x1) / 2 + "px," + (Math.min(y0, y1) - 40) + "px) rotate(-9deg) scale(1.25)", opacity: 1, offset: .45 }, { transform: "translate(" + x1 + "px," + y1 + "px) rotate(3deg) scale(1.15)", opacity: 1, offset: .8 }, { transform: "translate(" + x1 + "px," + y1 + "px) rotate(0deg) scale(1.1)", opacity: 0 }], { duration: 900, easing: "cubic-bezier(.35,.6,.35,1)", fill: "forwards" });
      an.onfinish = function () { n.style.display = "none"; an.cancel(); if (g === gen && root.isConnected) go(); };
    });
  }
  function rock(v) { vel += (ang > 0 ? -1 : 1) * v * .55; wet = Math.min(1, wet + v * .35); wake(); }
  function drawWater() {
    var x = water.getContext("2d"), W = water.width, H = water.height; if (!x || !W) return;
    x.clearRect(0, 0, W, H); x.lineCap = "round";
    // the lamp lying on the surface: a long soft bar that breaks up as the liquid moves
    function swell(y, amp, n) { x.beginPath(); for (var i = 0; i <= 24; i++) { var u = i / 24, yy = y + Math.sin(u * n + phase * 2.2) * amp + Math.sin(u * n * 2.3 - phase * 1.4) * amp * .45 + (u - .5) * ang * 16; if (i) x.lineTo(u * W, yy); else x.moveTo(0, yy); } }
    var deep = x.createLinearGradient(0, 0, 0, H); deep.addColorStop(0, "rgba(60,8,2,.02)"); deep.addColorStop(1, "rgba(60,8,2,.3)");
    swell(H * .12 - ang * 9, 3 + wet * 16, 7); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fillStyle = deep; x.fill();
    [[.12, .5, 3, 7], [.12, .14, 16, 7], [.36, .09, 26, 5], [.58, .06, 9, 9], [.8, .11, 34, 4], [.93, .3, 3, 8]].forEach(function (l, i) {
      var g = x.createLinearGradient(0, 0, W, 0), a = Math.min(.8, l[1] * (1 + wet * 1.3)), c = (.3 + .4 * Math.sin(phase * .37 + i * 1.9) * .5 + i * .07) % 1;
      g.addColorStop(0, "rgba(255,190,165,0)"); g.addColorStop(Math.max(.02, c - .2), "rgba(255,200,176," + (a * .25).toFixed(3) + ")"); g.addColorStop(Math.min(.98, c), "rgba(255,230,212," + a.toFixed(3) + ")"); g.addColorStop(1, "rgba(255,190,165,0)");
      swell(H * l[0] - ang * 9 * (i < 2 ? 1 : -.5), 3 + wet * (10 + i * 3), l[3] - i % 2); x.strokeStyle = g; x.lineWidth = l[2] + wet * 4; x.stroke();
    });
    var gx = W * .16 - ang * 18, gy = H * .1, r = x.createRadialGradient(gx, gy, 0, gx, gy, W * .34); r.addColorStop(0, "rgba(255,206,184,.42)"); r.addColorStop(.12, "rgba(255,130,100,.2)"); r.addColorStop(1, "rgba(255,130,100,0)"); x.fillStyle = r; x.fillRect(0, 0, W, H);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0; if (!root.isConnected) return;
    var dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!drag) { vel += (-ang * 38 - vel * 2.6) * dt; ang += vel * dt; }
    wet *= Math.pow(.42, dt); phase += dt * (.5 + wet * 5);
    bathEl.style.transform = "translateX(" + (ang * 2.2).toFixed(2) + "px) rotate(" + (ang * .75).toFixed(3) + "deg)";
    if (dev && dev.ready) {
      if (dev.wait > 0) dev.wait -= dt;
      else {
        dev.p = Math.min(1, dev.p + dt * dev.hurry / 3); dev.age += dt; developTo(dev.svg, dev.p); hand.style.transform = "rotate(" + (dev.p * 360).toFixed(1) + "deg)";
        var k = Math.floor(dev.age * 2); if (k !== dev.tick) { dev.tick = k; if (!dev.quiet) tock(k % 2); }
        if (dev.p >= 1) finish();
      }
    }
    drawWater();
    if ((dev && dev.ready) || drag || wet > .03 || Math.abs(ang) > .03 || Math.abs(vel) > .05) raf = requestAnimationFrame(frame);
    else { ang = vel = 0; bathEl.style.transform = ""; }
  }
  // ---- wet and hard sounds ----
  function hum(at) { hit({ f: 100, gain: .012, attack: .5, decay: 2.6, at: at }); hit({ f: 201, gain: .004, attack: .7, decay: 2.2, at: at }); }
  function slosh(at) { rub(at, 520, 1.4, .1, .42, "bandpass", 1300, .12); rub(at + .24, 1100, 2, .05, .3, "bandpass", 420, .08); }
  function clink(at) { rub(at, 5200, 2, .07, .01); ring(at, 1780, .03, .09); ring(at, 2960, .016, .06); }
  function drip(at, g) { ring(at, 760, .08 * g, .09, 1750); rub(at + .004, 2400, 4, .03 * g, .02); }
  function tock(odd) { rub(0, odd ? 2300 : 3100, 6, .09, .014); ring(0, odd ? 900 : 1150, .016, .025); }
  // ---- rocking by hand ----
  bathEl.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0, on: false }; });
  bathEl.addEventListener("pointermove", function (e) {
    if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y, m = Math.hypot(dx, dy); drag.x = e.clientX; drag.y = e.clientY;
    if (!drag.on) { var X = Math.abs(e.clientX - drag.x0); if (X < 8 || X < Math.abs(e.clientY - drag.y0)) return; drag.on = true; try { bathEl.setPointerCapture(e.pointerId); } catch (x) {} clink(0); slosh(0); }
    drag.far += m; ang = Math.max(-3.4, Math.min(3.4, ang * .8 + dx * .09)); wet = Math.min(1, wet + m / 240);
    if (dev && dev.ready) { dev.wait = 0; dev.p = Math.min(1, dev.p + m / 1100); }
    if (drag.far > 110) { drag.far = 0; rub(0, 480 + Math.random() * 300, 1.4, .09, .3, "bandpass", 1200, .07); }
    wake();
  });
  bathEl.addEventListener("pointerup", function () { if (drag && !drag.on) { clink(0); rock(1.6); } drag = null; wake(); });
  bathEl.addEventListener("pointercancel", function () { drag = null; });
  bathEl.addEventListener("keydown", function (e) { if (["Enter", " ", "ArrowLeft", "ArrowRight"].indexOf(e.key) < 0) return; e.preventDefault(); rock(2.6); slosh(0); if (dev) dev.p = Math.min(1, dev.p + .12); });

  // ---- the cord: every print comes up; three go through the fixer; the white light comes, and what was never fixed
  // goes black. Everything that moves is a transform or an opacity, set going once. ----
  var DEV = 1, STAG = .42, DUR = 1.9, FIX = 8, EACH = 1.45, LIGHT = 12.7, DARK = 13.5, LINE = 14.9, OPEN = 18.7;
  function clear() {
    var r = G; if (!r) return; G = null;
    r.timers.forEach(clearTimeout); document.removeEventListener("keydown", keys, true); wallEl.style.display = "none"; wallEl.removeEventListener("click", tap); wallEl.shadowRoot.innerHTML = ""; cord.classList.remove("pulled");
    if (snd && !r.opened) snd.stop();
  }
  function tap() { if (G && performance.now() - G.t0 > 900) open(); }
  function open() { var r = G; if (!r || r.opened) return; r.opened = true; if (!root.isConnected || !root.offsetWidth) { clear(); return; } way.click(); r.timers.push(setTimeout(clear, 600)); }
  function keys(e) { if (!G) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); clear(); } else if (e.key === "Enter" && performance.now() - G.t0 > 900) { e.preventDefault(); e.stopPropagation(); open(); } }
  function move(el, frames, at, len, ease) { if (el.animate) el.animate(frames, { delay: at * 1000, duration: len * 1000, easing: ease || "ease-in-out", fill: "both" }); else for (var k in frames[frames.length - 1]) el.style[k] = frames[frames.length - 1][k]; }
  // the darkroom wall as the white light finds it: limewash, the shadows of the prints, shelves of bottles, the sink
  function wall(cv, W, H, rects, tray) {
    var x = cv.getContext("2d"), s = 41, steps = []; if (!x) return [function () {}]; cv.width = W; cv.height = H;
    function step(f) { steps.push(f); }
    function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
    step(function () {
    var g = x.createRadialGradient(W * .5, -H * .1, 40, W * .5, H * .2, Math.max(W, H)); g.addColorStop(0, "#e9dfc6"); g.addColorStop(.5, "#b7aa8e"); g.addColorStop(1, "#5d523f"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    step(function () {
    for (var i = 0; i < 180; i++) { var a = r() * W, b = r() * H, q = 14 + r() * 70, m = x.createRadialGradient(a, b, 0, a, b, q); m.addColorStop(0, r() < .5 ? "rgba(255,248,225,.13)" : "rgba(70,52,28,.1)"); m.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = m; x.fillRect(a - q, b - q, q * 2, q * 2); }
    });
    step(function () {
    for (var j = 0; j < 9000; j++) { x.fillStyle = r() < .5 ? "rgba(255,250,235,.16)" : "rgba(50,36,18,.15)"; x.fillRect(r() * W, r() * H, 1 + r() * 2, 1); }
    x.strokeStyle = "rgba(60,44,24,.28)"; x.lineWidth = 1; for (var c = 0; c < 4; c++) { var px = r() * W, py = r() * H * .7; x.beginPath(); x.moveTo(px, py); for (var st = 0; st < 9; st++) { px += r() * 16 - 8; py += 6 + r() * 16; x.lineTo(px, py); } x.stroke(); }
    });
    // what each print throws on the wall behind it
    rects.forEach(function (q) { step(function () { x.save(); x.shadowColor = "rgba(36,24,8,.55)"; x.shadowBlur = 14; x.shadowOffsetX = W + 16; x.shadowOffsetY = 20; x.fillStyle = "#000"; x.fillRect(q[0] - W, q[1], q[2], q[3]); x.restore(); }); });
    function bottle(bx, by, w, h) { x.fillStyle = "rgba(30,18,6,.35)"; x.fillRect(bx + 7, by - h + 8, w, h - 8); var gl = x.createLinearGradient(bx, 0, bx + w, 0); gl.addColorStop(0, "#2a1406"); gl.addColorStop(.3, "#8a521f"); gl.addColorStop(.45, "#c48a45"); gl.addColorStop(.7, "#5a3010"); gl.addColorStop(1, "#1d0e04"); x.fillStyle = gl; x.fillRect(bx, by - h * .72, w, h * .72); x.fillRect(bx + w * .3, by - h, w * .4, h * .3); x.fillRect(bx + w * .12, by - h * .8, w * .76, h * .1); x.fillStyle = "#e4dac0"; x.fillRect(bx + 2, by - h * .46, w - 4, h * .22); }
    function shelf(sx, sy, sw) { x.fillStyle = "rgba(30,18,6,.4)"; x.fillRect(sx + 10, sy + 9, sw, 9); var wd = x.createLinearGradient(0, sy, 0, sy + 10); wd.addColorStop(0, "#9a7040"); wd.addColorStop(1, "#432810"); x.fillStyle = wd; x.fillRect(sx, sy, sw, 10); for (var bx = sx + 6; bx < sx + sw - 22; bx += 24 + r() * 10) bottle(bx, sy, 17 + r() * 5, 36 + r() * 18); }
    step(function () {
    var side = Math.min(230, W * .24);
    shelf(0, tray[1] + 54, side); shelf(W - side, tray[1] + 54, side);
    // the sink under the fixer: a stone lip, a deep trough, a brass tap
    var top = H - 58, sk = x.createLinearGradient(0, top, 0, H); sk.addColorStop(0, "#d9d3c4"); sk.addColorStop(.18, "#8f887a"); sk.addColorStop(.3, "#3c382f"); sk.addColorStop(1, "#181610"); x.fillStyle = "rgba(30,18,6,.35)"; x.fillRect(0, top - 6, W, 8); x.fillStyle = sk; x.fillRect(0, top, W, 58);
    for (var v = 0; v < 700; v++) { x.fillStyle = "rgba(255,250,235," + r() * .2 + ")"; x.fillRect(r() * W, top + r() * 16, 1.5, 1); }
    var tx = W * .5 + Math.min(230, W * .34), br = x.createLinearGradient(tx - 6, 0, tx + 8, 0); br.addColorStop(0, "#4e3818"); br.addColorStop(.4, "#f0dcae"); br.addColorStop(1, "#6d5128"); x.strokeStyle = br; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(tx, top + 4); x.lineTo(tx, top - 42); x.quadraticCurveTo(tx - 4, top - 58, tx - 30, top - 50); x.stroke();
    var vg = x.createRadialGradient(W / 2, H * .35, H * .25, W / 2, H * .45, Math.max(W, H) * .8); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(20,12,4,.55)"); x.fillStyle = vg; x.fillRect(0, 0, W, H);
    });
    return steps;
  }
  function lights() {
    if (G) { if (performance.now() - G.t0 > 1200) open(); return; }
    if (snd) snd.stop(); ringing = [];
    settle();
    rub(0, 900, 3, .2, .03); ring(0, 210, .12, .07, 130); ring(.09, 1600, .05, .05);
    cord.classList.add("pulled");
    if (t.calm) { way.click(); cord.classList.remove("pulled"); return; }
    // the wall stays inside the cabinet's own frame, in whatever part of it can be seen
    var frame = root.querySelector(".kn"), base = frame.getBoundingClientRect(), view = root.closest(".markdown-preview-view"), vt = view ? Math.max(0, view.getBoundingClientRect().top) : 0;
    var from = Math.max(0, vt, base.top), mid = base.left + base.width / 2;
    while (from < innerHeight / 3) { var on = document.elementFromPoint(mid, from + 1); if (!on || root.contains(on)) break; from += 6; }
    var seenTop = Math.max(0, from - base.top), seenH = Math.min(base.height - seenTop, innerHeight - from);
    if (seenH < 560) { seenH = Math.min(base.height, 660); seenTop = Math.max(0, Math.min(seenTop, base.height - seenH)); }
    seenH = Math.round(Math.min(seenH, 1340));
    var W = Math.round(base.width) - 16, H = seenH, cols = W > 700 ? 4 : 3, rows = 12 / cols, foot = 180, cw = (W - 20) / cols, ch = (H - foot - 18) / rows;
    var tw = Math.min(270, W * .56), tray = [(W - tw) / 2, H - foot + 22, tw, 124];
    var sh = wallEl.shadowRoot;
    var html = SHADE + '<div class="kn-in"><div class="kn-dim"></div><div class="kn-room" style="top:' + seenTop + "px;height:" + H + 'px"><div class="kn-safe"></div><canvas class="kn-lit"></canvas><div class="kn-bulb"></div>';
    for (var k = 0; k < rows; k++) html += '<i class="kn-twine" style="top:' + (16 + k * ch) + 'px"></i>';
    html += '<div class="kn-fixer" style="left:' + tray[0] + "px;top:" + tray[1] + "px;width:" + tw + 'px;height:124px"><b>Fixer</b></div><div class="kn-liquid" style="left:' + (tray[0] + 12) + "px;top:" + (tray[1] + 12) + "px;width:" + (tw - 24) + 'px;height:100px"></div>';
    var rects = [], at = [], figs = [];
    D.forEach(function (w, i) {
      var p = P[i], fix = d.fix.indexOf(i) >= 0, row = Math.floor(i / cols), deep = .9 + .1 * row / (rows - 1);
      var sc = Math.min((cw - 30) / p.w, (ch - 56) / p.h) * deep, pw = Math.round(p.w * sc) + 10, ph = Math.round(p.h * sc) + 10;
      var x = Math.round(10 + (i % cols) * cw + (cw - pw) / 2), y = Math.round(20 + row * ch);
      rects.push([x, y, pw, ph]); at.push([x, y, pw, ph]);
      figs.push('<figure class="kn-hung' + (fix ? " fixed" : "") + '" style="left:' + x + "px;top:" + y + "px;width:" + pw + "px;height:" + ph + 'px"><div>' + '<span class="kn-stk"></span><i class="kn-red"></i><i class="kn-shade" style="opacity:' + ((rows - 1 - row) * .17).toFixed(2) + '"></i><i class="kn-black"></i></div><s></s>' + (fix ? "<figcaption>" + esc(w.page) + "</figcaption>" : "") + "</figure>");
    });
    sh.innerHTML = html + figs.join("") + '<p class="kn-named"><em>Only what was fixed survives the light.</em><span>' + esc(d.line) + "</span><b>" + esc(d.show) + "</b></p></div></div>";
    wallEl.style.display = "block";
    var lay = sh.querySelector(".kn-in");
    var r = G = { t0: performance.now(), timers: [], opened: false };
    var q = function (c) { return lay.querySelector(".kn-" + c); }, hung = [].slice.call(lay.querySelectorAll(".kn-hung"));
    hung.forEach(function (f) { f.style.opacity = 0; });
    wallEl.addEventListener("click", tap);
    document.addEventListener("keydown", keys, true);
    move(q("dim"), [{ opacity: 0 }, { opacity: 1 }], 0, .6, "ease-out");
    move(q("safe"), [{ opacity: 0 }, { opacity: 1 }], 0, .6, "ease-out");
    function when(sec, f) { r.timers.push(setTimeout(function () { if (G !== r) return; if (!root.isConnected) { clear(); return; } f(); }, sec * 1000)); }
    var gone = false;
    function go() {
      if (gone || G !== r) return; gone = true; r.t0 = performance.now();
      var room = q("room").getBoundingClientRect();
      var come = [].map.call(pegs, function (peg, i) {
        var a = peg.getBoundingClientRect(), o = at[i];
        return [a.left + a.width / 2 - (room.left + o[0] + o[2] / 2), a.top + a.height / 2 - (room.top + o[1] + o[3] / 2), Math.min(1, a.width / o[2])];
      });
      hung.forEach(function (f, i) {
        f.style.opacity = "";
        move(f, [{ transform: "translate(" + come[i][0] + "px," + come[i][1] + "px) scale(" + come[i][2] + ")" }, { transform: "none" }], i * .025, .75, "cubic-bezier(.3,.75,.3,1.1)");
        var start = DEV + i * STAG;
        [].forEach.call(f.querySelectorAll(".kn-b"), function (b, k) { move(b, [{ opacity: 0 }, { opacity: 1 }], start + k * DUR / 6, DUR / 3, "linear"); });
        when(start, function () { rub(0, 420 + i * 45, 1.4, .06, .3, "bandpass", 1000 + i * 40, .1); });
      });
      for (var k = 1; k < 15; k++) (function (k) { when(k / 2, function () { tock(k & 1); }); })(k);
      // one at a time through the fixer, and back to its place with its name
      d.fix.forEach(function (i, n) {
        var f = hung[i], o = at[i], t0 = FIX + n * EACH, k = Math.min(1.25, 96 / o[3], (tw - 40) / o[2]);
        var dx = tray[0] + tray[2] / 2 - o[0] - o[2] / 2, dy = tray[1] + 62 - o[1] - o[3] / 2;
        var there = "translate(" + dx + "px," + dy + "px) scale(" + k.toFixed(3) + ")", up = "translate(" + dx * .5 + "px," + (dy * .5 - 30) + "px) scale(1.08)";
        if (f.animate) f.animate([{ transform: "none" }, { transform: up, offset: .2 }, { transform: there, offset: .42 }, { transform: there, offset: .66 }, { transform: up, offset: .84 }, { transform: "none" }], { delay: t0 * 1000, duration: EACH * 1000, easing: "ease-in-out" });
        when(t0, function () { f.style.zIndex = 4; clink(0); });
        when(t0 + .55, function () { slosh(0); move(q("liquid"), [{ transform: "translateX(0)" }, { transform: "translateX(5px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }], 0, .6); });
        when(t0 + EACH, function () { f.style.zIndex = ""; f.classList.add("told"); clink(0); });
      });
      // the white light: it rises, wavers once as a bulb does, and settles
      move(q("lit"), [{ opacity: 0 }, { opacity: .7, offset: .45 }, { opacity: .55, offset: .6 }, { opacity: 1 }], LIGHT, 1.8);
      move(q("bulb"), [{ opacity: 0 }, { opacity: .85, offset: .4 }, { opacity: .45, offset: .58 }, { opacity: .6 }], LIGHT, 2);
      [].forEach.call(lay.querySelectorAll(".kn-red"), function (e) { move(e, [{ opacity: 1 }, { opacity: 0 }], LIGHT, 1.6); });
      [].forEach.call(lay.querySelectorAll(".kn-shade"), function (e) { move(e, [{ opacity: +e.style.opacity }, { opacity: 0 }], LIGHT, 1.6); });
      hung.forEach(function (f, i) { if (d.fix.indexOf(i) < 0) move(f.querySelector(".kn-black"), [{ opacity: 0 }, { opacity: .97 }], DARK + (i % 4) * .08, 2.2); });
      when(LIGHT, function () { lay.classList.add("white"); rub(0, 2200, 2, .13, .025); ring(0, 320, .06, .05, 200); ring(.05, 100, .02, 1.6); });
      move(q("named"), [{ opacity: 0, transform: "translate(-50%,14px)" }, { opacity: 1, transform: "translate(-50%,0)" }], LINE, .6, "ease-out");
      when(14.2, function () { drip(0, 1.2); }); when(15.8, function () { drip(0, .9); }); when(17.1, function () { drip(0, .7); });
      when(OPEN, open);
    }
    // nothing on the wall moves until every picture is decoded
    var left = 13;
    function ready() { if (G === r && !--left) r.timers.push(setTimeout(go, 150)); }
    wall(q("lit"), W, H, rects, tray).forEach(function (step, k, all) { job(function () { if (G !== r) return; step(); if (k === all.length - 1) ready(); }); });
    hung.forEach(function (f, i) { prepare(i, function () { if (G !== r) return; lay5(f.querySelector(".kn-stk"), i); ready(); }); });
  }
  cord.addEventListener("click", function (e) { e.stopPropagation(); lights(); });
  // the voice is made ready as soon as a hand is near, so the first press does not pay for it
  root.addEventListener("pointerenter", function () { if (snd && snd.warm) snd.warm(); });
  if (snd && snd.warm) snd.warm();
  // once a hand comes near, the other pictures are fetched one at a time, so a negative is never blank
  var fetching = 0;
  function fetchAll() { if (fetching < 12 && root.isConnected) prepare(fetching++, function () { setTimeout(fetchAll, 120); }); }
  window.addEventListener("pagehide", clear); window.addEventListener("pageshow", clear);

  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link"), b = e.target.closest("button");
    if (a && window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); return; }
    if (!b) return;
    if (b.classList.contains("kn-dr")) pull(+b.dataset.i);
    else if (b.classList.contains("kn-go")) { pull(+b.dataset.i); showing.querySelector(".kn-tab").focus({ preventScroll: true }); }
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
  typed(); show(false);
  if (snd) { var tg = snd.toggle(root); tg.addEventListener("click", function () { if (!snd.on) clear(); }); }
  // at rest the first drawer is open and its print already stands in the tray
  stand(0);
  load(0, fetchAll);   // the other pictures, one at a time, so a negative is never blank
  if (window.ResizeObserver) new ResizeObserver(function () { requestAnimationFrame(fit); }).observe(well);
  if (window.IntersectionObserver) new IntersectionObserver(function (en) {
    // swaying stops out of sight; a page put away stops everything
    root.classList.toggle("kn-still", !en[en.length - 1].isIntersecting);
    if (!root.offsetWidth) { clear(); settle(); cancelAnimationFrame(raf); raf = 0; drag = null; if (snd) snd.stop(); }
  }).observe(root);

};

/* field-law: the lever voting booth. The handle goes over first: the curtain sweeps shut behind, the lamp comes on,
   the pointers unlock. One question stands over the eleven names. The same handle, thrown back, casts the marks.
   The lever voting machine, with the bound volume lying open on its reading shelf. A lever turns the
   volume to its title; the thumb tab marks the title that lies open. The machine: A steel cabinet in oxblood enamel, eleven pointer levers over printed
   ballot strips, a ballot card that slides in, a public counter, and a red master handle that draws the heavy
   curtain, lets the levers drop back behind it, counts one on, rings, and opens on the page of democracy. */
KPiece.kinds['field-law'] = function (root, d, t) {
  var e = t.esc, calm = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches, S = d.titles, N = S.length, DPR = 2;
  var QUESTION = 'Which of these must stay open to contest and correction?';
  var NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function link(page, text, cls) { return '<a class="internal-link vm-link' + (cls ? ' ' + cls : '') + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  function words(s) { return e(s).split(' ').map(function (w) { return '<span class="vm-w">' + w + '</span>'; }).join(' '); }

  // ---- the bound volume on the reading shelf ----
  function volume(root, d) {
  var e = t.esc, T = d.titles, N = T.length, at = 0, leaf = null, settle = null;
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  function link(page, words) { return '<a class="internal-link" href="' + e(page) + '" data-href="' + e(page) + '">' + e(words || page) + "</a>"; }
  var sec = 0, first = [];
  function run(a, b, c) { return '<div class="lw-run"><span>' + a + "</span><span>" + b + "</span><span>" + c + "</span></div>"; }
  function turn() { return ""; }   // the levers are the only way to a title
  // one page of a title: its sections, then the authorities they cite at the foot
  function page(i, side) {
    var x = T[i - 1], list = side ? x.right : x.left, before = side ? x.left.reduce(function (n, s) { return n + s.n.length; }, 0) : 0, mark = before, notes = [];
    var body = list.map(function (s) {
      var sups = s.n.map(function (k) { notes.push(x.notes[k]); return "<sup>" + (++mark) + "</sup>"; }).join("<sup>,</sup>");
      return '<div class="lw-sec"><p class="lw-catch">' + e(s.c) + '</p><p class="lw-t"><b>§ ' + (++sec) + ".</b> " + e(s.t) + sups + "</p></div>";
    }).join("");
    var no = i * 2 + side, head = side ? run("", "Title " + ROMAN[i - 1] + " · " + e(x.page), no) : run(no, "", "");
    var top = side ? "" : '<div class="lw-head"><span>Title ' + ROMAN[i - 1] + '</span><p role="heading" aria-level="2">' + link(x.page) + "</p></div>";
    var foot = notes.length ? '<ol class="lw-notes">' + notes.map(function (n, k) { return '<li><sup>' + (before + k + 1) + "</sup> " + link(n.page) + (n.page.indexOf(n.words) < 0 ? ", " + e(n.words) : "") + ".</li>"; }).join("") + "</ol>" : "";
    return top + body + '<div class="lw-foot">' + foot + "</div>" + (side ? (i < N ? turn(i + 1, "Title " + ROMAN[i] + " →", "lw-on") : turn(0, "Title page →", "lw-on")) : turn(i - 1, i > 1 ? "← Title " + ROMAN[i - 2] : "← Title page", "lw-back")) + head;
  }
  var left = [], right = [];
  left[0] = '<div class="lw-title"><p class="lw-small">' + link(d.up) + '</p><p class="lw-lead">' + e(d.lead[0]) + "</p></div>";
  right[0] = '<div class="lw-title">' + d.lead.slice(1).map(function (s) { return '<p class="lw-lead">' + e(s) + "</p>"; }).join("<i></i>") + "</div>" + turn(1, "Title I →", "lw-on");
  for (var i = 1; i <= N; i++) { first[i] = sec + 1; left[i] = page(i, 0); right[i] = page(i, 1); }
  function side(list, cls) { return '<div class="lw-side ' + cls + '">' + list.map(function (h, i) { return '<div class="lw-pg" data-s="' + i + '">' + h + "</div>"; }).join("") + "</div>"; }
  root.innerHTML = '<div class="lw-wrap"><div class="lw-board"><div class="lw-edge lw-el" aria-hidden="true"></div><div class="lw-spread">' + side(left, "lw-v") + side(right, "lw-r") +
    '</div><div class="lw-edge lw-er" aria-hidden="true"></div></div><div class="lw-index" aria-hidden="true">' + T.map(function (x, i) {
      return '<span class="lw-tab" data-go="' + (i + 1) + '"><i>' + ROMAN[i] + "</i></span>"; }).join("") +
    '</div></div>';

  var board = root.querySelector(".lw-board"), spread = root.querySelector(".lw-spread"), V = root.querySelectorAll(".lw-v>.lw-pg"), Rr = root.querySelectorAll(".lw-r>.lw-pg");
  function show(list, i) { list.forEach(function (p, k) { p.classList.toggle("lw-cur", k === i); }); }
  function mark(i) {
    // the leaves already turned lie to the left, those still to come to the right
    board.style.setProperty("--l", (4 + i * 2) + "px"); board.style.setProperty("--r", (4 + (N - i) * 2) + "px");
    root.querySelectorAll(".lw-tab").forEach(function (b) { b.classList.toggle("lw-cur", +b.dataset.go === i); });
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
  function jump(i) { land(); at = i; mark(i); show(V, i); show(Rr, i); }
  return { go: go, jump: jump, at: function () { return at; }, board: board };
  }

  // ---- materials, drawn once ----
  var seed = 7; function rnd() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function speckle(g, w, h, n, a, b, s) { for (var i = 0; i < n; i++) { g.fillStyle = rnd() < .5 ? a : b; var r = .5 + rnd() * (s || 1.4); g.fillRect(rnd() * w, rnd() * h, r, r); } }
  function tiled(g, w, h, f) { [[0, 0], [-w, 0], [0, -h], [-w, -h]].forEach(function (o) { g.save(); g.translate(o[0], o[1]); f(); g.restore(); }); }
  function enamel() {
    var c = canvas(480, 480), g = c.getContext('2d'); seed = 11;
    g.fillStyle = '#3b1210'; g.fillRect(0, 0, 480, 480);
    for (var i = 0; i < 46; i++) { var x = rnd() * 480, y = rnd() * 480, r = 30 + rnd() * 90, col = rnd() < .5 ? '110,38,28' : '14,4,4', al = .05 + rnd() * .1; (function (x, y, r, col, al) { tiled(g, 480, 480, function () { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + col + ',' + al + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }); })(x, y, r, col, al); }
    speckle(g, 480, 480, 9000, 'rgba(255,190,160,.06)', 'rgba(0,0,0,.16)', 1.6);
    g.lineCap = 'round';
    for (i = 0; i < 42; i++) { x = rnd() * 430; y = rnd() * 460; var a = -.25 + rnd() * .5, l = 6 + rnd() * rnd() * 50; g.strokeStyle = 'rgba(235,196,170,' + (.06 + rnd() * .12) + ')'; g.lineWidth = .5 + rnd() * .5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    return c.toDataURL();
  }
  function paper() {
    var c = canvas(320, 320), g = c.getContext('2d'); seed = 23;
    g.fillStyle = '#e8dfc6'; g.fillRect(0, 0, 320, 320);
    speckle(g, 320, 320, 5200, 'rgba(255,252,238,.5)', 'rgba(120,92,52,.13)', 1.6);
    for (var i = 0; i < 380; i++) { var x = rnd() * 312, y = rnd() * 312; g.strokeStyle = rnd() < .5 ? 'rgba(110,80,45,.13)' : 'rgba(255,250,232,.5)'; g.lineWidth = .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + rnd() * 6 - 3, y + rnd() * 6 - 3, x + rnd() * 10 - 5, y + rnd() * 10 - 5); g.stroke(); }
    return c.toDataURL();
  }
  // the pointer lever: black enamelled steel arrow, brass finger knob, one screw
  function lever() {
    var c = canvas(52 * DPR, 82 * DPR), g = c.getContext('2d'); g.scale(DPR, DPR); seed = 5;
    function body() { g.beginPath(); g.moveTo(14, 16); g.bezierCurveTo(14, 8, 38, 8, 38, 16); g.lineTo(36, 46); g.lineTo(42, 52); g.lineTo(26, 80); g.lineTo(10, 52); g.lineTo(16, 46); g.closePath(); }
    var q = g.createLinearGradient(10, 0, 42, 0); q.addColorStop(0, '#9a948a'); q.addColorStop(.18, '#e7e1d2'); q.addColorStop(.36, '#8d877d'); q.addColorStop(.62, '#4b4640'); q.addColorStop(.8, '#77716a'); q.addColorStop(1, '#24211d');
    body(); g.fillStyle = q; g.fill(); g.save(); body(); g.clip(); speckle(g, 52, 82, 420, 'rgba(255,255,255,.22)', 'rgba(30,18,8,.3)', 1);
    g.strokeStyle = 'rgba(255,252,235,.55)'; g.lineWidth = 2.4; body(); g.stroke(); g.restore();
    g.strokeStyle = '#141210'; g.lineWidth = 1; body(); g.stroke();
    // black enamel tip, worn bright at the point
    g.save(); g.beginPath(); g.moveTo(14.4, 54); g.lineTo(37.6, 54); g.lineTo(26, 74); g.closePath(); g.fillStyle = '#5d1511'; g.fill(); g.clip(); g.fillStyle = 'rgba(255,200,170,.28)'; g.fillRect(16, 54, 6, 22); speckle(g, 52, 82, 200, 'rgba(255,220,200,.25)', 'rgba(0,0,0,.4)', 1.2); g.restore();
    function knob(x, y, r) { var k = g.createRadialGradient(x - r * .4, y - r * .45, 1, x, y, r); k.addColorStop(0, '#fff0c4'); k.addColorStop(.3, '#c49a52'); k.addColorStop(.75, '#7a5a28'); k.addColorStop(1, '#33230d'); g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    knob(26, 22, 14.5);
    g.strokeStyle = 'rgba(40,25,8,.55)'; g.lineWidth = .9; for (var i = 0; i < 30; i++) { var a = i / 30 * 6.283; g.beginPath(); g.moveTo(26 + Math.cos(a) * 11, 22 + Math.sin(a) * 11); g.lineTo(26 + Math.cos(a) * 14.2, 22 + Math.sin(a) * 14.2); g.stroke(); }
    knob(26, 22, 7); knob(26, 45, 4); g.strokeStyle = '#2a1c0a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(23.6, 46.6); g.lineTo(28.4, 43.4); g.stroke();
    return c.toDataURL();
  }
  // the master arm: a steel shank, a brass ferrule and a thick turned grip in red
  function armArt(A) {
    var K = 1.55, a = A / K, w = 60, h = a + 34, c = canvas(Math.round(w * K * DPR), Math.round(h * K * DPR)), g = c.getContext('2d'); g.scale(DPR * K, DPR * K); seed = 9;
    function round(stops, x0, x1) { var q = g.createLinearGradient(x0, 0, x1, 0); stops.forEach(function (s, i) { q.addColorStop(i / (stops.length - 1), s); }); return q; }
    var steel = ['#2b2823', '#bdb6a6', '#f6f1e2', '#8b857a', '#4a463f', '#77716a', '#1d1a16'], red = ['#3a0604', '#b8301d', '#ff9b7a', '#b42717', '#7a120c', '#8f1c12', '#240302'];
    var gy = a - 52;
    g.beginPath(); g.moveTo(19, 22); g.lineTo(41, 22); g.lineTo(37, gy); g.lineTo(23, gy); g.closePath(); g.fillStyle = round(steel, 19, 41); g.fill(); g.strokeStyle = '#141210'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.arc(30, 22, 19, 0, 7); g.fillStyle = round(steel, 11, 49); g.fill(); g.stroke();
    g.fillStyle = round(['#3a2809', '#d9b56a', '#fff0c0', '#a98440', '#5e4417', '#2c1d06'], 17, 43); g.fillRect(17, gy - 4, 26, 16); g.fillStyle = '#0006'; g.fillRect(17, gy + 3, 26, 2);
    // the grip, turned: a swelling barrel with cut rings, and a domed end
    g.beginPath(); g.moveTo(20, gy + 12); g.bezierCurveTo(19, gy + 24, 6, gy + 30, 7, gy + 46); g.bezierCurveTo(8, gy + 62, 15, gy + 68, 13, gy + 74); g.quadraticCurveTo(14, gy + 85, 30, gy + 85);
    g.quadraticCurveTo(46, gy + 85, 47, gy + 74); g.bezierCurveTo(45, gy + 68, 52, gy + 62, 53, gy + 46); g.bezierCurveTo(54, gy + 30, 41, gy + 24, 40, gy + 12); g.closePath();
    g.fillStyle = round(red, 7, 53); g.fill(); g.save(); g.clip();
    [22, 27, 63, 68].forEach(function (y) { g.fillStyle = '#1c0201b0'; g.fillRect(0, gy + y, w, 2.4); g.fillStyle = '#ffb49a55'; g.fillRect(0, gy + y + 2.4, w, 1.2); });
    var sh = g.createLinearGradient(0, gy + 12, 0, gy + 86); sh.addColorStop(0, '#0006'); sh.addColorStop(.3, '#0000'); sh.addColorStop(.75, '#0000'); sh.addColorStop(1, '#000a'); g.fillStyle = sh; g.fillRect(0, gy, w, 90);
    speckle(g, w, h, 260, 'rgba(255,190,160,.2)', 'rgba(20,0,0,.3)', 1.2); g.restore();
    g.strokeStyle = '#1c0302'; g.stroke();
    return c.toDataURL();
  }
  // the quadrant the arm sweeps: a brass rack with its notches, and a heavy stop at each side
  var swing = 68, long = 150, armFor = 0;
  function quadrant() {
    var W = master.offsetWidth, H = master.offsetHeight; if (!W) return;
    long = H - 62; swing = Math.min(58, Math.asin(Math.min(1, (W / 2 - 52) / long)) * 57.3);
    if (armFor !== long) { armFor = long; root.style.setProperty('--arm', 'url(' + armArt(long) + ')'); }
    var tall = (long / 1.55 + 34) * 1.55; handle.style.setProperty('height', tall + 'px', 'important'); shade.style.height = tall + 'px';
    var cv = $('quad'); cv.width = W * DPR; cv.height = H * DPR; var g = cv.getContext('2d'); g.scale(DPR, DPR); seed = 13;
    var cx = W / 2, cy = 36, R = long * .6, a = swing / 57.3;
    function arc(r, wid, col) { g.beginPath(); g.arc(cx, cy, r, 1.5708 - a - .1, 1.5708 + a + .1); g.lineWidth = wid; g.strokeStyle = col; g.stroke(); }
    g.save(); g.translate(5, 8); arc(R, 26, '#0009'); g.restore();
    var br = g.createLinearGradient(cx - R, 0, cx + R, 0); br.addColorStop(0, '#f1d99c'); br.addColorStop(.35, '#a98844'); br.addColorStop(.6, '#cfae68'); br.addColorStop(1, '#5a421b');
    arc(R, 26, '#2e1f0a'); arc(R, 23, br); arc(R, 7, '#120a05'); arc(R - 12.5, 1.5, '#fff3c466');
    for (var i = -8; i <= 8; i++) { var t_ = 1.5708 + i / 8 * a; g.beginPath(); g.moveTo(cx + Math.cos(t_) * (R + 4), cy + Math.sin(t_) * (R + 4)); g.lineTo(cx + Math.cos(t_) * (R + 11), cy + Math.sin(t_) * (R + 11)); g.lineWidth = i % 4 ? 1.5 : 3; g.strokeStyle = '#3a2708'; g.stroke(); }
    [-1, 1].forEach(function (side) {
      var r = long * .78, th = side * (a + Math.atan2(52, r));
      g.save(); g.translate(cx - Math.sin(th) * r, cy + Math.cos(th) * r); g.rotate(th);
      g.fillStyle = '#000a'; g.fillRect(-10, -15, 28, 46);
      var q = g.createLinearGradient(-14, -22, 14, 22); q.addColorStop(0, '#d8d2c2'); q.addColorStop(.35, '#77716a'); q.addColorStop(1, '#1f1c18');
      g.fillStyle = q; g.fillRect(-14, -22, 28, 44); g.strokeStyle = '#0d0b09'; g.lineWidth = 1.5; g.strokeRect(-14, -22, 28, 44);
      g.fillStyle = '#17120e'; g.fillRect(side > 0 ? 8 : -14, -18, 6, 36);   // the leather buffer the arm strikes
      [-12, 12].forEach(function (y) { g.fillStyle = '#2b2620'; g.beginPath(); g.arc(-side * 3, y, 5.5, 0, 7); g.fill(); g.fillStyle = '#d5cdb8'; g.beginPath(); g.arc(-side * 3 - 1, y - 1, 3.4, 0, 7); g.fill(); g.fillStyle = '#3a342b'; g.fillRect(-side * 3 - 4, y - .8, 7, 1.6); });
      g.restore();
      var label = $(side > 0 ? 'end-o' : 'end-c'), th2 = side * (a + Math.atan2(52, long * .78)), sx = cx - Math.sin(th2) * long * .78;
      label.style.left = Math.max(2, Math.min(W - label.offsetWidth - 2, sx - label.offsetWidth / 2)) + 'px'; label.style.top = Math.max(2, cy + Math.cos(th2) * long * .78 - 46) + 'px';
    });
  }
  // paint rubbed away under a lever, where thumbs have dragged on it for years
  function rubbed(n) {
    var c = canvas(200, 172), g = c.getContext('2d'); seed = 101 + n * 37;
    function patch(x, y, rx, ry, col, al) { g.save(); g.translate(x, y); g.scale(rx, ry); var q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, 'rgba(' + col + ',' + al + ')'); q.addColorStop(.6, 'rgba(' + col + ',' + al * .5 + ')'); q.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
    var mx = 100 + (rnd() - .5) * 22;
    patch(mx, 142, 66, 34, '168,82,56', .75); patch(mx + (rnd() - .5) * 30, 150, 34, 20, '186,160,140', .55);
    for (var i = 0; i < 150; i++) { var x = mx + (rnd() - .5) * rnd() * 130, y = 148 + (rnd() - .5) * rnd() * 56; g.strokeStyle = rnd() < .65 ? 'rgba(214,190,170,' + (.12 + rnd() * .4) + ')' : 'rgba(30,8,4,.5)'; g.lineWidth = .7 + rnd(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 5, y + 3 + rnd() * 13); g.stroke(); }
    for (i = 0; i < 16; i++) { x = mx + (rnd() - .5) * 74; y = 152 + rnd() * 18; g.fillStyle = 'rgba(168,162,150,' + (.35 + rnd() * .5) + ')'; g.beginPath(); g.ellipse(x, y, 1 + rnd() * 4, 1 + rnd() * 2, rnd() * 3, 0, 7); g.fill(); }
    return c.toDataURL();
  }
  // the heavy cloth: folds lit from the left, a weave, a stitched hem
  function cloth(cv, flip) {
    var W = cv.width, H = cv.height, g = cv.getContext('2d'), F = 7; seed = flip ? 41 : 31;
    var ph = []; for (var i = 0; i < 4; i++) ph.push(rnd() * 6);
    for (var y0 = 0; y0 < H; y0 += 6) {
      var k = y0 / H;
      for (var x = 0; x < W; x += 3) {
        var u = x / W * F * 6.283 + Math.sin(x / 83 + ph[0]) * 1.1 + Math.sin(x / 41 + ph[1] + k * 2.2) * .35 * k, slope = -Math.sin(u), deep = Math.cos(u);
        var L = .5 + deep * .34 + slope * .3 + Math.sin(k * 3 + x / 97 + ph[2]) * .05 - k * .12;
        L = Math.max(.04, Math.min(1, L));
        g.fillStyle = 'rgb(' + (16 + L * L * 108 | 0) + ',' + (4 + L * L * 22 | 0) + ',' + (5 + L * L * 20 | 0) + ')'; g.fillRect(x, y0, 3, 6);
      }
    }
    for (var y = 0; y < H; y += 3) { g.fillStyle = y % 6 ? 'rgba(0,0,0,.2)' : 'rgba(255,190,170,.055)'; g.fillRect(0, y, W, 1); }
    speckle(g, W, H, W * H / 40, 'rgba(255,200,180,.09)', 'rgba(0,0,0,.34)', 1.8);
    var hem = g.createLinearGradient(0, H - 54, 0, H); hem.addColorStop(0, 'rgba(0,0,0,.55)'); hem.addColorStop(.12, 'rgba(255,200,170,.1)'); hem.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = hem; g.fillRect(0, H - 54, W, 54);
    g.setLineDash([9, 6]); g.strokeStyle = 'rgba(214,176,140,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, H - 43); g.lineTo(W, H - 43); g.moveTo(0, H - 12); g.lineTo(W, H - 12); g.stroke(); g.setLineDash([]);
    var top = g.createLinearGradient(0, 0, 0, 40); top.addColorStop(0, 'rgba(0,0,0,.7)'); top.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = top; g.fillRect(0, 0, W, 40);
  }
  // chips, bare steel and rust where hands and knocks have been; screws at the corners
  function wear() {
    var cv = $('wear'), m = $('machine'), w = m.offsetWidth, h = m.offsetHeight; if (!w) return;
    cv.width = w; cv.height = h; var g = cv.getContext('2d'); seed = 77;
    function chip(x, y, r) {
      function blob(k, dx, dy) { g.beginPath(); for (var i = 0; i < 9; i++) { var a = i / 9 * 6.283, q = r * k * (.45 + rnd() * .75); g[i ? 'lineTo' : 'moveTo'](x + dx + Math.cos(a) * q * 1.5, y + dy + Math.sin(a) * q); } g.closePath(); }
      var s = seed; blob(1.25, .8, .8); g.fillStyle = 'rgba(196,120,90,.5)'; g.fill(); seed = s; blob(1, 0, 0); g.fillStyle = '#241913'; g.fill(); blob(.55, .5, .5); g.fillStyle = rnd() < .5 ? 'rgba(150,142,130,.8)' : 'rgba(132,66,28,.75)'; g.fill();
    }
    var per = 2 * (w + h);
    for (var i = 0; i < per / 26; i++) {
      var side = rnd() * 4 | 0, f = rnd(); f = rnd() < .4 ? (f < .5 ? f * f * .4 : 1 - f * f * .1) : f;
      var x = side < 2 ? f * w : side === 2 ? rnd() * rnd() * 6 : w - rnd() * rnd() * 6, y = side < 2 ? (side ? h - rnd() * rnd() * 6 : rnd() * rnd() * 6) : f * h;
      chip(x, y, .6 + rnd() * rnd() * rnd() * 6);
    }
    function corner(x, y, sx, sy) {
      function flake(k, col, dx) { g.beginPath(); g.moveTo(x, y); var n = 11; for (var i = 0; i <= n; i++) { var a = i / n * 1.5708, r = k * (.55 + rnd() * .6); g.lineTo(x + sx * (Math.cos(a) * r * 1.35 + dx), y + sy * (Math.sin(a) * r + dx)); } g.closePath(); g.fillStyle = col; g.fill(); }
      var k = w < 560 ? 17 : 30;
      flake(k * 1.18, 'rgba(206,132,98,.55)', 1); flake(k, '#2a1a12', 0); flake(k * .78, '#7d4a22', 0);
      var st = g.createLinearGradient(x, y, x + sx * k, y + sy * k); st.addColorStop(0, '#d9d5ca'); st.addColorStop(.5, '#908a7e'); st.addColorStop(1, '#5d564c'); flake(k * .56, st, 0);
      for (var i = 0; i < 26; i++) chip(x + sx * rnd() * rnd() * k * 3, y + sy * rnd() * rnd() * k * 1.6, .5 + rnd() * rnd() * 3.4);
    }
    corner(0, 0, 1, 1); corner(w, 0, -1, 1); corner(0, h, 1, -1); corner(w, h, -1, -1);
    function screw(x, y, a) { var q = g.createRadialGradient(x - 2, y - 2, 1, x, y, 7); q.addColorStop(0, '#f3ddab'); q.addColorStop(.5, '#96713a'); q.addColorStop(1, '#35230d'); g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.arc(x + 1.5, y + 2, 7, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); g.strokeStyle = '#2b1c09'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - Math.cos(a) * 5, y - Math.sin(a) * 5); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke(); }
    var p = 11; [p, w - p].forEach(function (x, i) { [$('crown').offsetHeight - 4, h * .62].forEach(function (y, j) { screw(x, y, i * 1.3 + j * .9); }); });
  }

  // ---- the machine ----
  function wheel() { var s = ''; for (var i = 0; i <= 20; i++) s += '<b>' + (i % 10) + '</b>'; return '<span class="vm-wheel"><span class="vm-drum">' + s + '</span></span>'; }
  function cell(s, i) {
    return '<div class="vm-cell" data-i="' + i + '">' +
      '<button type="button" class="vm-lever" aria-pressed="false" aria-label="Lever for ' + e(s.page) + '"><span class="vm-slot"></span><span class="vm-arm"></span></button>' +
      '<div class="vm-strip"><span class="vm-mark" aria-hidden="true"><span class="vm-box"><i></i><i></i></span><span class="vm-num">' + NUM[i] + '</span></span><span class="vm-name">' + link(s.page) + '</span></div></div>';
  }
  root.className = 'kpc kpc-field-law';
  root.setAttribute('lang', 'en');
  root.innerHTML = '<div class="vm-wrap"><div class="vm-machine">' +
    '<div class="vm-crown">' +
      '<div class="vm-plate"><div class="vm-title" role="heading" aria-level="1">' + words(d.title) + '</div></div>' +
      '<div class="vm-order" aria-live="polite"><b></b></div>' +
      '<div class="vm-master"><canvas class="vm-quad" aria-hidden="true"></canvas><span class="vm-shade" aria-hidden="true"></span>' +
        '<button type="button" class="vm-handle" aria-label="The curtain handle"></button><span class="vm-pivot" aria-hidden="true"></span>' +
        '<span class="vm-end vm-end-o">Open</span><span class="vm-end vm-end-c">Closed</span></div>' +
      '<div class="vm-counter"><span class="vm-label">Public counter</span><span class="vm-wheels" role="img">' + wheel() + wheel() + wheel() + wheel() + '</span></div></div>' +
    '<div class="vm-bay"><div class="vm-face"><p class="vm-question">' + e(QUESTION) + '</p><div class="vm-grid">' + S.map(cell).join('') +
        '<div class="vm-blank" aria-hidden="true"><i></i><span></span></div>' +
      '</div><span class="vm-dim" aria-hidden="true"></span></div><span class="vm-lamp" aria-hidden="true"></span>' +
      '<div class="vm-sheet"><div class="vm-sheetin"></div></div>' +
      '<div class="vm-curtain vm-cl" aria-hidden="true"><canvas width="600" height="900"></canvas></div><div class="vm-curtain vm-cr" aria-hidden="true"><canvas width="600" height="900"></canvas></div>' +
      '<div class="vm-rail" aria-hidden="true">' + new Array(15).join('<i></i>') + '</div></div>' +
    '<div class="vm-shelf"><div class="vm-book"></div></div><div class="vm-base"></div><canvas class="vm-wear" aria-hidden="true"></canvas></div>' +
    '<div class="vm-legs" aria-hidden="true"><i></i><i></i></div></div>';
  function $(c) { return root.querySelector('.vm-' + c); }
  function $$(c) { return [].slice.call(root.querySelectorAll('.vm-' + c)); }
  root.style.setProperty('--enamel', 'url(' + enamel() + ')');
  root.style.setProperty('--paper', 'url(' + paper() + ')');
  root.style.setProperty('--lever', 'url(' + lever() + ')');
  var machine = $('machine'), bay = $('bay'), curtains = $$('curtain'), rings = [].slice.call($('rail').children), cells = $$('cell'), sheet = $('sheet'), handle = $('handle'), master = $('master'), shade = $('shade'), drums = $$('drum'), grid = $('grid');
  var rubs = [rubbed(0), rubbed(1), rubbed(2), rubbed(3)];
  cells.forEach(function (c, i) { c.style.setProperty('--rub', 'url(' + rubs[(i * 3 + (i > 5)) % 4] + ')'); });
  cloth(curtains[0].firstChild, false); cloth(curtains[1].firstChild, true);

  // ---- sound ----
  var snd = KPiece.sound;
  function hit(at, o) { if (!snd) return; o.at = at; snd.hit(o); }
  function clack(at, v) {
    v = v || 1;
    hit(at, { noise: 1, f: 2700, q: 1.8, gain: .22 * v, decay: .022 });
    hit(at + .012, { f: 150, to: 72, gain: .24 * v, decay: .08 });
    hit(at + .012, { type: 'triangle', f: 1240, to: 1100, gain: .045 * v, decay: .09 });
    hit(at + .045, { noise: 1, f: 1100, q: 3, gain: .15 * v, decay: .035 });
  }
  function slide(at) { hit(at, { noise: 1, f: 2300, to: 4300, q: .9, gain: .09, attack: .04, decay: .16 }); hit(at + .2, { noise: 1, type: 'lowpass', f: 900, gain: .12, decay: .05 }); }
  function ring(at, v) { hit(at, { type: 'triangle', f: 2500 + rnd() * 2100, gain: .022 + rnd() * .03 * v, decay: .03 + rnd() * .05 }); hit(at, { noise: 1, f: 5200, q: 4, gain: .03 * v, decay: .012 }); }
  function bell(at) {
    [[1, .1, 2.1], [1.003, .06, 1.8], [2.0, .035, 1.3], [2.41, .045, 1.1], [3.02, .025, .85], [4.17, .02, .55], [5.43, .012, .35]].forEach(function (p) { hit(at, { f: 988 * p[0], gain: p[1], decay: p[2] }); });
    hit(at, { noise: 1, f: 5600, q: 1, gain: .09, decay: .016 });
  }

  // ---- where the visitor stands: outside the booth, or inside it with the curtain drawn behind ----
  var held = [];   // the pointers down, the last pulled last: the book answers to it
  var phase = 'out', run = null, pending = null, bookWait = 0, still = false;
  var order = root.querySelector('.vm-order b'), question = $('question');
  function say() {
    order.textContent = run ? '' : phase === 'out' ? 'Throw the handle' : held.length ? 'Throw it back to cast' : 'Mark the ballot';
    order.parentNode.classList.toggle('vm-quiet', !!run);
  }
  function arm(i, down) {
    var c = cells[i], was = c.classList.contains('vm-down'); if (was === down) return;
    c.classList.toggle('vm-down', down); c.querySelector('.vm-lever').setAttribute('aria-pressed', down);
    var a = c.querySelector('.vm-arm');
    if (!calm && a.animate && !still) {
      var cs = getComputedStyle(c), U = parseFloat(cs.getPropertyValue('--up')), D = parseFloat(cs.getPropertyValue('--dn')), s = U > D ? 1 : -1;
      var r = function (v) { return 'rotate(' + v + 'deg)'; };
      a.animate(down ? [{ transform: r(U), easing: 'cubic-bezier(.5,0,.85,.5)' }, { transform: r(D - 13 * s), offset: .62, easing: 'ease-out' }, { transform: r(D + 5 * s), offset: .82 }, { transform: r(D) }]
        : [{ transform: r(D), easing: 'cubic-bezier(.45,0,.8,.6)' }, { transform: r(U + 12 * s), offset: .68, easing: 'ease-out' }, { transform: r(U - 4 * s), offset: .86 }, { transform: r(U) }], { duration: 260 });
    }
  }
  function sync() { for (var i = 0; i < N; i++) arm(i, held.indexOf(i) >= 0); }
  var vol = volume($('book'), d);
  // bring the head of the open book into sight without losing the pointer just pulled
  function peek(c) {
    var v = view(), need = vol.board.getBoundingClientRect().top + 260 - v[1], room = c.getBoundingClientRect().top - v[0] - 6, by = Math.min(need, room);
    if (by < 8) return;
    var sc = root.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    (sc || window).scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
  }
  function set(i, down) {
    if (run || phase !== 'in' || cells[i].classList.contains('vm-down') === down) return;
    var k = held.indexOf(i); if (k >= 0) held.splice(k, 1);
    if (down) held.push(i);
    sync(); say(); if (snd) { snd.stop(); clack(0, down ? 1 : .7); }
    // the pointer lands, and then the book answers
    clearTimeout(bookWait);
    var to = down ? i + 1 : vol.at() === i + 1 ? (held.length ? held[held.length - 1] + 1 : 0) : -1;
    if (to >= 0) bookWait = setTimeout(function () { vol.go(to); if (down) peek(cells[i]); }, calm ? 0 : 240);
  }
  function press(i, down) {   // a pointer pressed outside the booth is not dead: the handle goes over first
    if (run) { if (run.kind === 'enter' && pending === null) pending = i; else if (run.kind === 'cast') open(); return; }
    if (phase === 'out') { pending = i; enter(0); return; }
    set(i, down === undefined ? !cells[i].classList.contains('vm-down') : down);
  }

  // ---- the counter ----
  var count = 0, H = 40;
  function wheels(n, k, spin) {   // from the count n to n+1 as k goes 0 to 1
    var a = ('000' + n).slice(-4), b = ('000' + (n + 1)).slice(-4);
    drums.forEach(function (w, i) {
      // one notch, carried over where it must be: the plain count moving on by one
      var from = +a[i], to = +b[i], u = Math.max(0, Math.min(1, (k - .25 - (3 - i) * .12) / .4)), v = from;
      if (to !== from) { v = from + ((to - from + 10) % 10) * u * u * (3 - 2 * u); if (u > .8 && u < 1) v += Math.sin((u - .8) / .2 * 3.1416) * .16; }
      if (spin && k > 0 && k < 1) v += Math.sin(k * 46 + i * 2) * .07 * (1 - k);   // the drums shake in their frame
      w.style.transform = 'translateY(' + (-v * H) + 'px)';
    });
  }
  function settle() { H = $('wheel').offsetHeight || 40; wheels(count, 0); $('wheels').setAttribute('aria-label', 'Public counter ' + ('000' + count).slice(-4)); }

  // ---- the curtain ----
  var panel = 500, rested = .07, inside = .04;
  function layout() {
    var w = bay.offsetWidth; if (!w) return;
    panel = curtains[0].offsetWidth; rested = Math.max(20, Math.min(46, w * .044)) / panel; inside = -.45 * rested / (1 - rested);   // drawn back further than it stood outside, clear of the ballot
    quadrant();
    if (!run) stand();
    wear();
  }
  function curtain(c, sway) {
    var s = rested + (1 - rested) * c, w = bay.offsetWidth;
    panel = curtains[0].offsetWidth || panel;
    curtains[0].style.transform = 'scaleX(' + s + ') skewX(' + sway + 'deg)'; curtains[1].style.transform = 'scaleX(' + s + ') skewX(' + (-sway * .8) + 'deg)';
    rings.forEach(function (r, i) { var left = i < 7, j = left ? i : i - 7, x = (j + .5) / 7 * panel * s; r.style.transform = 'translateX(' + ((left ? x : w - x) - 8) + 'px) rotate(' + sway * 14 + 'deg)'; });
  }
  function hand(p) { var r = 'rotate(' + (swing * (1 - 2 * p)) + 'deg)'; handle.style.transform = r; shade.style.transform = r; }
  // heavy: it gathers speed, strikes the stop and gives back a little
  function strike(u) { return u < .76 ? Math.pow(u / .76, 2.1) : 1 - Math.sin((u - .76) / .24 * 3.1416) * .045 * (1 - (u - .76) * 2); }
  function light(on) { root.classList.toggle('vm-in', on); }
  function free(n) { cells.forEach(function (c, i) { c.classList.toggle('vm-free', i < n); }); }
  // the machine at rest, outside or inside
  function stand() {
    var on = phase === 'in';
    curtain(on ? inside : 0, 0); hand(on ? 1 : 0); light(on); free(on ? N : 0); settle(); say();
  }

  // ---- the two throws of the handle ----
  function span(x, a, b) { return Math.max(0, Math.min(1, (x - a) / (b - a))); }
  function heavy(u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  // the rings along the rail, thickest where the cloth moves fastest
  function rattle(a, b, v) {
    for (var i = 0; i < 44; i++) { var u = (i + rnd()) / 44, s = u < .5 ? Math.pow(u / 4, 1 / 3) : 1 - Math.pow((1 - u) * 2, 1 / 3) / 2; ring(a + s * (b - a), v * (.4 + Math.sin(u * 3.14))); }
    hit(a, { noise: 1, type: 'lowpass', f: 380, to: 900, q: .6, gain: .13 * v, attack: (b - a) * .45, decay: (b - a) * .55 }); hit(a, { noise: 1, f: 4100, q: 1.4, gain: .022 * v, attack: (b - a) * .4, decay: (b - a) * .6 });
  }
  function thrownHome() { clack(0, 1); hit(.05, { noise: 1, f: 420, to: 1300, q: 2.4, gain: .1, decay: .45, attack: .14 }); clack(.56, 1.3); hit(.56, { f: 78, to: 44, gain: .36, decay: .26 }); hit(.56, { type: 'triangle', f: 340, to: 325, gain: .09, decay: .3 }); clack(.68, .5); }
  // over: the curtain sweeps shut behind and gathers at the sides, the lamp comes on, the pointers unlock
  var ENTER = { shut: .7, met: 1.45, parted: 2.25, clicks: 2.35, end: 3 };
  function entering(x) {
    var T = ENTER, c = x < T.met ? heavy(span(x, T.shut, T.met)) : 1 - (1 - inside) * heavy(span(x, T.met, T.parted));
    hand(run.p0 + (1 - run.p0) * strike(span(x, 0, .74)));
    curtain(c, x > T.shut && x < T.parted + .6 ? Math.sin((x - T.shut) * 7) * 1.2 * Math.exp(-Math.max(0, x - T.parted) * 4) : 0);
    light(x >= T.met);
    free(x < T.clicks ? 0 : Math.floor((x - T.clicks) / .05) + 1);
  }
  function enterSounds() {
    var T = ENTER; seed = 1234; thrownHome(); rattle(T.shut, T.met, .8); rattle(T.met + .05, T.parted, .7);
    hit(T.met, { noise: 1, type: 'lowpass', f: 420, gain: .26, decay: .16 });
    hit(T.met + .08, { noise: 1, f: 3100, q: 3, gain: .2, decay: .02 }); hit(T.met + .09, { type: 'triangle', f: 210, to: 150, gain: .1, decay: .12 });   // the lamp
    for (var i = 0; i < N; i++) { hit(T.clicks + i * .05, { noise: 1, f: 3300 + i * 90, q: 3, gain: .15, decay: .016 }); hit(T.clicks + i * .05, { f: 210, to: 120, gain: .09, decay: .035 }); }
  }
  // back: the X's are taken up one at a time, the curtain shuts, the count moves on, the bell, and out comes the sheet
  function plan(n) {
    var T = { take: .95, each: .42, n: n };
    T.shut = T.take + (n - 1) * T.each + .55; T.met = T.shut + 1; T.count = T.met + .15; T.bell = T.count + 1.05; T.part = T.bell + .9;
    T.open = T.part + 1.6; T.out = T.open + .95; T.go = T.out + 3; return T;
  }
  function casting(x) {
    var T = run.T, c = inside + (1 - inside) * heavy(span(x, T.shut, T.met)), sway = 0;
    if (x >= T.part) c = 1 - heavy(span(x, T.part, T.open - .15));
    hand(1 - strike(span(x, 0, .74)) * 1 + (run.p0 - 1) * (1 - span(x, 0, .5)));
    if (x > T.shut && x < T.met) sway = Math.sin((x - T.shut) * 6.5) * 1.1 * Math.sin(span(x, T.shut, T.met) * 3.14);
    if (x >= T.met && x < T.part) sway = Math.sin((x - T.met) * 10) * 1.3 * Math.exp(-(x - T.met) * 3.2);
    if (x >= T.part) sway = -Math.sin((x - T.part) * 6) * 1.2 * Math.max(0, 1 - (x - T.part) / 1.6);
    curtain(c, sway);
    run.marks.forEach(function (i, j) { if (x >= T.take + j * T.each && !run.taken[i]) { run.taken[i] = 1; take(i); } });
    if (x >= T.shut - .1 && !run.cleared) { run.cleared = 1; vol.go(0); }
    light(x < T.met); if (x >= T.met) free(0);
    wheels(run.n, span(x, T.count, T.count + 1), true);
    $('counter').style.transform = x > T.count - .2 && x < T.part ? 'translateY(' + (x > T.bell && x < T.bell + .5 ? Math.sin((x - T.bell) * 60) * 1.6 * (1 - (x - T.bell) * 2) : 0) + 'px) scale(' + (1 + .06 * heavy(span(x, T.count - .2, T.count + .2)) * (1 - heavy(span(x, T.part - .4, T.part)))) + ')' : '';
    // the sheet feeds out from under the rail, notch by notch
    var u = span(x, T.open, T.out); u = Math.min(1, (Math.floor(u * 16) + heavy(Math.min(1, (u * 16 % 1) * 2))) / 16);
    sheet.classList.toggle('vm-on', x >= T.open); sheet.style.clipPath = u < 1 ? 'inset(0 0 ' + (100 - u * 100) + '% 0)' : ''; sheet.firstChild.style.transform = 'translate(-50%,' + (u - 1) * 46 + 'px)';
  }
  function take(i) {   // the X is lifted off the paper and the pointer flies home
    var box = cells[i].querySelector('.vm-box');
    if (!calm && box.animate) {
      var ghost = box.cloneNode(true); ghost.className = 'vm-box vm-ghost'; box.parentNode.appendChild(ghost); ghost.style.left = box.offsetLeft + 'px'; ghost.style.top = box.offsetTop + 'px';
      ghost.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-16px) scale(1.7)', opacity: 1, offset: .55 }, { transform: 'translateY(-44px) scale(1.2)', opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { ghost.remove(); };
    }
    arm(i, false);
  }
  function castSounds(T) {
    seed = 1234; clack(0, .8); hit(.05, { noise: 1, f: 1500, to: 650, q: 2.4, gain: .09, decay: .45, attack: .1 }); clack(.56, 1.2); hit(.56, { f: 78, to: 44, gain: .3, decay: .2 });
    for (var j = 0; j < T.n; j++) { var a = T.take + j * T.each; hit(a, { noise: 1, f: 2400, to: 5200, q: 1.2, gain: .11, attack: .02, decay: .1 }); clack(a + .1, .9); hit(a + .1, { type: 'triangle', f: 1500 + j * 60, gain: .05, decay: .1 }); }
    rattle(T.shut, T.met, 1);
    hit(T.met - .05, { noise: 1, type: 'lowpass', f: 420, gain: .34, decay: .22 }); hit(T.met - .05, { f: 70, to: 45, gain: .22, decay: .2 }); ring(T.met + .1, 1);
    for (var i = 0; i < 9; i++) { var at = T.count + .05 + .7 * Math.pow(i / 9, .7); hit(at, { noise: 1, f: 1900 + (i % 3) * 420, q: 5, gain: .12, decay: .016 }); }
    clack(T.count + .7, 1.2); hit(T.count + .7, { type: 'triangle', f: 620, to: 590, gain: .08, decay: .2 });
    bell(T.bell);
    rattle(T.part, T.open - .2, .75);
    for (i = 0; i < 16; i++) { var b = T.open + i / 16 * (T.out - T.open); hit(b, { noise: 1, f: 3500, q: 1.6, gain: .09, decay: .03 }); hit(b, { f: 130, to: 80, gain: .07, decay: .025 }); }
  }
  // the sheet bears the names this visitor marked, and no others
  function print(marks) {
    var X = '<span class="vm-box vm-x" aria-hidden="true"><i></i><i></i></span>';
    sheet.firstChild.innerHTML = '<p class="vm-sheetq">' + e(QUESTION) + '</p><ul class="vm-marked' + (marks.length > 4 ? ' vm-two' : '') + '">' + marks.map(function (i) { return '<li>' + X + link(S[i].page) + '</li>'; }).join('') + '</ul>' +
      '<div class="vm-next"><p class="vm-sheetname">' + link(d.opens.page) + '</p><p class="vm-say">' + e(d.opens.say) + '</p></div>';
  }
  function view() {
    var v = root.closest('.markdown-preview-view'), r = v ? v.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return [Math.max(0, r.top), Math.min(innerHeight || 800, r.bottom)];
  }
  // the arm, the counter and the rail are in sight from the first moment
  function toView(how) {
    var V = view(), top = machine.getBoundingClientRect().top - V[0], foot = bay.getBoundingClientRect().top - V[0] + 40;
    var by = top >= -2 && foot <= V[1] - V[0] ? 0 : top;
    var sc = root.parentElement; while (sc && !(sc.scrollHeight > sc.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    sc = sc || document.scrollingElement;
    // said even when nothing is to move: it stops a scroll still on its way from a pointer just pulled
    sc.scrollTo({ top: sc.scrollTop + by, behavior: by ? how : 'instant' }); return by;
  }
  function begin(kind, p0, how) {
    var moved = toView(how || 'smooth');
    var r = run = { kind: kind, p0: p0 || 0, n: count, raf: 0, timers: [], opened: false, taken: {}, marks: held.slice().sort(function (a, b) { return a - b; }), held: held.slice(), at: vol.at() };
    clearTimeout(bookWait); H = $('wheel').offsetHeight || 40;
    if (kind === 'cast') {
      r.T = plan(r.marks.length); print(r.marks);
      var B = bay.getBoundingClientRect(), V = view(), in_ = sheet.firstChild, after = how === 'auto' ? 0 : moved, a = Math.max(0, V[0] - B.top + after), b = Math.min(B.height, V[1] - B.top + after);
      if (b - a < 200) { a = 0; b = Math.min(B.height, 520); }
      sheet.style.visibility = 'hidden'; sheet.style.display = 'block';
      in_.style.top = Math.max(18, Math.min(B.height - in_.offsetHeight - 18, (a + b) / 2 - in_.offsetHeight / 2)) + 'px';
      sheet.style.visibility = sheet.style.display = '';
      bay.style.minHeight = Math.max(bay.offsetHeight, in_.offsetHeight + 40) + 'px';
      held = [];
    }
    root.classList.add('vm-run'); say();
    document.addEventListener('keydown', esc, true);
    return r;
  }
  function end(r) {
    run = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); document.removeEventListener('keydown', esc, true);
    root.classList.remove('vm-run'); sheet.classList.remove('vm-on'); sheet.style.clipPath = ''; bay.style.minHeight = '';
    $('counter').style.transform = ''; root.querySelectorAll('.vm-ghost').forEach(function (g) { g.remove(); });
  }
  // stopped part way: back to where the visitor stood
  function cancel() {
    var r = run; if (!r) return; end(r);
    if (snd && !r.opened) snd.stop();
    pending = null;
    if (r.opened) { count = r.n + 1; phase = 'out'; held = []; vol.jump(0); }
    else if (r.kind === 'cast') { held = r.held; vol.jump(r.at); }
    sync(); stand();
  }
  // the page let go of altogether
  function leave() { cancel(); clearTimeout(bookWait); phase = 'out'; held = []; vol.jump(0); sync(); stand(); }
  function esc(ev) { if (ev.key === 'Escape' && run) { ev.preventDefault(); ev.stopPropagation(); cancel(); } }
  function open() {   // the same road as any link on the page, so going back leads home again
    var r = run; if (!r || r.opened) return;
    if (!root.isConnected || !root.offsetWidth) { cancel(); return; }
    r.opened = true; sheet.querySelector('.vm-next a').click(); r.timers.push(setTimeout(cancel, 600));
  }
  function play(r, frame, last, done) {
    var t0 = performance.now() - 30;
    frame(.03);
    (function tick() {
      if (run !== r) return;
      if (!root.isConnected) { cancel(); return; }
      var x = (performance.now() - t0) / 1000; frame(Math.min(x, last));
      if (x < last) r.raf = requestAnimationFrame(tick);
    })();
    r.timers.push(setTimeout(function () { if (run === r) { frame(last); done(); } }, (r.kind === 'cast' ? r.T.go : last) * 1000));
  }
  function arrive() {
    var r = run; if (!r) return; end(r); phase = 'in'; stand();
    var i = pending; pending = null; if (i !== null) set(i, true);
  }
  function enter(p0) {
    if (calm) { phase = 'in'; stand(); var i = pending; pending = null; if (i !== null) set(i, true); return; }
    var r = begin('enter', p0);
    if (snd) { snd.stop(); enterSounds(); }
    play(r, entering, ENTER.end, arrive);
  }
  function cast(p0) {
    if (!held.length) { caught(p0); return; }
    if (calm) { print(held.slice().sort(function (a, b) { return a - b; })); sheet.querySelector('.vm-next a').click(); return; }
    var r = begin('cast', p0);
    if (snd) { snd.stop(); castSounds(r.T); }
    play(r, casting, r.T.out, open);
  }
  // nothing marked: the handle comes up against its catch, and the question lights
  var catching = 0;
  function caught(p0) {
    var from = p0 === undefined ? 1 : p0;
    if (snd) { snd.stop(); clack(.16, 1.1); hit(.17, { type: 'triangle', f: 420, to: 390, gain: .12, decay: .22 }); hit(.17, { f: 90, to: 60, gain: .25, decay: .12 }); clack(.42, .5); }
    if (!calm && handle.animate) [handle, shade].forEach(function (el) { el.animate([{ transform: 'rotate(' + swing * (1 - 2 * from) + 'deg)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'rotate(' + swing * -.42 + 'deg)', offset: .35 }, { transform: 'rotate(' + swing * -.62 + 'deg)', offset: .55 }, { transform: 'rotate(' + swing * -.44 + 'deg)', offset: .68 }, { transform: 'rotate(' + -swing + 'deg)' }], { duration: 560 }); });
    hand(1);
    question.classList.add('vm-ask'); clearTimeout(catching); if (!still) catching = setTimeout(function () { question.classList.remove('vm-ask'); }, 2400);
  }
  function throwIt(p0) {
    if (run) { if (run.kind === 'cast') open(); return; }   // a second throw opens at once
    if (phase === 'out') enter(p0); else cast(p0);
  }
  // one instant of either throw, for pictures
  root.vmAt = function (kind, x, marks) {
    still = true; root.classList.add('vm-still'); leave();
    if (kind !== 'enter') { phase = 'in'; held = (marks || []).slice(); sync(); stand(); if (held.length) vol.jump(held[held.length - 1] + 1); }
    if (kind === 'rest') return;
    begin(kind, kind === 'enter' ? 0 : 1, 'auto'); (kind === 'enter' ? entering : casting)(x);
  };

  // ---- hands ----
  var pressed = 0, drag = null, grab = null;
  function let_go(ev) {
    if (!grab) return; var g = grab; grab = null;
    pressed = Date.now();
    var up = ev.type === 'pointerup';
    if (up && !g.moved) { throwIt(phase === 'out' ? .07 : .93); return; }
    if (up && phase === 'out' && g.p > .5) { enter(g.p); return; }
    if (up && phase === 'in' && g.p < .5) { cast(g.p); return; }
    if (up && phase === 'in' && !held.length && g.p < .8) { caught(g.p); return; }
    handle.classList.add('vm-back'); shade.classList.add('vm-back'); hand(phase === 'in' ? 1 : 0); if (snd) clack(.18, .9);
    setTimeout(function () { handle.classList.remove('vm-back'); shade.classList.remove('vm-back'); }, 300);
  }
  handle.addEventListener('pointermove', function (ev) {
    if (!grab) return;
    if (!grab.moved && Math.hypot(ev.clientX - grab.x, ev.clientY - grab.y) < 7) return;
    grab.moved = true;
    var B = master.getBoundingClientRect(), a = Math.atan2(B.left + B.width / 2 - ev.clientX, Math.max(8, ev.clientY - B.top - 36)) * 57.3;
    var p = Math.max(phase === 'in' && !held.length ? .72 : 0, Math.min(1, (1 - a / swing) / 2));
    if (Math.abs(p - grab.tick) > .1) { grab.tick = p; if (snd) { hit(0, { noise: 1, f: 1700, q: 4, gain: .11, decay: .02 }); } }
    grab.p = p; hand(p);
  });
  handle.addEventListener('pointerup', let_go); handle.addEventListener('pointercancel', let_go); handle.addEventListener('lostpointercapture', let_go);
  root.addEventListener('pointerdown', function (ev) {
    if (ev.button) return;
    var h = ev.target.closest('.vm-handle'), l = ev.target.closest('.vm-lever');
    if (h) {
      if (run) { pressed = Date.now(); throwIt(); return; }
      ev.preventDefault(); grab = { x: ev.clientX, y: ev.clientY, p: phase === 'in' ? 1 : 0, tick: phase === 'in' ? 1 : 0, moved: false };
      try { handle.setPointerCapture(ev.pointerId); } catch (x) {}
      hand(phase === 'in' ? .93 : .07); if (snd) { snd.stop(); clack(0, .6); }   // it gives under the hand at once
      return;
    }
    if (l) {
      var i = +l.parentNode.dataset.i;
      if (ev.pointerType === 'mouse') { pressed = Date.now(); press(i); }
      else drag = { i: i, y: ev.clientY };
    }
  });
  root.addEventListener('pointerup', function (ev) {   // a finger may also drag the pointer down or up
    if (!drag) return; var dy = ev.clientY - drag.y; if (Math.abs(dy) > 14) { press(drag.i, dy > 0); pressed = Date.now(); } drag = null;
  });
  root.addEventListener('pointercancel', function () { drag = null; });
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link');
    if (a && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); return; }
    if (a) return;
    var again = ev.detail && Date.now() - pressed < 700;   // the press has already done it
    if (ev.target.closest('.vm-handle')) { if (!again) throwIt(); return; }
    var l = ev.target.closest('.vm-lever');
    if (run && run.kind === 'cast' && !again) { open(); return; }
    if (l && !again) press(+l.parentNode.dataset.i);
  });
  root.addEventListener('keydown', function (ev) {
    var l = ev.target.closest('.vm-lever'); if (!l) return;
    var i = +l.parentNode.dataset.i, k = ev.key;
    if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); press(i, k === 'ArrowDown'); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { ev.preventDefault(); cells[(i + (k === 'ArrowRight' ? 1 : N - 1)) % N].querySelector('.vm-lever').focus(); }
  });
  if (snd && snd.toggle) snd.toggle($('base'));
  window.addEventListener('pagehide', leave); window.addEventListener('pageshow', leave);
  var due = 0, seen = '';
  if (window.ResizeObserver) new ResizeObserver(function () {
    var key = machine.offsetWidth + 'x' + machine.offsetHeight; if (key === seen || due) return;
    due = requestAnimationFrame(function () { due = 0; seen = machine.offsetWidth + 'x' + machine.offsetHeight; if (!run) layout(); });
  }).observe(machine);
  if (window.IntersectionObserver) new IntersectionObserver(function (en) { if (!en[0].isIntersecting && !root.offsetWidth && run && !run.opened) cancel(); }).observe(root);
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none"; root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  if (window.ResizeObserver) { var watched = false, fit = function () { widen(); var v = root.closest(".markdown-preview-view"); if (v && !watched) { watched = true; new ResizeObserver(fit).observe(v); } }; new ResizeObserver(fit).observe(root); fit(); }
  layout();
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

/* field-own: the open movement of a fine watch, seen from the back, arranged so that the arrangement is the argument.
   The three axioms are the mainsprings along the base. What rests on them is driven by them and stands above; what rests
   on that stands above again. Wheels touch only where the sheet under them says one idea rests on another (steel pinions
   carry a long join). What rests on nothing here has a spring of its own. Press a wheel to stop it: what rests on it
   stops after it, in order, and the rest runs on. The crown takes the movement apart and builds it again from the axioms,
   then opens Survivable refusal. Under it lies its drawing: the three axioms and twelve numbered propositions. */
KPiece.kinds["field-own"] = function (root, d, t) {
  var e = t.esc, A = d.axioms, P = d.props, N = 15, TAU = Math.PI * 2, R_ = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  var calm = t.calm || matchMedia("(prefers-reduced-motion:reduce)").matches, snd = KPiece.sound;
  root.className = "kpc kpc-field-own";

  // 0..11 the subjects in the order of the page, 12..14 the three axioms
  var WORDS = [["Structural", "Agentism", "and politics"], ["Mind and", "self-authorship"], ["Belief, loss", "and", "commitment"], ["Religious", "works"], ["Counterfeit", "judgment and", "authority"], ["The Canon", "of Views"], ["Political and", "economic", "programs"], ["Structural", "Advantage"], ["Project", "Agentia"], ["AI reasoning", "research"], ["AI systems", "and work", "methods"], ["The", "Library"], ["Axiom 1"], ["Axiom 2"], ["Axiom 3"]];
  var OWNSPRING = { 1: 1, 3: 1, 7: 1, 9: 1, 11: 1 };
  var M = 3, TEETH = [], R = [];
  // where each wheel stands: [x, y, radius, layer]. Layer is how far it stands from the axioms when the parts come apart.
  var LAY = {
    wide: { w: 1080, h: 880, cy: 440, drop: 92, squash: .64, font: 20, bal: [100, 185, 50],
      at: { 12: [310, 715, 96, 0], 13: [540, 737, 96, 0], 14: [770, 715, 96, 0], 0: [540, 440, 96, 1], 2: [276, 440, 78, 1], 1: [852, 440, 72, 1],
        4: [262, 188, 78, 2], 5: [448, 188, 78, 2], 6: [632, 188, 78, 2], 8: [818, 188, 78, 2], 7: [964, 188, 69, 2], 3: [112, 508, 66, 1], 11: [112, 722, 66, 0], 9: [968, 722, 66, 0], 10: [968, 586, 70, 1] },
      // trains of steel pinions: from, to, and where the train bends
      trains: [[12, 0], [14, 0], [12, 2], [0, 4, [392, 372]], [0, 5], [0, 6], [0, 8, [688, 372]]], direct: [[7, 8], [9, 10]] },
    tall: { w: 556, h: 1290, cy: 640, drop: 84, squash: .64, font: 21, bal: [400, 1222, 50],
      at: { 12: [94, 875, 78, 0], 13: [278, 915, 78, 0], 14: [462, 875, 78, 0], 0: [278, 660, 88, 1], 2: [80, 660, 66, 1], 1: [466, 660, 62, 1],
        4: [186, 506, 70, 2], 6: [370, 506, 70, 2], 5: [186, 330, 70, 2], 8: [370, 330, 70, 2], 7: [447.5, 215, 68, 2], 3: [80, 1095, 64, 0], 11: [198, 1205, 64, 0], 9: [464, 1095, 66, 0], 10: [332, 1095, 66, 0] },
      // on a narrow screen one train climbs from Structural Agentism and the four take from it on both sides
      trunk: { from: 0, x: 278, y0: 550, step: 44, n: 6, take: { 4: 1, 6: 1, 5: 5, 8: 5 } },
      trains: [[12, 0], [14, 0], [12, 2]], direct: [[7, 8], [9, 10]] }
  };
  function name(i) { return i < 12 ? P[i].name : "Axiom " + (i - 11); }
  // every support beneath each subject, and what stands on each
  var under = [];
  P.forEach(function (p, i) {
    var u = [];
    p.rests.forEach(function (r) { var k = typeof r.on === "number" ? r.on : 11 + +r.on.charAt(1); [k].concat(under[k] || []).forEach(function (x) { if (u.indexOf(x) < 0) u.push(x); }); });
    under[i] = u;
  });
  function stands(h) { var o = []; for (var i = 0; i < 12; i++) if (under[i].indexOf(h) >= 0) o.push(i); return o; }
  function directOn(h) { return stands(h).filter(function (i) { return P[i].rests.some(function (r) { return (typeof r.on === "number" ? r.on : 11 + +r.on.charAt(1)) === h; }); }); }

  function link(n, words, cls) { return '<a class="internal-link' + (cls ? " " + cls : "") + '" data-href="' + e(n) + '" href="' + e(n) + '">' + e(words || n) + "</a>"; }
  // the sheet: three strands in the margin, one colour to an axiom; row < 0 is the axiom's own place
  var lastOn;
  function strands(row) {
    return '<span class="kfo-strands" aria-hidden="true">' + [0, 1, 2].map(function (k) {
      var here = row < 0 ? row + 3 === k : under[row].indexOf(12 + k) >= 0;
      var line = lastOn[k] < 0 ? "" : row < 0 ? (row + 3 === k ? "from" : row + 3 > k ? "thru" : "") : row < lastOn[k] ? "thru" : row === lastOn[k] ? "to" : "";
      return '<span class="kfo-s kfo-c' + (k + 1) + " " + line + (here ? " has" : "") + '"></span>';
    }).join("") + "</span>";
  }
  function cite(r) { return typeof r === "number" ? "Prop. " + R_[r] : "Axiom " + r.charAt(1); }
  function sheet() {
    lastOn = [12, 13, 14].map(function (a) { var n = -1; under.forEach(function (u, i) { if (u.indexOf(a) >= 0) n = i; }); return n; });
    return '<div class="kfo-page"><div class="kfo-part">Axioms</div><ol class="kfo-ax">' + A.map(function (a, k) {
      return '<li class="kfo-row" data-a="' + (12 + k) + '">' + strands(k - 3) + '<div class="kfo-body"><span class="kfo-label">Axiom ' + (k + 1) + "</span><p>" + e(a) + "</p>" + (lastOn[k] < 0 ? '<p class="kfo-rests">No proposition is stated to rest on it.</p>' : "") + "</div></li>";
    }).join("") + '</ol><div class="kfo-part">Propositions</div><ol class="kfo-pr">' + P.map(function (p, i) {
      return '<li class="kfo-row" data-i="' + i + '">' + strands(i) + '<div class="kfo-body"><div class="kfo-line"><button type="button" class="kfo-num" aria-pressed="false" data-i="' + i + '">Prop. ' + R_[i] + "</button>" +
        '<span class="kfo-name">' + link(p.name) + '</span><span class="kfo-mark"></span></div><p class="kfo-say">' + e(p.say) + '</p><p class="kfo-rests">' +
        (p.rests.length ? "Rests on " + p.rests.map(function (r) {
          return typeof r.on === "number" ? '<button type="button" data-i="' + r.on + '">' + cite(r.on) + "</button>" : "<span>" + cite(r.on) + "</span>";
        }).join(", ") + "." : "Rests on no earlier proposition.") +
        (p.joined ? ' Joined with <button type="button" data-i="' + p.joined.on + '">' + cite(p.joined.on) + "</button>." : "") + "</p>" +
        (p.rests.length || p.joined ? '<dl class="kfo-proof">' + p.rests.map(function (r) { return "<div><dt>By " + cite(r.on) + "</dt><dd>" + e(r.say) + (/\.$/.test(r.say) ? "" : ".") + "</dd></div>"; }).join("") +
          (p.joined ? "<div><dt>Joined with " + cite(p.joined.on) + "</dt><dd>" + e(p.joined.say) + "</dd></div>" : "") + "</dl>" : "") + "</div></li>";
    }).join("") + '</ol><button type="button" class="kfo-clear">Take up the whole again</button></div>';
  }
  root.innerHTML = '<div class="wm-top"><div class="wm-head"><div class="wm-title">' + e(d.title) + "</div><p>" + e(d.lead) + "</p></div>" +
    '<div class="wm-plate" aria-live="polite"></div>' +
    '<div class="wm-stage"><canvas class="wm-cv" aria-hidden="true"></canvas>' +
    '<button type="button" class="wm-crown" aria-label="Take the movement apart and build it again from the axioms, then open ' + e(d.open) + '"></button>' +
    [12, 13, 14, 0, 2, 1, 4, 5, 6, 8, 7, 3, 10, 9, 11].map(function (i) { return '<button type="button" class="wm-hit" data-i="' + i + '" aria-pressed="false" aria-label="Stop ' + e(name(i)) + '"></button>'; }).join("") +
    "</div>" + '<div class="wm-foot">' + link(d.open, d.open, "wm-way") + "</div></div>" + sheet();
  var stage = root.querySelector(".wm-stage"), cvs = root.querySelector(".wm-cv"), g = cvs.getContext("2d"), plate = root.querySelector(".wm-plate"),
    crownBtn = root.querySelector(".wm-crown"), way = root.querySelector(".wm-way"), foot = root.querySelector(".wm-foot"), hits = [];
  root.querySelectorAll(".wm-hit").forEach(function (b) { hits[+b.dataset.i] = b; });
  way.setAttribute("tabindex", "-1"); way.setAttribute("aria-hidden", "true");

  /* ---------- sound ---------- */
  var armed = false;
  function hit(o) { if (snd && snd.on) snd.hit(o); }
  function clickSound(at, v) { hit({ noise: 1, at: at, f: 3400 + Math.random() * 500, q: 3, gain: .34 * v, decay: .016 }); hit({ at: at, f: 2150, gain: .03 * v, decay: .035 }); hit({ noise: 1, at: at + .018, f: 1500, q: 2, gain: .16 * v, decay: .012 }); }
  function thud(at, v, p) { hit({ at: at, f: 150 * p, to: 62, gain: .42 * v, decay: .13 }); hit({ noise: 1, at: at, f: 900 * p, type: "lowpass", gain: .4 * v, decay: .055 }); hit({ noise: 1, at: at + .004, f: 3600 * p, q: 4, gain: .3 * v, decay: .018 }); hit({ at: at + .006, f: 1240 * p, gain: .035 * v, decay: .22 }); }
  function liftSound() { clickSound(0, .8); hit({ at: .02, f: 1760, gain: .045, decay: .3 }); hit({ noise: 1, at: .02, f: 5200, q: 1, gain: .07, decay: .09, attack: .03 }); }
  var beat = 0;
  function tick() { beat ^= 1; hit({ noise: 1, f: beat ? 4400 : 3700, q: 7, gain: .2, decay: .011 }); hit({ f: beat ? 2900 : 2500, gain: .012, decay: .02 }); }

  /* ---------- metal, drawn once ---------- */
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  var seed = 7; function rnd() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function conic(x, cx, cy, stops, a0) {
    if (!x.createConicGradient) return stops[0];
    var c = x.createConicGradient(a0 == null ? -Math.PI * .75 : a0, cx, cy);
    stops.forEach(function (s, i) { c.addColorStop(i / (stops.length - 1), s); });
    return c;
  }
  function lin(x, x0, y0, x1, y1, stops) { var c = x.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { c.addColorStop(s[0], s[1]); }); return c; }
  function rad(x, cx, cy, r0, r1, stops) { var c = x.createRadialGradient(cx, cy, r0, cx, cy, r1); stops.forEach(function (s) { c.addColorStop(s[0], s[1]); }); return c; }
  function disc(x, cx, cy, r, fill) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fillStyle = fill; x.fill(); }
  function ring(x, cx, cy, r, w, stroke) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.lineWidth = w; x.strokeStyle = stroke; x.stroke(); }
  // a tile of brushed grain, long fine scratches
  var grain = (function () {
    var c = canvas(256, 256), x = c.getContext("2d");
    for (var i = 0; i < 2600; i++) { var y = rnd() * 256, w = 20 + rnd() * 140, x0 = rnd() * 256, l = rnd() < .5; x.fillStyle = l ? "rgba(255,255,255," + (.03 + rnd() * .09) + ")" : "rgba(0,0,0," + (.04 + rnd() * .13) + ")"; x.fillRect(x0, y, w, .7); x.fillRect(x0 - 256, y, w, .7); }
    return c;
  })();

  function gearPath(r, n, leaf) {
    var p = new Path2D(), step = TAU / n, add = (leaf ? .72 : 1.02) * M, ded = (leaf ? 1.35 : 1.2) * M, w = step * (leaf ? .2 : .25), rr = r - ded, ro = r + add;
    function pt(rad_, a) { return [Math.cos(a) * rad_, Math.sin(a) * rad_]; }
    for (var i = 0; i < n; i++) {
      var a = i * step, p0 = pt(rr, a - w * 1.08), p1 = pt(r, a - w), c1 = pt(ro - add * .12, a - w * .92), tip = pt(ro + (leaf ? .2 : .55), a), c2 = pt(ro - add * .12, a + w * .92), p2 = pt(r, a + w), p3 = pt(rr, a + w * 1.08);
      if (!i) p.moveTo(p0[0], p0[1]); else p.lineTo(p0[0], p0[1]);
      p.lineTo(p1[0], p1[1]); p.quadraticCurveTo(c1[0], c1[1], tip[0], tip[1]); p.quadraticCurveTo(c2[0], c2[1], p2[0], p2[1]); p.lineTo(p3[0], p3[1]);
      p.arc(0, 0, rr, a + w * 1.08, a + step - w * 1.08);
    }
    p.closePath(); return p;
  }
  // the windows between the arms of a crossed-out wheel
  function windows(p, r, arms) {
    var out = r - 4.6 * M, inn = Math.max(17, r * .27), half = 5.2;
    for (var i = 0; i < arms; i++) {
      var a = i * TAU / arms + .3, b = a + TAU / arms, o0 = a + half / out, o1 = b - half / out, i0 = a + half * 1.5 / inn, i1 = b - half * 1.5 / inn;
      p.moveTo(Math.cos(o0 + .05) * out, Math.sin(o0 + .05) * out);
      p.arc(0, 0, out, o0 + .05, o1 - .05);
      p.quadraticCurveTo(Math.cos(o1) * out, Math.sin(o1) * out, Math.cos(o1) * (out - 6), Math.sin(o1) * (out - 6));
      p.quadraticCurveTo(Math.cos((o1 + i1) / 2 - .05) * (out + inn) / 2, Math.sin((o1 + i1) / 2 - .05) * (out + inn) / 2, Math.cos(i1) * (inn + 4), Math.sin(i1) * (inn + 4));
      p.quadraticCurveTo(Math.cos(i1) * inn, Math.sin(i1) * inn, Math.cos(i1 - .09) * inn, Math.sin(i1 - .09) * inn);
      p.arc(0, 0, inn, i1 - .09, i0 + .09, true);
      p.quadraticCurveTo(Math.cos(i0) * inn, Math.sin(i0) * inn, Math.cos(i0) * (inn + 4), Math.sin(i0) * (inn + 4));
      p.quadraticCurveTo(Math.cos((o0 + i0) / 2 + .05) * (out + inn) / 2, Math.sin((o0 + i0) / 2 + .05) * (out + inn) / 2, Math.cos(o0) * (out - 6), Math.sin(o0) * (out - 6));
      p.quadraticCurveTo(Math.cos(o0) * out, Math.sin(o0) * out, Math.cos(o0 + .05) * out, Math.sin(o0 + .05) * out);
      p.closePath();
    }
  }
  var BRASS = ["#d9c08a", "#8d7143", "#c2a56b", "#6d5531", "#b3955c", "#e3ce9c", "#8a6d40", "#bda067", "#d9c08a"],
    GILT = ["#e2d3ae", "#8f7b52", "#cbb888", "#6f5c38", "#b7a272", "#eee0bc", "#8b764c", "#c3af80", "#e2d3ae"],
    STEEL = ["#eef1f4", "#6c727a", "#c3c9d0", "#474c54", "#a7aeb6", "#ffffff", "#62686f", "#b9bfc6", "#eef1f4"],
    DARK = ["#777c84", "#2c2f34", "#5a5f67", "#1d1f23", "#4a4e55", "#858a92", "#2a2d32", "#50545c", "#777c84"];
  var K = 1;   // device pixels to a unit
  function sprite(path, ext, paint) {
    var side = (ext * 2 + 12) * K, mid = side / 2;
    function fresh() { var c = canvas(side, side), x = c.getContext("2d"); x.translate(mid, mid); x.scale(K, K); return [c, x]; }
    function sil(colour, blur) { var f = fresh(); if (blur) f[1].filter = "blur(" + blur * K + "px)"; f[1].fillStyle = colour; f[1].fill(path, "evenodd"); return f[0]; }
    var b = fresh(), x = b[1];
    x.save(); x.clip(path, "evenodd"); paint(x); x.restore();
    return { body: b[0], hi: sil("rgba(255,244,214,.95)"), lo: sil("#0d0a06"), shadow: sil("rgba(0,0,0,.66)", 4.5), ext: ext + 6 };
  }
  function graining(x, r0, r1, a) {
    for (var r = r0; r < r1; r += .75 + rnd() * .8) { var s = rnd() * TAU; x.beginPath(); x.arc(0, 0, r, s, s + 1 + rnd() * 5); x.lineWidth = .5; x.strokeStyle = rnd() < .5 ? "rgba(255,250,230," + rnd() * a + ")" : "rgba(30,18,4," + rnd() * a * 1.3 + ")"; x.stroke(); }
  }
  function wheelSprite(i) {
    var r = R[i], barrel = i >= 12, path = gearPath(r, TEETH[i], false);
    if (!barrel) windows(path, r, [6, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5][i]);
    return sprite(path, r + M * 1.6, function (x) {
      x.fillStyle = conic(x, 0, 0, barrel ? GILT : BRASS); x.fillRect(-r - 8, -r - 8, 2 * r + 16, 2 * r + 16);
      graining(x, barrel ? 40 : 6, r + 4, .2);
      // chamfers round the rim, turned in the lathe
      ring(x, 0, 0, r - 1.5 * M, 1.6, "rgba(40,24,6,.55)"); ring(x, 0, 0, r - 1.5 * M - 1.6, 1, "rgba(255,244,210,.6)");
      ring(x, 0, 0, r - 3.8 * M, 1.1, "rgba(40,24,6,.4)"); ring(x, 0, 0, r - 3.8 * M - 1.2, .8, "rgba(255,244,210,.4)");
      if (barrel) {
        // the drum of the barrel: a sunk, snailed floor, the coiled spring seen through three slots
        disc(x, 0, 0, r - 14, "rgba(30,20,8,.45)"); disc(x, 0, 1, r - 16, conic(x, 0, 0, GILT, -Math.PI * .7));
        for (var s = 0; s < 70; s++) { var a = s / 70 * TAU; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a + .5) * r * .5, Math.sin(a + .5) * r * .5, Math.cos(a) * (r - 17), Math.sin(a) * (r - 17)); x.lineWidth = .8; x.strokeStyle = s % 2 ? "rgba(255,246,216,.22)" : "rgba(50,32,8,.2)"; x.stroke(); }
        for (var k = 0; k < 3; k++) {
          var a0 = k * TAU / 3 + .35, a1 = a0 + 1.15;
          x.save(); x.beginPath(); x.arc(0, 0, r - 24, a0, a1); x.arc(0, 0, 48, a1, a0, true); x.closePath(); x.fillStyle = "#141210"; x.fill(); x.clip();
          for (var q = 50; q < r - 24; q += 6.5) { ring(x, 2, 1, q, 3, "#565d68"); ring(x, 1.4, .4, q - .7, .9, "#c3cbd6"); }
          x.restore();
          x.beginPath(); x.arc(0, 0, r - 24, a0, a1); x.arc(0, 0, 48, a1, a0, true); x.closePath(); x.lineWidth = 2; x.strokeStyle = "rgba(255,240,200,.55)"; x.stroke();
        }
      } else {
        // the hub, raised, with its collet
        var hr = Math.max(14, r * .2);
        ring(x, 0, 0, hr + 2, 2.4, "rgba(40,24,6,.5)"); disc(x, 0, 0, hr, conic(x, 0, 0, GILT, 0));
        ring(x, 0, 0, hr - .8, 1.4, "rgba(255,244,210,.75)");
        if (OWNSPRING[i]) {   // rests on nothing earlier: wound by a spring of its own
          disc(x, 0, 0, hr - 3, "#181512");
          x.beginPath(); for (var th = 0; th < TAU * 4; th += .12) { var rr = 3 + th / (TAU * 4) * (hr - 7); x.lineTo(Math.cos(th) * rr, Math.sin(th) * rr); } x.lineWidth = 1.6; x.strokeStyle = "#b9c2cf"; x.stroke();
        }
      }
    });
  }
  function pinionSprite(i) {
    var n = LEAVES[i], r = M * n / 2, path = gearPath(r, n, true);
    return sprite(path, r + M * 1.4, function (x) {
      x.fillStyle = conic(x, 0, 0, STEEL); x.fillRect(-r - 8, -r - 8, 2 * r + 16, 2 * r + 16);
      graining(x, 3, r + 4, .3); ring(x, 0, 0, r * .5, 1.6, "rgba(20,24,30,.6)"); ring(x, 0, 0, r * .5 - 1.5, 1, "rgba(255,255,255,.7)");
    });
  }
  // the light stays where it is while the wheel turns under it
  function sheenSprite(r, inner) {
    var side = (r * 2 + 6) * K, c = canvas(side, side), x = c.getContext("2d"); x.translate(side / 2, side / 2); x.scale(K, K);
    var w = "rgba(255,249,228,", k = "rgba(12,7,0,";
    var f = conic(x, 0, 0, [w + ".55)", w + "0)", k + ".3)", w + "0)", w + ".32)", w + "0)", k + ".34)", w + "0)", w + ".55)"], -Math.PI * .72);
    x.beginPath(); x.arc(0, 0, r - 1.6 * M, 0, TAU); x.arc(0, 0, r - 4.4 * M, 0, TAU, true); x.fillStyle = f; x.fill();
    x.beginPath(); x.arc(0, 0, inner, 0, TAU); x.fillStyle = f; x.fill();
    // the polished chamfer, bright where it faces the light and again, fainter, across from it
    [r - 4.6 * M, r - 1.35 * M].forEach(function (q) {
      for (var i = 0; i < 40; i++) {
        var a = -Math.PI * .73 + (i - 20) * .045, al = Math.pow(1 - Math.abs(i - 20) / 21, 2);
        x.lineWidth = 1.8; x.strokeStyle = "rgba(255,252,236," + (al * .95).toFixed(3) + ")"; x.beginPath(); x.arc(0, 0, q, a, a + .05); x.stroke();
        x.strokeStyle = "rgba(255,240,205," + (al * .45).toFixed(3) + ")"; x.beginPath(); x.arc(0, 0, q, a + Math.PI, a + Math.PI + .05); x.stroke();
      }
    });
    return { c: c, ext: r + 3 };
  }
  function screw(x, cx, cy, r, turn) {
    disc(x, cx + 1.2, cy + 2.2, r + 2.6, "rgba(0,0,0,.6)");
    disc(x, cx, cy, r + 2.2, lin(x, cx - r, cy - r, cx + r, cy + r, [[0, "#101114"], [1, "#9aa0a8"]]));
    disc(x, cx, cy, r, conic(x, cx, cy, ["#8fb0ff", "#152a78", "#2f55bd", "#0a1440", "#24439c", "#a9c4ff", "#132462", "#2a4aa8", "#8fb0ff"], turn));
    ring(x, cx, cy, r - .6, 1, "rgba(190,210,255,.55)");
    x.save(); x.translate(cx, cy); x.rotate(turn * 2.7 + .4);
    x.fillStyle = "#040612"; x.fillRect(-r, -r * .17, r * 2, r * .34); x.fillStyle = "rgba(180,200,255,.6)"; x.fillRect(-r * .92, r * .17, r * 1.84, .9); x.restore();
  }
  function jewel(x, cx, cy, r) {
    disc(x, cx + 1, cy + 2, r * 2.05, "rgba(0,0,0,.55)");
    disc(x, cx, cy, r * 1.95, conic(x, cx, cy, ["#efe0b4", "#7c6636", "#c9b275", "#5c4a24", "#a8915a", "#f7ebc4", "#6e5a30", "#bba468", "#efe0b4"]));
    disc(x, cx, cy, r * 1.42, rad(x, cx, cy, r, r * 1.42, [[0, "#1c1408"], [1, "#7a6433"]]));
    disc(x, cx, cy, r, rad(x, cx - r * .3, cy - r * .35, 0, r * 1.35, [[0, "#ff8a98"], [.28, "#d3143a"], [.7, "#77041d"], [1, "#2c0009"]]));
    disc(x, cx + r * .22, cy + r * .28, r * .34, "rgba(255,70,100,.45)");
    disc(x, cx, cy, r * .24, "#2a0209");
    disc(x, cx - r * .42, cy - r * .46, r * .18, "rgba(255,255,255,.92)");
  }
  /* ---------- the train: every toothed thing, what it takes its turning from, and where it stands ---------- */
  var L, S, built = "", sprites = {}, G = [], held = -1, hover = -1, heldAt = 0, clock = 0, travel = 0, drive = 1, idle = 0, show = null, visible = true, raf = 0, last = 0, balPhase = 0, balAmp = 1, bal = 0, crownIn = 0, armed = armed || false;
  var VIEW = { k: 0 };
  function frac(v) { return v - Math.floor(v); }
  function meshed(n, phi, m, other) { var p = frac((phi + Math.PI - other) * m / TAU); return phi - (.5 - p) * TAU / n; }
  function ease(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function gear(x, y, r, layer, node) { return { x: x, y: y, r: r, n: Math.round(2 * r / M), layer: layer, node: node, to: [], near: [], s: 0, phase: 0, off: 0, run: 1, hop: -1, z: 0, seat: 1, lift: 0, sink: 0 }; }
  function join(a, b) { G[a].to.push(b); G[a].near.push(b); G[b].near.push(a); }
  // pinions of one size laid tangent along a gentle curve, from one wheel to the next
  function train(a, b, bend) {
    var A_ = G[a], B = G[b], mx = bend ? bend[0] : (A_.x + B.x) / 2, my = bend ? bend[1] : (A_.y + B.y) / 2, pts = [];
    for (var i = 0; i <= 600; i++) { var u = i / 600; pts.push([(1 - u) * (1 - u) * A_.x + 2 * u * (1 - u) * mx + u * u * B.x, (1 - u) * (1 - u) * A_.y + 2 * u * (1 - u) * my + u * u * B.y]); }
    var len = 0; for (i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var k = Math.max(1, Math.round((len - A_.r - B.r) / 52));
    function walk(r) {
      var at = [A_.x, A_.y], need = A_.r + r, out = [], j = 0;
      for (var c = 0; c < k; c++) { while (j < pts.length - 1 && Math.hypot(pts[j][0] - at[0], pts[j][1] - at[1]) < need) j++; at = pts[j]; out.push(at); need = 2 * r; }
      return { out: out, miss: Math.hypot(at[0] - B.x, at[1] - B.y) - (r + B.r), end: j >= pts.length - 1 };
    }
    var lo = 8, hi = 70;
    for (i = 0; i < 40; i++) { var mid = (lo + hi) / 2, w = walk(mid); if (w.end || w.miss < 0) hi = mid; else lo = mid; }
    var found = walk(lo).out, prev = a;
    found.forEach(function (p, c) { var id = G.push(gear(p[0], p[1], lo, mix(A_.layer, B.layer, (c + 1) / (k + 1)), -1)) - 1; G[id].feeds = b; join(prev, id); prev = id; });
    join(prev, b);
  }
  function lay(which) {
    L = LAY[which]; G = [];
    for (var i = 0; i < N; i++) { var a = L.at[i]; G[i] = gear(a[0], a[1], a[2], a[3], i); TEETH[i] = G[i].n; R[i] = a[2]; }
    L.trains.forEach(function (tr) { train(tr[0], tr[1], tr[2]); });
    if (L.trunk) {
      var T = L.trunk, prev = T.from, ids = [];
      for (var k = 0; k < T.n; k++) { var id = G.push(gear(T.x, T.y0 - T.step * k, T.step / 2, 1 + (k + 1) / (T.n + 1), -1)) - 1; G[id].feeds = 8; join(prev, id); prev = id; ids.push(id); }
      Object.keys(T.take).forEach(function (c) { join(ids[T.take[c]], +c); });
    }
    L.direct.forEach(function (p) { join(p[0], p[1]); });
    // directions and tooth phases, outward from each group's first wheel, so every mesh closes truly
    [0, 1, 3, 9, 11, 13].forEach(function (first) {
      var q = [first]; if (G[first].s) return; G[first].s = first % 2 ? -1 : 1;
      while (q.length) {
        var u = G[q.shift()];
        u.near.forEach(function (v) { var w = G[v]; if (w.s) return; w.s = -u.s; w.phase = meshed(w.n, Math.atan2(u.y - w.y, u.x - w.x), u.n, u.phase); q.push(G.indexOf(w)); });
      }
    });
  }
  var PACE = 3.3;   // teeth that pass a point in a second
  function angle(o) { return o.phase + o.s * travel * TAU / o.n + o.off; }
  // what stops when a wheel is held, and how many meshes away it is
  function hops() {
    G.forEach(function (o) { o.hop = -1; });
    if (held < 0) return;
    var q = [held]; G[held].hop = 0;
    while (q.length) { var i = q.shift(); G[i].to.forEach(function (j) { if (G[j].hop < 0) { G[j].hop = G[i].hop + 1; q.push(j); } }); }
  }
  var HOP = .16;
  function reached(o) { return o.hop >= 0 && (calm || clock - heldAt >= o.hop * HOP); }
  function wanted(o) { if (show) return o.go ? 1 : 0; return reached(o) ? 0 : 1; }
  function step(dt, mul) {
    clock += dt;
    var was = travel; travel += dt * PACE * mul;
    var moving = false;
    G.forEach(function (o) {
      var want = wanted(o);
      o.run += (want - o.run) * Math.min(1, dt * (want ? 3 : 9));
      if (Math.abs(want - o.run) < .004) o.run = want; else moving = true;
      // a wheel that is not running keeps its own angle; running again, it settles into the nearest tooth
      o.off -= o.s * (travel - was) * (1 - o.run) * TAU / o.n;
      if (o.run > .5) { var tooth = TAU / o.n; o.off -= Math.round(o.off / tooth) * tooth; o.off *= Math.max(0, 1 - dt * 5); }
      var sk = show ? 0 : reached(o) ? 1 : 0, lf = !show && (o.node === held ? 1 : o.node >= 0 && o.node === hover ? .35 : 0);
      o.sink += (sk - o.sink) * Math.min(1, dt * 6); o.lift += (lf - o.lift) * Math.min(1, dt * 11);
      if (Math.abs(sk - o.sink) > .004 || Math.abs(lf - o.lift) > .004) moving = true;
    });
    return moving;
  }

  /* ---------- names, plate and pinions ---------- */
  function fontOf(px) { return '700 ' + px + 'px "Palatino Linotype",Palatino,"Book Antiqua",Georgia,serif'; }
  function rounded(p, x, y, w, h, r) { p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); }
  // metal cut to a flowing outline: draw() lays the plan in white, parts that touch run together in fillets, and a
  // polished 45 degree chamfer is worked all round from the outline's own height
  function forge(x0, y0, w, h, draw, face) {
    var W = Math.ceil(w * K), H = Math.ceil(h * K);
    function layer(fn) { var c = canvas(W, H), x = c.getContext("2d", { willReadFrequently: true }); fn(x); return [c, x]; }
    function units_(x) { x.setTransform(K, 0, 0, K, -x0 * K, -y0 * K); }
    var plan = layer(function (x) { units_(x); x.fillStyle = x.strokeStyle = "#fff"; x.lineCap = x.lineJoin = "round"; draw(x); });
    var soft = layer(function (x) { x.filter = "blur(" + 3 * K + "px)"; x.drawImage(plan[0], 0, 0); });
    var S0 = soft[1].getImageData(0, 0, W, H).data, shape = soft[1].createImageData(W, H), sharp = Math.max(2, 7 * K), a = new Uint8ClampedArray(W * H), k;
    for (k = 0; k < W * H; k++) { a[k] = ((S0[k * 4 + 3] / 255 - .47) * sharp + .5) * 255; shape.data[k * 4] = shape.data[k * 4 + 1] = shape.data[k * 4 + 2] = 255; shape.data[k * 4 + 3] = a[k]; }
    var sh = layer(function (x) { x.putImageData(shape, 0, 0); });
    var hi = layer(function (x) { x.filter = "blur(" + 2.2 * K + "px)"; x.drawImage(sh[0], 0, 0); });
    var Hd = hi[1].getImageData(0, 0, W, H).data;
    var body = layer(function (x) { units_(x); face(x); });
    var im = body[1].getImageData(0, 0, W, H), p = im.data, ringd = body[1].createImageData(W, H), rp = ringd.data;
    for (var y = 0; y < H; y++) for (var xx = 0; xx < W; xx++) {
      k = y * W + xx;
      var al = a[k]; p[k * 4 + 3] = al; if (!al) continue;
      var v = Hd[k * 4 + 3] / 255, bev = (.99 - v) / .1;
      if (bev <= 0) continue;
      if (bev > 1) bev = 1;
      var gx = Hd[(xx > 0 ? k - 1 : k) * 4 + 3] - Hd[(xx < W - 1 ? k + 1 : k) * 4 + 3], gy = Hd[(y > 0 ? k - W : k) * 4 + 3] - Hd[(y < H - 1 ? k + W : k) * 4 + 3], l = Math.hypot(gx, gy) || 1;
      var ux = gx / l * .707, uy = gy / l * .707, lam = Math.max(0, ux * -.52 + uy * -.66 + .39), spec = Math.pow(Math.max(0, ux * -.3 + uy * -.38 + .62), 14), back = Math.max(0, ux * .6 + uy * .7);
      var c = 30 + 200 * lam * lam + 130 * spec + 90 * back;
      if (v < .6) c *= .5 + v * .8;
      p[k * 4] = p[k * 4] * (1 - bev) + c * bev; p[k * 4 + 1] = p[k * 4 + 1] * (1 - bev) + (c + 3) * bev; p[k * 4 + 2] = p[k * 4 + 2] * (1 - bev) + (c + 9) * bev;
      if (v < .76) { rp[k * 4] = 255; rp[k * 4 + 1] = 214; rp[k * 4 + 2] = 128; rp[k * 4 + 3] = al; }
    }
    body[1].putImageData(im, 0, 0);
    function tint(colour, blur) { return layer(function (x) { if (blur) x.filter = "blur(" + blur * K + "px)"; x.drawImage(sh[0], 0, 0); x.filter = "none"; x.globalCompositeOperation = "source-in"; x.fillStyle = colour; x.fillRect(0, 0, W, H); })[0]; }
    var ringC = layer(function (x) { x.putImageData(ringd, 0, 0); })[0];
    units_(body[1]);
    return { body: body[0], x: body[1], shadow: tint("rgba(0,0,0,.66)", 4), dim: tint("#050506"), ring: ringC, x0: x0, y0: y0, w: W / K, h: H / K };
  }
  // dark rhodium, Geneva stripes running across the whole movement, a brushed grain
  function geneva(x, x0, y0, w, h, ox, oy) {
    x.fillStyle = lin(x, x0, y0, x0 + w, y0 + h, [[0, "#5b5f68"], [.35, "#363940"], [.55, "#474b53"], [1, "#1b1c20"]]); x.fillRect(x0, y0, w, h);
    var s0 = Math.floor(((ox + x0) * .87 + (oy + y0) * .5) / 26) * 26;
    x.save(); x.translate(-ox, -oy); x.rotate(Math.PI / 6);
    for (var s = s0 - 52; s < s0 + w + h + 78; s += 26) { x.fillStyle = lin(x, s, 0, s + 26, 0, [[0, "rgba(255,255,255,.16)"], [.3, "rgba(255,255,255,.02)"], [.8, "rgba(0,0,0,.2)"], [1, "rgba(0,0,0,.3)"]]); x.fillRect(s, -2400, 26.5, 4800); }
    x.restore();
    x.globalAlpha = .7; x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(x0, y0, w, h); x.globalAlpha = 1;
  }
  // a slim curved cock: jewelled over the arbor, the name on its bowed arm below, one blued screw in its foot
  function cockSprite(i) {
    var px = L.px, lh = px + 1;
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = fontOf(px); var tw = Math.max.apply(null, WORDS[i].map(function (s) { return g.measureText(s).width; })); g.restore();
    var th = WORDS[i].length * lh + 9, cy = 9 + th / 2, half = Math.max(8, (tw + 14 - th * .5) / 2), end = half + th / 2, fx = end + 9, fy = cy + 5;
    var x0 = -end - 16, y0 = -28, w = fx + 26 - x0, h = cy + th / 2 + 56;
    var f = forge(x0, y0, w, h, function (x) {
      x.lineWidth = th; x.beginPath(); x.moveTo(-half, cy + 3); x.quadraticCurveTo(0, cy - 4, half, cy + 3); x.stroke();
      x.beginPath(); x.arc(0, 0, 11, 0, TAU); x.fill();
      x.beginPath(); x.moveTo(-9, 2); x.quadraticCurveTo(-9, cy - th / 2 - 2, -24, cy - th / 2 + 2); x.lineTo(24, cy - th / 2 + 2); x.quadraticCurveTo(9, cy - th / 2 - 2, 9, 2); x.closePath(); x.fill();
      x.lineWidth = 11; x.beginPath(); x.moveTo(end - 8, cy + 2); x.lineTo(fx, fy); x.stroke(); x.beginPath(); x.arc(fx, fy, 10, 0, TAU); x.fill();
    }, function (x) { geneva(x, x0, y0, w, h, G[i].x, G[i].y); });
    var x = f.x; seed = 101 + i * 17;
    jewel(x, 0, 0, 5); screw(x, fx, fy, 4.6, rnd() * 3);
    x.font = fontOf(px); x.textAlign = "center"; x.textBaseline = "middle";
    WORDS[i].forEach(function (word, n) {
      var y = cy + (n - (WORDS[i].length - 1) / 2) * lh;
      x.lineJoin = "round"; x.lineWidth = 3; x.strokeStyle = "rgba(8,8,10,.92)"; x.strokeText(word, 0, y);
      x.fillStyle = i >= 12 ? "#f6e2ac" : "#fbf6e8"; x.fillText(word, 0, y);
    });
    return f;
  }
  // a long slender bridge, screwed down at both feet, curving across the open plate
  function bridge(x, pts) {
    var x0 = Math.min(pts[0], pts[2], pts[4], pts[6]) - 30, y0 = Math.min(pts[1], pts[3], pts[5], pts[7]) - 30, w = Math.max(pts[0], pts[2], pts[4], pts[6]) + 30 - x0, h = Math.max(pts[1], pts[3], pts[5], pts[7]) + 30 - y0;
    var f = forge(x0, y0, w, h, function (z) {
      z.lineWidth = 19; z.beginPath(); z.moveTo(pts[0], pts[1]); z.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); z.stroke();
      [0, 6].forEach(function (k) { z.beginPath(); z.arc(pts[k], pts[k + 1], 17, 0, TAU); z.fill(); });
      z.beginPath(); z.arc((pts[0] + 3 * pts[2] + 3 * pts[4] + pts[6]) / 8, (pts[1] + 3 * pts[3] + 3 * pts[5] + pts[7]) / 8, 14, 0, TAU); z.fill();
    }, function (z) { geneva(z, x0, y0, w, h, 0, 0); });
    screw(f.x, pts[0], pts[1], 7, .6); screw(f.x, pts[6], pts[7], 7, 2.2);
    jewel(f.x, (pts[0] + 3 * pts[2] + 3 * pts[4] + pts[6]) / 8, (pts[1] + 3 * pts[3] + 3 * pts[5] + pts[7]) / 8, 5.5);
    x.drawImage(f.shadow, x0 + 5, y0 + 8, f.w, f.h); x.drawImage(f.body, x0, y0, f.w, f.h);
  }
  function pinion(o) {
    var mod = 2 * o.r / o.n, r = o.r, path = gearPath(r, o.n, false);
    for (var k = 0; k < 4 && r > 20; k++) { var a = k * TAU / 4; path.moveTo(Math.cos(a) * r * .56 + r * .17, Math.sin(a) * r * .56); path.arc(Math.cos(a) * r * .56, Math.sin(a) * r * .56, r * .17, 0, TAU); }
    return sprite(path, r + mod * 2, function (x) {
      x.fillStyle = conic(x, 0, 0, STEEL); x.fillRect(-r - 8, -r - 8, 2 * r + 16, 2 * r + 16); graining(x, 3, r + 4, .3);
      ring(x, 0, 0, r - 5.5, 1.2, "rgba(20,24,30,.55)"); ring(x, 0, 0, r - 6.8, .9, "rgba(255,255,255,.6)");
      screw(x, 0, 0, Math.min(7, r * .28), r);
    });
  }
  function plateShape(inset) { var p = new Path2D(); rounded(p, 4 + inset, 4 + inset, L.w - 8 - 2 * inset, L.h - 8 - 2 * inset, Math.max(20, 96 - inset)); return p; }
  function plateSprite() {
    var c = canvas(L.w * K, L.h * K), x = c.getContext("2d"), path = plateShape(0), H = L.h, i;
    var light_ = lin(x, 0, 0, L.w, H * .8, [[0, "#fbfcfd"], [.24, "#8b9098"], [.5, "#2c2e33"], [.76, "#a2a8b0"], [1, "#2e3035"]]);
    x.scale(K, K); seed = 211;
    x.save(); x.clip(path);
    x.fillStyle = "#222327"; x.fillRect(0, 0, L.w, H);
    // fine perlage, each spot lapping the last, row upon row
    var spot = canvas(20 * K, 20 * K), sx = spot.getContext("2d"); sx.scale(K, K);
    sx.beginPath(); sx.arc(10, 10, 8.4, 0, TAU); sx.fillStyle = conic(sx, 10, 10, ["#2a2b30", "#232428", "#26272b", "#212226", "#242529", "#28292e", "#232428", "#242529", "#2a2b30"]); sx.fill();
    ring(sx, 10, 10, 5.5, .5, "rgba(255,255,255,.025)"); ring(sx, 10, 10, 3, .5, "rgba(255,255,255,.025)"); ring(sx, 10, 10, 8.4, .5, "rgba(0,0,0,.16)");
    for (var row = 0, y = 0; y < H + 10; y += 7.4, row++) for (var px = (row % 2) * 4.5; px < L.w + 10; px += 9) x.drawImage(spot, px - 10, y - 10, 20, 20);
    x.fillStyle = lin(x, 0, 0, L.w, H * .75, [[0, "rgba(255,244,222,.15)"], [.32, "rgba(255,244,222,.05)"], [.55, "rgba(0,0,0,.14)"], [1, "rgba(0,0,0,.55)"]]); x.fillRect(0, 0, L.w, H);
    if (L.w > 700) { bridge(x, [52, 590, 300, 668, 700, 540, 1036, 650]); bridge(x, [1032, 292, 900, 322, 800, 292, 704, 306]); bridge(x, [50, 300, 150, 334, 250, 290, 352, 310]); }
    // a countersink round every arbor
    var spots_ = G.map(function (o) { return [o.x, o.y, o.node >= 0 ? 34 : Math.min(o.r - 3, 17)]; });
    spots_.push([L.bal[0], L.bal[1], L.bal[2] + 8]);
    spots_.forEach(function (p) {
      disc(x, p[0], p[1], p[2], "rgba(4,4,6,.35)");
      ring(x, p[0], p[1], p[2], 3.4, lin(x, p[0] - p[2], p[1] - p[2], p[0] + p[2], p[1] + p[2], [[0, "#08090b"], [.5, "#484c54"], [1, "#e2e7ee"]]));
    });
    // the rim throws its shadow into the deep of the plate
    x.save(); x.shadowColor = "rgba(0,0,0,.95)"; x.shadowBlur = 16 * K; x.shadowOffsetX = 7 * K; x.shadowOffsetY = 10 * K;
    var hole = new Path2D(); hole.rect(-200, -200, L.w + 400, H + 400); hole.addPath(plateShape(22)); x.fillStyle = "#000"; x.fill(hole, "evenodd"); x.restore();
    var band = new Path2D(); band.addPath(path); band.addPath(plateShape(22));
    x.save(); x.clip(band, "evenodd"); x.fillStyle = lin(x, 0, 0, L.w, H, [[0, "#666a72"], [.3, "#2c2e33"], [.62, "#4c5058"], [1, "#17181b"]]); x.fillRect(0, 0, L.w, H);
    x.globalAlpha = .8; x.fillStyle = x.createPattern(grain, "repeat"); x.fillRect(0, 0, L.w, H); x.restore();
    x.lineWidth = 6; x.strokeStyle = light_; x.stroke(plateShape(3));
    x.lineWidth = 6; x.strokeStyle = lin(x, 0, 0, L.w, H * .6, [[0, "#15161a"], [.3, "#53575f"], [.62, "#9096a0"], [1, "#f0f3f7"]]); x.stroke(plateShape(20));
    x.lineWidth = 1.1; x.strokeStyle = "rgba(0,0,0,.9)"; x.stroke(plateShape(10.5)); x.stroke(plateShape(29));
    x.lineWidth = .9; x.strokeStyle = "rgba(235,240,248,.36)"; x.stroke(plateShape(11.8)); x.stroke(plateShape(30.3));
    x.restore();
    (L.w > 700 ? [[52, 52], [1028, 52], [52, 828], [1028, 828], [425, 865], [655, 865]] : [[52, 52], [488, 52], [20, 420], [520, 420], [52, 1240], [488, 1150]]).forEach(function (p) { screw(x, p[0], p[1], 7.5, rnd() * 3); });
    var sh = canvas((L.w + 80) * K / 2, (H + 80) * K / 2), y_ = sh.getContext("2d");
    y_.scale(K / 2, K / 2); y_.translate(40, 40); y_.filter = "blur(" + 7 * K + "px)"; y_.fillStyle = "rgba(0,0,0,.72)"; y_.fill(path);
    var gl = canvas(256, 256), gx_ = gl.getContext("2d"); gx_.fillStyle = rad(gx_, 128, 128, 0, 128, [[0, "rgba(255,240,210,.5)"], [1, "rgba(255,240,210,0)"]]); gx_.fillRect(0, 0, 256, 256);
    return { c: c, shadow: sh, path: path, glow: gl };
  }
  var ratchet, balanceSpr;
  function extras() {
    var path = new Path2D(), n = 26;
    for (var i = 0; i < n; i++) { var a = i * TAU / n; path.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); path.lineTo(Math.cos(a + TAU / n * .82) * 42, Math.sin(a + TAU / n * .82) * 42); }
    path.closePath();
    ratchet = sprite(path, 44, function (x) { x.fillStyle = conic(x, 0, 0, STEEL); x.fillRect(-50, -50, 100, 100); for (var s = 0; s < 46; s++) { var q = s / 46 * TAU; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(q + .6) * 20, Math.sin(q + .6) * 20, Math.cos(q) * 33, Math.sin(q) * 33); x.lineWidth = .8; x.strokeStyle = s % 2 ? "rgba(255,255,255,.55)" : "rgba(20,26,36,.35)"; x.stroke(); } });
    // the balance: a split rim with its screws and two arms
    var br = L.bal[2], bp = new Path2D(); bp.arc(0, 0, br, 0, TAU); bp.moveTo(br - 9, 0); bp.arc(0, 0, br - 9, 0, TAU);
    var arm = new Path2D(); arm.rect(-br + 6, -5, 2 * br - 12, 10);
    var side = (br * 2 + 36) * K, c = canvas(side, side), x = c.getContext("2d"); x.translate(side / 2, side / 2); x.scale(K, K);
    var sh = canvas(side, side), y = sh.getContext("2d"); y.translate(side / 2, side / 2); y.scale(K, K); y.filter = "blur(" + 4 * K + "px)"; y.fillStyle = "rgba(0,0,0,.6)"; y.fill(bp, "evenodd"); y.fill(arm);
    x.fillStyle = conic(x, 0, 0, GILT); x.fill(bp, "evenodd"); x.fill(arm);
    ring(x, 0, 0, br - 1, 1.6, "rgba(255,246,214,.85)"); ring(x, 0, 0, br - 8, 1.6, "rgba(40,26,6,.7)");
    for (var k = 0; k < 10; k++) { var t_ = k * TAU / 10 + .3; disc(x, Math.cos(t_) * br, Math.sin(t_) * br, 4.5, conic(x, Math.cos(t_) * br, Math.sin(t_) * br, k % 5 ? GILT : STEEL, t_)); disc(x, Math.cos(t_) * br, Math.sin(t_) * br, 1.4, "#1a1408"); }
    balanceSpr = { body: c, shadow: sh, ext: br + 18 };
  }

  /* ---------- size ---------- */
  function build(force) {
    var w = stage.clientWidth; if (!w) return;
    var which = w < 640 ? "tall" : "wide", dpr = Math.min(2, window.devicePixelRatio || 1), key = which + ":" + Math.round(w / 12) + ":" + dpr;
    var fresh = !L || L !== LAY[which];
    if (fresh) lay(which);
    var scale = w / L.w;
    L.px = Math.max(16, Math.min(L.font + 1, Math.ceil(15.3 / scale)));
    cvs.style.height = L.h * scale + "px"; cvs.width = Math.round(w * dpr); cvs.height = Math.round(L.h * scale * dpr);
    S = scale * dpr;
    if (key !== built || force) {
      built = key; K = S;
      sprites = { plate: plateSprite(), wheel: [], sheen: [], cock: [], pin: {} };
      for (var i = 0; i < N; i++) {
        seed = 301 + i * 29;
        sprites.wheel[i] = wheelSprite(i);
        sprites.sheen[i] = sheenSprite(R[i], i >= 12 ? 0 : Math.max(14, R[i] * .2));
        sprites.cock[i] = cockSprite(i);
      }
      G.forEach(function (o) { if (o.node < 0) { var k = o.n + ":" + o.r.toFixed(1); o.key = k; if (!sprites.pin[k]) { seed = 41 + o.n; sprites.pin[k] = pinion(o); } } });
      extras();
      // make the card paint every picture now, so the first press does not wait for any of them
      var warm = canvas(16, 16).getContext("2d"), all = [sprites.plate.c, sprites.plate.shadow, sprites.plate.glow, balanceSpr.body, balanceSpr.shadow, ratchet.body, ratchet.shadow, ratchet.lo, ratchet.hi];
      sprites.wheel.concat(Object.keys(sprites.pin).map(function (k) { return sprites.pin[k]; })).forEach(function (p) { all.push(p.shadow, p.lo, p.hi, p.body); });
      sprites.cock.forEach(function (c) { all.push(c.shadow, c.dim, c.body); });
      all.forEach(function (c) { warm.drawImage(c, 0, 0, 16, 16); }); warm.getImageData(0, 0, 1, 1);
      hops();
    }
    for (var j = 0; j < N; j++) {
      var o = G[j], hb = hits[j].style, side = o.r * 1.5;
      hb.left = (o.x - side / 2) / L.w * 100 + "%"; hb.top = (o.y - side / 2) / L.h * 100 + "%"; hb.width = side / L.w * 100 + "%"; hb.setProperty("height", side / L.h * 100 + "%", "important");
    }
    var cs = crownBtn.style, cw = L.w > 700 ? 560 : 500;
    cs.left = (L.w - cw) / 2 / L.w * 100 + "%"; cs.top = "0"; cs.width = cw / L.w * 100 + "%"; cs.setProperty("height", 96 / L.h * 100 + "%", "important");
    if (!show) rehearse();
    draw();
  }

  /* ---------- drawing ---------- */
  // the card learns the two other pictures (parts apart, a wheel stopped) before anyone asks for them
  var rehearsed = "";
  function rehearse() {
    if (rehearsed === built || !window.createImageBitmap) return;
    rehearsed = built;
    var was = held; VIEW.k = .6; G.forEach(function (o) { o.z = .6; }); draw();
    createImageBitmap(cvs).then(function (b) { b.close(); });
    VIEW.k = 0; G.forEach(function (o) { o.z = 0; });
    held = 12; hops(); heldAt = clock - 9; G.forEach(function (o) { o.sink = o.hop >= 0 ? 1 : 0; }); draw();
    createImageBitmap(cvs).then(function (b) { b.close(); });
    held = was; hops(); G.forEach(function (o) { o.sink = 0; });
  }
  // apart: the movement leans back and every part rises along its arbor, the farther from the axioms the higher
  function proj(px, py, h, k) {
    var f = 1 + k * ((py - L.cy) / L.h * .1 + h * .0004), sq = 1 - (1 - L.squash) * k;
    return [L.w / 2 + (px - L.w / 2) * f * (1 - .04 * k), L.cy + L.drop * k + (py - L.cy) * sq * f - h * k, f * (1 - .03 * k), sq];
  }
  function height(layer) { return 16 + layer * (L.w > 700 ? 96 : 112); }
  function where(o, up) { var q = proj(o.x, o.y, height(o.layer) + (up || 0), o.z); if (show && o.z > 0) q[1] += Math.sin(show.x * 2 + o.x * .02) * 2.5 * o.z; return q; }
  function turned(img, X, Y, sc, sq, a, ext) { g.setTransform(S, 0, 0, S, X * S, Y * S); g.scale(sc, sc * sq); g.rotate(a); g.drawImage(img, -ext, -ext, ext * 2, ext * 2); }
  function gearAt(sp, X, Y, sc, sq, a, lift, dim, air) {
    if (!air) turned(sp.shadow, X + 7 + lift * 10, Y + 10 + lift * 15, sc * (1 + lift * .012), sq, a, sp.ext);
    if (!air) turned(sp.lo, X + 1.5, Y + 5, sc, sq, a, sp.ext);
    turned(sp.lo, X + 1, Y + 2.4, sc, sq, a, sp.ext);
    turned(sp.hi, X - 1, Y - 1.3, sc, sq, a, sp.ext);
    turned(sp.body, X, Y, sc, sq, a, sp.ext);
    if (dim > .02) { g.globalAlpha = dim * .66; turned(sp.lo, X, Y, sc, sq, a, sp.ext); g.globalAlpha = 1; }
  }
  function lamp() { return show ? -Math.PI * .73 + ease(2, show.lockEnd, show.x) * TAU : -Math.PI * .73; }
  // the chamfer of an arm flashes as it comes round to face the lamp
  function glints(i, a, X, Y, sc, sq, lit) {
    if (i >= 12) return;
    var arms = i ? 5 : 6, inn = Math.max(17, R[i] * .27) + 4, out = R[i] - 4.6 * M - 4;
    g.setTransform(S, 0, 0, S, X * S, Y * S); g.scale(sc, sc * sq); g.lineCap = "round";
    for (var n = 0; n < arms; n++) {
      var b = a + n * TAU / arms + .3;
      for (var side = -1; side <= 1; side += 2) {
        var v = Math.cos(b + side * Math.PI / 2 - lit); if (v < .8) continue;
        var al = Math.pow((v - .8) / .2, 2), nx = Math.cos(b + side * Math.PI / 2) * 4.6, ny = Math.sin(b + side * Math.PI / 2) * 4.6;
        g.beginPath(); g.moveTo(Math.cos(b) * inn + nx, Math.sin(b) * inn + ny); g.lineTo(Math.cos(b) * out + nx, Math.sin(b) * out + ny);
        g.lineWidth = 3.4; g.strokeStyle = "rgba(255,240,200," + (al * .3).toFixed(3) + ")"; g.stroke(); g.lineWidth = 1.3; g.strokeStyle = "rgba(255,253,240," + al.toFixed(3) + ")"; g.stroke();
      }
    }
  }
  function drawGear(o) {
    var l = o.lift, sk = o.sink, q = where(o), X = q[0], Y = q[1] - l * 9 + sk * 3, sc = q[2] * (1 + .03 * l - .02 * sk), sq = q[3], air = o.z > .03, a = angle(o), i = o.node;
    if (i < 0) { gearAt(sprites.pin[o.key], X, Y, sc, sq, a, air ? 0 : .1, sk, air); return; }
    gearAt(sprites.wheel[i], X, Y, sc, sq, a, air ? 0 : .3 + l, sk, air);
    var sh = sprites.sheen[i];
    g.globalAlpha = 1 - sk * .8; turned(sh.c, X, Y, sc, sq, lamp() + Math.PI * .73, sh.ext); g.globalAlpha = 1;
    if (sk < .5 && !air) glints(i, a, X, Y, sc, sq, lamp());
    if (i >= 12) gearAt(ratchet, X, Y - 2, sc * 1.16, sq, a * .2, .1, sk, air);
  }
  function drawCock(i) {
    var o = G[i], l = o.lift, sk = o.sink, q = where(o, 34), X = q[0], Y = q[1] - l * 13 + sk * 3, sc = 1 + .05 * l, b = sprites.cock[i];
    function put(img, dx, dy, al) { g.globalAlpha = al; g.setTransform(S, 0, 0, S, (X + dx) * S, (Y + dy) * S); g.scale(sc, sc); g.drawImage(img, b.x0, b.y0, b.w, b.h); g.globalAlpha = 1; }
    put(b.shadow, 6 + l * 10 + o.z * 12, 9 + l * 14 + o.z * 18, 1);
    put(b.body, 0, 0, 1);
    if (sk > .02) put(b.dim, 0, 0, sk * .42);
    if (!show && (i === held || sk > .3)) put(b.ring, 0, 0, i === held ? 1 : sk * .85);
    else if (i === hover) put(b.ring, 0, 0, .65);
  }
  function steel(x0, y0, x1, y1, w, alpha) {
    g.setTransform(S, 0, 0, S, 0, 0); g.lineCap = "round"; g.globalAlpha = alpha;
    [[1.5, "#15171b", 0], [1, "#59606b", 0], [.55, "#aeb7c3", -.16], [.17, "#f6f9fd", -.24]].forEach(function (s) { g.lineWidth = w * s[0]; g.strokeStyle = s[1]; g.beginPath(); g.moveTo(x0 + w * s[2], y0 + w * s[2]); g.lineTo(x1 + w * s[2], y1 + w * s[2]); g.stroke(); });
    g.globalAlpha = 1;
  }
  // the two the pages call one argument: a thin tie, no teeth, each still on its own spring
  function tie() {
    var a = where(G[0], 10), b = where(G[1], 10);
    steel(a[0], a[1] - 9, b[0], b[1] - 9, 3.4, 1); steel(a[0], a[1] + 9, b[0], b[1] + 9, 3.4, 1);
  }
  // the light that runs from the held wheel along each mesh
  function lit() {
    if (held < 0 || show) return;
    var t_ = calm ? 99 : (clock - heldAt) / HOP;
    g.setTransform(S, 0, 0, S, 0, 0); g.lineCap = "round";
    G.forEach(function (o) {
      if (o.hop < 0) return;
      o.to.forEach(function (j) {
        var v = G[j], u = Math.max(0, Math.min(1, t_ - o.hop)); if (!u) return;
        var x = mix(o.x, v.x, u), y = mix(o.y, v.y, u);
        g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(x, y);
        g.lineWidth = 15; g.strokeStyle = "rgba(255,170,60,.3)"; g.stroke(); g.lineWidth = 6; g.strokeStyle = "#f0a53a"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#fff0c4"; g.stroke();
        if (u < 1) disc(g, x, y, 9, "#fff6da");
      });
    });
  }
  // rings round what has stopped, and the steel finger that holds the one pressed
  function marks() {
    if (held < 0 || show) return;
    G.forEach(function (o) {
      if (o.node < 0 || o.sink < .05) return;
      g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = o.sink;
      ring(g, o.x, o.y - o.lift * 9 + 3, o.r + 6, o.node === held ? 4 : 2.6, o.node === held ? "#ffe3a0" : "#e09a3c");
      g.globalAlpha = 1;
    });
  }
  function drawBalance() {
    var X = L.bal[0], Y = L.bal[1], br = L.bal[2], k = VIEW.k, q = proj(X, Y, 10, k); X = q[0]; Y = q[1];
    var sc = q[2], sq = q[3], swing = Math.sin(balPhase) * 3.4 * balAmp;
    turned(balanceSpr.shadow, X + 8, Y + 11, sc, sq, swing, balanceSpr.ext); turned(balanceSpr.body, X, Y, sc, sq, swing, balanceSpr.ext);
    g.setTransform(S, 0, 0, S, X * S, (Y - 8 * k) * S); g.scale(sc, sc * sq);
    g.beginPath();
    for (var j = 0; j <= 220; j++) { var u = j / 220, a = u * 8 * TAU + swing * (1 - u), r = 7 + u * (br - 24 + 3 * Math.sin(balPhase) * balAmp * Math.sin(u * Math.PI)); if (j) g.lineTo(Math.cos(a) * r, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.lineWidth = 1.5; g.strokeStyle = "#8b9cb8"; g.stroke();
    g.setTransform(S, 0, 0, S, X * S, Y * S);
    steel(X, Y, X, Y, 1, 0); g.setTransform(S, 0, 0, S, X * S, Y * S); jewel(g, 0, 0, 7);
  }
  function drawCrown() {
    var cx = L.w / 2, y = 8 + crownIn * 9, w = 74, h = 34;
    g.setTransform(S, 0, 0, S, 0, 0);
    g.fillStyle = lin(g, cx - 10, 0, cx + 10, 0, [[0, "#43464c"], [.3, "#e9ecef"], [.6, "#777d85"], [1, "#22242a"]]); g.fillRect(cx - 10, y + h - 2, 20, 62 - y - h);
    var knob = new Path2D(); rounded(knob, cx - w / 2, y, w, h, 8);
    g.save(); g.clip(knob); g.fillStyle = "#54503f"; g.fillRect(cx - w / 2, y, w, h);
    for (var i = 0; i < 22; i++) {
      var a = i / 22 * TAU, c = Math.cos(a); if (c <= 0) continue;
      var rx = cx + Math.sin(a) * w / 2, rw = c * w / 2 * TAU / 22, lg = .55 - Math.sin(a) * .42;
      g.fillStyle = "rgb(" + (235 * lg | 0) + "," + (222 * lg | 0) + "," + (184 * lg | 0) + ")"; g.fillRect(rx - rw / 2, y, rw * .72, h);
    }
    g.fillStyle = lin(g, cx - w / 2, 0, cx + w / 2, 0, [[0, "#8d8672"], [.22, "#f6f0de"], [.5, "#9b9480"], [1, "#2a271f"]]); g.fillRect(cx - w / 2, y, w, 6); g.fillRect(cx - w / 2, y + h - 5, w, 5);
    g.restore();
    // its label says what it does; while it is pressed home it says nothing
    if (show) return;
    var words = "Press to rebuild it from the axioms", tag = new Path2D();
    g.font = "italic 600 " + L.font + 'px "Palatino Linotype",Palatino,Georgia,serif'; g.textAlign = "center"; g.textBaseline = "middle";
    var tw = g.measureText(words).width + 30; rounded(tag, cx - tw / 2, 60, tw, 34, 17);
    g.fillStyle = lin(g, 0, 60, 0, 94, [[0, "#f3e7c4"], [.55, "#c4ae7c"], [1, "#dccb9b"]]); g.fill(tag); g.lineWidth = 1.2; g.strokeStyle = "#2a2314"; g.stroke(tag);
    g.fillStyle = "#17130b"; g.fillText(words, cx, 78);
    if (document.activeElement === crownBtn && crownBtn.matches(":focus-visible")) { g.lineWidth = 2.4; g.strokeStyle = "#f3dca2"; g.strokeRect(cx - tw / 2 - 5, 4, tw + 10, 94); }
  }
  function draw() {
    if (!L || !sprites.plate) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cvs.width, cvs.height);
    var k = VIEW.k, pl = sprites.plate, o = proj(L.w / 2, L.cy, 0, k), sq = o[3], wide = 1 - .04 * k;
    function onPlate() { g.setTransform(S, 0, 0, S, o[0] * S, o[1] * S); g.scale(wide, sq); }
    onPlate();
    if (k > .01) g.drawImage(pl.shadow, -L.w / 2 - 40, -L.cy - 28, L.w + 80, L.h + 80);
    if (k > .02) g.drawImage(pl.c, -L.w / 2, -L.cy + 16 * k / sq, L.w, L.h);
    g.drawImage(pl.c, -L.w / 2, -L.cy, L.w, L.h);
    drawBalance();
    if (k > .01) {
      onPlate(); g.translate(-L.w / 2, -L.cy); g.fillStyle = "rgba(5,5,7," + (.48 * k).toFixed(3) + ")"; g.fill(pl.path);
      // soft shadows far below what hangs above, and one lamp going round
      G.forEach(function (w) {
        if (w.node < 0 || w.z < .02) return;
        var q = proj(w.x + 26 * w.z, w.y + 40 * w.z, 0, k), sp = sprites.wheel[w.node];
        g.globalAlpha = .6 * w.z; turned(sp.shadow, q[0], q[1], q[2] * (1 + .08 * w.z), q[3], angle(w), sp.ext); g.globalAlpha = 1;
      });
      var a = lamp();
      onPlate(); g.translate(-L.w / 2, -L.cy); g.save(); g.clip(pl.path); g.globalCompositeOperation = "lighter"; g.globalAlpha = .34 * Math.min(1, k * 1.2);
      g.drawImage(pl.glow, L.w / 2 + Math.cos(a) * 270 - 330, L.cy + Math.sin(a) * 270 - 330, 660, 660); g.restore();
    }
    if (k <= .01) {
      tie();
      G.forEach(function (w) { if (w.node < 0) drawGear(w); });
      for (var i = 0; i < N; i++) drawGear(G[i]);
      marks(); lit();
      for (i = 0; i < N; i++) drawCock(i);
    } else {
      // low before high, far before near; each part on its arbor, with a rod to what it drives
      var order = G.slice().sort(function (a, b) { return a.layer - b.layer || a.y - b.y; });
      order.forEach(function (w) {
        var base = proj(w.x, w.y, 0, k), top = where(w, w.node >= 0 ? 34 : 0);
        if (w.z > .03) steel(base[0], base[1], top[0], top[1], w.node >= 0 ? 8 : 4.5, Math.min(1, w.z * 3));
        drawGear(w);
        w.to.forEach(function (j) { var v = G[j], al = Math.min(w.z, v.z); if (al > .3) { var p = where(w), q = where(v); steel(p[0], p[1], q[0], q[1], 3.2, al); } });
      });
      tie();
      order.forEach(function (w) { if (w.node >= 0) drawCock(w.node); });
    }
    drawCrown();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- running ---------- */
  function wake() { idle = 0; if (!raf && !calm && visible && L) { last = 0; raf = requestAnimationFrame(frame); } }
  function frame(now) {
    raf = 0;
    if (!root.isConnected) { quit(); return; }
    if (last && now - last < 7) { raf = requestAnimationFrame(frame); return; }
    var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    var mul = 1;
    if (show) mul = runShow(now);
    else {
      idle += dt;
      var target = idle < 90 ? 1 : 0; drive += (target - drive) * Math.min(1, dt * (target ? 2.5 : .5));
      if (!target && drive < .03) drive = 0;
      mul = drive; balAmp += (target - balAmp) * Math.min(1, dt * (target ? 2 : .5));
    }
    var was = Math.floor(balPhase / Math.PI);
    if (balAmp > .04) balPhase += dt * TAU * 2.5;
    if (Math.floor(balPhase / Math.PI) !== was && balAmp > .2 && armed && !show) tick();
    var moving = step(dt, mul);
    if (!show) { flush(clock); if (due.length) moving = true; }
    var ci = show && show.x < show.lockEnd ? 1 : 0; crownIn += (ci - crownIn) * Math.min(1, dt * 16);
    draw();
    if (show || moving || drive > 0 || balAmp > .02) { if (visible) raf = requestAnimationFrame(frame); }
    else if (snd && snd.rest && armed) snd.rest();
  }
  function quit() { cancelAnimationFrame(raf); raf = 0; endShow(); document.removeEventListener("keydown", esc, true); }
  function still() { G.forEach(function (o) { o.run = wanted(o); o.sink = !show && reached(o) ? 1 : 0; o.lift = o.node >= 0 && o.node === held ? 1 : 0; }); draw(); }
  function changed() { if (calm) still(); else { wake(); if (!raf) draw(); } }

  /* ---------- the plate: one thing at a time ---------- */
  function said(list) { var w = list.map(function (i) { return link(P[i].name); }); return w.length < 2 ? w.join("") : w.slice(0, -1).join(", ") + " and " + w[w.length - 1]; }
  // what the plate says while wheel i is held (i < 0: none)
  function words(held) {
    var h = '<p class="wm-do">Press a wheel to stop it.</p><p class="wm-soft">Each idea here is a wheel. It turns what rests on it.</p>';
    if (held >= 0) {
      var ax = held >= 12, me = ax ? "Axiom " + (held - 11) : link(P[held].name), on = stands(held), first = directOn(held), then = on.filter(function (i) { return first.indexOf(i) < 0; }), s;
      if (!on.length) s = "You stopped " + me + ". Nothing here rests on it, so nothing else stopped.";
      else {
        s = "You stopped " + me + ". " + said(first) + " stopped too, because " + (first.length === 1 ? "it rests" : "they rest") + " on it";
        if (then.length) s += "; then " + said(then) + " stopped, resting on " + said(first.filter(function (i) { return stands(i).length; })).replace(/<[^>]+>/g, "");
        s += ".";
      }
      h = '<p class="wm-said">' + s + "</p>" + (ax ? '<p class="wm-soft">The rest keeps running. Press it again to let it go.</p>' : '<p class="wm-soft">The rest keeps running. Press it again to let it go. A name above opens its page.</p>');
      if (held < 2) h = h.replace(/<p class="wm-soft">[\s\S]*$/, "") + '<p class="wm-join">' + link(P[1 - held].name) + " is joined with it by the bar: \u201c" + e(P[held].joined.say) + '\u201d</p><p class="wm-soft">Press it again to let it go.</p>';
    }
    return h;
  }
  // every answer is set on a sheet of its own beforehand, so a press only changes which sheet shows
  plate.innerHTML = '<div class="wm-in">' + new Array(N + 11).join('<div class="wm-page"></div>') + "</div>";
  var pages = plate.querySelectorAll(".wm-page"), told = [];   // and the nine things the plate says while it is built again
  function show_(page) { pages.forEach(function (p) { var on = p === page; p.classList.toggle("on", on); p.inert = !on; }); }
  for (var w_ = -1; w_ < N; w_++) pages[w_ + 1].innerHTML = words(w_);
  function engrave() {
    show_(pages[held + 1]);
    for (var i = 0; i < N; i++) hits[i].setAttribute("aria-pressed", i === held);
    light();
  }
  function say(k) { show_(told[k]); }
  // the same wheel, lit on the sheet with its line of support
  function light() {
    var on = held, ax = on >= 12, below = on < 0 ? [] : under[on] || [];
    root.classList.toggle("resting", on >= 0);
    rows.forEach(function (li, j) {
      var sup = below.indexOf(j) >= 0, up = on >= 0 && under[j].indexOf(on) >= 0, with_ = on >= 0 && !ax && P[on].joined && P[on].joined.on === j;
      li.classList.toggle("with", !!with_); li.classList.toggle("at", j === on); li.classList.toggle("sup", sup); li.classList.toggle("up", up);
      li.querySelector(".kfo-num").setAttribute("aria-pressed", j === on);
      li.querySelector(".kfo-mark").textContent = sup ? "beneath " + R_[on] : up ? "stands upon " + (ax ? "Axiom " + (on - 11) : R_[on]) : with_ ? "joined with " + R_[on] : "";
    });
    if (on >= 0 && !ax) { var n = stands(on).length; rows[on].querySelector(".kfo-mark").textContent = n ? (n === 1 ? "one stands upon it" : n + " stand upon it") : "nothing yet stands upon it"; }
    axes.forEach(function (li) { var k = +li.getAttribute("data-a"); li.classList.toggle("sup", below.indexOf(k) >= 0); li.classList.toggle("at", k === on); });
    root.querySelectorAll(".kfo-s").forEach(function (s) { var k = 11 + +s.className.match(/kfo-c(\d)/)[1]; s.classList.toggle("off", on >= 0 && k !== on && below.indexOf(k) < 0); });
  }
  // a pencil drawn down the strands: the farther down the support goes, the longer the stroke
  function ruled(n) {
    var len = .09 + .045 * n;
    hit({ noise: 1, f: 3300, q: 1.4, gain: .25, decay: len, to: 2500, attack: .025 });
    for (var i = 0; i < Math.min(6, n); i++) hit({ noise: 1, at: .03 + len * i / Math.max(1, n), f: 1700, q: 3, gain: .3, decay: .012 });
  }
  var due = [];
  function later(at, fn) { due.push([at, fn]); }
  function flush(now) { for (var i = due.length - 1; i >= 0; i--) if (now >= due[i][0]) { var f = due[i][1]; due.splice(i, 1); f(); } }
  function hold(i, fromSheet) {
    if (show) return;
    var was = held; held = held === i ? -1 : i; heldAt = clock; hops(); due = [];
    if (held >= 0) {
      if (fromSheet) ruled((under[held] || []).length + 1);
      liftSound();
      var seen_ = {};
      G.forEach(function (o) { var h = o.hop; if (h > 0 && o.node >= 0 && !seen_[h]) { seen_[h] = 1; later(clock + h * HOP, function () { thud(0, .3, 1.25 - h * .03); }); } });
      G.forEach(function (o, n) { if (o.hop > 0 && o.node < 0 && n % 2) later(clock + o.hop * HOP, function () { hit({ noise: 1, f: 2600, q: 4, gain: .12, decay: .012 }); }); });
    } else { thud(0, .45, 1.25); clickSound(.09, .6); }
    if (was >= 0 && held >= 0) clickSound(.05, .4);
    if (!visible) due = [];   // chosen from the sheet with the movement out of sight
    engrave(); changed();
  }

  /* ---------- the crown: apart, and built again from the axioms ---------- */
  var RISE = 2.3, SEAT = [];
  (function () {
    var at = { 12: 3.8, 13: 6.3, 14: 8.8, 0: 11.3, 2: 11.6, 1: 13.0, 3: 13.2, 11: 13.4, 9: 13.6, 7: 13.8, 10: 15.0, 4: 15.3, 5: 15.6, 6: 15.9, 8: 16.3 };
    for (var i = 0; i < N; i++) SEAT[i] = at[i];
  })();
  var LOCKED = 16.6, OPEN = 19.2;
  function steps() {
    var n = function (i) { return link(P[i].name); };
    return [
      [0, '<p class="wm-do">Taking it apart.</p>'],
      [3.3, '<p class="wm-do">Now it is built again, from the axioms.</p>'],
      [3.8, '<p class="wm-said"><b>Axiom 1.</b> ' + e(A[0]) + "</p>"],
      [6.3, '<p class="wm-said"><b>Axiom 2.</b> ' + e(A[1]) + "</p>"],
      [8.8, '<p class="wm-said"><b>Axiom 3.</b> ' + e(A[2]) + "</p>"],
      [11.3, '<p class="wm-said">On them rest ' + n(0) + " and " + n(2) + ".</p>"],
      [13.0, '<p class="wm-said">These rest on nothing here and run on springs of their own: ' + said([1, 3, 11, 9, 7]) + ".</p>"],
      [15.0, '<p class="wm-said">And on those rest ' + said([10, 4, 5, 6, 8]) + ".</p>"],
      [17.0, '<p class="wm-do">It runs. Now: ' + e(d.open) + ".</p>"]
    ];
  }
  steps().forEach(function (st, k) { told[k] = pages[N + 1 + k]; told[k].innerHTML = st[1]; });
  show_(pages[held + 1]);
  function press() {
    if (show) { open(); return; }
    if (held >= 0) { held = -1; hops(); engrave(); }
    armed = true;
    thud(0, .8, 1); clickSound(.05, 1);
    if (calm) { setTimeout(function () { way.click(); }, 300); return; }
    G.forEach(function (o) { o.go = 1; o.z = 0; });
    show = { t0: performance.now(), x: 0, lockEnd: LOCKED, said: -1, steps: steps(), opened: false, timers: [], landed: {} };
    drive = 1; balAmp = 1;
    root.classList.add("wm-show");
    document.addEventListener("keydown", esc, true);
    due = [];
    later(.1, function () { hit({ noise: 1, f: 600, to: 4600, q: 1.4, gain: .14, decay: 1.8, attack: .7 }); });
    for (var j = 0; j < 9; j++) (function (j) { later(.2 + j * .2, function () { clickSound(0, .6); hit({ f: 620 * Math.pow(1.122, j), gain: .03, decay: .5 }); }); })(j);
    // each wheel seats with its own weight
    for (var i = 0; i < N; i++) (function (i) { later(SEAT[i], function () { thud(0, i >= 12 ? 1 : .72, i >= 12 ? .8 : 1 + (i % 4) * .07); clickSound(.12, .35); }); })(i);
    [0, .2, .4, .6, .8, 1].forEach(function (s_, n) { later(LOCKED + .3 + s_, function () { hit({ noise: 1, f: n % 2 ? 3700 : 4400, q: 7, gain: .3, decay: .014 }); hit({ f: n % 2 ? 2500 : 2900, gain: .02, decay: .03 }); }); });
    show.timers.push(setTimeout(open, OPEN * 1000));
    wake();
  }
  // when each train pinion seats: just before the wheel it drives
  function seatOf(o) { return o.node >= 0 ? SEAT[o.node] : SEAT[o.feeds] - .3; }
  function runShow(now) {
    var s = show, x = (now - s.t0) / 1000; s.x = x;
    flush(x);
    var k = 0;
    while (k + 1 < s.steps.length && x >= s.steps[k + 1][0]) k++;
    if (k !== s.said) { s.said = k; say(k); }
    VIEW.k = ease(.15, RISE, x) * (1 - ease(SEAT[8] - .7, LOCKED, x));
    G.forEach(function (o) {
      var land = seatOf(o), rise = ease(.15 + (2 - Math.min(2, o.layer)) * .12, RISE + .2, x);
      var fall = 1 - Math.pow(Math.max(0, Math.min(1, (x - (land - .6)) / .6)), 2.4);
      o.z = rise * fall;
      o.go = x < .9 || x >= land ? 1 : 0;
      if (o.node >= 0) o.lift = x >= land && x < land + .26 ? -Math.sin((x - land) / .26 * Math.PI) * .6 : 0;
      o.sink = 0;
    });
    balAmp = x < 1 ? 1 : x < LOCKED ? balAmp * .94 : ease(LOCKED, LOCKED + .7, x);
    if (x > OPEN + 1.5) endShow();
    return 1;
  }
  function open() {
    var s = show; if (!s || s.opened) return; s.opened = true;
    if (!root.isConnected || !root.offsetWidth) { endShow(); return; }
    way.click();
    s.timers.push(setTimeout(endShow, 600));
  }
  function endShow() {
    var s = show; if (!s) return; show = null;
    due = []; s.timers.forEach(clearTimeout); document.removeEventListener("keydown", esc, true);
    if (!s.opened && snd) snd.stop();
    VIEW.k = 0; crownIn = 0; balAmp = 1; drive = 1;
    G.forEach(function (o) { o.z = 0; o.run = 1; o.off = 0; o.lift = 0; o.go = 1; });
    root.classList.remove("wm-show"); engrave(); draw();
  }
  function esc(ev) {
    if (ev.key !== "Escape" || !show) return;
    ev.preventDefault(); ev.stopPropagation(); endShow(); wake();
  }

  /* ---------- hands ---------- */
  function at(ev) {
    if (!L) return -1;
    var b = cvs.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width * L.w, y = (ev.clientY - b.top) / b.height * L.h, best = -1, near = 1e9;
    for (var i = 0; i < N; i++) { var o = G[i], v = Math.hypot(x - o.x, y - o.y) - o.r; if (v < 4 && v < near) { near = v; best = i; } }
    return best;
  }
  cvs.addEventListener("pointermove", function (ev) {
    if (show || ev.pointerType !== "mouse") return;
    var i = at(ev); if (i !== hover) { hover = i; cvs.style.cursor = i < 0 ? "default" : "pointer"; changed(); }
  });
  cvs.addEventListener("pointerleave", function () { if (hover >= 0) { hover = -1; changed(); } });
  stage.addEventListener("pointerenter", function () { if (snd && snd.on && snd.warm) snd.warm(); });
  cvs.addEventListener("pointerdown", function () { if (snd && snd.warm) snd.warm(); });
  cvs.addEventListener("click", function (ev) { ev.stopPropagation(); if (show) { open(); return; } var i = at(ev); if (i >= 0) hold(i); });
  crownBtn.addEventListener("click", function (ev) { ev.stopPropagation(); press(); });
  crownBtn.addEventListener("focus", function () { if (!raf) draw(); }); crownBtn.addEventListener("blur", function () { if (!raf) draw(); });
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a) { if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", ev.ctrlKey || ev.metaKey); } return; }
    var h = ev.target.closest(".wm-hit"); if (h) { hold(+h.dataset.i); return; }
    if (ev.target.closest(".kfo-clear")) { if (held >= 0) hold(held, true); return; }
    var b = ev.target.closest(".kfo-page button[data-i]");
    if (b) { hold(+b.dataset.i, true); if (b.parentElement.className === "kfo-rests" && held >= 0) rows[held].querySelector(".kfo-num").focus(); return; }
    var li = ev.target.closest(".kfo-pr>li"); if (li) hold(+li.dataset.i, true);
  });
  root.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && held >= 0 && !show) { ev.preventDefault(); hold(held); } });
  hits.forEach(function (b, i) {
    b.addEventListener("focus", function () { if (b.matches(":focus-visible")) { hover = i; changed(); } });
    b.addEventListener("blur", function () { if (hover === i) { hover = -1; changed(); } });
  });

  if (snd && snd.toggle) {
    var tg = snd.toggle(foot);
    tg.addEventListener("click", function () { armed = snd.on; if (!snd.on) snd.stop(); else { clickSound(0, .8); wake(); } });
  }
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(view.clientWidth >= 1900 ? 2160 : 1380, view.clientWidth - 24)));
    root.style.width = w + "px"; root.style.maxWidth = "none";
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
  }
  var seen = 0, rows = root.querySelectorAll(".kfo-pr>li"), axes = root.querySelectorAll(".kfo-ax>li");
  // resting on a proposition moves its wheel
  rows.forEach(function (li, i) {
    li.addEventListener("pointerenter", function (ev) { if (ev.pointerType === "mouse" && !show) { hover = i; changed(); } });
    li.addEventListener("pointerleave", function () { if (hover === i) { hover = -1; changed(); } });
  });
  function resize() { widen(); var w = root.clientWidth; if (w && w !== seen) { seen = w; build(); wake(); } }
  var sizing = 0;
  if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (!sizing) sizing = requestAnimationFrame(function () { sizing = 0; resize(); }); }); ro.observe(root); if (root.parentElement) ro.observe(root.parentElement); }
  engrave(); resize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (L) build(true); });
  if (window.IntersectionObserver) new IntersectionObserver(function (en) {
    visible = en[en.length - 1].isIntersecting;
    if (visible) { last = 0; if (!raf && !calm && L) raf = requestAnimationFrame(frame); }
    else { cancelAnimationFrame(raf); raf = 0; if (show && !root.offsetWidth) endShow(); }
  }).observe(stage);
  window.addEventListener("pagehide", function () { endShow(); });
  window.addEventListener("pageshow", function () { wake(); });
  // for proof pictures: hold a wheel, or stand the show at a moment
  root.wm = {
    freeze: function () { cancelAnimationFrame(raf); raf = 0; calm = true; draw(); },
    hold: function (i) { hold(i); still(); },
    moment: function (s) {
      calm = false; press(); if (!show) return;
      var sh = show; sh.timers.forEach(clearTimeout); sh.t0 = 1000; var x = 0;
      cancelAnimationFrame(raf); raf = 0; calm = true;
      while (x < s) { x += 1 / 30; runShow(1000 + x * 1000); step(1 / 30, 1); crownIn = x < LOCKED ? 1 : 0; if (!show) break; }
      draw();
    },
    state: function () { return G.map(function (o) { return { i: o.node, x: o.x, y: o.y, r: o.r, run: o.run, a: angle(o), n: o.n }; }); }
  };
};

/* field-person: a potter's wheel in a dim workshop, with the ten subjects on the tools and the two tablets; the clay gives under
   the hand. Along the bench front lies the boxwood folding rule of a life; choosing a leaf throws the pot of that stage and grows
   the statement in the leather. The treadle runs a whole life through the wheel and the kiln. Classes begin fpn-. All words come from the data. */
/* the clay: a surface of revolution lit from the window side. A profile of radii up the pot, the lip, the inner wall and floor
   are turned on the GPU; grog, slip, throwing rings, the marks of the hand, the glow and the one crack are worked out per point. */
function fpnClay(canvas) {
  var gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  var high = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? 'highp' : 'mediump';
  var VS = 'attribute vec2 k;uniform vec4 P[80];' +   // k: point of the profile, angle; P: radius, height, inside, occlusion
    'uniform vec4 V;uniform float spin,lean,rag,H,cut,last,canvasH;varying vec3 N,O;varying vec4 I;' +
    'void main(){int j=int(k.x);vec4 c=P[j],a0=P[int(max(k.x-1.,0.))],b0=P[int(min(k.x+1.,last))];' +
    'vec2 dd=b0.xy-a0.xy;float l0=max(length(dd),1e-3);vec2 q=vec2(dd.y,-dd.x)/l0;' +
    'float a=k.y,o=a-spin,u=min(1.,c.y/H);float r=c.x,y=c.y+cut*22.*step(12.,c.y);' +
    'y+=rag*smoothstep(.8,1.,u)*(sin(o*3.+1.)*.6+sin(o*7.+4.)*.4);r+=rag*.35*u*u*sin(o*2.);' +
    'vec3 w=vec3(sin(a)*r,y,cos(a)*r);float l=lean*u*u;w.x+=l*cos(spin);w.z+=l*sin(spin);' +
    'N=vec3(sin(a)*q.x,q.y,cos(a)*q.x);O=vec3(o,y,r);I=vec4(c.w,c.z,u,H-y);' +
    'float sy=w.y*.965-w.z*.262,d=w.z*.965+w.y*.262;' +
    'gl_Position=vec4((V.x+w.x*V.z)*2./V.w-1.,(V.y+sy*V.z)*2./canvasH-1.,-d/900.,1.);}';
  var FS = 'precision ' + high + ' float;varying vec3 N,O;varying vec4 I;' +
    'uniform float spin,fire,fired,dry,crack,speed,wet,H,stamp,stampA,edge,rib,trim,spiral,cut,soak,coil,foot;uniform vec3 M[8];' +
    'float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' +
    'float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}' +
    'vec3 at(float o,float y,float r,float k,float ky){return vec3(sin(o)*r*k,y*ky,cos(o)*r*k);}' +
    'void main(){float o=O.x,y=O.y,r=max(O.z,6.);vec3 nn=normalize(N);if(!gl_FrontFacing&&I.y<.5){}' +
    'if(cut>.05&&y>9.&&y<9.+cut*19.)discard;' +'float blur=clamp(speed/9.,0.,1.);' +
    'float big=n(at(o,y,r,.035,.05)),mid=n(at(o,y,r,.11,.14)),grit=n(at(o,y,r,.62,.62)),fine=n(at(o,y,r,1.3,1.3));' +
    'float streak=n(at(o,y,r,.018,.34))*.65+n(at(o,y,r,.05,.9))*.35;' +
    /* throwing rings and the grooves left by the hand: they bend the normal up and down */
    'float t=y*.34+o+big*5.+mid*1.6;float slope=cos(t)*.15*(.35+1.1*n(at(o,y,r,.02,.09)+3.))+cos(y*1.13+big*9.)*.035+(n(at(o,y,r,.03,.55))-.5)*.2;float groove=0.;' +
    'for(int i=0;i<8;i++){float d=(y-M[i].x-(mid-.5)*5.)/3.6;float g=exp(-d*d)*M[i].y;slope+=g*d*1.5;groove+=g;}' +
    'float soft=1.-fired*.35;slope*=soft;float burn=rib*smoothstep(.16,.24,y/H)*smoothstep(.78,.7,y/H);slope*=1.-burn*.96;float calm=(1.-burn*.9)*(1.-fired*.85);' +
    'vec3 up=normalize(vec3(0,1,0)-nn*nn.y);nn=normalize(nn+up*slope);' +
    'vec3 side=normalize(cross(vec3(0,1,0),nn)+vec3(1e-4));' +
    'nn=normalize(nn+side*(n(at(o+.02,y,r,.11,.14))-mid)*(.2-blur*.16)*calm+up*(grit-.5)*.025*(1.-blur*.6)*calm);' +
    'vec3 L=normalize(vec3(-.82,.36,.45)),E=vec3(0.,.262,.965);' +
    'float ao=I.x;float dif=max(dot(nn,L),0.);float wrap=max(dot(nn,L)*.6+.4,0.);' +
    'float inside=I.y;float shade=1.;if(inside>.5){float deep=clamp(I.w/70.,0.,1.);shade=1.-deep*.78;float side2=smoothstep(-.7,.5,N.x);dif*=side2*(1.-deep*.6);wrap*=.35+.65*side2*(1.-deep*.5);}' +
    'else{dif*=smoothstep(.25,.95,ao)*.55+.45;}' +
    /* colour: wet grey-brown stoneware, then bone dry, then the toasted fired body */
    'vec3 c=mix(vec3(.272,.222,.188),vec3(.415,.345,.29),smoothstep(.34,.8,streak*.75+big*.25));' +
    'c=mix(c,vec3(.55,.48,.40),smoothstep(.55,.8,n(at(o,y,r,.022,.075)+31.)*.8+n(at(o,y,r,.09,.3))*.2)*.3*(1.-fired));' +
    'c*=.96+mid*.08;' +
    'float dark=smoothstep(.76,.86,grit)*(1.-blur*.7),pale=smoothstep(.77,.9,n(at(o,y,r,.45,.45)+9.))*(1.-blur*.7);' +
    'c=mix(c,vec3(.13,.085,.06),dark*.08);c=mix(c,vec3(.72,.62,.48),pale*.05);c*=.985+fine*.03;' +
    'vec3 bone=mix(vec3(.60,.50,.39),vec3(.71,.61,.49),big)*(.96+mid*.07)*(.975+grit*.05);c=mix(c,bone,dry);' +
    'float flash=smoothstep(.3,.75,n(at(o,y,r,.016,.02)+17.));' +
    'c=mix(c,vec3(.43,.20,.12)*(.92+.16*big),burn*.8);c*=1.-rib*(smoothstep(3.,1.,abs(y-H*.2))+smoothstep(3.,1.,abs(y-H*.74)))*.55;' +'float ty=y-H*.6;float tb=trim*smoothstep(17.,15.,abs(ty));c=mix(c,vec3(.64,.50,.38)*(.9+.18*n(at(o*1.,y+o*9.,r,.02,.5))),tb*.9);c*=1.-trim*smoothstep(3.,.8,abs(abs(ty)-17.))*.72;c+=trim*smoothstep(2.,.4,abs(ty+19.5))*.16;' +'if(spiral>.01&&inside<.5){float v=(y-H*.2)/31.-o/6.28318;float d=abs(fract(v)-.5)*31.;float run=step(H*(.62-spiral*.42),y)*step(y,H*.62);c=mix(c,vec3(.035,.02,.012),smoothstep(3.,1.4,d)*run);c+=vec3(.22,.17,.12)*smoothstep(1.8,.3,abs(d-4.))*run;}' +'float cy=y-H*.16-(mid-.5)*9.;float cb=coil*smoothstep(15.,11.,abs(cy));c=mix(c,vec3(.56,.31,.19)*(.75+.5*n(at(o,y,r,.2,.2))),cb);c*=1.-coil*smoothstep(3.,1.,abs(abs(cy)-15.))*.6;' +'float fl=smoothstep(2.6,1.,abs(y-27.))+smoothstep(2.6,1.,abs(y-39.));c=mix(c,vec3(.04,.022,.012),clamp(fl,0.,1.)*foot);c+=foot*(smoothstep(1.6,.3,abs(y-23.5))+smoothstep(1.6,.3,abs(y-35.5)))*.2;' +'c=mix(c,vec3(.012,.006,.003),cut*smoothstep(8.,9.,y)*smoothstep(12.5+cut*22.,11.5+cut*22.,y));c=mix(c,vec3(.72,.50,.32),cut*clamp(smoothstep(4.,1.5,abs(y-16.-cut*22.))+smoothstep(3.5,1.,abs(y-6.)),0.,1.));' +'float run=H*(.62-n(at(o,0.,r,.09,0.))*.34);float sk=soak*smoothstep(run-6.,run+6.,y);c*=1.-sk*.46;' +'float gz=0.;if(fired>.01){float u=y/max(H,1.);float drip=n(at(o,0.,r,.075,0.)+4.),drip2=n(at(o,0.,r,.17,0.)+8.);' +'vec3 body=mix(vec3(.50,.30,.17),vec3(.66,.45,.27),big)*(.985+.03*grit);' +'float th=smoothstep(.99,.6,u)*.52+smoothstep(.75,.18,u)*.45+(big-.5)*.16+(drip-.5)*smoothstep(.9,.4,u)*.5;th-=max(cos(t),0.)*.16*smoothstep(.2,.45,u);th+=smoothstep(.55,.8,drip2)*smoothstep(.75,.5,u)*.22;' +'float low=13.+drip*17.+drip2*5.;float bead=exp(-pow((y-low-6.)/6.5,2.));th+=bead*.55;th*=smoothstep(low-2.5,low,y);th*=1.-smoothstep(.955,.985,u);th=clamp(th,0.,1.);' +'vec3 gc=mix(vec3(.46,.19,.055),vec3(.15,.11,.05),smoothstep(.2,.48,th));gc=mix(gc,vec3(.018,.075,.072),smoothstep(.46,.72,th));gc=mix(gc,vec3(.004,.022,.038),smoothstep(.8,1.,th));' +'gc*=.9+.2*n(at(o,y,r,.035,.012)+2.);gz=smoothstep(.04,.16,th);vec3 f=mix(body,gc,gz);' +'float ash=smoothstep(.6,.9,n(at(o,y,r,.06,.1)+13.))*smoothstep(.55,.85,u)*n(at(o,y,r,.5,.5));f=mix(f,vec3(.56,.52,.40),ash*.55);c=mix(c,f,fired);' +'c*=1.-bead*0.;}' +'c*=1.-clamp(groove,0.,1.)*.12;' +
    /* what has been stamped into the wall */
    'if(stamp>.01&&inside<.5){float a=mod(o-stampA+3.14159,6.28318)-3.14159;vec2 s=vec2(a*r,y-H*.43)/1.45;float d=length(s);float disc=smoothstep(27.,25.,d);' +
    'float mk=clamp(smoothstep(3.,1.4,abs(d-20.))+smoothstep(3.,1.4,abs(s.x))*step(abs(s.y),13.)+smoothstep(3.,1.4,abs(s.y-3.))*step(abs(s.x),12.)+smoothstep(3.,1.4,abs(d-9.))*step(s.y,0.),0.,1.);' +
    'c=mix(c,c*.66+vec3(.05,.02,.005),disc*stamp);c=mix(c,vec3(.74,.56,.40),mk*stamp*.8);c*=1.-smoothstep(3.5,1.,abs(d-27.))*stamp*.75*step(0.,s.y-s.x*.4);c+=vec3(.32,.25,.18)*smoothstep(3.5,1.,abs(d-28.))*stamp*step(s.y-s.x*.4,0.);}' +
    /* light: one window, a warm bounce off the bench, the wet skin */
    'float gloss=wet*(1.-dry)*(1.-fired)*(.72+.2*smoothstep(.3,.8,n(at(o,y,r,.012,.03)+5.)))+sk*1.3+burn*1.1;float day=smoothstep(edge-40.,edge+40.,gl_FragCoord.x);dif*=day;' +
    'vec3 lit=vec3(1.20,1.11,.98)*dif*1.2+vec3(.20,.17,.16)*wrap+vec3(.075,.062,.055);' +
    'lit+=vec3(.26,.17,.10)*max(dot(nn,normalize(vec3(.75,-.45,.35))),0.)*.7;' +
    'vec3 col=c*lit*(.55+.45*ao)*shade;' +
    'vec3 R=reflect(-E,nn);vec3 H1=normalize(L+E);float nh=max(dot(nn,H1),0.);' +
    'float win=smoothstep(.14,.3,-R.x)*smoothstep(.93,.74,-R.x)*smoothstep(-.12,.05,R.y)*smoothstep(.75,.45,R.y)*smoothstep(-.1,.2,R.z);' +
    'win*=smoothstep(.015,.04,abs(R.x+.55))*smoothstep(.012,.04,abs(R.y-.27));' +
    'col+=vec3(.90,.93,1.)*day*gloss*(win*.2+pow(nh,60.)*.3+pow(nh,9.)*.085)*shade;' +
    'col+=vec3(.92,.95,1.)*fired*gz*day*(win*.42+pow(nh,140.)*.9+pow(nh,24.)*.14);col+=vec3(1.,.86,.68)*(pow(nh,8.)*.03);col*=.45+.55*day;' +
    'col+=vec3(.34,.40,.50)*pow(1.-max(dot(nn,E),0.),3.)*(.12+.2*gloss)*max(-nn.x*.5+.5,0.)*shade;' +
    /* the crack: from the lip down, wandering, with a lit edge on one side */
    'if(crack>.01){float wander=(n(vec3(y*.055,3.,1.))-.5)*26.+(n(vec3(y*.23,7.,2.))-.5)*7.;float a=mod(o+.22+3.14159,6.28318)-3.14159;float d=a*r-wander;' +
    'float run=smoothstep(H*(.97-crack*.72),H*(1.-crack*.72)+H*.02,y)*step(.01,crack);float w=run*(1.5+1.2*smoothstep(H*.8,H,y));' +
    'col=mix(col,vec3(.045,.018,.008),smoothstep(w+.6,w-.5,abs(d))*step(.05,run));col+=vec3(.5,.3,.18)*smoothstep(1.6,.2,abs(d-w-1.2))*run*.5*(1.-inside*.6);}' +
    /* in the fire the clay gives its own light: brightest within and at the thin lip, deeper where the wall turns away */
    'if(fire>.001){float face=abs(dot(normalize(N),E));float T=clamp(fire*(.74+.3*face*face+(big-.5)*.12+smoothstep(.82,1.,I.z)*.3+inside*.45),0.,1.3);' +
    'vec3 g=mix(vec3(0.),vec3(.36,.015,0.),smoothstep(.04,.3,T));g=mix(g,vec3(.95,.2,.0),smoothstep(.28,.62,T));g=mix(g,vec3(1.,.58,.08),smoothstep(.6,.95,T));g=mix(g,vec3(1.,.86,.48),smoothstep(.95,1.28,T));' +
    'col=col*(1.-smoothstep(0.,.8,fire)*.92)+g*(.92+.08*cos(t));}' +
    'col=col/(1.+col*.12)*1.08;' +
    'gl_FragColor=vec4(pow(max(col,0.),vec3(.96)),1.);}';
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('clay: ' + gl.getShaderInfoLog(s)); return null; } return s; }
  var SEG = 120, MAX = 80, pg, buf, idx, U = {}, data = new Float32Array(MAX * 4);
  var KEYS = ['spin', 'lean', 'rag', 'H', 'fire', 'fired', 'dry', 'crack', 'speed', 'wet', 'stamp', 'stampA', 'edge', 'rib', 'trim', 'spiral', 'cut', 'soak', 'coil', 'foot'];
  function setup() {
    var v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return false;
    pg = gl.createProgram(); gl.attachShader(pg, v); gl.attachShader(pg, f); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return false;
    gl.useProgram(pg);
    ['V', 'canvasH', 'M', 'P', 'last'].concat(KEYS).forEach(function (k) { U[k] = gl.getUniformLocation(pg, k); });
    var v0 = new Float32Array((SEG + 1) * MAX * 2), n0 = 0;
    for (var j = 0; j < MAX; j++) for (var i = 0; i <= SEG; i++) { v0[n0++] = j; v0[n0++] = i / SEG * Math.PI * 2; }
    buf = gl.createBuffer(); idx = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, v0, gl.STATIC_DRAW);
    var a = new Uint16Array(SEG * (MAX - 1) * 6), k = 0;
    for (j = 0; j < MAX - 1; j++) for (i = 0; i < SEG; i++) { var p = j * (SEG + 1) + i, q = p + SEG + 1; a[k++] = p; a[k++] = p + 1; a[k++] = q; a[k++] = q; a[k++] = p + 1; a[k++] = q + 1; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, a, gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pg, 'k'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 8, 0);
    gl.enable(gl.DEPTH_TEST);
    return true;
  }
  if (!setup()) return null;
  canvas.addEventListener('webglcontextlost', function (ev) { ev.preventDefault(); });
  canvas.addEventListener('webglcontextrestored', function () { setup(); });
  var SIN = [], COS = [];
  return {
    draw: function (line, count, o) {   // line: [radius, height, inside, occlusion] from the foot up, over the lip and down to the floor
      var n = Math.min(MAX, count);
      for (var j = 0; j < n; j++) { var p = line[j], at = j * 4; data[at] = p[0]; data[at + 1] = p[1]; data[at + 2] = p[2]; data[at + 3] = p[3]; }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform4fv(U.P, data); gl.uniform1f(U.last, n - 1);
      gl.uniform4f(U.V, o.cx, o.base, o.s, o.w); gl.uniform1f(U.canvasH, o.h);
      KEYS.forEach(function (key) { gl.uniform1f(U[key], o[key] || 0); });
      gl.uniform3fv(U.M, o.M);
      gl.drawElements(gl.TRIANGLES, SEG * (n - 1) * 6, gl.UNSIGNED_SHORT, 0);
    }
  };
}
KPiece.kinds['field-person'] = function (root, d, t) {
  var P = 'fpn', e = t.esc, N = d.stages.length, now = d.show && d.show.stage != null ? d.show.stage : d.start;
  var calm = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
  function link(page, text) { return '<a class="internal-link" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  root.className = 'kpc kpc-field-person';
  var seed = 7; function R() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // painted surfaces are named by a short address: long inline pictures in the style make every restyle slow
  function pic(c) { var u = c.toDataURL(), b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([a], { type: 'image/png' })); }
  function speck(x, w, h, n, a, b, size) { for (var i = 0; i < n; i++) { x.fillStyle = R() < .5 ? a : b; x.fillRect(R() * w, R() * h, .5 + R() * size, .5 + R() * size); } }
  // the pebble of the leather the statement is pressed into, and the dry clay dust that lies on things
  var hide = cv(300, 300), y_ = hide.getContext('2d');
  for (var m = 0; m < 2600; m++) { var px = R() * 300, py = R() * 300, pr = 1 + R() * 3.4; y_.fillStyle = 'rgba(0,0,0,' + (.1 + R() * .24) + ')'; y_.beginPath(); y_.ellipse(px, py, pr, pr * .7, R() * 3, 0, 7); y_.fill(); y_.fillStyle = 'rgba(255,200,150,' + (.02 + R() * .05) + ')'; y_.beginPath(); y_.ellipse(px - .8, py - .9, pr * .7, pr * .45, R() * 3, 0, 7); y_.fill(); }
  root.style.setProperty('--hide', 'url(' + pic(hide) + ')');
  var dust = cv(320, 320), dx = dust.getContext('2d');
  speck(dx, 320, 320, 2400, 'rgba(232,214,184,.22)', 'rgba(90,62,42,.2)', 1.6);
  for (m = 0; m < 26; m++) { var gx = R() * 320, gy = R() * 320, gr = 6 + R() * 26, g_ = dx.createRadialGradient(gx, gy, 0, gx, gy, gr); g_.addColorStop(0, 'rgba(226,205,172,' + (.08 + R() * .14) + ')'); g_.addColorStop(1, 'rgba(226,205,172,0)'); dx.fillStyle = g_; dx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2); }
  root.style.setProperty('--dust', 'url(' + pic(dust) + ')');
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
    return 'url(' + pic(c) + ')';
  }
  for (var k = 0; k < N; k++) { root.style.setProperty('--w' + k, leaf(k, 180, 128)); root.style.setProperty('--n' + k, leaf(k, 420, 92)); }

  // ================= the things on the wall =================
  // each is drawn once: a body shaded from the window side, grain, and its shadow thrown on the wall
  function tool(name) {
    var c = cv(300, 130), x = c.getContext('2d'); x.scale(2, 2); seed = 11 + name.length * 97;
    function body(path, stops, grain, gx0, gx1) {
      x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 9; x.shadowOffsetX = 13; x.shadowOffsetY = 11; var g = x.createLinearGradient(gx0 || 20, 0, gx1 || 130, 50);
      stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); }); x.fillStyle = g; x.beginPath(); path(); x.fill('evenodd'); x.restore();
      x.save(); x.beginPath(); path(); x.clip('evenodd');
      if (grain === 'wood') for (var i = 0; i < 70; i++) { var y = R() * 65; x.strokeStyle = R() < .6 ? 'rgba(50,24,6,' + (.1 + R() * .3) + ')' : 'rgba(255,220,160,' + (.06 + R() * .16) + ')'; x.lineWidth = .4 + R(); x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(50, y + R() * 8 - 4, 100, y + R() * 8 - 4, 150, y + R() * 6 - 3); x.stroke(); }
      else if (grain === 'steel') { for (i = 0; i < 90; i++) { x.strokeStyle = R() < .5 ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.14)'; x.lineWidth = .4; var yy = R() * 65; x.beginPath(); x.moveTo(R() * 150, yy); x.lineTo(R() * 150, yy + R() * 3 - 1.5); x.stroke(); } speck(x, 150, 65, 50, 'rgba(120,70,30,.35)', 'rgba(40,30,20,.3)', 1.4); }
      else speck(x, 150, 65, 700, 'rgba(40,20,8,.35)', 'rgba(255,232,196,.2)', 1.5);
      // the near edge catches the window, the far edge falls away
      x.lineWidth = 3; x.strokeStyle = 'rgba(255,238,205,.5)'; x.translate(1.3, 1.3); x.beginPath(); path(); x.stroke(); x.translate(-2.6, -2.6); x.strokeStyle = 'rgba(15,7,2,.55)'; x.beginPath(); path(); x.stroke();
      speck(x, 152, 70, 90, 'rgba(228,208,176,.45)', 'rgba(160,120,90,.35)', 2);
      x.restore();
    }
    function e_(a, b, rx, ry, rot) { x.moveTo(a + rx * Math.cos(rot || 0), b + rx * Math.sin(rot || 0)); x.ellipse(a, b, rx, ry, rot || 0, 0, 7); }
    var WOOD = ['#c48d52', '#9a6332', '#5d3517'], STEEL = ['#e6e3dc', '#8f8c85', '#c2beb4', '#4d4a45'], CLAY = ['#b98765', '#8a5a40', '#4a2d1f'];
    if (name === 'lump') body(function () { x.moveTo(34, 52); x.bezierCurveTo(26, 34, 46, 26, 54, 20); x.bezierCurveTo(64, 6, 94, 8, 98, 22); x.bezierCurveTo(122, 24, 124, 46, 112, 53); x.bezierCurveTo(90, 60, 52, 60, 34, 52); x.closePath(); }, CLAY, 'clay', 30, 120);
    if (name === 'rib') body(function () { x.moveTo(24, 30); x.bezierCurveTo(30, 2, 118, 0, 128, 30); x.bezierCurveTo(132, 52, 104, 58, 92, 46); x.bezierCurveTo(82, 37, 66, 38, 58, 46); x.bezierCurveTo(44, 60, 20, 52, 24, 30); x.closePath(); e_(75, 22, 8, 7); }, WOOD, 'wood');
    if (name === 'scraper') body(function () { x.moveTo(20, 34); x.bezierCurveTo(34, 8, 114, 8, 130, 34); x.bezierCurveTo(132, 50, 108, 52, 96, 45); x.bezierCurveTo(84, 39, 66, 39, 54, 45); x.bezierCurveTo(42, 52, 18, 50, 20, 34); x.closePath(); }, STEEL, 'steel');
    if (name === 'calipers') { [1, -1].forEach(function (s) { body(function () { x.moveTo(75 - s * 3, 6); x.bezierCurveTo(75 + s * 46, 14, 75 + s * 48, 44, 75 + s * 8, 59); x.lineTo(75 + s * 6, 55); x.bezierCurveTo(75 + s * 36, 40, 75 + s * 32, 22, 75 - s * 5, 14); x.closePath(); }, STEEL, 'steel', 30, 120); }); body(function () { e_(75, 10, 6, 6); }, ['#f0d596', '#8c6c34'], 'steel', 70, 80); }
    if (name === 'stamp') { body(function () { x.moveTo(46, 22); x.bezierCurveTo(56, 22, 62, 27, 72, 27); x.bezierCurveTo(82, 26, 82, 18, 95, 18); x.bezierCurveTo(112, 18, 112, 48, 95, 48); x.bezierCurveTo(82, 48, 82, 40, 72, 39); x.bezierCurveTo(62, 39, 56, 46, 46, 46); x.closePath(); }, WOOD, 'wood', 45, 110); body(function () { e_(46, 34, 11, 13); }, CLAY, 'clay', 36, 58); x.strokeStyle = '#2a150b'; x.lineWidth = 1.5; x.beginPath(); e_(46, 34, 6.5, 8); x.moveTo(46, 29); x.lineTo(46, 39); x.moveTo(42, 34); x.lineTo(50, 34); x.stroke(); }
    if (name === 'needle') { body(function () { x.moveTo(20, 27); x.quadraticCurveTo(50, 22, 78, 28); x.lineTo(78, 39); x.quadraticCurveTo(50, 45, 20, 40); x.quadraticCurveTo(14, 33, 20, 27); x.closePath(); }, WOOD, 'wood', 30, 60); body(function () { x.rect(77, 28, 11, 11); }, ['#f0d596', '#8c6c34'], 'steel', 77, 90); body(function () { x.moveTo(87, 31.5); x.lineTo(140, 33.4); x.lineTo(87, 35.5); x.closePath(); }, STEEL, 'steel', 90, 130); }
    if (name === 'sponge') { body(function () { x.moveTo(36, 40); x.bezierCurveTo(28, 14, 56, 14, 62, 10); x.bezierCurveTo(78, 2, 98, 12, 106, 14); x.bezierCurveTo(128, 24, 116, 48, 104, 52); x.bezierCurveTo(90, 64, 70, 52, 58, 56); x.bezierCurveTo(44, 60, 36, 50, 36, 40); x.closePath(); }, ['#e2bd76', '#b88a45', '#6e4d20'], 'clay', 40, 112); for (var h = 0; h < 46; h++) { var hx = 46 + R() * 60, hy = 16 + R() * 34, hr = .8 + R() * R() * 4; x.fillStyle = 'rgba(70,42,10,.6)'; x.beginPath(); x.ellipse(hx, hy, hr, hr * .75, R() * 3, 0, 7); x.fill(); x.fillStyle = 'rgba(255,226,160,.35)'; x.fillRect(hx, hy + hr * .6, hr, 1); } }
    if (name === 'wire') { x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 5; x.shadowOffsetX = 11; x.shadowOffsetY = 10; x.strokeStyle = '#8d8a82'; x.lineWidth = 2; x.beginPath(); x.moveTo(36, 22); x.bezierCurveTo(46, 74, 104, 68, 114, 24); x.stroke(); x.restore(); x.setLineDash([2, 3]); x.strokeStyle = '#eee9dc'; x.lineWidth = .9; x.beginPath(); x.moveTo(36, 21); x.bezierCurveTo(46, 73, 104, 67, 114, 23); x.stroke(); x.setLineDash([]); [[36, 17, -.25], [114, 19, .3]].forEach(function (q) { body(function () { e_(q[0], q[1], 17, 7, q[2]); }, WOOD, 'wood', q[0] - 16, q[0] + 16); }); }
    return pic(c);
  }

  function iron() {
    var c = cv(360, 140), x = c.getContext('2d'); x.scale(2, 2); seed = 77;
    function plate() { x.beginPath(); x.moveTo(30, 4); x.lineTo(150, 4); x.quadraticCurveTo(160, 4, 163, 14); x.lineTo(177, 58); x.quadraticCurveTo(179, 67, 168, 67); x.lineTo(12, 67); x.quadraticCurveTo(1, 67, 3, 58); x.lineTo(17, 14); x.quadraticCurveTo(20, 4, 30, 4); x.closePath(); }
    var g = x.createLinearGradient(0, 0, 180, 70); g.addColorStop(0, '#8b847b'); g.addColorStop(.35, '#4e4944'); g.addColorStop(1, '#1c1a18'); x.fillStyle = g; plate(); x.fill();
    x.save(); plate(); x.clip();
    for (var row = 0; row < 4; row++) for (var i = 0; i < 9; i++) { var px = 24 + i * 16.5 + (row % 2) * 8 + (row - 1.5) * (i - 4) * 1.7, py = 16 + row * 12.5; x.fillStyle = '#0d0b0a'; x.beginPath(); x.moveTo(px - 6, py); x.lineTo(px, py - 4); x.lineTo(px + 6, py); x.lineTo(px, py + 4); x.closePath(); x.fill(); x.strokeStyle = 'rgba(214,204,190,.55)'; x.lineWidth = .9; x.beginPath(); x.moveTo(px - 6, py + .8); x.lineTo(px, py + 4.8); x.lineTo(px + 6, py + .8); x.stroke(); }
    speck(x, 180, 70, 900, 'rgba(150,84,40,.3)', 'rgba(230,220,206,.14)', 1.6);
    var w = x.createRadialGradient(66, 40, 2, 66, 40, 40); w.addColorStop(0, 'rgba(216,200,178,.4)'); w.addColorStop(1, 'rgba(216,200,178,0)'); x.fillStyle = w; x.fillRect(20, 0, 100, 70); x.restore();
    x.strokeStyle = 'rgba(232,222,206,.6)'; x.lineWidth = 2.4; plate(); x.stroke(); x.save(); x.translate(90, 35.5); x.scale(.93, .87); x.translate(-90, -35.5); x.strokeStyle = 'rgba(8,6,5,.85)'; x.lineWidth = 2; plate(); x.stroke(); x.restore();
    [[27, 10], [153, 10], [13, 59], [167, 59]].forEach(function (q) { var r = x.createRadialGradient(q[0] - 1, q[1] - 1, 0, q[0], q[1], 4.5); r.addColorStop(0, '#e4dbce'); r.addColorStop(1, '#2a2521'); x.fillStyle = r; x.beginPath(); x.arc(q[0], q[1], 4, 0, 7); x.fill(); });
    return pic(c);
  }
  var S = d.things, tools = Object.keys(S).filter(function (p) { return S[p].tool !== 'tablet'; });
  function thing(page, i) {
    var s = S[page];
    return '<div class="' + P + '-thing" data-page="' + e(page) + '" style="--tip:' + [-3, 2, -1.5, 3, 2.5, -2, 1.5, -2.5][i] + 'deg"><button type="button" class="' + P + '-take" aria-expanded="false" aria-label="' + e(d.take + ': ' + s.name) + '"><i aria-hidden="true"></i><img alt="" draggable="false" src="' + tool(s.tool) + '"></button><span class="' + P + '-name">' + link(page) + '</span></div>';
  }
  root.innerHTML = '<div class="' + P + '-top"><span>' + link(d.up) + '</span><span class="' + P + '-title" role="heading" aria-level="1">' + e(d.title) + '</span></div>' +
    '<div class="' + P + '-shop">' +
      '<canvas class="' + P + '-wall" aria-hidden="true"></canvas><i class="' + P + '-dusk" aria-hidden="true"></i><i class="' + P + '-leave" aria-hidden="true"></i><canvas class="' + P + '-wheel" aria-hidden="true"></canvas>' +
      '<canvas class="' + P + '-clay" tabindex="0" role="img" aria-label="' + e(d.clay) + '"></canvas><i class="' + P + '-blaze" aria-hidden="true"></i>' +
      '<div class="' + P + '-rack ' + P + '-left">' + tools.slice(0, 4).map(thing).join('') + '</div><div class="' + P + '-rack ' + P + '-right">' + tools.slice(4).map(function (p, i) { return thing(p, i + 4); }).join('') + '</div>' +
      '<span class="' + P + '-hint" aria-hidden="true">' + e(d.hint) + '</span>' +
      '<button type="button" class="' + P + '-treadle"><b aria-hidden="true"></b><i aria-hidden="true" style="background-image:url(' + iron() + ')"></i><span>' + e(d.treadle) + '</span></button>' +
    '</div>' +
    '<div class="' + P + '-card" hidden></div>' +
    '<div class="' + P + '-front"><div class="' + P + '-rule" role="group" aria-label="' + e(d.rule) + '">' + d.stages.map(function (n, i) {
      return '<div class="' + P + '-col" data-s="' + i + '"><div class="' + P + '-leaf" style="--face:var(--w' + i + ');--long:var(--n' + i + ')">' + (i ? '<i class="' + P + '-hinge" aria-hidden="true"></i>' : '') + '<div class="' + P + '-stage">' + link(n) + '</div></div>' +
        '<div class="' + P + '-under">' + d.enter[i].map(function (p) { return '<div class="' + P + '-thing ' + P + '-tablet" data-page="' + e(p) + '"><button type="button" class="' + P + '-take" aria-expanded="false" aria-label="' + e(d.take + ': ' + p) + '"></button><span class="' + P + '-name">' + link(p) + '</span></div>'; }).join('') + '</div></div>'; }).join('') + '</div></div>' +
    '<div class="' + P + '-say" aria-live="polite"><p>' + d.lines.map(function (l, i) { return '<span data-i="' + i + '">' + words(l.words) + ' </span>'; }).join('') + '</p></div>' +
    '<div class="' + P + '-band"><div class="' + P + '-strap"><span>' + e(d.band) + '</span></div>' +
    '<p class="' + P + '-held">' + d.held.map(function (l) { return '<span>' + e(l.words) + ' </span>'; }).join('') + '</p></div>' +
    '<a class="internal-link ' + P + '-way" data-href="' + e(d.way) + '" href="' + e(d.way) + '" tabindex="-1" aria-hidden="true"></a>';
  function $(c) { return root.querySelector('.' + P + '-' + c); }
  var shop = $('shop'), wall = $('wall'), wheelC = $('wheel'), clayC = $('clay'), dusk = $('dusk'), leave = $('leave'), blaze = $('blaze'), seenLight = [], card = $('card'), treadle = $('treadle');
  var plateEl = root.querySelector('.fpn-treadle i'), rodEl = root.querySelector('.fpn-treadle b'), beat = 0, rule = $('rule'), say = $('say'), spans = say.querySelectorAll('span'), held_ = root.querySelectorAll('.fpn-held span'), cols = root.querySelectorAll('.' + P + '-col');
  var gl = fpnClay(clayC); if (!gl) shop.classList.add(P + '-flat');

  // ================= the form of the clay =================
  var K = 40;
  // H height, R radius at seven heights, wall, mouth (0 closed, 1 open), lean, ragged lip, wet, dry, crack
  var FORM = {
    lump: { H: 142, R: [128, 140, 134, 116, 92, 62, 22], wall: 20, mouth: 0, lean: 0, rag: 0, wet: 1, dry: 0, crack: 0 },
    s: [
      { H: 128, R: [66, 88, 96, 92, 76, 52, 25], wall: 18, mouth: .25, lean: 0, rag: 0, wet: 1.15, dry: 0, crack: 0 },
      { H: 152, R: [72, 104, 124, 134, 139, 142, 148], wall: 15, mouth: 1, lean: 0, rag: 0, wet: 1, dry: 0, crack: 0 },
      { H: 322, R: [88, 94, 84, 74, 70, 76, 98], wall: 12, mouth: 1, lean: 3, rag: 0, wet: 1, dry: 0, crack: 0 },
      { H: 320, R: [86, 122, 145, 142, 108, 66, 86], wall: 13, mouth: 1, lean: 0, rag: 0, wet: .9, dry: 0, crack: 0 },
      { H: 286, R: [92, 128, 138, 118, 92, 72, 90], wall: 7, mouth: 1, lean: 16, rag: 6, wet: .35, dry: .25, crack: 0 },
      { H: 282, R: [90, 126, 138, 120, 92, 70, 88], wall: 7, mouth: 1, lean: 11, rag: 5, wet: 0, dry: 1, crack: 1 }]
  };
  function spline(P7, u) { var x = u * 6, i = Math.min(5, x | 0), f = x - i, a = P7[Math.max(0, i - 1)], b = P7[i], c = P7[i + 1], e2 = P7[Math.min(6, i + 2)]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - e2) * f * f + (3 * b - a - 3 * c + e2) * f * f * f); }
  function formOf(f) { var o = { r: [], H: f.H }; for (var i = 0; i <= K; i++) o.r[i] = spline(f.R, i / K); ['wall', 'mouth', 'lean', 'rag', 'wet', 'dry', 'crack'].forEach(function (k) { o[k] = f[k]; }); return o; }
  var goal = formOf(FORM.s[now]), cur = formOf(FORM.s[now]), vel = { r: [], H: 0 }, hand = { r: [], H: 0 }, marks = [], stamp = 0, stampGoal = 0, fire = 0, fired = 0, lit = 1;
  for (k = 0; k <= K; k++) { vel.r[k] = 0; hand.r[k] = 0; }
  var M = new Float32Array(24), MARKS = ['rib', 'trim', 'spiral', 'cut', 'soak', 'coil', 'foot'], tg = {}, tc = {}, stampA = 0, edge = -1e4;
  MARKS.forEach(function (k2) { tg[k2] = 0; tc[k2] = 0; });
  function mark(y, a) { if (marks.length && Math.abs(marks[marks.length - 1][0] - y) < 11) { marks[marks.length - 1][1] = Math.min(1, marks[marks.length - 1][1] + a * .2); return; } marks.push([y, a]); if (marks.length > 8) marks.shift(); }
  marks = [[cur.H * .24, .4]];
  function want(i) { var v = goal.r[i] + hand.r[i]; return Math.max(i > K - 3 ? 22 : 34, Math.min(172, v)); }
  // the whole wall as one line: up the outside, round the lip, down the inside and across the floor
  var LINE = [], R_ = new Float32Array(41), AO = new Float32Array(41), count = 0;
  for (var q0 = 0; q0 < 80; q0++) LINE.push([0, 0, 0, 0]);
  function at_(a, b, c2, d2) { var p = LINE[count++]; p[0] = a; p[1] = b; p[2] = c2; p[3] = d2; return p; }
  var line = [], pool = [];
  function profile() {
    var H = cur.H, i, r = R_, above = 0, ao = AO; count = 0;
    for (i = 0; i <= K; i++) r[i] = Math.max(16, cur.r[i]);
    for (i = K; i >= 0; i--) { ao[i] = Math.max(.35, 1 - Math.max(0, above - r[i]) / 62) * (.5 + .5 * Math.min(1, i / 4)); above = Math.max(r[i], above - 3.4); }
    at_(r[0] - 9, 0, 0, .3);
    for (i = 0; i <= K; i++) at_(r[i], 2 + (H - 2) * i / K, 0, ao[i]);
    var w = cur.wall, top = r[K], open = Math.max(0, Math.min(1, cur.mouth)), ri = Math.max(1, (top - w) * Math.min(1, open * 1.15));
    var lipW = top - ri, mid = (top + ri) / 2;
    for (i = 1; i <= 7; i++) { var a = i / 8 * Math.PI; at_(mid + Math.cos(a) * lipW / 2, H + Math.sin(a) * Math.min(lipW / 2, 9) * (open > .5 ? 1 : .6), i > 5 ? 1 : 0, 1); }
    var depth = Math.max(0, H - 26) * open;
    for (i = 0; i <= 18; i++) { var y = H - depth * i / 18, u = y / H, rr = r[Math.min(K, Math.round(u * K))] - w; rr = Math.max(1, Math.min(rr, ri + (rr - ri) * Math.min(1, i / 3)) * Math.min(1, open * 1.15)); at_(i === 0 ? ri : rr, y, 1, 1); }
    var floor = LINE[count - 1], fr = floor[0];
    at_(fr * .7, H - depth - 2 + (open < .3 ? 3 : 0), 1, 1); at_(fr * .35, H - depth - 1, 1, 1); at_(0, H - depth, 1, 1);
    return count;
  }

  // ================= painting the room =================
  var W = 0, HH = 0, scale = 1, cx = 0, base = 0, DPR = Math.min(2, window.devicePixelRatio || 1), spin = .6, speed = 0, running = false, lastT = 0, raf = 0, onScreen = true, G = null, dirty = true;
  function paintRoom() {
    wall.width = W * DPR; wall.height = HH * DPR; var x = wall.getContext('2d'); x.scale(DPR, DPR); seed = 41;
    var bench = base - 34 * scale, i, g;
    g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#5a4c3c'); g.addColorStop(.45, '#342b23'); g.addColorStop(1, '#17120e'); x.fillStyle = g; x.fillRect(0, 0, W, HH);
    for (i = 0; i < 260; i++) { var px = R() * W, py = R() * bench, pr = 8 + R() * 60, p = x.createRadialGradient(px, py, 0, px, py, pr); var c = R() < .5 ? '255,228,190' : '0,0,0'; p.addColorStop(0, 'rgba(' + c + ',' + (.02 + R() * .05) + ')'); p.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = p; x.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    speck(x, W, bench, W * bench / 90, 'rgba(255,236,206,.08)', 'rgba(0,0,0,.2)', 1.8);
    // the light of the window laid slantwise on the plaster, with the shadow of its bars
    x.save(); x.filter = 'blur(7px)'; x.fillStyle = 'rgba(255,226,178,.17)';
    var lx = cx - 330 * scale, q = function (a, b, c, d2) { x.beginPath(); x.moveTo(lx + a * scale, b * HH); x.lineTo(lx + (a + c) * scale, (b - .06) * HH); x.lineTo(lx + (a + c + 90) * scale, (b + d2 - .06) * HH); x.lineTo(lx + (a + 90) * scale, (b + d2) * HH); x.fill(); };
    q(-40, .1, 116, .3); q(92, .02, 120, .3); q(52, .45, 116, .27); q(184, .37, 120, .27); x.restore();
    // a crack or two in the old plaster
    for (i = 0; i < 4; i++) { var qx = R() * W, qy = R() * bench * .6; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = .8; x.beginPath(); x.moveTo(qx, qy); for (var j = 0; j < 9; j++) { qx += R() * 14 - 5; qy += R() * 16; x.lineTo(qx, qy); } x.stroke(); }
    // the bench: a thick plank top seen a little from above, then its worn edge
    var edge = HH - 26;
    g = x.createLinearGradient(0, bench, 0, edge); g.addColorStop(0, '#3a2515'); g.addColorStop(1, '#6a4628'); x.fillStyle = g; x.fillRect(0, bench, W, edge - bench);
    function grain(y0, y1, n) { for (var i = 0; i < n; i++) { var y = y0 + R() * (y1 - y0), u = R() * W * 1.2 - W * .2, len = 60 + R() * 340; x.strokeStyle = R() < .66 ? 'rgba(28,13,3,' + (.15 + R() * .35) + ')' : 'rgba(255,208,150,' + (.05 + R() * .12) + ')'; x.lineWidth = .4 + R() * 1.4; x.beginPath(); x.moveTo(u, y); x.bezierCurveTo(u + len * .3, y + R() * 6 - 3, u + len * .7, y + R() * 6 - 3, u + len, y + R() * 4 - 2); x.stroke(); } }
    grain(bench, edge, W * .8);
    x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, bench, W, 2); x.fillStyle = 'rgba(255,214,160,.2)'; x.fillRect(0, bench + 2, W, 1);
    g = x.createLinearGradient(0, edge, 0, HH); g.addColorStop(0, '#7a5331'); g.addColorStop(.2, '#4d311b'); g.addColorStop(1, '#2a180b'); x.fillStyle = g; x.fillRect(0, edge, W, 26); grain(edge, HH, W * .2);
    x.fillStyle = 'rgba(255,224,176,.35)'; x.fillRect(0, edge, W, 1.2);
    // slip and dried clay round the wheel
    for (i = 0; i < 420; i++) { var a = R() * 6.283, rr = (170 + R() * R() * 240) * scale, sx = cx + Math.cos(a) * rr, sy = base + Math.sin(a) * rr * .2; if (sy < bench + 3 || sy > edge - 2) continue; x.fillStyle = 'rgba(' + (R() < .7 ? '176,136,104' : '214,190,156') + ',' + (.12 + R() * .4) + ')'; x.beginPath(); x.ellipse(sx, sy, .8 + R() * R() * 9 * scale, .5 + R() * R() * 3 * scale, R() * .4 - .2, 0, 7); x.fill(); }
    // the window falls across the bench from the left, and the far side goes into the dark
    g = x.createRadialGradient(cx - 260 * scale, base - 90, 20, cx - 160 * scale, base - 60, 520 * scale); g.addColorStop(0, 'rgba(255,224,170,.15)'); g.addColorStop(1, 'rgba(255,224,170,0)'); x.fillStyle = g; x.fillRect(0, 0, W, HH);
    g = x.createRadialGradient(cx - 40, HH * .5, HH * .35, cx, HH * .5, Math.max(W * .62, HH)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, W, HH);
  }
  var discTop = null, discSide = null, soft = null, BW = 0, BX = 0;
  function paintDisc() {
    var rx = 192 * scale, ry = rx * .262, th = 17 * scale, d = Math.ceil(rx * 2 * DPR);
    soft = cv(128, 128); var z = soft.getContext('2d'), g = z.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.6, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); z.fillStyle = g; z.fillRect(0, 0, 128, 128);
    // the face seen from above, with its rings, smears and pin holes: these go round
    discTop = cv(d, d); var x = discTop.getContext('2d'); x.scale(DPR, DPR); x.translate(rx, rx); seed = 5;
    for (var i = 1; i < 9; i++) { x.strokeStyle = i % 2 ? 'rgba(0,0,0,.3)' : 'rgba(255,240,220,.1)'; x.lineWidth = 1.4; x.beginPath(); x.arc(0, 0, rx * i / 9, 0, 7); x.stroke(); }
    for (i = 0; i < 46; i++) { var a = R() * 6.283, r = rx * (.45 + R() * .5); x.strokeStyle = 'rgba(' + (R() < .6 ? '186,146,112' : '40,26,18') + ',' + (.14 + R() * .3) + ')'; x.lineWidth = 2 + R() * 9; x.beginPath(); x.arc(0, 0, r, a, a + .1 + R() * .7); x.stroke(); }
    [0, Math.PI].forEach(function (o) { x.fillStyle = 'rgba(0,0,0,.65)'; x.beginPath(); x.arc(Math.cos(o) * rx * .82, Math.sin(o) * rx * .82, 5 * scale, 0, 7); x.fill(); });
    // the iron body under it
    discSide = cv(Math.ceil((rx * 2 + 4) * DPR), Math.ceil((ry * 2 + th + 4) * DPR)); x = discSide.getContext('2d'); x.scale(DPR, DPR); x.translate(rx + 2, ry + 2);
    var side = x.createLinearGradient(-rx, 0, rx, 0); side.addColorStop(0, '#6d655c'); side.addColorStop(.16, '#a59b8d'); side.addColorStop(.4, '#4b443d'); side.addColorStop(1, '#14110f');
    x.fillStyle = side; x.beginPath(); x.ellipse(0, th, rx, ry, 0, 0, Math.PI); x.ellipse(0, 0, rx, ry, 0, Math.PI, 0, true); x.closePath(); x.fill();
    var top = x.createLinearGradient(-rx, -ry, rx, ry); top.addColorStop(0, '#8d847a'); top.addColorStop(.45, '#57504a'); top.addColorStop(1, '#2a2522');
    x.fillStyle = top; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, 7); x.fill();
  }
  function paintWheel() {
    var x = wheelC.getContext('2d'); x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, BW, HH);
    var ox = cx - BX, rx = 192 * scale, ry = rx * .262, y = base, th = 17 * scale;
    function shade(px, py, sx, sy) { x.drawImage(soft, px - sx, py - sy, sx * 2, sy * 2); }
    shade(ox + 34 * scale, y + th + 12 * scale, rx * 1.22, ry * 1.25);
    x.drawImage(discSide, ox - rx - 2, y - ry - 2, rx * 2 + 4, ry * 2 + th + 4);
    x.save(); x.beginPath(); x.ellipse(ox, y, rx - 1, ry - 1, 0, 0, 7); x.clip();
    x.save(); x.translate(ox, y); x.scale(1, .262); x.rotate(spin); x.drawImage(discTop, -rx, -rx, rx * 2, rx * 2); x.restore();
    var br = cur.r[2] * scale, wide = 0, m; for (m = 0; m <= K; m++) wide = Math.max(wide, cur.r[m]); wide *= scale;
    shade(ox + wide * .55 + cur.H * scale * .12, y - 3, wide * 1.25, wide * .28 + 8);
    shade(ox + 6, y + 2, br * 1.25, br * .36);
    x.fillStyle = 'rgba(150,104,74,' + (.75 * (1 - cur.dry) * (1 - fired)) + ')'; x.beginPath(); x.ellipse(ox, y + 1, br + 9 * scale, (br + 9 * scale) * .262, 0, 0, 7); x.fill();
    x.restore();
    x.strokeStyle = 'rgba(255,238,212,.55)'; x.lineWidth = 1.2; x.beginPath(); x.ellipse(ox, y, rx - .6, ry - .6, 0, .35, 2.9); x.stroke();
  }
  // the room's light: layers painted once and only faded or slid, so a wide screen costs nothing more
  function paintGlow() {
    var k = 1 - lit, y = base - cur.H * scale * .5;
    if (k !== seenLight[0]) { seenLight[0] = k; dusk.style.opacity = k * .9; }
    if (fire !== seenLight[1]) { seenLight[1] = fire; blaze.style.opacity = fire; }
    var gone = edge > -1e3 ? edge / DPR + BX : -1e4;
    if (gone !== seenLight[2]) { seenLight[2] = gone; leave.style.opacity = gone > -1e3 ? 1 : 0; if (gone > -1e3) leave.style.transform = 'translate3d(' + (gone - W * 1.5) + 'px,0,0)'; }
  }
  function paintLights() {
    var y = base - 170 * scale;
    dusk.style.background = 'radial-gradient(circle at ' + cx + 'px ' + y + 'px,rgba(8,3,1,0) ' + 110 * scale + 'px,#080301 ' + Math.max(W * .6, HH * .8) + 'px)';
    blaze.style.background = 'radial-gradient(' + 340 * scale + 'px ' + 88 * scale + 'px at ' + cx + 'px ' + (base + 8) + 'px,rgba(255,126,30,.55),transparent),radial-gradient(' + 520 * scale + 'px ' + 520 * scale + 'px at ' + cx + 'px ' + y + 'px,rgba(255,128,30,.46),rgba(216,66,6,.26) 35%,rgba(120,20,0,0))';
    leave.style.width = (W * 1.5 + 90) + 'px';
    leave.style.background = 'linear-gradient(90deg,rgba(5,3,2,.82) ' + (W * 1.5 - 90) + 'px,rgba(5,3,2,0))';
    seenLight = [];
  }
  function paintClay() {
    if (!gl) return;
    for (var i = 0; i < 8; i++) { var m = marks[i]; M[i * 3] = m ? m[0] : -99; M[i * 3 + 1] = m ? m[1] : 0; }
    gl.draw(LINE, profile(), { H: cur.H, cx: (cx - BX) * DPR, base: (HH - base) * DPR, s: scale * DPR, w: BW * DPR, h: HH * DPR, spin: spin, lean: cur.lean, rag: cur.rag, wet: cur.wet, dry: cur.dry * (1 - fired), crack: cur.crack, fire: fire, fired: fired, speed: speed, stamp: stamp, stampA: stampA, edge: edge, M: M, rib: tc.rib, trim: tc.trim, spiral: tc.spiral, cut: tc.cut, soak: tc.soak, coil: tc.coil, foot: tc.foot });
  }
  function paint() { paintWheel(); paintClay(); paintGlow(); }
  function size() {
    var w = wall.clientWidth, h = wall.clientHeight; if (!w || !h) return;
    if (w === W && h === HH) return;
    W = w; HH = h; var narrow = root.clientWidth <= 760;
    scale = narrow ? Math.min(1, W / 420) * Math.min(1, (HH - 80) / 430) : Math.min(1.5, (HH - 130) / 376, W / 600); cx = W / 2; base = HH - 98 * Math.max(.75, scale);
    BW = Math.round(Math.min(W, 620 * scale)); BX = Math.round(cx - BW / 2);
    [wheelC, clayC].forEach(function (c) { c.width = BW * DPR; c.height = HH * DPR; c.style.left = BX + 'px'; c.style.width = BW + 'px'; });
    paintRoom(); paintDisc(); paintLights(); paint();
  }

  // ================= the wheel turns only while it is wanted =================
  var coast = 0, drive = 0, settle = 0;
  function wake() { if (!running && onScreen) { running = true; lastT = performance.now(); raf = requestAnimationFrame(tick); } }
  function sleep() { running = false; cancelAnimationFrame(raf); }
  function step(dt) {
    var moving = 0, i, soft = G ? 48 : 110, damp = G ? 12.8 : 12.5;
    for (i = 0; i <= K; i++) { var v = want(i) - cur.r[i]; vel.r[i] += (v * soft - vel.r[i] * damp) * dt; cur.r[i] += vel.r[i] * dt; moving = Math.max(moving, Math.abs(v), Math.abs(vel.r[i]) * .1); }
    var th = Math.max(100, Math.min(346, goal.H + hand.H)) - cur.H; vel.H += (th * soft - vel.H * damp) * dt; cur.H += vel.H * dt; moving = Math.max(moving, Math.abs(th), Math.abs(vel.H) * .1);
    ['wall', 'mouth', 'lean', 'rag', 'wet', 'dry', 'crack'].forEach(function (k) { var d2 = goal[k] - cur[k]; cur[k] += d2 * Math.min(1, dt * 5); if (Math.abs(d2) > .02) moving = 1; });
    MARKS.forEach(function (k2) { var q2 = tg[k2] - tc[k2]; tc[k2] += q2 * Math.min(1, dt * (k2 === 'spiral' ? 1.9 : 4.5)); if (Math.abs(q2) > .015) moving = 1; });
    var ds = stampGoal - stamp; stamp += ds * Math.min(1, dt * 9); if (Math.abs(ds) > .02) moving = 1;
    return moving;
  }
  function tick(t2) {
    if (!running) return;
    if (!root.isConnected) { stopShow(); sleep(); return; }
    if (t2 - lastT < 10.5) { raf = requestAnimationFrame(tick); return; }
    var dt = Math.min(.05, Math.max(.001, (t2 - lastT) / 1000)); lastT = t2;
    if (G && G.live) showFrame((t2 - G.t0) / 1000, dt);
    else if (G) speed += (9 - speed) * Math.min(1, dt * 2);
    else { if (drive > t2) speed += (7 - speed) * Math.min(1, dt * 6); else speed *= Math.exp(-dt * .75); if (speed < .12) speed = 0; }
    spin += speed * dt;
    beat += Math.min(speed, 7) * dt * 1.25; var sw = Math.sin(beat) * Math.min(1, speed / 2.5);
    plateEl.style.transform = 'rotateX(' + (36 + sw * 20) + 'deg)'; rodEl.style.transform = 'translateY(' + sw * 6 + 'px)';
    var moving = step(dt);
    paint();
    if (!G && speed === 0 && moving < .25 && !grip) { running = false; return; }
    raf = requestAnimationFrame(tick);
  }
  function spinUp(sec, kick) { if (calm) { cur = formOf({ H: 0, R: [0, 0, 0, 0, 0, 0, 0] }); copy(); paint(); return; } drive = Math.max(drive, performance.now() + sec * 1000); speed = Math.max(speed, kick || 2); wake(); }
  function copy() { cur.r = goal.r.map(function (v, i) { return want(i); }); cur.H = Math.max(100, Math.min(346, goal.H + hand.H)); ['wall', 'mouth', 'lean', 'rag', 'wet', 'dry', 'crack'].forEach(function (k) { cur[k] = goal[k]; }); stamp = stampGoal; MARKS.forEach(function (k2) { tc[k2] = tg[k2]; }); }

  // ================= sound =================
  var snd = KPiece.sound, ringing = [];
  function hit(o) {
    if (!snd || !snd.on) return;
    var n2 = performance.now() / 1000, a = n2 + (o.at || 0), b = a + (o.attack || .002) + (o.decay || .05), p = .93 + Math.random() * .14;
    ringing = ringing.filter(function (v) { return v[1] > n2; });
    if (!o.keep && ringing.filter(function (v) { return v[0] < b && v[1] > a; }).length >= 10) return;
    ringing.push([a, b]); o.f *= p; if (o.to) o.to *= p; o.gain *= 3.2 * (.8 + Math.random() * .4);
    snd.hit(o);
  }
  function rub(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function ring(at, f, gain, decay, to) { hit({ at: at, f: f, gain: gain, decay: decay, to: to }); }
  var NOTE = [1180, 1040, 930, 850, 790, 720];
  function wood(i, at, g) { var f = NOTE[i % 6]; rub(at, f, 5, .3 * g, .026); ring(at, f * .43, .07 * g, .035, f * .36); rub(at, f * 3.1, 3, .06 * g, .008); }
  function brass(i, at, g) { rub(at, 3900 - i * 140, 4, .08 * g, .01); ring(at, 2650 - i * 110, .018 * g, .05); }
  var lastSlip = 0, lastRumble = 0;
  function slip(g, at) { rub(at || 0, 780, 2.4, .09 * g, .14, 'bandpass', 320, .025); rub((at || 0) + .03, 2500, 5, .02 * g, .07, 'bandpass', 1300, .02); }
  function rumble(at, sec, g, atk) { rub(at, 105, .7, .16 * g, sec, 'lowpass', 80, atk || .12); ring(at, 52, .03 * g, sec, 47); }
  function knock(at, g) { ring(at, 130, .13 * g, .12, 70); rub(at, 900, 3, .12 * g, .03); ring(at + .02, 1900, .012 * g, .12); }
  var SOUND = {
    lump: function () { ring(0, 95, .2, .16, 55); rub(0, 260, 1, .2, .11, 'lowpass'); slip(.8, .1); },
    calipers: function () { ring(0, 3100, .03, .25); ring(.09, 2870, .025, .3); brass(1, .09, 1.4); },
    rib: function () { rub(0, 620, 1.6, .12, .45, 'bandpass', 1250, .12); wood(2, 0, .5); },
    scraper: function () { rub(0, 2600, 6, .09, .42, 'bandpass', 1500, .08); rub(.1, 4800, 8, .03, .3, 'bandpass', 3000, .06); },
    stamp: function () { knock(0, 1); ring(.01, 190, .12, .1, 90); slip(.6, .16); },
    needle: function () { rub(0, 4200, 9, .05, .55, 'bandpass', 3300, .1); },
    sponge: function () { slip(1.1, 0); slip(1, .22); rub(.3, 1600, 1.4, .05, .25, 'bandpass', 500, .03); },
    wire: function () { ring(0, 1500, .05, .3, 1460); rub(.04, 500, 2, .14, .3, 'bandpass', 190, .08); },
    tablet: function () { knock(0, .8); rub(.04, 340, 1, .1, .1, 'lowpass'); }
  };

  // ================= the statement and the rule =================
  function set(n, moving) {
    root.classList.toggle(P + '-end', n === N - 1);
    d.lines.forEach(function (l, i) {
      var on = l.at <= n && !(l.until != null && n >= l.until), el = spans[i];
      el.className = !on ? P + '-off' : l.at === n ? P + '-new' : '';
      if (on && moving && l.at === n && !calm) { void el.offsetWidth; el.classList.add(P + '-in'); }
    });
    d.held.forEach(function (l, i) { held_[i].className = l.lost != null && n >= l.lost ? P + '-pale' : ''; });
  }
  function go(n, moving) {
    now = Math.max(0, Math.min(N - 1, n)); set(now, moving);
    cols.forEach(function (c, i) { c.classList.toggle(P + '-now', i === now); var a = c.querySelector('.' + P + '-stage a'); if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  function leafTo(n) {
    var was = root.querySelector('.' + P + '-col.' + P + '-now'); if (was === cols[n]) return;
    if (was) { was.classList.remove(P + '-now'); was.querySelector('.' + P + '-stage a').removeAttribute('aria-current'); }
    now = n; cols[n].classList.add(P + '-now'); cols[n].querySelector('.' + P + '-stage a').setAttribute('aria-current', 'step');
  }
  // the pot of that stage; what the hand did stays, fainter, under the new form
  function throwTo(n) {
    goal = formOf(FORM.s[n]); MARKS.forEach(function (k2) { tg[k2] *= .35; }); hand.H *= .35; for (var i = 0; i <= K; i++) hand.r[i] *= .4; stampGoal *= .8;
    if (n === N - 1) { if (calm) copy(); else { drive = 0; speed = Math.min(speed, 2.5); } } else spinUp(1.3, 4);
    if (calm) { copy(); paint(); } else wake();
  }
  function move(n) {
    if (n < 0 || n >= N || G) return;
    var first = !rule.classList.contains(P + '-open'), from = now;
    rule.classList.add(P + '-open');
    if (first && !calm) for (var i = 0; i < N; i++) { brass(i, .02 + i * .03, .8); wood(i, .34 + i * .022, .45); }
    putDown(true);
    if (n !== now) {
      for (var k = 1, far = Math.abs(n - from), way = n > from ? 1 : -1; k <= far; k++) wood(from + way * k, (k - 1) * .045, k === far ? 1 : .45);
      brass(n, far * .045, 1);
      go(n, true); throwTo(n);
      if (n < N - 1) { rumble(.05, 1.4, .8); slip(.9, .2); }
      if (!calm && d.lines.some(function (l) { return l.at === n; })) rub(.34, 620, .7, .18, .04, 'lowpass');
    } else if (!first) wood(n, 0, .6);
  }
  function under(ev) { for (var i = 0; i < N; i++) { var b = cols[i].firstChild.getBoundingClientRect(); if (ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top - 12 && ev.clientY <= b.bottom + 12) return i; } return -1; }
  var held = false;
  rule.addEventListener('pointerdown', function (ev) { if (ev.target.closest('a,button') || ev.button) return; var i = under(ev); if (i < 0) return; held = true; try { rule.setPointerCapture(ev.pointerId); } catch (z) {} move(i); });
  rule.addEventListener('pointermove', function (ev) { if (!held) return; var i = under(ev); if (i >= 0) move(i); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { rule.addEventListener(k, function () { held = false; }); });
  rule.addEventListener('focusin', function (ev) { var c = ev.target.closest('.' + P + '-col'); if (c && ev.target.closest('.' + P + '-stage') && ev.target.matches(':focus-visible')) move(+c.getAttribute('data-s')); });
  rule.addEventListener('keydown', function (ev) {
    var k = ev.key, c = ev.target.closest('.' + P + '-col'), at = c ? +c.getAttribute('data-s') : now;
    var n = k === 'ArrowRight' || k === 'ArrowDown' ? at + 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? at - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : null;
    if (n == null || n < 0 || n >= N) return;
    ev.preventDefault(); ev.stopPropagation(); cols[n].querySelector('.' + P + '-stage a').focus({ preventScroll: true }); move(n);
  });

  // ================= the hand in the clay =================
  var grip = null;
  function where(ev) {
    var b = wall.getBoundingClientRect(), x = (ev.clientX - b.left - cx) / scale, y = (base - (ev.clientY - b.top)) / scale / .965;
    var u = y / cur.H, r = cur.r[Math.max(0, Math.min(K, Math.round(u * K)))];
    return { x: x, y: y, u: u, r: r, on: u > -.06 && u < 1.16 && Math.abs(x) < r + 46 };
  }
  function push(u, dr, width) {
    for (var i = 0; i <= K; i++) { var q = (i / K - u) / width, w = Math.exp(-q * q) * Math.min(1, .35 + i / 6); hand.r[i] = Math.max(34 - goal.r[i], Math.min(172 - goal.r[i], hand.r[i] + dr * w)); if (i > K - 3) hand.r[i] = Math.max(22 - goal.r[i], hand.r[i]); }
  }
  // the wall is soft but it holds together: no step between one height and the next can be sharp
  function ease() {
    for (var n = 0; n < 2; n++) for (var i = 1; i < K; i++) { var a = goal.r[i - 1] + hand.r[i - 1], b = goal.r[i] + hand.r[i], c = goal.r[i + 1] + hand.r[i + 1], bend = b - (a + c) / 2; if (Math.abs(bend) > 2.4) hand.r[i] -= (bend - (bend > 0 ? 2.4 : -2.4)) * .7; }
  }
  clayC.addEventListener('pointerdown', function (ev) {
    if (G || ev.button) return; var q = where(ev); if (!q.on) return;
    ev.preventDefault(); try { clayC.setPointerCapture(ev.pointerId); } catch (z) {}
    if (cur.dry > .6 && now === N - 1) { knock(0, .5); return; }   // bone dry: it only knocks
    var u = Math.max(0, Math.min(1, q.u)), side = q.x < 0 ? -1 : 1;
    grip = { id: ev.pointerId, x: q.x, y: q.y, u: u, side: side, mode: null, sx: ev.clientX, sy: ev.clientY, H: hand.H };
    push(u, -9, .12); ease(); mark(u * cur.H, .55);
    for (var i = Math.max(0, Math.round(u * K) - 4); i <= Math.min(K, Math.round(u * K) + 4); i++) vel.r[i] -= 46 * Math.exp(-Math.pow((i - u * K) / 2.5, 2));
    clayC.classList.add(P + '-grip'); shop.classList.add(P + '-touched'); hint(1);
    slip(1.3); rumble(0, 1.2, .9); lastRumble = performance.now();
    spinUp(1.5, 3.5);
  });
  clayC.addEventListener('pointermove', function (ev) {
    if (!grip) { var h = where(ev); clayC.style.cursor = h.on && !G ? 'grab' : 'default'; return; }
    var q = where(ev), mx = (q.x - grip.x) * grip.side, my = q.y - grip.y, far = Math.abs(ev.clientX - grip.sx) + Math.abs(ev.clientY - grip.sy);
    if (!grip.mode && far > 6) grip.mode = 1;
    grip.u = Math.max(0, Math.min(1, q.u));
    push(grip.u, mx * .85, .15); ease();
    if (Math.abs(my) > Math.abs(mx) * .8) { hand.H = Math.max(100 - goal.H, Math.min(346 - goal.H, hand.H + my * .85)); if (my > 0) push(grip.u, -my * .12, .3); else push(.45, -my * .14, .35); }
    if (grip.u > .86 && mx < -1) goal.mouth = Math.max(.25, goal.mouth + mx * .006); else if (grip.u > .86 && mx > 0) goal.mouth = Math.min(1, goal.mouth + mx * .012);
    grip.x = q.x; grip.y = q.y;
    var t2 = performance.now();
    if (Math.hypot(mx, my) > 2) { mark(grip.u * cur.H, .3); if (t2 - lastSlip > 120) { lastSlip = t2; slip(.55 + Math.min(.6, Math.hypot(mx, my) / 20)); } }
    if (t2 - lastRumble > 900) { lastRumble = t2; rumble(0, 1.2, .7); }
    if (calm) { copy(); paint(); } else spinUp(1.2, 3);
  });
  function release() { if (grip) { grip = null; clayC.classList.remove(P + '-grip'); slip(.5); if (!calm) wake(); } }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { clayC.addEventListener(k, release); });
  clayC.addEventListener('touchstart', function (ev) { var t2 = ev.touches[0]; if (t2 && !G && where(t2).on) ev.preventDefault(); }, { passive: false });
  clayC.addEventListener('keydown', function (ev) {
    var k = ev.key, dr = k === 'ArrowRight' ? 10 : k === 'ArrowLeft' ? -10 : 0, dh = k === 'ArrowUp' ? 14 : k === 'ArrowDown' ? -14 : 0;
    if (G || (!dr && !dh)) return; ev.preventDefault(); ev.stopPropagation();
    if (dr) { push(.45, dr, .22); ease(); mark(cur.H * .45, .5); } else hand.H = Math.max(100 - goal.H, Math.min(346 - goal.H, hand.H + dh));
    slip(1); if (calm) { copy(); paint(); } else spinUp(1.2, 3.5);
  });

  // ================= taking up a thing =================
  var taken = null, later = [], step_ = 0, hintEl = null;
  function hint(n) { if (n <= step_) return; step_ = n; hintEl = hintEl || $('hint'); hintEl.textContent = n === 1 ? d.hint2 : ''; }
  var DO = {   // each thing does its own plain thing to the clay
    lump: function () { tg.coil = 1; push(.16, 34, .11); hand.H -= 10; },
    calipers: function () { tg.foot = 1; [34, 34, 30, 16, 4].forEach(function (a, i) { hand.r[i] = Math.min(172 - goal.r[i], hand.r[i] + a); }); },
    rib: function () { tg.rib = 1; for (var n = 0; n < 8; n++) { var h = hand.r.slice(); for (var i = 1; i < K; i++) hand.r[i] = (h[i - 1] + h[i] + h[i + 1]) / 3; } marks = []; },
    scraper: function () { tg.trim = 1; push(.6, -16, .09); },
    stamp: function () { stampGoal = 1; stampA = -spin; push(.43, 5, .12); },
    needle: function () { tg.spiral = 1; },
    sponge: function () { tg.soak = 1; push(1, 34, .1); goal.wet = 1.5; goal.dry = 0; },
    wire: function () { tg.cut = 1; [-20, -12, -3].forEach(function (a, i) { hand.r[i] += a; }); },
    'Formation and growing up': function () { push(1, 44, .22); push(.8, 18, .2); goal.mouth = 1; hand.H -= 26; },
    'Meaning, loss and death': function () { goal.dry = .9; goal.wet = 0; goal.crack = .7; }
  };
  // where the thing works: [height fraction at the start, at the end, how far in from the wall, turn]
  var AT = { lump: [.16, .16, 0, 0], calipers: [.04, .09, 0, 0], rib: [.2, .76, -6, 22], scraper: [.6, .6, -6, -12], stamp: [.43, .43, -40, 0], needle: [.62, .2, -10, 58], sponge: [1.02, .78, -8, 16], wire: [.03, .03, -30, 0] };
  function travel(el, tool) {
    var img = el.querySelector('img'), at = AT[tool]; if (!img || !img.animate || !at) return;
    var a = img.getBoundingClientRect(), b = shop.getBoundingClientRect(), midX = a.left + a.width / 2, midY = a.top + a.height / 2, side = root.clientWidth > 760 && midX < b.left + cx ? -1 : (midX < b.left + cx ? -1 : 1);
    function spot(f, jit) { var r = (cur.r[Math.max(0, Math.min(K, Math.round(f * K)))] + (tool === 'calipers' ? 20 : 0)) * scale; var x = tool === 'stamp' ? 0 : side * (r + at[2] * scale); return 'translate(' + (b.left + cx + x + (jit || 0) - midX) + 'px,' + (b.top + base - cur.H * scale * f - midY) + 'px)'; }
    var rot = ' rotate(' + (-side * at[3]) + 'deg)', big = ' scale(1.25)';
    var k = [{ transform: 'none', offset: 0 }, { transform: spot(at[0]) + rot + big, offset: .24 }];
    for (var i = 1; i <= 6; i++) { var f = at[0] + (at[1] - at[0]) * i / 6, j = tool === 'stamp' ? 0 : (i % 2 ? 7 : -3); if (tool === 'wire') j = side * (i * 15 - 30); k.push({ transform: spot(f, j) + rot + (tool === 'stamp' ? (i > 1 && i < 5 ? ' scale(.95)' : big) : big), offset: .24 + i * .085 }); }
    k.push({ transform: 'none', offset: 1 });
    el.classList.add(P + '-away'); img.animate(k, { duration: 2300, easing: 'ease-in-out' }).onfinish = function () { el.classList.remove(P + '-away'); };
  }
  function putDown(quiet) {
    later.forEach(clearTimeout); later = [];
    root.querySelectorAll('.' + P + '-thing img').forEach(function (im) { if (im.getAnimations) im.getAnimations().forEach(function (a) { a.cancel(); }); im.closest('.' + P + '-thing').classList.remove(P + '-away'); });
    if (!taken) return; var el = taken; taken = null; el.classList.remove(P + '-on'); el.querySelector('button').setAttribute('aria-expanded', 'false'); card.hidden = true; if (!quiet) wood(3, 0, .4);
  }
  function take(el) {
    if (G) return;
    if (taken === el) { putDown(); return; }
    putDown(true);
    var page = el.getAttribute('data-page'), s = S[page]; taken = el; el.classList.add(P + '-on'); el.querySelector('button').setAttribute('aria-expanded', 'true');
    card.innerHTML = '<div class="' + P + '-slab"><div class="' + P + '-head">' + e(page) + '</div>' + s.words.map(function (w) { return '<p>' + e(w) + '</p>'; }).join('') + '<button type="button" class="' + P + '-down" aria-label="' + e(d.down) + '">×</button></div>';
    card.querySelector('.' + P + '-down').addEventListener('click', function () { var b = el.querySelector('button'); putDown(); b.focus({ preventScroll: true }); });
    shop.classList.add(P + '-touched'); hint(2);
    function touch() {
      (SOUND[s.tool] || SOUND.tablet)();
      if (cur.dry > .6) { goal = formOf(FORM.s[now === N - 1 ? 3 : now]); if (now === N - 1) { go(3, false); goal = formOf(FORM.s[3]); } }
      (DO[s.tool] || DO[page])(); ease();
      if (calm) { copy(); paint(); return; }
      spinUp(s.tool === 'stamp' || page === d.way ? .1 : 1.5, s.tool === 'stamp' ? .12 : page === d.way ? 1 : 3);
      if (s.tool === 'stamp') { speed = 0; drive = 0; stampA = -spin; wake(); }
    }
    if (calm) { touch(); card.hidden = false; return; }
    travel(el, s.tool);
    later.push(setTimeout(touch, s.tool === 'tablet' ? 120 : 560), setTimeout(function () { card.hidden = false; }, s.tool === 'tablet' ? 700 : 2150));
  }
  root.querySelectorAll('.' + P + '-take').forEach(function (b) { b.addEventListener('click', function () { take(b.parentNode); }); });
  root.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && taken && !G) { ev.preventDefault(); ev.stopPropagation(); var b = taken.querySelector('button'); putDown(); b.focus({ preventScroll: true }); } });

  // ================= the life through the wheel and the kiln =================
  var LIFE = 2.2, EACH = 1.9, T_STOP = LIFE + 5 * EACH, T_REST = 20.3, T_END = 22;
  function ramp(x, a, b) { var u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
  function showSound() {
    var later_ = G.sounds, keep_ = hit, hit_ = function (s) { later_.push(s); };
    var o = function (at, f, q, gain, decay, type, to, attack) { hit_({ keep: 1, noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); };
    var i;
    for (i = 0; i < 8; i++) o(.1 + i * 1.45, 100 + i * 3, .7, .12, 2, 'lowpass', 75, i ? .4 : .9);
    o(11.7, 100, .7, .09, 3, 'lowpass', 55, .2); o(14.6, 80, .7, .05, 3, 'lowpass', 45, .3); o(17.2, 70, .7, .025, 2.4, 'lowpass', 40, .3);
    for (i = 1; i < 17; i++) o(.9 + i * .66 + i * i * .022, 900, 3, .06 * (1 - i / 18), .03);   // the treadle, slowing
        o(13.4, 200, .6, .22, 3.2, 'lowpass', 330, 1.5); o(14, 500, .8, .06, 2.6, 'bandpass', 380, 1.1);
    [16.1, 17, 17.8, 18.4].forEach(function (at, j) { for (var q = 0; q < 3; q++) hit_({ keep: 1, at: at + q * .13 + q * q * .03, f: [3300, 4100, 2900][q] - j * 220, gain: .013, decay: .1 }); });
    o(18.7, 3600, 6, .09, .05, 'bandpass'); o(19, 2900, 6, .06, .04, 'bandpass'); o(19.45, 2300, 6, .05, .04, 'bandpass');   // the crack runs
    [[1175, .05, 1.3], [2710, .022, 1], [4230, .008, .6], [590, .012, 1.2]].forEach(function (p) { hit_({ keep: 1, at: 20.3, f: p[0], gain: p[1], decay: p[2] }); });
  }
  function showFrame(x, dt) {
    for (var two = 0; two < 2 && G.sounds.length && G.sounds[0].at < x + .6; two++) { var snd_ = G.sounds.shift(); snd_.at = Math.max(0, snd_.at - x); hit(snd_); }
    if (G.wait && !--G.wait) leafTo(G.leaf);
    if (x > G.cue) { var c_ = G.cue; G.cue = c_ < LIFE ? LIFE : c_ + EACH < T_STOP + .1 ? c_ + EACH : 99; if (c_ < T_STOP - .1) { slip(1); if (c_ >= LIFE) wood(Math.round((c_ - LIFE) / EACH), 0, .7); } else wood(5, 0, .8); }
    if (x < LIFE) { if (G.at !== 'lump') { G.at = 'lump'; goal = formOf(FORM.lump); } speed += (9 - speed) * Math.min(1, dt * 3); }
    else if (x < T_STOP) { var n = Math.min(4, Math.floor((x - LIFE) / EACH)); if (G.at !== n) { G.at = n; goal = formOf(FORM.s[n]); G.leaf = n; G.wait = 2; } speed += (7.6 - n * .8 - speed) * Math.min(1, dt * 2); }
    else {
      if (G.at !== 5) {   // the last leaf: the wheel begins its long slowing, to rest with the crack toward the reader
        G.at = 5; goal = formOf(FORM.s[5]); goal.crack = 0; goal.dry = .8; G.leaf = 5; G.wait = 2; G.from = spin; var TT = T_REST - T_STOP, rest = spin + Math.max(speed, 4) * TT / 3; G.to = Math.ceil((rest - .25) / 6.2832) * 6.2832 + .25; }
      var u = Math.min(1, (x - T_STOP) / (T_REST - T_STOP)), s2 = G.from + (G.to - G.from) * (1 - Math.pow(1 - u, 3)); speed = u < 1 ? Math.max(0, s2 - spin) / Math.max(dt, .001) : 0; spin = s2 - speed * dt;
      // the fire comes up, holds, and goes down by three steps to the glaze
      lit = 1 - ramp(x, 12.9, 14.2) + ramp(x, 16.2, 18.6) * .92;
      fire = ramp(x, 13.3, 14.9) - .34 * ramp(x, 16, 16.45) - .28 * ramp(x, 16.9, 17.35) - .2 * ramp(x, 17.7, 18.1) - .18 * ramp(x, 18.25, 18.65);
      fire = Math.max(0, fire);
      if (x > 15) { fired = 1; cur.dry = goal.dry = 0; cur.wet = goal.wet = 0; }
      if (x > 18.6) { goal.crack = 1; cur.crack = .3 * ramp(x, 18.65, 18.8) + .3 * ramp(x, 18.98, 19.12) + .4 * ramp(x, 19.42, 19.75); } else if (x > 15) cur.crack = goal.crack = 0;
      if (x > 20.4) edge = (cx - 330 * scale + 620 * scale * ramp(x, 20.4, 21.7)) * DPR;
    }
    if (x >= T_END) openPage();
  }
  function begin() {
    if (G) return;
    putDown(true); release(); if (snd) snd.stop(); ringing = [];
    if (calm) { openPage(); return; }
    G = { t0: performance.now(), at: null, was: now, keep: { r: hand.r.slice(), H: hand.H, marks: marks.slice(), stamp: stampGoal, t: Object.assign({}, tg) }, opened: false, timer: 0, sounds: [], cue: .5 };
    for (var i = 0; i <= K; i++) hand.r[i] *= .25; hand.H = 0;
    var g_ = G; treadle.classList.add(P + '-down');
    setTimeout(function () { treadle.classList.remove(P + '-down'); }, 340);
    document.addEventListener('keydown', esc, true);
    G.timer = setTimeout(openPage, T_END * 1000 + 9000);   // only if no frame ever comes
    speed = Math.max(speed, 3); onScreen = true;
    // each in its own frame: the sound, the dimming, the straightening of the rule, the framing of wheel and rule
    var jobs = [function () {}, function () { knock(0, 1.3); knock(.32, .7); }, function () { showSound(); g_.sounds.sort(function (a2, b2) { return a2.at - b2.at; }); },
      function () { root.classList.add(P + '-running'); },
      function () { MARKS.forEach(function (k2) { tg[k2] *= .3; }); hint(2); },
      function () { rule.classList.add(P + '-open'); },
      frame_,
      function () { g_.t0 = performance.now(); g_.live = true; clearTimeout(g_.timer); g_.timer = setTimeout(openPage, T_END * 1000 + 800); if (!running) wake(); }];
    (function next() { if (G !== g_) return; var job = jobs.shift(); if (job) { job(); requestAnimationFrame(function () { requestAnimationFrame(next); }); } })();
  }
  function frame_() {
    var a = shop.getBoundingClientRect(), z = rule.getBoundingClientRect(), box = root.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    var view = box && box !== document.body && box !== document.documentElement ? box : null, vt = 0, vb = window.innerHeight || 800;
    if (view) { var v = view.getBoundingClientRect(); vt = Math.max(0, v.top); vb = Math.min(vb, v.bottom); }
    else { var bar = document.elementFromPoint((window.innerWidth || 800) / 2, 4); while (bar && bar !== document.body) { var cs = getComputedStyle(bar); if (cs.position === 'fixed' || cs.position === 'sticky') { vt = Math.max(0, bar.getBoundingClientRect().bottom); break; } bar = bar.parentElement; } }
    var tall = z.bottom - a.top, dy = tall <= vb - vt ? a.top - (vt + (vb - vt - tall) / 2) : z.bottom - vb + 4;
    if (a.top < vt - 4 || (z.bottom > vb + 4 && Math.abs(dy) > 8)) (view || window).scrollBy({ top: dy, behavior: 'smooth' });
  }
  function stopShow(silent) {
    var g = G; if (!g) return; G = null; clearTimeout(g.timer); document.removeEventListener('keydown', esc, true);
    root.classList.remove(P + '-running'); treadle.classList.remove(P + '-down'); if (snd && !g.opened) snd.stop(); ringing = [];
    fire = 0; fired = 0; lit = 1; edge = -1e4; speed = 0; MARKS.forEach(function (k2) { tg[k2] = g.keep.t[k2]; }); drive = 0; rule.classList.add(P + '-open');
    hand.r = g.keep.r; hand.H = g.keep.H; marks = g.keep.marks; stampGoal = g.keep.stamp; go(g.was, false); goal = formOf(FORM.s[g.was]); copy(); for (var i = 0; i <= K; i++) vel.r[i] = 0; vel.H = 0;
    paint();
  }
  function esc(ev) { if (ev.key === 'Escape' && G) { ev.preventDefault(); ev.stopPropagation(); stopShow(); } }
  function openPage() {
    if (G) { if (G.opened) return; G.opened = true; clearTimeout(G.timer); if (!root.isConnected || !root.offsetWidth) { stopShow(); return; } }
    $('way').click();
    if (G) { var g = G; setTimeout(function () { if (G === g) stopShow(); }, 700); }
  }
  ['pointerenter', 'pointerdown', 'focus'].forEach(function (k2) { treadle.addEventListener(k2, function () { if (snd && snd.on) snd.warm(); }); });
  treadle.addEventListener('click', function () { if (G) return; begin(); });

  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link');
    if (a && a.getAttribute('data-href') && window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); }
  });
  function measure() {
    say.style.minHeight = ''; var h = 0;
    for (var i = 0; i < N; i++) { set(i); h = Math.max(h, say.offsetHeight); }
    set(now); if (h) say.style.minHeight = h + 'px';
  }
  // wider than the reading column: it takes the width of the pane, up to 1100, and stays centred
  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var big = view.clientWidth >= 1500 && view.clientHeight >= 1050;
    root.classList.toggle(P + '-big', big);
    var w = Math.floor(Math.max(col.clientWidth, Math.min(big ? 1560 : 1100, view.clientWidth - 24)));
    root.style.width = w + 'px'; root.style.maxWidth = 'none';
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + 'px';
  }
  var seen = 0, watched = false;
  function fit() {
    widen(); var w = Math.round(root.clientWidth); if (w && w !== seen) { seen = w; measure(); }
    size();
    var view = root.closest('.markdown-preview-view');
    if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(fit).observe(view); }
  }
  go(now); if (window.ResizeObserver) new ResizeObserver(fit).observe(root); fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { seen = 0; fit(); });
  // scrolling never starts, stops or changes anything seen: what goes off screen is left already at rest
  if (window.IntersectionObserver) new IntersectionObserver(function (en) {
    onScreen = en[en.length - 1].isIntersecting;
    if (!onScreen) { if (G) { if (!root.offsetWidth) stopShow(); } else if (running) { sleep(); drive = 0; speed = 0; copy(); for (var i = 0; i <= K; i++) vel.r[i] = 0; vel.H = 0; paint(); } }
  }, { threshold: 0 }).observe(shop);
  window.addEventListener('pagehide', function () { stopShow(); sleep(); });
  window.addEventListener('pageshow', function () { if (root.isConnected) { stopShow(); paint(); } });
  if (snd) snd.toggle(root);
  // for the proof pictures only
  if (d.show) {
    sleep(); size();
    if (d.show.take) { var el = [].filter.call(root.querySelectorAll('.fpn-thing'), function (x) { return x.getAttribute('data-page') === d.show.take; })[0]; var c0 = calm; calm = true; take(el); calm = c0; }
  }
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

/* field-reality: the sounding plate. A brass plate strewn with sand stands on a slate bench under one lamp,
   and the twelve subjects are engraved on the rail beside it. Sand drawn by hand holds any shape until the bow
   moves the plate; then it can rest only where the plate is still. A name asks the plate for its own figure,
   and pressed again goes in. One switch sweeps every tone and opens a page.
   d.title, d.first, d.way, d.plate:[{name, words, m, n, s, hz}]. */

/* the standing wave of a square plate: cos(n pi x) cos(m pi y) + s cos(m pi x) cos(n pi y), x and y from 0 to 1 */
var realityWave = {
  at: function (M, x, y) { var a = Math.PI * M.n, b = Math.PI * M.m; return Math.cos(a * x) * Math.cos(b * y) + M.s * Math.cos(b * x) * Math.cos(a * y); },
  // walk a grain downhill onto the nearest nodal line
  settle: function (M, x, y, turns) {
    var a = Math.PI * M.n, b = Math.PI * M.m, far = .34 / (M.m + M.n);
    for (var i = 0; i < turns; i++) {
      var cax = Math.cos(a * x), cbx = Math.cos(b * x), cay = Math.cos(a * y), cby = Math.cos(b * y), u = cax * cby + M.s * cbx * cay;
      var gx = -a * Math.sin(a * x) * cby - M.s * b * Math.sin(b * x) * cay, gy = -b * cax * Math.sin(b * y) - M.s * a * cbx * Math.sin(a * y), g = gx * gx + gy * gy + 4;
      var dx = -u * gx / g, dy = -u * gy / g, l = Math.sqrt(dx * dx + dy * dy);
      if (l > far) { dx *= far / l; dy *= far / l; }
      x = Math.min(1, Math.max(0, x + dx)); y = Math.min(1, Math.max(0, y + dy));
    }
    return [x, y];
  }
};

KPiece.kinds["field-reality"] = function (root, d, t) {
  var P = "kpc-field-reality", e = t.esc, S = d.plate, calm = t.calm || matchMedia("(prefers-reduced-motion:reduce)").matches;
  var LAST = { m: 5, n: 3, s: 1 };   // the quiet figure the sweep leaves behind
  function link(page, text, cls) { return '<a class="internal-link ' + P + "-" + cls + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text) + "</a>"; }
  root.innerHTML = '<div class="' + P + '-lab"><div class="' + P + '-bed" aria-hidden="true"><canvas class="' + P + '-slate"></canvas></div>' +
    '<p class="' + P + '-title">' + e(d.title) + "</p>" +
    '<div class="' + P + '-card" aria-live="polite"></div>' +
    '<div class="' + P + '-left"><div class="' + P + '-stage"><canvas class="' + P + '-ghost" aria-hidden="true"></canvas><canvas class="' + P + '-base" aria-hidden="true"></canvas><canvas class="' + P + '-wave" aria-hidden="true"></canvas><div class="' + P + '-gleam" aria-hidden="true"><i></i></div><canvas class="' + P + '-sand" role="img" aria-label="A brass plate strewn with sand"></canvas><canvas class="' + P + '-clamp" aria-hidden="true"></canvas><canvas class="' + P + '-bow" aria-hidden="true"></canvas></div>' +
    '<button type="button" class="' + P + '-switch"><span class="' + P + '-knife" aria-hidden="true"><canvas class="' + P + '-slab"></canvas><canvas class="' + P + '-blade"></canvas><canvas class="' + P + '-jaws"></canvas></span><span class="' + P + '-label">Sweep every tone</span></button></div>' +
    '<ol class="' + P + '-freq" aria-label="Frequency rail">' + S.map(function (s, i) {
      return '<li><a class="internal-link ' + P + '-mark" data-i="' + i + '" data-href="' + e(s.name) + '" href="' + e(s.name) + '"><span>' + e(s.name) + "</span><small>" + Math.round(s.hz) + " Hz</small></a></li>"; }).join("") + "</ol>" +
    link(d.way, d.way, "way") + "</div>";
  function $(c) { return root.querySelector("." + P + "-" + c); }
  var lab = $("lab"), stage = $("stage"), base = $("base"), sand = $("sand"), clamp = $("clamp"), bow = $("bow"), card = $("card"), sw = $("switch"), way = $("way"),
    slate = $("slate"), ghost = $("ghost"), gleam = $("gleam"), waveC = $("wave");
  way.setAttribute("tabindex", "-1"); way.setAttribute("aria-hidden", "true");
  var marks = [].slice.call(root.querySelectorAll("." + P + "-mark"));

  // ---- where things stand on the stage ----
  var W = 0, H = 0, K = 1, PW, PH, CX, Y0, TH, PER = .42, img = null, px32 = null, gs = 2, PADX = 0, PADY = 0;
  function proj(u, v, z) { var w = 1 + PER * (1 - v); return [CX + (u - .5) * PW / w, Y0 + PH * v / w - (z || 0) / w]; }
  function unproj(x, y) { var tt = (y - Y0) / PH, v = tt * (1 + PER) / (1 + tt * PER); return [.5 + (x - CX) * (1 + PER * (1 - v)) / PW, v]; }

  // ---- the sand ----
  var N = 10000, ALL = 10000, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N), VZ = new Float32Array(N), TONE = new Uint8Array(N);
  var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function sprinkle() {
    var side = Math.ceil(Math.sqrt(N));
    for (var i = 0; i < ALL; i++) { var k = (i * 7919) % N; TONE[i] = rnd() * 4 | 0; X[i] = Math.min(1, Math.max(0, (k % side + rnd() * 1.7 - .35) / side)); Y[i] = Math.min(1, Math.max(0, ((k / side | 0) + rnd() * 1.7 - .35) / side)); Z[i] = 0; }
  }
  function rgba(r, g, b, a) { return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0; }
  var LIGHT = [rgba(255, 250, 232, 255), rgba(248, 236, 204, 255), rgba(232, 218, 184, 255), rgba(255, 255, 248, 255)],
      DARK = [rgba(186, 160, 108, 255), rgba(166, 139, 90, 255), rgba(146, 120, 76, 255), rgba(206, 186, 138, 255)], SHADE = rgba(14, 10, 0, 196);
  var BINS = 120, bin = new Uint16Array(BINS * BINS), RISE = new Float32Array(N), dust = [];
  for (var ri = 0; ri < N; ri++) RISE[ri] = .12 + .88 * Math.abs(Math.sin(ri * 12.9898) * 43758.5453 % 1);
  function paint() {
    if (!img) return;
    px32.fill(0); bin.fill(0);
    for (var b = 0; b < N; b++) bin[Math.min(BINS - 1, Y[b] * BINS | 0) * BINS + Math.min(BINS - 1, X[b] * BINS | 0)]++;
    var w = img.width, h = img.height, i, j, x, y, o, p = PER, g = gs;
    for (i = 0; i < N; i++) {
      var v = Y[i], q = 1 / (1 + p * (1 - v)), sx = (PADX + CX + (X[i] - .5) * PW * q) * K, sy = (PADY + Y0 + PH * v * q) * K, pile = bin[Math.min(BINS - 1, v * BINS | 0) * BINS + Math.min(BINS - 1, X[i] * BINS | 0)] - 2, z = (Z[i] + (pile > 0 ? Math.min(pile, 16) * .5 * RISE[i] : 0)) * K;
      x = sx | 0; y = (sy - z * q) | 0;
      if (x < 1 || y < 1 || x >= w - 4 || y >= h - 4) continue;
      // its shadow, falling down and to the right, farther off the higher it is
      var hx = (sx + 1 + z * .45) | 0, hy = (sy + 1 + z * .2) | 0;
      if (z > 40 * K) { hy = (sy + 2) | 0; hx = (sx + 14) | 0; }
      if (hx > 0 && hx < w - 3 && hy > 0 && hy < h - 3 && (z <= 40 * K || !(i & 3))) { o = hy * w + hx; px32[o + 1] = SHADE; px32[o + w] = SHADE; px32[o + w + 1] = SHADE; }
      o = y * w + x; var c = LIGHT[TONE[i]], k = DARK[TONE[i]];
      px32[o] = c; px32[o + 1] = c; px32[o + w] = c; px32[o + w + 1] = k;
      if (g > 2) { px32[o + 2] = c; px32[o + w + 2] = k; px32[o + 2 * w] = c; px32[o + 2 * w + 1] = k; }
    }
    var sg = sand.getContext("2d"); sg.putImageData(img, 0, 0);
    for (var m = dust.length - 1; m >= 0; m--) { var p = dust[m]; p.x += p.vx; p.y += p.vy; p.vy += .012; p.a -= .022; if (p.a <= 0) { dust.splice(m, 1); continue; } sg.fillStyle = "rgba(255,236,200," + p.a.toFixed(2) + ")"; sg.fillRect((PADX + p.x) * K, (PADY + p.y) * K, p.r * K, p.r * K); }
  }
  // one frame of a plate that is sounding: each grain is thrown as far as the plate under it is moving
  function shake(M, amp, dt) {
    var a = Math.PI * M.n, b = Math.PI * M.m, fine = Math.pow((M.m * M.m + M.n * M.n) / 5, .3), kick = .03 / fine * amp * Math.sqrt(dt), pull = Math.min(.2, .034 * amp * dt), far = .25 / (M.m + M.n);
    for (var i = 0; i < N; i++) {
      var x = X[i], y = Y[i], cax = Math.cos(a * x), cbx = Math.cos(b * x), cay = Math.cos(a * y), cby = Math.cos(b * y), u = cax * cby + M.s * cbx * cay, au = u < 0 ? -u : u;
      var gx = -a * Math.sin(a * x) * cby - M.s * b * Math.sin(b * x) * cay, gy = -b * cax * Math.sin(b * y) - M.s * a * cbx * Math.sin(a * y), g = gx * gx + gy * gy + 6;
      var dx = -u * gx / g, dy = -u * gy / g, l = Math.sqrt(dx * dx + dy * dy);
      if (l > far) { dx *= far / l; dy *= far / l; }
      x += dx * pull * 1.6 + (Math.random() - .5) * (kick * au + .0006 * amp); y += dy * pull * 1.6 + (Math.random() - .5) * (kick * au + .0006 * amp);
      X[i] = x < 0 ? -x : x > 1 ? 2 - x : x; Y[i] = y < 0 ? -y : y > 1 ? 2 - y : y;
      if (au > .3 && Math.random() < .14 * amp) Z[i] = Math.max(Z[i], au * Math.random() * 22 * Math.min(1.5, amp));
      else Z[i] *= .8;
    }
  }

  // ---- the brass, the iron, the bow ----
  function path(g, pts) { g.beginPath(); pts.forEach(function (p, i) { g[i ? "lineTo" : "moveTo"](p[0], p[1]); }); g.closePath(); }
  function grad(g, x0, y0, x1, y1, stops) { var q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s, i) { q.addColorStop(i / (stops.length - 1), s); }); return q; }
  function sized(c, w, h) { c.width = Math.round(w * K); c.height = Math.round(h * K); c.style.width = w + "px"; c.style.height = h + "px"; var g = c.getContext("2d"); g.setTransform(K, 0, 0, K, 0, 0); return g; }
  function face() { return [proj(0, 0), proj(1, 0), proj(1, 1), proj(0, 1)]; }
  function inset(u) { return [proj(u, u), proj(1 - u, u), proj(1 - u, 1 - u), proj(u, 1 - u)]; }
  function blob(g, x, y, rx, ry, col, a) { g.save(); g.translate(x, y); g.scale(1, ry / rx); var q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, "rgba(" + col + "," + a + ")"); q.addColorStop(1, "rgba(" + col + ",0)"); g.fillStyle = q; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
  function speck(g, x, y, r) { g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(x + 1, y + 1, r, r); g.fillStyle = rnd() < .5 ? "#f3e8c8" : "#cdbb8c"; g.fillRect(x, y, r, r); }
  // cast iron: a dark body, a mottled skin, one lit edge
  function cast(g, make, x0, x1, y0, y1) {
    g.beginPath(); make(); g.fillStyle = grad(g, x0, y0, x1, y1, ["#6a7076", "#3a3e43", "#212327", "#0d0e10"]); g.fill();
    g.save(); g.clip(); var area = Math.abs((x1 - x0) * (y1 - y0 || 30));
    for (var i = 0; i < Math.min(2400, area / 3 + 300); i++) { g.fillStyle = rnd() < .45 ? "rgba(200,208,214,.14)" : "rgba(0,0,0,.35)"; g.fillRect(x0 + rnd() * (x1 - x0), Math.min(y0, y1) - 30 + rnd() * (Math.abs(y1 - y0) + 60), 1 + rnd(), 1 + rnd()); }
    g.restore();
  }
  function drawStand(g, footY) {
    var cw = PW * .075, R = PW * .3, hubY = footY - PW * .075, top = Y0 + PH * .7;
    function leg(ax, ay, w, back) {
      var fx = CX + ax, fy = footY + ay;
      blob(g, fx + 9, fy + 7, w * 2.3, w * .8, "0,0,0", .85);
      cast(g, function () { g.moveTo(CX - w * .55, hubY - w * .5); g.quadraticCurveTo(CX + ax * .55, hubY - w * .5 + ay * .15, fx - (ax < 0 ? -1 : 1) * w * .1, fy - w * .55); g.lineTo(fx + w * .2 * (ax < 0 ? -1 : 1), fy + w * .1); g.quadraticCurveTo(CX + ax * .5, hubY + w * 1.05 + ay * .3, CX + w * .5, hubY + w * .55); g.closePath(); }, Math.min(CX, fx) - w, Math.max(CX, fx) + w, hubY - w, fy + w);
      g.strokeStyle = back ? "rgba(190,200,210,.22)" : "rgba(214,224,232,.5)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(CX, hubY - w * .48); g.quadraticCurveTo(CX + ax * .55, hubY - w * .5 + ay * .15, fx, fy - w * .55); g.stroke();
      cast(g, function () { g.ellipse(fx, fy, w * .95, w * .42, 0, 0, 7); }, fx - w, fx + w, fy - w * .5, fy + w * .5);
      g.strokeStyle = "rgba(214,224,232,.45)"; g.beginPath(); g.ellipse(fx, fy - 1, w * .85, w * .35, 0, 3.3, 5.9); g.stroke();
    }
    var lw = PW * .045;
    leg(PW * .05, -PW * .085, lw * .7, true); leg(-R, PW * .012, lw, false); leg(R, PW * .022, lw, false);
    // the hub, flanged, with its bolts
    cast(g, function () { g.ellipse(CX, hubY + 4, cw * 1.35, cw * .5, 0, 0, 7); }, CX - cw * 1.4, CX + cw * 1.4, hubY - cw * .5, hubY + cw);
    cast(g, function () { g.ellipse(CX, hubY - 4, cw * 1.2, cw * .42, 0, 0, 7); }, CX - cw * 1.2, CX + cw * 1.2, hubY - cw, hubY + cw * .4);
    [-.82, .82].forEach(function (s) { g.fillStyle = "#14161a"; g.beginPath(); g.ellipse(CX + s * cw, hubY - 3, 5, 3.4, 0, 0, 7); g.fill(); g.fillStyle = "#8d949b"; g.beginPath(); g.ellipse(CX + s * cw - 1, hubY - 5, 4, 2.6, 0, 0, 7); g.fill(); });
    // the turned pillar: steps, beads and a waist
    var rows = [[top, .5], [hubY - PW * .12, .5], [hubY - PW * .112, .72], [hubY - PW * .098, .72], [hubY - PW * .09, .46], [hubY - PW * .05, .6], [hubY - PW * .03, .8], [hubY - PW * .02, .66], [hubY - 4, .95]];
    g.beginPath(); rows.forEach(function (r, i) { g[i ? "lineTo" : "moveTo"](CX - cw * r[1], r[0]); }); rows.slice().reverse().forEach(function (r) { g.lineTo(CX + cw * r[1], r[0]); }); g.closePath();
    g.fillStyle = grad(g, CX - cw * .9, 0, CX + cw * .9, 0, ["#0d0e10", "#5e656c", "#c3ccd4", "#4c5258", "#1c1e21", "#383c41", "#0b0c0e"]); g.fill();
    rows.forEach(function (r, i) { if (!i) return; g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(CX - cw * r[1], r[0] - .5, cw * r[1] * 2, 1.4); g.fillStyle = "rgba(220,230,238,.28)"; g.fillRect(CX - cw * r[1], r[0] + 1, cw * r[1] * 1.3, 1); });
    // the knurled clamp screw
    var sy = Math.min(Y0 + PH + TH + PW * .03, hubY - PW * .15), sx = CX + cw * .46;
    g.fillStyle = grad(g, 0, sy - 5, 0, sy + 5, ["#d8dfe4", "#6b7278", "#23262a"]); g.fillRect(sx, sy - 4.5, cw * .62, 9);
    var kx = sx + cw * .62, kw = cw * .5, kh = cw * .72;
    g.save(); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 6; g.shadowOffsetY = 4; g.fillStyle = grad(g, 0, sy - kh / 2, 0, sy + kh / 2, ["#f4dc98", "#b79443", "#6d531c", "#2e2008"]); g.fillRect(kx, sy - kh / 2, kw, kh); g.restore();
    for (var y = sy - kh / 2 + 1; y < sy + kh / 2 - 1; y += 3) { g.fillStyle = "rgba(40,26,0,.6)"; g.fillRect(kx + 1, y, kw - 2, 1.2); g.fillStyle = "rgba(255,240,190,.45)"; g.fillRect(kx + 1, y + 1.3, kw - 2, .8); }
    g.fillStyle = "#d9bb68"; g.beginPath(); g.ellipse(kx + kw, sy, 3.5, kh / 2, 0, 0, 7); g.fill();
  }
  var WV = null;
  function waveGrid() {
    var x0 = CX - PW / 2, w = PW, h = PH, cw = Math.max(2, Math.round(w / 230 * 10) / 10), nx = Math.round(w / cw), ny = Math.round(h / cw);
    waveC.width = nx; waveC.height = ny; waveC.style.left = x0 + "px"; waveC.style.top = Y0 + "px"; waveC.style.width = w + "px"; waveC.style.height = h + "px";
    var U = new Float32Array(nx * ny), V = new Float32Array(nx * ny), inside = new Uint8Array(nx * ny);
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var q = unproj(x0 + (i + .5) * w / nx, Y0 + (j + .5) * h / ny), k = j * nx + i; U[k] = q[0]; V[k] = q[1]; inside[k] = q[0] >= .013 && q[0] <= .987 && q[1] >= .013 && q[1] <= .987 ? 1 : 0; }
    WV = { g: waveC.getContext("2d"), nx: nx, ny: ny, x: x0, w: w, h: h, U: U, V: V, inside: inside, F: {}, img: null };
    WV.img = WV.g.createImageData(nx, ny); if (PRE) { PRE.lit = 0; setTimeout(later, 30); }
  }
  function still() { if (WV) { WV.g.clearRect(0, 0, WV.nx, WV.ny); WV.drawn = 0; WV.last = null; } }
  function field(M) {
    var key = M.m + "," + M.n + "," + M.s, F = WV.F[key]; if (F) return F;
    var n = WV.nx * WV.ny, a = Math.PI * M.n, b = Math.PI * M.m, norm = Math.sqrt(a * a + b * b);
    F = WV.F[key] = { u: new Float32Array(n), s: new Float32Array(n) };
    for (var i = 0; i < n; i++) {
      var x = WV.U[i], y = WV.V[i];
      F.u[i] = Math.abs(realityWave.at(M, x, y));
      var gx = -a * Math.sin(a * x) * Math.cos(b * y) - M.s * b * Math.sin(b * x) * Math.cos(a * y), gy = -b * Math.cos(a * x) * Math.sin(b * y) - M.s * a * Math.cos(b * x) * Math.sin(a * y);
      F.s[i] = (gx * .75 + gy * .66) / norm;
    }
    return F;
  }
  function swell(M, amp, now) {
    if (!WV) return;
    if (WV.last === M && now - WV.drawn < 28) return;
    WV.last = M; WV.drawn = now; WV.ph = -(WV.ph || 1);
    var i, n = WV.nx * WV.ny, F = field(M);
    var d = WV.img.data, ph = WV.ph * (.7 + .3 * Math.sin(now / 90)), A = Math.min(1, amp);
    for (i = 0; i < n; i++) {
      var o = i * 4;
      if (!WV.inside[i]) { d[o + 3] = 0; continue; }
      var au = F.u[i], l = F.s[i] * ph, al;
      if (au < .16) { d[o] = 36; d[o + 1] = 20; d[o + 2] = 0; al = (1 - au / .16) * .5; }
      else if (l > 0) { d[o] = 255; d[o + 1] = 246; d[o + 2] = 204; al = Math.min(.8, l * l * .65 + l * .22); }
      else { d[o] = 52; d[o + 1] = 30; d[o + 2] = 0; al = Math.min(.62, -l * .55); }
      d[o + 3] = al * A * 255;
    }
    WV.g.putImageData(WV.img, 0, 0);
  }
  function drawBase() {
    var g = sized(base, W, H), keep = seed; seed = 91;
    var F = face(), A = F[0], B = F[1], C = F[2], D = F[3], footY = H - PW * .06, i, x, y, l, r, p;
    // the plate's shadow on the bench
    g.save(); g.shadowColor = "rgba(0,0,0,.8)"; g.shadowBlur = 30; g.shadowOffsetX = W * 2 + 20; g.shadowOffsetY = 40; path(g, [[A[0] - W * 2, A[1]], [B[0] - W * 2, B[1]], [C[0] - W * 2, C[1]], [D[0] - W * 2, D[1]]]); g.fillStyle = "#000"; g.fill(); g.restore();
    drawStand(g, footY);
    for (i = 0; i < 190; i++) { var side = rnd(); x = side < .3 ? D[0] - rnd() * rnd() * 46 : side < .45 ? C[0] + rnd() * rnd() * 40 : CX + (rnd() - .5) * PW * 1.1; y = side < .45 ? Y0 + PH * (.55 + rnd() * .55) : footY - PW * .07 + (rnd() - .35) * PW * .11; speck(g, x, y, rnd() < .12 ? 2.4 : 1.4); }
    // the thickness of the plate: a dark milled face between two bright chamfers
    path(g, [D, C, [C[0] - 3, C[1] + TH], [D[0] + 3, D[1] + TH]]); g.fillStyle = grad(g, D[0], 0, C[0], 0, ["#8a641c", "#e0b84e", "#60440e", "#a57e28", "#372604"]); g.fill();
    g.save(); g.clip(); for (i = 0; i < 1100; i++) { x = D[0] + rnd() * PW; g.fillStyle = rnd() < .5 ? "rgba(255,238,170,.14)" : "rgba(0,0,0,.2)"; g.fillRect(x, D[1] + rnd() * TH, 5 + rnd() * 30, .8); } g.restore();
    g.fillStyle = grad(g, D[0], 0, C[0], 0, ["#fff5c8", "#ffffff", "#e6c260", "#fff3bc", "#96721f"]); g.fillRect(D[0], D[1] - 1.2, C[0] - D[0], 3.6);
    g.fillStyle = grad(g, D[0], 0, C[0], 0, ["#e8c35c", "#ffe48c", "#735214", "#c49b38", "#503806"]); g.fillRect(D[0] + 3, D[1] + TH - 2.6, C[0] - D[0] - 6, 2.4);
    // the face: warm yellow brass
    path(g, F); g.save(); g.fillStyle = grad(g, A[0], A[1], C[0], C[1], ["#d3ab4a", "#b58c30", "#9c7624", "#ad862e", "#7a5a16"]); g.fill(); g.clip();
    var c = proj(.5, .5), sq = PH / PW * .92;
    // turned on a lathe: two soft fans of light, and very fine rings
    if (g.createConicGradient) { g.save(); g.translate(c[0], c[1]); g.scale(1, sq); var cg = g.createConicGradient(-2.35, 0, 0), a = function (v) { return "rgba(255,240,180," + v + ")"; }; [[0, .34], [.07, .12], [.16, 0], [.34, 0], [.43, .1], [.5, .28], [.57, .1], [.66, 0], [.84, 0], [.93, .12], [1, .34]].forEach(function (s) { cg.addColorStop(s[0], a(s[1])); }); g.fillStyle = cg; g.fillRect(-PW, -PW, PW * 2, PW * 2); g.restore(); }
    for (r = 6, i = 0; r < PW * .76; r += 1.7, i++) { g.strokeStyle = i % 2 ? "rgba(255,240,184," + (.05 + rnd() * .07) + ")" : "rgba(70,42,0," + (.05 + rnd() * .08) + ")"; g.lineWidth = .7; g.beginPath(); g.ellipse(c[0], c[1], r, r * sq, 0, 0, 7); g.stroke(); }
    for (i = 0; i < 5000; i++) { g.fillStyle = rnd() < .5 ? "rgba(255,242,190,.08)" : "rgba(60,36,0,.1)"; g.fillRect(D[0] + rnd() * PW, Y0 + rnd() * PH, 1, 1); }
    for (i = 0; i < 26; i++) { x = D[0] + rnd() * PW; y = Y0 + rnd() * PH; l = 5 + rnd() * rnd() * 50; var an = rnd() * 6.283; g.lineWidth = .6; g.strokeStyle = "rgba(255,246,200,.22)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l * .6); g.stroke(); }
    // patina where no cloth reaches: the four corners and the seat of the screw
    F.forEach(function (q) { blob(g, q[0], q[1], PW * .15, PW * .1, "48,30,6", .72); });
    g.save(); g.translate(c[0], c[1]); g.scale(1, sq); var ring = g.createRadialGradient(0, 0, PW * .02, 0, 0, PW * .115); ring.addColorStop(0, "rgba(40,24,2,.8)"); ring.addColorStop(.55, "rgba(66,42,6,.38)"); ring.addColorStop(1, "rgba(66,42,6,0)"); g.fillStyle = ring; g.fillRect(-PW * .13, -PW * .13, PW * .26, PW * .26); g.restore();
    var lamp = g.createRadialGradient(A[0] + PW * .06, A[1] + PH * .2, 0, A[0] + PW * .06, A[1] + PH * .2, PW * 1.05); lamp.addColorStop(0, "rgba(255,240,188,.22)"); lamp.addColorStop(.45, "rgba(255,230,160,0)"); lamp.addColorStop(1, "rgba(30,14,0,.34)"); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    g.restore();
    // the chamfer round the face
    var I = inset(.013);
    [[0, 1, "rgba(255,250,214,.85)"], [3, 0, "rgba(255,246,196,.7)"], [1, 2, "rgba(36,28,4,.7)"], [2, 3, "rgba(255,246,190,.55)"]].forEach(function (s) { path(g, [F[s[0]], F[s[1]], I[s[1]], I[s[0]]]); g.fillStyle = s[2]; g.fill(); });
    g.lineWidth = 1; g.strokeStyle = "rgba(30,22,0,.55)"; path(g, I); g.stroke();
    blob(g, D[0] + 3, D[1], 26, 7, "255,255,240", .95); blob(g, A[0] + 6, A[1] + 1, 18, 5, "255,255,240", .7);
    seed = keep;
    // the ghost of the plate, seen only when it shivers hard
    var gg = ghost.getContext("2d"); ghost.width = base.width; ghost.height = base.height; ghost.style.width = base.style.width; ghost.style.height = base.style.height; gg.drawImage(base, 0, 0);
    gleam.style.width = W + "px"; gleam.style.height = H + "px";
    gleam.style.clipPath = "polygon(" + inset(.015).map(function (q) { return q[0].toFixed(1) + "px " + q[1].toFixed(1) + "px"; }).join(",") + ")";
    var rz = sized(clamp, W, H);
    for (i = 0; i < 130; i++) { p = proj(1 - rnd() * rnd() * .09, .6 + (rnd() - .5) * .28); rz.fillStyle = "rgba(255," + (225 + rnd() * 25 | 0) + ",180," + (.25 + rnd() * .5) + ")"; rz.fillRect(p[0], p[1], rnd() < .1 ? 2 : 1, 1); }
    // the clamp at the centre: washer, knurled brass nut, slotted stud
    var k = rz, R = PW * .046, lift = R * .62;
    function disc(x, y, rx, fill) { k.beginPath(); k.ellipse(x, y, rx, rx * .74, 0, 0, 7); k.fillStyle = fill; k.fill(); }
    k.save(); k.shadowColor = "rgba(0,0,0,.75)"; k.shadowBlur = 9; k.shadowOffsetX = 8; k.shadowOffsetY = 8; disc(c[0], c[1], R, "#222529"); k.restore();
    disc(c[0], c[1] - 2, R, grad(k, c[0] - R, c[1] - R, c[0] + R, c[1] + R, ["#d7dde2", "#5a6066", "#191b1e"]));
    for (i = 0; i < 40; i++) { var t2 = i / 40 * 6.283, co = Math.cos(t2), si = Math.sin(t2); if (si < -.15) continue; k.strokeStyle = i % 2 ? "#f6dd96" : "#5d4514"; k.lineWidth = 2.4; k.beginPath(); k.moveTo(c[0] + co * R * .68, c[1] - 3 + si * R * .5); k.lineTo(c[0] + co * R * .68, c[1] - lift + si * R * .5); k.stroke(); }
    disc(c[0], c[1] - lift, R * .68, grad(k, c[0] - R, c[1] - R, c[0] + R, c[1] + R, ["#fff0bc", "#c2a250", "#4d3c10"]));
    disc(c[0], c[1] - lift - 2, R * .3, grad(k, c[0] - R * .4, c[1] - R, c[0] + R * .4, c[1], ["#eef2f4", "#6d747a"]));
    k.strokeStyle = "rgba(20,14,0,.85)"; k.lineWidth = Math.max(1.6, R * .1); k.beginPath(); k.moveTo(c[0] - R * .24, c[1] - lift + R * .12); k.lineTo(c[0] + R * .24, c[1] - lift - R * .24); k.stroke();
  }
  // the bench: a slab of slate, cleft and worn, running out into the dark
  function drawSlate() {
    var w = lab.clientWidth, h = 1600; if (!w) return;   // drawn once for the width: nothing on it moves when the card grows
    var g = sized(slate, w, h), keep = seed, i, x, y, l; seed = 17;
    g.fillStyle = grad(g, 0, 0, w, h, ["#3a4145", "#2a3034", "#1c2124", "#121619"]); g.fillRect(0, 0, w, h);
    for (i = 0; i < 90; i++) { x = rnd() * w; y = rnd() * h; blob(g, x, y, 30 + rnd() * 150, 8 + rnd() * 40, i % 2 ? "150,168,176" : "0,0,0", i % 2 ? .07 : .2); }
    for (i = 0; i < 420; i++) { x = rnd() * w; y = rnd() * h; l = 10 + rnd() * rnd() * 150; var d = l * .16 + (rnd() - .5) * 5; g.lineWidth = .5 + rnd() * 1.3; g.strokeStyle = "rgba(0,0,0,.34)"; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + d * .2, x + l, y + d); g.stroke(); g.strokeStyle = "rgba(180,196,204,.12)"; g.beginPath(); g.moveTo(x, y + 1.6); g.quadraticCurveTo(x + l / 2, y + d * .2 + 1.6, x + l, y + d + 1.6); g.stroke(); }
    for (i = 0; i < w * h / 55; i++) { g.fillStyle = rnd() < .42 ? "rgba(190,204,212,.15)" : "rgba(0,0,0,.26)"; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.3, 1); }
    for (i = 0; i < 26; i++) { x = rnd() * w; y = rnd() * h; var a = rnd() - .5; l = 20 + rnd() * 70; g.lineWidth = .7; g.strokeStyle = "rgba(205,216,222,.25)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    var sr = stage.getBoundingClientRect(), lr = lab.getBoundingClientRect(), mx = sr.left - lr.left + CX, my = sr.top - lr.top + H - PW * .1;
    for (i = 0; i < 260; i++) { var an = rnd() * 6.283, rr = .3 + rnd() * rnd() * .75; speck(g, mx + Math.cos(an) * rr * PW, my + Math.sin(an) * rr * PW * .22, rnd() < .1 ? 2.2 : 1.3); }
    var light = g.createRadialGradient(w * .3, h * .2, 0, w * .3, h * .2, Math.max(w, h) * .9); light.addColorStop(0, "rgba(255,240,205,.14)"); light.addColorStop(.5, "rgba(0,0,0,0)"); light.addColorStop(1, "rgba(0,0,0,.45)"); g.fillStyle = light; g.fillRect(0, 0, w, h);
    seed = keep;
  }
  // the knife switch: a slate slab, two porcelain blocks, brass jaws and a blade with an ebony grip
  function drawSwitch() {
    var g = sized($("slab"), 180, 96), keep = seed, i; seed = 29;
    function block(x, y, w, h, stops, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = grad(g, x, y, x + w * .5, y + h, stops); g.fill(); }
    g.save(); g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 7; g.shadowOffsetY = 5; block(4, 40, 172, 48, ["#59646a", "#353d42", "#1c2125"], 4); g.restore();
    for (i = 0; i < 700; i++) { g.fillStyle = rnd() < .45 ? "rgba(190,204,212,.2)" : "rgba(0,0,0,.3)"; g.fillRect(5 + rnd() * 169, 41 + rnd() * 45, 1 + rnd(), 1); }
    g.fillStyle = "rgba(220,232,238,.4)"; g.fillRect(7, 41, 166, 1.2); g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(7, 84, 166, 3);
    [14, 126].forEach(function (x) {
      g.save(); g.shadowColor = "rgba(0,0,0,.65)"; g.shadowBlur = 6; g.shadowOffsetX = 3; g.shadowOffsetY = 4; block(x, 52, 40, 27, ["#fffdf4", "#e3ddcb", "#a59f8c"], 8); g.restore();
      g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(x + 6, 54, 22, 1.6);
      block(x + 8, 49, 24, 13, ["#f7e3a6", "#b4913f", "#5e4715"], 2);
      [x + 8, x + 32].forEach(function (s) { g.fillStyle = "#4d3a10"; g.beginPath(); g.ellipse(s, 72, 4.6, 3.8, 0, 0, 7); g.fill(); g.fillStyle = "#e2c677"; g.beginPath(); g.ellipse(s - .5, 71, 3.8, 3, 0, 0, 7); g.fill(); g.strokeStyle = "#4d3a10"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s - 3, 72); g.lineTo(s + 2.4, 69.6); g.stroke(); });
      g.fillStyle = "#6a521a"; g.fillRect(x + 14, 40, 4, 14);
    });
    g = sized($("blade"), 170, 34);
    g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 5; g.shadowOffsetY = 4;
    g.fillStyle = grad(g, 0, 13, 0, 23, ["#fff0bd", "#c8a650", "#8a6c25", "#4a370d"]); g.fillRect(3, 13, 126, 10); g.restore();
    g.fillStyle = grad(g, 0, 6, 0, 30, ["#565051", "#1d1819", "#060405"]); g.beginPath(); g.moveTo(128, 12); g.quadraticCurveTo(146, 3, 160, 7); g.quadraticCurveTo(168, 18, 160, 29); g.quadraticCurveTo(146, 33, 128, 24); g.closePath(); g.fill();
    g.strokeStyle = "rgba(255,255,255,.45)"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(134, 11); g.quadraticCurveTo(147, 7, 158, 10); g.stroke();
    g.fillStyle = grad(g, 0, 11, 0, 25, ["#f7e3a6", "#6d531c"]); g.fillRect(124, 11, 7, 14);
    g.fillStyle = "#4d3a10"; g.beginPath(); g.arc(10, 18, 4, 0, 7); g.fill(); g.fillStyle = "#f0d995"; g.beginPath(); g.arc(9.4, 17.2, 2.8, 0, 7); g.fill();
    g = sized($("jaws"), 180, 96);
    [26, 46, 138, 158].forEach(function (x, j) { if (j === 0 || j === 1) x = j ? 36 : 22; else x = j === 2 ? 134 : 148; g.fillStyle = grad(g, x, 0, x + 6, 0, ["#fbe9b0", "#b3903d", "#53400f"]); g.fillRect(x, 40, 6, 17); g.fillStyle = "rgba(255,252,225,.8)"; g.fillRect(x, 40, 6, 1.4); });
    seed = keep;
  }
  var BL = 300, BH = 58;
  function drawBow() {
    BL = Math.min(PH * 1.16, 500); var g = sized(bow, BL, BH), i;
    g.save(); g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 8; g.shadowOffsetX = 6; g.shadowOffsetY = 9;
    g.strokeStyle = grad(g, 0, 8, 0, 29, ["#c4683a", "#7c3218", "#3d1408", "#1f0903"]); g.lineCap = "round"; g.lineWidth = 9.5; g.beginPath(); g.moveTo(10, 17); g.bezierCurveTo(BL * .3, 27, BL * .7, 27, BL - 14, 13); g.stroke(); g.restore();
    g.strokeStyle = "rgba(255,226,190,.85)"; g.lineWidth = 1.3; g.beginPath(); g.moveTo(14, 14); g.bezierCurveTo(BL * .3, 23.8, BL * .7, 23.8, BL - 18, 10.4); g.stroke();
    g.strokeStyle = "rgba(255,170,110,.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 17); g.bezierCurveTo(BL * .3, 26.6, BL * .7, 26.6, BL - 18, 13.4); g.stroke();
    g.fillStyle = grad(g, 0, 34, 0, 46, ["#fffaf0", "#ded4b8", "#a89c7c"]); g.fillRect(24, 35, BL - 40, 10);
    for (i = 0; i < 26; i++) { g.strokeStyle = i % 3 ? "rgba(255,253,240," + (.5 + rnd() * .5) + ")" : "rgba(130,118,86,.55)"; g.lineWidth = .55; var y = 35 + rnd() * 10; g.beginPath(); g.moveTo(24, y); g.lineTo(BL - 16, 35 + rnd() * 10); g.stroke(); }
    g.fillStyle = grad(g, BL - 22, 0, BL, 0, ["#fffdf2", "#d9cda8"]); path(g, [[BL - 21, 9], [BL - 3, 7], [BL - 1, 14], [BL - 11, 48], [BL - 20, 48], [BL - 15, 18]]); g.fill();
    g.fillStyle = grad(g, 0, 18, 0, 50, ["#5d524e", "#1b1412", "#040202"]); path(g, [[22, 18], [66, 20], [66, 31], [57, 34], [55, 49], [24, 49]]); g.fill();
    g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(26, 22, 36, 1.4);
    var pearl = g.createRadialGradient(37, 33, 1, 39, 35, 6); pearl.addColorStop(0, "#fff"); pearl.addColorStop(.5, "#bfe0e0"); pearl.addColorStop(1, "#8b7fa8"); g.fillStyle = pearl; g.beginPath(); g.arc(39, 35, 5, 0, 7); g.fill();
    g.fillStyle = grad(g, 0, 13, 0, 25, ["#fdfdf8", "#8d8f8c"]); g.fillRect(2, 12, 14, 10);
    for (i = 0; i < 15; i++) { g.fillStyle = i % 2 ? "#eceee6" : "#6e706c"; g.fillRect(70 + i * 3, 15.5 + i * .25, 3, 11); }
  }
  var bowV = .6, stroke = 0, away = 9;
  function placeBow() {
    var p = proj(1, bowV), tilt = 77, x = p[0] - BL / 2, y = p[1] - BH * .72;
    bow.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + tilt + "deg) translate(" + stroke.toFixed(1) + "px," + (-5 - away).toFixed(1) + "px)";
    bow.style.transformOrigin = (BL / 2) + "px " + (BH * .72) + "px";
  }
  function layout() {
    var w = stage.clientWidth; if (!w) return false;
    var tall = window.innerHeight || 900, wide = Math.min(800, w * (w < 500 ? .82 : .84), Math.max(470, (tall - 405) / .92));
    if (w === W && Math.abs(wide - PW) < 1) return true;
    W = w; K = Math.min(1.5, window.devicePixelRatio || 1);
    var narrow = W < 500;
    PW = wide; N = PW < 440 ? 7000 : ALL; PH = PW * (narrow ? .74 : .67); TH = Math.max(14, PW * .05); Y0 = narrow ? 30 : 42; CX = narrow ? W * .455 : W * .49;
    H = Math.round(Y0 + PH + PW * (narrow ? .29 : .25)); stage.style.height = H + "px";
    PADY = Math.round(PH * .34); PADX = Math.round(W * .08);
    drawBase(); drawBow(); waveGrid(); sized(sand, W + PADX * 2, H + PADY).setTransform(1, 0, 0, 1, 0, 0);
    sand.style.left = -PADX + "px"; sand.style.top = -PADY + "px";
    img = sand.getContext("2d").createImageData(sand.width, sand.height); px32 = new Uint32Array(img.data.buffer);
    gs = K > 1.2 ? 3 : 2; placeBow(); paint(); drawSlate(); return true;
  }

  // ---- sound ----
  var snd = KPiece.sound;
  function hit(o) { if (snd) snd.hit(o); }
  // a bowed note on brass: a soft fundamental, two weak partials a little out of tune, and the rosin
  function bowed(hz, len, gain, at) {
    at = at || 0;
    hit({ at: at, f: hz, gain: gain, attack: len * .3, decay: len * 1.1, type: "triangle" });
    hit({ at: at, f: hz * 1.004, gain: gain * .7, attack: len * .22, decay: len });
    hit({ at: at, f: hz * 2.76, gain: gain * .16, attack: len * .35, decay: len * .8 });
    hit({ at: at, f: hz * 2.003, gain: gain * .22, attack: len * .28, decay: len * .9 });
    hit({ at: at, noise: 1, f: Math.min(1900, hz * 4), q: 7, gain: gain * .5, attack: len * .1, decay: len * .5 });
  }

  // ---- the loop: runs only while the plate is moving ----
  var raf = 0, last = 0, mode = null, until = 0, began = 0, cur = -1, G = null;
  function wake() { if (!raf && !G) { last = 0; raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0;
    if (G || !root.isConnected) return;
    var dt = last ? Math.min(3, (now - last) / 16.7) : 1; last = now;
    var left = (until - now) / 1000, busy = false;
    if (mode && left > 0) {
      var amp = Math.min(1, left / .7); shake(mode, amp, dt); swell(mode, amp, now); busy = true;
      if (amp > .9 && Math.random() < .7) puff(2);
      var went = Math.min(1, (now - began) / Math.max(600, until - began - 500)); stroke = (went * went * (3 - 2 * went) - .5) * Math.min(130, PH * .32); away = went < 1 ? 0 : 9; placeBow();
      stage.classList.toggle(P + "-ringing", left > .5);
    } else {
      stage.classList.remove(P + "-ringing");
      away = 9; placeBow(); still();
      for (var i = 0; i < N; i++) if (Z[i]) { Z[i] *= .7; if (Z[i] < .3) Z[i] = 0; else busy = true; }
    }
    paint();
    if (busy || dust.length) raf = requestAnimationFrame(tick);
  }
  function puff(n) { var p = proj(.995, bowV); while (n--) dust.push({ x: p[0] + (Math.random() - .5) * 14, y: p[1] + (Math.random() - .5) * 30, vx: (Math.random() - .35) * .9, vy: -Math.random() * .7, a: .5 + Math.random() * .4, r: Math.random() < .2 ? 2 : 1.2 }); }
  // the first bite of the bow: whatever shape was there is thrown to pieces
  function scatter() { for (var i = 0; i < N; i++) { X[i] = Math.min(1, Math.max(0, X[i] + (Math.random() - .5) * .16)); Y[i] = Math.min(1, Math.max(0, Y[i] + (Math.random() - .5) * .16)); Z[i] = 3 + Math.random() * 26; } }
  function excite(M, secs, held) { mode = M; if (!held) began = performance.now(); until = performance.now() + secs * 1000; wake(); }
  // with reduced motion the figure is simply there
  function lay(M) { for (var i = 0; i < N; i++) { var p = realityWave.settle(M, Math.random(), Math.random(), 14); X[i] = p[0]; Y[i] = p[1]; Z[i] = 0; } paint(); }

  function say(i) {
    if (i < 0) card.innerHTML = '<p class="' + P + '-ask">Draw in the sand, then choose a name.</p><p>' + e(d.first[0]) + "</p>";
    else card.innerHTML = '<p class="' + P + '-head"><b>' + e(S[i].name) + "</b><span>" + Math.round(S[i].hz) + " Hz</span></p><p>" + e(S[i].words[0]) + "</p><p>" + e(S[i].words[1]) + "</p>";
    card.classList.remove(P + "-in"); void card.offsetWidth; card.classList.add(P + "-in");
  }
  function choose(i) {
    cur = i;
    marks.forEach(function (b, j) { if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); b.parentNode.classList.toggle("on", i === j); });
    say(i);
  }
  function play(i, quiet) {
    if (G) return;
    if (i < 0) i = 0;
    choose(i);
    if (snd) snd.stop();
    away = 0;
    bowed(S[i].hz, 2.6, quiet ? .05 : .12);
    if (calm) lay(S[i]); else { scatter(); excite(S[i], 2.9); }
  }
  // a first press asks the plate; a second press on the same name goes in
  marks.forEach(function (b, i) { b.addEventListener("click", function (ev) {
    ev.preventDefault(); ev.stopPropagation();
    if (G) return;
    if (cur === i || ev.ctrlKey || ev.metaKey) { enter(b, ev); return; }
    play(i);
  }); });
  function enter(a, ev) {
    var page = S[+a.getAttribute("data-i")].name, href = a.getAttribute("href");
    if (window.app && window.app.workspace) window.app.workspace.openLinkText(page, "", !!(ev.ctrlKey || ev.metaKey));
    else if (ev.ctrlKey || ev.metaKey) window.open(href, "_blank");
    else location.href = location.protocol === "file:" ? href.replace(/\/$/, "/index.html") : href;
  }

  // ---- the hand: the bow along the edge, a finger through the sand ----
  var hand = null;
  function where(ev) { var r = stage.getBoundingClientRect(), k = r.width / W || 1; return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; }
  function shine(f, v) { gleam.firstChild.style.transform = "translate(" + (f * 90).toFixed(1) + "%," + ((v || 0) * 50).toFixed(1) + "%) rotate(-18deg)"; }
  stage.addEventListener("pointermove", function (ev) { if (!G && !calm && W) { var p = where(ev); shine((p[0] / W - .5) * .8, (p[1] / H - .4) * .6); } });
  function down(ev) {
    if (G || ev.button) return;
    var p = where(ev), q = unproj(p[0], p[1]), onBow = ev.target === bow || (q[0] > .93 && q[0] < 1.12 && q[1] > -.02 && q[1] < 1.02);
    if (!onBow && (q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1)) return;
    ev.preventDefault(); if (snd) snd.warm();
    hand = { bow: onBow, at: p, q: q, moved: 0, sounded: 0 };
    if (onBow) away = 0;
    try { stage.setPointerCapture(ev.pointerId); } catch (x) {}
    if (onBow) { bowV = Math.min(.9, Math.max(.1, q[1])); placeBow(); }
  }
  function move(ev) {
    if (!hand || G) return;
    var p = where(ev), q = unproj(p[0], p[1]), dist = Math.hypot(p[0] - hand.at[0], p[1] - hand.at[1]), now = performance.now();
    hand.moved += dist;
    if (hand.bow) {
      if (dist < 2) return;
      bowV = Math.min(.9, Math.max(.1, q[1])); var i = cur < 0 ? 0 : cur;
      if (cur < 0) choose(0);
      stroke = Math.max(-30, Math.min(30, stroke + (p[0] - hand.at[0] + p[1] - hand.at[1]) * .5)); placeBow();
      if (now - hand.sounded > 150) { bowed(S[i].hz, .7, .045 + Math.min(.06, dist * .004)); hand.sounded = now; }
      if (!hand.threw) { hand.threw = true; scatter(); }
      puff(3); excite(S[i], 1.1, true);
    } else {
      var steps = Math.max(1, Math.ceil(dist / 4)), rad = .034;
      for (var s = 1; s <= steps; s++) {
        var fx = hand.q[0] + (q[0] - hand.q[0]) * s / steps, fy = hand.q[1] + (q[1] - hand.q[1]) * s / steps;
        for (var n = 0; n < N; n++) {
          var dx = X[n] - fx, dy = Y[n] - fy, l = dx * dx + dy * dy;
          if (l < rad * rad) { l = Math.sqrt(l) || .001; var out = rad * (1 + Math.random() * .3); X[n] = Math.min(1, Math.max(0, fx + dx / l * out)); Y[n] = Math.min(1, Math.max(0, fy + dy / l * out)); }
        }
      }
      if (now - hand.sounded > 90 && dist > 1) { hit({ noise: 1, f: 2100, q: .8, gain: .05, attack: .02, decay: .12 }); hand.sounded = now; }
      if (!raf) paint();
    }
    hand.at = p; hand.q = q;
  }
  function up() { hand = null; }
  stage.addEventListener("pointerdown", down); stage.addEventListener("pointermove", move); stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", function () { hand = null; });

  // ---- the sweep: every tone in turn, the cloud, silence, the last figure, the page ----
  var LEN = [1.85, 1.65, 1.48, 1.33, 1.2, 1.09, 1, .93, .87, .82, .78, .76], T_UP = 0, T_STOP, T_FALL, T_OPEN;
  LEN.forEach(function (l) { T_UP += l; });
  var T_BOW;
  T_STOP = T_UP + 1.4; T_FALL = T_STOP + .9; T_BOW = T_FALL + 1.4; T_OPEN = T_BOW + 2.1;   // under twenty seconds
  function sweepSound() {
    var at = .12;
    S.forEach(function (s, i) { bowed(s.hz, LEN[i] * 1.15, .065 + i * .0075, at); at += LEN[i]; });
    // the last note climbs as the sand leaves the brass
    [[1, .13], [1.5, .07], [2, .05]].forEach(function (p) { hit({ at: at, f: S[11].hz * p[0] * .75, to: S[11].hz * p[0] * 1.15, gain: p[1], attack: 1.35, decay: 1.4, type: "triangle" }); });
    hit({ at: at, noise: 1, f: 500, to: 2000, q: 1.4, gain: .11, attack: 1.35, decay: .7 });
  }
  // grains for the cloud are stamped straight into the sand's own pixels (thousands of drawImage calls a frame stalled the machine).
  // sharp ones in the plane of focus, soft large ones close to the eye, dim ones behind
  var STAMP = { sharp: [255, 248, 222, 255, .62, 0], dim: [176, 158, 112, 217, .55, 0], soft: [255, 238, 196, 128, .35, 1], shade: [12, 8, 0, 140, .2, 1] }, stamps = {};
  function stampOf(kind, dia) {
    var row = stamps[kind] || (stamps[kind] = []), s = row[dia]; if (s) return s;
    var q = STAMP[kind], r = dia / 2, out = [], x, y;
    for (y = 0; y < dia; y++) for (x = 0; x < dia; x++) {
      var far = Math.hypot(x + .5 - r, y + .5 - r) / r, a = q[3];
      if (dia > 2) { if (q[5]) a *= far <= q[4] ? 1 - .3 * far / q[4] : Math.max(0, .7 * (1 - far) / (1 - q[4])); else a *= Math.max(0, Math.min(1, (q[4] + .42 - far) / .42)); }
      if (a > 6) out.push(x, y, a | 0);
    }
    return (row[dia] = { n: out.length, at: new Int16Array(out), rgb: q[0] | q[1] << 8 | q[2] << 16 });
  }
  function offsets(at, w) {
    var n = at.length / 3, o = new Int32Array(n), a = new Uint8Array(n), c = new Uint32Array(n), rgb = offsets.rgb;
    for (var i = 0; i < n; i++) { o[i] = at[i * 3 + 1] * w + at[i * 3]; a[i] = at[i * 3 + 2]; c[i] = (a[i] << 24 | rgb) >>> 0; }
    return { w: w, o: o, a: a, c: c };
  }
  function put(kind, x, y, size, fade) {
    var dia = Math.max(2, Math.min(64, Math.round(size * K))), s = stampOf(kind, dia), w = img.width, x0 = ((PADX + x) * K - dia / 2) | 0, y0 = ((PADY + y) * K - dia / 2) | 0;
    if (x0 < 0 || y0 < 0 || x0 + dia >= w || y0 + dia >= img.height) return;
    var at = s.at, rgb = s.rgb;
    if (dia <= 6) {
      var base = y0 * w + x0, off = s.off || (offsets.rgb = rgb, s.off = offsets(at, w));
      if (off.w !== w) { offsets.rgb = rgb; off = s.off = offsets(at, w); }
      for (var m = 0, n = off.o.length; m < n; m++) if (off.a[m] > 110) px32[base + off.o[m]] = fade === undefined ? off.c[m] : ((off.a[m] * fade) << 24 | rgb) >>> 0;
      return;
    }
    for (var i = 0; i < s.n; i += 3) {
      var o = (y0 + at[i + 1]) * w + x0 + at[i], a = fade === undefined ? at[i + 2] : (at[i + 2] * fade) | 0, under = px32[o];
      if (!under || a > 240) { px32[o] = (a << 24 | rgb) >>> 0; continue; }
      var f = a / 255, g = 1 - f, na = a + (under >>> 24) * g;
      px32[o] = ((na > 255 ? 255 : na) << 24 | ((rgb >>> 16 & 255) * f + (under >>> 16 & 255) * g) << 16 | ((rgb >>> 8 & 255) * f + (under >>> 8 & 255) * g) << 8 | ((rgb & 255) * f + (under & 255) * g)) >>> 0;
    }
  }
  // a grain that has landed is written exactly as the resting sand is, with nothing made per grain
  function dot(u, v, hop, i) {
    var q = 1 / (1 + PER * (1 - v)), w = img.width, sx = (PADX + CX + (u - .5) * PW * q) * K, sy = (PADY + Y0 + PH * v * q) * K, x = sx | 0, y = (sy - hop * K) | 0;
    if (x < 1 || y < 1 || x >= w - 4 || y >= img.height - 4) return;
    var o = ((sy + 1) | 0) * w + ((sx + 1) | 0), c = LIGHT[TONE[i]];
    px32[o + 1] = SHADE; px32[o + w] = SHADE; px32[o + w + 1] = SHADE;
    o = y * w + x; px32[o] = c; px32[o + 1] = c; px32[o + w] = c; px32[o + w + 1] = DARK[TONE[i]];
    if (gs > 2) { px32[o + 2] = c; px32[o + 2 * w] = c; px32[o + w + 2] = DARK[TONE[i]]; px32[o + 2 * w + 1] = DARK[TONE[i]]; }
  }
  function flush() { sand.getContext("2d").putImageData(img, 0, 0); }
  // every figure of the sweep, and the cloud, are worked out beforehand in small pieces, so that nothing is computed while the bow is moving
  var PRE = null;
  function prepare(all) {
    if (!PRE) {
      PRE = { k: 0, j: 0, done: false, T: [], cx: new Float32Array(ALL), cy: new Float32Array(ALL), cd: new Float32Array(ALL), order: [], all: [], lit: 0 };
      for (var f = 0; f <= S.length; f++) PRE.T.push([new Float32Array(ALL), new Float32Array(ALL)]);
      for (var i = 0; i < ALL; i++) {
        var u = Math.random() * 2 - 1, an = Math.random() * 6.283, rr = Math.pow(Math.random(), .45), flat = Math.sqrt(1 - u * u);
        PRE.cx[i] = Math.cos(an) * flat * rr * (1 + Math.random() * .16); PRE.cd[i] = Math.sin(an) * flat * rr; PRE.cy[i] = u * rr;
      }
    }
    var end = performance.now() + 5, c = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    while (!PRE.done && (all || performance.now() < end)) {
      var k = PRE.k, stop = Math.min(ALL, PRE.j + 250), M = k < S.length ? S[k] : LAST;
      for (var j = PRE.j; j < stop; j++) {
        var from = k > 0 && k < S.length ? PRE.T[k - 1] : null, spread = .12 + k * .01;
        var q = realityWave.settle(M, from ? c(from[0][j] + (Math.random() - .5) * spread) : Math.random(), from ? c(from[1][j] + (Math.random() - .5) * spread) : Math.random(), k < S.length ? 11 : 16);
        PRE.T[k][0][j] = q[0]; PRE.T[k][1][j] = q[1];
      }
      PRE.j = stop;
      if (stop === ALL) { PRE.j = 0; if (++PRE.k > S.length) { PRE.done = true; for (var d0 = 2; d0 <= 40; d0++) for (var kn in STAMP) stampOf(kn, d0); for (var n = 0; n < ALL; n++) PRE.all.push(n); PRE.all.sort(function (a, b) { return PRE.cd[a] - PRE.cd[b]; }); } }
    }
  }
  function light(all) { if (!WV) return true; while (PRE.lit <= S.length) { field(PRE.lit < S.length ? S[PRE.lit] : LAST); PRE.lit++; if (!all) break; } return PRE.lit > S.length; }
  function later() { if (!root.isConnected) return; var had = PRE && PRE.done; prepare(); var lit = had ? light() : false; if (!PRE.done || !lit) setTimeout(later, 30); }
  function quiet() { lab.classList.remove(P + "-sweeping"); sw.setAttribute("aria-pressed", "false"); base.style.transform = sand.style.transform = clamp.style.transform = gleam.style.transform = waveC.style.transform = ghost.style.transform = ""; ghost.style.opacity = 0; stage.classList.remove(P + "-ringing"); shine(0); stroke = 0; bowV = .6; placeBow(); }
  function abort() {
    var r = G; if (!r) return; G = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); document.removeEventListener("keydown", esc, true);
    quiet(); still(); dust.length = 0;
    for (var i = 0; i < N; i++) Z[i] = 0;
    if (snd && !r.opened) snd.stop();
    paint();
  }
  function esc(ev) { if (ev.key === "Escape" && G) { ev.preventDefault(); ev.stopPropagation(); abort(); } }
  function openPage() {
    var r = G; if (r && r.opened) return;
    if (r) r.opened = true;
    if (!root.isConnected || !root.offsetWidth) { abort(); return; }
    if (window.app && window.app.workspace) window.app.workspace.openLinkText(d.way, "", false); else way.click();
    if (r) r.timers.push(setTimeout(abort, 700));
  }
  function start() {
    if (G) return;
    if (calm) { openPage(); return; }
    if (!layout()) return;
    cancelAnimationFrame(raf); raf = 0; mode = null; until = 0; hand = null;
    if (snd) snd.stop();
    hit({ f: 130, to: 55, gain: .3, decay: .16 }); hit({ noise: 1, type: "lowpass", f: 700, gain: .2, decay: .07 });
    var sr = stage.getBoundingClientRect(), lr = lab.getBoundingClientRect();
    lab.style.setProperty("--lx", (sr.left - lr.left + CX) + "px"); lab.style.setProperty("--ly", (sr.top - lr.top + Y0 + PH * .42) + "px"); lab.style.setProperty("--lr", PW + "px");
    choose(-1); still(); dust.length = 0; lab.classList.add(P + "-sweeping"); sw.setAttribute("aria-pressed", "true"); stage.classList.add(P + "-ringing");
    document.addEventListener("keydown", esc, true);
    prepare(true); light(true);
    var r = G = { raf: 0, timers: [], opened: false }, t0 = performance.now(), was = t0, lastI = -1, phase = 0, i;
    var tx = new Float32Array(N), ty = new Float32Array(N), ox = new Float32Array(N), oy = new Float32Array(N);
    var cx3 = PRE.cx, cy3 = PRE.cy, cd = PRE.cd, fx = new Float32Array(N), fy = new Float32Array(N), sx0 = new Float32Array(N), sy0 = new Float32Array(N), order = PRE.order;
    function aim(k) { var T = PRE.T[k]; for (var j = 0; j < N; j++) { ox[j] = X[j]; oy[j] = Y[j]; tx[j] = T[0][j]; ty[j] = T[1][j]; } }
    function clear() { px32.fill(0); }
    // where grain j hangs: a slow turn of a ball of sand, seen with depth
    function hang(j, turn) {
      var co = Math.cos(turn), si = Math.sin(turn), x = cx3[j] * co - cd[j] * si, d = cx3[j] * si + cd[j] * co, s = 1 / (1 - d * .42);
      return [CX + x * PW * .42 * s, Y0 + PH * .17 + cy3[j] * PH * .29 * s, s, d, x];
    }
    function grain(x, y, s, d, j) {
      var kind = d > .42 ? (j % 9 ? "sharp" : "soft") : d < -.3 ? "dim" : "sharp", size = d > .42 ? (j % 9 ? 4.4 * s : Math.min(22, 11 + (d - .42) * 46)) : d < -.3 ? 2.6 * s : 3 * s * s;
      put(kind, x, y, size);
    }
    // the shadows stay down on the brass
    function shadows(turn, a) {
      for (var j = 0; j < N; j += 3) { var h = hang(j, turn), u = .5 + h[4] * .46 + .06, v = .52 + h[3] * .36 + cy3[j] * .06; if (u < 0 || u > 1 || v < 0 || v > 1) continue; var p = proj(u, v); put("shade", p[0], p[1], 6, a); }
    }
    order.length = 0; for (i = 0; i < ALL; i++) if (PRE.all[i] < N) order.push(PRE.all[i]);
    sweepSound();
    function frame(now) {
      if (G !== r) return;
      if (!root.isConnected || !root.offsetWidth) { abort(); return; }
      var x = (now - t0) / 1000, dt = Math.min(3, Math.max(0, (now - was) / 16.7)), i, jig = 0, g; was = now;
      if (x < T_UP) {
        var at = 0, k = 0; while (k < 11 && x > at + LEN[k]) at += LEN[k++];
        var p = Math.min(1, (x - at) / LEN[k]), M = S[k];
        if (k !== lastI) { lastI = k; marks.forEach(function (b, j) { b.parentNode.classList.toggle("on", j === k); }); aim(k); for (i = 0; i < N; i += 2) Z[i] = Math.random() * (8 + k * 2.4); }
        // the sand rushes, then the figure stands sharp for an instant
        var go = Math.min(1, p / .7), e = go * go * (3 - 2 * go), loose = 1 - go;
        for (i = 0; i < N; i++) {
          X[i] = ox[i] + (tx[i] - ox[i]) * e + (Math.random() - .5) * .035 * loose; Y[i] = oy[i] + (ty[i] - oy[i]) * e + (Math.random() - .5) * .035 * loose;
          Z[i] *= go < 1 ? .9 : 0;
        }
        jig = (p < .7 ? 1 : .2) * (.4 + Math.pow(k / 11, 2) * 7.5);
        // one stroke of the bow to each tone: long at first, then ever shorter
        var reach = 118 - k * 8, dir = k % 2 ? -1 : 1, sm = p * p * (3 - 2 * p);
        stroke = dir * reach * (sm - .5) * Math.min(1, PH / 400); bowV = .56 + dir * (sm - .5) * (.34 - k * .022);
        shine(-.42 + x / T_UP * .84);
        swell(M, .3 + k / 11 * .7, now); if (Math.random() < .8) puff(3);
        paint();
      } else if (x < T_STOP + .001 || x < T_FALL) {
        if (!phase) {
          phase = 1; marks.forEach(function (b) { b.parentNode.classList.remove("on"); });
          for (i = 0; i < N; i++) { var q = proj(X[i], Y[i]); sx0[i] = q[0]; sy0[i] = q[1]; }
        }
        var f = Math.min(1, (x - T_UP) / (T_STOP - T_UP)), ft = Math.min(x, T_STOP) - T_UP, turn = .5 * (1 - Math.pow(1 - f, 2));
        if (x >= T_STOP && phase === 1) { phase = 2; still(); if (snd) snd.stop(); stage.classList.remove(P + "-ringing"); }
        if (phase < 3) {
          still(); dust.length = 0; clear(); shadows(turn, Math.min(1, f * 1.4));
          for (var n = 0; n < N; n++) {
            i = order[n];
            var w = Math.min(1, Math.max(0, (ft - (i % 37) * .006) / 1.15)); w = 1 - Math.pow(1 - w, 3);
            var h = hang(i, turn), px = sx0[i] + (h[0] - sx0[i]) * w, py = sy0[i] + (h[1] - sy0[i]) * w - Math.sin(w * 3.14) * 24;
            grain(px, py, 1 + (h[2] - 1) * w, h[3] * w, i); fx[i] = px; fy[i] = py;
          }
          flush();
          if (x >= T_STOP && ft >= 1.4) phase = 3;   // held: nothing moves, and nothing is drawn again
        }
        jig = x < T_STOP ? 8 * (1 - f) : 0; stroke = x < T_STOP ? -60 * Math.sin(Math.min(1, f * 1.15) * 3.1416) : 0;
      } else if (x < T_BOW) {
        // it comes down as it pleases: no figure at all
        if (phase < 4) { phase = 4; var side = Math.ceil(Math.sqrt(N)); for (i = 0; i < N; i++) { var k2 = (i * 7919) % N; ox[i] = Math.min(1, Math.max(0, (k2 % side + Math.random()) / side)); oy[i] = Math.min(1, Math.max(0, ((k2 / side | 0) + Math.random()) / side)); } stroke = 0; bowV = .6; away = 9; }
        var t2 = x - T_FALL;
        if (phase === 4) {
          clear(); var airborne = 0;
          for (var m = 0; m < N; m++) {
            i = order[m];
            var fall = .55 + (i % 53) * .012, a2 = Math.min(1, t2 / fall), s2 = 1 / (1 - cd[i] * .42), land = proj(ox[i], oy[i]);
            if (a2 < 1) airborne++;
            grain(fx[i] + (land[0] - fx[i]) * a2, fy[i] + (land[1] - fy[i]) * a2 * a2, s2 + (1 - s2) * a2, cd[i] * (1 - a2), i);
          }
          flush();
          if (!airborne) { for (i = 0; i < N; i++) { X[i] = ox[i]; Y[i] = oy[i]; Z[i] = 0; } phase = 5; paint(); }
        }
      } else {
        if (phase < 6) {
          if (phase < 5) for (i = 0; i < N; i++) { X[i] = ox[i]; Y[i] = oy[i]; }
          phase = 6; scatter(); aim(S.length); bowed(196, 1.15, .14); stage.classList.add(P + "-ringing"); away = 0;
        }
        var p3 = Math.min(1, (x - T_BOW) / 1.25), e3 = p3 * p3 * (3 - 2 * p3);
        for (i = 0; i < N; i++) { X[i] = ox[i] + (tx[i] - ox[i]) * e3 + (Math.random() - .5) * .03 * (1 - p3); Y[i] = oy[i] + (ty[i] - oy[i]) * e3 + (Math.random() - .5) * .03 * (1 - p3); Z[i] *= p3 < 1 ? .93 : 0; }
        stroke = (e3 - .5) * 130; jig = p3 < 1 ? 4 * (1 - p3) : 0;
        if (p3 < 1) { puff(3); swell(LAST, 1 - p3 * p3, now); paint(); } else { still(); away = 9; if (phase === 6) { phase = 7; dust.length = 0; stage.classList.remove(P + "-ringing"); paint(); } }
      }
      var jx = jig ? (Math.random() - .5) * jig : 0, jy = jig ? (Math.random() - .5) * jig : 0, tr = jig ? "translate(" + jx.toFixed(1) + "px," + jy.toFixed(1) + "px)" : "";
      base.style.transform = clamp.style.transform = gleam.style.transform = waveC.style.transform = sand.style.transform = tr;
      ghost.style.opacity = jig > 2.2 ? Math.min(.55, jig / 12) : 0; ghost.style.transform = jig > 2.2 ? "translate(" + (-jx * 2.2).toFixed(1) + "px," + (-jy * 2.2 - 2).toFixed(1) + "px)" : "";
      placeBow();
      if (x < T_OPEN) r.raf = requestAnimationFrame(frame);
    }
    r.raf = requestAnimationFrame(frame);
    r.timers.push(setTimeout(function () { if (G === r) openPage(); }, T_OPEN * 1000 + 60));
  }
  sw.addEventListener("click", function () { if (G) { if (performance.now() - pressed > 1200) openPage(); return; } pressed = performance.now(); start(); });
  var pressed = 0;
  window.addEventListener("pagehide", abort); window.addEventListener("pageshow", abort);

  say(-1);
  setTimeout(later, 600);
  sw.addEventListener("pointerenter", function () { if (snd && snd.warm) snd.warm(); });
  sprinkle();
  drawSwitch();
  if (snd) snd.toggle(lab);
  layout();
  if (window.ResizeObserver) { new ResizeObserver(function () { if (!G) layout(); }).observe(stage); }
  // only when the page itself is put away: scrolling past the plate leaves it exactly as it is
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { if (!es[es.length - 1].isIntersecting && !root.offsetWidth) { until = 0; abort(); } }).observe(stage);
  document.addEventListener("visibilitychange", function again() { if (!root.isConnected) return document.removeEventListener("visibilitychange", again); if (document.hidden) { abort(); if (snd) snd.stop(); until = 0; } });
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

/* a control console of the 1960s with a card reader. Eleven punched cards, one for each main subject, titles punched in the
   IBM 029 character set. One way in: a card goes into the slot; the reading head passes along it and the pen draws what each
   column has punched; at the end the card's window lights, the needles move, the printout prints its sentences, and the card
   comes out on the stacker. The guarded switch lets the console feed itself; it stops halfway back to MANUAL and a page opens.
   Everything moves by the clock, one card at a time, and nothing moves or redraws because the page is scrolled. */
KPiece.kinds["field-technology"] = function (root, d, t) {
  var e = t.esc, C = d.cards, N = C.length, snd = KPiece.sound;
  var CW = 87, X0 = 251, Y0 = 250, RH = 250, ROWS = [12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  root.className = "kpc kpc-field-technology";
  // IBM 029: a zone row and a digit row for letters, one row for digits, two or three for marks
  function code(c) {
    var i;
    if (c >= "0" && c <= "9") return [+c];
    if ((i = "ABCDEFGHI".indexOf(c)) >= 0) return [12, i + 1];
    if ((i = "JKLMNOPQR".indexOf(c)) >= 0) return [11, i + 1];
    if ((i = "STUVWXYZ".indexOf(c)) >= 0) return [0, i + 2];
    return { " ": [], "&": [12], "-": [11], "/": [0, 1], ",": [0, 3, 8], ".": [12, 3, 8], "'": [5, 8] }[c] || [];
  }
  function cx(i) { return X0 + i * CW; }
  function holes(title, rows) {
    var o = "";
    title.split("").forEach(function (c, i) {
      code(c).forEach(function (r) { var k = ROWS.indexOf(r); if (k < rows) o += '<rect class="kft-hole" x="' + (cx(i) - 29) + '" y="' + (Y0 + k * RH - 64) + '" width="58" height="128" rx="6"/>'; });
    });
    return o;
  }
  function link(n, cls, inner) { return '<a class="internal-link ' + cls + '" data-href="' + e(n) + '" href="' + e(n) + '">' + inner + "</a>"; }
  function toggle(cls) {
    return '<svg class="' + cls + '" viewBox="0 0 60 78" aria-hidden="true"><ellipse cx="33" cy="43" rx="26" ry="25" class="kft-tsh"/><circle cx="30" cy="39" r="24" class="kft-esc"/><path class="kft-nut" d="M30,21L45,30V48L30,57L15,48V30Z"/><circle class="kft-collar" cx="30" cy="39" r="11"/><circle cx="30" cy="39" r="6.5" fill="#15130f"/></svg>' +
      '<span class="kft-shake"><svg class="kft-lever" viewBox="0 0 60 78" aria-hidden="true"><path class="kft-bat" d="M25.5,39L21.5,12Q21,2 30,2T38.5,12L34.5,39Z"/><path d="M27.5,36L26,13Q26,9 28,8" class="kft-shine"/><g class="kft-cap"><circle cx="30" cy="9" r="10.5"/><circle cx="27" cy="7" r="3.6"/></g></svg></span>';
  }
  function screws(k) { var o = ""; for (var i = 0; i < k; i++) o += '<i class="kft-screw s' + i + '" style="--r:' + [34, -58, 82, -12, 61, -73][(i * 5 + k) % 6] + 'deg"></i>'; return o; }
  function meter(cls, label, low, high, marks) {
    var tk = "";
    for (var i = 0; i <= marks; i++) { var a = (-50 + i * 100 / marks) * Math.PI / 180; tk += '<path d="M' + (100 + Math.sin(a) * 80).toFixed(1) + "," + (122 - Math.cos(a) * 80).toFixed(1) + "L" + (100 + Math.sin(a) * 94).toFixed(1) + "," + (122 - Math.cos(a) * 94).toFixed(1) + '"/>'; }
    return '<div class="kft-meter ' + cls + '">' + screws(2) + '<div class="kft-bezel"><div class="kft-dial"><svg viewBox="0 0 200 150" role="img" aria-label="' + label + '"><rect class="kft-face" x="2" y="2" width="196" height="146" rx="7"/><g class="kft-ticks">' + tk + '</g><text class="kft-mname" x="100" y="80">' + label + '</text><text x="14" y="112">' + low + '</text><text x="186" y="112" style="text-anchor:end">' + high + "</text>" +
      '<path class="kft-glint" d="M10,40Q60,4 150,9"/></svg><i class="kft-shadow"></i><i class="kft-needle"></i><i class="kft-hub"></i><i class="kft-glass"></i></div></div></div>';
  }
  function strip(k, i) {
    return '<li data-i="' + i + '"><button type="button" class="kft-strip" data-i="' + i + '" aria-label="Put in the card ' + e(k.name) + '"><span class="kft-title">' + e(k.name) + '</span><svg viewBox="0 0 7375 340" preserveAspectRatio="none" aria-hidden="true">' + holes(k.punch, 1) + "</svg></button></li>";
  }
  function pipe(cls) { return '<div class="kft-pipe ' + cls + '" aria-hidden="true"><i></i></div>'; }

  root.innerHTML =
    '<div class="kft-console"><i class="kft-handle l"></i><i class="kft-handle r"></i>' + screws(6) +
    '<div class="kft-top"><div class="kft-engr"><div class="kft-name">' + e(d.title) + "</div><p>" + e(d.lead) + "</p></div>" +
    '<div class="kft-guard"><span class="kft-label">AUTO</span><div class="kft-well"><div class="kft-master">' + toggle("kft-base") + '</div><button type="button" class="kft-cover" aria-label="Lift the cover and switch to AUTO"><i class="kft-lip"></i></button><i class="kft-hinge"></i></div><span class="kft-label">MANUAL</span></div></div>' +
    '<div class="kft-work">' +
    '<div class="kft-deck"><div class="kft-trays"><span class="kft-label kft-hl">HOPPER</span><span class="kft-label kft-sl">STACKER</span><ol class="kft-hopper" aria-label="Cards: waiting in the hopper, then read on the stacker">' + C.map(strip).join("") + "</ol></div></div>" +
    '<div class="kft-reader"><div class="kft-bed"><div class="kft-track"><i class="kft-slot" aria-hidden="true"></i>' +
    '<div class="kft-stage"><span class="kft-empty">PRESS OR DRAG A CARD</span><div class="kft-cardwrap"><canvas class="kft-card" role="img" aria-label="No card in the reader"></canvas><i class="kft-beam"></i></div></div>' +
    '<canvas class="kft-chart" role="img" aria-label="Pen recorder: the punches of the card being read"></canvas></div></div></div>' +
    '<div class="kft-meters">' + meter("kft-load", "CARDS READ", "0", String(N), N) + meter("kft-lean", "BALANCE", "TOOLS", "AI", 14) + pipe("p3") + "</div>" +
    '<div class="kft-results">' + pipe("p2") + '<ol class="kft-ann">' + C.map(function (k, i) {
      var grp = i < 4 ? "tools" : "ai", end = (i === 0 || i === 4 ? " first" : "") + (i === 3 || i === 10 ? " last" : "");
      var glow = "--x:" + [46, 57, 50, 41, 60, 52, 44, 55, 48, 59, 43][i] + "%;--y:" + [58, 50, 62, 54, 47, 60, 52, 45, 63, 51, 56][i] + "%;--b:" + [1.04, .97, 1.08, .95, 1.02, 1.1, .98, 1.05, .93, 1.03, 1][i] + ";--g:" + [104, 118, 96, 125, 110, 92, 121, 101, 114, 98, 108][i] + "deg";
      return '<li class="' + grp + end + '" style="' + glow + '"><div class="kft-win" data-n="' + i + '">' + link(k.name, "kft-wname", "<span>" + e(k.name) + "</span>") + '</div><span class="kft-rule" aria-hidden="true">' + (i === 0 ? "<b>TOOLS</b>" : i === 4 ? "<b>AI</b>" : "") + "</span></li>";
    }).join("") + "</ol></div>" +
    '<div class="kft-printer">' + pipe("p4") + '<div class="kft-mouth"></div><div class="kft-paper" aria-live="polite"></div></div></div></div>' +
    '<div class="kft-air" aria-hidden="true"></div>' +
    '<a class="internal-link kft-way" data-href="' + e(d.opens) + '" href="' + e(d.opens) + '" tabindex="-1" aria-hidden="true">' + e(d.opens) + "</a>";

  function $(s) { return root.querySelector(s); }
  // drawn by the processor: small canvases, and no waiting on the graphics card between frames
  function ctx2d(c) { return c.getContext("2d", { willReadFrequently: true }); }
  function off() { return window.OffscreenCanvas ? new OffscreenCanvas(1, 1) : document.createElement("canvas"); }
  var card = $(".kft-card"), wrap = $(".kft-cardwrap"), track = $(".kft-track"), bed = $(".kft-bed"), stage = $(".kft-stage"), paper = $(".kft-paper");
  var cv = $(".kft-chart"), out = cv.getContext("2d"), cg = card.getContext("2d"), beam = $(".kft-beam"), blank = off(), base_ = off(), pad = off(), face = off(), g = ctx2d(pad), fg = ctx2d(face), hopper = $(".kft-hopper"), trays = $(".kft-trays"), stackLabel = $(".kft-sl"), guard = $(".kft-guard"), way = $(".kft-way");
  var items = [].slice.call(hopper.children), wins = [].slice.call(root.querySelectorAll(".kft-win"));
  var read = C.map(function () { return false; }), queue = [], job = null, raf = 0, run = null;
  var shown = null, ghost = { punch: d.title.toUpperCase(), name: "" }, prog = 0, cw = 0, ch = 0, ratio = 0, zoom = 1, kw = 0, kh = 0, bw = 0, pend = [];

  // ---- sound ----
  var ringing = [], clack = 0;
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
  function column_(c) {
    var k = code(c).length;
    if (!k) return rub(0, 3100, 4, .045, .008);
    rub(0, 1850, 2, .1 + .035 * k, .016); ring(0, 215, .05, .028, 160);
  }
  function snap(up) { rub(0, 2400, 1.4, .34, .022); ring(0, up ? 150 : 120, .3, .09, 70); rub(.012, 5200, 5, .12, .012); }
  function relay(at) { rub(at, 3400, 6, .16, .012); rub(at + .028, 2100, 5, .1, .014); }
  function printSound() { for (var i = 0; i < 5; i++) rub(.04 + i * .03, 2500, 2.5, .07, .009); ring(.2, 240, .05, .03); }
  function hum(at, gain, len, f) { [[1, 1], [2, .6], [3, .28]].forEach(function (h) { if (snd && snd.on) snd.hit({ f: (f || 120) * h[0], type: "triangle", at: at, attack: .18, decay: len, gain: gain * h[1] }); }); }

  // ---- the card and the chart: the blank card and the ruled paper are drawn once, then only what changes ----
  function size() {
    var w = cv.clientWidth, h = cv.clientHeight, r = Math.min(3, (window.devicePixelRatio || 1) * zoom), H = stage.clientHeight;
    if (!w || !h || !H) return;
    var row = items[0].offsetHeight + 2; if (row > 2 && row !== step_) { step_ = row; sort(); }
    trays.style.height = lift * 2 + N * step_ + "px";
    var wide = items[0].offsetWidth; flyers.forEach(function (f) { f.style.setProperty("width", wide + "px", "important"); });
    bw = bed.clientWidth;
    if (w === cw && h === ch && r === ratio && H === kh) return;
    cw = kw = w; ch = h; kh = H; ratio = r;
    cv.width = base_.width = pad.width = Math.round(w * r); cv.height = base_.height = pad.height = Math.round(h * r);
    card.width = blank.width = face.width = Math.round(w * r); card.height = blank.height = face.height = Math.round(H * r);
    stock(); paintCard(); ruled(); chart();
  }
  function stock() {
    var x = ctx2d(blank), i, j;
    x.setTransform(blank.width / 7375, 0, 0, blank.height / 3250, 0, 0);
    x.fillStyle = "#dcc99a"; x.beginPath(); x.moveTo(250, 0); x.lineTo(7300, 0); x.quadraticCurveTo(7375, 0, 7375, 75); x.lineTo(7375, 3175); x.quadraticCurveTo(7375, 3250, 7300, 3250); x.lineTo(75, 3250); x.quadraticCurveTo(0, 3250, 0, 3175); x.lineTo(0, 290); x.closePath(); x.fill();
    x.textAlign = "center"; x.fillStyle = "#8a7a52"; x.font = '130px "Courier New",monospace';
    for (i = 2; i < 12; i++) for (j = 0; j < 80; j++) x.fillText(ROWS[i], cx(j), Y0 + i * RH + 44);
    x.fillStyle = "#6d603f"; x.font = "56px Arial,sans-serif";
    for (j = 0; j < 80; j++) { x.fillText(j + 1, cx(j), Y0 + 2.5 * RH + 25); x.fillText(j + 1, cx(j), 3185); }
  }
  function paintCard() {
    fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, face.width, face.height);
    if (shown) {
      fg.drawImage(blank, 0, 0); fg.setTransform(face.width / 7375, 0, 0, face.height / 3250, 0, 0);
      fg.textAlign = "center"; fg.font = '700 135px "Courier New",monospace';
      for (var i = 0; i < shown.punch.length; i++) {
        var c = shown.punch.charAt(i);
        fg.fillStyle = "#1c1a14"; fg.fillText(c, cx(i), 140); fg.fillStyle = "#141718";
        code(c).forEach(function (row) { fg.fillRect(cx(i) - 29, Y0 + ROWS.indexOf(row) * RH - 64, 58, 128); });
      }
    }
    cg.clearRect(0, 0, card.width, card.height); if (card.width) cg.drawImage(face, 0, 0);
  }
  function ruled() {
    var x = ctx2d(base_), i, y;
    x.setTransform(ratio, 0, 0, ratio, 0, 0);
    x.fillStyle = "#ece5cd"; x.fillRect(0, 0, cw, ch);
    x.strokeStyle = "rgba(150,60,40,.26)"; x.lineWidth = 1; x.beginPath();
    for (i = 0; i <= 80; i += 5) { var p = Math.round((cx(i) - CW / 2) / 7375 * cw) + .5; x.moveTo(p, 0); x.lineTo(p, ch); }
    for (y = 8.5; y < ch - 16; y += 14) { x.moveTo(0, y); x.lineTo(cw, y); }
    x.stroke();
    if (ghost) { x.strokeStyle = "rgba(28,47,85,.1)"; x.lineWidth = 1; x.lineJoin = "round"; trace(x, ghost, ghost.punch.length, false); }
  }
  function trace(g, k, upto, letters) {
    var col = CW / 7375 * cw, base = ch - 22, step = (base - 6) / 11, x = cx(0) / 7375 * cw - col / 2, y = base;
    g.beginPath(); g.moveTo(0, base); g.lineTo(x, base);
    for (var i = 0; i < k.punch.length && i < upto; i++) {
      var h = code(k.punch.charAt(i)), pts = [], part = Math.min(1, upto - i), left = x + i * col;
      h.forEach(function (row, j) { var u = (j + .5) / h.length, top = base - (12 - ROWS.indexOf(row)) * step * .98; pts.push([u - .3 / h.length, base], [u, top], [u + .3 / h.length, base]); });
      pts.push([1, base]); var pu = 0, py = base;
      for (var p = 0; p < pts.length; p++) {
        var u2 = pts[p][0], v = pts[p][1];
        if (u2 > part) { var f = (part - pu) / (u2 - pu); y = py + (v - py) * f; g.lineTo(left + part * col, y); break; }
        g.lineTo(left + u2 * col, v); pu = u2; py = y = v;
      }
    }
    g.stroke();
    if (letters) for (var j = 0; j < k.punch.length && j + 1 <= upto; j++) g.fillText(k.punch.charAt(j), x + (j + .5) * col, ch - 6);
    return [x + Math.min(upto, k.punch.length) * col, y];
  }
  function chart() {
    if (!cw) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base_, 0, 0); g.setTransform(ratio, 0, 0, ratio, 0, 0);
    var at = [8, ch - 22];
    if (shown) {
      g.lineJoin = "round"; g.textAlign = "center"; g.font = "700 " + Math.max(10, Math.min(15, CW / 7375 * cw * 1.6)).toFixed(1) + 'px "Courier New",monospace';
      g.strokeStyle = "#1c2f55"; g.fillStyle = "#1c1a14"; g.lineWidth = 1.5; at = trace(g, shown, prog, true);
    }
    g.strokeStyle = "rgba(0,0,0,.28)"; g.lineWidth = 4; g.beginPath(); g.moveTo(at[0] + 3, 0); g.lineTo(at[0] + 3, at[1] + 4); g.stroke();
    g.strokeStyle = "#8d949a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(at[0], 0); g.lineTo(at[0], at[1]); g.stroke();
    g.fillStyle = "#a7331f"; g.beginPath(); g.arc(at[0], at[1], 3.6, 0, 7); g.fill();
    out.clearRect(0, 0, cv.width, cv.height); out.drawImage(pad, 0, 0);
  }

  // ---- the card under the head ----
  function draw(k) {
    card.setAttribute("aria-label", "Punched card reading " + k.name);
    paintCard(); stage.classList.add("has"); beam.style.transform = "translateX(-60px)";
  }
  // where the card is wider than the bed, card and chart slide together so the head stays in sight
  function head(col) {
    beam.style.transform = "translateX(" + ((cx(col) - 43.5) / 7375 * kw).toFixed(1) + "px)";
    if (kw > bw) track.style.transform = "translateX(" + -Math.round(Math.max(0, Math.min(kw - bw, cx(col) / 7375 * kw - bw * .65))) + "px)";
  }

  // ---- what a read card leads to ----
  function pulse(cls, delay) {
    var p = $(".kft-pipe." + cls + " i"); if (!p || t.calm || !p.animate) return;
    var v = cls !== "p3", len = v ? 9 : 18, ax = v ? "Y" : "X";
    var from = cls === "p3" ? len : -16, to = cls === "p3" ? -16 : len;
    p.animate([{ transform: "translate" + ax + "(" + from + "px)", opacity: 1 }, { transform: "translate" + ax + "(" + to + "px)", opacity: 1 }], { duration: 300, delay: delay || 0, easing: "ease-in-out" });
  }
  function needle(cls, a) {
    root.querySelector("." + cls + " .kft-needle").style.transform = "rotate(" + a + "deg)";
    root.querySelector("." + cls + " .kft-shadow").style.transform = "translate(4px,3px) rotate(" + a + "deg)";
  }
  function answer() {
    var a = 0, b = 0; read.forEach(function (v, i) { if (v) { if (i < 4) a++; else b++; } });
    needle("kft-load", -50 + 100 * (a + b) / N); needle("kft-lean", 50 * (b / 7 - a / 4));
    root.querySelectorAll(".kft-load .kft-ticks path").forEach(function (p, i) { p.classList.toggle("on", i > 0 && i <= a + b); });
  }
  function sheet(key, name, say) {
    return '<div class="kft-sheet" data-k="' + key + '">' + (name ? '<div class="kft-head">' + link(name, "kft-ptitle", e(name)) + "</div>" : "") + "<p>" + say.map(e).join(" ") + "</p></div>";
  }
  paper.innerHTML = sheet("rest", "", d.rest) + C.map(function (k, i) { return sheet(i, k.name, k.say); }).join("") + sheet("last", d.opens, d.last);
  var front = null;
  function print(key) {
    var next = key === null ? null : paper.querySelector('[data-k="' + key + '"]');
    if (front && front !== next) front.classList.remove("on");
    front = next; if (!next) return; next.classList.add("on"); if (next.scrollTop) next.scrollTop = 0;
    if (!t.calm && key !== "rest" && next.animate) next.animate([{ transform: "translateY(-100%)" }, { transform: "none" }], { duration: 340, easing: "steps(10)" });
  }
  // each tray keeps the order of the deck: unread cards in the hopper, read ones on the stacker below it
  var step_ = 27, lift = 24;
  function sort() {
    var unread = read.filter(function (v) { return !v; }).length, a = 0, b = 0;
    items.forEach(function (li, i) { li.style.transform = "translateY(" + (read[i] ? lift * 2 + unread * step_ + b++ * step_ : lift + a++ * step_) + "px)"; li.classList.toggle("stacked", read[i]); });
    stackLabel.style.transform = "translateY(" + (lift + unread * step_) + "px)";
  }
  function lamp(i, v) { wins[i].classList.toggle("on", v); wins[i].firstChild.setAttribute("aria-label", v ? "Print the card " + C[i].name + " again" : C[i].name); }
  function after(ms, f) { if (t.calm) f(); else pend.push(setTimeout(f, ms)); }
  function finish(i) {
    read[i] = true; lamp(i, true); pulse("p2"); relay(.2); ring(.34, 1500 + read.filter(Boolean).length * 70, .035, .3);
    after(40, function () { pulse("p3", 220); pulse("p4", 220); answer(); });
    after(90, function () { print(i); printSound(); });
    after(140, function () { items[i].classList.remove("out", "waiting"); sort(); });
  }

  // ---- one card at a time ----
  var flyers = C.map(function (k) {
    var f = document.createElement("button"); f.type = "button"; f.className = "kft-strip kft-flying"; f.tabIndex = -1;
    f.innerHTML = '<span class="kft-title">' + e(k.name) + "</span>"; $(".kft-air").appendChild(f); return f;
  });
  function fly(i, from) {
    var li = items[i], b = li.firstChild, f = flyers[i], a = from || b.getBoundingClientRect(), base = root.getBoundingClientRect(), to = bed.getBoundingClientRect();
    if (t.calm || !f.animate) return;
    var x = (a.left - base.left) / zoom, y = (a.top - base.top) / zoom, x2 = (to.left - base.left - a.width * .5) / zoom, y2 = (to.top + to.height * .3 - base.top) / zoom;
    f.animate([{ transform: "translate(" + x + "px," + y + "px)", opacity: 1, visibility: "visible" }, { transform: "translate(" + x2 + "px," + y2 + "px) scale(.8)", opacity: .2, visibility: "visible" }], { duration: 320, easing: "ease-in" });
  }
  function begin(q) {
    var k = C[q.i], len = k.punch.length;
    job = { i: q.i, len: len, col: -1, done: false, t0: performance.now(), ts: q.dur ? q.dur * .2 : .46, tr: q.dur ? q.dur * .62 : .3 + len * .042, te: q.dur ? q.dur * .18 : .7 };
    items[q.i].classList.remove("waiting"); fly(q.i, q.from); items[q.i].classList.add("out");
    var old = shown; shown = k; prog = 0; if (old) { ghost = old; ruled(); }
    draw(k); wrap.style.transform = "translateX(-103%)"; track.style.transform = "none"; chart();
    rub(0, 2700, .8, .12, job.ts, "bandpass", 1500, .06); rub(job.ts * .9, 1300, 2, .2, .028); ring(job.ts * .9, 170, .12, .06, 120);
    root.dispatchEvent(new CustomEvent("kft-card", { detail: ["in", q.i] }));
    raf = requestAnimationFrame(step);
  }
  function step(now) {
    var j = job; if (!j) return;
    var s = Math.max(0, (performance.now() - j.t0) / 1000), u = Math.min(1, s / j.ts);
    wrap.style.transform = u < 1 ? "translateX(" + (-103 * Math.pow(1 - u, 3)).toFixed(2) + "%)" : "none";
    if (s >= j.ts && !j.done) {
      prog = Math.min(j.len, (s - j.ts) / j.tr * j.len);
      var col = Math.min(j.len - 1, Math.floor(prog));
      if (col !== j.col) { j.col = col; head(col); if (now - clack > 75) { clack = now; column_(C[j.i].punch.charAt(col)); } }
      chart();
      if (prog >= j.len) { j.done = true; j.end = s; finish(j.i); }
    }
    if (j.done && s >= j.end + j.te) {
      job = null; root.dispatchEvent(new CustomEvent("kft-card", { detail: ["done", j.i] }));
      if (queue.length) begin(queue.shift()); else if (run) ending();
      return;
    }
    raf = requestAnimationFrame(step);
  }
  // pressed or dropped: at once if the reader is free, otherwise the card waits its turn in the slot
  function put(i, from) {
    if (run) return;
    if ((job && job.i === i && !job.done) || queue.some(function (q) { return q.i === i; })) return;
    rub(0, 2200, 1.5, .2, .03); ring(0, 190, .09, .05, 130);
    if (t.calm) { if (shown) { ghost = shown; ruled(); } shown = C[i]; prog = shown.punch.length; draw(shown); head(prog - 1); chart(); finish(i); return; }
    if (job) { items[i].classList.add("waiting"); queue.push({ i: i }); return; }
    begin({ i: i, from: from });
  }
  // empty the reader and set the trays, lamps and needles to the given cards
  function reset(set) {
    cancelAnimationFrame(raf); pend.forEach(clearTimeout); pend = []; job = null; queue = [];
    read = set.slice(); shown = null; ghost = { punch: d.title.toUpperCase() }; prog = 0;
    paintCard(); card.setAttribute("aria-label", "No card in the reader"); ruled(); stage.classList.remove("has"); wrap.style.transform = "none"; track.style.transform = "none";
    items.forEach(function (li, i) { li.classList.remove("out", "waiting"); lamp(i, read[i]); });
    sort(); answer(); chart(); print("rest");
  }

  // ---- the show ----
  function file() { var w = window.app && window.app.workspace, f = w && w.getActiveFile && w.getActiveFile(); return f ? f.path : ""; }
  // left, not merely scrolled away: another file is open, or the pane itself is hidden
  function gone() { return (run && file() !== run.file) || (root.isConnected && !root.offsetWidth); }
  function when(s, f) { var r = run; r.timers.push(setTimeout(function () { if (run !== r) return; if (gone()) return stopShow(); f(); }, s * 1000)); }
  function esc_(ev) { if (ev.key === "Escape" && run) { ev.preventDefault(); ev.stopPropagation(); stopShow(); } }
  function stopShow() {
    var r = run; if (!r) return; run = null;
    r.timers.forEach(clearTimeout); document.removeEventListener("keydown", esc_, true); window.removeEventListener("pagehide", stopShow);
    if (snd && !r.opened) snd.stop();
    guard.classList.remove("open", "auto", "half"); trays.style.opacity = ""; reset(r.was);
  }
  function openPage() {
    var r = run; if (!r || r.opened) return;
    if (!root.isConnected || !root.offsetWidth || file() !== r.file) return stopShow();
    r.opened = true; way.click(); r.timers.push(setTimeout(stopShow, 700));
  }
  var PACE = [3.0, 2.6, 2.2, 1.9, 1.6, 1.4, 1.25, 1.15, 1.05, 1.0, 1.0];
  function show() {
    if (run) return;
    if (t.calm) return way.click();
    if (snd) snd.stop(); ringing = [];
    var was = read.slice(); if (job && !job.done) was[job.i] = true;
    run = { timers: [], opened: false, was: was, file: file() };
    when(.12, function () { reset(C.map(function () { return false; })); print(null); });
    document.addEventListener("keydown", esc_, true); window.addEventListener("pagehide", stopShow);
    trays.style.opacity = ".86";
    guard.classList.add("open"); rub(0, 1500, 2, .2, .05); ring(0, 320, .07, .09, 260); rub(.3, 900, 3, .16, .03);
    when(.75, function () { guard.classList.add("auto"); snap(true); ring(0, 70, .34, .3, 45); relay(.12); hum(.4, .02, .9); });
    when(1.6, function () {
      var at = 0;
      PACE.forEach(function (p, n) { hum(at, .01 + n * .0022, p, 112 + n); at += p; });
      queue = PACE.map(function (p, i) { return { i: i, dur: p }; }); begin(queue.shift());
    });
  }
  // the last card is in, its window lit and its sentences out: the switch starts back
  function ending() {
    hum(0, .026, 1.3, 120); hum(0, .019, 1.3, 150); hum(0, .016, 1.3, 180);
    when(.5, function () { guard.classList.remove("auto"); guard.classList.add("half"); rub(0, 700, 3, .12, .7, "bandpass", 420, .3); });
    when(1.6, function () {
      if (snd) snd.stop(); ringing = []; ring(0, 130, .3, .12, 70); rub(0, 2600, 2, .22, .02); hum(0, .034, 1.5, 120);
      pulse("p4"); print("last"); printSound();
    });
    when(3.5, openPage);
  }

  // ---- paint ----
  function hammered() {
    var S = 360, c = document.createElement("canvas"); c.width = c.height = S; var x = c.getContext("2d"), s = 5;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    x.fillStyle = "#6c786b"; x.fillRect(0, 0, S, S);
    for (var i = 0; i < 2300; i++) {
      var px = rnd() * S, py = rnd() * S, r = 3 + rnd() * 6;
      for (var dx = -S; dx <= S; dx += S) for (var dy = -S; dy <= S; dy += S) {
        var X = px + dx, Y = py + dy; if (X < -12 || Y < -12 || X > S + 12 || Y > S + 12) continue;
        var gr = x.createLinearGradient(X - r, Y - r, X + r, Y + r); gr.addColorStop(0, "rgba(20,30,20,.3)"); gr.addColorStop(.5, "rgba(120,135,118,0)"); gr.addColorStop(1, "rgba(235,245,215,.27)");
        x.fillStyle = gr; x.beginPath(); x.ellipse(X, Y, r, r * .82, .6, 0, 7); x.fill();
      }
    }
    for (i = 0; i < 9000; i++) { x.fillStyle = i % 2 ? "rgba(255,255,230,.1)" : "rgba(0,12,0,.13)"; x.fillRect(rnd() * S, rnd() * S, 1.4, 1.4); }
    return "url(" + c.toDataURL() + ")";
  }
  // chipped down to the primer at the edges
  function worn(W, H, k, place, seed) {
    var c = document.createElement("canvas"); c.width = W; c.height = H; var x = c.getContext("2d"), s = seed;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function blob(X, Y, r, dx, dy, fill, pts) { x.beginPath(); pts.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](X + dx + Math.cos(i / pts.length * 6.283) * r * p, Y + dy + Math.sin(i / pts.length * 6.283) * r * p * .7); }); x.closePath(); x.fillStyle = fill; x.fill(); }
    for (var i = 0; i < k; i++) {
      var at = place(rnd), r = 1.2 + Math.pow(rnd(), 2.4) * 8, pts = [];
      for (var j = 0; j < 11; j++) pts.push(.45 + rnd() * .9);
      blob(at[0], at[1], r, 1, 1.2, "rgba(225,232,205,.55)", pts);
      blob(at[0], at[1], r, -.5, -.6, "rgba(10,14,8,.75)", pts);
      blob(at[0], at[1], r, 0, 0, rnd() < .65 ? "#8c5038" : "#a9774f", pts);
      if (r > 3.5) blob(at[0] + r * .15, at[1] + r * .1, r * .45, 0, 0, rnd() < .5 ? "#55524a" : "#8f8c82", pts.slice().reverse());
    }
    return "url(" + c.toDataURL() + ")";
  }
  function near(r, m) { return Math.pow(r(), 3.2) * m; }
  [["--et", worn(900, 34, 90, function (r) { return [r() * 900, near(r, 30) + 1]; }, 11)],
   ["--eb", worn(900, 34, 110, function (r) { return [r() * 900, 33 - near(r, 30)]; }, 23)],
   ["--el", worn(34, 700, 70, function (r) { return [near(r, 30) + 1, r() * 700]; }, 37)],
   ["--er", worn(34, 700, 70, function (r) { return [33 - near(r, 30), r() * 700]; }, 41)],
   ["--ham", hammered()]].forEach(function (v) { root.style.setProperty(v[0], v[1]); });

  // ---- hands ----
  var drag = null, dragged = false;
  hopper.parentElement.addEventListener("pointerdown", function (ev) {
    var b = ev.target.closest(".kft-strip"); if (!b || run || ev.button) return;
    dragged = false; drag = { b: b, i: +b.dataset.i, x: ev.clientX, y: ev.clientY, id: ev.pointerId };
  });
  hopper.parentElement.addEventListener("pointermove", function (ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!dragged && Math.abs(dx) + Math.abs(dy) < 8) return;
    if (!dragged) { dragged = true; drag.b.classList.add("kft-drag"); try { drag.b.setPointerCapture(drag.id); } catch (x) {} rub(0, 1600, 2, .1, .03); }
    drag.b.style.setProperty("transform", "translate(" + dx / zoom + "px," + dy / zoom + "px)", "important");
    var r = bed.getBoundingClientRect(); $(".kft-reader").classList.toggle("over", ev.clientX > r.left - 30 && ev.clientX < r.right && ev.clientY > r.top - 30 && ev.clientY < r.bottom + 30);
  });
  function drop(ev) {
    var q = drag; drag = null; if (!q || !dragged) return;
    var into = ev.type === "pointerup" && $(".kft-reader").classList.contains("over"), from = q.b.getBoundingClientRect();
    $(".kft-reader").classList.remove("over"); q.b.classList.remove("kft-drag"); q.b.style.removeProperty("transform");
    if (into) put(q.i, from);
    else if (!t.calm && q.b.animate) { var now = q.b.getBoundingClientRect(); q.b.animate([{ transform: "translate(" + (from.left - now.left) / zoom + "px," + (from.top - now.top) / zoom + "px)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); }
    setTimeout(function () { dragged = false; }, 0);
  }
  hopper.parentElement.addEventListener("pointerup", drop);
  hopper.parentElement.addEventListener("pointercancel", drop);
  root.addEventListener("click", function (ev) {
    var a = ev.target.closest("a.internal-link");
    if (a) {
      // a lit window is a result: pressing it prints its card again
      var win = a.closest(".kft-win");
      if (win && win.classList.contains("on")) { ev.preventDefault(); ev.stopPropagation(); if (!run) { var i = +win.dataset.n; relay(0); pulse("p4"); print(i); printSound(); } return; }
      if (window.app && window.app.workspace) { ev.preventDefault(); ev.stopPropagation(); var to = a.getAttribute("data-href"), split = ev.ctrlKey || ev.metaKey; if (a !== way) stopShow(); window.app.workspace.openLinkText(to, "", split); }
      else if (a !== way && run) stopShow();
      return;
    }
    if (ev.target.closest(".kft-cover")) return show();
    var s = ev.target.closest(".kft-strip"); if (s && !dragged) put(+s.dataset.i);
  });
  // wider than the reading column where the pane allows, and larger as a whole on a large screen; set only on a real change of size
  var set_ = "";
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var vw = view.clientWidth, vh = Math.min(view.clientHeight || window.innerHeight, window.innerHeight);
    var z = Math.round(Math.max(1, Math.min(1.6, (vw - 40) / 1140, (vh - 66) / 892)) * 100) / 100;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1140 * z, vw - 24))), key = w + " " + vw + " " + col.clientWidth + " " + z;
    if (key === set_) return; set_ = key; zoom = z;
    root.style.zoom = z; root.style.width = w / z + "px"; root.style.maxWidth = "none";
    root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (vw - w) / 2 - col.getBoundingClientRect().left) / z + "px";
    size();
  }
  if (window.ResizeObserver) { new ResizeObserver(widen).observe(root.parentElement); new ResizeObserver(size).observe(cv); window.addEventListener("resize", widen); }
  widen(); reset(read); size();
  root.addEventListener("pointerenter", function () { if (snd && snd.warm) snd.warm(); });
  window.addEventListener("pageshow", stopShow);
  if (snd) snd.toggle(root);
};

/* field-war: the map table on its stone wall. A worn oak table under one hanging lamp, a campaign map of no country, ten weighted
   markers, one for each subject, and one lever that lets the guns in. Under the map lies the wall of dark stone
   that the table stands on. */
KPiece.kinds['field-war'] = function (root, d, t) {
  var P = 'kpc-field-war', e = t.esc, calm = t.calm || matchMedia('(prefers-reduced-motion:reduce)').matches;
  var M = d.slabs, N = M.length, K = Math.min(1.6, window.devicePixelRatio || 1);
  function link(page, text, cls) { return '<a class="internal-link ' + (cls || '') + '" data-href="' + e(page) + '" href="' + e(page) + '">' + e(text || page) + '</a>'; }
  root.className = 'kpc ' + P;
  root.innerHTML = '<div class="wt-stand"><div class="wt-room"><canvas class="wt-table" aria-hidden="true"></canvas>' +
    '<div class="wt-clip"><div class="wt-sheet"><canvas class="wt-map" aria-hidden="true"></canvas><canvas class="wt-pencil" aria-hidden="true"></canvas>' +
    '<div class="wt-slip wt-rest"><p class="wt-up">' + link(d.up) + '</p><p class="wt-title" role="heading" aria-level="1">' + e(d.title) + '</p><p>' + e(d.line) + '</p><p class="wt-more">' + e(d.more) + '</p></div>' +
    M.map(function () { return '<canvas class="wt-sh" aria-hidden="true"></canvas>'; }).join('') +
    M.map(function (m, i) { return '<button type="button" class="wt-mk" data-i="' + i + '" aria-expanded="false"><canvas aria-hidden="true"></canvas><span class="wt-name">' + e(m.page).replace('itarianism', 'itarian&shy;ism') + '</span></button>'; }).join('') +
    M.map(function (m, i) { return '<div class="wt-slip wt-disp" data-i="' + i + '"><p class="wt-head" role="heading" aria-level="2">' + link(m.page) + '</p>' + m.say.concat(m.slip || []).map(function (s) { return '<p>' + e(s) + '</p>'; }).join('') + '<button type="button" class="wt-away" aria-label="Put the slip away">×</button></div>'; }).join('') +
    '</div></div><canvas class="wt-light" aria-hidden="true"></canvas>' +
    '<canvas class="wt-air" aria-hidden="true"></canvas><canvas class="wt-grit" aria-hidden="true"></canvas><canvas class="wt-grit" aria-hidden="true"></canvas><div class="wt-hang" aria-hidden="true"><canvas class="wt-cone"></canvas><i class="wt-cord"></i><canvas class="wt-shade"></canvas></div>' +
    '<button type="button" class="wt-lever"><canvas class="wt-quad" aria-hidden="true"></canvas><span class="wt-arm" aria-hidden="true"><i></i><b></b></span><span class="wt-plate">Let the guns begin</span></button>' +
    '<div class="wt-corner"></div>' + link(d.against.page, d.against.page, 'wt-way') + '</div></div><div class="ww-host"></div><div class="wt-black" aria-hidden="true"></div><button type="button" class="wt-back">Lay the map back</button>';
  var wall = warWall(root.querySelector('.ww-host'), d, t, link);

  function $(s) { return root.querySelector(s); }
  function $$(s) { return [].slice.call(root.querySelectorAll(s)); }
  var room = $('.wt-room'), sheet = $('.wt-sheet'), light = $('.wt-light'), dark = $('.wt-black'), hang = $('.wt-hang'), stand = $('.wt-stand'), stage = $('.wt-room'), host = $('.ww-host'), sweep = $('.ww-sweep'), back = $('.wt-back'), pencil = $('.wt-pencil'), grit = $$('.wt-grit'), plate = $('.wt-plate'),
    air = $('.wt-air'), lever = $('.wt-lever'), arm = $('.wt-arm'), way = $('.wt-way'), rest = $('.wt-rest'), slips = $$('.wt-disp'), mks = $$('.wt-mk'), shs = $$('.wt-sh');
  way.tabIndex = -1; way.setAttribute('aria-hidden', 'true');
  var W = 0, H = 0, G = {}, open = -1, running = null, here = false, hands = null, narrowView = null, trails = [];
  var mk = mks.map(function (el, i) { return { el: el, sh: shs[i], x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, z: 0, vz: 0, tz: 0, tilt: 0, u: null, v: null, held: false }; });
  var aim = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0 };

  /* ---------- sound: wood, lead, paper, and guns a long way off ---------- */
  var snd = KPiece.sound;
  var collect = null;
  function hit(o) { if (collect) collect.push(o); else if (snd && snd.on) snd.hit(o); }
  function noise(at, f, q, gain, decay, type, to, attack) { hit({ noise: 1, at: at, f: f, q: q, gain: gain, decay: decay, type: type, to: to, attack: attack }); }
  function tone(at, f, gain, decay, to, type, attack) { hit({ at: at, f: f, gain: gain, decay: decay, to: to, type: type, attack: attack }); }
  function sLift() { noise(0, 900, 1.4, .1, .09, 'bandpass', 1800, .02); tone(0, 210, .05, .06, 260); }
  function sKnock(k) { k = k || 1; tone(0, 118, .34 * k, .11, 62); noise(0, 520, 1.1, .3 * k, .045, 'lowpass'); noise(.004, 2300, 3, .07 * k, .02); tone(.01, 310, .06 * k, .05, 240, 'triangle'); noise(.09, 420, 1, .08 * k, .03, 'lowpass'); }
  function sSlip() { noise(0, 2600, .8, .07, .2, 'bandpass', 1200, .03); noise(.16, 4200, .9, .04, .1); for (var i = 0; i < 7; i++) { noise(.26 + i * .07 + Math.random() * .025, 3100, 4, .09, .018); tone(.262 + i * .07, 190, .05, .022, 130, 'triangle'); } }
  function sCreak() { tone(0, 540, .016, .3, 470, 'triangle', .08); tone(.34, 480, .011, .26, 520, 'triangle', .07); }

  /* ---------- drawing, once for each width ---------- */
  var seed = 7; function rnd() { return (seed = seed * 16807 % 2147483647) / 2147483647; }
  function canvas(c, w, h) { c.width = Math.round(w * K); c.height = Math.round(h * K); c.style.width = w + 'px'; c.style.height = h + 'px'; var g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, w, h); return g; }
  function poly(g, p) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }
  function lattice() { var a = []; for (var i = 0; i < 4096; i++) a[i] = rnd(); return function (x, y) { var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); function v(i, j) { return a[((i & 63) * 64 + (j & 63))]; } var p = v(xi, yi) + (v(xi + 1, yi) - v(xi, yi)) * fx, q = v(xi, yi + 1) + (v(xi + 1, yi + 1) - v(xi, yi + 1)) * fx; return p + (q - p) * fy; }; }
  function wood(g, x0, y0, x1, y1, base, n) {
    g.fillStyle = base; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    for (var i = 0; i < n; i++) { var y = y0 + rnd() * (y1 - y0), x = x0 + rnd() * (x1 - x0) - 100, l = 60 + rnd() * 320; g.strokeStyle = rnd() < .62 ? 'rgba(10,5,1,' + (.08 + rnd() * .28) + ')' : 'rgba(214,166,108,' + (.03 + rnd() * .1) + ')'; g.lineWidth = .5 + rnd() * 1.8; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + rnd() * 7 - 3.5, x + l * .7, y + rnd() * 7 - 3.5, x + l, y + rnd() * 5 - 2.5); g.stroke(); }
  }
  function drawTable() {
    seed = 41; var g = canvas($('.wt-table'), W, H), T = G.table;
    // the wall behind, rough and nearly lost in the dark
    g.fillStyle = '#14130f'; g.fillRect(0, 0, W, H);
    for (var i = 0; i < W * 2.2; i++) { g.fillStyle = rnd() < .5 ? 'rgba(190,176,140,.05)' : 'rgba(0,0,0,.3)'; g.fillRect(rnd() * W, rnd() * (H - 30), 1 + rnd() * 3, 1 + rnd() * 2); }
    // two heavy feet, standing on the stone floor that is the top of the wall
    [G.narrow ? 30 : 92, W - (G.narrow ? 30 : 92)].forEach(function (fx) {
      var fw = G.narrow ? 30 : 58, y = T.bot - 4, b = H - 6;
      var sh = g.createRadialGradient(fx + 14, b, 4, fx + 14, b, fw * 1.6); sh.addColorStop(0, 'rgba(0,0,0,.85)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); g.save(); g.translate(0, b); g.scale(1, .22); g.translate(0, -b); g.fillStyle = sh; g.fillRect(fx - fw * 2, b - fw * 2, fw * 4, fw * 4); g.restore();
      g.save(); poly(g, [[fx - fw / 2, y], [fx + fw / 2, y], [fx + fw * .36, b - 8], [fx + fw * .48, b - 5], [fx + fw * .48, b], [fx - fw * .48, b], [fx - fw * .48, b - 5], [fx - fw * .36, b - 8]]); g.clip();
      wood(g, fx - fw, y, fx + fw, b, '#3a2410', 60); var lg = g.createLinearGradient(fx - fw / 2, 0, fx + fw / 2, 0); lg.addColorStop(0, 'rgba(255,212,150,.22)'); lg.addColorStop(.5, 'rgba(0,0,0,.1)'); lg.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = lg; g.fillRect(fx - fw, y, fw * 2, b - y); g.restore();
    });
    var out = [[T.xt, T.top], [W - T.xt, T.top], [W - 2, T.bot], [2, T.bot]];
    g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 30; g.shadowOffsetY = 12; poly(g, out); g.fillStyle = '#2a190b'; g.fill(); g.restore();
    g.save(); poly(g, out); g.clip(); wood(g, 0, T.top, W, T.bot, '#3d2712', W * .9);
    // boards
    for (var y = T.top + 70; y < T.bot; y += 96 + rnd() * 20) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(0, y, W, 2); g.fillStyle = 'rgba(255,215,160,.09)'; g.fillRect(0, y + 2, W, 1); }
    g.restore();
    // the heavy rails: lit lip above, shadow inside
    var I = G.map;
    function rail(p, a, b, x0, y0, x1, y1) { g.save(); poly(g, p); g.clip(); var gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); wood(g, 0, T.top, W, T.bot, '#4a2e15', W * .35); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); poly(g, p); g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 1; g.stroke(); }
    var it = [I.x0t - 3, I.y0 - 3], itr = [W - I.x0t + 3, I.y0 - 3], ib = [I.x0b - 3, I.y1 + 3], ibr = [W - I.x0b + 3, I.y1 + 3];
    rail([out[0], out[1], itr, it], 'rgba(255,214,150,.3)', 'rgba(0,0,0,.45)', 0, T.top, 0, I.y0);
    rail([out[0], it, ib, out[3]], 'rgba(255,214,150,.2)', 'rgba(0,0,0,.4)', 0, 0, I.x0b, 0);
    rail([out[1], out[2], ibr, itr], 'rgba(0,0,0,.45)', 'rgba(0,0,0,.15)', W - I.x0b, 0, W, 0);
    rail([ib, ibr, out[2], out[3]], 'rgba(255,218,158,.26)', 'rgba(0,0,0,.6)', 0, I.y1, 0, T.bot);
    g.fillStyle = 'rgba(255,224,170,.38)'; g.fillRect(3, T.bot - 17, W - 6, 1.4);
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(3, T.bot - 16, W - 6, 16);
    // the thickness of the top, and the deep rail under it with its pegs
    var fy = T.bot, fh = 30, fx = 34;
    g.save(); poly(g, [[fx, fy], [W - fx, fy], [W - fx - 8, fy + fh], [fx + 8, fy + fh]]); g.clip(); wood(g, 0, fy, W, fy + fh, '#2b1a0b', W * .18); var ag = g.createLinearGradient(0, fy, 0, fy + fh); ag.addColorStop(0, 'rgba(0,0,0,.75)'); ag.addColorStop(.3, 'rgba(0,0,0,.1)'); ag.addColorStop(.86, 'rgba(255,208,140,.14)'); ag.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = ag; g.fillRect(0, fy, W, fh); g.restore();
    for (var peg = 0; peg < 9; peg++) { var px = fx + 26 + peg * (W - 2 * fx - 52) / 8; var pr = g.createRadialGradient(px - 1.5, fy + fh * .5 - 1.5, .5, px, fy + fh * .5, 4.5); pr.addColorStop(0, '#8f7a55'); pr.addColorStop(1, '#140c04'); g.fillStyle = pr; g.beginPath(); g.arc(px, fy + fh * .5, 4, 0, 7); g.fill(); }
    g.save(); g.globalCompositeOperation = 'destination-out'; poly(g, [it, itr, ibr, ib]); g.fill(); g.restore();
    // dents, scratches, old cigarette burns on the edge
    for (var j = 0; j < 130; j++) { var side = j % 3, x = side === 0 ? rnd() * W : side === 1 ? rnd() * I.x0b : W - rnd() * I.x0b, yy = side === 0 ? I.y1 + 6 + rnd() * (T.bot - I.y1 - 8) : T.top + rnd() * (T.bot - T.top); g.strokeStyle = rnd() < .5 ? 'rgba(0,0,0,.45)' : 'rgba(230,188,130,.28)'; g.lineWidth = .6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + rnd() * 14 - 7, yy + rnd() * 3 - 1.5); g.stroke(); }
    // iron at the corners
    [[out[0], 1, 1], [out[1], -1, 1], [out[2], -1, -1], [out[3], 1, -1]].forEach(function (c) {
      var x = c[0][0], y = c[0][1], sx = c[1], sy = c[2], L = G.narrow ? 30 : 58, h = G.narrow ? 10 : 17;
      poly(g, [[x, y], [x + sx * L, y], [x + sx * L, y + sy * h], [x + sx * h, y + sy * h], [x + sx * h, y + sy * L], [x, y + sy * L]]);
      var gr = g.createLinearGradient(x, y, x + sx * L, y + sy * L); gr.addColorStop(0, '#54524c'); gr.addColorStop(.5, '#26241f'); gr.addColorStop(1, '#3d3a34'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(0,0,0,.8)'; g.stroke();
      [[L * .78, h / 2], [h / 2, L * .78], [h / 2, h / 2]].forEach(function (r) { var rx = x + sx * r[0], ry = y + sy * r[1]; var gg = g.createRadialGradient(rx - 1.5, ry - 1.5, .5, rx, ry, 4); gg.addColorStop(0, '#b4ac98'); gg.addColorStop(1, '#1b1915'); g.fillStyle = gg; g.beginPath(); g.arc(rx, ry, 3.6, 0, 7); g.fill(); });
    });
  }
  function drawMap() {
    seed = 1914; var I = G.map, g = canvas($('.wt-map'), W, H), x0 = I.x0b, x1 = W - I.x0b, y0 = I.y0, y1 = I.y1, w = x1 - x0, h = y1 - y0, noiseA = lattice(), noiseB = lattice();
    // the outline of a sheet handled for years
    var edge = [];
    function side(ax, ay, bx, by) { var n = Math.ceil(Math.hypot(bx - ax, by - ay) / 16); for (var i = 0; i < n; i++) { var u = i / n; edge.push([ax + (bx - ax) * u + (rnd() - .5) * 3, ay + (by - ay) * u + (rnd() - .5) * 3]); } }
    side(I.x0t, y0, W - I.x0t, y0); side(W - I.x0t, y0, x1, y1); side(x1, y1, x0, y1); side(x0, y1, I.x0t, y0);
    g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 9; g.shadowOffsetY = 4; poly(g, edge); g.fillStyle = '#c3b48f'; g.fill(); g.restore();
    g.save(); poly(g, edge); g.clip();
    // the ground: heights from two layers of noise, tinted and contoured
    function high(x, y) { return noiseA(x / 190 + 3, y / 190 + 9) * .72 + noiseB(x / 74, y / 74) * .28; }
    var S = 7, nx = Math.ceil(w / S) + 1, ny = Math.ceil(h / S) + 1, F = [];
    for (var j = 0; j <= ny; j++) { F[j] = []; for (var i = 0; i <= nx; i++) { var v = high(i * S, j * S); F[j][i] = v; g.fillStyle = v > .5 ? 'rgba(128,84,40,' + ((v - .5) * .62).toFixed(3) + ')' : 'rgba(84,108,72,' + ((.5 - v) * .5).toFixed(3) + ')'; g.fillRect(x0 + i * S - S / 2, y0 + j * S - S / 2, S, S); } }
    for (var L = .26, n = 0; L < .8; L += .045, n++) {
      g.beginPath();
      for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
        var a = F[j][i], b = F[j][i + 1], c = F[j + 1][i + 1], q = F[j + 1][i], p = [], X = x0 + i * S, Y = y0 + j * S;
        if (a > L !== b > L) p.push([X + S * (L - a) / (b - a), Y]); if (b > L !== c > L) p.push([X + S, Y + S * (L - b) / (c - b)]);
        if (q > L !== c > L) p.push([X + S * (L - q) / (c - q), Y + S]); if (a > L !== q > L) p.push([X, Y + S * (L - a) / (q - a)]);
        for (var k = 0; k + 1 < p.length; k += 2) { g.moveTo(p[k][0], p[k][1]); g.lineTo(p[k + 1][0], p[k + 1][1]); }
      }
      g.strokeStyle = n % 4 === 2 ? 'rgba(112,66,28,.6)' : 'rgba(112,66,28,.3)'; g.lineWidth = n % 4 === 2 ? 1.2 : .75; g.stroke();
    }
    // rivers and a lake
    function river(px, py, ex, ey, wide, amp) {
      var pts = []; for (var i = 0; i <= 90; i++) { var u = i / 90; pts.push([px + (ex - px) * u + (noiseB(u * 7, amp) - .5) * amp * 2, py + (ey - py) * u + (noiseA(u * 6, amp + 5) - .5) * amp]); }
      [[2.6, 'rgba(48,78,92,.75)'], [0, 'rgba(120,150,156,.95)']].forEach(function (s) { for (i = 1; i < pts.length; i++) { g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.strokeStyle = s[1]; g.lineCap = 'round'; g.lineWidth = wide * (.35 + .65 * i / 90) + s[0]; g.stroke(); } });
      return pts;
    }
    var main = river(x0 + w * .3, y0 - 20, x0 + w * .68, y1 + 20, G.narrow ? 6 : 8, 70);
    river(x0 - 10, y0 + h * .68, main[60][0], main[60][1], 3.5, 46);
    river(x1 + 10, y0 + h * .18, main[30][0], main[30][1], 3, 40);
    // woods
    for (i = 0; i < 16; i++) { var cx = x0 + rnd() * w, cy = y0 + rnd() * h, r = 18 + rnd() * 40; for (j = 0; j < r * 2.4; j++) { var an = rnd() * 6.3, rr = Math.sqrt(rnd()) * r; g.fillStyle = 'rgba(66,86,46,.3)'; g.beginPath(); g.arc(cx + Math.cos(an) * rr * 1.5, cy + Math.sin(an) * rr * .8, 1.6 + rnd() * 2, 0, 7); g.fill(); } }
    // roads, a railway, villages without names
    var towns = []; for (i = 0; i < 11; i++) towns.push([x0 + w * (.06 + rnd() * .88), y0 + h * (.08 + rnd() * .84)]);
    towns.sort(function (a, b) { return a[0] - b[0]; });
    function way2(a, b, style, lw, dash) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + rnd() * 70 - 35, (a[1] + b[1]) / 2 + rnd() * 70 - 35, b[0], b[1]); g.setLineDash(dash || []); g.strokeStyle = style; g.lineWidth = lw; g.stroke(); g.setLineDash([]); }
    for (i = 1; i < towns.length; i++) way2(towns[i - 1], towns[i], 'rgba(120,44,28,.6)', 1.6);
    for (i = 3; i < towns.length; i += 3) way2(towns[i - 3], towns[i], 'rgba(34,28,20,.7)', 2.2, [9, 4]);
    towns.forEach(function (p) { for (var k = 0; k < 7; k++) { g.fillStyle = 'rgba(38,30,22,.78)'; g.fillRect(p[0] + rnd() * 20 - 10, p[1] + rnd() * 14 - 7, 3 + rnd() * 3, 3 + rnd() * 2); } });
    // the printed grid
    g.strokeStyle = 'rgba(52,44,32,.26)'; g.lineWidth = .8; g.font = '600 15px "Courier New",monospace'; g.fillStyle = 'rgba(40,32,22,.75)'; g.textAlign = 'center';
    var step = G.narrow ? 96 : 118;
    for (var x = x0 + step * .62, c1 = 0; x < x1 - 20; x += step, c1++) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); g.fillText('ABCDEFGHJKL'[c1 % 11], x + step / 2, y1 - 7); }
    for (var y = y0 + step * .6, c2 = 1; y < y1 - 90; y += step, c2++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.fillText(String(c2), x0 + 13, y + step / 2); }
    // grease pencil: waxy, broken where the paper's tooth did not take it
    var wax = document.createElement('canvas'); wax.width = $('.wt-map').width; wax.height = $('.wt-map').height; var q2 = wax.getContext('2d'); q2.setTransform(K, 0, 0, K, 0, 0); q2.lineCap = q2.lineJoin = 'round';
    function at(u, v) { return [x0 + u * w, y0 + v * h]; }
    function curve(a, b, c, n) { var o = []; for (var i = 0; i <= n; i++) { var u = i / n, m = 1 - u; o.push([m * m * a[0] + 2 * m * u * b[0] + u * u * c[0], m * m * a[1] + 2 * m * u * b[1] + u * u * c[1]]); } return o; }
    function stroke(pts, col, lw) { for (var s = 0; s < 4; s++) { q2.beginPath(); pts.forEach(function (p, i) { q2[i ? 'lineTo' : 'moveTo'](p[0] + rnd() * 2.6 - 1.3, p[1] + rnd() * 2.6 - 1.3); }); q2.strokeStyle = col; q2.lineWidth = lw * (.45 + rnd() * .5); q2.stroke(); } }
    function front(pts, col, dir) { stroke(pts, col, 6); for (var i = 3; i < pts.length - 2; i += 4) { var a = pts[i - 1], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; stroke([pts[i], [pts[i][0] - dy / m * 11 * dir, pts[i][1] + dx / m * 11 * dir]], col, 4); } }
    function thrust(a, b, c, col) { var p = curve(at(a[0], a[1]), at(b[0], b[1]), at(c[0], c[1]), 24); stroke(p, col, 8); var e1 = p[24], e0 = p[21], an = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]); stroke([[e1[0] - 22 * Math.cos(an - .55), e1[1] - 22 * Math.sin(an - .55)], e1, [e1[0] - 22 * Math.cos(an + .55), e1[1] - 22 * Math.sin(an + .55)]], col, 7); }
    var red = 'rgba(150,26,18,.6)', blue = 'rgba(24,48,116,.58)';
    front(curve(at(.26, .02), at(.17, .46), at(.31, .99), 40), red, -1);
    front(curve(at(.74, .03), at(.86, .5), at(.66, .97), 40), blue, 1);
    thrust([.21, .34], [.3, .2], [.43, .25], red); thrust([.22, .72], [.33, .82], [.45, .72], red); thrust([.8, .62], [.69, .7], [.58, .66], blue);
    [[.5, .2], [.62, .84]].forEach(function (p) { var c = at(p[0], p[1]), o = []; for (var i = 0; i <= 30; i++) { var an = i / 27 * 6.3; o.push([c[0] + Math.cos(an) * 30, c[1] + Math.sin(an) * 19 + i * .15]); } stroke(o, red, 3.5); });
    q2.globalCompositeOperation = 'destination-out';
    for (i = 0; i < w * h / 55; i++) { q2.fillStyle = 'rgba(0,0,0,' + (.25 + rnd() * .65) + ')'; q2.fillRect(x0 + rnd() * w, y0 + rnd() * h, 1 + rnd() * 1.6, 1 + rnd() * 1.4); }
    g.drawImage(wax, 0, 0, W, H);
    // fibre, foxing, rings and stains
    for (i = 0; i < w * h / 26; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,248,222,.17)' : 'rgba(78,56,28,.15)'; g.fillRect(x0 + rnd() * w, y0 + rnd() * h, .6 + rnd() * 2.4, .6 + rnd() * .9); }
    function blot(x, y, r, a) { var gr = g.createRadialGradient(x, y, r * .15, x, y, r); gr.addColorStop(0, 'rgba(120,78,30,' + a * .55 + ')'); gr.addColorStop(.8, 'rgba(112,70,26,' + a + ')'); gr.addColorStop(1, 'rgba(112,70,26,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (i = 0; i < 26; i++) blot(x0 + rnd() * w, y0 + rnd() * h, 6 + rnd() * rnd() * 90, .05 + rnd() * .13);
    [[.83, .83, 34], [.855, .79, 34], [.14, .17, 27]].forEach(function (s) { var p = at(s[0], s[1]); for (var k = 0; k < 90; k++) { var an = rnd() * 6.3; g.fillStyle = 'rgba(92,50,14,' + rnd() * .2 + ')'; g.beginPath(); g.arc(p[0] + Math.cos(an) * s[2], p[1] + Math.sin(an) * s[2] * .86, 1 + rnd() * 1.8, 0, 7); g.fill(); } });
    // folds: one face of each crease takes the light
    function fold(ax, ay, bx, by, dx, dy) { var gr = g.createLinearGradient(ax - dx * 22, ay - dy * 22, ax + dx * 22, ay + dy * 22); gr.addColorStop(0, 'rgba(60,42,18,0)'); gr.addColorStop(.47, 'rgba(60,42,18,.3)'); gr.addColorStop(.53, 'rgba(255,246,214,.42)'); gr.addColorStop(1, 'rgba(255,246,214,0)'); g.fillStyle = gr; g.save(); g.beginPath(); g.moveTo(ax - dx * 22, ay - dy * 22); g.lineTo(ax + dx * 22, ay + dy * 22); g.lineTo(bx + dx * 22, by + dy * 22); g.lineTo(bx - dx * 22, by - dy * 22); g.fill(); g.restore(); }
    fold(x0 + w * .34, y0, x0 + w * .345, y1, 1, 0); fold(x0 + w * .665, y0, x0 + w * .66, y1, 1, 0); fold(x0, y0 + h * .5, x1, y0 + h * .505, 0, 1);
    var v2 = g.createRadialGradient(W / 2, y0 + h / 2, Math.min(w, h) * .3, W / 2, y0 + h / 2, Math.max(w, h) * .72); v2.addColorStop(0, 'rgba(70,46,14,0)'); v2.addColorStop(1, 'rgba(62,38,10,.42)'); g.fillStyle = v2; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(40,32,22,.6)'; g.lineWidth = 1; poly(g, [[I.x0t + 7, y0 + 7], [W - I.x0t - 7, y0 + 7], [x1 - 7, y1 - 7], [x0 + 7, y1 - 7]]); g.stroke();
    g.restore();
  }
  // one marker: an oak block under a lead cap, a paper label on its face; all ten alike
  function drawMarker(m, i) {
    seed = 300 + i * 17; var w = G.mw, th = G.th, fh = G.fh, h = th + fh, g = canvas(m.el.firstChild, w, h);
    m.el.style.width = w + 'px'; m.el.style.height = h + 'px';
    var lip = 8, front = [[0, th], [w, th], [w - 2, h - 1], [2, h - 1]], top = [[9, 1], [w - 9, 1], [w, th - lip], [0, th - lip]];
    g.save(); poly(g, front); g.clip(); wood(g, 0, th, w, h, '#57381c', 90);
    var gr = g.createLinearGradient(0, th, w * .25, h); gr.addColorStop(0, 'rgba(255,214,150,.2)'); gr.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = gr; g.fillRect(0, th, w, fh);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 4, w, 4); g.fillRect(w - 4, th, 4, fh); g.fillStyle = 'rgba(255,220,170,.22)'; g.fillRect(0, th, 2, fh); g.restore();
    g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 2; g.shadowOffsetY = 1; g.fillStyle = '#ded0aa'; g.fillRect(7, th + 5, w - 14, fh - 11); g.restore();
    for (var k = 0; k < w * fh / 30; k++) { g.fillStyle = rnd() < .5 ? 'rgba(255,250,230,.3)' : 'rgba(92,66,30,.18)'; g.fillRect(8 + rnd() * (w - 17), th + 6 + rnd() * (fh - 14), 1 + rnd() * 1.6, 1); }
    g.strokeStyle = 'rgba(80,58,28,.4)'; g.strokeRect(10.5, th + 8.5, w - 21, fh - 18);
    g.save(); poly(g, top); g.clip(); var lg = g.createLinearGradient(0, 0, w, th); lg.addColorStop(0, '#8b8d8e'); lg.addColorStop(.45, '#63666a'); lg.addColorStop(1, '#3c3e42'); g.fillStyle = lg; g.fillRect(0, 0, w, th);
    for (k = 0; k < w * th / 7; k++) { g.fillStyle = rnd() < .5 ? 'rgba(230,232,230,.13)' : 'rgba(0,0,0,.22)'; g.fillRect(rnd() * w, rnd() * th, 1 + rnd() * 2.4, 1); }
    g.restore(); poly(g, top); g.strokeStyle = 'rgba(20,20,20,.8)'; g.stroke();
    var side = g.createLinearGradient(0, th - lip, 0, th + 1); side.addColorStop(0, '#54565a'); side.addColorStop(.5, '#2d2f33'); side.addColorStop(1, '#141517'); g.fillStyle = side; g.fillRect(0, th - lip, w, lip + 1);
    g.fillStyle = 'rgba(245,244,236,.6)'; g.fillRect(1, th - lip - 1, w - 2, 1.4); g.fillRect(10, 1, w - 20, 1); g.fillStyle = 'rgba(200,200,196,.22)'; g.fillRect(2, th - 2, w - 4, 1);
    // the knob the hand takes it by
    var kx = w / 2, ky = (th - lip) * .52;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(kx + 4, ky + 3, 17, th * .3, 0, 0, 7); g.fill();
    var kg = g.createRadialGradient(kx - 6, ky - 4, 1, kx, ky, 18); kg.addColorStop(0, '#d9c28c'); kg.addColorStop(.45, '#8d7340'); kg.addColorStop(1, '#3b2e15'); g.fillStyle = kg; g.beginPath(); g.ellipse(kx, ky, 15, th * .32, 0, 0, 7); g.fill();
    var sg = canvas(m.sh, w + 40, h + 40); sg.shadowColor = 'rgba(12,6,0,.85)'; sg.shadowBlur = 13 * K; sg.shadowOffsetX = 1000 * K; sg.fillStyle = '#000'; sg.fillRect(20 - 1000, 24, w, h - 6);
  }
  function drawLamp() {
    seed = 5; var w = G.narrow ? 112 : 166, h = w * .56, g = canvas($('.wt-shade'), w, h); G.lw = w; G.lh = h;
    function body() { g.beginPath(); g.moveTo(w * .4, 8); g.lineTo(w * .6, 8); g.bezierCurveTo(w * .66, h * .34, w * .9, h * .44, w - 4, h * .8); g.quadraticCurveTo(w / 2, h * 1.02, 4, h * .8); g.bezierCurveTo(w * .1, h * .44, w * .34, h * .34, w * .4, 8); g.closePath(); }
    var gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#0d130e'); gr.addColorStop(.3, '#47594a'); gr.addColorStop(.38, '#2c3a2e'); gr.addColorStop(.75, '#17201a'); gr.addColorStop(1, '#060806'); body(); g.fillStyle = gr; g.fill();
    g.save(); body(); g.clip(); for (var i = 0; i < 500; i++) { g.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.3)' : 'rgba(190,200,170,.1)'; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1); } g.restore();
    g.fillStyle = '#f1d9a0'; g.beginPath(); g.ellipse(w / 2, h * .83, w * .41, h * .1, 0, 0, 7); g.fill();
    var bg = g.createRadialGradient(w / 2, h * .85, 2, w / 2, h * .85, w * .25); bg.addColorStop(0, '#fff3cf'); bg.addColorStop(1, 'rgba(230,180,90,0)'); g.fillStyle = bg; g.beginPath(); g.ellipse(w / 2, h * .85, w * .3, h * .14, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(4, h * .8); g.quadraticCurveTo(w / 2, h * 1.02, w - 4, h * .8); g.lineWidth = 3; g.strokeStyle = '#8b7443'; g.stroke();
    g.fillStyle = '#6d5a32'; g.fillRect(w * .42, 0, w * .16, 10); g.fillStyle = '#b39a62'; g.fillRect(w * .42, 2, w * .16, 2);
    var cw = G.narrow ? 360 : 700, ch = G.narrow ? 420 : 620, c = canvas($('.wt-cone'), cw, ch), cg = c.createLinearGradient(0, 0, 0, ch);
    cg.addColorStop(0, 'rgba(255,224,160,.3)'); cg.addColorStop(.4, 'rgba(255,214,140,.11)'); cg.addColorStop(1, 'rgba(255,210,130,0)');
    for (var k = 0; k < 5; k++) { var inset = k * cw * .022; poly(c, [[cw / 2 - w * .38 + k * 4, 0], [cw / 2 + w * .38 - k * 4, 0], [cw - inset - 6, ch], [inset + 6, ch]]); c.globalAlpha = .34; c.fillStyle = cg; c.fill(); }
    c.globalAlpha = 1;
    for (var i = 0; i < (G.narrow ? 90 : 320); i++) { var v = Math.pow(rnd(), 1.4), half = w * .36 + (cw / 2 - w * .5) * v, a = (1 - v) * .8 + .1; c.fillStyle = 'rgba(255,238,200,' + (a * (.4 + rnd() * .6)).toFixed(2) + ')'; c.beginPath(); c.arc(cw / 2 + (rnd() * 2 - 1) * half, v * ch * .9 + 4, .5 + rnd() * rnd() * 1.9, 0, 7); c.fill(); }
    G.cw = cw;
  }
  function drawLight() {
    var g = light.getContext('2d'); light.width = 650; light.height = 550; g.setTransform(.25, 0, 0, .25, 0, 0);
    function pool(rx, ry, stops) { g.save(); g.translate(1300, 1100); g.scale(1, ry / rx); var gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(function (q) { gr.addColorStop(q[0], q[1]); }); g.fillStyle = gr; g.fillRect(-1300, -1100 * rx / ry, 2600, 2200 * rx / ry); g.restore(); }
    pool(900, 700, [[0, 'rgba(8,5,2,0)'], [.24, 'rgba(8,5,2,0)'], [.46, 'rgba(8,5,2,.34)'], [.78, 'rgba(5,3,1,.68)'], [1, 'rgba(4,2,0,.74)']]);
    pool(520, 430, [[0, 'rgba(255,210,130,.17)'], [.45, 'rgba(255,200,120,.05)'], [.7, 'rgba(20,12,4,.1)'], [1, 'rgba(20,12,4,0)']]);
  }
  // grit off the beams: two sheets of it, drawn once, let fall by turns
  function drawGrit() {
    grit.forEach(function (c, n) { seed = 900 + n * 131; var g = canvas(c, W, H); for (var i = 0; i < W * .18; i++) { g.fillStyle = 'rgba(206,190,152,' + (.25 + rnd() * .5).toFixed(2) + ')'; g.fillRect(rnd() * W, rnd() * H * .75, 1 + rnd() * 2.2, 1 + rnd() * 2.8); } });
  }
  function drawLever() {
    seed = 77; var w = G.narrow ? 280 : 368, h = 62, g = canvas($('.wt-quad'), w, h); lever.style.width = w + 'px';
    var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a754a'); gr.addColorStop(.5, '#5e4d2c'); gr.addColorStop(1, '#362b17'); g.fillStyle = gr; g.fillRect(0, 6, w, h - 8);
    for (var i = 0; i < 900; i++) { g.fillStyle = rnd() < .5 ? 'rgba(255,236,190,.12)' : 'rgba(0,0,0,.2)'; g.fillRect(rnd() * w, 6 + rnd() * (h - 8), 1 + rnd() * 7, .8); }
    g.fillStyle = 'rgba(255,232,180,.5)'; g.fillRect(0, 6, w, 1.4); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, h - 3, w, 2);
    g.fillStyle = '#0c0904'; g.fillRect(14, 28, 62, 11); g.fillStyle = 'rgba(255,230,180,.3)'; g.fillRect(14, 39, 62, 1.4);
    [[7, 14], [w - 7, 14], [7, h - 10], [w - 7, h - 10]].forEach(function (p) { var kg = g.createRadialGradient(p[0] - 1, p[1] - 1, .4, p[0], p[1], 3.4); kg.addColorStop(0, '#dcc693'); kg.addColorStop(1, '#241c0d'); g.fillStyle = kg; g.beginPath(); g.arc(p[0], p[1], 3.2, 0, 7); g.fill(); });
  }

  /* ---------- where things stand ---------- */
  function layout() {
    var w = Math.floor(room.clientWidth); if (!w || w === W) return; W = w;
    var nar = G.narrow = W < 700, cols = G.cols = nar ? 2 : W < 800 ? 3 : W < 960 ? 4 : 0; root.classList.toggle('wt-narrow', nar); root.classList.toggle('wt-broad', W > 1280);
    var rail = nar ? 12 : 30, top = nar ? 78 : 112, foot = nar ? 160 : 166;
    G.mw = cols === 2 ? Math.floor((W - rail * 2 - 30) / 2) : Math.min(W > 1280 ? 232 : 196, Math.floor((W - rail * 2 - 40 - ((cols || 4) - 1) * 14) / (cols || 4)));
    G.th = nar ? 22 : 30; G.fh = nar ? 64 : 62;
    var mh = G.th + G.fh, mapY = top + (nar ? 16 : 24), mapH;
    rest.style.width = (nar ? W - rail * 2 - 24 : cols ? Math.min(640, W - rail * 2 - 60) : Math.min(W > 1280 ? 720 : 580, W - 2 * (G.mw + rail + 44))) + 'px';
    slips.forEach(function (s) { s.style.width = rest.style.width; });
    var rh = rest.offsetHeight, pos = [];
    slips.forEach(function (s) { s.style.minHeight = nar ? '' : rh + 10 + 'px'; });
    if (!cols) {
      var mid = Math.max(rh + 82, W > 1280 ? 340 : 300);
      mapH = 22 + mh + mid + mh + 34;
      var x0 = rail + 24, span = W - 2 * x0 - G.mw, r1 = mapY + 20, r3 = mapY + mapH - mh - 32;
      var drop = [[6, -3], [-4, 8], [5, -6], [-5, 4]];
      for (var i = 0; i < 4; i++) pos[i] = [x0 + span * i / 3 + drop[i][0], r1 + drop[i][1]];
      var ym = r1 + mh + mid / 2 - mh / 2;
      pos[4] = [x0 - 2, ym]; pos[5] = [x0 + span + 2, ym + 6];
      for (i = 0; i < 4; i++) pos[6 + i] = [x0 + span * i / 3 - drop[i][0], r3 - drop[3 - i][1]];
      G.slip = { x: W / 2, y: r1 + mh + mid / 2 };
    } else {
      var head = rh + 54, gap = 16, cx = rail + 10, rows = Math.ceil(10 / cols), step = (W - 2 * cx - G.mw) / (cols - 1);
      mapH = head + rows * (mh + gap) + 24;
      // the last row, when it is short, stands in the middle
      for (var j = 0; j < 10; j++) { var row = Math.floor(j / cols), inRow = Math.min(cols, 10 - row * cols); pos[j] = [cx + (j % cols) * step + (cols - inRow) * step / 2 + (j % 3 - 1) * 2, mapY + head + row * (mh + gap) + (j % 2) * 5]; }
      G.slip = { x: W / 2, y: mapY + 18 + rh / 2 };
    }
    H = mapY + mapH + foot;
    room.style.height = H + 'px';
    G.table = { top: top, bot: H - 66, xt: nar ? 6 : 22 };
    G.map = { y0: mapY, y1: mapY + mapH, x0b: rail, x0t: rail + (nar ? 4 : 14) };
    $('.wt-cord').style.height = (nar ? 68 : 84) + 'px';
    drawTable(); drawMap(); drawLamp(); drawLever(); drawLight(); drawGrit(); canvas(pencil, W, H); trails.forEach(pencilDraw);
    mk.forEach(function (m, i) {
      drawMarker(m, i);
      var x = m.u === null ? pos[i][0] : m.u * W, y = m.v === null ? pos[i][1] : m.v * H;
      m.home = pos[i]; m.x = m.tx = x; m.y = m.ty = y; place(m);
    });
    var cl = $('.wt-clip').style; cl.left = '0'; cl.top = '0'; cl.width = W + 'px'; cl.height = H + 'px';
    var ac = air; canvas(ac, W, H);
    rest.style.left = Math.round(G.slip.x - rest.offsetWidth / 2) + 'px'; rest.style.top = Math.round(G.slip.y - rh / 2) + 'px';
    lever.style.left = Math.round((W - lever.offsetWidth) / 2) + 'px'; lever.style.top = H - foot + (nar ? 18 : 22) + 'px';
    if (open >= 0) placeSlip(open);
    stand.style.height = H + 'px';
    $('.wt-shade').style.transform = 'translate(' + (-G.lw / 2) + 'px,' + (nar ? 66 : 82) + 'px)';
    $('.wt-cone').style.transform = 'translate(' + (-G.cw / 2) + 'px,' + ((nar ? 66 : 82) + G.lh * .83) + 'px)';
    aim.x = aim.tx = W / 2; aim.y = aim.ty = G.slip.y; lamp(aim.x, aim.y);
  }
  function lamp(x, y) {
    var ang = Math.max(-26, Math.min(26, (x - W / 2) / W * 46));
    hang.style.transform = 'translate(' + (W / 2) + 'px,-46px) rotate(' + (-ang).toFixed(2) + 'deg)';
    light.style.transform = 'translate3d(' + Math.round(x - 1300) + 'px,' + Math.round(y - 1100) + 'px,0)';
  }
  function place(m, extra) {
    var z = m.z, away = (m.x + G.mw / 2 - aim.x) / (W || 1);
    m.el.style.transform = 'translate3d(' + m.x.toFixed(1) + 'px,' + (m.y - z).toFixed(1) + 'px,0) scale(' + (1 + z / 420).toFixed(3) + ') rotate(' + (m.tilt + .02).toFixed(2) + 'deg)' + (extra || ' perspective(520px) rotateX(0.02deg)');
    m.sh.style.transform = 'translate3d(' + (m.x - 20 + away * 16 + z * away * 1.6 + z * .3).toFixed(1) + 'px,' + (m.y - 20 + 5 + z * .55).toFixed(1) + 'px,0) rotate(.02deg) scale(' + (1 + z / 260).toFixed(3) + ')';
    m.sh.style.opacity = Math.max(.35, .9 - z / 55).toFixed(2);
  }

  /* ---------- the springs: run only while something still moves ---------- */
  var raf = 0, last = 0, dust = [];
  function go() { if (!raf && !running) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    raf = 0; if (!root.isConnected) { leave(); return; } if (running) return;
    var n = Math.min(3, Math.max(1, Math.round((now - last) / 16.7))), live = false; last = now;
    mk.forEach(function (m) {
      var was = m.z > .05 || Math.abs(m.vz) > .05 || m.held || Math.abs(m.tx - m.x) > .3 || Math.abs(m.ty - m.y) > .3 || Math.abs(m.vx) > .1 || Math.abs(m.vy) > .1 || Math.abs(m.tilt) > .05;
      if (!was) return;
      for (var k = 0; k < n; k++) {
        // weight: the block trails the hand, sways, and settles
        m.vx = (m.vx + (m.tx - m.x) * .09) * .68; m.vy = (m.vy + (m.ty - m.y) * .09) * .68; m.x += m.vx; m.y += m.vy;
        if (m.held) { m.vz = (m.vz + (m.tz - m.z) * .2) * .66; m.z += m.vz; }
        else if (m.z > 0 || m.vz > 0) { m.vz -= 1.7; m.z += m.vz; if (m.z <= 0) { m.z = 0; if (m.vz < -5) { sKnock(1); puff(m.x + G.mw / 2, m.y + G.th + G.fh); m.vz = -m.vz * .22; } else { if (m.fell) sKnock(.55); m.vz = 0; } m.fell = false; } }
        m.tilt += (Math.max(-7, Math.min(7, m.vx * .55)) - m.tilt) * .2;
      }
      if (!m.held && m.z === 0 && m.vz === 0 && Math.abs(m.vx) < .1 && Math.abs(m.tx - m.x) < .3 && Math.abs(m.vy) < .1 && Math.abs(m.ty - m.y) < .3) { m.x = m.tx; m.y = m.ty; m.tilt = 0; m.el.classList.remove('wt-up-off'); } else live = true;
      place(m);
    });
    var dx = aim.tx - aim.x, dy = aim.ty - aim.y;
    if (Math.abs(dx) > .4 || Math.abs(dy) > .4 || Math.abs(aim.vx) > .08 || Math.abs(aim.vy) > .08) {
      for (var k = 0; k < n; k++) { aim.vx = (aim.vx + dx * .012) * .93; aim.vy = (aim.vy + dy * .012) * .93; aim.x += aim.vx; aim.y += aim.vy; dx = aim.tx - aim.x; dy = aim.ty - aim.y; }
      lamp(aim.x, aim.y); live = true;
    }
    if (dust.length) { live = drawDust(n) || live; }
    if (live) raf = requestAnimationFrame(tick);
  }
  function puff(x, y) { if (calm) return; for (var i = 0; i < 18; i++) dust.push({ x: x + (Math.random() - .5) * G.mw, y: y - 4, vx: (Math.random() - .5) * 2.4, vy: -Math.random() * .7, a: .5, r: 1 + Math.random() * 2.2 }); go(); }
  function drawDust(n) {
    var g = air.getContext('2d'); g.clearRect(0, 0, W, H);
    dust = dust.filter(function (p) { p.x += p.vx * n; p.y += p.vy * n; p.vx *= .94; p.a -= .018 * n; if (p.a <= 0) return false; g.fillStyle = 'rgba(214,198,160,' + p.a.toFixed(2) + ')'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); return true; });
    return dust.length > 0;
  }

  /* ---------- a slip is laid down ---------- */
  function placeSlip(i) {
    var s = slips[i], m = mk[i], w = s.offsetWidth, h = s.offsetHeight, x, y;
    if (G.cols !== 2) { x = G.slip.x - w / 2; y = G.slip.y - h / 2; }
    else { x = G.slip.x - w / 2; y = m.y + G.th + G.fh + 14; if (y + h > G.map.y1 - 8) y = m.y - h - 14; y = Math.max(G.map.y0 + 6, y); }
    s.style.left = Math.round(x) + 'px'; s.style.top = Math.round(y) + 'px';
  }
  function lay(i) {
    open = i;
    slips.forEach(function (s, k) { s.classList.toggle('wt-down', k === i); });
    mks.forEach(function (b, k) { b.setAttribute('aria-expanded', k === i); b.classList.toggle('wt-picked', k === i); });
    rest.classList.toggle('wt-under', i >= 0);
    if (i >= 0) { placeSlip(i); lean(mk[i]); sSlip(); sCreak(); } else { aim.tx = W / 2; aim.ty = G.slip.y; }
    if (calm) { aim.x = aim.tx; aim.y = aim.ty; lamp(aim.x, aim.y); } else go();
  }
  function lean(m) { aim.tx = W / 2 + (m.tx + G.mw / 2 - W / 2) * .72; aim.ty = G.slip.y + (m.ty + 50 - G.slip.y) * .72; }
  var zi = 5;
  function pencilDraw(q) {
    var g = pencil.getContext('2d'), ax = q[0] * W, ay = q[1] * H, bx = q[2] * W, by = q[3] * H;
    g.lineCap = 'round';
    for (var s = 0; s < 3; s++) { var j = (s - 1) * 1.2; g.strokeStyle = 'rgba(30,26,38,' + (.4 - s * .07) + ')'; g.lineWidth = 2.6 - s * .6; g.beginPath(); g.moveTo(ax + j, ay - j); g.lineTo(bx + j + (s % 2), by - j); g.stroke(); }
    if (q[4]) { g.strokeStyle = 'rgba(30,26,38,.6)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(ax - 8, ay - 8); g.lineTo(ax + 8, ay + 8); g.moveTo(ax + 8, ay - 8); g.lineTo(ax - 8, ay + 8); g.stroke(); }
  }
  function slipBox() { var m = 26; return { x: rest.offsetLeft - m, y: rest.offsetTop - m, r: rest.offsetLeft + rest.offsetWidth + m, b: rest.offsetTop + rest.offsetHeight + m }; }
  function hits(x, y, b) { return x < b.r && x + G.mw > b.x && y < b.b && y + G.th + G.fh > b.y; }
  // put down on the slip, a block is pushed to the nearest clear paper beside it
  function aside(m) {
    var b = slipBox(), mh = G.th + G.fh; if (!hits(m.tx, m.ty, b)) return;
    var x0 = G.map.x0b, x1 = W - G.map.x0b - G.mw, y0 = G.map.y0 + 4, y1 = G.map.y1 - mh - 4, best = null, spots = [];
    for (var k = -9; k <= 9; k++) { var ox = m.tx + k * 34, oy = m.ty + k * 34; spots.push([ox, b.y - mh], [ox, b.b], [b.x - G.mw, oy], [b.r, oy]); }
    for (var gx = x0; gx <= x1; gx += 30) for (var gy = y0; gy <= y1; gy += 30) spots.push([gx, gy]);
    spots.forEach(function (p) {
      var x = Math.max(x0, Math.min(x1, p[0])), y = Math.max(y0, Math.min(y1, p[1])); if (hits(x, y, b)) return;
      var crowd = mk.some(function (o) { return o !== m && Math.abs(o.tx - x) < G.mw + 6 && Math.abs(o.ty - y) < mh + 6; });
      var far = Math.hypot(x - m.tx, y - m.ty) + (crowd ? 4000 : 0); if (!best || far < best.far) best = { x: x, y: y, far: far };
    });
    var to = best ? [best.x, best.y] : m.home; m.tx = to[0]; m.ty = to[1];
  }
  mk.forEach(function (m, i) {
    var el = m.el, sx, sy, ox, oy, moved, id = null, byPointer = false;
    el.addEventListener('pointerenter', function () { if (snd) snd.warm(); });
    el.addEventListener('pointerdown', function (ev) {
      if (ev.button || running || id !== null) return;
      id = ev.pointerId; byPointer = true; moved = false; sx = ev.clientX; sy = ev.clientY; ox = m.x; oy = m.y; m.held = true; m.tz = calm ? 0 : 20;
      m.vz = calm ? 0 : 4; el.style.zIndex = m.sh.style.zIndex = ++zi; el.classList.add('wt-up-off'); try { el.setPointerCapture(id); } catch (x) {}
      sLift(); if (!calm) go();
    });
    el.addEventListener('pointermove', function (ev) {
      if (ev.pointerId !== id || running) return;
      var dx = ev.clientX - sx, dy = ev.clientY - sy; if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; if (open >= 0) lay(-1); m.px = ox; m.py = oy; m.first = 1; m.gone = 0; }
      m.tx = Math.max(G.map.x0b, Math.min(W - G.map.x0b - G.mw, ox + dx)); m.ty = Math.max(G.map.y0 + 2, Math.min(G.map.y1 - G.th - G.fh - 4, oy + dy));
      var run = Math.hypot(m.tx - m.px, m.ty - m.py);
      if (run > 9) {   // the line it leaves, and the drag of lead across paper
        var q = [(m.px + G.mw / 2) / W, (m.py + G.th + G.fh - 6) / H, (m.tx + G.mw / 2) / W, (m.ty + G.th + G.fh - 6) / H, m.first];
        trails.push(q); if (trails.length > 400) trails.shift(); pencilDraw(q); m.first = 0; m.px = m.tx; m.py = m.ty; m.gone += run;
        if (m.gone > 22) { m.gone = 0; noise(0, 380 + Math.random() * 420, 1.3, .06 + Math.min(.12, run / 260), .09, 'bandpass', 260, .012); noise(0, 2400, 2, .018, .05); }
      }
      if (calm) { m.x = m.tx; m.y = m.ty; place(m); } else go();
    });
    function up(ev) {
      if (ev.pointerId !== id) return; id = null; m.held = false; m.tz = 0;
      if (calm) { m.z = 0; place(m); sKnock(); } else { m.fell = true; if (!moved) m.vz = Math.max(m.vz, 2); go(); }
      if (moved) { aside(m); m.u = m.tx / W; m.v = m.ty / H; if (calm) { m.x = m.tx; m.y = m.ty; place(m); } lean(m); go(); }
      else if (ev.type === 'pointerup') lay(open === i ? -1 : i);
    }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    m.drop = function () {
      if (id !== null && moved) { aside(m); m.u = m.tx / W; m.v = m.ty / H; }
      id = null; byPointer = false; m.held = m.fell = false; m.x = m.tx; m.y = m.ty; m.z = m.tz = m.vz = m.vx = m.vy = m.tilt = 0; el.classList.remove('wt-up-off');
    };
    el.addEventListener('click', function (ev) {
      if (byPointer && ev.detail) { byPointer = false; return; }   // the pointer already did it
      byPointer = false; if (running) return; lay(open === i ? -1 : i); if (!calm) { m.z = .1; m.vz = 6; m.fell = true; go(); } sLift();
    });
  });
  $$('.wt-away').forEach(function (b) { b.addEventListener('click', function () { var i = open; lay(-1); sSlip(); if (i >= 0) mks[i].focus({ preventScroll: true }); }); });
  root.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && open >= 0 && !running) { var i = open; lay(-1); mks[i].focus({ preventScroll: true }); } });

  /* ---------- the show ---------- */
  var T_OPEN = 13.6;   // the last sound has died before this
  // one thing ends before the next begins: the lever; a far gun; a nearer one; the one that fells the blocks; the one that
  // puts out the lamp; a full second of dark and silence; a low light; the map slides off; light crosses the stone; the table sinks
  var GUNS = [[.5, .45], [1.6, .7], [2.75, 1], [4.4, .8]];
  var FELL = 2.8, FALL = .42, RIPPLE = .9, LAMP = 4.45, BLACK = 5.4, LOW = 6.6, DRAG = 7.1, DRAGGED = 1.9, LIGHT = 9.1, SINK = 10.6, SUNK = 1.5;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  // the shock comes from the left and crosses the table, so the blocks go over in that order, all away from it
  function fallAt(i) { return FELL + Math.max(0, Math.min(1, mk[i].x / (W || 1))) * RIPPLE; }
  function sounds() {
    noise(0, 240, 1, .4, .09, 'lowpass'); tone(0, 130, .35, .14, 58); noise(.02, 1900, 5, .14, .03); noise(.2, 1500, 5, .1, .03); tone(.2, 92, .25, .1, 55);
    GUNS.forEach(function (g) {
      var a = g[0] + .02, k = g[1];
      tone(a, 66, .62 * k, .85, 34, 'sine', .03); tone(a, 112, .26 * k, .42, 58, 'triangle', .02); noise(a, 170, .7, .7 * k, .7, 'lowpass', 70, .05);
      noise(a + .16, 1100 + k * 500, 2, .035 * k, .26, 'bandpass', 700, .05);   // the lamp chain and the table answering
    });
    mk.forEach(function (m, i) { var a = fallAt(i) + .34; tone(a, 128 - i * 3, .2, .08, 70); noise(a, 700 + i * 60, 1.6, .18, .04, 'lowpass'); noise(a + .11, 1800, 3, .05, .02); });
    noise(LAMP + .1, 3400, 6, .05, .1); noise(LAMP + .6, 2900, 6, .06, .14); tone(LAMP + .6, 100, .05, .2, 80, 'sawtooth', .03);
    noise(DRAG, 1500, .6, .2, 1.5, 'bandpass', 420, .4); noise(DRAG + .3, 3600, .8, .06, 1.1, 'bandpass', 1400, .4); noise(DRAG + DRAGGED - .1, 260, .8, .3, .3, 'lowpass', 90, .03);
    tone(LIGHT + .1, 98, .11, 1.4, 97, 'sine', .5);
    noise(SINK, 150, .9, .45, 1.1, 'lowpass', 80, .25); noise(SINK + .1, 900, 1.5, .03, .8, 'bandpass', 500, .2); tone(SINK + SUNK - .05, 62, .3, .5, 40, 'sine', .02);
  }
  function frame(x) {
    var shake = 0, jar = 0;
    GUNS.forEach(function (g) { var u = x - g[0]; if (u > 0 && u < 1.05) { shake += g[1] * 9 * Math.exp(-u * 6.5) * Math.sin(u * 52); jar += g[1] * Math.exp(-u * 6.5) * Math.sin(u * 37); } });
    var drag = clamp((x - DRAG) / DRAGGED); drag = drag * drag * (1.6 - .6 * drag);
    var gone = drag * (H - G.map.y0 + 80);   // the slips lie on the map and go with it
    sheet.style.transform = 'translate3d(' + (shake * .5 - drag * W * .05).toFixed(1) + 'px,' + (shake + gone).toFixed(1) + 'px,0) rotate(' + (drag * -5 - .02).toFixed(2) + 'deg)';
    sheet.style.opacity = x > DRAG + DRAGGED ? 0 : 1;
    // the first gun sets the lamp swinging; it has all but stopped when it goes out
    var u0 = Math.max(0, x - GUNS[0][0]), swing = x > BLACK ? 0 : Math.min(1, u0 * 2) * Math.exp(-u0 * .5);
    aim.x = W / 2 + Math.sin(u0 * 2.6) * W * .32 * swing + (x > BLACK ? 0 : jar * 40); aim.y = G.slip.y + Math.sin(u0 * 1.7) * 60 * swing;
    lamp(aim.x, aim.y);
    if (x < BLACK + .1) mk.forEach(function (m, k) {
      var u = clamp((x - fallAt(k)) / FALL), f = u * u, b = x - fallAt(k) - FALL;
      if (b > 0 && b < .5) f = 1 - .11 * Math.abs(Math.sin(b * 15)) * Math.exp(-b * 8);
      m.z = 0; m.tilt = jar * (k % 2 ? 2 : -1.8) * (1 - u) + f * (2 + (k * 7) % 6);
      place(m, ' perspective(520px) rotateX(' + (f * (k % 3 ? 62 : -48) + .02).toFixed(2) + 'deg)');
      m.sh.style.transform += ' scale(1,' + (1 - f * .5).toFixed(2) + ')';
    });
    // grit off the beams: each gun shakes down one sheet of it
    grit.forEach(function (c, n) {
      var u = -1, k = 0;
      for (var j = n; j < GUNS.length; j += 2) if (x > GUNS[j][0]) { u = x - GUNS[j][0]; k = GUNS[j][1]; }
      if (u < 0 || u > 1.5) { c.style.opacity = 0; return; }
      c.style.opacity = (Math.min(1, u * 6) * (1 - u / 1.5) * k).toFixed(2); c.style.transform = 'translate3d(0,' + (50 * u + 120 * u * u).toFixed(1) + 'px,0)';
    });
    // the lamp gives way; a second of nothing; then a little light, and more of it across the stone
    var dk = .34 * Math.max(0, 1 - Math.abs(x - LAMP - .2) / .18);
    dk = Math.max(dk, ease((x - LAMP - .55) / (BLACK - LAMP - .55)));
    if (x > LOW) dk = .55 - .47 * ease((x - LIGHT) / 1.5);
    else if (x > LOW - .15) dk = 1 - .45 * ease((x - LOW + .15) / .5);
    dark.style.opacity = dk.toFixed(3);
    var out = x > BLACK - .05;
    light.style.opacity = out ? 0 : 1; hang.style.opacity = out ? .2 : 1; lever.style.opacity = out ? .45 : 1;
    behind(x > BLACK + .1);   // in the dark the wall is brought behind the table: there is only the one
    sweep.style.opacity = x > BLACK + .1 && x < SINK ? 1 : 0;
    sweep.style.transform = 'translate3d(' + (-66.7 + ease((x - LIGHT) / 1.5) * 66.7).toFixed(2) + '%,0,0)';
    var sink = clamp((x - SINK) / SUNK); sink = sink * sink * (3 - 2 * sink);
    stage.style.transform = sink ? 'translate3d(0,' + (sink * (H + 4)).toFixed(1) + 'px,0)' : '';
    stage.style.opacity = sink >= 1 ? 0 : 1;
    if (x > DRAG + DRAGGED !== opened) { opened = !opened; stand.style.pointerEvents = opened ? 'none' : ''; lever.style.pointerEvents = opened ? 'auto' : ''; }
  }
  var lifted = false, opened = false, cut = [].slice.call(root.querySelector('.ww-first').children), seeAt = 0, clipbox = $('.wt-clip');
  function behind(yes) {
    if (yes === lifted) return; lifted = yes;
    host.style.transform = yes ? 'translate3d(0,' + (G.map.y0 - 4 - H) + 'px,0)' : '';
    cut.forEach(function (el) { el.style.transform = yes ? 'translate3d(0,' + seeAt + 'px,0)' : ''; });
  }
  function clear() {
    var r = running; if (!r) return; running = null;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); document.removeEventListener('keydown', esc, true);
    if (snd && !r.opened) snd.stop();
    lever.classList.remove('wt-pulled'); back.style.visibility = ''; stand.style.pointerEvents = ''; clipbox.style.pointerEvents = ''; lever.style.pointerEvents = ''; opened = false;
    behind(false);
    [sheet, dark, light, hang, stage, sweep, lever].forEach(function (el) { el.style.opacity = ''; el.style.visibility = ''; });
    sheet.style.transform = sweep.style.transform = stage.style.transform = '';
    grit.forEach(function (c) { c.style.opacity = 0; });
    plate.textContent = 'Let the guns begin';
    mk.forEach(function (m) { m.tilt = 0; place(m); });
    aim.x = aim.tx = W / 2; aim.y = aim.ty = G.slip.y; aim.vx = aim.vy = 0; lamp(aim.x, aim.y);
  }
  function openPage() {
    var r = running; if (!r || r.opened) return; r.opened = true;
    if (!root.isConnected) { leave(); return; }
    if (!inView()) { pause(); return; }   // no page opens unless the reader can see why
    way.click();
    r.timers.push(setTimeout(clear, 700));
  }
  // a hand on the uncovered wall: the show stops there, the table is gone, and the wall is walked as ever
  function stay() {
    var r = running; if (!r || r.held) return; r.held = true;
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); frame(T_OPEN); dark.style.opacity = 0;
    back.style.visibility = 'visible'; stand.style.pointerEvents = 'none'; lever.style.pointerEvents = 'none';
    back.style.top = Math.round(G.map.y0 + host.offsetHeight + 10) + 'px';
  }
  function reachable() { return running && (running.held || elapsed(running) > DRAG + DRAGGED); }
  host.addEventListener('pointerdown', function () { if (reachable()) stay(); }, true);
  back.addEventListener('click', function () { clear(); sSlip(); lever.focus({ preventScroll: true }); });
  function esc(ev) {
    if (!running) return;
    if (ev.key === 'Escape') clear();
    else if ((ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') && reachable()) { stay(); wall.by(ev.key === 'ArrowRight' ? 1 : -1); }
    else return;
    ev.preventDefault(); ev.stopPropagation();
  }
  function start() {
    if (running) { if (running.held) { clear(); sSlip(); } return; }
    if (calm) { way.click(); return; }
    cancelAnimationFrame(raf); raf = 0; dust = []; air.getContext('2d').clearRect(0, 0, W, H);
    lay(-1); cancelAnimationFrame(raf); raf = 0;
    mk.forEach(function (m) { m.held = false; m.x = m.tx; m.y = m.ty; m.z = m.vz = m.vx = m.vy = m.tilt = 0; });
    if (snd) snd.stop();
    var r = running = { raf: 0, timers: [], opened: false, t0: performance.now() };
    lever.classList.add('wt-pulled'); clipbox.style.pointerEvents = 'none';
    document.addEventListener('keydown', esc, true);
    seeing();
    if (document.activeElement && document.activeElement.classList.contains('wt-mk')) document.activeElement.blur();
    var queue = [];
    collect = queue; sounds(); collect = null; queue.sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    r.queue = queue; r.at = 0;
    run(r, T_OPEN);   // the lever moves first, on its own
  }
  function elapsed(r) { return r.paused === undefined ? (performance.now() - r.t0) / 1000 : r.paused; }
  function run(r, wait) {
    function step() {
      r.raf = 0; if (running !== r) return;
      if (!root.isConnected) { leave(); return; }
      if (!inView()) { pause(); return; }
      var x = (performance.now() - r.t0) / 1000; frame(Math.min(x, T_OPEN));
      // each sound is made just before it is wanted, a few at a time
      for (var n = 0; r.at < r.queue.length && (r.queue[r.at].at || 0) < x + .35 && n < 4; r.at++, n++) { var o = Object.assign({}, r.queue[r.at]); o.at = Math.max(0, (o.at || 0) - x); if (snd && snd.on) snd.hit(o); }
      if (x < T_OPEN) r.raf = requestAnimationFrame(step);
    }
    r.raf = requestAnimationFrame(step);
    r.timers.push(setTimeout(function () { if (running === r) openPage(); }, wait * 1000));
  }
  // out of sight the show stands still, as it was; seen again it goes on from there
  function inView() {
    if (document.hidden || !root.isConnected) return false;
    var q = stand.getBoundingClientRect(), top = 0, bot = window.innerHeight, v = root.closest('.markdown-preview-view');
    if (v) { var o = v.getBoundingClientRect(); top = Math.max(top, o.top); bot = Math.min(bot, o.bottom); }
    return q.height > 0 && Math.min(q.bottom, bot) - Math.max(q.top, top) >= q.height * .15;
  }
  function pause() {
    var r = running; if (!r || r.held || r.opened || r.proof || r.paused !== undefined) return;
    r.paused = Math.min(T_OPEN, (performance.now() - r.t0) / 1000);
    cancelAnimationFrame(r.raf); r.timers.forEach(clearTimeout); r.timers = []; if (snd) snd.stop();
  }
  function resume() {
    var r = running; if (!r || r.paused === undefined || !inView()) return;
    var x = r.paused; r.paused = undefined; r.t0 = performance.now() - x * 1000;
    for (r.at = 0; r.at < r.queue.length && (r.queue[r.at].at || 0) < x; r.at++);
    run(r, Math.max(1.2, T_OPEN - x));
  }
  // where on the wall the reader is looking, so the carved name stands there
  function seeing() {
    var see = -root.getBoundingClientRect().top + (window.innerHeight || 800) * .46 - (G.map.y0 - 4);
    seeAt = Math.round(Math.max(0, Math.min(G.map.y1 - G.map.y0 - 480, see - 200)));
  }
  var pressed = 0;
  lever.addEventListener('pointerenter', function () { if (snd) snd.warm(); });
  lever.addEventListener('pointerdown', function (ev) { if (ev.button || ev.pointerType !== 'mouse' || running) return; pressed = Date.now(); start(); });
  lever.addEventListener('click', function (ev) { if (ev.detail && Date.now() - pressed < 1500) return; start(); });
  root.addEventListener('click', function (ev) {
    var a = ev.target.closest('a.internal-link');
    if (a && window.app && window.app.workspace && a.hasAttribute('data-href')) { ev.preventDefault(); ev.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute('data-href'), '', ev.ctrlKey || ev.metaKey); }
  });
  // Obsidian lifts a part of the page out when it is scrolled far away and later puts the same element back.
  // Taken out: everything stops and the table is set to rest. Nothing is thrown away. Put back: it is all painted again.
  function arrive() {
    if (here || !root.isConnected) return; here = true;
    hands = new AbortController();
    var on = { signal: hands.signal };
    window.addEventListener('pagehide', clear, on); window.addEventListener('pageshow', clear, on);
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); else resume(); }, on);
    wall.arrive(hands.signal);
    var v = root.closest('.markdown-preview-view');
    if (v && window.ResizeObserver) { narrowView = new ResizeObserver(function () { if (here && root.isConnected) fit(); }); narrowView.observe(v); }
    W = 0; fit();
  }
  function leave() {
    if (!here) return; here = false;
    if (running) { if (snd) snd.stop(); clear(); }
    if (open >= 0) lay(-1);
    cancelAnimationFrame(raf); raf = 0; dust = []; air.getContext('2d').clearRect(0, 0, W, H);
    mk.forEach(function (m) { m.drop(); });
    wall.leave();
    hands.abort(); if (narrowView) { narrowView.disconnect(); narrowView = null; }
  }
  function look() { if (root.isConnected) { if (here) fit(); else arrive(); } else leave(); }

  function widen() {
    var view = root.closest('.markdown-preview-view'), col = root.parentElement;
    if (!view || !col || !col.clientWidth) return;
    var w = Math.floor(Math.max(col.clientWidth, Math.min(1560, view.clientWidth - 24)));
    var ml = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + 'px';
    if (root.style.width !== w + 'px' || root.style.marginLeft !== ml) { root.style.width = w + 'px'; root.style.maxWidth = 'none'; root.style.marginLeft = ml; }
  }
  function fit() { widen(); if (!room.clientWidth) return; if (running) { if (Math.abs(room.clientWidth - W) < 25) return; clear(); } layout(); }
  if (window.ResizeObserver) new ResizeObserver(look).observe(root);   // it is told when the piece is taken out, and when it is back
  if (window.IntersectionObserver) new IntersectionObserver(function () { if (inView()) resume(); else pause(); }, { threshold: [0, .1, .15, .2] }).observe(stand);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (here && !running) { W = 0; fit(); } });
  arrive(); fit();
  if (snd && snd.toggle) { var tg = snd.toggle($('.wt-corner')); tg.addEventListener('click', function () { if (!snd.on) snd.stop(); }); }
  root.wtSeek = function (x) { if (!running) { seeing(); running = { raf: 0, timers: [], opened: false, proof: true, t0: performance.now() }; } lever.classList.add('wt-pulled'); frame(x); };   // for the proof pictures
  root.wtClear = clear;
};

/* the wall of dark polished stone under the table, walked along sideways: one slab for each subject, their names
   along the foot with a mark for where the reader stands */
function warWall(host, d, t, link) {
  var e = t.esc, root = host.parentNode;
  host.innerHTML = '<div class="ww-walk" tabindex="0" role="region" aria-label="' + e(d.title) + ', the wall. Left and right arrows walk along it."><div class="ww-wall">' +
    '<div class="ww-slab ww-first"><p class="ww-head" role="heading" aria-level="2">' + link(d.against.page) + '</p><div class="ww-say"><p>' + e(d.against.words) + '</p></div><p class="ww-how" aria-hidden="true">Drag along the wall, or use ← →</p></div>' +
    d.slabs.map(function (s) {
      // dated events stand in two rows, so a long record makes a wider slab and never a taller wall
      return '<div class="ww-slab" style="--c:' + Math.max(2, Math.ceil(s.events.length / 2)) + '"><p class="ww-head" role="heading" aria-level="2">' + link(s.page) + '</p><div class="ww-say">' + s.say.map(function (x) { return "<p>" + e(x) + "</p>"; }).join("") + '</div><ol class="ww-events">' +
        s.events.map(function (v) { return '<li><b>' + e(v.year) + "</b><p>" + e(v.words) + "</p>" + (v.page ? '<p class="ww-to">' + link(v.page) + "</p>" : "") + "</li>"; }).join("") + "</ol></div>";
    }).join("") +
    '</div></div><div class="ww-ground" aria-hidden="true"></div><nav class="ww-foot" aria-label="Along the wall"><div class="ww-line" aria-hidden="true"><i></i></div>' +
    d.slabs.map(function (s, i) { return '<button type="button" class="ww-name" data-i="' + (i + 1) + '">' + e(s.page).replace("itarianism", "itarian\u00adism") + "</button>"; }).join("") + "</nav>";

  var walk = host.querySelector(".ww-walk"), slabs = host.querySelectorAll(".ww-slab"), names = host.querySelectorAll(".ww-name"), thumb = host.querySelector(".ww-line i");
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
  walk.addEventListener("pointerdown", wakeUp); host.querySelector(".ww-foot").addEventListener("pointerdown", wakeUp);
  host.addEventListener("keydown", wakeUp, true);
  walk.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowRight") step(1); else if (ev.key === "ArrowLeft") step(-1); else if (ev.key === "Home") to(0); else if (ev.key === "End") to(walk.scrollWidth); else return;
    ev.preventDefault();
  });
  var held = null, dragged = false;
  walk.addEventListener("pointerdown", function (ev) { dragged = false; if (ev.pointerType === "mouse" && !ev.button) held = { x: ev.clientX, s: walk.scrollLeft }; });
  function drag(ev) {
    if (!held) return;
    if (!ev.buttons) { held = null; walk.classList.remove("ww-drag"); return; }
    var dx = ev.clientX - held.x; if (Math.abs(dx) > 5) { dragged = true; walk.classList.add("ww-drag"); walk.focus({ preventScroll: true }); }
    if (dragged) walk.scrollLeft = held.s - dx;
  }
  function letGo() { held = null; walk.classList.remove("ww-drag"); }
  walk.addEventListener("dragstart", function (ev) { ev.preventDefault(); });
  host.addEventListener("click", function (ev) {
    if (dragged) { dragged = false; ev.preventDefault(); ev.stopPropagation(); return; }
    var b = ev.target.closest(".ww-name"); if (b) to(start(+b.dataset.i));
  });
  if (window.ResizeObserver) new ResizeObserver(function () { if (host.clientWidth) { level(); mark(); } }).observe(host);
  level(); mark();
  var glide = document.createElement('i'); glide.className = 'ww-light'; glide.setAttribute('aria-hidden', 'true'); glide.innerHTML = '<i class="ww-sweep"></i>'; host.appendChild(glide);
  return {
    by: step,
    arrive: function (signal) { window.addEventListener("pointermove", drag, { signal: signal }); window.addEventListener("pointerup", letGo, { signal: signal }); if (host.clientWidth) { level(); mark(); } },
    leave: function () { letGo(); dragged = live = false; walk.scrollLeft = 0; }
  };
}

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
