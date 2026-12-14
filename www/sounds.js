/* sounds.js · Sonidos de FindTrack
   Todo se sintetiza al momento con Web Audio (no hay archivos de audio), así que funciona sin red y dentro del APK.
   Hay dos grupos: los de interfaz (toques, pestañas, ventanas, interruptores), que se pueden apagar aparte,
   y los de acción (guardar, borrar, avisos, metas), que solo dependen del interruptor general.
   Un sonido nunca debe romper la app: todo lo que falla aquí se ignora. */
const SFX = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  const LEVEL = { low: .6, mid: 1.6, high: 2.6 };                  // volumen general (Bajo, Medio, Alto)
  const BOOST = 3;                                                 // ganancia extra: con el limitador el volumen puede subir sin saturar
  const N = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5, E6: 1318.51, G6: 1567.98, C7: 2093 };   // notas (do mayor)
  let ctx = null, master = null, unlocked = false, cfg = { on: true, vol: 'mid', tap: true };
  const lastAt = {}; let lastAction = 0, lastUI = { t: 0, pri: 0 };
  const noises = new WeakMap();

  /* Una nota: seno/triángulo/cuadrada con ataque corto y caída exponencial; f2 hace que la altura se deslice */
  function tone(c, out, t, { f, f2, d = .1, g = .1, type = 'sine', a = .004, lp }) {
    const o = c.createOscillator(), v = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(v);
    if (lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = lp; v.connect(b); b.connect(out); } else v.connect(out);
    o.start(t); o.stop(t + d + .02);
  }
  /* Un soplido de ruido filtrado (para el sonido de borrar) */
  function noise(c, out, t, { d = .12, g = .1, f = 900, q = .8 }) {
    let buf = noises.get(c);
    if (!buf) { buf = c.createBuffer(1, Math.ceil(c.sampleRate * .3), c.sampleRate); const x = buf.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; noises.set(c, buf); }
    const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain();
    s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(b); b.connect(v); v.connect(out); s.start(t); s.stop(t + d + .02);
  }

  /* ui: sonido de interfaz · pri: prioridad entre sonidos de interfaz (el más fuerte tapa al más débil si llegan casi juntos) · gap: ms mínimos entre repeticiones */
  const DEF = {
    tap:    { ui: 1, pri: 0, gap: 40,  fn: (c, o, t) => tone(c, o, t, { f: 1400, f2: 1000, d: .05, g: .1 }) },
    select: { ui: 1, pri: 0, gap: 40,  fn: (c, o, t) => tone(c, o, t, { f: 1800, f2: 1500, d: .045, g: .09 }) },
    nav_f:  { ui: 1, pri: 1, gap: 90,  fn: (c, o, t) => tone(c, o, t, { f: 520, f2: 880, d: .12, g: .1, lp: 3200 }) },     // a la sección siguiente: sube
    nav_b:  { ui: 1, pri: 1, gap: 90,  fn: (c, o, t) => tone(c, o, t, { f: 880, f2: 520, d: .12, g: .1, lp: 3200 }) },     // a la anterior: baja
    open:   { ui: 1, pri: 1, gap: 120, fn: (c, o, t) => tone(c, o, t, { f: 420, f2: 760, d: .13, g: .1, type: 'triangle', lp: 2600 }) },
    close:  { ui: 1, pri: 1, gap: 120, fn: (c, o, t) => tone(c, o, t, { f: 760, f2: 420, d: .11, g: .09, type: 'triangle', lp: 2600 }) },
    on:     { ui: 1, pri: 1, gap: 60,  fn: (c, o, t) => { tone(c, o, t, { f: N.C5, d: .07, g: .1 }); tone(c, o, t + .06, { f: N.G5, d: .11, g: .1 }); } },
    off:    { ui: 1, pri: 1, gap: 60,  fn: (c, o, t) => { tone(c, o, t, { f: N.G5, d: .07, g: .09 }); tone(c, o, t + .06, { f: N.C5, d: .11, g: .09 }); } },
    /* Acciones */
    income:  { gap: 200, fn: (c, o, t) => { tone(c, o, t, { f: N.E6, d: .09, g: .1, type: 'triangle' }); tone(c, o, t + .07, { f: N.G6, d: .3, g: .1, type: 'triangle' }); tone(c, o, t + .07, { f: N.C7, d: .32, g: .025 }); } },   // moneda que entra
    expense: { gap: 200, fn: (c, o, t) => { tone(c, o, t, { f: 523, f2: 392, d: .16, g: .09, type: 'triangle', lp: 2400 }); tone(c, o, t, { f: 130, f2: 98, d: .12, g: .08 }); } },                                          // moneda que sale
    saved:   { gap: 200, fn: (c, o, t) => { tone(c, o, t, { f: N.C5, d: .09, g: .11 }); tone(c, o, t + .07, { f: N.E5, d: .09, g: .11 }); tone(c, o, t + .14, { f: N.G5, d: .22, g: .12, type: 'triangle' }); } },
    delete:  { gap: 200, fn: (c, o, t) => { noise(c, o, t, { d: .14, g: .14, f: 700 }); tone(c, o, t, { f: 320, f2: 140, d: .14, g: .12 }); } },
    undo:    { gap: 200, fn: (c, o, t) => { tone(c, o, t, { f: 520, f2: 780, d: .09, g: .11 }); tone(c, o, t + .07, { f: 780, f2: 1040, d: .09, g: .11 }); } },
    error:   { gap: 250, fn: (c, o, t) => { tone(c, o, t, { f: 247, f2: 220, d: .11, g: .09, type: 'square', lp: 900 }); tone(c, o, t + .13, { f: 247, f2: 196, d: .16, g: .09, type: 'square', lp: 900 }); } },
    warn:    { gap: 300, fn: (c, o, t) => { tone(c, o, t, { f: N.G5, d: .1, g: .12, type: 'triangle' }); tone(c, o, t + .12, { f: 587, d: .22, g: .12, type: 'triangle' }); } },
    goal:    { gap: 400, fn: (c, o, t) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(c, o, t + i * .085, { f, d: .18, g: .08, type: 'triangle' })); [N.C6, N.E6, N.G6].forEach(f => tone(c, o, t + .38, { f, d: .5, g: .05 })); } },
    verdict_ok:  { gap: 300, fn: (c, o, t) => DEF.saved.fn(c, o, t) },                                                                                                                                              // simulador: verde
    verdict_mid: { gap: 300, fn: (c, o, t) => { tone(c, o, t, { f: 587, d: .12, g: .11 }); tone(c, o, t + .14, { f: 587, d: .16, g: .1 }); } },                                                                      // amarillo: neutro
    verdict_bad: { gap: 300, fn: (c, o, t) => { tone(c, o, t, { f: 330, f2: 247, d: .18, g: .12, type: 'triangle', lp: 1800 }); tone(c, o, t + .16, { f: 247, f2: 196, d: .24, g: .12, type: 'triangle', lp: 1800 }); } }       // rojo: grave y descendente
  };

  /* Volumen general → limitador → salida. El limitador solo frena lo que pasaría del máximo, así que se puede subir el volumen sin que se distorsione */
  function chain(c, out, vol) {
    const g = c.createGain(), lim = c.createDynamicsCompressor();
    g.gain.value = LEVEL[vol] * BOOST;
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .12;
    g.connect(lim); lim.connect(out); return g;
  }
  function ensure() {
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (_) { try { ctx = new AC(); } catch (e) { return null; } }
      master = chain(ctx, ctx.destination, cfg.vol);
    }
    return ctx;
  }
  /* Los navegadores no dejan sonar hasta el primer toque: ahí se crea y se despierta el audio */
  function unlock() {
    if (!cfg.on) return;
    unlocked = true; const c = ensure();
    if (c && c.state !== 'running') c.resume().catch(() => {});   /* 'suspended' o, en iPhone, 'interrupted' (tras una llamada o al cambiar de app) */
  }
  /* En iPhone, empezar a tocar (pointerdown/touchstart) no cuenta como gesto para el audio: cuentan touchend, pointerup y click.
     Se escuchan todos hasta que el audio quede activo. */
  const GESTOS = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'click', 'keydown'];
  const escuchar = () => GESTOS.forEach(e => addEventListener(e, alGesto, { capture: true, passive: true }));
  function alGesto() { unlock(); if (ctx && ctx.state === 'running') GESTOS.forEach(e => removeEventListener(e, alGesto, true)); }
  escuchar();
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (cfg.on) { ctx.resume().catch(() => {}); if (ctx.state !== 'running') escuchar(); }   /* si no se reactiva sola, con el siguiente toque */
  });

  /* Suena el sonido pedido. Devuelve true si lo programó. opts.force lo toca aunque esté apagado (para el botón Probar) */
  function play(name, opts = {}) {
    try {
      const d = DEF[name], force = !!opts.force; if (!d) return false;
      if (!force && (!cfg.on || (d.ui && !cfg.tap) || document.hidden || !unlocked)) return false;
      const now = performance.now();
      if (!force) {
        if (now - (lastAt[name] || 0) < (d.gap || 60)) return false;
        if (d.ui && now - lastAction < 280) return false;                          // una acción manda sobre los sonidos de interfaz
        if (d.ui && now - lastUI.t < 70 && d.pri <= lastUI.pri) return false;     // dos de interfaz casi juntos: solo el más fuerte
      }
      const c = ensure(); if (!c) return false;
      lastAt[name] = now; if (d.ui) lastUI = { t: now, pri: d.pri }; else lastAction = now;
      const go = () => { try { d.fn(c, master, c.currentTime + .005); } catch (_) {} };
      if (c.state === 'running') go();
      else c.resume().then(() => { if (performance.now() - now < 350) go(); }).catch(() => {});
      return true;
    } catch (_) { return false; }
  }
  function configure(p = {}) {
    cfg = { on: p.on !== false, vol: LEVEL[p.vol] ? p.vol : 'mid', tap: p.tap !== false };
    if (master) master.gain.setTargetAtTime(LEVEL[cfg.vol] * BOOST, ctx.currentTime, .02);
  }
  /* Para las pruebas: dibuja un sonido sin altavoz, con el volumen y el limitador reales, y mide su volumen máximo, su duración y si tiene valores inválidos */
  async function render(name, vol = 'mid', sec = 1.8) {
    const d = DEF[name], oc = new OfflineAudioContext(1, Math.ceil(44100 * sec), 44100), out = chain(oc, oc.destination, vol);
    d.fn(oc, out, .5);   // empieza a los 0.5 s: el limitador recién creado tarda un poco en estabilizarse, como en la app ya funcionando
    const x = (await oc.startRendering()).getChannelData(0); let peak = 0, sum = 0, last = 0, bad = false;
    for (let i = 0; i < x.length; i++) { const v = x[i]; if (v !== v) bad = true; const a = Math.abs(v); if (a > peak) peak = a; sum += v * v; if (a > .002) last = i; }
    return { peak, rms: Math.sqrt(sum / x.length), dur: Math.max(0, last / 44100 - .5), bad };
  }
  return { play, configure, names: Object.keys(DEF), isUI: n => !!DEF[n].ui, _render: render, get state() { return ctx ? ctx.state : 'sin audio'; } };
})();
