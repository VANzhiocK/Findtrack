'use strict';
/* FindTrack · animaciones en JavaScript.
   Se carga antes de app.js y expone el objeto global FX. */
const FX = (() => {
  let reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = n => money(n);   // usa la moneda elegida en la configuración
  const ease = t => 1 - Math.pow(1 - t, 3); // arranca rápido y frena suave
  const runs = {};

  // Llama cb(p) con p de 0 a 1 durante ms milisegundos. Una animación activa por clave.
  // Con ms = 0 (o si el usuario pidió menos movimiento) salta directo al final.
  function run(key, ms, cb) {
    cancelAnimationFrame(runs[key]);
    if (reduce || !ms) return cb(1);
    const t0 = performance.now();
    const step = now => {
      const t = Math.min((now - t0) / ms, 1);
      cb(ease(t));
      if (t < 1) runs[key] = requestAnimationFrame(step);
    };
    runs[key] = requestAnimationFrame(step);
  }

  // Los números de las tarjetas ($ y %) cuentan desde 0 hasta su valor
  function count(root) {
    root.querySelectorAll('strong,[data-n]').forEach((el, i) => {
      if (el.dataset.n !== undefined) return run('count' + i, 900, p => { el.textContent = Math.round(el.dataset.n * p); });
      const txt = el.textContent, to = parseFloat(txt.replace(/[^0-9.\-]/g, ''));
      if (isNaN(to) || !(txt.includes('%') || /[$€£]|[A-Z]{2,3}\s?\d/.test(txt))) return;
      const f = txt.includes('%') ? v => Math.round(v) + '%' : fmt;
      run('count' + i, 900, p => { el.textContent = f(to * p); });
    });
  }

  // Numera los hijos (--i) para que el CSS los anime uno tras otro
  const stagger = (root, sel = ':scope > *') => root.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--i', i));

  // Activa la entrada animada de una lista solo por un momento
  const enter = (el, ms = 900) => {
    el.classList.add('enter'); clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('enter'), ms);
  };

  // Onda al hacer clic en botones
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .act, .side button');
    if (!b || reduce) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height), o = document.createElement('span');
    o.className = 'ripple';
    o.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.append(o); o.addEventListener('animationend', () => o.remove());
  });

  // Brillo de las tarjetas: sigue la posición del cursor
  document.addEventListener('pointermove', e => {
    const c = e.target.closest('.card'); if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }, { passive: true });

  // Resaltado que se desliza entre los elementos del menú, la lista y los menús desplegables
  const HL = [['.side', 'button'], ['#list', '.tx'], ['.cs-list', 'li']];
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || reduce) return;
    for (const [cs, is] of HL) {
      const item = e.target.closest(is), box = item && item.closest(cs);
      if (!box) continue;
      let h = box.querySelector(':scope > .hl');
      if (!h) { h = document.createElement('span'); h.className = 'hl'; box.append(h); }
      const b = box.getBoundingClientRect(), r = item.getBoundingClientRect();
      h.style.cssText = `width:${r.width}px;height:${r.height}px;opacity:1;transform:translate(${r.left - b.left - box.clientLeft + box.scrollLeft}px,${r.top - b.top - box.clientTop + box.scrollTop}px)`;
      return;
    }
  });
  document.addEventListener('pointerout', e => {
    const box = e.target.closest && e.target.closest('.side, #list, .cs-list');
    if (!box || box.contains(e.relatedTarget)) return;
    const h = box.querySelector(':scope > .hl'); if (h) h.style.opacity = 0;
  });

  // Luz suave que sigue al cursor (mouse) o al dedo (pantalla táctil: mientras lo mantienes pulsado y lo mueves)
  const wrap = document.createElement('div'), s = document.createElement('div'); wrap.className = 'spot-wrap'; s.className = 'spot'; wrap.append(s); document.body.append(wrap);   // la capa recorta el brillo en los bordes de la pantalla   // el CSS lo oculta si está apagado, reducido o en tema claro
  let tx = 0, ty = 0, x = 0, y = 0, k = .14, going = false, glowing = null;
  const loop = () => {
    x += (tx - x) * k; y += (ty - y) * k;
    s.style.transform = `translate(${x - 130}px,${y - 130}px)`;
    if (Math.abs(tx - x) + Math.abs(ty - y) > .5) requestAnimationFrame(loop); else going = false;
  };
  const aim = (cx, cy, speed, jump) => {   // jump: salta al punto (al apoyar el dedo) en lugar de deslizarse desde donde estaba
    tx = cx; ty = cy; k = speed; if (jump) { x = cx; y = cy; }
    s.style.opacity = 1; if (!going) { going = true; requestAnimationFrame(loop); }
  };
  const glowAt = (cx, cy) => {             // brillo de la tarjeta que está bajo el dedo (:hover no se actualiza mientras se arrastra)
    const el = document.elementFromPoint(cx, cy), c = el && el.closest ? el.closest('.card') : null;
    if (glowing && glowing !== c) glowing.classList.remove('glow');
    glowing = c; if (!c) return;
    const r = c.getBoundingClientRect(); c.style.setProperty('--mx', cx - r.left + 'px'); c.style.setProperty('--my', cy - r.top + 'px'); c.classList.add('glow');
  };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('pointermove', e => { if (e.pointerType !== 'touch') aim(e.clientX, e.clientY, .14, false); }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { s.style.opacity = 0; });
  }
  addEventListener('touchstart', e => { const t = e.touches[0]; aim(t.clientX, t.clientY, .4, true); glowAt(t.clientX, t.clientY); }, { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; aim(t.clientX, t.clientY, .4, false); glowAt(t.clientX, t.clientY); }, { passive: true });   // sigue llegando aunque la pantalla se desplace
  const soltar = () => { s.style.opacity = 0; if (glowing) { glowing.classList.remove('glow'); glowing = null; } };
  addEventListener('touchend', soltar, { passive: true }); addEventListener('touchcancel', soltar, { passive: true });

  const setReduce = v => { reduce = v || matchMedia('(prefers-reduced-motion: reduce)').matches; };
  return { run, count, stagger, enter, setReduce };
})();
