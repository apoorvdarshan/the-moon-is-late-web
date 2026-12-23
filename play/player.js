// Loads the game and keeps it out of the way of the rest of the page.
(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), canvas = $('game'), loading = $('loading'), text = $('loading-text');

  // Rive keeps its sound contexts to itself. Hold on to each one, to stop the music when nobody is playing.
  const sounds = [];
  const Real = window.AudioContext || window.webkitAudioContext;
  if (Real) window.AudioContext = class extends Real {
    constructor(options) { super(options); sounds.push(this); }
  };

  const base = '/play/';
  rive.RuntimeLoader.setWasmUrl(base + 'rive.wasm');
  rive.RuntimeLoader.setWasmFallbackUrl?.(base + 'rive_fallback.wasm');

  const SIZE = 3045468; // the size of the game file, for the loading bar
  const show = (part) => {
    $('done').style.width = `calc(96px + (100% - 96px) * ${part})`;
  };

  async function fetchGame() {
    const answer = await fetch(base + 'the-moon-is-late.riv');
    if (!answer.ok) throw new Error('HTTP ' + answer.status);
    const reader = answer.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      show(Math.min(1, got / SIZE) * 0.9);
    }
    const all = new Uint8Array(got);
    let at = 0;
    for (const p of parts) { all.set(p, at); at += p.length; }
    return all.buffer;
  }

  function failed(error) {
    console.error(error);
    loading.style.pointerEvents = 'auto';
    text.textContent = 'The game didn’t load. ';
    const retry = document.createElement('button');
    retry.className = 'pill cream'; retry.type = 'button'; retry.textContent = 'Try again';
    retry.onclick = () => location.reload();
    stage.querySelector('.track').replaceWith(retry);
  }

  let game, ready = false, inView = true;
  // More than twice the pixels costs phones a lot of heat and shows nothing new.
  const fit = () => game.resizeDrawingSurfaceToCanvas(Math.min(window.devicePixelRatio || 1, 2));

  function settle() {
    if (!ready) return;
    const on = inView && !document.hidden;
    if (on) game.play(); else game.pause();
    for (const s of sounds) {
      if (!on && s.state === 'running') { s.paused = true; s.suspend(); }
      if (on && s.paused) { s.paused = false; s.resume(); }
    }
  }

  fetchGame().then((buffer) => {
    text.textContent = 'Tying up the moon';
    game = new rive.Rive({
      buffer, canvas, artboard: 'Game', stateMachines: 'Main', autoplay: true, autoBind: true,
      layout: new rive.Layout({ fit: rive.Fit.Layout, layoutScaleFactor: 1 }),
      onLoad() {
        ready = true;
        show(1); fit(); settle();
        canvas.classList.add('on'); loading.classList.add('off');
        if (document.activeElement === document.body) canvas.focus({ preventScroll: true });
      },
      onLoadError: failed,
    });
    new ResizeObserver(() => ready && fit()).observe(stage);
  }).catch(failed);

  document.addEventListener('visibilitychange', settle);
  new IntersectionObserver(([e]) => { inView = e.intersectionRatio > 0.15; settle(); }, { threshold: [0, 0.15, 0.3] }).observe(stage);

  // Keys work even when the click before them was somewhere else on the page, and never scroll it mid-ride.
  const keys = new Set(['Space', 'Enter', 'ArrowRight', 'ArrowUp']);
  for (const type of ['keydown', 'keyup']) {
    window.addEventListener(type, (e) => {
      if (!ready || !inView || !keys.has(e.code) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target === canvas) { e.preventDefault(); return; }
      if (e.target !== document.body) return;
      e.preventDefault();
      canvas.focus({ preventScroll: true });
      canvas.dispatchEvent(new KeyboardEvent(type, e));
    });
  }
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  $('back').addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0 });
    canvas.focus({ preventScroll: true });
  });

  const full = $('full');
  if (document.fullscreenEnabled) {
    full.hidden = false;
    full.addEventListener('click', () => stage.requestFullscreen().then(() => canvas.focus({ preventScroll: true })).catch(() => {}));
  }

  // Visitor count from visits.apoorvdarshan.com. A browser counts once a day; nothing shows if it can't load.
  if (location.hostname === 'the-moon-is-late.apoorvdarshan.com') {
    const today = new Date().toISOString().slice(0, 10);
    let counted = true;
    try { counted = localStorage.getItem('visit-day') === today; } catch {}
    fetch('https://visits.apoorvdarshan.com/v1/the-moon-is-late', { method: counted ? 'GET' : 'POST', headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d || !(d.visits > 0)) return;
        try { localStorage.setItem('visit-day', today); } catch {}
        $('visits').textContent = new Intl.NumberFormat('en-US').format(d.visits) + (d.visits === 1 ? ' visitor so far' : ' visitors so far');
        $('visits').hidden = false;
      }).catch(() => {});
  }
})();
