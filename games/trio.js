(()=>{
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), PI=Math.PI;
const LEVELS=[
 {name:'简单',n:3,warning:1450,goal:4500,help:1},
 {name:'普通',n:4,warning:1000,goal:6000,help:0},
 {name:'困难',n:5,warning:720,goal:7200,help:0}
];
class Boss{
 constructor(fx=()=>{},rng=Math.random){this.fx=fx;this.rand=rng;this.reset(0)}
 reset(d=this.d){Object.assign(this,{d,mode:'ready',got:0,held:false,remaining:0,rows:[],idx:0,dodged:0,faults:0,failAt:0,missed:false,late:false,just:0})}
 get cfg(){return LEVELS[this.d]}
 get phase(){return this.rows[this.idx]?.type||'green'}
 get live(){return this.mode==='play'}
 get final(){return this.mode==='caught'||this.mode==='done'}
 get pass(){return this.mode==='done'&&this.got+.000001>=this.cfg.goal}
 get remainingPart(){return this.remaining/(this.rows[this.idx]?.ms||1)}
 get sec(){return (Math.floor((this.got+.000001)/100)/10).toFixed(1)}
 plan(){
   const {n,warning}=this.cfg;
   const borders=[0,...Array.from({length:n-1},(_,i)=>Math.round((i+1)*9000/n+(this.rand()-.5)*[680,1160,1060][this.d])),9000];
   this.rows=[];for(let j=0;j<n;j++){
     this.rows.push({type:'green',ms:borders[j+1]-borders[j]},{type:'yellow',ms:warning},{type:'red',ms:800+Math.round(this.rand()*(400+200*this.d))});
   }
   this.idx=0;this.mode='play';this.remaining=this.rows[0].ms
 }
 press(){
  if(this.held||this.final)return;
  if(this.mode==='ready')this.plan();
  this.held=true;
  if(this.phase==='red')this.fault();else if(this.phase==='green')this.fx('press')
 }
 release(){this.held=false}
 fault(){
  if(this.missed){this.held=false;return}
  this.faults++;this.missed=true;
  this.late=this.remaining===this.rows[this.idx].ms;
  this.fx('miss');this.held=false;
  if(this.faults>this.cfg.help){this.failAt=this.idx;this.mode='caught'}
 }
 step(ms){
  while(this.live&&ms>0){
   const t=Math.min(ms,this.remaining);
   if(this.phase==='green'&&this.held)this.got=Math.min(9000,this.got+t);
   this.remaining-=t;this.just=Math.max(0,this.just-t);ms-=t;
   if(this.remaining>0)return;
   if(this.phase==='red'&&!this.missed){this.dodged++;this.just=560}
   this.idx++;
   if(this.idx===this.rows.length){this.mode='done';this.held=false;this.fx(this.pass?'win':'end');break}
   this.remaining=this.rows[this.idx].ms;
   if(this.phase==='yellow')this.fx('warn');
   if(this.phase==='red'){if(this.held)this.fault();else this.fx('tick')}
   if(this.phase==='green'){this.missed=false;this.held=false;this.fx('go')}
  }
 }
}
const letters='ABCD';
class Cats{
 constructor(fx=()=>{},rng=Math.random){this.fx=fx;this.rand=rng;this.plan(0)}
 pick(n){return Math.floor(this.rand()*n)}
 plan(round=this.round){
  const stage=this.stage||0;this.round=round;this.n=!stage&&round<3?3:4;
  this.start=this.pick(this.n);this.target=this.start;this.time=0;this.mode='ready';this.slow=false;
  let hold=this.start;const duration=[800,670,625,570,495][round]*[1,.85,.7][stage];let moves=[];
  const add=(kind,ms,info={})=>moves.push({kind,ms,from:hold,...info});
  add('show',630);
  let prev='';
  for(let i=0;i<round+3+stage;i++){
    if((i===1&&(round>0||stage))||(i===4&&(round===4||stage))||(stage===2&&(i===3||i===7))){
      let to=(hold+1+this.pick(this.n-1))%this.n;
      add('pass',(round<3?990:795)*[1,.86,.75][stage],{to});hold=to;
      add('hide',300)
    }
    let left=Array.from({length:this.n},(_,k)=>k),pairs=[];
    let a=i===0||this.rand()>.32?hold:this.pick(this.n);
    let b=(a+1+this.pick(this.n-1))%this.n;
    if([a,b].sort().join('')===prev){b=left.find(k=>k!==a&&k!==b)}
    prev=[a,b].sort().join('');pairs.push([a,b]);left=left.filter(c=>c!==a&&c!==b);
    if(this.n===4&&(stage===2||i%2===1))pairs.push(left);
    add('swap',duration,{pairs});for(let [p,q] of pairs)hold=hold===p?q:hold===q?p:hold;
    add('hide',round===0?135:85)
  }
  this.moves=moves;this.answer=hold;this.index=0;this.chosen=null;this.elapsed=0;
 }
 get live(){return this.mode==='mix'}
 get move(){return this.moves[this.index]}
 get u(){return this.live?this.elapsed/this.move.ms:0}
 get right(){return this.chosen===this.answer}
 get positions(){
   let a=Array.from({length:this.n},(_,idx)=>({slot:idx,z:0,from:idx}));
   if(this.live&&this.move.kind==='swap'){
    let f=(1-Math.cos(this.u*PI))/2,t=Math.sin(PI*this.u)*(this.n===4?52:64);
    this.move.pairs.forEach(([i,j],k)=>{const h=t*(k?.59:1);a[i].slot=i+f*(j-i);a[j].slot=j+f*(i-j);a[i].z=-h;a[j].z=h})
   }
   return a.sort((x,y)=>x.z-y.z)
 }
 act(k){
  if(this.live)return;
  if(k==='start'&&(this.mode==='ready'||this.mode==='answer')){
    if(this.mode==='answer')this.plan(this.right?(this.round+1)%5:this.round);
    this.play(false);return
  }
  if(k==='slow'&&this.mode==='answer'){this.play(true);return}
  if(this.mode==='guess'&&Number.isInteger(k)&&k>=0&&k<this.n){
    this.chosen=k;this.mode='answer';this.fx(this.right?'win':'miss')
  }
 }
 play(replay){this.slow=replay;this.mode='mix';this.index=0;this.elapsed=0;this.target=this.start;this.fx('press')}
 step(ms){
  this.time+=ms;if(!this.live)return;
  this.elapsed+=ms*(this.slow?.54:1);
  while(this.live&&this.elapsed>=this.move.ms){
    let m=this.move;this.elapsed-=m.ms;
    if(m.kind==='swap')for(let [i,j] of m.pairs)this.target=this.target===i?j:this.target===j?i:this.target;
    if(m.kind==='pass')this.target=m.to;
    this.index++;
    if(!this.move){this.mode=this.slow?'answer':'guess';this.fx('end')}
    else if(this.move.kind==='pass')this.fx('splash');else if(this.move.kind==='swap')this.fx('tick')
  }
 }
}
class Net{
 constructor(fx=()=>{},rng=Math.random){this.fx=fx;this.rand=rng;this.reset()}
 reset(){
  this.clock=0;this.mode='aim';this.elapsed=0;this.points=0;this.bestHaul=0;this.count=0;this.haul=[];this.casts=0;this.last=0;this.fish=[];
  for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    this.fish.push({x:(i*63+j*44+this.rand()*22)%550-65,y:454+60*j+this.rand()*20,v:(j===1?-1:1)*(24+j*5+this.rand()*16),gold:i===(j+2)||i===(7-j),phi:this.rand()*2*PI})
  }
  // Two migrating shoals worth tracking, one on each side. All fish keep swimming during the cast.
  const off=this.rand()*40;
  for(let j=0;j<2;j++)for(let i=0;i<3;i++)this.fish.push({x:36+off+256*j+24*i,y:490+31*i,v:34-70*j,gold:true,phi:this.rand()*PI})
 }
 get aim(){return 210+Math.sin(this.clock/780-.32)*143}
 get live(){return this.mode!=='done'}
 get radius(){return 75}
 // The tide moves the shoals, never the net. Integrate the speed analytically
 // so drawing a frame, resuming, or dropping frames cannot change a catch.
 get tideRate(){return this.stage===2 ? 1.85+1.2*Math.sin(this.clock/640) : this.stage===1 ? 1.6 : 1}
 get swimTime(){return this.stage===2 ? this.clock*1.85+768*(1-Math.cos(this.clock/640)) : this.stage===1 ? 1.6*this.clock : this.clock}
 swim(f){
  const age=this.swimTime, rise=this.stage===2 ? -10*Math.sin(this.clock/640+f.x*.003) : 0;
  return {x:((f.x+age*f.v/1000+65)%550+550)%550-65,y:f.y+Math.sin(age*.0027+f.phi)*11+rise}
 }
 cast(center=this.aim){
   if(this.mode==='done'){this.reset();this.fx('go');return}
   if(this.mode!=='aim')return;
   this.x=center;this.mode='cast';this.elapsed=0;this.haul=[];this.last=0;this.casts++;this.fx('splash')
 }
 step(dt){
  if(!this.live)return;
  // Resolve at the instant the net lands, even when a dropped frame spans it.
  const extra=this.mode==='cast'?Math.max(0,dt-(480-this.elapsed)):0;
  this.clock+=dt-extra;this.elapsed+=dt;

  if(this.mode==='cast'&&this.elapsed>=480){
    this.mode='raise';this.elapsed-=480;this.fish=this.fish.filter(f=>{
     const {x,y}=this.swim(f);
     if(((x-this.x)/this.radius)**2+((y-525)/92)**2>1)return true;
     this.haul.push({...f,x,y});this.last+=f.gold?3:1;return false;
    });
    this.clock+=extra;this.points+=this.last;this.count+=this.haul.length;this.bestHaul=Math.max(this.bestHaul,this.last);this.fx(this.last>=6?'win':this.last?'go':'miss')
  }
  if(this.mode==='raise'&&this.elapsed>=1320){
    this.mode=this.casts>=3?'done':'aim';this.elapsed=0;
    if(this.mode==='done')this.fx('end')
  }
 }
}
if(typeof module!=='undefined')module.exports={Boss,Cats,Net,LEVELS}

