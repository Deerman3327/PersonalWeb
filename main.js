(() => {
  'use strict';
  const $ = (s, root=document) => root.querySelector(s);
  const all = (s, root=document) => Array.from(root.querySelectorAll(s));
  const cards=all('.postcard'), sound=$('#sound');
  const feedback = $('#feedback');
  let statusTimer;
  function toast(text) {
    clearTimeout(statusTimer);
    feedback.textContent = text;
    feedback.classList.add('live');
    statusTimer = setTimeout(() => feedback.classList.remove('live'), 2300);
  }

  let sceneIndex=0, soundRequested=false;
  const labels=['SHANTOU','SHENZHEN','SWIMMING'];
  function flip(card,on){
    card.setAttribute('aria-pressed',String(on));
    if(!card.hidden) $('.turn-card span').textContent=on?'翻回正面':'翻到背面';
    const message=$('.reverse span',card).textContent;
    card.setAttribute('aria-label',card.dataset.label+'，'+(on?message+' 翻回正面':'翻看背面'));
    $('.reverse',card).setAttribute('aria-hidden',String(!on));
    $('.front',card).setAttribute('aria-hidden',String(on));
  }
  function switchTo(index) {
    sceneIndex=(index+cards.length)%cards.length;
    const focused=cards.includes(document.activeElement);
    cards.forEach((card,i)=>{
      card.hidden=i!==sceneIndex;
      flip(card,false);
    });
    if(focused) cards[sceneIndex].focus({preventScroll:true});
    $('.count').textContent='0'+(sceneIndex+1);
    $('.place').textContent=cards[sceneIndex].dataset.label;
    $('#location').textContent=labels[sceneIndex];
    window.DeerSound?.scene(sceneIndex);
  }
  $('.next').addEventListener('click',()=>switchTo(sceneIndex+1));
  $('.prev').addEventListener('click',()=>switchTo(sceneIndex-1));
  $('.postbox').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      switchTo(sceneIndex+(e.key==='ArrowRight'?1:-1));
    }
  });
  $('.turn-card').addEventListener('click',()=>{
    const card=cards[sceneIndex];
    flip(card,card.getAttribute('aria-pressed')!=='true');
  });
  all('.place-link').forEach(btn=>btn.addEventListener('click',()=>{
    const target=Number(btn.dataset.card);
    const open=target!==sceneIndex || cards[target].getAttribute('aria-pressed')!=='true';
    if(target!==sceneIndex) switchTo(target);
    flip(cards[target],open);
    cards[target].focus({preventScroll:true});
    $('.postbox').scrollIntoView({block:'nearest'});
  }));
  let initial=null, lastSwipe=-500;
  cards.forEach(card=>{
    card.title='点击翻面';
    card.addEventListener('click',()=>{
      if(performance.now()-lastSwipe>350)flip(card,card.getAttribute('aria-pressed')!=='true');
    });
    card.addEventListener('touchstart',e=>{
      initial=e.touches.length===1?e.touches[0]:null;
    },{passive:true});
    card.addEventListener('touchend',e=>{
      if(!initial)return;
      const dx=e.changedTouches[0].clientX-initial.clientX;
      const dy=e.changedTouches[0].clientY-initial.clientY;
      if(Math.abs(dx)>45 && Math.abs(dx)>1.6*Math.abs(dy)){
        lastSwipe=performance.now();
        switchTo(sceneIndex-Math.sign(dx));
      }
      initial=null;
    },{passive:true});
    card.addEventListener('touchcancel',()=>initial=null);
  });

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

  function goToAlias(){
    const key=location.hash.slice(1);
    if(['now','builds'].includes(key)) $('#work').scrollIntoView();
    if(key==='timeline') $('.bio details').open=true;
    if(['timeline','travel','tags','summary'].includes(key)) $('#about').scrollIntoView();
  }
  goToAlias();
  window.addEventListener('hashchange',goToAlias);
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented || e.isComposing || e.altKey)return;
    if(((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')||e.key==='/'){
      e.preventDefault();
      location.assign('/writing/#search');
    }
  });
  all('.wechat').forEach(button=>button.addEventListener('click',async()=>{
    const field=$('#copy span');
    try{await navigator.clipboard.writeText(field.textContent);toast('微信号 '+field.textContent+' 已复制')}
    catch{
      const range=document.createRange(); range.selectNodeContents(field);
      const selection=window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      toast('微信号 '+field.textContent+'，请手动复制');
    }
  }));
})();
