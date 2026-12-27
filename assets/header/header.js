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

  // touch: a tap brings a bill forward, a tap on the wall or elsewhere puts it back
  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link");
    if (a && window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); return; }
    var on = e.target.closest(".bill");
    bills.forEach(function (x) { x.classList.toggle("up", x === on); });
  });
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.contains(document.activeElement)) { bills.forEach(function (x) { x.classList.remove("up"); }); document.activeElement.blur(); } });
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
