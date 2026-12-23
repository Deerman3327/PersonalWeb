(function(){
'use strict';
const canvas=document.getElementById('scene'), ctx=canvas.getContext('2d',{alpha:false});
const alt=document.getElementById('alt');
const action=document.getElementById('action'), live=document.getElementById('status'),status=document.getElementById('loading');
const {Bakery}=BakeryGame,{layout,draw,cloth}=BakeryPaint;
const art={}, key='one-slice-session-2';
let saved;try{saved=JSON.parse(sessionStorage.getItem(key))}catch(_){}
const game=new Bakery(CakeAtlas,saved);
let stage,frame,clock,lastReverse,lastPos,down=null,audio,loaded=false,lastTap=-1000,dirty=true;
let width,height,dpr;
let quiet=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const persist=()=>{try{sessionStorage.setItem(key,JSON.stringify(game.snapshot()))}catch(_){}};
function resize(){
  width=canvas.clientWidth||innerWidth;height=canvas.clientHeight||innerHeight;
  dpr=Math.min(2.5,devicePixelRatio||1,2600/Math.max(width,height));
  canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const s=getComputedStyle(document.getElementById('safe'));
  stage=layout(width,height,{left:parseFloat(s.paddingLeft),right:parseFloat(s.paddingRight),
    top:parseFloat(s.paddingTop),bottom:parseFloat(s.paddingBottom)});
  positionButtons();
  if(loaded){cloth(ctx,art,width,height,stage.k);dirty=true;render()}
}
function positionButtons(){
 const {x,y,k}=stage;
 for(const [btn,cx,w] of [[action,game.alt?339:240,game.alt?180:338],[alt,141,180]]){
   Object.assign(btn.style,{left:x+(cx-w/2)*k+'px',top:y+830*k+'px',width:w*k+'px',height:105*k+'px'})
 }
}
function sound(kind){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    if(!audio)audio=new AC();if(audio.state==='suspended')audio.resume().catch(()=>{});
    const notes=kind==='receipt'?[523,659,784,1046]:kind==='next'?[659]:kind==='perfect'?[698,880,1046,1397]:kind==='improve'?[587,740,880]:kind==='oops'?[440,294]:[494,659];
    const t=audio.currentTime;
    notes.forEach((f,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),a=t+i*.085;
      o.type='sine';o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f*1.014,a+.075);
      g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.072,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+.22);
      o.connect(g);g.connect(audio.destination);o.start(a);o.stop(a+.225);
    });
  }catch(_){}
}
function describe(){
  alt.hidden=!game.alt;alt.setAttribute('aria-label',game.alt);positionButtons();
  live.textContent=game.label+(game.mode==='result'&&!game.peer?'。'+game.guide:'');
  action.setAttribute('aria-label',game.cta);syncButtons();
}
function syncButtons(){
 const locked=!game.ready;
 if(action.disabled!==locked)action.disabled=locked;
 if(alt.disabled!==locked)alt.disabled=locked;
}
function render(){
 if(!loaded)return;
 const {x,y,k}=stage;
 if(dirty){ctx.save();ctx.beginPath();ctx.rect(Math.floor(x)-3,Math.floor(y)-3,Math.ceil(480*k)+7,Math.ceil(960*k)+7);ctx.clip();
   cloth(ctx,art,width,height,k);ctx.restore();draw(ctx,art,CakeAtlas,game,stage,{quiet,press:down?.which});
   lastReverse=game.phase>1;lastPos=game.marker;dirty=false;
 }
}
function tick(now){
 if(document.hidden){frame=null;return}
 if(!down)game.advance(clock!=null?Math.min(65,Math.max(0,now-clock)):0);clock=now;
 syncButtons();dirty=dirty||game.mode==='aim'||game.ms<825||(!quiet&&game.ms<2600);
 render();
 if(game.mode==='aim'||game.ms<2700)frame=requestAnimationFrame(tick);else frame=null
}
function run(){if(frame==null&&!document.hidden){clock=null;frame=requestAnimationFrame(tick)}}
function activate(marker,which='main',reverse=lastReverse){
 if(!loaded||document.hidden||!game.ready||performance.now()-lastTap<135)return;
 if(which==='alt'?game.alternate():game.tap(marker,reverse)){
   lastTap=performance.now();clock=null;
   sound(game.mode==='result'?(game.current.diff<=10?'perfect':game.improved?'improve':game.current.diff>180?'oops':'cut'):game.mode==='receipt'?'receipt':'next');
   describe();persist();dirty=true;render();run();
 }
}
function inTarget(e){
 if(!game.ready)return "";
 const px=(e.clientX-stage.x)/stage.k,py=(e.clientY-stage.y)/stage.k;
 if(game.mode==='aim'&&Math.hypot(px-240,py-591)<=224)return 'main';
 if(py<827||py>941)return '';
 if(game.alt)return px>=49&&px<=233?'alt':px>=247&&px<=431?'main':'';
 return px>=69&&px<=411?'main':'';
}
function detach(){down=null;dirty=true;render()}
window.addEventListener('pointerdown',e=>{
  if(!loaded||!e.isPrimary||e.button!==0||!inTarget(e))return;
  down={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,which:inTarget(e),marker:lastPos,reverse:lastReverse};
  dirty=true;render()
});
window.addEventListener('pointermove',e=>{
 if(!loaded)return;
 if(e.pointerType==='mouse')canvas.style.cursor=inTarget(e)?'pointer':'default';
 if(down&&e.pointerId===down.id&&Math.hypot(down.x-e.clientX,down.y-e.clientY)>14)detach()
});
window.addEventListener('pointercancel',detach);
window.addEventListener('pointerup',e=>{
 if(!down||e.pointerId!==down.id)return;
 const prev=down;detach();
 if(e.timeStamp-prev.t<480&&inTarget(e)===prev.which&&Math.hypot(prev.x-e.clientX,prev.y-e.clientY)<=14)activate(prev.marker,prev.which,prev.reverse)
});
alt.addEventListener('click',e=>{if(e.detail===0||!window.PointerEvent)activate(lastPos,'alt')});
action.addEventListener('click',e=>{if(e.detail===0||!window.PointerEvent)activate(lastPos)});
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){location.assign('/games/');return}
 if(document.activeElement?.tagName==='A')return;
 if((e.key===' '||e.key==='Enter')&&document.activeElement!==action&&document.activeElement!==alt&&!e.repeat){e.preventDefault();activate(lastPos)}
});
window.addEventListener('resize',resize);
function pause(){if(!loaded)return;detach();persist();clock=null;if(frame!=null)cancelAnimationFrame(frame);frame=null;}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(loaded){resize();run()}});
window.addEventListener('pagehide',pause);
window.addEventListener('pageshow',()=>{if(loaded){resize();run()}});
window.addEventListener('blur',()=>{if(loaded)detach()});
Promise.all(['cat','food','plate','cloth'].map(name=>new Promise((ok,no)=>{
 const img=new Image();img.onload=()=>{art[name]=img;ok()};img.onerror=no;img.src='art/'+name+'.webp';
}))).then(()=>{
 loaded=true;resize();describe();status.hidden=true;run();
}).catch(()=>{status.textContent='点心还没出炉，刷新再试一次。'});
})();
