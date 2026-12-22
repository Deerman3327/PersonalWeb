(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const all = (s, root=document) => Array.from(root.querySelectorAll(s));
  const cover = $('#home'), menu = $('.menu'), nav = $('#nav'), reader = $('#reader');
  const feedback = $('#feedback');
  let statusTimer;
  function toast(text) {
    clearTimeout(statusTimer);
    feedback.textContent = text;
    feedback.classList.add('live');
    statusTimer = setTimeout(() => feedback.classList.remove('live'), 2300);
  }
  const clock = $('#local');
  const clockFormat = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Shanghai',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  function tick() { clock.textContent = clockFormat.format(Date.now()); }
  tick(); setInterval(tick,1000);

  function setNav(open) {
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'关闭导航':'打开导航');
    nav.classList.toggle('on',open);
  }
  menu.addEventListener('click',()=>setNav(!nav.classList.contains('on')));
  document.addEventListener('click',e=>{if(!menu.contains(e.target)) setNav(false)});
  $('header').addEventListener('focusout',e=>{if(!e.currentTarget.contains(e.relatedTarget)) setNav(false)});

  const sound = $('#sound'), prints = all('.print'), lines = all('.lede p');
  const names = ['山野','鹏城','潮汐'];
  let sceneIndex=0, soundRequested=false;
  function switchTo(n){
    sceneIndex=(n+prints.length)%prints.length;
    cover.dataset.scene=sceneIndex;
    prints.forEach((img,i)=>{
      img.classList.toggle('shown',i===sceneIndex);
      lines[i].hidden=i!==sceneIndex;
    });
    $('.count').textContent='0'+(sceneIndex+1)+' / 03';
    $('.place').textContent=names[sceneIndex];
    window.DeerSound?.scene(sceneIndex);
  }
  $('.next').addEventListener('click',()=>switchTo(sceneIndex+1));
  $('.prev').addEventListener('click',()=>switchTo(sceneIndex-1));
  document.addEventListener('keydown',e=>{
    if (reader.open || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key==='Escape' && nav.classList.contains('on')) {setNav(false);menu.focus()}
    if(cover.getBoundingClientRect().bottom < innerHeight*.45) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();switchTo(sceneIndex+(e.key==='ArrowRight'?1:-1));
    }
  });
  let start;
  cover.addEventListener('touchstart',e=>{
    start=e.touches.length===1 && !e.target.closest('button,a,header') ? e.touches[0] : null;
  },{passive:true});
  cover.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>48 && Math.abs(dx)>1.6*Math.abs(dy)) switchTo(sceneIndex+Math.sign(-dx));
    start=null;
  },{passive:true});
  cover.addEventListener('touchcancel',()=>start=null);

  let soundVersion=0;
  async function setSound(on) {
    const v=++soundVersion;
    soundRequested=on;
    if (!on) window.DeerSound?.stop();
    const ok=on && await window.DeerSound?.start(sceneIndex);
    if (v!==soundVersion) return;
    if (on && !ok) toast('暂时无法开启声音，请检查浏览器设置');
    soundRequested=Boolean(ok);
    sound.setAttribute('aria-pressed',String(soundRequested));
    sound.title=soundRequested?'关闭环境声':'开启环境声';
  }
  sound.addEventListener('click',()=>setSound(!soundRequested));
  document.addEventListener('visibilitychange',()=>{ if(document.hidden && soundRequested) setSound(false) });
  window.addEventListener('pagehide',()=>setSound(false));

  // Every bird has its own banking angle and wing cycle. The group follows the pointer gently.
  const canvas=$('#flock'), ctx=canvas.getContext('2d');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const birds=[[.27,.28,1.08,-.22,2],[.53,.39,.94,.18,4],[.17,.54,.8,-.13,1],[.74,.51,.73,.33,3],[.44,.71,.87,-.33,6]];
  let w=0,h=0,near=true,frame=0,tx=0,ty=0,x=0,y=0,last=0;
  function draw(t){
    ctx.clearRect(0,0,w,h);
    x+=(tx-x)*.055;y+=(ty-y)*.055;
    for (const [u,v,size,angle,phase] of birds){
      const b=t*.00043+phase;
      const spread=motion.matches ? .38 : .36+Math.sin(t*(.0034+phase*.00015)+phase)*.26;
      const scale=w*size*.072;
      ctx.save();
      ctx.translate(w*(u+Math.sin(b)*.042+x),h*(v+Math.sin(b*1.21)*.04+y));
      ctx.rotate(angle+.14*Math.cos(b));
      ctx.scale(scale,scale);
      ctx.fillStyle='#373026';
      ctx.beginPath();ctx.moveTo(0,-.03);
      ctx.quadraticCurveTo(-.43,-spread-.1,-1,-spread);
      ctx.bezierCurveTo(-.77,-spread+.09,-.32,-.07,-.09,.14);
      ctx.lineTo(-.22,.25);ctx.lineTo(.11,.2);ctx.lineTo(.17,.09);
      ctx.quadraticCurveTo(.46,-spread+.15,1,-spread*.94);
      ctx.quadraticCurveTo(.47,-spread-.18,.04,-.03);
      ctx.lineTo(.01,-.1);ctx.fill();ctx.restore();
    }
  }
  function loop(t){
    if(t-last>=32) {draw(t);last=t}
    frame=requestAnimationFrame(loop);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    if(!ctx || document.hidden || !near) return;
    const d=Math.min(3,devicePixelRatio||1);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
    draw(0);
    if(!motion.matches)frame=requestAnimationFrame(loop);
  }
  cover.addEventListener('pointermove',e=>{
    if(motion.matches||e.pointerType!=='mouse')return;
    tx=(e.clientX/innerWidth-.5)*.115;ty=(e.clientY/innerHeight-.5)*.16;
  });
  cover.addEventListener('pointerleave',()=>{tx=ty=0});
  new IntersectionObserver(([entry])=>{near=entry.isIntersecting;refresh()}).observe(cover);
  new ResizeObserver(refresh).observe(canvas);
  motion.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);

  const items=all('.item'), art=all('.gallery img'), projects=all('template');
  function select(index){
    items.forEach((item,n)=>{
      const selected=n===index;
      item.classList.toggle('opened',selected);
      $('.pick',item).setAttribute('aria-expanded',String(selected));
      $('.desc',item).inert=!selected;
      art[n].classList.toggle('shown',selected);
    });
  }
  items.forEach((item,i)=>{
    $('.pick',item).addEventListener('click',()=>{
      if(item.classList.contains('opened')) return openReader(i);
      select(i);
    });
    $('.text-link',item).addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      e.preventDefault();openReader(i);
    });
  });
  let lastFocus, reading=0;
  function showPage(index) {
    reading=index;
    const next=(index+1)%items.length;
    const title=n=>$('.pick span:nth-child(2)',items[n]).firstChild.textContent;
    $('#readingTitle').textContent=title(index);
    $('#folio').textContent='0'+(index+1)+' / 03';
    $('#pages').replaceChildren(projects[index].content.cloneNode(true));
    $('.advance').textContent='下一篇  ·  '+title(next)+'  →';
    if(!reader.open) reader.showModal();
    reader.scrollTop=0;
    $('.close').focus({preventScroll:true});
  }
  function openReader(i) {
    lastFocus=document.activeElement;
    history.pushState({caseStudy:true},'','#'+projects[i].id);
    showPage(i);
  }
  function syncRoute(){
    const id=location.hash.slice(1);
    const i=projects.findIndex(t=>t.id===id);
    if (i>=0) {select(i);showPage(i)}
    else if(reader.open) reader.close();
    const aliases={builds:'work',connect:'connect',timeline:'about',travel:'about',now:'about',tags:'about',summary:'about'};
    if(aliases[id]) document.getElementById(aliases[id]).scrollIntoView();
  }
  function dismiss() {
    if(history.state?.caseStudy) history.back();
    else {history.replaceState(null,'','#work');reader.close();$('#work').scrollIntoView()}
  }
  $('.advance').addEventListener('click',()=>{
    const i=(reading+1)%projects.length;
    history.replaceState(history.state,'','#'+projects[i].id);
    select(i);
    lastFocus=$('.pick',items[i]);
    showPage(i);
  });
  $('#pages').addEventListener('click',e=>{
    const button=e.target.closest('.switches button');
    if(!button)return;
    const examples=all('.example p',reader);
    all('.switches button',reader).forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(b===button));
      examples[i].hidden=b!==button;
    });
  });
  reader.addEventListener('close',()=>{lastFocus?.focus({preventScroll:true})});
  reader.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  $('.close').addEventListener('click',dismiss);
  reader.addEventListener('click',e=>{
    if(e.target!==reader)return;
    const box=reader.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dismiss();
  });
  window.addEventListener('hashchange',syncRoute);
  syncRoute();
  $('#copy').addEventListener('click',async()=>{
    const field=$('#copy span');
    try{await navigator.clipboard.writeText(field.textContent);toast('微信号已复制')}
    catch{
      const range=document.createRange(); range.selectNodeContents(field);
      const selection=window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      toast('微信号已选中，请手动复制');
    }
  });
})();