;
'use strict';
const W=420,H=748,ink='#182746',cream='#fff4d3',green='#007e49',apricot='#ed6b18',red='#b73527',amber='#b05809';
class Paint{
 constructor(c,p){this.c=c;this.img=p;this.areas=[]}
 txt(t,x,y,s,col=ink,max=390,weight=800,thick=.55){
  let c=this.c;c.save();c.fillStyle=c.strokeStyle=col;c.font=weight+' '+s+'px system-ui,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=thick;c.lineJoin='round';
  if(thick)c.strokeText(t,x,y,max);c.fillText(t,x,y,max);c.restore()
 }
 rect(x,y,w,h,r,fill,outline=''){
  let c=this.c;c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=2.1;c.stroke()}
 }
 oval(x,y,w,h,col){let c=this.c;c.beginPath();c.ellipse(x,y,w,h,0,0,PI*2);c.fillStyle=col;c.fill()}
 stroke(path,col,width=3){let c=this.c;c.beginPath();path(c);c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
 title(t,y,col=ink,line=green){
  let letters=Array.from(t),w=51;
  letters.forEach((a,i)=>{let c=this.c,u=i-(letters.length-1)/2;c.save();c.translate(210+u*w,y+u*u);c.rotate(u*.027);this.txt(a,0,0,48,col,59,900,2.9);c.restore()});
  this.stroke(c=>{c.moveTo(126,y+41);c.quadraticCurveTo(216,y+26,295,y+35)},line,5)
 }
 hit(k,name,x,y,w,h){this.areas.push({k,name,x,y,w,h})}
 key(k,name,x,y,w,h,col,fg=cream,s=28){
  let d=this.down===k?5:0;
  this.rect(x,y+6,w,h,h/2,col);this.rect(x,y+6,w,h,h/2,'#2917043d');
  this.rect(x,y+d,w,h,h/2,col);
  this.txt(name,x+w/2,y+d+h/2-1,s,fg,w-23,900,s>24?1.3:.4);
  this.hit(k,name,x,y-2,w,h+9)
 }
 sheet(id,n,x,y,w,h,cut=0){
  let img=this.img[id],sw=img.width/2,sh=img.height/2;
  this.c.drawImage(img,n%2*sw+3,Math.floor(n/2)*sh+cut+3,sw-6,sh-2*cut-6,x,y,w,h)
 }
 fish(x,y,size,gold=false,right=true,angle=0){
  const c=this.c;c.save();c.translate(x,y);c.rotate(angle);c.scale(right?1:-1,1);
  c.drawImage(this.img.spr,gold?658:31,770,568,315,-size/2,-size*.278,size,size*.556);c.restore()
 }
 frame(m,g,best,down,pause){
  this.areas=[];this.down=down;
  const c=this.c;c.save();c.clearRect(0,0,W,H);
  if(m==='boss')this.boss(g,best);
  if(m==='cats')this.cats(g,best);
  if(m==='net')this.net(g,best);
  if(pause){
   this.areas=[];this.rect(0,0,W,H,0,'#12213d98');this.rect(39,270,342,209,24,cream);this.txt('已暂停',210,324,35);
   this.key('resume','继续游戏',85,374,250,66,green)
  }
  c.restore();return this.areas
 }
 boss(g,best){
  const c=this.c,ready=g.mode==='ready',won=g.pass,lost=g.mode==='caught',watch=g.phase==='red',warn=g.phase==='yellow';
  const needsRelease=g.live&&g.phase==='green'&&!g.held&&this.down==='hold';
  const bad=lost||watch&&g.missed;
  const tone=g.final?(won?green:red):watch?red:warn?amber:green;
  this.rect(0,0,W,H,0,cream);
  this.title('老板回头了',48,ink,tone);
  const idx=bad?3:watch?2:warn?1:0;
  const img=this.img.office;
  c.drawImage(img,(idx%2)*627+4,Math.floor(idx/2)*627+68,619,510,0,108,420,323);
  let msg=needsRelease?'先松手，再按住':ready?'按住摸鱼':lost?'被抓到了！':g.final?won?'准点下班！':'还差一点':watch?bad?'提醒一次！':'他在看，别按':warn?g.held?'快松手！':'保持松开':g.held?'摸鱼中…':'安全，按住！';
  if(!g.final&&!ready){
   this.rect(0,421,420,10,0,'#fff6d9');this.rect(0,421,420*(g.d&&g.phase==='green'?1:g.remainingPart),10,0,tone);
   this.rect(293,119,115,33,16,cream);
   this.oval(312,135,7,7,tone);
   this.txt(watch?'正看你':warn?'要回头':'背对你',358,135,17,tone,80);
   this.rect(12,119,104,33,16,cream);this.txt('第 '+(1+Math.floor(g.idx/3))+' / '+g.cfg.n+' 轮',64,135,17,ink,95)
  }
  this.txt(msg,210,474,40,tone,373,900,1.8);
  let info=ready?'绿灯按住，黄灯松手，红灯别碰':lost?(g.late?'你松晚了，看到侧脸就松手':'你按早了，等他背过身再按'):g.final?'安全躲过 '+g.dodged+' 次 · 本档最佳 '+(best/1000).toFixed(1)+' 秒':watch?bad?'这次不退场，背过身再继续':'等老板背过身':warn?'马上回头了，松开就安全':g.held?'正在累计摸鱼时间':'松手时不计时';
  this.txt(info,210,518,19,ink,383,700,.2);
  this.txt(g.sec+' 秒    /    目标 '+(g.cfg.goal/1000).toFixed(1)+' 秒',210,557,23,ink,382,800,.5);
  this.rect(61,579,298,9,4.5,'#e5d3a8');
  if(g.got>1)this.rect(61,579,298*g.got/9000,9,4.5,green);
  this.rect(60+298*g.cfg.goal/9000,575,3,17,1,ink);
  if(!g.final){
   let btn=needsRelease?'松手':ready||(!warn&&!watch)?g.held?'松开就工作':'按住摸鱼':warn?g.held?'松手':'已切回工作':'等一下';
   this.key('hold',btn,42,607,336,64,tone,cream,31);
  }else if(g.pass&&g.d<2){
    this.key('retry','再玩一局',22,607,168,61,ink,cream,21);
    this.key('next','挑战'+LEVELS[g.d+1].name,202,607,196,61,green,cream,22)
  }else this.key('retry','再来一局',55,607,310,62,tone);
  if(!g.live){
    if(g.locked){this.txt(g.cfg.name+' · 同局挑战，难度已固定',210,714,18,ink);return}
    LEVELS.forEach(({name},n)=>{
     let x=19+n*131;this.rect(x,695,119,40,20,n===g.d?ink:cream,ink);this.txt(name,x+59.5,715,20,n===g.d?cream:ink);this.hit('level'+n,name,x-2,691,123,50)
    })
  }else this.txt(g.cfg.name+' · 绿灯共 9 秒 · '+(g.cfg.help&&!g.faults?'可失误 1 次':'被抓就下班失败'),210,714,17,ink,376,600,.12);
  return msg
 }
 cats(g,best){
  const c=this.c,init=g.mode==='ready',ans=g.mode==='answer',ask=g.mode==='guess',mix=g.live;
  c.drawImage(this.img.catbg,0,0,420,748);
  this.title('谁偷吃了',65,ink,apricot);
  this.txt('第 '+(g.round+1)+' / 5 轮   ·   '+(g.stars||0)+' 星',210,144,21,ink);
  const spacing=390/g.n,sz=g.n===3?134:101,slot=n=>15+(n+.5)*spacing;
  let m=g.move;
  const pass=mix&&m.kind==='pass',slow=g.slow&&mix;
  const lob=pass||init||ans||mix&&m.kind==='show';
  let fSlot=init?g.start:ans?g.answer:g.target;
  if(mix&&m.kind==='swap'&&slow)fSlot=g.positions.find(p=>p.from===g.target).slot;
  if(pass)fSlot=m.from+(m.to-m.from)*g.u;
  if(pass){
    c.save();c.setLineDash([4,8]);this.stroke(c=>{c.moveTo(slot(m.from),248);c.quadraticCurveTo(slot((m.to+m.from)/2),100,slot(m.to),248)},'#95472399',3);c.restore()
  }
  if(lob||slow){
   let fy=pass?248-74*Math.sin(g.u*PI):slow?193:221+Math.sin(g.time/290)*4;
   this.fish(slot(fSlot),fy,pass?79:76,false,pass?m.to>m.from:true,pass?-.43*Math.cos(PI*g.u):0)
  }
  for(let p of g.positions){
   let x=slot(p.slot),y=408+p.z+(init?Math.sin(g.time/375+p.from)*2:0);
   this.oval(x,406+p.z*.6,sz*.43,sz*.073,'#813f1840');
   const paw=lob&&Math.abs(p.slot-fSlot)<.45;
   let w=sz*(paw?.96:1),h=sz*(paw?1.1:1.06);
   c.drawImage(this.img.spr,paw?674:95,paw?34:66,paw?523:486,paw?584:530,x-w/2,y-h,w,h)
  }
  for(let n=0;n<g.n;n++){
   const x=slot(n),ok=ans&&n===g.answer,no=ans&&g.chosen===n&&!ok;
   const color=ok?green:no?red:ask?apricot:cream;
   this.oval(x,452,38,22,'#68371658');this.oval(x,448,38,22,color);
   this.txt(letters[n],x,447,26,ok||no||ask?cream:ink,60,900,1);
   if(ask)this.hit('cat'+n,'选 '+letters[n],x-spacing/2,257,spacing,220)
  }
  let msg=init?'盯紧这条鱼':ans?g.right?(g.round===4?'五轮全过！':'找到了！'):'是 '+letters[g.answer]+' 偷吃了':ask?'鱼在谁那里？':slow?'慢放回看':pass?'小鱼跳走了！':'别跟丢了';
  this.txt(msg,210,542,35,ans?(g.right?green:red):ink,390,900,1.6);
  let tip=init?'换位后找鱼，一次猜中得 3 星':ans?g.right?(g.round===0?'下一轮，小猫会把鱼传走':!g.stage&&g.round===2?'下一轮，四只猫一起换位':g.round===4?'五轮共得 '+g.stars+' 星':'下一轮，小猫会跑得更快'):'你选了 '+letters[g.chosen]+'，慢放看它去了哪儿':ask?'点小猫或它下面的字母':slow?'蓝鱼会标出正确路线':g.round>0?'盯着鱼，它会换主人':'记住有鱼的那只猫';
  this.txt(tip,210,594,20,ink,385,700,.25);
  if(init)this.key('start','开始挑战',40,634,340,73,apricot,cream,32);
  if(ans){
    this.key('slow','慢放回看',22,638,166,65,ink,cream,22);
    this.key('start',g.right?(g.round===4?'查看成绩':'下一轮'):'重试本轮',202,638,196,65,apricot,cream,24)
  }
  if(mix){
   this.rect(49,662,322,10,5,'#f3d3ae');this.rect(49,662,322*(g.index+g.u)/g.moves.length,10,5,apricot)
  }
  if(ask)this.txt('A   ·   B   ·   C'+(g.n===4?'   ·   D':''),210,673,25,apricot);
 }
 net(g,best){
  const c=this.c,aim=g.mode==='aim',done=g.mode==='done',casting=g.mode==='cast',raising=g.mode==='raise';
  c.drawImage(this.img.ocean,0,0,W,H);
  this.title('一网打尽',55,cream,cream);
  this.txt('第 '+Math.min(3,g.casts+Number(aim))+' / 3 网      '+g.points+' 分',210,125,22,cream,340,900,.7);
  if(g.stage===1||g.stage===2){
   const tidal=g.stage===2, speed=g.tideRate, time=g.swimTime;
   const col=tidal?'#5b427eeb':'#00566bea';
   const change=Math.cos(g.clock/640);
   const name=tidal?(speed<1.05?'潮汐 · 缓流':speed>2.65?'潮汐 · 急流':change>0?'潮汐 · 加速':'潮汐 · 减速'):'追浪 · 鱼群加速';
   this.rect(91,147,238,35,17,col);
   this.txt(name,166,164,17,cream,126,800,.25);
   this.txt('×'+speed.toFixed(1),294,164,17,'#fff5a7',54,800,.25);
   if(tidal){
    this.rect(134,187,152,5,2.5,'#12395088');
    this.rect(134,187,152*(speed/3.05),5,2.5,'#fff5a7');
   }
   // Subtle wave trails leave the target outline legible at every speed.
   const wash=c.createLinearGradient(0,306,0,672);
   wash.addColorStop(0,'#123a5800');wash.addColorStop(.46,tidal?'#36206647':'#00577220');wash.addColorStop(1,'#123a5800');
   this.rect(0,306,W,366,0,wash);
   for(let j=0;j<13;j++){
    const y=347+(j*71)%247;
    const side=y>486&&y<552?-1:1;
    const base=(time*.095+j*109)%566-73;
    const x=side>0?base:W-base;
    this.stroke(k=>{k.moveTo(x,y);k.quadraticCurveTo(x-side*15,y+(tidal?6:2),x-side*(8+12*speed),y)},'#fffcee42',1.6)
   }
  }
  for(let j=0;j<13;j++){
   let a=(g.swimTime*.029+j*37)%295;
   let x=24+(59*j)%367+5*Math.sin(a*.075);
   this.oval(x,650-a,1.5+j%4,1.5+j%4,'#cbfcff44')
  }
  const ox=169,oy=283;
  const t=casting?g.elapsed/480:raising?1-clamp((g.elapsed-180)/850,0,1):0;
  const depth=casting?t*t:t;
  const nx=aim?g.aim:casting?g.x:g.x*t+ox*(1-t);
  const ny=aim?395:casting?395+depth*130:oy+242*t;
  const r=aim?50:casting?50+25*depth:75*(.24+.76*t);
  const netVisible=!done&&(!raising||t>.01);
  if(aim||casting){
    c.save();c.setLineDash([6,8]);this.stroke(c=>c.ellipse(nx,525,75,92,0,0,2*PI),'#fffae299',2.2);c.restore()
  }
  for(const f of g.fish){
    let p=g.swim(f);this.fish(p.x,p.y,f.gold?52:45,f.gold,f.v>0,Math.sin(g.clock*.005+f.phi)*.085)
  }
  if(netVisible){
   let dx=nx-ox,dy=ny-oy,ax=ox+dx*.67,ay=oy+dy*.4;
   this.stroke(c=>{c.moveTo(ox,oy);c.quadraticCurveTo((ox+ax)/2-3,(oy+ay)/2+10,ax,ay)},'#fff1be',4);
   const edge=(q,v)=>[ax*(1-v)+v*(nx+r*q),ay*(1-v)+v*(ny-r*.13+.25*r*(1-q*q))];
   if(raising)g.haul.forEach((f,i)=>this.fish(nx+(f.x-g.x)*t*.74,ny-16+(f.y-526)*t*.49,37*t+9,f.gold,f.v>0,Math.sin(g.clock/55+i)*.27));
   const white='#fff7d4';
   this.stroke(c=>c.ellipse(nx,ny-r*.13,r,r*.25,0,0,2*PI),white,2.5);
   for(let i=-4;i<=4;i++){
    let q=i/4;const [px,py]=edge(q,1);
    this.stroke(c=>{c.moveTo(ax,ay);c.lineTo(px,py)},white,1.45);
    this.oval(px,py,3.5,3.5,cream)
   }
   for(let i=1;i<=3;i++)this.stroke(c=>{for(let j=0;j<=20;j++)c[j?'lineTo':'moveTo'](...edge(-1+j*.1,i/4))},white,1.5)
  }
  if(raising){
    const x=clamp(g.x,88,332);
    for(let i=0;i<12;i++){let k=g.elapsed/580,a=i*PI/6; if(k<1)this.oval(g.x+Math.cos(a)*k*94,525+Math.sin(a)*k*124,4*(1-k),4*(1-k),'#e0fff8')}
    let py=568-55*g.elapsed/1320;this.rect(x-68,py-26,136,55,26,'#004c60e6');
    this.txt(g.last?'+'+g.last+' 分':'空网啦',x,py,34,cream,125,900,1.15)
  }
  if(done){
    this.rect(32,353,356,232,30,'#fff5dbee');
    this.txt(g.points>=16?'大丰收！':g.points?'收网回家':'鱼儿溜走了',210,411,32,ink);
    this.txt(g.points+' 分',210,475,50,'#00675f',325,900,2);
    this.txt('三网合计  ·  最佳 '+best+' 分',210,544,19);
    this.key('cast','再来三网',37,640,346,71,cream,'#03404a',31)
  }else if(aim){
    this.rect(49,610,322,34,17,'#00546ee8');this.txt('网落下要半秒  ·  蓝鱼 1 分，金鱼 3 分',210,627,17,cream,304,700,.2);
    this.key('cast','点一下，撒网',30,655,360,68,cream,'#053846',32);
    this.hit('sea','点击海面撒网',0,270,420,378)
  }else this.txt(casting?'撒网！':g.haul.length?'捞到了 '+g.haul.length+' 条':'再往前一点',210,683,32,cream,380,900,1)
 }
}
if(typeof module!=='undefined')module.exports=Paint;

