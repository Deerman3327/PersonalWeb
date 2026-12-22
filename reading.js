(() => {
  'use strict';
  const $ = (selector,root=document) => root.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const query = $('.query');
  if (query) {
    query.hidden = false;
    const input = $('input',query), entries=all('.entry'), years=all('.year');
    const fold = s => s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
    const titles = entries.map(a => fold(a.textContent+a.dataset.extra));
    function filter() {
      const q = fold(input.value);
      let count=0;
      entries.forEach((a,i) => {
        a.hidden = !titles[i].includes(q);
        if (!a.hidden) count++;
      });
      for (const year of years) year.hidden = !$('.entry:not([hidden])',year);
      $('#tally').textContent = '共 '+count+' 篇';
      $('#empty').hidden = count !== 0;
    }
    input.addEventListener('input',filter);
    $('#empty button').addEventListener('click',()=>{input.value='';filter();input.focus()});
    window.addEventListener('pageshow',filter);
    filter();
    return;
  }
  const prose=$('.prose'), progress=$('.progress');
  if (!prose) return;
  const links=all('.rail a:not(.return)'), sections=links.map(el=>$(el.hash));
  let active=-1, ticking=false;
  function update() {
    ticking=false;
    const bottom=prose.getBoundingClientRect().bottom+scrollY;
    const fraction=Math.min(1,Math.max(0,scrollY/Math.max(1,bottom-innerHeight)));
    progress.style.transform='scaleX('+fraction+')';
    const index=sections.reduce((selected,h,i)=>h.getBoundingClientRect().top<Math.max(65,innerHeight*.21)?i:selected,-1);
    if(index!==active){
      links[active]?.removeAttribute('aria-current');
      active=index;
      links[active]?.setAttribute('aria-current','location');
    }
  }
  function schedule(){
    if(!ticking){ticking=true;requestAnimationFrame(update)}
  }
  ['scroll','resize','load','pageshow'].forEach(s=>window.addEventListener(s,schedule,{passive:true}));
  document.fonts?.ready.then(schedule);
  update();
  for(const a of all('.outline details a')){
    a.addEventListener('click',()=>{a.closest('details').open=false});
  }
  for (const link of all('.film')){
    link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      const id=link.dataset.bvid;
      if(!/^BV[a-zA-Z0-9]{10}$/.test(id)) return;
      e.preventDefault();
      const player=document.createElement('iframe');
      player.src='https://player.bilibili.com/player.html?bvid='+id+'&page=1&autoplay=0';
      player.title=link.dataset.label;
      player.allowFullscreen=true;
      player.referrerPolicy='strict-origin-when-cross-origin';
      link.replaceWith(player);
      player.focus({preventScroll:true});
    });
  }
  const dialog=$('#zoom');
  if(!dialog?.showModal) return;
  const canvas=$('.canvas',dialog), toggle=$('.enlarge',dialog);
  const image=new Image();
  canvas.append(image);
  function resize(big,x=.5,y=.5){
    canvas.classList.toggle('big',big);
    toggle.textContent=big?'还原':'放大';
    toggle.setAttribute('aria-pressed',String(big));
    canvas.scrollLeft=image.offsetWidth*x-canvas.clientWidth/2;
    canvas.scrollTop=image.offsetHeight*y-canvas.clientHeight/2;
  }
  for(const a of all('.plate')){
    a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
      e.preventDefault();
      image.alt=$('img',a).alt;
      image.src=a.href;
      dialog.showModal();
      resize(false);
    });
  }
  toggle.addEventListener('click',()=>resize(!canvas.classList.contains('big')));
  $('.dismiss',dialog).addEventListener('click',()=>dialog.close());
  canvas.addEventListener('click',e=>{
    if(e.target!==image){dialog.close();return}
    const rect=image.getBoundingClientRect();
    resize(!canvas.classList.contains('big'),(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);
  });
})();