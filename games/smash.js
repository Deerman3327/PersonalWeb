(()=>{
'use strict';
// Side view, in court units and seconds. Input and simulation share one clock.
class Rally {
 constructor(seed,level=0,emit=()=>{}){
  this.rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  this.level=level;this.emit=emit;this.score=[0,0];this.server=0;
  this.best=0;this.smashes=0;this.time=0;this.reset();this.phase='ready';
 }
 reset(){
  this.players=[1,-1].map((dir,i)=>({dir,x:i?820:180,y:454,vx:0,vy:0,air:false,stride:0,mood:0,keys:{},cool:0,queue:0,shot:'',swing:-1}));
  this.phase='serve';this.clock=0;this.last=-1;this.count=0;
  this.ball={x:this.server?754:246,y:367,vx:0,vy:0,targetX:null};
 }
 start(){if(this.phase==='ready')this.phase='serve'}
 input(i,a,on){
  const p=this.players[i];p.keys[a]=on;
  if(!on||this.phase==='point'||this.phase==='done')return;
  this.start();
  if(a==='jump'&&!p.air&&(this.phase==='play'||this.server!==i)){
   p.air=true;p.vy=-696;this.emit('jump',{i});
  }
  if(a!=='swing'&&a!=='drop')return;
  if(this.phase==='serve'){
   if(this.server===i)this.strike(i,'serve');
   return;
  }
  if(p.cool>.06||p.queue>0||this.last===i)return;
  p.queue=.185;p.intent=a;p.shot='miss';p.swing=0;
  this.tryHit(i);
 }
 reachable(i){
  const p=this.players[i],b=this.ball,dx=(b.x-p.x)*p.dir,h=p.y-b.y;
  return this.phase==='play'&&this.last!==i&&(b.x-500)*p.dir<=0&&
   dx>=-35&&dx<=139&&h>14&&h<=169&&((dx-52)/97)**2+((h-92)/96)**2<=1.25;
 }
 tryHit(i){
  const p=this.players[i];
  if(!this.reachable(i)||p.cool>0)return;
  this.strike(i,p.intent==='drop'?'drop':p.air&&this.ball.y<287?'smash':'clear');
 }
 strike(i,shot){
  const p=this.players[i],b=this.ball,lv=this.level,r=this.rnd;
  const direction=(+!!p.keys.right- +!!p.keys.left)*p.dir;
  if(shot==='serve'){b.x=p.x+56*p.dir;b.y=p.y-88}
  const far=shot==='clear',soft=shot==='drop',fast=shot==='smash';
  let depth=soft?103:fast?(i?138:152):far?377:333;
  if(i){
   depth+= (r()-.5)*[105,135,150][lv];
   if(fast&&this.players[0].x>245)depth=425;
   if(!lv&&this.count===1)depth=309;
  }else depth+=direction*(soft?45:59);
  depth=Math.max(67,Math.min(453,depth));
  const x=500+p.dir*depth,d=Math.abs(x-b.x);
  const u=(1.3-Math.sqrt(1.69-1.2*Math.abs(500-b.x)/d))/.6;
  const height=(b.y+(454-b.y)*u-295)/(4*u*(1-u));
  const arc=Math.min((b.y+454)/2-65,Math.max(height,fast?31:soft?93:far?264:235));
  const dur=(fast?.43+d/2320:soft?.68+d/1330:.77+d/1120)*(i?[1.1,1,.94][lv]:1);
  b.targetX=x;this.flight={x:b.x,y:b.y,arc,dur,t:0};
  p.swing=.27;p.shot=shot;p.cool=.34;p.queue=0;p.contactX=b.x;p.contactY=b.y;
  this.last=i;this.count++;this.best=Math.max(this.best,this.count);this.phase='play';this.clock=0;
  if(!i&&fast)this.smashes++;
  this.emit(shot==='serve'?'serve':'hit',{i,shot,x:b.x,y:b.y,count:this.count});
  if(i===0){
   const err=(r()-.5)*(shot==="serve"?[145,110,66][lv]:[361,295,207][lv]*(fast?1.55:1)+Math.min(180,13*(this.count-2)));
   this.cpu={aim:x+(fast?-23:24)+err,delay:[.39,.28,.16][lv]+r()*.16,
    jump:!fast&&r()<[.02,.24,.45][lv],drop:r()<[.33,.45,.58][lv],
    height:68+r()*62-(shot==="serve"?0:Math.min(120,(this.count-2)*7)+(fast?40:0))};
  }
 }
 bot(dt){
  const p=this.players[1],b=this.ball,a=this.cpu,lv=this.level;
  if(this.phase==='serve'){
   if(this.server===1&&this.clock>.95)this.strike(1,'serve');
   return;
  }
  let goal=p.x;
  if(this.last===1)goal=768;
  else if(this.clock>a.delay){
   goal=a.aim;
   if(a.jump&&this.flight.dur-this.flight.t<.57&&!p.air&&b.y<220){
    this.input(1,'jump',true);a.jump=false;
   }
   if(b.vy>=0&&p.y-b.y<=a.height+(p.air?26:0)&&this.reachable(1))this.strike(1,p.air&&b.y<287?'smash':a.drop?'drop':'clear');
  }
  p.keys.left=goal<p.x-7;p.keys.right=goal>p.x+7;
 }
 point(w,net=false){
  this.score[w]++;this.phase='point';this.clock=0;this.server=w;
  for(let i=0;i<2;i++){
   const p=this.players[i];p.mood=i===w?1:-1;p.queue=0;p.keys={};p.vx=0;
  }
  this.emit('point',{i:w,net,count:this.count});
 }
 step(dt){
  this.time+=dt;this.clock+=dt;
  if(this.phase==='done'||this.phase==='ready')return;
  if(this.phase==='point'&&this.clock>1.12){
   if(this.score[this.server]===5){this.phase='done';this.emit('win',{i:this.server})}
   else this.reset();
   return;
  }
  if(this.phase!=='point')this.bot(dt);
  for(let i=0;i<2;i++){
   const p=this.players[i],speed=i?[258,326,385][this.level]:410;
   const dv=(+!!p.keys.right- +!!p.keys.left)*speed-p.vx;
   p.vx+=Math.sign(dv)*Math.min(Math.abs(dv),dt*(p.air?2200:4650));
   p.x=Math.max(i?544:44,Math.min(i?956:456,p.x+p.vx*dt));
   p.stride+=Math.abs(p.vx)*dt*.049;
   if(p.air){p.vy+=1740*dt;p.y+=p.vy*dt;if(p.y>=454){p.air=false;p.y=454;p.vy=0}}
   p.cool=Math.max(0,p.cool-dt);
   if(p.swing>=0){p.swing+=dt/.39;if(p.swing>1)p.swing=-1}
  }
  const b=this.ball;
  if(this.phase==='serve'){if(this.server===0)this.players[0].x=Math.min(this.players[0].x,350);b.x=this.players[this.server].x+(this.server?-56:56);return}
  if(this.phase!=='play')return;
  const f=this.flight,u=Math.min(1,(f.t+=dt)/f.dur),old=b.x;
  b.x=f.x+(b.targetX-f.x)*u*(1.3-.3*u);
  b.y=f.y+(454-f.y)*u-f.arc*4*u*(1-u);
  b.vx=(b.targetX-f.x)*(1.3-.6*u)/f.dur;b.vy=(454-f.y-f.arc*4*(1-2*u))/f.dur;
  if((old-500)*(b.x-500)<=0&&b.y>311){this.point(1-this.last,true);return}
  if(u>=1){this.point(this.last);return}
  const p=this.players[0];
  if(p.queue>0){
   this.tryHit(0);
   if(p.queue>0&&(p.queue-=dt)<=0){p.cool=.14;this.emit('miss',{i:0})}
  }
 }
}

/* Two hand-drawn athletes. Coordinates are relative to their feet; racket is world-locked. */
class Kitten {
 static draw(c,p,t=0) {
  const mirrored=p.dir<0,d=mirrored?-1:1;
  const sin=Math.sin,cos=Math.cos,pi=Math.PI,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
  const mood=+p.mood||0, happy=mood>0,sad=mood<0
  const step=+p.stride||0,forward=clamp((p.vx||0)*d/375,-1,1),run=p.air?0:Math.abs(forward)
  const air=p.air?1:0,v=clamp((p.vy||0)/420,-1,1)
  const k=p.swing>=0&&p.swing<=1?p.swing:-1,smash=p.shot==='smash'
  const effort=k===-1?0:sin(k*pi),swing=effort*(smash?1:.74)
  const tm=t+(mirrored?1.8:0),breathe=sin(tm*4.3),cheer=happy?Math.abs(sin(tm*7)):0
  // Pose controls. Keep the head's bob smaller than the shoes' rhythmic hops.
  const bob=run*(1.3-4.3*Math.abs(cos(step)))+breathe*(1-run)*1.45+air*v+2.4*swing+(sad?5:0)-cheer*6
  const rootX=forward*2+sin(step*2)*run, chestX=forward*6+3*swing+(sad?2:0)
  const lean=.13*forward+.09*swing-.055*cheer+(sad?.075:0)
  const ink=mirrored?'#3e2532':'#182b43',eye='#212237',paper='#fffbed'
  const fur=mirrored?["#ffa43c","#bd8b74","#b9acac"][p.club||0]:'#fffdf2',furLight=mirrored?["#ffd573","#f4c398","#f1e9da"][p.club||0]:'#ffffff',furShade=mirrored?["#e57126","#805055","#726780"][p.club||0]:'#c1d7e2'
  const ear=mirrored?'#ee7050':'#fa9690',paw=mirrored?'#fff4d9':paper
  const shirt=mirrored?["#ef4637","#008e72","#853ec9"][p.club||0]:'#1872e7',light=mirrored?["#ff8463","#58dfa6","#cd8efa"][p.club||0]:'#47bdff',shade=mirrored?["#a52743","#064b49","#502473"][p.club||0]:'#244598'
  const shorts=mirrored?'#5d3652':'#273d74',trim='#ffd958'
  const memo=Kitten.paths||(Kitten.paths=new Map)
  function paint(color,border,width){
   if(color){c.fillStyle=color;c.fill()}
   if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
  }
  // Cache the curves, not gradients or drawing state, across both sides of the net.
  function shape(str,f,s,w=2.4){
   let segs=memo.get(str)
   if(!segs){
    segs=str.match(/[MLQCZ][^MLQCZ]*/g).map(el=>[el[0],...el.slice(1).trim().split(' ').map(Number)])
    memo.set(str,segs)
   }
   c.beginPath()
   for(let a of segs){
    if(a[0]==='M')c.moveTo(a[1],a[2])
    else if(a[0]==='L')c.lineTo(a[1],a[2])
    else if(a[0]==='Q')c.quadraticCurveTo(a[1],a[2],a[3],a[4])
    else if(a[0]==='C')c.bezierCurveTo(a[1],a[2],a[3],a[4],a[5],a[6])
    else c.closePath()
   }
   paint(f,s,w)
  }
  function oval(x,y,a,b,f,s,w=2.4,angle=0){
   c.beginPath();c.ellipse(x,y,a,b,angle,0,2*pi);paint(f,s,w)
  }
  function line(x,y,x2,y2,s,w){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);paint(null,s,w)
  }
  function arc(x,y,xm,ym,x2,y2,s,w){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(xm,ym,x2,y2);paint(null,s,w)
  }
  function gradient(x,y,X,Y,a,b){
   const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  function twinkle(x,y,s,f){
   c.save();c.translate(x,y);c.scale(s,s)
   shape('M0 -1 Q0.1 -0.12 0.82 0 Q0.12 0.14 0 1 Q-0.14 0.13 -0.82 0 Q-0.12 -0.14 0 -1Z',f)
   c.restore()
  }
  function tail(){
   const wag=sin(tm*5+run*step)*7+forward*7
   const x=-53-7*run-6*air,y=-52+wag+18*run+12*air+(sad?35:0)-7*cheer
   const bend=(s,w,dy)=>{
    c.beginPath();c.moveTo(-11,-32+bob+dy)
    c.bezierCurveTo(-35,-23+bob+dy,-56,-14+run*5+dy,x,y+dy);paint(null,s,w)
   }
   bend(ink,15,0);bend(furShade,10,0);bend(fur,7,-1.4)
   if(mirrored){
    for(let a of [.48,.7,.87]){
     let b=1-a,u=-11*b*b*b-105*b*b*a-168*b*a*a+x*a*a*a
     let z=(-32+bob)*b*b*b+3*(-23+bob)*b*b*a+3*(-14+run*5)*b*a*a+y*a*a*a
     let angle=Math.atan2((9+run*5-bob)*2*a*b+(y+14-run*5)*a*a+9*b*b,-24*b*b-42*b*a+(x+56)*a*a)
     oval(u,z,1.95,5.2,'#c45729',null,0,angle)
    }
   }
   oval(x,y,4.8,5,paw)
  }
  function shoe(x,y,a){
   c.save();c.translate(x,y);c.rotate(a)
   shape('M-10 -8 Q-11 -15 -5 -15 L3 -15 Q5 -15 8 -11 Q17 -10 17 -5 Q18 0 12 0 L-6 0 Q-12 0 -10 -8Z',paper,ink,2.45)
   shape('M-9 -10 L-3 -9 L1 -13 L7 -10 L2 -4 L-9 -4Z',shirt)
   shape('M-9 -5 Q3 -4 16 -6 L15 -2 L-8 -2Z','#c8d4e1')
   line(-9,-5,15,-5,ink,1.2);line(-3,-6,2,-9,trim,2)
   c.restore()
  }
  function leg(side){
   const stride=sin(step)*side,lift=run*Math.max(0,cos(step)*side),jump=side>0
   const x=side*15*(1-run)+stride*29*run+air*(jump?-5:-13)
   const y=-lift*13-air*(jump?6+v*4:5-v*3)-cheer*3
   const hip=-31+bob,mid=-19+bob*.5+y*.53,reach=side*7+.5*x+air*(jump?13:3)+lift*7
   const limb=(col,w)=>arc(side*9,hip,reach,mid,x,y-11,col,w)
   limb(ink,16);limb(side<0?furShade:fur,11.3)
   if(side===1)line(x-3,y-18,x+3,y-18,shirt,2.5)
   shoe(x,y,lift*.49+air*(jump?-.2:.58)+side*.025)
  }
  function torso(){
   c.save();c.translate(rootX,bob);c.rotate(lean*.5)
   shape('M-18 -39 L18 -39 L23 -23 Q15 -19 5 -20 L1 -26 L-2 -20 Q-13 -18 -22 -22Z',shorts,ink,2.8)
   shape('M-16 -32 L-12 -32 L-13 -21 L-18 -22Z',light)
   shape('M14 -32 L17 -32 L20 -24 L17 -23Z',light)
   line(-10,-22,-5,-22,paper,1.3)
   c.restore()
   c.save();c.translate(chestX-lean*44,bob);c.rotate(lean)
   shape('M-13 -65 Q1 -71 14 -64 Q23 -58 19 -44 L22 -32 Q2 -28 -20 -32 Q-20 -39 -19 -49 Q-23 -61 -13 -65Z',gradient(6,-57,3,-30,shirt,shade),ink,2.7)
   shape('M-18 -50 Q-17 -35 -18 -33 L-13 -33 L-9 -53Z',light)
   shape('M-17 -34 Q2 -31 20 -35',null,paper,2.2)
   shape('M-2 -60 L6 -51 L13 -61',null,paper,2.7)
   shape('M1 -53 L-7 -42 L-2 -43 L-5 -36 L6 -46 L1 -45 L5 -53Z',trim)
   shape('M-15 -57 Q-8 -52 -8 -48 L-9 -55Z',paper)
   c.restore()
  }
  function cheek(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   oval(0,0,7.1,4.4,mirrored?'#fa7565a8':'#ff9d91b0')
   for(let a of [-3,0,3])line(a-1,1.1,a+.6,-1.5,mirrored?'#dd6047':'#ed7777',1.1)
   c.restore()
  }
  function face(){
   const hX=chestX+2+forward*3,hY=-88+bob*.92+breathe*.55
   const tilt=.07*forward+.14*swing+v*.08*air+(sad?.24:happy?-.13-.045*cheer:-.017)
   c.save();c.translate(hX,hY);c.rotate(tilt)
   c.scale(1+.018*effort-.01*breathe,1-.025*effort+.008*breathe)
   // Sweatband ties on the back of the head, flowing opposite the player's stride.
   c.save();c.translate(-30,-11);c.rotate(-.14+.13*sin(tm*7)+.32*run+.25*air-.35*(sad?1:0))
   shape('M3 -2 Q-15 -2 -31 -9 L-27 -1 L-32 3 Q-16 7 -2 3 L-11 18 L-19 16 Q-12 2 1 -3Z',shirt,ink,2.2)
   shape('M-23 -3 L-6 1',null,light,2.3)
   c.restore()
   // Back ear and forward ear use slightly different perspective and spring.
   for(let side of [-1,1]){
    c.save();c.translate(side===1?23:-24,-16);c.scale(side*(side===1?.82:1),1)
    c.rotate((sad?.65:0)+.04*sin(tm*6+side)+.06*run*sin(step*2))
    shape('M-14 -1 Q-3 -15 10 -23 Q15 -25 15 -18 Q17 -7 13 11Z',fur,ink,2.7)
    shape('M-5 -3 Q1 -11 10 -16 Q13 -8 10 2Z',ear)
    shape('M0 -5 L5 -9 L6 -5 L11 -8 L10 1Z',mirrored?'#ffc286':'#ffcac1')
    c.restore()
   }
   // Wide cheek contour, warm rim light and chin shadow.
   shape('M-34 -8 C-32 -22 -13 -28 4 -27 C22 -27 35 -20 36 -6 Q36 0 39 5 Q37 6 36 6 Q38 22 17 28 Q7 31 -9 29 Q-30 27 -36 14 L-40 11 L-36 8 Q-40 2 -34 -8Z',gradient(-9,-20,8,22,furLight,fur),ink,2.85)
   shape('M-35 -3 Q-30 20 -5 24 Q13 28 27 21 Q13 32 -12 27 Q-29 24 -35 12 L-37 11 L-34 9 Q-38 1 -35 -3Z',furShade)
   if(mirrored){
    shape('M-28 16 Q-12 13 -3 9 Q7 6 10 9 Q24 4 35 13 Q31 24 15 27 Q-10 31 -28 16Z','#fff3d9')
    shape('M-34 -7 L-24 -2 L-35 -1 L-30 4 L-35 6Z','#ca5d28')
    shape('M-14 -22 L-10 -14 L-8 -24 L-4 -25 L1 -15 L4 -26Z','#d06927')
   }else{
    shape('M-34 -8 Q-33 -19 -14 -23 Q-26 -17 -25 -10Z','#d8e7ee')
   }
   shape('M-35 -18 Q-6 -12 35 -19 Q38 -15 36 -9 Q3 -2 -37 -7 Q-39 -12 -35 -18Z',gradient(-30,-15,27,-8,shade,shirt),ink,2.1)
   shape('M-35 -14 Q-5 -9 35 -15',null,light,2.7)
   shape('M-34 -11 Q-4 -7 35 -12',null,paper,1.6)
   oval(-27,-12,6.6,6.7,trim,ink,1.6);twinkle(-27,-12,5,shade)
   const blink=tm%3.74>3.62
   function eyeAt(x,y,size,side){
    c.save();c.translate(x,y);c.scale(size,1)
    const focus=swing>.29||run>.54
    if(happy||sad||blink){
     arc(-6.2,1,0,happy?-7:sad?6:2,6,1,eye,3.1)
     if(sad&&side<0)oval(-5,7,2.3,3.8,'#5bcded',ink,1)
    }else{
     oval(0,0,6.9,8.65,paper,eye,1.7)
     oval(1.15,-.2,5.95,8.35,eye)
     oval(1.65,3.6,4.2,3.7,mirrored?'#dc8c2f':'#298bb1')
     oval(1.15,0,3.9,5.9,'#161e34')
     oval(-.65,-3.45,2.35,2.65,'#fff')
     oval(3.3,3.8,1,1.15,'#fff')
    }
    if(!blink&&!happy){
     const a=sad?-2.5:focus?2.15:.4
     line(-5,-9.2-a*(side<0?1:-1),5,-9.2+a*(side<0?1:-1),eye,focus?2.8:2.1)
    }
    c.restore()
   }
   cheek(-20,11,1);cheek(30,10,.71)
   eyeAt(-7,3.6,1,-1);eyeAt(22,2.45,.82,1)
   c.save();c.translate(9,11)
   if(happy||swing>.61){
    shape('M-6 3 Q1 1 6 3 Q5 11 0 11 Q-5 11 -6 3Z','#712e42',eye,1.7)
    oval(0,8,3.3,1.75,'#ff9c8b')
   }
   shape('M-3 -2 Q0 -3.4 3 -2 Q2 1 0 1 Q-2 1 -3 -2Z',eye)
   if(sad)arc(-4,6,0,2,4,6,eye,2)
   else shape('M-6 2 Q-4 6 0 2 Q3 5 6 1',null,eye,1.85)
   c.restore()
   for(const ds of [-1,1]){
    const x=ds<0?-28:33
    line(x,8,x+ds*12,6,ink,1.6);line(x,13,x+ds*10,15,ink,1.6)
   }
   if(happy){twinkle(-50,-18+cheer*5,7,trim);twinkle(44,-6-cheer*6,5,paper)}
   if(sad){
    c.save();c.translate(-39,-13+4*sin(tm*4));c.rotate(.35)
    shape('M0 -8 Q-10 6 0 6 Q9 6 0 -8Z','#79dcf3',ink,1.6);oval(-1,2,1.3,1.8,paper);c.restore()
   }
   c.restore()
  }
  function arm(mx,my,x,y,fx,fy,showPaw){
   arc(mx,my,x,y,fx,fy,ink,14)
   arc(mx,my,x,y,fx,fy,fur,9.4)
   const a=Math.atan2(fy-y,fx-x)
   c.save();c.translate(fx,fy);c.rotate(a)
   line(-8,-4.5,-8,4.5,shirt,4);line(-7,-4.4,-7,4.4,light,1)
   c.restore()
   c.save();c.translate(mx,my)
   c.rotate(Math.atan2((y-my)*.15+(fy-my)*.85,(x-mx)*.15+(fx-mx)*.85))
   shape('M-7 -2 Q-6 -10 2 -10 L10 -9 L11 8 L6 9 Q-7 9 -7 -2Z',shirt,ink,2)
   shape('M6 -8 L7 8 L4 8 L3 -8Z',paper)
   shape('M-5 -2 Q-4 -8 3 -8 L3 -5 Q0 -6 -5 -2Z',light)
   c.restore()
   if(showPaw)oval(fx,fy,7.4,7.1,paw,ink,2.4)
  }
  function racket(x,y,a,dist){
   // The shaft, frame and strings are drawn from the physical impact point.
   c.save();c.translate(x,y);c.rotate(a)
   line(-dist-10,0,-20,0,ink,5.6);line(-dist-8,-.5,-20,-.5,'#accbe0',2)
   line(-dist-9,0,-dist+6,0,ink,8);line(-dist-8,0,-dist+4,0,shade,5)
   line(-dist+5,-2.8,-dist+5,2.8,trim,2.7)
   oval(0,0,22,16.5,'#042c434d',ink,6.4)
   for(let i=-4;i<=4;i++){
    const y=i*4.4,h=16.5*Math.sqrt(1-y*y/484)
    line(y,-h,y,h,'#fffbea',1)
   }
   for(let i=-3;i<=3;i++){
    const y=i*4,h=22*Math.sqrt(1-y*y/(16.5*16.5))
    line(-h,y,h,y,'#fffbea',1)
   }
   oval(0,0,22,16.5,null,mirrored?'#ff8052':'#8de4ff',3.15)
   arc(9,-14,20,-10,21,-2,paper,1.7)
   line(-22,-2,-22,2,trim,2.5)
   if(smash&&swing>.6)twinkle(14,-13,5+3*swing,trim)
   c.restore()
  }
  c.save();c.translate(p.x,p.y);c.scale(d,1);c.lineCap='round';c.lineJoin='round'
  tail();leg(-1);leg(1)
  const resting=-.625+breathe*.047+(sad?.84:happy?-.16-.36*cheer:0)
  const fallbackEnd=p.shot==='drop'?.08:p.shot==='serve'?.53:.75
  const defaultAngle=k<0?resting:resting+effort*(p.shot==='serve'?cos(k*pi):fallbackEnd-1.62*cos(k*pi))
  const defaultReach=66+12*swing
  const sx=chestX+15,sy=-49+bob
  const bx=Number.isFinite(p.batX)?(p.batX-p.x)*d:sx+defaultReach*cos(defaultAngle)
  const by=Number.isFinite(p.batY)?p.batY-p.y:sy+defaultReach*sin(defaultAngle)
  let len=Math.hypot(bx-sx,by-sy),angle=Math.atan2(by-sy,bx-sx)
  const grip=clamp(len-28,40,65),tilt=clamp((85-len)*.009,.02,.32)
  angle-=tilt
  const gx=bx-grip*cos(angle),gy=by-grip*sin(angle)
  const backX=chestX-14,backY=sy-4
  arm(backX,backY,backX-17,backY+9,backX-12-forward*18-13*swing-22*cheer,backY+14-10*sin(step)*run-9*swing-37*cheer,true)
  torso()
  arm(sx,sy,(sx+gx)/2-3,(sy+gy)/2+10,gx,gy,false)
  racket(bx,by,angle,grip)
  oval(gx,gy,7.3,7,paw,ink,2.3)
  arc(gx-5,gy-2,gx-2,gy-6,gx+2,gy-4,'#fff',1.8)
  face()
  c.restore()
 }
}

globalThis.Arcade.smash=api=>{
 const $=id=>document.getElementById(id),name=['小橘','阿栗','虎斑'][api.stage];
 const text=(id,s)=>{const n=$(id);if(n.textContent!==String(s))n.textContent=s};
 text('rival',name);
 const game=new Rally(api.seed,api.stage,onEvent),sparks=[],trail=[];
 const PI=Math.PI,tau=2*PI,keys={a:'left',d:'right',w:'jump',arrowleft:'left',arrowright:'right',arrowup:'jump',j:'swing',' ':'swing',enter:'swing',k:'drop',arrowdown:'drop'};
 let shake=0,freeze=0,accum=0,msg='',messageEnd=0,netFault=false;
 function onEvent(type,d){
  if(type==='win'){
   const [me,them]=game.score,won=me>them;
   api.sound(won?'win':'end');
   const score=me*80+(won?120:0)+Math.min(game.best-1,11)*10;
   api.finish({title:me+' 比 '+them+(won?' · 拿下！':' · 惜败'),score,won,
    detail:'最长 '+game.best+' 拍 · 扣杀 '+game.smashes+' 次。每分 80，获胜加 120，最长回合从第二拍起每拍加 10，最多加 110。'});
   return
  }
  if(type==='point'){
   netFault=d.net;trail.length=0;
   api.sound(d.i?'miss':'go');api.buzz(d.i?12:22);return
  }
  if(type==='jump'){if(!d.i)api.sound('tick');return}
  if(type==='miss'){msg='挥早了，再来一拍';messageEnd=game.time+.46;return}
  const slam=d.shot==='smash';
  trail.length=0;api.sound(slam?'smash':d.i?'tick':'pop');
  if(!d.i)api.buzz(slam?28:11);
  if(slam){freeze=.042;shake=.125}
  if(type==='hit'){
   msg=(d.i?name:'你')+(slam?'跳杀！':d.shot==='drop'?'放短球':'打高远球');
   messageEnd=game.time+.4;
  }
  for(let j=0;j<(slam?15:8);j++){
   const k=j*2.4,v=120+j*14;
   sparks.push({x:d.x,y:d.y,vx:Math.cos(k)*v,vy:Math.sin(k)*v,t:0,c:j%2?'#fffefa':'#ffcc37'})
  }
 }
 function control(a,on){if(on)api.start();game.input(0,a,on)}
 function step(dt){
  if(freeze>0){freeze-=dt;return}
  shake=Math.max(0,shake-dt);
  game.step(dt);
  for(let j=sparks.length-1;j>=0;j--){
   const s=sparks[j];s.t+=dt;if(s.t>.27){sparks.splice(j,1);continue}
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=530*dt
  }
  if(game.phase==='play'&&(accum+=dt)>.014){
   trail.unshift({x:game.ball.x,y:game.ball.y});trail.length=Math.min(trail.length,10);accum=0
  }
 }
 function draw(c){
  const g=game,b=g.ball,t=g.time,phase=g.phase,pre=phase==='ready'||phase==='serve';
  const can=g.reachable(0),attack=can&&g.players[0].air&&b.y<287;
  const smash=phase==='play'&&g.players[g.last].shot==='smash';
  const label=phase==='point'||phase==='done'?(netFault?'触网 · ':'')+(g.server===0?'你得分！':name+'得分')+'　'+g.count+' 拍':
   pre?g.server===0?'点「发球」开打':name+'准备发球':can?attack?'扣杀！':'现在挥拍！':t<messageEnd?msg:
   g.last===1?'跟着落点跑，球拍亮起就打':'来回 '+g.count+' 拍';
  text('leftPt',g.score[0]);text('rightPt',g.score[1]);text('prompt',label);
  text('action',pre&&!g.server?'发球':attack?'扣杀':'挥拍');$('pad').classList.toggle('hot',can);
  const ellipse=(x,y,w,h,col,stroke,lw=2)=>{
   c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
   if(col){c.fillStyle=col;c.fill()}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
  };
  function line(x1,y1,x2,y2,w,col){
   c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()
  }
  c.save();c.lineCap='round';c.lineJoin='round';
  c.drawImage(api.art.bay,0,-26,1000,444);
  if(shake>0)c.translate(0,Math.sin(t*165)*shake*25);
  // Warm opaque tape and a translucent net in profile.
  c.fillStyle='#39a698';c.fillRect(0,414,1000,112);
  c.fillStyle='#66c8b0';c.fillRect(0,420,1000,63);
  for(const a of [423,481])line(0,a,1000,a,4,'#fff8d9');
  for(const x of [61,327,500,673,939])line(x,423,500+(x-500)*1.08,482,4,'#fff8d9');
  for(let x=0;x<1100;x+=52)line(x,487,x-26,520,2,'#24897d70');
  ellipse(503,457,23,6,'#13576655');
  c.fillStyle='#1b486957';c.fillRect(485,319,30,132);
  for(let y=324;y<455;y+=10)line(485,y,515,y,1.5,'#f9fbebc2');
  for(let x=485;x<=515;x+=10)line(x,318,x,451,1.5,'#fffceccc');
  line(500,314,500,455,9,'#254b5d');line(498,316,498,450,3,'#9bc8bb');
  line(483,318,517,318,10,'#275171');line(483,316,517,316,7,'#fff8cf');
  line(489,454,511,454,7,'#254b5d');
  if(phase==='play'){
   const x=b.targetX,r=24+Math.sin(t*14)*3;
   ellipse(x,458,r,7,'#fff7c060',g.last?'#fffde1':'#ffdf8a',4);
   ellipse(x,458,7,3,'#ff8842');
   if(g.last){
    const y=490+Math.sin(10*t)*3;
    c.beginPath();c.moveTo(x-12,y+11);c.lineTo(x,y);c.lineTo(x+12,y+11);c.lineWidth=6;c.strokeStyle='#fff9cb';c.stroke()
   }
   ellipse(b.x,451,10,3,'#0d635457')
  }
  for(const p of g.players){
   const s=.65+.35*p.y/454;
   ellipse(p.x,456,44*s,8*s,'#15595059');
   const k=p.swing;
   if(k>=.27&&k<.68&&p.shot!=='miss'){
    const a=(k-.27)/.41,d=p.dir;
    const dx=(p.contactX-p.x)*d-13,dy=p.contactY-p.y+55;
    const r=Math.min(96,Math.max(55,Math.hypot(dx,dy)))+5*Math.sin(a*PI);
    const angle=(1-a)*Math.atan2(dy,Math.max(10,dx))+a*.54;
    p.batX=p.x+d*(13+r*Math.cos(angle));p.batY=p.y-55+r*Math.sin(angle);
   }else{p.batX=undefined;p.batY=undefined}
   if(p.dir>0&&can){
    ellipse(p.x+67,p.y-88,40,40,'#fff992a0','#ffffeb',4);
   }
   p.club=api.stage;Kitten.draw(c,p,t)
  }
  const color=smash?'#ff912d':'#fffdf1';
  for(let i=trail.length-1;i>0;i--){
   const a=trail[i],z=trail[i-1];c.globalAlpha=(1-i/11)*.9;
   line(a.x,a.y,z.x,z.y,(11-i)*(smash?2.2:1.3),color)
  }
  c.globalAlpha=1;
  for(const s of sparks){
   c.globalAlpha=1-s.t/.27;
   line(s.x,s.y,s.x+s.vx*.047,s.y+s.vy*.047,5,s.c)
  }
  c.globalAlpha=1;
  if(!pre||g.server===0||phase==='serve'){
   c.save();c.translate(b.x,pre?b.y+Math.sin(t*5)*4:b.y);
   c.rotate(pre?-.75:Math.atan2(b.vy,b.vx));
   ellipse(0,0,20,20,smash?'#ffb62996':'#fffffd55');
   c.lineWidth=3;c.strokeStyle='#273449';c.fillStyle='#fffee7';
   c.beginPath();c.moveTo(-3,-7);c.lineTo(-24,-14);c.quadraticCurveTo(-33,0,-24,14);c.lineTo(-3,7);c.closePath();c.fill();c.stroke();
   for(const dy of [-5,5])line(-26,dy,-3,dy*.4,1.7,'#70706e');
   ellipse(1,0,10,10,'#ff6437','#272d45',3);ellipse(4,-3,3,3,'#ffef9c');c.restore()
  }
  c.restore()
 }
 return {draw,step,control,static(){return game.phase==="ready"},down(){if(game.phase==='ready'||game.phase==='serve')control('swing',true)},
  key(k,on){const a=keys[k.toLowerCase()];if(a)control(a,on)},
  pause(){game.players[0].keys={};game.players[0].queue=0},status(){return game.score.join(' 比 ')+'，'+$('prompt').textContent}}
}

})();