/* brings the marionette, says how far it is, then begins */
(async()=>{const e=document.getElementById('go'),n=3847803,V=169019,I=993234;const fail=t=>{e.textContent=t};
if(!document.createElement('canvas').getContext('webgl2'))return fail('This needs a browser with WebGL 2.');
try{const r=await fetch('doll.mesh');if(!r.ok)throw 0;const g=r.body.getReader(),c=[];let k=0;for(;;){const{done,value}=await g.read();if(done)break;c.push(value);k+=value.length;e.textContent='Bringing him in, '+Math.min(99,Math.round(k/n*100))+'%'}
if(k<1000)throw 0;let b=new Uint8Array(await new Blob(c).arrayBuffer());if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
if(b.length!==V*36+I*4)throw 0;const v=new Uint8Array(V*36);for(let j=0;j<36;j++)for(let i=0,o=j*V;i<V;i++)v[i*36+j]=b[o+i];const q=new Uint8Array(I*4),s=V*36;for(let j=0;j<4;j++)for(let i=0,o=s+j*I;i<I;i++)q[i*4+j]=b[o+i];const d=new Int32Array(q.buffer);for(let i=1;i<I;i++)d[i]+=d[i-1];
window.MODEL={v:v.buffer,i:q.buffer,ni:I,nv:V};for(const f of['draw.js','game.js'])await new Promise((y,x)=>{const t=document.createElement('script');t.src=f;t.onload=y;t.onerror=x;document.body.append(t)});
e.textContent=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches?'It needs a keyboard and mouse, or a controller.':'Click to begin'}catch(x){fail('It did not load. Reload the page to try again.')}})();
