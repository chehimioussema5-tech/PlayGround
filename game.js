const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const map=document.getElementById('map');
let W,H,dpr;
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
const keys={},touch={left:false,right:false,gas:false,brake:false};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.code==='Space')keys.brake=true});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;if(e.code==='Space')keys.brake=false});
[['left','left'],['right','right'],['gas','gas'],['brake','brake']].forEach(([id,key])=>{const b=document.getElementById(id);['pointerdown','pointerenter'].forEach(ev=>b.addEventListener(ev,e=>{if(ev==='pointerdown')e.prevent;e.preventDefault();touch[key]=true}));['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,()=>touch[key]=false))});
let started=false,position=0,speed=0,angle=0,distance=0;
document.getElementById('start').onclick=()=>{started=true;document.getElementById('panel').classList.add('hidden')};
const randSeed=[...Array(180)].map((_,i)=>({x:((i*83)%177)-88,z:i*1.7,side:i%2?1:-1,type:i%17===0?'italy':i%19===0?'liard':i%23===0?'black':'poplar'}));
function project(x,y,z){const horizon=H*.38;const rel=z-position*0.9;if(rel<1)return null;const scale=500/rel;return {x:W/2+(x-angle*rel*.7)*scale,y:horizon+(H-horizon)*(.43/rel)+y*scale,scale}}
function poly(points,fill){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
function tree(o){const p=project(o.x,0,o.z);if(!p)return;const s=Math.max(.5,p.scale*.026);const x=p.x,y=p.y;if(s<.15)return;ctx.fillStyle='#5c4935';ctx.fillRect(x-s*.12,y-s*2.2,s*.24,s*2.2);ctx.fillStyle=o.type==='black'?'#243d30':o.type==='liard'?'#87955e':o.type==='italy'?'#6c8f45':'#6f9b63';ctx.beginPath();ctx.moveTo(x,y-s*5);ctx.quadraticCurveTo(x-s*1.4,y-s*3.2,x-s*1.1,y-s*.7);ctx.quadraticCurveTo(x,y-s*1.5,x+s*1.1,y-s*.7);ctx.quadraticCurveTo(x+s*1.4,y-s*3.2,x,y-s*5);ctx.fill()}
function draw(){
  const roadX=Math.sin(position*.012)*28+Math.sin(position*.003)*55;
  // sky
  let g=ctx.createLinearGradient(0,0,0,H*.55);g.addColorStop(0,'#8db2c4');g.addColorStop(.75,'#cfdbd3');g.addColorStop(1,'#eef0d7');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // sun haze
  ctx.fillStyle='rgba(255,248,203,.45)';ctx.beginPath();ctx.arc(W*.72,H*.16,58,0,7);ctx.fill();
  // distant fields
  ctx.fillStyle='#91a66d';ctx.fillRect(0,H*.38,W,H*.62);
  // road
  const horizon=H*.38,bottom=H;ctx.beginPath();ctx.moveTo(W/2-95-roadX*.08,horizon);ctx.lineTo(W/2+95-roadX*.08,horizon);ctx.lineTo(W/2+W*.52+roadX*.6,bottom);ctx.lineTo(W/2-W*.52+roadX*.6,bottom);ctx.closePath();ctx.fillStyle='#4d5150';ctx.fill();
  // road stripes and verges
  ctx.beginPath();ctx.moveTo(W/2-95-roadX*.08,horizon);ctx.lineTo(W/2-115-roadX*.12,horizon);ctx.lineTo(W/2-W*.56+roadX*.6,bottom);ctx.lineTo(W/2-W*.52+roadX*.6,bottom);ctx.closePath();ctx.fillStyle='#b6ad84';ctx.fill();
  ctx.beginPath();ctx.moveTo(W/2+95-roadX*.08,horizon);ctx.lineTo(W/2+115-roadX*.12,horizon);ctx.lineTo(W/2+W*.56+roadX*.6,bottom);ctx.lineTo(W/2+W*.52+roadX*.6,bottom);ctx.closePath();ctx.fillStyle='#b6ad84';ctx.fill();
  // center dashes
  for(let z=(position*0.9%18);z<330;z+=18){const near=project(0,0,z);if(!near)continue;const far=project(0,0,z+9);if(!far)continue;poly([{x:near.x-near.scale*.006,y:near.y},{x:near.x+near.scale*.006,y:near.y},{x:far.x+far.scale*.006,y:far.y},{x:far.x-far.scale*.006,y:far.y}],'rgba(238,235,212,.92)')}
  // fields and trees
  poly([{x:0,y:H*.38},{x:W,y:H*.38},{x:W,y:H*.55},{x:0,y:H*.55}], '#aebd82');
  randSeed.sort((a,b)=>b.z-a.z).forEach(o=>tree({...o,x:o.side*(18+Math.abs(o.x)*.75)}));
  // roadside posts
  for(let z=(position*.9%12);z<250;z+=12){const p=project(-24,0,z);const q=project(24,0,z);if(p)tree({x:-24,z,type:'poplar'});if(q)tree({x:24,z,type:'poplar'})}
  // speed and mission
  document.getElementById('speed').textContent=Math.round(speed);
  document.getElementById('progress').style.width=Math.min(100,distance/14)+'%';
  if(distance>1400)document.getElementById('missionTitle').textContent='ARRIVÉE — ROUEN';
}
function update(){if(started){const gas=keys.w||keys.arrowup||touch.gas,brake=keys.brake||keys[' ']||touch.brake;const left=keys.a||keys.arrowleft||touch.left,right=keys.d||keys.arrowright||touch.right;if(gas)speed=Math.min(112,speed+0.7);else speed=Math.max(0,speed-0.22);if(brake)speed=Math.max(0,speed-1.7);if(left)angle-=0.012*(speed/30+.15);if(right)angle+=0.012*(speed/30+.15);position+=speed*.018*14;distance+=speed*.018;if(Math.abs(angle)>1.4)angle*=.98}else speed=0;draw();requestAnimationFrame(update)}update();
// minimap
function mapDraw(){const m=document.getElementById('map');if(!m)return;const c=m.getContext('2d');c.clearRect(0,0,190,190);c.fillStyle='#9bad74';c.fillRect(0,0,190,190);c.strokeStyle='#cfd0ac';c.lineWidth=18;c.beginPath();c.moveTo(95,210);c.quadraticCurveTo(68+Math.sin(position*.002)*20,110,115,20);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(95,150,7,0,7);c.fill();c.fillStyle='#dc4d32';c.beginPath();c.moveTo(95,150);c.lineTo(89,162);c.lineTo(101,162);c.closePath();c.fill();requestAnimationFrame(mapDraw)}mapDraw();
