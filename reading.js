(() => {
  'use strict';
  const $ = (selector,root=document) => root.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const query = $('.query');
  document.addEventListener('keydown',e=>{
    if (e.defaultPrevented || e.altKey || e.isComposing || document.querySelector('dialog[open]'))return;
    if(((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') ||
       (e.key==='/' && !e.target.matches('input,textarea,[contenteditable]'))){
      e.preventDefault();
      if(query){const field=$('input',query);field.focus();field.select()}
      else location.assign('/writing/#search');
    }
  });
  if (query) {
    const input=$('input',query), entries=all('.entry');
    const views=all('[data-view]'), years=all('.chronological'), series=all('.series');
    const lists={time:$('.time-list'),series:$('.series-list')};
    // Preserve the initial publication order, including articles published on the same day.
    const byTime=years.map(group=>[group,Array.from(group.querySelectorAll('.entry'))]);
    const bySeries=series.map(group=>[group,entries
      .filter(entry=>'series-'+entry.dataset.series===group.id)
      .sort((a,b)=>Number(a.dataset.sequence)-Number(b.dataset.sequence))]);
    let groups=years, view='time';
    function arrange(next){
      if(view!==next){
        lists[view].hidden=true;
        const layout=next==='series'?bySeries:byTime;
        for(const [section,items] of layout)section.lastElementChild.append(...items);
        groups=next==='series'?series:years;
        lists[next].hidden=false;
        view=next;
      }
      for(const button of views)button.setAttribute('aria-pressed',String(button.dataset.view===view));
    }
    const filters=$('.filters'), links=all('[data-topic]');
    const fold=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'');
    const titles=entries.map(a=>fold(a.textContent+a.dataset.extra));
    const cats=entries.map(a=>a.dataset.tags.split(' '));
    let topic='all', passages=null, loading=false;
    const paths=entries.map(a=>a.pathname);
    // Full text is lazy-loaded only after visitors start using the search field.
    async function loadPassages(){
      if(loading || passages)return;
      loading=true;
      try{
        const response=await fetch('/writing/words.json');
        if(!response.ok)throw new Error('Missing search index');
        const raw=await response.json();
        passages=paths.map(path=>(raw[path]||[]).map(([id,text])=>({id,text,normal:fold(text)})));
      }catch{
        input.placeholder='搜索标题或主题';
        input.setAttribute('aria-label',input.placeholder);
        passages=entries.map(()=>[]);
      }finally{
        loading=false;
        if(input.value)filter();
      }
    }
    function preview(a,hit,q){
      const line=document.createElement('span');
      line.className='matched';
      const pos=hit.normal.indexOf(q);
      const chars=Array.from(hit.text);
      let left=0,right=0,len=0;
      for(let i=0;i<chars.length;i++){
        len+=fold(chars[i]).length;
        if(len<=pos)left=i+1;
        right=i+1;
        if(len>=pos+q.length)break;
      }
      const start=Math.max(0,left-16),end=Math.min(chars.length,right+25);
      const mark=document.createElement('mark');
      mark.textContent=chars.slice(left,right).join('');
      line.append((start?'…':'')+chars.slice(start,left).join(''),mark,
        chars.slice(right,end).join('')+(end<chars.length?'…':''));
      a.append(line);
    }
    function filter(animate=false){
      const q=fold(input.value);
      let count=0;
      if(q && !passages) loadPassages();
      entries.forEach((a,i)=>{
        const inTitle=titles[i].includes(q);
        const hit=!inTitle && passages?.[i].find(p=>p.normal.includes(q));
        a.hidden=!(topic==='all'||cats[i].includes(topic))||(!inTitle&&!hit);
        a.href=paths[i]+(hit?.id?'#'+hit.id:'');
        $('.matched',a)?.remove();
        if(!a.hidden && hit)preview(a,hit,q);
        if(!a.hidden)count++;
      });
      for(const group of groups)group.hidden=!$('.entry:not([hidden])',group);
      for(const a of links){
        if (a.dataset.topic===topic) a.setAttribute('aria-current','true');
        else a.removeAttribute('aria-current');
      }
      if(animate && !matchMedia('(prefers-reduced-motion: reduce)').matches){
        for(const y of groups)if(!y.hidden)y.animate?.([{opacity:.35, transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'});
      }
      $('#tally').textContent='共 '+count+' 篇';
      $('#empty').hidden=count!==0||loading;
    }
    function updateURL(push){
      const u=new URL(location.href);
      if(u.hash.startsWith('#series-'))u.hash='';
      if(view==='series')u.searchParams.set('view','series');
      else u.searchParams.delete('view');
      if(topic==='all')u.searchParams.delete('topic');
      else u.searchParams.set('topic',topic);
      if(input.value)u.searchParams.set('q',input.value);
      else u.searchParams.delete('q');
      if(u.href!==location.href) history[push?'pushState':'replaceState'](null,'',u);
    }
    function restore(){
      const opts=new URLSearchParams(location.search);
      // Keep links from article headers working, including the original #series-* URLs.
      const linkedSeries=series.some(section=>location.hash==='#'+section.id);
      arrange(linkedSeries||opts.get('view')==='series'?'series':'time');
      const tag=opts.get('topic');
      topic=links.some(a=>a.dataset.topic===tag)?tag:'all';
      input.value=opts.get('q')||'';
      filter();
    }
    for(const button of views)button.addEventListener('click',()=>{
      if(button.dataset.view===view)return;
      arrange(button.dataset.view);
      updateURL(true);filter(true);
    });
    for(const a of links)a.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      if(a.dataset.topic===topic)return;
      topic=a.dataset.topic;
      updateURL(true);filter(true);
    });
    input.addEventListener('input',()=>{updateURL(false);filter()});
    $('#empty button').addEventListener('click',()=>{input.value='';updateURL(false);filter();input.focus()});
    window.addEventListener('pageshow',restore);
    window.addEventListener('popstate',restore);
    window.addEventListener('hashchange',restore);
    restore();
    query.hidden=filters.hidden=$('.view-switch').hidden=false;
    input.addEventListener('focus',loadPassages);
    if(location.hash==='#search')input.focus({preventScroll:true});
    input.addEventListener('keydown',e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      const matches=entries.filter(a=>!a.hidden);
      if(matches.length===1)matches[0].click();
    });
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
