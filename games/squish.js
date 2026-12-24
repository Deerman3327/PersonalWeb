/* The little choir. All positions are in stage coordinates. */
(() => {
'use strict';
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos;
const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const INK='#1e2443', CREAM='#fff8dd', GOLD='#ffdb66';
const cast=[
  {x:113,y:267,c:'#ff98ab',shine:'#ffd2c8',edge:'#ce5078',rim:'#ffa6c7',base:0},
  {x:307,y:267,c:'#ffd053',shine:'#fff0ae',edge:'#e88121',rim:'#ffe083',base:2},
  {x:113,y:485,c:'#66ddbd',shine:'#ccffe1',edge:'#189993',rim:'#79ffc8',base:3},
  {x:307,y:485,c:'#bd9afa',shine:'#efdcff',edge:'#7c58c8',rim:'#e3b3ff',base:4}
];
const notes=[-8,-5,-3,0,2,4,7,9,12,14,16,19], hz=n=>261.626*2**(notes[n+3]/12);
const N=40, BEATS=20, LEN=6;
const pretty=(ctx,label,x,y,size,color=CREAM,bold=800,max=384)=>{
  ctx.fillStyle=color;
  ctx.font=bold+' '+size+'px system-ui,"PingFang SC","Noto Sans CJK SC",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(label,x,y,max);
};
function ellipse(c,x,y,a,b,col,r=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()
}
function round(c,x,y,w,h,r,col){
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function colorRamp(c,x,y,X,Y,...stops){
  const g=c.createLinearGradient(x,y,X,Y);
  stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
  return g
}
function star(c,x,y,r,fill,tilt=0){
  c.save();c.translate(x,y);c.rotate(tilt);c.scale(r,r);
  c.fillStyle=fill;c.beginPath();c.moveTo(0,-1);
  c.quadraticCurveTo(.12,-.16,.78,0);c.quadraticCurveTo(.12,.16,0,1);c.quadraticCurveTo(-.12,.16,-.78,0);c.quadraticCurveTo(-.12,-.16,0,-1);
  c.closePath();c.fill();c.restore()
}
function note(c,x,y,r,col,theta){
  c.save();c.translate(x,y);c.rotate(theta);c.scale(r/12,r/12);
  ellipse(c,-3,5.5,5.6,4,col,-.4);
  c.fillStyle=col;c.beginPath();c.moveTo(-.6,6);c.lineTo(-.6,-10);
  c.quadraticCurveTo(9,-11,8,-3);c.quadraticCurveTo(5,-6.2,2,-5.1);
  c.lineTo(2,6);c.closePath();c.fill();c.restore()
}
function toy(i){
  // Start at the crown and travel clockwise. Nodes have their own springs and inertia.
  const p=Array.from({length:N},(_,j)=>{
    const a=j*TAU/N,u=sin(a)*(1-.14*cos(a)),v=-cos(a);
    let x=77*u,y=v<0?v*71:v*57+6*sin(a)**2;
    return {u,v,x,y,X:x,Y:y,vx:0,vy:0}
  });
  return {...cast[i],i,p,press:false,dx:0,dy:0,blink:1.25+i*.75,sing:0,wait:0,hit:0,wow:0,held:0,tune:0,shock:0};
}
function deform(o,dt,clock,lit){
  o.blink-=dt;if(o.blink<-.125)o.blink=2.6+.8*sin(clock+o.i*1.4);
  o.sing=Math.max(0,o.sing-dt);o.hit=Math.max(0,o.hit-dt);o.shock=Math.max(0,o.shock-dt);o.wow=Math.max(0,o.wow-dt);
  const held=o.press,dx=held?o.dx:0,dy=held?o.dy:0;
  const breath=sin(clock*2.82+o.i*1.6);
  const bounce=lit?9+6*sin(clock*13):0;
  const squash=(held?.115:0)+dy*.003+breath*.016+(o.sing>0?.032*cos(clock*33):0);
  const lean=(held?0:2.6*sin(clock*2.1+o.i*3));
  const points=o.p;
  const k=held?480:295,damp=held?26:15;
  for(let i=0;i<N;i++){
    const a=points[i],b=points[(i+1)%N],d=points[(i+N-1)%N];
    const top=.5-a.v*.5, lift=top*top*.19+.67*top+.12;
    const X=a.X*(1+squash*.86)+dx*(.2+.7*top)+lean*top;
    const Y=a.Y+squash*(57-a.Y)+dy*lift-bounce*(.5+.5*top);
    const fx=(b.x-b.X)+(d.x-d.X)-2*(a.x-a.X),fy=(b.y-b.Y)+(d.y-d.Y)-2*(a.y-a.Y);
    a.vx+=((X-a.x)*k-a.vx*damp+fx*168)*dt;
    a.vy+=((Y-a.y)*k-a.vy*damp+fy*168)*dt;
  }
  for(let a of points){a.x+=dt*a.vx;a.y+=dt*a.vy}
}
function thump(o,amount){
  for(let a of o.p){
    a.vx+=282*a.u*amount;
    a.vy+=255*(1-a.v)*amount
  }
}
globalThis.Arcade.squish=function(api){
  const toys=cast.map((_,i)=>toy(i)),bits=[];
  const stage=limit(api.stage|0,0,2);
  let started=false,clock=0,mode=api.challenge||stage?'ready':'free',hand=null;
  // In duet and trio rounds each singer keeps a visible order badge.
  // A completed note opens the next target immediately, not on a fixed beat.
  const groups=stage===2?[2,3,3,3,3,3,3]:Array(10).fill(2);
  let group=-1,first=0,end=0,after=0;
  let captured=[],tape=0,duration=0,head=0;
  let beat=-1,elapsed=0,span=0,judged=false,total=0,streak=0,maxStreak=0,hits=0,flash='',glow=0,done=false;
  const seq=[],history=[];
  for(let i=0;i<BEATS;i++){
    let m=Math.floor(api.rng()*(i?3:4));
    if(i&&m>=seq[i-1])m++;
    seq.push(m)
  }
  if(stage){
    let j=0;
    for(const n of groups){
      const choices=[0,1,2,3];
      for(let k=0;k<n;k++){
        const allowed=choices.filter(v=>k||v!==seq[j-1]);
        const next=allowed[Math.floor(api.rng()*allowed.length)];
        choices.splice(choices.indexOf(next),1);seq[j++]=next
      }
    }
  }
  function begin(){if(!started){started=true;api.start()}}
  function sing(o,shift=0,soft=false){
    log(4,shift,+soft,o.i);
    const f=hz(o.base+shift);
    const v=soft?.043:.105;
    api.tone(f*.964,.075,'sine',v*.75,f);
    api.tone(f,soft?.29:.35,'sine',v,f*1.002,.022);
    api.tone(f*2,.13,'sine',v*.32,f*2,.025);
    api.tone(f*3,.092,'sine',v*.11,f*3,.035);
    o.sing=soft?.15:.25;o.tune=shift;o.wait=.34;
  }
  function sprinkle(o,num=6,success=false){
    for(let j=0;j<num;j++){
      const a=(j+.4)*Math.PI*2/num-.33;
      const n=cos(j*29.5+clock*11);
      bits.push({x:o.x+cos(a)*52,y:o.y+sin(a)*45-10,
        vx:cos(a)*87+n*16,vy:sin(a)*61-94,life:.64+.16*n,max:.64+.16*n,
        type:j%4,r:j%4?5+n*2:15+n*2,angle:n*.54,col:success?GOLD:j%2?CREAM:o.rim})
    }
    if(bits.length>64)bits.splice(0,bits.length-64)
  }
  function voice(i,x,y){
    const o=toys[i];hand={i,x,y};o.press=true;o.held=0;o.dx=0;o.dy=0;
    thump(o,1);if(mode!=='playing')sing(o);sprinkle(o);
    if(mode!=='playing')api.buzz?.(8)
  }
  function bend(x,y){
    if(!hand)return;
    const o=toys[hand.i];
    o.dx=limit((x-hand.x)*.72,o.i%2?-100:-38,o.i%2?38:100);
    o.dy=limit((y-hand.y)*.6,o.i<2?-75:-103,53);
    const shift=limit(Math.round(-o.dy/25),-2,4);
    if(mode!=='playing'&&shift!==o.tune&&o.wait<.26){sing(o,shift,true);sprinkle(o,3)}
  }
  function lift(cancel=false){
    if(!hand)return;
    const o=toys[hand.i];o.press=false;
    if(!cancel){
      if(o.held>.19)thump(o,-.65);
      if(mode!=='playing'&&o.held>.32&&Math.abs(o.dy)>23){
        const f=hz(o.base+o.tune)*2;
        log(5,f,0,o.i);overtone(o,f)
      }
    }
    hand=null
  }
  function overtone(o,f){api.tone(f,.15,'sine',.049);sprinkle(o,5)}
  // Record the exact notes too. Coalesced drag events or a different display
  // frame rate at playback must not change the melody.
  function log(type,x=0,y=0,i=0){
    if(mode!=='record')return;
    // Coalesce drag points without dropping fast taps.
    const tail=captured.at(-1);
    if(type===1&&tail?.type===1&&tape-tail.t<.016){tail.x=x;tail.y=y;return}
    captured.push({t:tape,type,x,y,i})
  }
  function stopRecord(){
    if(hand){log(2);lift()}
    duration=Math.min(LEN,Math.max(tape,.32));tape=0;
    mode='free';glow=1;flash='录好啦';api.sound('tick')
  }
  function replay(){lift(true);mode='playing';head=tape=0;glow=0}
  function advanceBeat(){
    elapsed=0;beat++;judged=false;
    if(beat===BEATS){
      mode='summary';flash=hits===BEATS?'全员大合唱！':'演出结束';
      for(const o of toys){thump(o,-.86);o.sing=.46;sprinkle(o,5,true);api.tone(hz(o.base),.45,'sine',.067,hz(o.base),o.i*.08)}
      return
    }
    if(stage){
      if(beat===end){first=beat;end+=groups[++group]}
      const base=stage===1?[1.18,.91]:[1.06,.8];
      span=base[+(beat!==first)]-group*(stage===1?.035:.042);
    }else span=[1.22,.98,.83,.69][Math.floor(beat/5)];
    api.tone(164,.059,'triangle',.062,130);
  }
  function judge(index){
    if(judged||beat<0||beat>=BEATS)return;
    const who=toys[seq[beat]],win=index===who.i;
    judged=true;glow=.53;
    if(stage)after=beat+1===end?.46:index===-1?.14:.055;
    if(win){
      const threshold=!stage?.47:stage===1?(beat===first?.51:.37):(beat===first?.46:.32);
      const fast=elapsed<=threshold,pts=fast?5:3;
      history.push(pts);total+=pts;hits++;maxStreak=Math.max(maxStreak,++streak);
      flash=fast?'正好！ +5':'唱对了 +3';
      who.hit=.42;who.wow=.39;
      sing(who);thump(who,1.33);sprinkle(who,fast?9:6,true);api.buzz?.(10);
      if(streak%5===0)api.tone(hz(who.base)*2,.24,'sine',.052,hz(who.base)*2,.11)
    }else{
      history.push(0);streak=0;flash=index===-1?'错过啦':'点错啦';
      if(index>=0){toys[index].shock=.4;thump(toys[index],.86)}
      api.tone(171,.16,'triangle',.047,122)
    }
  }
  function startChallenge(){
    glow=0;mode='challenge';advanceBeat();
  }
  function which(x,y){
    if(x<13||x>407||y<157||y>575)return -1;
    const i=(x>210?1:0)+(y>362?2:0),o=toys[i];
    return ((x-o.x)/101)**2+((y-o.y+9)/110)**2<1.19?i:-1
  }
  function down(x,y){
    if(done||mode==='summary'||hand&&mode!=='playing')return;
    if(mode==='ready'){
      if(y>=627&&y<=716&&x>=42&&x<=378){begin();startChallenge()}
      return
    }
    const i=which(x,y);
    if(mode==='challenge'){if(i>=0)judge(i);return}
    if(y>=624&&y<=719&&x>=15&&x<=405){
      begin();
      if(mode==='record'){stopRecord();return}
      if(mode==='armed'){mode='free';return}
      if(mode==='playing'){lift(true);mode='free';return}
      if(x>=(duration?256:199)){startChallenge();return}
      if(duration&&x>=130){replay();return}
      mode='armed';api.sound('tick');glow=0;return
    }
    if(i<0||mode==='playing')return;
    begin();
    if(mode==='armed'){captured=[];tape=0;duration=0;mode='record'}
    log(0,x,y,i);voice(i,x,y)
  }
  function move(x,y){
    if(!hand||mode==='playing')return;
    bend(x,y);log(1,x,y)
  }
  function up(x,y,cancel=false){
    if(!hand||mode==='playing')return;
    log(cancel?3:2);lift(cancel)
  }
  function pause(){if(hand&&mode!=='playing'){log(3);lift(true)}}
  function key(k,pressed){
    let i=Number(k)-1;
    if(Number.isInteger(i)&&i>=0&&i<4){if(pressed)down(toys[i].x,toys[i].y);else up();return}
    if(pressed&&(k===' '||k==='Enter')&&(mode==='free'||mode==='ready'))down(330,675);
  }
  function step(dt){
    if(done)return;
    clock+=dt;glow=Math.max(0,glow-dt);
    if(mode==='record'){tape+=dt;if(tape+1e-8>=LEN)stopRecord()}
    if(mode==='playing'){
      tape+=dt;
      while(head<captured.length&&captured[head].t<=tape+.0001){
        const e=captured[head++];
        if(e.type===0)voice(e.i,e.x,e.y);
        else if(e.type===1)bend(e.x,e.y);
        else if(e.type===4)sing(toys[e.i],e.x,!!e.y);
        else if(e.type===5)overtone(toys[e.i],e.x);
        else lift(e.type===3);
      }
      if(tape+.0001>=duration){lift();mode='free';glow=.85;flash='再来一段？'}
    }
    if(mode==='summary'){
      elapsed+=dt;if(elapsed>.91){done=true;api.finish({score:total,title:total===100?'满分主唱':hits===BEATS?'全员到齐':hits>=15?'舞台小明星':'合唱团谢幕',detail:'唱对 '+hits+' / 20 拍 · 最长连击 '+maxStreak+' 拍'});return}
    }else if(mode==='challenge'&&stage){
      if(!judged){
        elapsed+=dt;
        if(elapsed>=span)judge(-1)
      }else{
        after-=dt;
        if(after<=0){const extra=-after;advanceBeat();elapsed=extra}
      }
    }else if(mode==='challenge'){
      elapsed+=dt;
      if(!judged&&elapsed>=span){judge(-1);glow=.23}
      // Carry sub-frame overshoot into the next beat for reproducible timing.
      if(elapsed>=span+.235){const over=elapsed-span-.235;advanceBeat();elapsed=over}
    }
    if(hand){
      const o=toys[hand.i];o.wait-=dt;o.held+=dt;
      if(mode!=='playing'&&o.wait<=0){sing(o,limit(Math.round(-o.dy/25),-2,4),true);sprinkle(o,2)}
    }
    for(const o of toys)deform(o,dt,clock,mode==='challenge'&&!judged&&o.i===seq[beat]);
    for(let j=bits.length-1;j>=0;j--){
      let b=bits[j];b.life-=dt;if(b.life<0){bits.splice(j,1);continue}
      b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=153*dt
    }
  }
  function draw(c){
    const challenge=mode==='challenge',final=mode==='summary';
    c.save();c.lineCap='round';c.lineJoin='round';
    paintStage(c,clock);
    const target=challenge&&!judged?seq[beat]:-1;
    if(target>=0)litStage(c,toys[target],clock,elapsed/span);
    for(let pass=0;pass<2;pass++)for(const o of toys){
      const active=hand?.i===o.i||target===o.i;
      if((pass===1)!==active)continue;
      c.save();
      const inGroup=stage&&challenge?seq.indexOf(o.i,beat):-1;
      const waiting=inGroup>=beat&&inGroup<end;
      if(challenge&&!waiting&&seq[beat]!==o.i&&!o.hit&&!o.shock){
        c.save();c.translate(o.x,o.y);outline(c,o.p);c.fillStyle=INK;c.fill();c.restore();c.globalAlpha=.51
      }
      paintToy(c,o,clock,target===o.i);c.restore()
    }
    for(const a of bits){
      c.save();const r=a.r*Math.min(1,a.life/.27);c.globalAlpha=limit(a.life/.18,0,1);
      if(!a.type)note(c,a.x,a.y,r,a.col,a.angle);else if(a.type===1)ellipse(c,a.x,a.y,r*.66,r*.66,a.col);
      else star(c,a.x,a.y,r*1.35,a.col,a.angle);
      c.restore()
    }
    if(challenge&&stage){
      for(let j=first;j<end;j++){
        const o=toys[seq[j]],next=j===beat&&!judged,answered=j<history.length;
        const x=o.x-55,y=o.y-62,r=next?25:20;
        ellipse(c,x,y+3,r+3,r+3,INK);
        ellipse(c,x,y,r+2,r+2,CREAM);
        ellipse(c,x,y,r,r,answered?(history[j]?'#88efc8':'#ff899d'):next?GOLD:'#304b72');
        pretty(c,answered?(history[j]?'✓':'×'):String(j-first+1),x,y-1,next?30:24,answered||next?INK:CREAM,900,40)
      }
    }
    if(mode==='ready'){
      pretty(c,['20 拍追光赛','双人接唱','三重奏'][stage],210,75,33,CREAM,900,302);
      pretty(c,['哪只发光就点哪只，越快分越高','照数字顺序连点 1、2，共十组','先点 1、2 热身，接着连点 1、2、3'][stage],210,121,17,'#d1defc',600,345);
      pill(c,53,314,'开始挑战',GOLD,'#d58638','light');
    }else if(challenge||final){
      pretty(c,total+' 分',96,79,34,GOLD,900,138);
      pretty(c,'第 '+Math.min(beat+1,20)+' / 20 拍',298,80,22,CREAM,800);
      for(let j=0;j<BEATS;j++){
        const col=history[j]===5?GOLD:history[j]===3?'#76d7ce':history[j]===0?'#cf7e90':j===beat?CREAM:'#394577';
        roundRect(c,33+j*17.9,117,13.6,7,col)
      }
      const hot=glow>0||final;
      const cue=stage&&challenge&&!judged?'点 '+(beat-first+1)+' 号':hot?flash:judged?'等下一拍':'谁亮就点谁';
      pretty(c,cue,210,646,32,hot?GOLD:CREAM,900);
      if(challenge&&judged&&!stage){
        roundRect(c,108,600,204,5,'#444d78');
        roundRect(c,108,600,204*limit(elapsed/(span+.235),0,1),5,'#b9cbf7')
      }
      if(challenge&&stage){
        const hint=judged?'连唱 '+streak+' 拍':glow>0?flash:'按数字顺序连点';
        pretty(c,hint+'   ·   第 '+(group+1)+' / '+groups.length+' 组',210,696,17,'#cfdeff',600)
      }else pretty(c,final?'唱对 '+hits+' 拍  ·  最长连击 '+maxStreak+' 拍':streak>=2?'连唱 '+streak+' 拍，继续！':'越快越高分，每拍最多 5 分',210,696,17,'#b9cbf7',600);
    }else{
      let recording=mode==='record',armed=mode==='armed',playing=mode==='playing';
      let tagline=playing?'合唱团回放':armed?'捏一下开始录':recording?'正在录制':glow>0?flash:'捏一下，唱一声';
      let sub=playing?'听听刚才的旋律':recording?'最多录 6 秒，松手后可以换一只':armed?'最多录 6 秒，录完就能回放':'按住团子上下拉，音高会跟着变';
      if(hand&&hand.i<2&&toys[hand.i].p[0].y<-113){
        pretty(c,tagline,210,64,29,CREAM,900,305)
      }else{
        pretty(c,tagline,210,75,32,CREAM,900,305);
        pretty(c,sub,210,121,17,'#d1defc',600,345)
      }
      if(armed||recording||playing){
        const pct=armed?0:tape/(playing?duration:LEN);
        round(c,46,605,328,9,5,'#4e5987');if(pct>0)round(c,46,605,328*Math.min(1,pct),9,5,playing?GOLD:'#ff9096');
        pill(c,66,286,armed?'取消录制':(playing?'停止回放  ':'停止录制  ')+Math.max(0,(playing?duration:LEN)-tape).toFixed(1)+' 秒','#ffb3ba','#b75680','stop');
      }else if(duration){
        pill(c,16,106,'重录','#6472a6','#343562','rec');
        pill(c,134,110,'回放','#a9f0d8','#398d85','play');
        pill(c,256,148,'追光挑战',GOLD,'#d58638','light')
      }else{
        pill(c,22,161,'录一段','#59679c','#2c305b','rec');
        pill(c,199,199,'追光挑战',GOLD,'#d58638','light');
      }
    }
    c.restore()
  }
  return {step,draw,down,up,move,key,pause}
};
function roundRect(c,x,y,w,h,col){round(c,x,y,w,h,h/2,col)}
function pill(c,x,w,label,col,low,kind){
  const y=640,h=65;
  round(c,x,y+5,w,h,32,low);round(c,x,y,w,h,32,col);
  round(c,x+17,y+4,w-34,7,4,'#ffffff24');
  const fg=kind==='rec'?CREAM:INK;
  c.save();c.translate(x+w/2,672);
  const s=w<=150?19:21,ico=-s*Array.from(label).length/2;
  if(kind==='rec'){ellipse(c,ico,0,9,9,CREAM);ellipse(c,ico,0,6,6,'#fa5d77')}
  if(kind==='light'){star(c,ico-1,0,13,INK);star(c,ico+6,-9,4,INK)}
  if(kind==='play'){c.beginPath();c.moveTo(ico-5,-9);c.lineTo(ico+8,0);c.lineTo(ico-5,9);c.closePath();c.fillStyle=fg;c.fill()}
  if(kind==='stop')round(c,ico+13,-7,14,14,3,fg);
  pretty(c,label,13,0,s,fg,800,w-35);c.restore()
}
function paintStage(c,t){
  c.fillStyle=colorRamp(c,0,0,0,748,'#13193c','#263b68','#36507c','#171b3b');
  c.fillRect(0,0,420,748);
  for(const sign of [1,-1]){
    c.save();if(sign<0){c.translate(420,0);c.scale(-1,1)}
    c.fillStyle=colorRamp(c,0,0,0,375,'#ffdb9744','#8ff8f707');
    c.beginPath();c.moveTo(0,0);c.lineTo(39,0);c.lineTo(214,356);c.lineTo(-28,371);c.closePath();c.fill();
    c.fillStyle=colorRamp(c,0,0,0,170,'#705885','#382c67');
    c.beginPath();c.moveTo(0,0);c.lineTo(164,0);c.bezierCurveTo(149,27,79,31,52,26);c.quadraticCurveTo(57,89,0,153);c.closePath();c.fill();
    c.beginPath();c.moveTo(0,142);c.quadraticCurveTo(57,85,52,25);c.quadraticCurveTo(118,34,161,0);c.lineWidth=3;c.strokeStyle='#f8b875';c.stroke();
    for(let j=0;j<4;j++)ellipse(c,27+5*j,18+j*6,2,36,'#422e694a',.3);
    for(let i=0;i<5;i++)ellipse(c,65+i*18,34-.58*i*i,4,4,GOLD);
    star(c,31,99,8,'#fee483',t*.15);
    c.restore()
  }
  c.fillStyle=colorRamp(c,0,0,0,24,'#382c68','#655081');
  c.beginPath();c.moveTo(94,0);c.quadraticCurveTo(210,44,326,0);c.closePath();c.fill();
  c.strokeStyle='#efb272';c.lineWidth=3;c.stroke();
  for(let j=0;j<9;j++)ellipse(c,138+j*18,29-(j-4)**2*.57,3,3,'#ffda84');
  for(let i=0;i<37;i++){
    const x=14+((i*193.13)%393),y=142+(i*73.74)%451+sin(t*.94+i*7)*3;
    const r=3+1.5*sin(t*1.7+i*4.2);
    if(i%4===0)star(c,x,y,r*1.72,'#ffe2adbc',.35);else ellipse(c,x,y,r*.5,r*.5,'#bbe5fd70')
  }
  for(let j=0;j<2;j++){
    const y=323+j*219;
    c.fillStyle=colorRamp(c,0,y-46,0,y+63,j?'#414377':'#3d5a89',j?'#58567f':'#597ba3');
    c.beginPath();c.moveTo(-5,y-22);c.quadraticCurveTo(210,y-55,425,y-22);c.lineTo(425,y+42);c.quadraticCurveTo(210,y+65,-5,y+42);c.closePath();c.fill();
    c.fillStyle=colorRamp(c,0,y+29,0,y+100,'#28305a',j?'#202447':'#375681');
    c.beginPath();c.moveTo(-5,y+24);c.quadraticCurveTo(210,y+45,425,y+24);c.lineTo(425,j?748:y+131);c.lineTo(-5,j?748:y+131);c.closePath();c.fill();
    c.beginPath();c.moveTo(-5,y+24);c.quadraticCurveTo(210,y+45,425,y+24);c.strokeStyle='#9cabc18c';c.lineWidth=2;c.stroke()
  }
  for(const o of cast){
    ellipse(c,o.x,o.y+63,87,21,'#1519439e');
    ellipse(c,o.x,o.y+58,86,21,o.edge);
    ellipse(c,o.x,o.y+53,86,20,o.shine);
    ellipse(c,o.x,o.y+53,82,18,o.c)
  }
}
function litStage(c,o,t,progress){
  const x=o.x,y=o.y;
  c.fillStyle=colorRamp(c,0,125,0,y+71,'#fff79700','#fff79747');
  c.beginPath();c.moveTo(196,130);c.lineTo(224,130);c.lineTo(x+100,y+60);c.lineTo(x-100,y+60);c.closePath();c.fill();
  ellipse(c,x,y+58,95,23,GOLD);
  const g=c.createRadialGradient(x,y-16,42,x,y-16,114);
  g.addColorStop(0,'#fffba5');g.addColorStop(.63,'#ffde5a85');g.addColorStop(1,'#ffea6900');
  c.fillStyle=g;c.fillRect(x-114,y-130,228,228);
  c.beginPath();c.ellipse(x,y-12,93,92,0,0,TAU);c.strokeStyle='#fbe0a749';c.lineWidth=4;c.stroke();
  c.beginPath();c.ellipse(x,y-12,93,92,0,-TAU/4,TAU*(1-progress)-TAU/4);c.strokeStyle=progress>.7?'#ff956a':GOLD;c.lineWidth=6;c.stroke();
  for(let j=-1;j<=1;j+=2){
    star(c,x+73*j,y-76,13+3*cos(12*t),CREAM,.2);
    star(c,x+88*j,y-60,7,GOLD,-.2)
  }
}
function outline(c,points){
  c.beginPath();
  const a=points[N-1],b=points[0];c.moveTo((a.x+b.x)/2,(a.y+b.y)/2);
  for(let j=0;j<N;j++){
    const p=points[j],q=points[(j+1)%N];
    c.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2)
  }
  c.closePath()
}
function accessory(c,o,top,t){
  c.save();c.translate(top.x,top.y);
  c.rotate(limit(top.vx*.0009+sin(t*2.4+o.i)*.047,-.5,.5));
  if(o.i===0||o.i===3){
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      if(o.i===0){
        c.beginPath();c.moveTo(26,11);c.quadraticCurveTo(36,-3,53,-12);
        c.bezierCurveTo(65,-18,64,14,60,43);c.closePath();
        c.fillStyle=colorRamp(c,0,-11,0,32,o.shine,o.c);c.fill();
        c.beginPath();c.moveTo(37,13);c.quadraticCurveTo(47,0,54,-1);c.quadraticCurveTo(57,14,55,34);
        c.closePath();c.fillStyle='#ee6981';c.fill();
      }else{
        c.translate(28,14);c.rotate(.22+s*(.1+.095*cos(t*2.4)));
        ellipse(c,0,-14,16,35,colorRamp(c,0,-52,0,6,o.shine,o.c));
        ellipse(c,0,-15,8,24,'#f69fd3')
      }
      c.restore();
    }
  }else if(o.i===1){
    ellipse(c,-8,1,6,18,'#fca737',-.61);ellipse(c,6,2,6,17,'#ffd560',.48);
  }else{
    c.strokeStyle='#3ba08e';c.lineWidth=6;c.beginPath();c.moveTo(0,5);c.lineTo(0,-15);c.stroke();
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      c.beginPath();c.moveTo(0,-11);c.quadraticCurveTo(0,-32,29,-29);
      c.quadraticCurveTo(28,-8,0,-11);
      c.fillStyle=s<0?'#69d389':'#c3f173';c.fill();
      c.strokeStyle='#289a78';c.lineWidth=1.6;c.beginPath();c.moveTo(0,-11);c.lineTo(15,-20);c.stroke();c.restore()
    }
  }
  c.restore()
}
function face(c,o,p,t,lit){
  c.save();
  const wide=(p[10].x-p[30].x)/154;
  const tall=limit((p[20].y-p[0].y)/128,.56,1.45);
  c.translate((p[10].x+p[30].x)*.5,(p[10].y+p[30].y)*.5-5);
  c.rotate(limit((p[0].x-p[20].x)*.0022,-.18,.18));
  c.scale(wide,tall);
  const vocal=o.sing>0||o.press,wink=o.blink<0&&!vocal&&!lit;
  for(let s of [-1,1]){
    c.save();c.scale(s,1);
    const cheek=o.i===0?'#ef647e':o.i===1?'#fa8871':'#fa8f9d';
    ellipse(c,43,8,vocal?13:11,vocal?9:6,cheek);
    ellipse(c,40,6,3.5,1.6,'#ffd2ba',-.2);
    c.strokeStyle=INK;c.lineWidth=4;c.beginPath();
    if(o.shock>0){
      c.moveTo(20,-14);c.lineTo(35,-3);c.moveTo(35,-14);c.lineTo(20,-3);c.stroke();
    }else if(vocal||wink){
      if(o.press&&o.dy<-41){
        ellipse(c,26,-9,8,12,INK);star(c,25,-10,5,CREAM)
      }else{
        c.moveTo(19,-6);c.quadraticCurveTo(26,wink?-2:-19,34,-6);c.stroke()
      }
    }else{
      const k=lit?1.25:1;
      ellipse(c,26,-8,6.7*k,9*k,INK);
      ellipse(c,26-1.4*s,-11.6,2.5,2.6,'#fff');
      ellipse(c,26+2.3*s,-5.5,1,1,'#c9deff');
      if(o.i===2){c.lineWidth=2.6;c.moveTo(20,-24);c.quadraticCurveTo(24,-29,31,-25);c.stroke()}
    }
    if(o.i===0){
      c.strokeStyle='#aa486a';c.lineWidth=2.4;c.beginPath();c.moveTo(52,1);c.lineTo(63,-2);
      c.moveTo(52,9);c.lineTo(62,13);c.stroke()
    }
    c.restore()
  }
  c.fillStyle=INK;c.strokeStyle=INK;c.lineWidth=3.4;
  if(vocal){
    const y=11,h=12+3*sin(t*31)+Math.min(7,Math.abs(o.dy)*.08),w=limit(14+o.dy*.052,8,17);
    if(o.i===1)ellipse(c,0,y,w+4,h+4,'#ff863a');
    ellipse(c,0,y,w,h,INK);c.save();c.clip();ellipse(c,0,y+h,11,7,'#ff8899');c.restore()
  }else if(o.i===1){
    ellipse(c,0,5,14,8,'#fa803a');c.beginPath();c.moveTo(-8,5);c.quadraticCurveTo(0,7,8,5);c.strokeStyle='#c55426';c.lineWidth=2;c.stroke();
  }else if(o.i===0||o.i===3){
    ellipse(c,0,0,4,3,INK);c.beginPath();c.moveTo(-11,6);c.quadraticCurveTo(-4,13,0,3);c.quadraticCurveTo(5,13,11,6);c.stroke();
  }else{
    c.beginPath();c.moveTo(-9,4);c.quadraticCurveTo(0,16,9,4);c.stroke()
  }
  c.restore()
}
function paintToy(c,o,t,lit){
  c.save();c.translate(o.x,o.y);
  const p=o.p,top=p[0],bottom=p[20];
  ellipse(c,0,54,68,13,'#29194354');
  accessory(c,o,top,t);
  outline(c,p);
  const bg=colorRamp(c,0,top.y,0,bottom.y,o.shine,o.c,o.c,o.edge);
  c.fillStyle=bg;c.fill();
  c.save();c.clip();
  c.beginPath();c.ellipse(top.x*.7,-6+top.y*.22,77,66,0,0,TAU);c.fillStyle='#fff6db1a';c.fill();
  c.strokeStyle='#ffffff8c';c.lineWidth=6;
  c.beginPath();c.moveTo(p[34].x+9,p[34].y+6);c.quadraticCurveTo(p[35].x+8,p[35].y+7,p[36].x+7,p[36].y+8);c.stroke();
  ellipse(c,p[37].x+5,p[37].y+9,3.6,2.7,'#fff5daa6',-.4);
  c.restore();
  if(o.i===0){
    for(let i=-1;i<2;i++)ellipse(c,top.x+i*11,top.y+7,3.8,i?7:10,'#de628775',-.2*i)
  }
  for(let s of [-1,1]){
    const a=p[s===1?14:26];
    const y=a.y+(lit||o.sing>0?-20+7*sin(t*24):0);
    const x=a.x-s*10;
    ellipse(c,x,y+2,14,9,o.edge,s*.38);
    ellipse(c,x,y-2,14,9,o.c,s*.38);
    ellipse(c,x-3,y-5,5,2.5,'#fff4cf77',s*.24)
  }
  face(c,o,p,t,lit);
  if(o.press||o.hit>0||lit)note(c,top.x+57,top.y-19+3*sin(t*9),17,lit?GOLD:CREAM,.28);
  c.restore()
}
})();