;
for(const id of ['boss','cats','net'])globalThis.Arcade[id]=api=>{
 const boss=id==='boss',cat=id==='cats',g=new (boss?Boss:cat?Cats:Net)(api.sound,api.rng);
 if(boss){g.reset(api.level);g.locked=api.challenge}
 let painter,active='',zone=[],endTime=0,finished=false,tries=0;
 if(!boss)g.stage=api.stage||0;
 if(cat)g.stars=0;
 let visibleAim;
 function roundRng(round,attempt){
   let s=((api.seed||1)^Math.imul(round+1,2654435761)^Math.imul(attempt+1,1262711))>>>0;
   return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 }
 if(cat){g.rand=roundRng(0,0);g.plan(0)}
 function finish(){
    if(finished)return;
    finished=true;
    if(boss){
     let caught=g.mode==='caught',detail=caught?(g.late?'松晚了，看到侧脸就松手':'按早了，等老板背过身再按'):g.pass?'躲过 '+g.dodged+' 次巡查 · 共 9 秒可摸鱼':'还差 '+((g.cfg.goal-Math.floor((g.got+.000001)/100)*100)/1000).toFixed(1)+' 秒 · 绿灯就按住';
     api.finish({score:Math.floor((g.got+.000001)/100),title:caught?'被老板抓到了':g.pass?'准点下班！':'摸鱼时间不够',detail,eligible:g.pass,next:g.pass&&g.d<2?g.d+1:null})
    }
    if(cat)api.finish({score:g.stars,title:g.stars===15?'五轮一眼看穿':'抓到五只小馋猫',detail:'一次猜中 3 星，重试每次减 1 星，保底 1 星'});
    if(id==='net')api.finish({score:g.points,title:g.points>=50?'网神出海！':g.points>=42?'金鱼满舱！':g.points>=30?'大丰收！':'收网回家',detail:'三网捞到 '+g.count+' 条鱼 · 最好一网 '+g.bestHaul+' 分'})
 }
 function step(dt){
   if(finished)return;
   g.step(dt*1000);

   if((boss&&g.final)||(!cat&&g.mode==='done')){
     endTime+=dt;finish()
   }
 }
 function draw(c){
   if(!painter)painter=new Paint(c,api.art);
   painter.c=c;if(id==='net'&&g.mode==='aim')visibleAim=g.aim;
   zone=painter.frame(id,g,boss?api.best()*100:api.best(),active,false)
 }
 function down(x,y){
   if(finished||endTime)return;
   let k=zone.find(q=>q.x<=x&&x<q.x+q.w&&q.y<=y&&y<q.y+q.h)?.k;
   if(boss){
    if(k?.startsWith('level')){g.reset(+k.at(-1));g.locked=api.challenge;api.level=g.d;api.sound('tick');return}
    if(y<84||y>687)return;
    api.start();active='hold';g.press();api.buzz(9)
   }else if(cat){
    if(!k||(g.mode==='answer'&&g.since<.29))return;
    if(k==='start'&&g.mode==='answer'&&g.right&&g.round===4){finish();return}
    api.start();
    if(k.startsWith('cat')){
      g.act(+k.at(-1));g.since=0;
      if(g.right){g.stars+=Math.max(1,3-tries);tries=0;api.buzz(18)}else {tries++;api.buzz(38)}
    }else{
      if(k==='start'&&g.mode==='answer')g.rand=roundRng(g.round+(g.right?1:0),tries);
      g.act(k)
    }
   }else if((k==='sea'||k==='cast')&&g.mode==='aim'){
    active=k;api.start();g.cast(visibleAim);api.buzz(17)
   }
 }
 function up(){active='';if(boss)g.release()}
 function key(k,on){
    if(!on){up();return}
    if(cat&&g.mode==='guess'){let i=letters.indexOf(k.toUpperCase());if(i>=0&&i<g.n)down(15+390/g.n*(i+.5),445);return}
    if(k===' '||k==='Enter')down(cat?270:210,665)
 }
 return {draw,step(dt){if(cat&&g.mode==='answer')g.since+=dt;step(dt)},down,up,pause:up,key,
  static(){return boss&&!g.live||cat&&(g.mode==='guess'||g.mode==='answer')},status(){return boss?(g.phase==='red'?'正面，别按':g.phase==='yellow'?'侧脸，松开':g.held?'摸鱼中':'背对，按住')+'，'+g.sec+' 秒':cat?'第 '+(g.round+1)+' 轮，'+(g.mode==='guess'?'选出藏鱼的小猫':g.mode==='answer'?'答案 '+letters[g.answer]:g.live?'换位中':'点击开始挑战'):'已撒 '+g.casts+' 网，'+g.points+' 分'}}
}

})();