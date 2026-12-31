/* THE COURSE. One unit is his own height. Boxes are solid; everything else is only seen. z is up, the way on is +y. */
(()=>{'use strict';
const box=[],deco=[],lamps=[],ropes=[],marks=[];
const B=(x0,x1,y0,y1,z0,z1,mat,col,o={})=>{const b={x0,x1,y0,y1,z0,z1,mat,col,...o};box.push(b);return b};
const C={teal:[.055,.30,.29],yellow:[.62,.42,.10],pink:[.55,.12,.20],cream:[.62,.50,.32],navy:[.035,.06,.15],red:[.42,.045,.03],wood:[.30,.155,.065],dark:[.10,.05,.028],stone:[.20,.17,.15],brass:[.62,.42,.15],drawer:[.23,.105,.045],paper:[.62,.52,.34]};
/* materials: 0 planks, 1 radio (cloth and dial), 2 windows, 3 plain painted, 4 drawers, 5 cobbles, 6 light, 7 brass, 8 cord net, 9 old wall */
/* ---- on strings */
B(-4,4,-6,3,-3,0,0,C.wood);B(-4.4,-3.6,2.2,3,0,6,3,C.red);B(3.6,4.4,2.2,3,0,6,3,C.red);B(-4.4,4.4,2.1,3.1,6,7,3,C.red,{ghost:1});B(-5,5,-7,-6,-3,6,3,C.navy);
B(-7,7,3,16,-3,0,5,C.stone);B(-7,7,20,30,-3,0,5,C.stone);B(-2.2,2.2,24.5,27,0,1.35,1,C.teal);B(-7,7,30,36,-3,2.2,1,C.pink);
B(-6,6,47,55,-3,1.5,5,C.stone);B(-3,3,58,62,-3,3.2,1,C.yellow);B(-3.4,2.2,65,69,-3,5,2,C.teal);B(-2,2.6,72,76,-3,6.6,1,C.pink);
B(-6,6,97,104,-3,6,5,C.stone);
/* the street's houses */
const rnd=(()=>{let s=77;return()=>(s=(s*16807)%2147483647)/2147483647})();
const cols=[C.teal,C.yellow,C.pink,C.cream,C.navy,C.red];
for(const sd of [-1,1]){let y=3;while(y<103){const d=3.2+rnd()*3.6,h=5+rnd()*9+(y>55?5:0),w=5+rnd()*4,x=sd*(7+rnd()*1.2+(y>36&&y<47?1:0)),c=cols[Math.floor(rnd()*6)],m=rnd()<.42?1:2;
  B(Math.min(x,x+sd*w),Math.max(x,x+sd*w),y,y+d-.12,-6,h,m,c);
  const cx=x+sd*w*.45,cy=y+d/2;if(rnd()<.6)deco.push({k:'horn',p:[cx,cy,h],s:1+rnd()*.9,col:C.brass,a:sd>0?Math.PI:0});else B(cx-1.1,cx+1.1,cy-.9,cy+.9,h,h+1.2+rnd()*1.6,1,cols[Math.floor(rnd()*6)]);
  y+=d}}
for(let k=0;k<26;k++){const s=k%2?1:-1,y=-10+k*5.2,h=16+rnd()*16;B(s*17-3,s*17+3,y,y+4.8,-8,h,2,rnd()<.5?C.navy:C.dark,{far:1})}
/* paper lanterns on cords across the street */
const LC=[[1,.62,.30],[1,.40,.36],[.55,.85,1],[1,.80,.42],[.62,1,.70]];
for(let k=0;k<13;k++){const y=6+k*7.6,z=5.2+(y>55?6.4:0)+(k%3)*.6;for(let i=0;i<7;i++){const u=i/6,x=-6.6+13.2*u;deco.push({k:'ball',p:[x,y+Math.sin(k*3)*.6*u,z-1.3*4*u*(1-u)*.5],r:.17,col:LC[(i+k)%5],e:3.2})}lamps.push({p:[k%2?3:-3,y,z-1],c:LC[k%5],w:7})}
/* rails over the street: his strings run on them */
const rail=(x,y)=>y<52?11.5:y<60?11.5+(y-52)/8*7:18.5;
for(const x of [-3.2,0,3.2]){B(x-.05,x+.05,-6,52,11.5,11.6,7,C.brass,{ghost:1});B(x-.05,x+.05,60,103.4,18.5,18.6,7,C.brass,{ghost:1});deco.push({k:'bar',a:[x,52,11.55],b:[x,60,18.55],r:.05,col:C.brass})}
for(let y=0;y<104;y+=8){const z=rail(0,y);B(-7.5,7.5,y-.08,y+.08,z+.1,z+.32,0,C.dark,{ghost:1})}
/* ---- the closed doorway */
B(-6,6,103.9,104.8,-3,6,0,C.wood);
B(-9,-.55,104,104.7,-3,30,9,C.wood);B(.55,9,104,104.7,-3,30,9,C.wood);B(-.55,.55,104,104.7,7.42,30,9,C.wood);B(-.8,.8,103.86,104.02,7.38,7.72,3,C.red);B(-.72,-.55,103.9,104.02,6,7.4,3,C.red);B(.55,.72,103.9,104.02,6,7.4,3,C.red);
B(1.75,2.15,102.4,102.8,6,6.55,0,C.wood);deco.push({k:'knife',p:[1.95,102.6,6.60]});lamps.push({p:[1.6,102,8],c:[1,.72,.42],w:6});
/* ---- unstrung: inside the wall */
B(-7,7,104.7,122,3,6,0,C.wood);B(-7.6,-7,104.7,122.6,3,34,9,C.wood);B(7,7.6,104.7,122.6,3,34,9,C.wood);B(-7.6,7.6,122,122.6,3,34,9,C.wood);
B(3,5,106.2,108.2,6,6.85,1,C.teal);B(5,7,107.6,109.9,6,7.75,1,C.yellow);
B(6.15,7,109.9,114,6,11.5,4,C.drawer,{climb:1});B(5.6,7,115.8,118,10.9,11.5,0,C.wood);B(4.5,7,118.4,120.6,10.9,11.5,0,C.wood);
ropes.push({p:[2.5,119.4,19.4],L:7.1});
B(-7,-3.5,117.7,121,10.4,11,0,C.wood);B(-6.2,-4.4,115,117.7,10.6,11,0,C.wood);
B(-7,-6.2,111.4,117.7,6,15,4,C.drawer,{climb:1});
B(-6.2,-1.0,111.5,111.95,14.75,15,0,C.dark);B(1.1,5,111.5,111.95,14.75,15,0,C.dark);B(5,7,110.4,113,14.6,15,0,C.wood);
B(5,7,108,109.4,15.3,15.95,4,C.drawer);B(4.6,7,105.4,106.8,16.4,16.95,4,C.drawer);
B(-3.4,4.0,104.7,107.6,17.5,17.95,0,C.wood);
B(-3.2,3.2,109,116.2,6.75,6.85,8,C.red,{net:1});for(const[x,y]of[[-3.2,109],[3.2,109],[-3.2,116.2],[3.2,116.2]])B(x-.09,x+.09,y-.09,y+.09,6,7.3,0,C.dark);
deco.push({k:'lens',p:[.3,104.85,21.2],r:2.1});for(let i=0;i<7;i++)deco.push({k:'bar',a:[-7,107+i*2.3,24+(i%3)],b:[7,106.4+i*2.3,25-(i%2)],r:.16,col:C.dark});
for(const[x,y,z]of[[4,108,9.4],[5.4,117,13.4],[-5,118.6,13],[-5.4,112.6,17],[5.8,109.4,18]]){lamps.push({p:[x,y,z],c:[1,.62,.32],w:7});deco.push({k:'ball',p:[x,y,z+.25],r:.13,col:[1,.7,.4],e:4});deco.push({k:'bar',a:[x,y,z+.3],b:[x,y,z+12],r:.012,col:C.dark})}
/* where he comes back to, and what is said there once */
marks.push({y:-3,p:[0,-3,0],say:'<b>W A S D</b> to move. The strings carry most of your weight.'},{y:9,p:[0,6,0],say:'<b>Space</b> leaps. On strings, a leap is long and slow.'},{y:21,p:[0,21,0],say:'Hold <b>Space</b> to go higher.'},
{y:31,p:[0,32,2.2],say:'Leap, then hold the <b>left button</b> to swing from the rail. Let go as you rise.'},{y:48,p:[0,49,1.5],say:''},{y:59,p:[0,60,3.2],say:''},{y:73,p:[0,74,6.6],say:'Swing, let go, and swing again.'},{y:98,p:[0,99,6],say:'A closed doorway. Strings do not go through wood.'},
{y:105.2,p:[0,105.8,6],cut:1,say:'Nothing holds you now. Run, and leap by yourself.'});
const says=[{x0:3,x1:7,y0:106,y1:110,z0:7.6,z1:8.4,say:'Push against the drawers to climb. <b>Space</b> leaps from the wall.'},{x0:4.4,x1:7,y0:118,y1:121,z0:11.3,z1:12,say:'Leap for the rope and hold the <b>left button</b>. Swing with <b>W</b>, leap off with <b>Space</b>.'},{x0:-7,x1:-4,y0:115,y1:121,z0:10.9,z1:12,say:'Up the drawers again.'},{x0:-3.4,x1:4,y0:104.7,y1:107.6,z0:17.9,z1:19,say:'They are holding the net. Now jump.',end:1}];
window.WORLD={box,deco,lamps,ropes,marks,says,rail,railEnd:103.5};
})();
