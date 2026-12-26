/* switch.js: gives a page its interchangeable parts and changes them live.
   A choice is looked up in this order: what was just picked, this page, its field, the default. Needs parts.js first. */
(function(){
const P=window.KMS_PARTS,V=document.querySelector('.kms');if(!P||!V)return;
const base=document.currentScript.src.replace(/[^/]*$/,''),url=u=>new URL(u,base).href;
const trail=(V.querySelector('.callout[data-callout="trail"] .callout-title-inner, nav.crumb')||{textContent:''}).textContent.split('›').map(s=>s.trim()).filter(Boolean);
const path=trail.filter(s=>s!=='Front page'),page=path[path.length-1]||document.title,field=path[0];
let live={};
const pick=s=>live[s]||(P.byPage[page]||{})[s]||(P.byField[field]||{})[s]||P.defaults[s];
const near=set=>{for(const n of[...path].reverse())if(P.rank[n]&&(P.rank[n][set]||[]).length)return P.rank[n][set];return[]};   // this page, else the nearest page above it
const hue=+(V.className.match(/hue-(\d+)/)||[0,1])[1];
const css=document.createElement('style');css.textContent=`
.kms.kms.kms .callout[data-callout="backdrop"] .callout-title .hd-row{display:flex;align-items:center;gap:16px}
.hd-mark{display:block;flex:none;height:88px;width:auto;max-width:130px;object-fit:contain;margin:-6px 0}
.kms.kms.kms .callout[data-callout="backdrop"] .callout-title .hd-mark{border:0;width:auto;height:88px!important;max-width:130px;object-fit:contain;object-position:50% 50%}
.kms.kms.kms .callout[data-callout="backdrop"] .callout-title .hd-mark.hd-seals{height:112px!important;margin:-14px 0;filter:none!important;box-shadow:none!important;background:none!important;padding:0}
.hd-line{display:none}
@media(min-width:761px){
.kms.kms.kms .callout[data-callout="backdrop"].hd-side{display:grid;grid-template-columns:1fr 360px;grid-template-rows:auto auto}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-content{grid-column:1;grid-row:1}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-content img{height:350px;object-view-box:none!important;border-right:0}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-title{grid-column:2;grid-row:1;margin:0;padding:22px 24px;border-left:0;display:flex;flex-direction:column;justify-content:center;font-size:32px;position:relative}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-title::before{content:"";position:absolute;right:100%;top:0;bottom:-3px;width:130px;background:linear-gradient(90deg,transparent,#15100c);pointer-events:none}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-title .hd-mark{height:128px!important;max-width:128px}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-title .hd-mark.hd-seals{height:176px!important;max-width:176px;margin:0 0 6px}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .hd-row:has(.hd-seals){flex-direction:column;align-items:flex-start;gap:8px}
.hd-side .hd-line{display:block;margin:16px 0 0;padding-top:14px;border-top:2px solid rgb(var(--here-l));font:italic 17px/1.45 var(--body);color:#f6e6cc}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-content :is(p>em,.credit){position:absolute;left:14px;right:auto;bottom:12px;width:auto;max-width:calc(100% - 520px);text-align:left;background:#0b0907d9;padding:4px 10px}
.kms.kms.kms .callout[data-callout="backdrop"].hd-side .callout-content :is(p>em,.credit) em{position:static;background:none;padding:0;max-width:none}
.kms.kms.kms .callout[data-callout="backdrop"].hd-over .callout-content img{height:360px}
.kms.kms.kms .callout[data-callout="backdrop"].hd-over .callout-title{position:absolute;left:6px;right:6px;bottom:6px;margin:0;padding:74px 440px 16px 24px;border:0;border-bottom:3px solid rgb(var(--here-l));background:linear-gradient(transparent,#0b0907d0 45%,#0b0907f2)!important;font-size:40px}
.kms.kms.kms .callout[data-callout="backdrop"].hd-over .callout-content :is(p>em,.credit){position:absolute;z-index:2;right:24px;bottom:22px;width:380px;text-align:right}
.kms.kms.kms .callout[data-callout="backdrop"].hd-over .callout-content :is(p>em,.credit) em{position:static;width:auto}}
@media(max-width:760px){.kms.kms.kms .callout[data-callout="backdrop"] .callout-title .hd-mark:is(.hd-mark,.hd-seals){height:64px!important;max-width:84px}}`;document.head.append(css);
const link=document.createElement('link');link.rel='stylesheet';document.head.append(link);const weave=document.createElement('style');document.head.append(weave);
const B=V.querySelector('.callout[data-callout="backdrop"]'),T=B&&B.querySelector('.callout-title-inner');let row,mark,line;
if(T){row=document.createElement('div');row.className='hd-row';T.parentElement.insertBefore(row,T);row.append(T);const a=document.querySelector('meta[name="about"]');if(a){line=document.createElement('p');line.className='hd-line';line.textContent=a.content;row.after(line)}}
function symbolId(){let v=pick('symbol');if(v==='none')return'';if(P.symbols[v])return v;const st=v.startsWith('suggested:')?v.slice(10):P.sets[0].id;return near(st)[0]||''}
function apply(){
  const o=P.slots.pattern.options.find(x=>x.id===pick('pattern'))||{};
  if(o.css){link.href=url(o.css);const t=o.tiles[(hue-1)%o.tiles.length];weave.textContent=`.kms.kms.kms.kms{--weave:url(${url('../patterns/'+t+'.jpg')});--weave-w:${o.width}px}`;link.disabled=false}else{link.removeAttribute('href');weave.textContent=''}
  if(B){B.classList.remove('hd-side','hd-over');const h=pick('header');if(h!=='plate')B.classList.add('hd-'+h);const id=symbolId();if(mark){mark.remove();mark=null}if(id){mark=document.createElement('img');mark.className='hd-mark hd-'+(P.symbols[id].set.includes("seals")?"seals":P.symbols[id].set);mark.alt='';mark.src=url(P.symbols[id].src);row.prepend(mark)}}
  const O=window.KMS_HEADERS;if(O){const h=pick('header'),k=O.options.some(x=>x.id===h)?h:O.options[0].id;if(k!==O.now())O.apply(k)}
  if(parent!==window)parent.postMessage({kms:'state',page,field,pattern:pick('pattern'),header:O?O.now():B?pick('header'):'',headers:O?O.options:null,canSymbol:!!B,symbol:B?symbolId():'',canHeader:!!(B||O),suggested:Object.fromEntries(P.sets.map(s=>[s.id,near(s.id)]))},'*');
  if(window.kmsFit)setTimeout(window.kmsFit,80)}
addEventListener('message',e=>{if(e.source!==parent||!e.data||e.data.kms!=='pick')return;const c=e.data.choice||{};live={};for(const k of['pattern','header','symbol'])if(typeof c[k]==='string')live[k]=c[k];apply()});
apply()})();
