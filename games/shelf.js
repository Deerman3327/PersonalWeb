(() => {
  const games = [...document.querySelectorAll('.game-tile')];
  const shuffle = document.querySelector('.shuffle');
  const feedback = document.querySelector('#feedback');
  let timer;
  function show(text) {
    clearTimeout(timer);
    feedback.textContent = text;
    feedback.classList.add('live');
    timer = setTimeout(() => feedback.classList.remove('live'), 2100);
  }
  const draw = () => {
    let last;
    try { last = sessionStorage.getItem('deerman-game'); } catch {}
    const pool = games.filter(a => a.pathname !== last);
    const choice = pool[Math.floor(Math.random() * pool.length)] || games[0];
    shuffle.href = choice.href;
  };
  draw();
  window.addEventListener('pageshow', draw);
  for (const a of [shuffle,...games]) a.addEventListener('click',() => {
    try { sessionStorage.setItem('deerman-game', a.pathname); } catch {}
  });
  for (const btn of document.querySelectorAll('.copy-game')) {
    btn.addEventListener('click', async () => {
      const a = btn.closest('li').querySelector('.game-tile');
      let copied = false;
      try {
        await navigator.clipboard.writeText(a.href);
        copied = true;
      } catch {
        const field = document.createElement('textarea');
        field.value = a.href;
        field.readOnly = true;
        field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
        document.body.append(field);
        field.focus();field.select();
        try { copied = document.execCommand('copy'); } catch {}
        field.remove();btn.focus({preventScroll:true});
      }
      if (copied) show('《'+a.querySelector('h2').textContent+'》链接已复制');
      else window.prompt('长按复制游戏链接',a.href);
    });
  }
})();
