;(()=>{
'use strict'
const PI=Math.PI, tau=PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs
const lerp=(a,b,t)=>a+(b-a)*t, clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const ink='#152f44',ivory='#fff9df', coral='#fa5947', yellow='#ffef79', blue='#206cc6'
const near=455, far=192
function ellipse(c,x,y,a,b,f,s,w=1){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function box(c,x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()}
function line(c,p,s,w=1,fill){
 c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function caption(c,t,x,y,s,col=ink,b=800){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font=b+' '+s+'px system-ui,"Noto Sans CJK SC",sans-serif';c.fillText(t,x,y)
}
function grad(c,y1,y2,...colors){
 const g=c.createLinearGradient(0,y1,0,y2);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
}
function background(c,t){
 c.fillStyle=grad(c,0,236,'#ff9879','#ffc77a','#fff4bb');c.fillRect(0,0,420,748)
 ellipse(c,329,149,51,51,'#fffaaf')
 // Long clouds and swifts in the last light
 for(const [x,y,s] of [[54,112,.8],[303,89,.58],[411,132,1],[137,139,.38]]){
  c.save();c.translate(x+6*sin(t*.23+x),y);c.scale(s,s)
  for(let i=0;i<5;i++)ellipse(c,i*26-54,-[3,9,13,8,3][i],29,[7,15,21,12,6][i],'#ffe4a7')
  box(c,-93,-5,189,8,4,'#ffe4a7');box(c,-66,10,61,3,1,'#ffe4a7');c.restore()
 }
 for(let i=0;i<3;i++){
  const x=(t*5+60+i*24)%460-20,y=75+sin(t*.56+2*i)*6+i*6,h=4*cos(t*4+i)
  line(c,[x-7,y-2-h,x-4,y-2,x,y,x+4,y-3,x+8,y-3-h],'#805358',1.6)
 }
 line(c,[0,157,52,131,139,178,198,153,247,161,325,147,374,157,420,141,420,236,0,236],null,0,'#f0a16e')
 for(let i=0;i<24;i++){
  let x=i*19-9,y=165+20*sin(i*1.78)-Math.pow(Math.cos(i*.27),4)*29
  box(c,x,y,21,235-y,0,'#dd8068');box(c,x+4,y-4,11,5,0,'#dd8068')
  if(i%6===1)box(c,x+6,y-21,2,18,0,'#dd8068')
  for(let j=0;j<3;j++)box(c,x+4,y+7+j*7,(i+j)%4===0?3:10,2,0,'#ffbf79')
 }
 for(let i=0;i<15;i++){
  let x=i*32-15,y=183+16*sin(i*1.72)
  box(c,x,y,32,237-y,0,'#935772');box(c,x+4,y-6,16,8,0,'#935772')
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)if((i*j+k)%4)box(c,x+6+8*j,y+7+k*9,4,3,0,'#f6a974')
 }
 box(c,0,214,420,100,0,'#3b5561')
 for(const x of [0,338]){
  box(c,x,192,81,20,3,'#36465d')
  for(let i=0;i<6;i++)box(c,x+7+i*12,199,5,5,2,i%3===0?ivory:'#f6a974')
 }
 for(const x of [28,392]){
  box(c,x-2,98,4,113,2,ink);box(c,x-24,90,48,19,4,ink)
  for(let i=-1;i<=1;i++)ellipse(c,x+14*i,99,5,5,'#fff9cc')
 }
 box(c,0,224,420,524,0,grad(c,224,748,'#176469','#105360','#0c3548'))
 // Doubles court in perspective
 let w=y=>99+(y-238)*.267
 const pitch=(y,Y,factor,stroke,f,col=ivory)=>{
  let a=w(y)*factor,b=w(Y)*factor
  line(c,[210-a,y,210+a,y,210+b,Y,210-b,Y],stroke?col:null,stroke||1,f)
 }
 pitch(239,573,1,2.8,grad(c,239,573,'#26aba0','#008f81','#00877f'),'#fff9d8')
 pitch(239,573,.87,1.7,'#008f8122','#e6fdd7')
 for(const y of [263,313,414,523])line(c,[210-w(y),y,210+w(y),y],'#e6fdd7',y>400?2.6:1.8)
 line(c,[210,239,210,313],'#e6fdd7',1.8);line(c,[210,414,210,573],'#e6fdd7',2.6)
 line(c,[58,362,362,362,399,381,88,380],null,0,'#07384740')
 line(c,[0,269,76,239,89,239,0,291],null,0,'#ffe18a33')
 line(c,[0,312,169,238,198,238,0,355],null,0,'#fff49416')
}
function net(c){
 box(c,61,305,298,54,0,'#19394655')
 for(let i=0;i<37;i++)box(c,66+i*8,306,1,53,0,'#1437458c')
 for(let i=0;i<7;i++)box(c,61,309+8*i,298,1,0,'#1437458c')
 box(c,61,301,298,6,0,ivory)
 for(let x of [58,362]){
  ellipse(c,x,363,10,4,'#093e4b88')
  box(c,x-5,295,10,68,3,ink);box(c,x-4,296,5,55,2,'#fa8762')
  box(c,x-5,306,10,5,0,ivory);box(c,x-8,355,16,9,3,ink)
 }
}
function catHead(c,front,blink){
 const fur=front?'#f69c47':'#fff8e6', sweat=front?coral:blue
 c.beginPath();c.moveTo(-27,4);c.lineTo(-28,-26);c.quadraticCurveTo(-28,-30,-24,-28)
 c.lineTo(-11,-18);c.quadraticCurveTo(0,-21,11,-18);c.lineTo(24,-28)
 c.quadraticCurveTo(28,-30,28,-26);c.lineTo(27,4);c.quadraticCurveTo(27,23,0,23)
 c.quadraticCurveTo(-27,23,-27,4);c.fillStyle=fur;c.fill();c.strokeStyle=ink;c.lineWidth=2.8;c.stroke()
 for(let d of [-1,1])line(c,[d*24,-22,d*24,-13,d*16,-16],null,0,front?'#ffdac1':'#fbbca7')
 if(front){
  ellipse(c,0,12,19,10,ivory)
  for(let d of [-1,1]){
   if(blink)line(c,[d*8,3,d*14,3],ink,2.8);else ellipse(c,d*11,3,2.5,4.1,ink)
   ellipse(c,d*18,10,4.3,2.3,'#e1654a')
   line(c,[d*8,-4,d*15,-6],ink,2)
   line(c,[0,10,d*3,12,d*5,11],ink,1.55)
  }
  ellipse(c,0,8,2.5,1.8,ink)
 }else{
  for(let d of [-1,1]){line(c,[d*26,4,d*34,1],ink,1.7);line(c,[d*26,8,d*34,9],ink,1.7)}
 }
 box(c,-29,-17,58,10,3,sweat);box(c,-29,-14,58,2,.5,ivory)
 if(!front){
  line(c,[-2,-11,-24,-6,-23,0,-16,-2,-17,5,-8,2,3,-11],ink,1.4,blue)
  ellipse(c,0,-11,6,5,blue,ink,1.6)
 }
}
function player(c,t,p,front){
 const s=front?.73:1.12, g=front?249:548
 const run=clip(abs(p.speed)/170), swing=clip(1-p.swing/.34)
 const dy=sin(swing*PI)*(p.hard?24:9),j=sin(t*21)*run,skin=front?'#f69540':'#fff9dc'
 const lean=clip(p.speed/600,-.4,.4), lift=2*sin(t*5)+abs(j)*5
 const shirt=front?coral:blue
 c.save();c.translate(p.x,g);c.scale(s,s)
 ellipse(c,0,0,32,6,'#002f465a')
 c.translate(0,-dy)
 c.save();c.scale(p.side,1)
 c.beginPath();c.moveTo(-10,-23);c.quadraticCurveTo(-45,-14,-36,-36+5*sin(t*9));c.strokeStyle=ink;c.lineWidth=10;c.stroke()
 c.strokeStyle=skin;c.lineWidth=6;c.stroke();c.restore()
 for(const d of [-1,1]){
  const x=d*(14+j*12),y= -Math.max(0,d*j*9)
  line(c,[d*9,-28-lift,x,-7+y],ink,11);line(c,[d*9,-25-lift,x,-7+y],skin,6)
  box(c,x-9,y-9,18,11,4,ink);box(c,x-7,y-8,14,6,3,ivory)
 }
 c.translate(0,-lift)
 c.rotate(lean*.48)
 box(c,-18,-32,36,13,5,ink)
 line(c,[-16,-51,16,-51,20,-28,-20,-28],ink,2.6,shirt)
 box(c,-18,-32,36,2,1,ivory)
 if(!front)caption(c,'7',0,-39,15,ivory,900)
 c.scale(p.side,1)
 line(c,[-14,-45,-29,-37+j*6],ink,12);line(c,[-14,-45,-29,-37+j*6],skin,7)
 c.save();c.translate(0,-63);c.rotate(-lean*.33+sin(PI*swing)*.17);catHead(c,front,t%3.75>3.65);c.restore()
 // Racket follows the contact point, including early and late reach.
 const armX=30+3*sin(t*5),armY=-47+3*cos(t*8)
 line(c,[16,-44,armX,armY],ink,13);line(c,[16,-44,armX,armY],shirt,8)
 c.translate(armX,armY)
 let target=front?-.82:-.93
 let angle=target+sin(t*5)*.09
 if(p.swing<.47)angle=target+p.offset*(1-swing)+(p.hard?1.74:1.17)*sin(swing*PI)
 else angle+=-.28*run
 c.rotate(angle)
 line(c,[-4,0,36,0],ink,4.2);line(c,[3,0,36,0],ivory,1.6)
 ellipse(c,43,0,20,15,'#fffde44a',ink,5);ellipse(c,43,0,20,15,null,front?yellow:'#ff8860',2.7)
 for(let i=-2;i<=2;i++){
  let v=Math.sqrt(1-i*i/9)
  line(c,[43+6*i,-14*v,43+6*i,14*v],'#faf8d9',1.1)
  line(c,[43-19*v,i*4.5,43+19*v,i*4.5],'#faf8d9',1.1)
 }
 ellipse(c,0,0,6.5,6.3,skin,ink,2)
 c.restore()
}
function shuttle(c,p,a,s){
 c.save();c.translate(p.x,p.y);c.rotate(a);c.scale(s,s)
 line(c,[-5,-4,-22,-11,-24,-6,-22,0,-24,6,-22,11,-5,4],ink,1.9,'#fffdf1')
 for(let d of [-1,1])line(c,[-6,0,-21,d*5],'#76adbb',1)
 box(c,-9,-5,7,10,1,ink);ellipse(c,0,0,5.8,5.8,yellow,ink,2)
 c.restore()
}
globalThis.Arcade.smash=function(api){
 let phase='ready',time=0,clock=0,point=0,cpu=0,perfects=0,returns=0,rally=0,best=0,delay=0,early=0,flash=0
 let result='',hint='',final=false,ball,hit,bonus=0,earned=0,landed=false,accuracy=0,press=0,pressed=0,baseSide=1,particles=[],streak=[],slow=0
 function actor(x,side){return {x,side,aim:x,speed:0,hold:0,swing:1,offset:0,hard:false}}
 let me=actor(146,1),bot=actor(210,-1)
 function move(p,x,side,hold=0){p.aim=x;p.side=side;p.hold=hold}
 function advance(p,dt,max){
  p.hold-=dt;p.swing+=dt
  let d=p.aim-p.x;p.speed=p.hold>0?0:clip(d/dt,-max,max)
  p.x+=p.speed*dt
 }
 function burst(p,hard){
  for(let i=0;i<(hard?19:9);i++){
   const a=i*2.39,v=46+(i*77)%123
   particles.push({x:p.x,y:p.y,vx:v*cos(a),vy:v*sin(a),life:.22+(i%4)*.04,c:i%2?yellow:ivory})
  }
 }
 function path(u){
  let v=phase==='incoming'?u*(1.8-.8*u):u
  if(u>1)v=phase==='incoming'?1+.25*(u-1)+.24*(u-1)**2:u
  return {x:lerp(ball.from.x,ball.to.x,v),y:lerp(ball.from.y,ball.to.y,v)-4*ball.arc*v*(1-v)}
 }
 function fly(from,to,duration,arc,kind){
  phase=kind;clock=0;streak=[];ball={from,to,duration,arc,p:from};early=0
 }
 // Three kinds of returns: an easy lift, a drive and a cross-court smash.
 function send(side,serve){
  const src=serve?{x:210,y:near}:ball.p
  const error=serve?1:abs(clock-ball.duration)
  const hard=error<.093, fast=error<.171
  accuracy=Math.round(clip(1-error/.093)*10)
  const dest={x:210+side*(hard?92:fast?84:75),y:far}
  if(!serve){
   returns++;rally++;best=Math.max(best,rally)
   if(hard){perfects++;api.buzz(24);slow=.055;flash=.18}
  }
  me.swing=0;me.hard=hard;me.offset=clip((src.y-near)/59,-.7,.65)
  // Opponent reads your previous shot; forcing a change in direction leaves a gap.
  let reaction=.11+.09*api.rng()+.037*rally*rally
  move(bot,dest.x-side*43,side,serve?.13:reaction)
  hit=serve?'发球':hard?'扣杀！':fast?'平抽！':clock<ball.duration?'挑高球':'救到了！'
  hint=serve?'等球进圈再点':hard?'瞄准空当，漂亮！':'更靠近圆心能扣杀'
  api.sound(hard?'smash':serve?'press':'pop')
  burst(src,hard);fly(src,dest,serve?.92:hard?.395:fast?.63:.84,serve?102:hard?33:fast?62:97,'outgoing')
 }
 function incoming(src){
  let side=api.rng()<.5?-1:1
  if(side===baseSide&&api.rng()>.45)side=-side
  baseSide=side
  const goal={x:210+side*(90+api.rng()*55),y:near}
  const first=rally===0
  const dur=(first?1.43:Math.max(1.04,1.31-rally*.05))+api.rng()*.13
  move(me,goal.x-side*64,side,.057)
  bot.swing=0;bot.hard=false;bot.offset=0
  const anticipate=point>cpu&&api.rng()<.43
  move(bot,210+bot.side*(anticipate?-1:1)*(14+api.rng()*24),bot.side,.36)
  api.sound('tick');burst(src,false);fly(src,goal,dur,first?92:69+api.rng()*37,'incoming')
 }
 function award(win){
  phase='point';clock=0;result=win?'你得分！':early>0?'挥早了':'没接到'
  // Up to 5 points for each of the first three returns and a finishing bonus.
  landed=win
  let value=win?5*Math.min(3,rally)+(me.hard?20+accuracy:0)+(rally===1?25:0):0
  bonus+=value;earned=(win?100:0)+value
  if(win){point++;burst(ball.p,true);api.sound('coin')}
  else {cpu++;api.sound('miss')}
  final=point===3||cpu===3
  hint=win?(rally>1?'连续接回 '+rally+' 拍':'一拍制胜')+'   +'+earned:(early>0?'等黄圈亮起再点':'球到黄圈，点左或右')
  streak=[]
  move(me,final?me.x:210,me.side,.36)
  move(bot,final?bot.x:210,bot.side,.36)
 }
 function down(x){
  let side=x<210?-1:1
  if(phase==='done'||phase==='point')return
  pressed=.145;press=side
  if(phase==='ready'){api.start();send(side,true);return}
  if(phase!=='incoming'||delay>0)return
  let delta=clock-ball.duration
  if(delta<-.25){
   if(delta>-.85){
    delay=1.12;early=1.24;me.swing=0;me.offset=-.41;me.hard=false;api.sound('press')
   }
   return
  }
  if(delta<=.23)send(side,false)
 }
 function step(dt){
  if(phase==='done'||dt<=0)return
  time+=dt;pressed-=dt;flash-=dt;slow-=dt
  if(slow>0)dt*=.17
  delay=Math.max(0,delay-dt);early=Math.max(0,early-dt)
  advance(me,dt,322);advance(bot,dt,Math.max(95,139+(point>cpu?7:0)-rally*7))
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=235*dt;p.life-=dt}
  particles=particles.filter(p=>p.life>0)
  if(phase==='ready')return
  clock+=dt
  if(phase==='point'){
   if(clock>1.18){
    if(final){
     phase='done'
     const won=point===3
     const score=point*100+(won?150:0)+bonus
     api.finish({score,title:won?'赢下这场！':'陪练拿下本局',detail:point+' 比 '+cpu+' · 扣杀 '+perfects+' 次 · 最长接回 '+best+' 拍'})
     return
    }
    rally=0;incoming({x:bot.x+43*bot.side,y:far})
   }
   return
  }
  const u=clock/ball.duration
  streak.push(ball.p);if(streak.length>9)streak.shift()
  ball.p=path(u)
  if(phase==='outgoing'&&u>=1){
   const gap=abs(bot.aim-bot.x)
   if(gap>8){award(true);return}
   bot.x=bot.aim
   incoming(ball.to)
  }else if(phase==='incoming'){
   let left=ball.duration-clock
   if(left<=.25&&left+dt>.25&&delay<=0)api.tone(702,.08,'sine',.07,880)
   if(left<-.23||early>0&&left<-.09)award(false)
  }
 }
 function draw(c){
  c.save();c.lineCap='round';c.lineJoin='round'
  const ready=phase==='ready',end=phase==='point'||phase==='done',inc=phase==='incoming'
  let delta=inc?ball.duration-clock:10, can=inc&&delta<=.25&&delay<=0, golden=can&&abs(delta)<.093
  background(c,time)
  player(c,time,bot,true)
  net(c)
  player(c,time,me,false)
  // A contracting halo is the timing cue. Aim is always independent of where the cat stands.
  if(inc||ready){
   let x=inc?ball.to.x:210,y=near
   let r=can?34:32
   ellipse(c,x,y,r,r,can?'#fff26266':'#032d473d',ink,5)
   ellipse(c,x,y,r,r,null,can?yellow:ivory,can?4:2.5)
   if(golden||ready)ellipse(c,x,y,14,14,'#ffb43a77',yellow,2.3)
   let v=inc?clip(delta/.72):.5+.4*sin(time*4)
   c.save()
   c.globalAlpha=.77-v*.57
   ellipse(c,x,y,r+32*v+5,r+32*v+5,null,yellow,2.7)
   c.restore()
   for(let i=0;i<4;i++){
    const dx=cos(PI*.5*i),dy=sin(PI*.5*i)
    line(c,[x+dx*(r-6),y+dy*(r-6),x+dx*(r+5),y+dy*(r+5)],can?yellow:ivory,3)
   }
   if(can&&delay<=0){
    box(c,x-32,y+41,64,29,14,golden?yellow:ivory);caption(c,golden?'扣杀':'挥拍',x,y+55,17)
   }
  }
  if(!end&&!ready){
   const prev=path(clock/ball.duration-.011)
   for(let i=0;i<streak.length-1;i++){
    const a=streak[i],b=streak[i+1];c.globalAlpha=((i+1)/streak.length)*.78
    line(c,[a.x,a.y,b.x,b.y],!inc&&me.hard?'#ffad32':'#fffaad',2+i*1.2)
   }
   c.globalAlpha=1
   shuttle(c,ball.p,Math.atan2(ball.p.y-prev.y,ball.p.x-prev.x),lerp(.92,1.29,clip((ball.p.y-far)/260)))
  }else if(ready)shuttle(c,{x:210,y:near+sin(time*4)*3},1.98,1.24)
  if(end){
   let u=clip(clock/.22),y=lerp(ball.p.y,landed?248:539,u*u)
   let x=clip(ball.p.x+(ball.p.x<210?-1:1)*12*u,landed?117:38,landed?303:382)
   ellipse(c,x,landed?254:546,11,3,'#03182c55')
   shuttle(c,{x,y},PI/2+(ball.p.x<210?1:-1)*u*1.13,landed?.86:1.12)
   if(clock<.38){
    c.globalAlpha=clip(1-(clock-.13)*4)
    ellipse(c,x,y+3,10+clock*60,4+clock*20,null,ivory,2)
    c.globalAlpha=1
   }
  }
  for(const p of particles){
   c.globalAlpha=clip(p.life*6);line(c,[p.x,p.y,p.x+p.vx*.046,p.y+p.vy*.046],p.c,3.3)
  }
  c.globalAlpha=1
  if(flash>0){c.globalAlpha=flash*.61;box(c,0,89,420,500,0,ivory);c.globalAlpha=1}
  // Scoreboard
  box(c,29,16,362,56,28,ink)
  box(c,35,22,89,44,22,'#2167ad');box(c,296,22,89,44,22,'#b93735')
  caption(c,'你',79,43,21,ivory);caption(c,'猫教练',340,43,18,ivory)
  caption(c,point,166,43,37,ivory,900);caption(c,cpu,254,43,37,ivory,900)
  for(let y of [37,50])ellipse(c,210,y,3,3,'#ffde76')
  box(c,155,63,110,34,16,ink);caption(c,'先得 3 分',210,79,16,ivory)
  if(rally>1&&!end){
   box(c,13,124,85,28,13,ink);caption(c,'连击 ×'+rally,56,138,15,yellow)
  }
  if(phase==='outgoing'&&clock<.38){
   let pop=1+Math.sin(clock/.38*PI)*.13;c.save();c.translate(210,389-28*clock);c.scale(pop,pop);c.rotate(-.063)
   caption(c,hit,1,3,31,ink,900);caption(c,hit,0,0,31,me.hard?yellow:ivory,900);c.restore()
  }
  if(end&&clock>.105){
   c.save();c.translate(210,336);let appear=clip((clock-.105)*7);c.globalAlpha=appear;c.scale(.77+.23*appear,.77+.23*appear);c.translate(-210,-336)
   box(c,90,282,240,108,17,ink)
   caption(c,result,210,318,32,yellow,900);caption(c,point+'   :   '+cpu,210,359,25,ivory);c.restore()
  }
  const status=ready?'点左或右发球 · 小猫自动跑位':end?hint:inc?early>0&&delay>0?'挥空了！下次等球进圈':can?golden?'现在扣杀！':'点左或右，打向空当！':'球进圈再点 · 对准圆心扣杀':hint
  caption(c,status,210,606,19,can?yellow:ivory)
  for(let d of [-1,1]){
   let x=210+100*d,y=637+(pressed>0&&press===d?5:0)
   let glow=can||ready
   box(c,x-92,644,184,79,24,glow?'#d7892c':'#143044')
   box(c,x-92,y,184,79,24,glow?golden?'#ffb844':yellow:end?'#376571':'#c3e5d7')
   let col=end?'#7da4a7':ink
   caption(c,d<0?'打左边':'打右边',x-13*d,y+39,24,col,900)
   line(c,[x+39*d,y+29,x+49*d,y+39,x+39*d,y+49],col,5)
   line(c,[x+54*d,y+29,x+64*d,y+39,x+54*d,y+49],col,5)
  }
  c.restore()
 }
 function key(k,p){if(p&&[' ','Enter','ArrowLeft','ArrowRight','a','d'].includes(k))down(k==='ArrowLeft'||k==='a'?45:k==='ArrowRight'||k==='d'?330:bot.x>210?45:330)}
 return {step,draw,down,key,up(){},move(){}}
}
})()
