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

/* the chain of why: one bare demand, and under each "Why?" the ground beneath it, down through the twelve subjects
   to what is taken as given. Every step stays standing, so the finished chain reads as one argument. */
KPiece.kinds["field-ethics"] = function (root, d, t) {
  var esc = t.esc, N = d.steps.length, shown = 0;
  root.className = "kpc kpc-field-ethics";
  function link(page, words, label) { return '<a class="internal-link" href="' + esc(page) + '" data-href="' + esc(page) + '"' + (label ? ' aria-label="' + esc(label) + '" title="' + esc(page) + '"' : "") + ">" + words + "</a>"; }
  // leather: a fine pebbled grain, drawn once, the same every time
  function hide(w) {
    var c = document.createElement("canvas"); c.width = c.height = w; var x = c.getContext("2d"), s = 5; if (!x) return "none";
    function r() { return (s = s * 16807 % 2147483647) / 2147483647; }
    for (var i = 0; i < 3400; i++) {
      var a = r() * w, b = r() * w, z = 1.2 + r() * 3.2, q = r() * 6.3;
      [[1, "rgba(0,0,0,.34)"], [-1, "rgba(176,132,100,.075)"]].forEach(function (k) { x.strokeStyle = k[1]; x.lineWidth = 1; x.beginPath(); x.arc(a + k[0] * .7, b + k[0] * .7, z, q, q + 3.6); x.stroke(); });
    }
    return "url(" + c.toDataURL() + ")";
  }
  root.style.setProperty("--hide", hide(300));
  root.innerHTML = '<div class="et"><header class="et-top"><p class="et-up">' + link(d.up, esc(d.up)) + "</p><h1>" + esc(d.title) + '</h1><p class="et-lead">' + esc(d.lead) + "</p></header>" +
    '<div class="et-two"><nav class="et-side" aria-label="The twelve subjects"><ol>' + d.steps.map(function (s, i) {
      return '<li><button type="button" class="et-jump" data-i="' + (i + 1) + '">' + esc(s.page) + "</button>" + link(s.page, "\u2197", "Open " + s.page) + "</li>"; }).join("") +
    '</ol><p class="et-ways"><button type="button" class="et-all">Read the whole chain</button><button type="button" class="et-none" hidden>Back to the demand</button></p></nav>' +
    '<div class="et-chain" aria-live="polite"><p class="et-demand">' + esc(d.demand) + ".</p><ol>" + d.steps.map(function (s) {
      return '<li class="et-step" tabindex="-1" hidden><p class="et-name"><b aria-hidden="true">Why?</b> ' + link(s.page, esc(s.page)) + '</p><p class="et-ground">' + esc(s.ground) + "</p>" + s.more.map(function (m) { return esc(m); }).join(" ").replace(/^(.+)$/, '<p class="et-more">$1</p>') + "</li>"; }).join("") +
    '</ol><div class="et-given" tabindex="-1" hidden><p class="et-name"><b aria-hidden="true">Why?</b></p><p class="et-ground">' + esc(d.givenHead) + "</p><ul>" + d.given.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul></div>" +
    '<button type="button" class="et-why">Why?</button></div></div></div>';
  var steps = [].slice.call(root.querySelectorAll(".et-step")), jumps = [].slice.call(root.querySelectorAll(".et-jump")),
      given = root.querySelector(".et-given"), why = root.querySelector(".et-why"), none = root.querySelector(".et-none"), all = root.querySelector(".et-all");
  // n: how far down the chain stands, 0 for the bare demand, N + 1 for the given
  function show(n, at) {
    var was = shown; shown = Math.max(0, Math.min(N + 1, n));
    steps.forEach(function (s, i) { s.hidden = i >= shown; s.classList.toggle("in", !t.calm && i >= was && i < shown && shown - was === 1); });
    given.hidden = shown <= N; why.hidden = shown > N; none.hidden = !shown; all.hidden = shown > N;
    jumps.forEach(function (b, i) { b.parentNode.classList.toggle("on", i < shown); if (i + 1 === (at || shown)) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    root.classList.toggle("et-open", shown > 0);
  }
  function bring(el, where) { el.scrollIntoView({ block: where, behavior: t.calm ? "auto" : "smooth" }); }
  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link"), b = e.target.closest("button");
    if (a && window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); return; }
    if (!b) return;
    if (b === why) {
      show(shown + 1);
      var last = shown > N ? given : steps[shown - 1];
      if (why.hidden) { last.focus({ preventScroll: true }); bring(last, "nearest"); } else bring(why, "nearest");
    } else if (b === all) { show(N + 1); }
    else if (b === none) { show(0); bring(root, "nearest"); }
    else { var i = +b.dataset.i; show(Math.max(shown, i), i); steps[i - 1].focus({ preventScroll: true }); bring(steps[i - 1], "center"); }
  });
  // the chain takes the width of the pane, up to 1140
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
  show(0);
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

