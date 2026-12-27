(() => {
const canvas=document.getElementById('scene'),ctx=canvas.getContext('2d');
let w,h,dpr,particles=[],stars=[],time=0,bloom=0,burst=0;
const rand=(a,b)=>a+Math.random()*(b-a);
function resize(){dpr=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);makeRose();makeStars()}
function project(x,y,z){const scale=1/(1+z*.0009);return [w/2+x*scale,h*.43+y*scale]}
function makeRose(){
 particles=[];
 const count=6200;
 // Spiral layers of curved petals form a luminous, dotted rose.
 for(let i=0;i<count;i++){
   const layer=Math.floor(rand(0,7)),u=Math.random(),v=Math.random();
   const angle=layer*1.13+u*Math.PI*1.72;
   const radius=13+layer*10+Math.sin(u*Math.PI)*28;
   const petalWidth=(Math.sin(u*Math.PI)**.7)*(10+layer*1.1);
   const side=(v-.5)*petalWidth;
   const r=radius+side*Math.cos(angle);
   const x=Math.cos(angle)*r;
   const y=Math.sin(angle)*r*.77 - Math.sin(u*Math.PI)*19 + layer*2;
   const z=layer*17+Math.cos(u*Math.PI*2)*12;
   particles.push({x,y,z,phase:rand(0,6.28),size:rand(.55,1.65),pink:Math.random(),layer});
 }
 // outer petals and a few bright highlights
 for(let i=0;i<850;i++){
   const a=rand(0,Math.PI*2),r=rand(65,112);
   particles.push({x:Math.cos(a)*r,y:Math.sin(a)*r*.72+rand(-8,12),z:rand(0,80),phase:rand(0,6.28),size:rand(.5,1.3),pink:Math.random(),layer:7});
 }
}
function makeStars(){stars=Array.from({length:100},()=>({x:rand(0,w),y:rand(0,h),r:rand(.3,1.3),p:rand(0,6.28)}))}
function draw(t){
 time=t*.001;ctx.clearRect(0,0,w,h);
 // floating dust
 for(const s of stars){const a=.25+.45*(.5+.5*Math.sin(time*1.2+s.p));ctx.fillStyle=`rgba(255,190,225,${a})`;ctx.beginPath();ctx.arc(s.x,s.y+Math.sin(time+s.p)*5,s.r,0,Math.PI*2);ctx.fill()}
 const scale=Math.min(w/310,h/570,1.18)*(0.86+.14*Math.min(bloom,1));
 const sorted=particles.slice().sort((a,b)=>a.z-b.z);
 for(const p of sorted){
   const [x0,y0]=project(p.x*scale,p.y*scale,p.z);
   const x=x0+Math.sin(time*1.3+p.phase)*1.2;
   const y=y0+Math.cos(time+p.phase)*1.1;
   const tw=.55+.45*Math.sin(time*2.4+p.phase);
   const glow=p.pink>.78;
   const alpha=(.42+tw*.58)*(glow?.9:.72);
   const r=p.size*(glow?1.3:1)*scale;
   ctx.beginPath();ctx.fillStyle=glow?`rgba(255,190,226,${alpha})`:`rgba(${215+Math.floor(p.pink*40)},${55+Math.floor(p.pink*75)},${125+Math.floor(p.pink*75)},${alpha})`;
   ctx.shadowBlur=glow?9:4;ctx.shadowColor=glow?'#ffc4e7':'#f52b89';ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
 }
 ctx.shadowBlur=0;
 // stem and leaves appear beneath the flower
 const stemTop=h*.43+62*scale, stemBottom=h*.76;
 ctx.save();ctx.translate(w/2,stemTop);ctx.scale(scale,scale);
 ctx.strokeStyle='rgba(89,190,132,.82)';ctx.lineWidth=3;ctx.shadowBlur=12;ctx.shadowColor='#42d88a';
 ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(18,75,2,190);ctx.stroke();
 ctx.fillStyle='rgba(53,157,105,.8)';
 for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(4*side,105);ctx.quadraticCurveTo(42*side,72,57*side,112);ctx.quadraticCurveTo(30*side,142,4*side,105);ctx.fill()}
 ctx.restore();
 // occasional halo
 const halo=ctx.createRadialGradient(w/2,h*.43,25,w/2,h*.43,190*scale);
 halo.addColorStop(0,'rgba(255,70,155,.08)');halo.addColorStop(1,'rgba(255,70,155,0)');
 ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
 if(burst>0){burst*=.94;for(let i=0;i<45;i++){const a=i*Math.PI*2/45+time;const rr=(1-burst)*125;const x=w/2+Math.cos(a)*rr,y=h*.43+Math.sin(a)*rr*.7;ctx.fillStyle=`rgba(255,180,220,${burst*.8})`;ctx.beginPath();ctx.arc(x,y,1.5,0,7);ctx.fill()}}
 requestAnimationFrame(draw);
}
function activate(){bloom=1;burst=1;document.querySelector('h1').textContent='Ты особенная ✨';}
document.getElementById('bloom').addEventListener('click',activate);
canvas.addEventListener('pointerdown',activate);
window.addEventListener('resize',resize);resize();requestAnimationFrame(draw);
})();
