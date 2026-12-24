(() => {
'use strict';
const pi=Math.PI,tau=2*pi,sin=Math.sin,cos=Math.cos;
const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
const sea='#09395a',milk='#fff7d9';
const W=420,H=748,DURATION=48,bottom=643;
function fill(c,col){c.fillStyle=col;c.fill()}
function path(c,col,draw){
 c.beginPath();draw(c);fill(c,col)
}
function oval(c,x,y,w,h,col,r=0){
 path(c,col,c=>c.ellipse(x,y,w,h,r,0,tau))
}
function box(c,x,y,w,h,r,col){path(c,col,c=>c.roundRect(x,y,w,h,r))}
function line(c,col,w,draw){
 c.beginPath();draw(c);c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.stroke()
}
function label(c,t,x,y,size,col=sea,weight=800,max=385){
 c.font=weight+' '+size+'px system-ui,"Noto Sans CJK SC",sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,max)
}
function grad(c,y0,y1,...colors){
 const g=c.createLinearGradient(0,y0,0,y1);
 colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
function sparkle(c,x,y,r,col){
 path(c,col,c=>{c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r*.83,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r*.83,y);c.quadraticCurveTo(x,y,x,y-r)})
}
function crown(c,x,y,a=0){
 c.save();c.translate(x,y);c.rotate(a);
 path(c,'#ffe259',c=>{c.moveTo(-11,-11);c.lineTo(-4,-6);c.lineTo(0,-16);c.lineTo(4,-6);c.lineTo(11,-11);c.lineTo(9,0);c.lineTo(-9,0)});
 box(c,-9,-3,18,4,2,'#ff971d');oval(c,0,-5.5,2,2,'#fff7ca');c.restore()
}
function heart(c,x,y,active){
 c.save();c.translate(x,y);c.scale(.84,.84);
 path(c,active?'#e94258':'#16557545',c=>{c.moveTo(0,11);c.bezierCurveTo(-4,8,-17,-1,-9,-9);c.quadraticCurveTo(-4,-13,0,-7);c.quadraticCurveTo(4,-13,9,-9);c.bezierCurveTo(17,-1,4,8,0,11)});
 if(active)oval(c,-5,-6,2.7,1.5,'#ffcdc1',-.54);
 c.restore()
}
// Static layers are independent of gameplay randomness.
function scenery(c){
 c.fillStyle=grad(c,0,748,'#baf9e9','#43ced0','#159db9','#0b719c','#07547c');c.fillRect(0,0,W,H);
 let gl=c.createRadialGradient(123,40,5,123,40,392);gl.addColorStop(0,'#fffeca95');gl.addColorStop(1,'#dbffd400');c.fillStyle=gl;c.fillRect(0,0,W,H);
 const shaft=grad(c,0,552,'#fffbd755','#dcfff200');
 for(let [x,w] of [[42,11],[67,31],[132,4],[198,57],[260,15],[341,28],[408,11],[512,39]]){
  path(c,shaft,c=>{c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x-270+w*2,552);c.lineTo(x-270,552)})
 }
 for(let m=0;m<51;m++)oval(c,(m*37)%424,10+m*23%109,9+sin(m*3)*6,.75+Math.abs(sin(m*3)),'#ffffff26',-.04);
 // Faint schools live behind the interactive layer.
 for(let i=0;i<20;i++){
  const side=i<10?1:-1, x=side===1?11+i*9:409-(i-10)*8;
  const y=(side===1?220:450)+sin(i*4.73)*13+i%10*1.7;
  oval(c,x,y,6,2.3,'#01568026');
  path(c,'#01568026',c=>{c.moveTo(x-side*5,y);c.lineTo(x-side*10,y-3);c.lineTo(x-side*10,y+3)})
 }
 function plant(x,y,h,n,col,leaves=true){
  for(let i=-n;i<=n;i++){
   let wx=x+i*h*.17,wy=y-h*(.65+.35*cos(i*4.2+x)),r=h*.055;
   let mid=(x+wx)/2+sin(x+i)*15;
   path(c,col,c=>{c.moveTo(x-3,y);c.bezierCurveTo(mid-r*2,y-h*.47,wx-r*1.6,wy,wx,wy);c.bezierCurveTo(wx+r,wy,mid+r*2,y-h*.32,x+5,y)});
   if(leaves)for(let k=1;k<4;k++){let p=k/4;let xx=(1-p)**2*x+2*p*(1-p)*mid+p*p*wx;oval(c,xx+(k%2?1:-1)*r*1.2,y-(y-wy)*p,r*2.1,r*.85,col,k%2?-.7:.7)}
  }
 }
 for(let i=0;i<14;i++)plant((i*67)%440,752,80+sin(i*8)*64,3,'#09548045',false);
 for(let i=0;i<16;i++)oval(c,i*30,720+28*sin(i*3.9),61,52,'#095278');
 plant(420,683,131,2,'#056d80');plant(409,695,113,1,'#05968f');
 plant(8,683,99,2,'#047681');plant(21,713,101,2,'#12ad9c');
 plant(361,746,88,2,'#0ea19c');
 function coral(x,y,scale,col){
   c.save();c.translate(x,y);c.scale(scale,scale);
   for(let i=-2;i<=2;i++){
    const dx=17*i,dy=-54+8*sin(i*5)+Math.abs(i)*6;
    line(c,col,8,c=>{c.moveTo(0,0);c.bezierCurveTo(-1,-19,dx,-16,dx,dy)});
    line(c,col,5,c=>{c.moveTo(dx*.94,dy+12);c.lineTo(dx+9,dy+5);c.lineTo(dx+9,dy-2)})
   }c.restore()
 }
 coral(49,726,1.19,'#e66365');coral(419,714,.88,'#ff9472');coral(312,751,.83,'#267e92');
 for(let i=0;i<12;i++)oval(c,i*39,735+18*sin(i*3.9),46,34,'#084068');
 for(let i=0;i<28;i++)oval(c,(i*37)%420,717+28*sin(i*4.3),3+i%9,2+i%4,'#4dadb43d',sin(i)*.44);
 c.save();c.translate(96,720);c.rotate(.32);
 path(c,'#ffba6d',c=>{for(let j=0;j<10;j++){let a=j*pi/5,r=j%2?7:15;c.lineTo(cos(a)*r,sin(a)*r)}});c.restore();
}
function fish(c,kind,x,y,r,dir,t,hostile,tilt=0,snap=0,shield=0,champion=false){
 c.save();c.translate(x,y);c.scale(dir*r/30,r/30);c.rotate(tilt*dir);
 let wave=sin(t*9),nose=kind===0,hero=kind===1,king=kind===3,big=kind>=2;
 let main=hero?'#ff912e':nose?'#74ffc9':hostile?king?'#ff484b':'#ff6268':king?'#63e3df':'#3debbf';
 let dark=hero?'#e85527':nose?'#098994':hostile?'#b82857':'#037a93';
 let belly=hero?'#fff3bd':hostile?'#ffd7bd':'#e9ffe3';
 if(shield>0){oval(c,0,0,38,36,'#cffdfa2e');line(c,'#e2fff6ce',1.6,c=>c.ellipse(0,0,38,36,0,0,tau))}
 // Swept forked fins and flexible tail.
 c.save();c.translate(-18,wave*2);c.scale(.88+.13*cos(t*9),1);c.rotate(wave*.16);
 path(c,dark,c=>{c.moveTo(7,0);c.quadraticCurveTo(-34,-34,-24,-6);c.quadraticCurveTo(-22,0,-24,6);c.quadraticCurveTo(-34,32,7,0)});
 path(c,main,c=>{c.moveTo(4,0);c.quadraticCurveTo(-29,-25,-19,-4);c.lineTo(-19,4);c.quadraticCurveTo(-29,25,4,0)});c.restore();
 if(big){
   path(c,dark,c=>{c.moveTo(-20,-8);c.lineTo(-17,-32);c.quadraticCurveTo(-5,-32,6,-13)});
   path(c,dark,c=>{c.moveTo(-21,10);c.lineTo(-13,24);c.lineTo(1,13)})
 }else{
   oval(c,-5,-15,15,10,dark,.2);oval(c,-7,16,9,7,dark,-.3)
 }
 c.save();
 let v=hero?24:nose?19:18;let shape=()=>{c.moveTo(-26,0);c.bezierCurveTo(-14,-v*1.32,21,-v*1.48,30,-3);c.quadraticCurveTo(34,v*.82,7,v);c.quadraticCurveTo(-13,v*1.13,-26,0)};
 path(c,main,shape);c.clip();
 path(c,belly,c=>{c.moveTo(-28,6);c.quadraticCurveTo(9,16,32,2);c.lineTo(30,30);c.lineTo(-28,30)});
 if(hero){
   for(let i=-1;i<=0;i++)line(c,'#fff4d9',6,c=>{c.moveTo(i*15+6,-28);c.quadraticCurveTo(i*15-9,0,i*15+7,27)});
 }else if(big){
   for(let j=0;j<2;j++)line(c,dark,2,c=>{c.moveTo(-5-j*4,-4);c.lineTo(-2-j*4,3)});
 }else{
   line(c,'#deffb3',5,c=>{c.moveTo(-26,0);c.lineTo(2,0)})
 }
 oval(c,-3,-v*.67,9,2.3,'#fff8d66e',-.28);
 c.restore();
 oval(c,-8,8,10,5,dark,-.4+.22*wave);
 if(hero)oval(c,-8,6,8,3.5,'#ffca4f',-.4+.22*wave);
 const eyeY=hero?-6:-5,eyeR=hero?9.2:nose?8:6;
 if((t+1)%5.2<.095&&!hostile){
   line(c,sea,2.4,c=>{c.moveTo(9,eyeY);c.quadraticCurveTo(14,eyeY+5,20,eyeY)})
 }else{
   oval(c,14,eyeY,eyeR,eyeR*1.08,'#fff');
   oval(c,15.8,eyeY+.25,eyeR*.71,eyeR*.84,'#142749');
   oval(c,17.4,eyeY-2,eyeR*.25,eyeR*.25,'#fff')
 }
 if(hero){
  oval(c,9,5,4.2,2.4,'#fb7748');
  if(snap>0)oval(c,27,5,4.3,3.2+snap*4,'#793457');
  else line(c,sea,1.9,c=>{c.moveTo(20,4);c.quadraticCurveTo(23,10,29,4)});
  if(champion)crown(c,2,-22,-.12)
 }else if(big){
   line(c,sea,2.5,c=>{c.moveTo(7,-12);c.lineTo(18,hostile?-8:-16)});
   path(c,'#352249',c=>{c.moveTo(13,4);c.lineTo(31,1);c.quadraticCurveTo(24,16,13,4)});
   for(let i=0;i<3;i++)path(c,'white',c=>{c.moveTo(15+i*5,4-i);c.lineTo(20+i*5,3-i);c.lineTo(18+i*5,7-i)});
   if(king)crown(c,-2,-19,.08)
 }
 c.restore()
}
globalThis.Arcade.gulp=function(api){
 const rnd=api.rng,stage=clamp(api.stage|0,0,2);
 const A=7+stage,B=35+stage*7;
 const rushFor=[.42,.46,.48][stage],dash=[348,388,422][stage];
 // Positive velocities go right. The flow eases through zero before reversing.
 const tide=()=>stage?Math.sin(time*Math.PI/(stage===1?5.3:4.3))*(stage===1?43:56):0;
 let school=null,schoolCount=0,nextSchool=4.5;
 let clock=0,time=0,phase=0,endDelay=0,result,bg;
 let hp=3,count=0,streak=0,record=0,chain=0,score=0,size=1;
 let banner='',notice=0,flash=0,shine=0;
 const player={x:180,y:413,tx:180,ty:413,r:23,dir:1,shield:0,bite:0,tilt:0};
 const p=player;
 let drag=null,fx=[],keys=new Set();
 const world=[];
 function spawn(kind,x,y,s){
  const dir=s??(rnd()<.5?1:-1),r=[13,23,27,40][kind];
  world.push({kind,r,x:x??(dir===1?-r-15:W+r+15),y:y??(155+rnd()*454),dir,tilt:0,seed:rnd()*tau,speed:kind===0?31+37*rnd():49+26*rnd(),swim:0})
 }
 const spots=[[32,187,1],[137,177,1],[199,230,-1],[270,299,1],[388,337,-1],[255,392,-1],[311,426,-1],[56,458,1],[105,501,1],[184,573,1],[43,610,1],[343,620,-1],[262,545,-1]];
 for(const q of spots)spawn(0,...q);
 spawn(2,78,303,1);spawn(2,348,529,-1);spawn(3,330,194,-1);
 const shark=world.find(f=>f.kind===3);
 let rush=0,attack=[5.6,4.9,4.3][stage],dirX=0,dirY=0,evade=0;
 // After growth the crown shark alternates red counterattacks with golden
 // openings. The ring and HUD both use this timer, also in silent play.
 let chase=0;
 const redFor=stage===1?2.18:2.45,openFor=stage===1?1.85:1.26;
 const counter=()=>stage>0&&size===3&&chase%(redFor+openFor)<redFor;
 const threat=f=>f.kind>size||f===shark&&counter();
 const setNotice=(str,d=.95)=>{notice=d;banner=str};
 const setTarget=(x,y)=>{p.tx=clamp(x,18,W-18);p.ty=clamp(y,135,bottom)};
 function start(){
  if(phase===0){clock=0;phase=1;api.start();api.sound('press');p.shield=1.4}
 }
 function down(x,y){start();drag={x,y};setTarget(p.x,p.y)}
 function move(x,y){
  if(!drag||phase!==1)return;
  setTarget(p.tx+(x-drag.x)*1.45,p.ty+(y-drag.y)*1.45);drag={x,y}
 }
 function up(x,y,cancel){if(!cancel&&Number.isFinite(x)&&Number.isFinite(y))move(x,y);drag=null;if(cancel)setTarget(p.x,p.y)}
 function pause(){drag=null;keys.clear();setTarget(p.x,p.y)}
 function key(k,pressed){
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k))return;
  if(pressed){keys.add(k);start()}else keys.delete(k)
 }
 function spray(x,y,col,n,s){
  for(let i=0;i<n;i++){
   let a=tau*i/n,v=s*(.68+.31*cos(i*57));
   fx.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life:.59,age:0,col,rad:2.1+i%5})
  }
 }
 function popup(x,y,t,col){
   fx=fx.filter(q=>!q.t || Math.abs(q.x-x)>45 || Math.abs(q.y-y)>22);
   fx.push({x:clamp(x,28,392),y:Math.max(y,143),vx:0,vy:-56,life:.5,age:0,col,t})
 }
 function end(won){
  phase=2;endDelay=won?1.04:.82;
  if(won)score+=150+9*Math.ceil(DURATION-time);
  api.sound(won?'win':'end');api.buzz(won?45:25);
  let detail=won?'吞鲨成功 · 剩 '+Math.ceil(DURATION-time)+' 秒 · 最高 '+record+' 连吃':hp===0?'避开红鱼，长大后再追它':'先吃成群的小鱼，连吃能多拿分';
  if(size===3&&!won)detail=stage?'红环躲开，变成金环时再靠近':'最后差一口！追上戴皇冠的鲨鱼';
  result={score,won,title:won?'加冕海底之王':hp===0?'被红鱼咬到了':'时间到了',detail};
  setNotice(won?'翻身了！+'+(150+9*Math.ceil(DURATION-time))+' 分':result.title,3)
 }
 function eat(f){
   world.splice(world.indexOf(f),1);p.bite=.22;
   if(f.kind===3){
    spray(f.x,f.y,'#fff593',34,265);spray(p.x,p.y,'#fd9840',17,200);end(true);return
   }
   if(size===3){
    // The finale rewards the shark catch, not farming leftover minnows.
    spray(f.x,f.y,'#bafad0',8,90);api.sound('pop');return
   }
   streak=chain>0?streak+1:1;chain=1.75;record=Math.max(record,streak);
   // Normalize the longer courses to the same score scale as the beginner sea.
   const add=Math.round(((f.kind===0?10:30)+5*Math.min(4,streak-1))*35/B);
   score+=add;count+=f.kind===0?1:3;
   spray(f.x,f.y,'#c3ffda',9,100);popup(f.x,f.y-33,'+'+add,'#fff796');
   api.tone(375*2**(Math.min(streak,12)/12),.12,'sine',.105,660+streak*35);
   if(f.kind===2)api.buzz(12);
   let s=count>=B?3:count>=A?2:1;
   if(s>size){
    size=s;shine=.62;p.shield=1.8;
    if(s===2){const restore=hp<3;if(restore)hp++;setNotice(restore?'长大了！补回一颗心':'长大了！吃掉绿色中鱼',1.5)}
    else{
     // A legible last reversal, even if the pursuer was touching us.
     rush=0;evade=.72;
     let dx=shark.x-p.x,dy=shark.y-p.y;
     if(shark.x<110||shark.x>310)dx=210-shark.x;
     if(shark.y<232||shark.y>565)dy=398-shark.y;
     const norm=Math.hypot(dx,dy)||1;dirX=dx/norm;dirY=dy/norm;
     if(stage)p.shield=.91;
     setNotice(stage?'先躲红环，金环再追！':'轮到你追了！',1.2)
    }
    api.sound('perfect');api.buzz(26);spray(p.x,p.y,'#ffdf4b',23,175)
   }
   if(size<3)spawn(f.kind)
 }
 function bite(f,spines=false){
  hp--;p.shield=[2.5,1.85,1.45][stage];streak=0;chain=0;flash=.35;
  let dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1;
  setTarget(p.x+86*dx/d,p.y+86*dy/d);
  api.sound('miss');api.buzz(34);
  spray(p.x,p.y,'#ff816a',11,110);setNotice(spines?'躲开刺球，护盾保护中':'躲开红鱼，护盾保护中');
  if(size===3&&stage&&f===shark){
    // Drive the shark clear after a collision; it cannot camp on the player.
    dirX=-dx/d;dirY=-dy/d;evade=.59;
    setNotice('红环不能碰，等它变金色')
  }
  if(hp===0){
    end(false);
    if(spines){result.title='撞到刺球了';result.detail='看到红色航道，往上或往下躲';setNotice(result.title,3)}
  }
 }
 function hunt(dt){
  const f=shark;
  let dx=p.x-f.x,dy=p.y-f.y,d=Math.hypot(dx,dy)||1;
  let vx=0,vy=0;
  rush-=dt;attack-=dt;
  if(size===3){
   // Flee in an arc; turn away from the wall instead of hiding offscreen.
   let slide=sin(time*2.7);
   const flee=142+stage*21;
   vx=-flee*dx/d+(79+stage*12)*dy/d*slide;vy=-flee*dy/d-(79+stage*12)*dx/d*slide;
   vx+=(210-f.x)*.32;vy+=(398-f.y)*.24;
   if(counter()){vx=dx/d*(127+stage*23);vy=dy/d*(127+stage*23)}
   if(evade>0){
    evade-=dt;vx=dirX*348;vy=dirY*348;
    if((f.x<=36&&dirX<0)||(f.x>=384&&dirX>0))dirX*=-1;
    if((f.y<=156&&dirY<0)||(f.y>=637&&dirY>0))dirY*=-1
   }
  }else if(time<2.35){vx=-27;vy=9*sin(3*time)}
  else if(rush>0){
   if(rush<rushFor){vx=dirX*dash;vy=dirY*dash}
  }else if(attack<0&&d>130){
   dirX=dx/d;dirY=dy/d;rush=[1.14,1.14,1.11][stage];attack=[4.35,3.85,3.4][stage];api.sound('warn')
  }else{
   let v=45+stage*8+Math.min(58,time*1.25);
   vx=v*dx/d+10*sin(time*2.4);vy=v*dy/d+17*sin(time*1.5)
  }
  if(Math.abs(vx)>4)f.dir=vx>0?1:-1;
  f.tilt+=(clamp(vy*.006,-.56,.56)-f.tilt)*dt*8;
  f.x=clamp(f.x+vx*dt,34,386);f.y=clamp(f.y+vy*dt,155,639)
 }
 // A convoy of two red spiny pufferfish. Its path is fixed when the warning
 // appears, and cannot follow the player after that. Leave a clear retreat.
 function spines(){
   if(!school)return [];
   const {sign,y,since}=school;
   return [0,1].map(j=>({x:(sign>0?-28:448)+sign*(since*214-j*86),y}))
 }
 function advanceConvoy(){
   if(stage!==2)return;
   if(!school&&time>=nextSchool&&size<3){
     const sign=schoolCount++%2?1:-1;
     school={sign,y:clamp(p.y,201,572),starts:time+1.15,since:-1.15};
     nextSchool=time+4.8
   }
   if(!school)return;
   school.since=time-school.starts;
   if(school.since>2.75){school=null;return}
   if(school.since<0||p.shield>0)return;
   for(const f of spines()){
     if(Math.hypot(f.x-p.x,f.y-p.y)<p.r*.75+15){bite(f,true);break}
   }
 }
 function drawConvoy(c){
   if(!school||phase!==1)return;
   const {sign,y,since}=school;
   if(since<0){
     c.save();c.globalAlpha=.77+.15*sin(time*12);
     box(c,0,y-27,420,54,0,'#f6184530');
     c.setLineDash([8,7]);
     for(const dy of [-27,27])line(c,'#ffe1d2',2,c=>{c.moveTo(0,y+dy);c.lineTo(W,y+dy)});
     c.setLineDash([]);
     const tx=sign===1?62:358;
     box(c,tx-48,y-18,96,36,18,'#be2746');
     label(c,'刺球来了',tx,y,17,'#fffbee');
     for(let i=0;i<6;i++){
       const x=tx+sign*(70+i*50+(time*32)%24);
       line(c,'#fff4cf',3,c=>{c.moveTo(x,y-9);c.lineTo(x+sign*9,y);c.lineTo(x,y+9)})
     }
     c.restore();return
   }
   for(const {x,y} of spines()){
     c.save();c.translate(x,y);
     for(let i=0;i<10;i++){c.rotate(tau/10);path(c,'#ffe2bf',c=>{c.moveTo(-5,-14);c.lineTo(0,-24);c.lineTo(5,-14)})}
     oval(c,0,0,18,18,'#d51f45');oval(c,0,-2,16,14,'#ff4f4c');
     for(const k of [-1,1]){
       oval(c,k*7,-3,5,5,'#ffebce');oval(c,k*7+sign,-3,2.7,3.2,'#251d42');
       line(c,'#48193c',2.5,c=>{c.moveTo(k*11,-11);c.lineTo(k*2,-7)})
     }
     oval(c,0,7,3,2.5,'#431e34');c.restore()
   }
 }
 function drawFlow(c){
   if(!stage||phase!==1)return;
   const drift=tide(),dir=Math.sign(drift);
   c.save();c.globalAlpha=.18+.42*Math.abs(drift)/56;
   for(let j=0;j<9;j++){
    const x=dir>0?((j*191+time*109)%522)-51:471-((j*191+time*109)%522),y=144+56*j+sin(time*2+j)*4;
    line(c,'#d2ffff',2,c=>{
      c.moveTo(x-dir*46,y);c.lineTo(x,y);c.moveTo(x-dir*8,y-5);c.lineTo(x,y);c.lineTo(x-dir*8,y+5)
    })
   }
   c.restore()
 }
 function step(dt){
  if(phase===3)return;
  clock+=dt;
  if(!phase)return;
  for(let q of fx){q.age+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;if(!q.t){q.vy-=dt*70;q.vx*=.98}}
  fx=fx.filter(q=>q.age<q.life);
  notice-=dt;flash-=dt;shine-=dt;p.bite-=dt;
  if(phase===2){endDelay-=dt;if(endDelay<=0){phase=3;api.finish(result)}return}
  time=Math.min(DURATION,time+dt);p.shield-=dt;chain-=dt;
  if(stage&&size===3)chase+=dt;
  if(stage)setTarget(p.tx+tide()*dt,p.ty);
  if(keys.size){
   const key=a=>Number(keys.has('Arrow'+a));
   setTarget(p.tx+dt*292*(key('Right')-key('Left')),p.ty+dt*292*(key('Down')-key('Up')))
  }
  let dx=p.tx-p.x,dy=p.ty-p.y,v=Math.min(1-Math.exp(-dt*18),dt*425/(Math.hypot(dx,dy)||1));
  if(Math.abs(dx)>2)p.dir=dx>0?1:-1;
  p.tilt+=(clamp(dy*.014,-.52,.52)-p.tilt)*dt*10;
  p.x+=dx*v;p.y+=dy*v;
  p.r+=([0,23,33,47][size]-p.r)*Math.min(dt*12,1);
  for(let f of world){
   if(f===shark)continue;
   // Swimmers travel in surges with the current, leaving short catch windows.
   const boost=stage?(1+.12*stage+.19*sin(time*2+f.seed)):1;
   f.x+=(f.dir*f.speed*boost+tide()*.38)*dt;
   f.y=clamp(f.y+sin(time*2+f.seed)*dt*(23+stage*12),145,642);
   if(f.x>W+f.r+23||f.x<-(f.r+23)){
    f.x=f.dir>0?-f.r-13:W+f.r+13;f.y=150+rnd()*477;
   }
  }
  hunt(dt);
  if(time>6&&size<3&&world.filter(f=>f.kind===2).length<(time>15?4:3))spawn(2);
  // Consume before damage. A last-moment growth always saves the player.
  for(let i=world.length-1;i>=0;i--){
    const f=world[i];if(threat(f)||f.x<1||f.x>419||(f===shark&&evade>0))continue;
    const reach=f.kind===3?.81:.96;
    if(Math.hypot(p.x+4*p.dir-f.x,(p.y-f.y)*1.12)<(p.r+f.r)*reach){eat(f);if(phase!==1)return}
  }
  for(let f of world){
    if(p.shield<=0&&threat(f)&&Math.hypot(p.x-f.x,(p.y-f.y)*1.15)<(p.r+f.r)*.72){bite(f);break}
  }
  if(phase===1)advanceConvoy();
  if(time>=DURATION&&phase===1)end(false)
 }
 function hud(c){
  box(c,16,14,388,82,22,'#062b5933');
  box(c,16,11,388,82,22,'#fffdebea');
  label(c,score+' 分',79,34,23,sea,900,102);
  for(let i=0;i<3;i++)heart(c,185+i*25,34,hp>i);
  const t=Math.ceil(DURATION-time),tc=t<=9?'#d83546':sea;
  line(c,tc,2,c=>c.arc(317,34,9,0,tau));line(c,tc,2,c=>{c.moveTo(317,28);c.lineTo(317,34);c.lineTo(321,36)});
  label(c,t+' 秒',358,34,19,tc,800,57);
  if(size===3){
   const red=phase<2&&counter();
   const attackText=stage?(red?'红环反扑！拉开距离':'金环出现，快吃掉它！'):'吃掉戴皇冠的鲨鱼！';
   box(c,36,55,348,29,14,red?'#bc294c':'#ffdd71');label(c,phase<2?attackText:world.includes(shark)?'就差最后一口了！':'新任海底之王，登场！',210,69,17,red?milk:sea)
  }else{
   const goal=size===1?A:B-A,n=size===1?count:count-A;
   label(c,size===1?'小鱼':'大鱼',54,68,17,'#046578');
   let x=84,y=61,w=221;
   box(c,x,y,w,14,7,'#c0ded7');
   if(n)box(c,x,y,w*n/goal,14,7,'#f89c25');
   for(let i=1;i<7;i++){c.fillStyle='#fffeeecd';c.fillRect(x+i*w/7-1,y,2,14)}
   label(c,n+' / '+goal,347,68,18,sea)
  }
 }
 function draw(c){
  c.save();
  if(!bg){
   let b=typeof OffscreenCanvas==='function'?new OffscreenCanvas(840,1496):typeof document!=='undefined'?document.createElement('canvas'):null;
   if(b){b.width=840;b.height=1496;const bc=b.getContext('2d');if(bc){bc.scale(2,2);scenery(bc);bg=b}}
  }
  if(bg)c.drawImage(bg,0,0,W,H);else scenery(c);
  const t=clock;
  for(let i=0;i<38;i++){
   const x=7+(i*81)%404+sin(t*1.2+i)*6,y=750-((i*97+t*(16+i%9))%760),r=1.5+i%6;
   if(i%3===0){
    line(c,'#dcfffc5e',1.2,c=>c.arc(x,y,r,0,tau));oval(c,x-1.4,y-1,1.1,1.1,'#ffffffaa')
   }else oval(c,x,y,r*.39,r*.39,'#eaffff57')
  }
  drawFlow(c);
  if(rush>rushFor&&size<3&&phase===1){
   c.save();c.setLineDash([5,10]);
   line(c,'#ffe6dbdb',4,c=>{c.moveTo(shark.x,shark.y);c.lineTo(shark.x+dirX*(stage?dash*rushFor:145),shark.y+dirY*(stage?dash*rushFor:145))});
   c.restore()
  }
  for(let type of [0,2,3])for(let f of world){
   if(f.kind!==type)continue;
   let x=f.x+(phase?0:6*sin(t*1.4+f.seed)),y=f.y+(phase?0:3*sin(t*2.4+f.seed));
   if(f===shark&&size===3){
    const red=counter();
    oval(c,x,y,62+sin(t*7)*3,50,red?'#e524384f':'#fec85345');
    if(stage){
      const cycle=chase%(redFor+openFor);
      const fraction=red?cycle/redFor:(cycle-redFor)/openFor;
      line(c,'#10355b6b',7,c=>c.arc(x,y,53,0,tau));
      line(c,red?'#ff5c65':'#ffec63',7,c=>c.arc(x,y,53,-pi/2,tau*(1-fraction)-pi/2))
    }
    if(!red)for(let j=0;j<5;j++)sparkle(c,x+cos(t+j*tau/5)*57,y+sin(t+j*tau/5)*46,6,'#ffee7b')
   }
   const windup=f===shark&&phase===1&&size<3&&rush>rushFor;
   if(windup)x+=sin(t*53)*2;
   fish(c,f.kind,x,y,f.r,f.dir,t+f.seed,threat(f),f.tilt);
   if(windup){
    const tx=clamp(x+f.dir*35,22,398);
    oval(c,tx,y-40,12,12,'#fff7de');label(c,'!',tx,y-40,19,'#d22947')
   }
  }
  drawConvoy(c);
  const py=p.y+(phase?0:6*sin(t*2.8));
  if(shine>0){
   let k=1-shine/.62;
   line(c,'rgba(255,240,142,'+(1-k)+')',6,c=>c.arc(p.x,py,34+k*85,0,tau))
  }
  for(let i=0;i<6;i++){
   let u=((t*1.5+i/6)%1),d=(p.r*1.3+u*26)*-p.dir;
   oval(c,p.x+d,py+sin(t*7+i*4)*7,3*(1-u),3*(1-u),'#ffeb9277')
  }
  fish(c,1,p.x,py,p.r*(1+.16*Math.max(p.bite/.22,0)),p.dir,t,false,p.tilt,Math.max(0,p.bite/.22),p.shield,phase>=2&&hp>0&&!world.includes(shark));
  for(let q of fx){
   let k=q.age/q.life;
   c.globalAlpha=Math.min(1,3*(1-k));
   if(q.t){
    c.shadowColor='#00507f';c.shadowBlur=4;
    label(c,q.t,q.x,q.y,18+4*sin(k*pi),q.col,900);
    c.shadowBlur=0
   }else sparkle(c,q.x,q.y,q.rad*(1-k),q.col);
   c.globalAlpha=1
  }
  if(phase===0){
   box(c,p.x-23,py-67,46,32,16,milk);
   path(c,milk,c=>{c.moveTo(p.x-7,py-37);c.lineTo(p.x,py-29);c.lineTo(p.x+7,py-37)});
   label(c,'你',p.x,py-51,17);
   let h=cos(t*3)*17;
   box(c,41,566,338,126,32,'#09325459');box(c,41,562,338,126,32,'#fff9e6');
   label(c,['吃小鱼，躲红鱼','逆流追逐','深海突围'][stage],210,591,27,sea,900);
   label(c,['长大两次，就能反吃鲨鱼','水流会变向，逆流时多划一点','避开红色航道，刺球会横穿鱼群'][stage],210,623,17,'#285e70',600);
   box(c,99,642,222,54,27,'#d97513');box(c,99,638,222,53,26,'#ffb333');
   line(c,sea,2.3,c=>{c.moveTo(119,665);c.lineTo(163,665);c.moveTo(124,660);c.lineTo(119,665);c.lineTo(124,670);c.moveTo(158,660);c.lineTo(163,665);c.lineTo(158,670)});
   oval(c,141+h,665,9,9,sea);oval(c,141+h,665,6,6,'#fffad9');
   label(c,'滑动开游',234,664,22,sea,900)
  }else if(notice>0){
   const cy=706;
   box(c,60,cy-23,300,46,23,'#072e52eb');label(c,banner,210,cy,21,'#fff5c8')
  }
  if(phase===1&&notice<=0){
   const isChain=chain>0&&streak>1&&size<3;
   const msg=size===3?(counter()?'红环躲，金环追':'吞下皇冠鲨就赢了'):size===2?'吃绿鱼，躲红鲨':'吃小鱼，躲红鱼';
   box(c,93,684,234,44,22,'#042c50cb');
   if(isChain){
    label(c,streak+' 连吃',164,706,20,'#ffea79');
    box(c,220,702,82,8,4,'#ffffff47');box(c,220,702,Math.max(2,82*chain/1.75),8,4,'#ffdc4f')
   }else label(c,msg,210,706,18,'#fffaec')
  }
  if(flash>0){
   const g=c.createRadialGradient(210,374,160,210,374,410);g.addColorStop(0,'#fb4d4600');g.addColorStop(1,'rgba(254,80,71,'+flash*1.7+')');
   c.fillStyle=g;c.fillRect(0,0,W,H)
  }
  if(stage&&phase===1&&size<3){
    const d=tide(),reversing=Math.abs(d)<8;
    box(c,126,102,168,28,14,'#093958c2');
    const soon=school&&school.since<0;
    label(c,soon?'快游出红色航道':reversing?'水流换向中':(d>0?'水流向右  →':'←  水流向左'),210,116,16,soon?'#ffd67d':milk)
  }
  if(phase===1&&drag){
   c.globalAlpha=.56;
   line(c,'#ffffffbd',1.8,c=>c.arc(drag.x,drag.y,18,0,tau));
   oval(c,drag.x,drag.y,5,5,'#ffffffc5');c.globalAlpha=1
  }
  hud(c);c.restore()
 }
 return {draw,step,down,move,up,key,pause}
}
})();