/* attention: one subject stands near and sharp with its sentences; the other nine ring it at different depths, smaller,
   paler and narrower the farther they are. When attention moves, the whole field rearranges. */
KPiece.kinds["field-mind"] = function (root, d, t) {
  var esc = t.esc, S = d.subjects, N = S.length, at = 0, wait = 0;
  root.className = "kpc kpc-field-mind" + (t.calm ? " mn-still" : "");
  function link(page, words, label) { return '<a class="internal-link" href="' + esc(page) + '" data-href="' + esc(page) + '"' + (label ? ' aria-label="' + esc(label) + '" title="' + esc(label) + '"' : "") + ">" + words + "</a>"; }
  root.innerHTML = '<div class="mn"><header class="mn-top"><h1>' + esc(d.title) + '</h1><p class="mn-lead">' + esc(d.lead) + '</p><p class="mn-up">' + link(d.up, esc(d.up)) + "</p></header>" +
    '<div class="mn-stage">' + S.map(function (s, i) {
      return '<section class="mn-c" data-i="' + i + '"><p class="mn-head"><span class="mn-name" role="button" tabindex="0">' + esc(s.page) + "</span>\u00a0" + link(s.page, "\u2197", "Open " + s.page) + "</p>" +
        s.words.map(function (w, j) { return '<p class="' + (j ? "mn-more mn-m" + j : "mn-line") + '">' + esc(w) + "</p>"; }).join("") + "</section>"; }).join("") + "</div></div>";
  var stage = root.querySelector(".mn-stage"), C = [].slice.call(stage.children);
  // each subject has its own place on the ring, clockwise from the upper left; x of 1140, y of 790
  var P = [[190, 78], [570, 66], [950, 78], [995, 280], [995, 505], [950, 696], [570, 712], [190, 696], [145, 505], [145, 280]];
  // by distance: name size, line size, width, name weight, name width, name color, line color
  var D = [null,
    [20, 18.5, 312, 650, 100, "#f7ead9", "#dccbbd"], [19, 17, 282, 560, 94, "#e9d6c6", "#c9b6aa"], [17.5, 16, 252, 430, 87, "#d7c2b6", "#b7a39b"],
    [16, 15.5, 226, 350, 81, "#c4afa6", "#a8948f"], [15.5, 15, 206, 300, 75, "#b6a19a", "#9d8a87"]];
  function lay() {
    var W = stage.clientWidth; if (!W) return;
    var stack = W < 660; root.classList.toggle("mn-stack", stack);
    var H = stack ? 0 : W < 940 ? 930 : 790, k = W / 1140;
    stage.style.height = H ? H + "px" : "";
    C.forEach(function (el, i) {
      var far = Math.min(Math.abs(i - at), N - Math.abs(i - at)), main = !far, s = el.style;
      el.classList.toggle("mn-at", main);
      el.querySelector(".mn-name").setAttribute("aria-current", main ? "true" : "false");
      var q = D[far] || D[1];
      s.setProperty("--ns", (main ? 21 : q[0]) + "px"); s.setProperty("--ls", (main ? Math.round(Math.max(25, Math.min(36, 36 * k + 2))) : q[1]) + "px");
      s.setProperty("--nw", main ? 600 : q[3]); s.setProperty("--st", (main ? 100 : q[4]) + "%");
      s.setProperty("--nc", main ? "#f0b978" : q[5]); s.setProperty("--lc", main ? "#fffaf2" : q[6]);
      s.order = stack ? far * 10 + (i - at + N) % N : ""; s.zIndex = 6 - far;
      if (stack) { s.left = s.top = s.width = ""; return; }
      var cw = Math.min(560, W - 2 * Math.max(196, 290 * k)), side = P[i][0] < 160 || P[i][0] > 980;
      var w = main ? cw : Math.max(166, q[2] * Math.min(1, k * 1.04));
      if (!main && side) w = Math.min(w, (W - cw) / 2 - 12);
      // its neighbours lean into the place the attended one has left
      var f = far === 1 ? .26 : far === 2 ? .09 : 0, x = (P[i][0] + (P[at][0] - P[i][0]) * f) * k, y = (P[i][1] + (P[at][1] - P[i][1]) * f) * H / 790;
      x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x));
      s.width = w + "px"; s.left = (main ? W / 2 : x) + "px"; s.top = (main ? H * .495 : y) + "px";
    });
  }
  function attend(i) { clearTimeout(wait); i = (i + N) % N; if (i !== at) { at = i; lay(); } }
  // the pointer has to rest there a moment, and to have moved there itself: a subject sliding under it takes nothing
  var on = -1;
  C.forEach(function (el, i) {
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse" || on === i || root.classList.contains("mn-stack")) return;
      on = i; clearTimeout(wait);
      if (i !== at) wait = setTimeout(function () { attend(i); }, 380);
    });
    el.addEventListener("pointerleave", function () { on = -1; clearTimeout(wait); });
  });
  root.addEventListener("click", function (e) {
    var a = e.target.closest("a.internal-link");
    if (a) { if (window.app && window.app.workspace) { e.preventDefault(); e.stopPropagation(); window.app.workspace.openLinkText(a.getAttribute("data-href"), "", e.ctrlKey || e.metaKey); } return; }
    var el = e.target.closest(".mn-c"); if (!el) return;
    attend(+el.getAttribute("data-i"));
    if (root.classList.contains("mn-stack")) el.scrollIntoView({ block: "nearest", behavior: t.calm ? "auto" : "smooth" });
  });
  stage.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("mn-name")) { e.preventDefault(); e.target.click(); return; }
    var step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault(); attend(at + step); C[at].querySelector(".mn-name").focus({ preventScroll: true });
  });
  // the field takes the width of the pane, up to 1140
  function widen() {
    var view = root.closest(".markdown-preview-view"), col = root.parentElement;
    if (view && col && col.clientWidth) {
      var w = Math.floor(Math.max(col.clientWidth, Math.min(1140, view.clientWidth - 24)));
      root.style.width = w + "px"; root.style.maxWidth = "none";
      root.style.marginLeft = Math.round(view.getBoundingClientRect().left + (view.clientWidth - w) / 2 - col.getBoundingClientRect().left) + "px";
    }
    lay();
  }
  var watched = false, seen = 0;
  function soon() {
    requestAnimationFrame(function () {
      var view = root.closest(".markdown-preview-view");
      if (view && !watched && window.ResizeObserver) { watched = true; new ResizeObserver(soon).observe(view); }
      var now = (view ? view.clientWidth : 0) * 1e4 + root.parentElement.clientWidth;
      if (now !== seen) { seen = now; widen(); }
    });
  }
  widen();
  if (window.ResizeObserver) new ResizeObserver(soon).observe(root);
  // movement starts only after the first arrangement is drawn
  requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add("mn-ready"); }); });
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
