(()=>{
'use strict';
const data=window.lineup,info=data.find(g=>g.id===window.gameId),id=info.id;
const $=x=>document.getElementById(x),canvas=$('field'),ctx=canvas.getContext('2d',{alpha:false}),frame=$('wrap'),panel=$('panel'),board=$('board'),hint=$('hint'),wait=$('wait');
const cap=(n,a,b)=>Math.min(b,Math.max(n,a)),art={},mode=['简单','普通','困难'];
const storage=k=>'deerman-arcade-3/'+k;
const read=(k,d)=>{try{let v=JSON.parse(localStorage.getItem(storage(k)));return v??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem(storage(k),JSON.stringify(v));return true}catch{return false}};
const format=n=>(id==='boss'||id==='half'?(n/10).toFixed(1):String(n))+' '+(info.unit||'分');
const newSeed=()=>1+Math.floor(Math.random()*2147483646);
function rng(init){let s=init;return ()=>{s=Math.imul(s,1664525)+1013904223>>>0;return s/4294967296}}
function localDay(){let now=new Date();return now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate()}
const court=id==='smash';
const stages={
 boss:[['实习期','3 次巡查 · 摸鱼 4.5 秒',45],['转正日','4 次巡查 · 摸鱼 6 秒',60],['突击检查','5 次巡查 · 摸鱼 7.2 秒',72]],
 smash:[['海风球场','小橘 · 高远球',0],['灯塔球场','阿栗 · 网前吊球',0],['海湾决赛','虎斑 · 跳杀反击',0]],
 cats:[['小鱼失踪','五轮找鱼 · 9 星',9],['四猫接力','四猫传鱼 · 12 星',12],['连环换手','高速传鱼 · 14 星',14]],
 net:[['浅湾','三网合计 30 分',30],['追浪','鱼群加速 · 38 分',38],['潮汐','潮水变速 · 42 分',42]],
 half:[['下午茶','不限重切 · 85 分',850],['加急单','每份可重切一次 · 93 分',930],['一刀定局','不能重切 · 97 分',970]],
 clean:[['轻擦水雾','擦亮四景 · 8 星',8],['镜像水珠','双刷寻水珠 · 10 星',10],['一笔星图','顺序连星 · 11 星',11]],
 gulp:[['初探浅海','长大后吞掉皇冠鲨',0],['逆流追逐','逆流中吞掉皇冠鲨',0],['深海突围','躲过鱼阵再吞鲨',0]],
 squish:[['追光独唱','跟随光点 · 60 分',60],['双人接唱','按序连点 · 70 分',70],['三重奏','一拍三音 · 80 分',80]]
}[id];
const progressKey='tour/'+id;
const route=read(progressKey,{});
let cleared=Number(route.mask)&7;
const stageName=i=>'第 '+(i+1)+' 关 · '+stages[i][0];
function paintTour(){
 const b=$('tour');
 b.replaceChildren();node('b',stageName(level),'',b);
 node('span',stages[level][1],'',b);
 node('strong','选关 ⌄','',b);
 b.setAttribute('aria-label',stageName(level)+'，'+stages[level][1]+'，点击选关');
}
function choose(){
 if(!game)return;
 const live=playing&&!finished;
 modal('选关');
 node('p',live?'继续游戏可保留本局，选关会重新开局':'三关都可以直接玩，通关进度保存在本机');
 stages.forEach(([name,task],i)=>{
   const btn=button('',()=>newGame({level:i,stageRun:true}),'route'+(level===i?' active':''));
   node('b',stageName(i),'',btn);node('span',task,'',btn);
   node('i',cleared&(1<<i)?'已通关':level===i?'当前':'挑战','',btn)
 });
 button(finished?'返回结算':live?'继续游戏':'返回游戏',()=>finished?result():go(),'minor')
}
$('tour').onclick=choose;
function saveTour(at){
 cleared|=Number(read(progressKey,{}).mask)&7;
 return put(progressKey,{mask:cleared,at})
}
function applyStage(i){
 level=i;paintTour();if(kind==='free')saveTour(level);
}
const pad=new Map();
if(court){
 for(const b of document.querySelectorAll('[data-act]')){
  b.oncontextmenu=e=>e.preventDefault();
  b.onpointerdown=e=>{
   if(!panel.hidden||finished||!game||e.button!==0)return;
   e.preventDefault();unlock();advanceInput(e);if(finished)return;
   b.setPointerCapture(e.pointerId);pad.set(e.pointerId,b);
   game.control(b.dataset.act,true);b.classList.add('on');draw()
  };
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{
   if(!pad.delete(e.pointerId))return;
   if([...pad.values()].includes(b))return;
   b.classList.remove('on');advanceInput(e);
   if(!finished&&panel.hidden)game.control(b.dataset.act,false)
  });
  b.onclick=e=>{if(e.detail===0&&game&&panel.hidden&&!finished){unlock();game.control(b.dataset.act,true);game.control(b.dataset.act,false)}}
 }
}

const args=new URLSearchParams(location.search);
const numeric=(key,min,max,fallback)=>{let v=args.get(key);if(!v||!/^\d{1,10}$/.test(v))return fallback;return Number(v)>=min&&Number(v)<=max?Number(v):fallback};
let seed=numeric('s',1,2147483647,null),target=seed?numeric('p',0,info.max,null):null,level=numeric('d',0,2,!seed&&[1,2].includes(route.at)?route.at:0),kind=seed?'friend':'free',game,last,raf=0,playing=false,opponent=null,finished=null,pressed=null,kbd=new Set(),toastId,stored=true,slow=0;
let muted=!!read('muted',false),audio,master;
function unlock(){
 if(muted)return;
 try{
  if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.connect(audio.destination)}
  master.gain.value=1;if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
function tone(freq,len=.1,wave='sine',vol=.09,to=freq,delay=0){
 if(!audio||muted||!master)return;
 try{
 let a=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime+delay;
 a.type=wave;a.frequency.setValueAtTime(freq,t);a.frequency.exponentialRampToValueAtTime(Math.max(1,to),t+len);
 v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(Math.max(.0001,vol),t+.009);v.gain.exponentialRampToValueAtTime(.00001,t+len+.03);
 a.connect(v);v.connect(master);a.start(t);a.stop(t+len+.05)
 }catch{}
}
const sound=n=>({press:[410,555],tick:[570],go:[510,831],miss:[300,192],win:[439,554,659,880],splash:[620,825,1060],pop:[450,730],smash:[186,271,570],perfect:[600,766,915,1200],warn:[760,635,500],end:[550,455],coin:[699,880]}[n]||[500]).forEach((f,i)=>tone(f,n==='tick'?.09:.205,n==='warn'||n==='smash'?'triangle':'sine',n==='tick'?.04:.107,f,i*.07));
const buzz=n=>{if(!muted&&navigator.vibrate)try{navigator.vibrate(Math.min(n,50))}catch{}};
function muteUI(){let b=$('mute');b.classList.toggle('muted',muted);b.setAttribute('aria-pressed',String(muted));b.title=muted?'打开声音':'关闭声音';b.setAttribute('aria-label',b.title)}
$('mute').onclick=()=>{muted=!muted;put('muted',muted);muteUI();if(master)master.gain.value=muted?0:1;if(!muted){unlock();sound('press')}};muteUI();
const scoreKey=()=>(court?'smash2':id)+'/'+level;
let memory={};
const historyList=()=>{let l=memory[scoreKey()]??read(scoreKey(),[]);return Array.isArray(l)?l.filter(v=>v&&Number.isInteger(v.score)&&v.score>=0&&v.score<=info.max&&Number.isFinite(v.at)).sort((a,b)=>b.score-a.score||b.at-a.at).slice(0,5):[]};
let high=0;
const marks=()=>info.levels?.[level]||info.marks;
function size(){
 const zone=$('zone'),a=zone.clientHeight-parseFloat(getComputedStyle(zone).paddingBottom);
 if(court){
  const w=Math.max(1,Math.floor(Math.min(zone.clientWidth,Math.max(1,a)*1000/520,1060))),h=w*.52;
  frame.style.width=w+'px';frame.style.height=h+'px';
  const px=Math.max(1000,Math.round(w*Math.min(devicePixelRatio||1,2.2)));
  if(canvas.width!==px){canvas.width=px;canvas.height=Math.round(px*.52)}
  ctx.setTransform(canvas.width/1000,0,0,canvas.height/520,0,0);
  if(game)draw();return
 }
 const w=Math.max(1,Math.floor(Math.min(a*420/748,zone.clientWidth,500))),h=w*748/420;
 frame.style.width=w+'px';frame.style.height=h+'px';
 const px=Math.max(420,Math.round(w*Math.min(devicePixelRatio||1,2.3)));
 if(canvas.width!==px){canvas.width=px;canvas.height=Math.round(px*748/420);ctx.setTransform(canvas.width/420,0,0,canvas.height/748,0,0)}
 if(game)draw();
}
function draw(){
 ctx.save();game.draw(ctx);ctx.restore();
 if(game.status){let s=game.status();if($('status').textContent!==s)$('status').textContent=s}
}
function run(t){
 raf=0;if(!panel.hidden||document.hidden||!game||finished)return;
 const now=performance.now();advance(now);
 if(!finished){
  const still=!!game.static?.();
  if(!still||slow===0)draw();
  slow=still?(slow+1)%12:0
 }
 if(!finished&&panel.hidden)raf=requestAnimationFrame(run)
}
function advance(now){
 if(finished||!game||!panel.hidden||document.hidden)return;
 let ms=Math.max(0,now-last);last=now;
 // One interval timeline for boss timing and landings. Physics advances in bounded substeps.
 if(now<0||!ms)return;
 if(['boss','net','half','cats'].includes(id))game.step(ms/1000);
 else{let delta=Math.min(.4,ms/1000);while(delta>1e-9&&!finished){const dt=Math.min(1/120,delta);game.step(dt);delta-=dt}}
}
// Judge a queued release or swing at input time, never rewinding a rendered frame.
function advanceInput(e){
 const now=performance.now(),stamp=e.timeStamp;
 const timed=id==='boss'||id==='smash';
 advance(timed&&Number.isFinite(stamp)&&stamp>0&&stamp<=now?Math.max(last,stamp):now)
}
function go(){
 panel.hidden=true;board.replaceChildren();if(document.activeElement?.tagName==="BUTTON")document.activeElement.blur();last=performance.now();
 canvas.removeAttribute('aria-hidden');
 if(raf)cancelAnimationFrame(raf);raf=0;if(!finished&&!document.hidden)raf=requestAnimationFrame(run);
}
function newGame(opt={}){
 cancelInput();finished=null;playing=false;slow=0;
 opponent=opt.opponent;kind=opt.kind||'free';applyStage(opt.level??level);seed=opt.seed||newSeed();target=opt.target??null;
 high=historyList()[0]?.score||0;
 const challenge=kind!=='free';hint.hidden=!challenge;
 if(challenge)hint.textContent=({friend:'同局挑战',daily:'今日挑战',pair:'换人挑战',rival:opponent||'下班联赛',retry:'同局再战'}[kind]||'同局挑战')+(id==='boss'?' · '+mode[level]:'')+(target==null?'':' · 目标 '+format(target));
 const api={art,seed,rng:rng(seed),canvas(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c},best:()=>high,get stage(){return level},get level(){return level},set level(v){applyStage(v);high=historyList()[0]?.score||0},challenge:challenge||(id==='squish'&&(!!opt.stageRun||!!level||args.has('d'))),sound,tone,buzz,start(){playing=true},finish};
 game=Arcade[id](api);wait.hidden=true;size();go()
}
function cancelInput(){
 for(const b of pad.values()){b.classList.remove('on');game?.control?.(b.dataset.act,false)}
 pad.clear();
 if(pressed!=null){pressed=null;game?.up?.(undefined,undefined,true)}
 if(kbd.size){for(let key of kbd)game?.key?.(key,false);kbd.clear()}
}
function modal(title){
 panel.hidden=false;if(raf)cancelAnimationFrame(raf);raf=0;
 cancelInput();game?.pause?.();
 canvas.setAttribute('aria-hidden','true');board.replaceChildren();node('h2',title);board.scrollTop=0;
 board.focus({preventScroll:true})
}
function node(tag,s='',cls='',parent=board){
 const n=document.createElement(tag);n.textContent=s;n.className=cls;parent.appendChild(n);return n
}
function button(text,fn,cls='',parent=board){
 let b=node('button',text,'btn '+cls,parent);
 b.onclick=()=>{unlock();fn()};return b
}
function say(text){
 const box=$('toast');box.hidden=false;box.textContent=text;clearTimeout(toastId);toastId=setTimeout(()=>box.hidden=true,2200)
}
async function copy(){
 const url=new URL(location.href);url.hash='';url.search='';url.searchParams.set('s',seed);
 if(finished?.eligible!==false)url.searchParams.set('p',finished.score);
 url.searchParams.set('d',level);
 try{await navigator.clipboard.writeText(url.href);say('同局链接已复制，发给朋友试试')}catch{
 const f=document.createElement('textarea');f.style.cssText='position:fixed;top:0;opacity:0';f.value=url.href;document.body.appendChild(f);f.focus();f.select();
 let copied=false;try{copied=document.execCommand('copy')}catch{}f.remove();if(copied)say('同局链接已复制');else prompt('复制这条同局链接',url.href)
 }
}
function finish(o){
 if(finished)return;
 let score=cap(Math.round(o.score)||0,0,info.max),list=historyList();
 const prev=list[0]?.score??null,eligible=o.eligible!==false;
 const pass=id==='boss'?eligible:court||id==='gulp'?!!o.won:score>=stages[level][2];
 if(pass){cleared|=1<<level;saveTour(kind==='free'?level:read(progressKey,{}).at)}
 finished={...o,score,prev,eligible,pass,next:pass&&level<2?level+1:null};
 if(eligible){
  list.unshift({score,at:Date.now(),seed});list.sort((a,b)=>b.score-a.score||b.at-a.at);list=list.slice(0,5);
  memory[scoreKey()]=list;stored=put(scoreKey(),list);high=list[0].score
 }
 result()
}
function result(){
 const {score,title,detail,eligible,prev,next}=finished;
 modal(title);
 node('p',stageName(level)+(finished.pass?(cleared===7?' · 三关全通！':' · 过关！'):' · 未过关'),'accent');
 if(!finished.pass&&stages[level][2]&&id!=='boss')node('p','还差 '+format(stages[level][2]-score)+' 过关');
 if(next!=null)button('下一关 · '+stages[next][0],()=>newGame({level:next,stageRun:true}));
 node('strong',format(score),'score');node('p',detail);
 if(target!==null)node('p',!eligible?'这次未过关，挑战目标 '+format(target):score===target?'打成平手！':score>target?'超过目标 '+format(score-target):'还差 '+format(target-score)+' 追平','accent');
 if(!eligible)node('p','躲到最后并达到目标，才能上榜','stat');
 else if(prev!==null&&score>prev)node('p','个人新高 · 比上次最佳多 '+format(score-prev),'accent');
 else node('p',(id==='boss'?mode[level]+' · ':'')+(stored?'个人最佳 ':'本次最佳 ')+format(high));
 if(eligible){
  const row=node('div','','path');node('i','','',row).style.width=Math.min(100,score/marks()[2]*100)+'%';
  const labels=node('div','','row');marks().forEach((x,i)=>node(score>=x?'b':'span',['铜','银','金'][i]+' '+format(x),'',labels));
 }

 if(eligible){
   const place=opponents().filter(o=>o.value>score).length+1;
   const r=opponents()[place-2];
   node('p',r?'角色赛第 '+place+' 名 · 还差 '+format(r.value-score)+' 追平'+r.name:score===opponents()[0].value?'并列角色赛第 1 名！':'超过所有角色目标！','target')
 }
 const pair=node('div','','pair');
 button(kind==='free'?'再来一局':'再战同局',()=>kind==='free'?newGame({stageRun:id==='squish'}):newGame({kind,seed,level,target,opponent}),next!=null?'minor':'',pair);
 button('复制同局链接',copy,'minor',pair);
 const p=node('div','','pair');
 if(eligible)button('换人比一局',()=>newGame({seed,level,target:score,kind:'pair'}),'ghost',p);
 button('选关',choose,'ghost',p);button('换个游戏',()=>location.assign('/games/'),'ghost',p)
}
function opponents(){
 const chars=[
   ['boss','王老板'],['smash','猫教练'],['clean','小白糖'],['cats','橘子'],['net','海鸥船长'],['gulp','泡泡鱼'],['squish','糯米团'],['half','小黑']
 ];
 const values={
   boss:[[86,77,68,57,45],[87,81,75,69,60],[89,85,82,77,72]][level],
   smash:[610,520,465,215,105],cats:[15,13,11,9,6],net:[50,45,40,35,28],gulp:[1350,1200,960,610,320],
   clean:[12,10,8,6,4],squish:[100,88,75,60,40],half:[993,978,950,910,860]
 }[id];
 return values.map((value,i)=>{let [pic,name]=chars[(chars.findIndex(v=>v[0]===id)+i*3)%chars.length];return {value,pic,name}})
}
function records(){
 if(!game)return;
 const live=playing&&!finished;
 modal('第 '+(level+1)+' 关 · 下班联赛');
 const list=historyList(),players=opponents();
 if(list.length)players.push({me:true,name:'你',value:list[0].score});
 players.sort((a,b)=>b.value-a.value||Number(!!b.me)-Number(!!a.me));
 node('p',live?'本局已暂停，点对手可另开一局':'选一个游戏角色，挑战它的目标分');
 let previous,rank=0;
 for(const [i,q] of players.entries()){
   if(q.value!==previous)rank=i+1;previous=q.value;
   const row=node(q.me?'div':'button','','best'+(q.me?' mine':''));node('span',rank,'standing',row);
   if(!q.me){
     const pic=node('img','','face',row);pic.src='../cover/'+q.pic+'.webp';pic.alt='';
     row.onclick=()=>{unlock();newGame({kind:'rival',level,opponent:q.name,target:q.value,seed:localDay()})};
     row.setAttribute('aria-label','挑战'+q.name+'，目标 '+format(q.value))
   }else node('span','你','face me',row);
   node('span',q.me?'个人最佳':q.name,'',row);node('b',format(q.value),'',row);node('span',q.me?'★':'›','arrow',row)
 }
 if(!list.length)node('p',id==='boss'?'成功下班，就能上榜':'完成第一局，看看你排第几','accent');
 if(!stored)node('p','浏览器无法保存，成绩会在离开后消失');
 button(finished?'返回结算':playing?'继续游戏':'回到游戏',()=>finished?result():go());
 button(live?'结束本局，玩今日挑战':'玩今日挑战',()=>newGame({kind:'daily',seed:localDay(),level}),'minor')
}
function pause(){
 if(!game)return;
 if(!panel.hidden){if(finished)result();else go();return}
 modal(playing?'已暂停':info.title);node('p',info.help);
 if(target!==null)node('p','本局目标 '+format(target),'accent');
 button(playing?'继续游戏':'回到游戏',go);
 button(kind==='free'?'重新开局':'重开同局',()=>kind==='free'?newGame({stageRun:id==='squish'}):newGame({kind,seed,level,target,opponent}),'minor');if(kind!=='free')button('退出挑战',()=>newGame(),'ghost');button('下班联赛',records,'ghost')
}
$('pause').onclick=pause;$('rank').onclick=records;
const xy=e=>{const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*420/b.width,(e.clientY-b.top)*748/b.height]};
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||pressed!==null||!panel.hidden||finished||!game)return;
 e.preventDefault();unlock();advanceInput(e);if(finished)return;
 pressed=e.pointerId;canvas.setPointerCapture(e.pointerId);game.down(...xy(e));if(!finished)draw()
});
canvas.addEventListener('pointermove',e=>{if(pressed===e.pointerId&&panel.hidden&&!finished){game.move?.(...xy(e))}});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{
 if(e.pointerId!==pressed)return;
 pressed=null;advanceInput(e);if(!finished&&panel.hidden){game.up?.(...xy(e),ev!=='pointerup');draw()}
});
canvas.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||!game||e.repeat)return;
 if(e.key==='Escape'){pause();return}
 if(!panel.hidden||finished||!game.key||!/^( |Enter|Arrow(Left|Right|Up|Down)|[1-4abcdABCDwjkWJK])$/.test(e.key)||(e.target.closest('button,a')&&(!court||e.key==='Enter'||e.key===' ')))return;
 e.preventDefault();unlock();advanceInput(e);if(finished)return;
 kbd.add(e.key);game.key(e.key,true);if(!finished)draw()
});
document.addEventListener('keyup',e=>{if(kbd.delete(e.key)){advanceInput(e);if(!finished&&panel.hidden)game.key(e.key,false)}});
function hide(){if(game&&panel.hidden&&playing&&!finished)pause()}
window.addEventListener('blur',hide);document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else if(game&&panel.hidden)go()});window.addEventListener('resize',size);
Promise.all(info.art.map(name=>new Promise((ok,no)=>{
 const img=new Image();img.onload=()=>{art[name]=img;ok()};img.onerror=no;img.src=(id==='half'?'art/':'../pictures/')+name+'.webp'
}))).then(()=>{newGame({seed,target,level,kind})}).catch(e=>{console.error(e);wait.hidden=false;wait.textContent='游戏加载失败';button('重新加载',()=>location.reload(),'',wait)});
})();
