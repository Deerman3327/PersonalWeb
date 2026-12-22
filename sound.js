(() => {
  'use strict';
  // Filter centre, swell period, noise level and a melody in [MIDI note, beats].
  const pages = [
    [710, 10, .048, [[62,2],[69,1],[76,3],[74,5],[59,2],[66,2],[71,1],[69,6],[55,3],[74,1],[71,3],[69,2],[64,2],[62,7]]],
    [350, 15, .042, [[59,2],[66,1],[69,2],[73,4],[62,2],[69,1],[76,2],[73,5],[57,2],[64,1],[71,2],[69,4],[66,1],[64,6]]],
    [990, 7,  .065, [[55,3],[62,2],[69,1],[71,5],[74,1],[76,2],[69,4],[57,3],[64,2],[71,1],[69,5],[66,1],[62,6]]]
  ];
  const page = n => pages[n] || pages[0];
  let active;

  function compose(player) {
    const c = player.context, out = c.createGain(), echo = c.createDelay();
    out.gain.value = 0;
    out.connect(c.destination);
    const reflection = c.createGain();
    echo.delayTime.value = .39;
    reflection.gain.value = .16;
    echo.connect(reflection).connect(out);

    // Wind and waves share a single noise source, so the scenery can change mid-swell.
    const air = c.createBufferSource(), filter = c.createBiquadFilter();
    const tide = c.createOscillator(), depth = c.createGain(), level = c.createGain();
    air.buffer = c.createBuffer(1, 4 * c.sampleRate, c.sampleRate);
    const samples = air.buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    air.loop = true;
    filter.type = 'bandpass';
    filter.Q.value = .68;
    filter.frequency.value = player.page[0];
    tide.frequency.value = 1 / player.page[1];
    level.gain.value = player.page[2];
    depth.gain.value = player.page[2] * .55;
    tide.connect(depth).connect(level.gain);
    air.connect(filter).connect(level).connect(out);
    air.start();
    tide.start();
    out.gain.setTargetAtTime(1, c.currentTime, .42);

    let timer, piano;
    function play(index) {
      const notes = player.page[3], [note, beats] = notes[index];
      const t = c.currentTime + .025, hz = 440 * 2 ** ((note - 69) / 12);
      // Soft attack with the upper partials damping before the fundamental.
      for (const [ratio, peak, decay] of [[1,.048,4.9],[2.002,.012,2.2],[3.008,.004,1.1]]) {
        const wave = c.createOscillator(), env = c.createGain();
        wave.frequency.value = hz * ratio;
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(peak * (note > 70 ? .72 : 1), t + .034);
        env.gain.exponentialRampToValueAtTime(.00001, t + decay);
        wave.connect(env).connect(piano);
        wave.start(t);
        wave.stop(t + decay);
      }
      timer = setTimeout(() => play((index + 1) % notes.length), beats * 870);
    }
    player.change = next => {
      clearTimeout(timer);
      const t = c.currentTime;
      if (piano) piano.gain.setTargetAtTime(0, t, .22);
      player.page = next;
      filter.frequency.setTargetAtTime(next[0], t, .6);
      tide.frequency.setTargetAtTime(1 / next[1], t, .6);
      level.gain.setTargetAtTime(next[2], t, .6);
      depth.gain.setTargetAtTime(next[2] * .55, t, .6);
      piano = c.createGain();
      piano.connect(out);
      piano.connect(echo);
      timer = setTimeout(() => play(0), 380);
    };
    player.fade = () => {
      clearTimeout(timer);
      out.gain.setTargetAtTime(0, c.currentTime, .04);
    };
    player.change(player.page);
  }

  function scene(index) {
    if (!active || active.page === page(index)) return;
    active.page = page(index);
    active.change?.(active.page);
  }

  function stop() {
    const player = active;
    if (!player) return;
    active = null;
    player.fade?.();
    const close = () => player.context.close().catch(() => {});
    if (player.fade) setTimeout(close, 300);
    else close();
  }

  async function start(index) {
    if (active) {
      scene(index);
      return active.ready;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    const player = {page: page(index)};
    try {
      player.context = new Audio();
      active = player;
      player.ready = player.context.resume().then(() => {
        if (active !== player) return false;
        compose(player);
        return true;
      }).catch(() => {
        if (active === player) stop();
        return false;
      });
      return player.ready;
    } catch {
      if (active === player) stop();
      return false;
    }
  }
  window.DeerSound = {start, scene, stop};
})();
