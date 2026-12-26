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
  const p=lines[k];dim.setAttribute('mask',`url(#${uid}-${k})`);foot.innerHTML=`<div><p>${p.name}</p><p>${p.role}</p></div><p>${p.page?`<b>${p.page}.</b> `:``}${p.about}</p>`};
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
    return data.image.svg ? data.image.svg : '<image href="' + esc(data.image.src) + '" width="' + W + '" height="' + H + '"/>';
  }
  var box = 'viewBox="0 0 ' + W + " " + H + '" xmlns="' + NS + '"';
  var back = regions.filter(function (r) { return r.behind; }), front = regions.filter(function (r) { return !r.behind; });

  root.className = "kp";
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
    rail.style.minHeight = root.classList.contains("kp-narrow") ? "" : most + "px";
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
