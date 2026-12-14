'use strict';
const KEY = 'fintrack_v1', $ = s => document.querySelector(s);   /* la clave interna no cambia aunque la app se llame FindTrack: si cambiara, los datos guardados no se encontrarían */
const BK = KEY + '_respaldo_previo';                                /* copia automática antes de importar, restaurar, borrar todo o deshacer */
const ULTIMO_BK = KEY + '_ultimo_respaldo';
const ULTIMO_CAMBIO = KEY + '_ultimo_cambio', PRIMER_USO = KEY + '_primer_uso', BK_LUEGO = KEY + '_respaldo_luego';   /* para el recordatorio de respaldo */
const leerFecha = k => { try { return Date.parse(localStorage.getItem(k)) || 0; } catch (e) { return 0; } };
const marcarFecha = (k, d = new Date()) => { try { localStorage.setItem(k, d.toISOString()); } catch (e) {} };                         /* fecha del último respaldo copiado: es del celular, no de los datos, por eso va aparte */
const MES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const PAL = ['#e5566a','#ff8fa3','#f4a261','#e9c46a','#86c98b','#4cc9f0','#a78bfa','#f72585'];
const ICONS = {
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  minus: '<path d="M5 12h14"/>',
  'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  notebook: '<path d="M15.5 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/><path d="M15 3v6h6"/><path d="M9 13h6M9 17h4"/>',
  square: '<rect x="3" y="3" width="18" height="18" rx="3"/>',
  'check-square': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m9 11 3 3L22 4"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  'bar-chart': '<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V8M17 16v-3"/>',
  'calendar-check': '<path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M16 14v4M16 10h.01M12 10h.01M8 10h.01M12 14h.01M8 14h.01M12 18h.01M8 18h.01"/>',
  cog: '<path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.5a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.5a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  'mouse-pointer': '<path d="M4 4l7.07 17 2.51-7.4L21 11.07z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  pencil: '<path d="M21.2 6.8a1 1 0 0 0-4-4L3.8 16.2a2 2 0 0 0-.5.8l-1.3 4.4a.5.5 0 0 0 .6.6l4.4-1.3a2 2 0 0 0 .8-.5z"/><path d="m15 5 4 4"/>',
  'trash-2': '<g class="lid"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></g><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M10 11v6M14 11v6"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
  tags: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  'sun-moon': '<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
  'layout-dashboard': '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  'pie-chart': '<path d="M21 12c.55 0 1-.45.95-1a10 10 0 0 0-8.95-8.95c-.55-.05-1 .4-1 .95v8a1 1 0 0 0 1 1z"/><path d="M21.2 15.9A10 10 0 1 1 8 2.8"/>',
  settings: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  'triangle-alert': '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4M12 17h.01"/>',
  'trending-down': '<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>',
  'circle-alert': '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  'filter-x': '<path d="M18 6 6 18M6 6l12 12"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'clipboard-paste': '<path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1Z"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10"/><path d="m17 10 4 4-4 4"/>',
  'undo-2': '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
  handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
  'shield-alert': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M12 8v4M12 16h.01"/>',
  bell: '<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="M3.3 15.3A1 1 0 0 0 4 17h16a1 1 0 0 0 .7-1.7C19.4 14 18 12.6 18 8a6 6 0 0 0-12 0c0 4.6-1.4 6-2.7 7.3"/>'
};
// Iconos propios (SVG en línea): la app no depende de ninguna librería externa ni de red
const svgIcon = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const icons = () => document.querySelectorAll('i[data-lucide]').forEach(el => { el.outerHTML = svgIcon(el.dataset.lucide); });
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const tE = v => (v ? (Array.isArray(v) ? I18N.t(v[0], v[1]) : I18N.t(v)) : '');   /* clave de error (o [clave, datos]) → texto traducido */
const snd = (n, o) => { try { return SFX.play(n, o); } catch (_) { return false; } };   /* un sonido nunca debe romper la app */
const nm = s => I18N.name(s);                                                      /* nombre de categoría o método de pago en el idioma actual */
const defCats = () => ({
  gasto: ['Alimentación', 'Vivienda', 'Transporte', 'Entretenimiento', 'Salud', 'Educación', 'Otros'],
  ingreso: ['Salario', 'Freelance', 'Otros ingresos']
});

/* ---------- Estado y persistencia (localStorage) ---------- */
let corruptRaw = null;   /* datos dañados que aún no se pudieron respaldar */
let avisoDatos = null;   /* { tipo: 'reparados', quitados } o { tipo: 'ilegibles' }: se avisa al terminar de abrir */
function save(s = S) {
  try {
    if (corruptRaw !== null) { localStorage.setItem(KEY + '_corrupto_' + Date.now(), corruptRaw); corruptRaw = null; }   /* nunca se sobrescribe sin respaldo */
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch (e) {
    toast(I18N.t('err.save'), { type: 'err' });   /* p. ej. QuotaExceededError */
    return false;
  }
}
/* Estado inicial vacío: sin movimientos ni datos de ejemplo, solo las categorías predeterminadas y las preferencias por defecto */
function blank() {
  return syncAportes({
    _v: 2, tx: [], notas: [], cats: defCats(), budget: 0, catBudget: {}, goals: [], deudas: [], theme: 'dark', fixed: [], ingFijos: [],
    lang: 'es', currency: 'MXN', pref: { estilo: 'clasico', spot: true, spotColor: '#ff8fa3', spotLevel: 'soft', reduce: false, big: false, autoClose: true, sound: true, soundVol: 'mid', soundTap: true, avisos: avisosPref() }
  });
}
const planValido = p => !!p && p.monto > 0 && FRECUENCIAS.includes(p.freq) && fechaOk(p.inicio);
/* Completa lo que falte en un estado guardado por versiones anteriores y lo migra a centavos */
function fixState(s) {
  s.fixed = s.fixed || [];
  s.lang = s.lang || 'es'; s.currency = s.currency || 'MXN';
  s.pref = Object.assign({ spot: true, spotColor: '#ff8fa3', spotLevel: 'soft', reduce: false, big: false, autoClose: true, sound: true, soundVol: 'mid', soundTap: true }, s.pref);
  s.pref.avisos = avisosPref(s.pref.avisos);   /* preferencias de avisos (core.js): completa las que falten */
  s.ingFijos = s.ingFijos || [];
  s.notas = Array.isArray(s.notas) ? s.notas.filter(x => x && typeof x.texto === 'string') : [];   /* notas y pendientes (diciembre 2026): no afectan el dinero */
  s.notas.forEach(x => {   /* notas: versiones anteriores tenían tipo «tarea» y «vence» */
    x.pendiente = x.pendiente !== undefined ? !!x.pendiente : x.tipo === 'tarea'; delete x.tipo;
    x.titulo = typeof x.titulo === 'string' ? x.titulo : '';
    x.fecha = typeof x.fecha === 'string' ? x.fecha : (typeof x.vence === 'string' ? x.vence : ''); delete x.vence;
    x.hora = typeof x.hora === 'string' ? x.hora : ''; x.categoria = NOTA_CATEGORIAS.includes(x.categoria) ? x.categoria : 'Otra';
    x.hecha = !!x.hecha; x.varias = !!x.varias; x.valor = Number.isFinite(x.valor) ? x.valor : 0;
    x.items = Array.isArray(x.items) ? x.items.filter(i => i && typeof i.t === 'string').map(i => ({ id: i.id || uid(), t: i.t, hecha: !!i.hecha })) : [];
    x.creada = x.creada || iso(new Date());
  });
  s.deudas = Array.isArray(s.deudas) ? s.deudas : [];   /* deudas entre amigos (desde octubre 2026) */
  s.deudas.forEach(d => { d.aumentos = d.aumentos || []; d.abonos = d.abonos || []; d.limite = d.limite || ''; d.notas = d.notas || ''; d.cuenta = !!d.cuenta; });
  s.ingFijos.forEach(f => { f.freq = f.freq === 'semanal' ? 'semanal' : 'mensual'; if (!Array.isArray(f.dias)) f.dias = []; if (!Array.isArray(f.omitidos)) f.omitidos = []; if (!f.desde) f.desde = (f.last || ym(iso(new Date()))) + '-01'; });   /* ingresos fijos de versiones anteriores: mensuales, contados desde el mes en que se generaron */
  if (!s.goals) s.goals = s.goal > 0 ? [{ id: uid(), nombre: 'Meta de ahorro', target: s.goal, fecha: '', contribuciones: [] }] : [];   /* migra la meta numérica anterior */
  delete s.goal;
  [...s.deudas, ...s.goals].forEach(x => { x.plan = planValido(x.plan) ? { gen: 0, ...x.plan } : null; });   /* abonos y aportes constantes (noviembre 2026) */
  s.budget = s.budget || 0;
  migrateCents(s);
  s.catBudget = limpiarLimites(s.catBudget, s.cats.gasto);   /* límites por categoría (noviembre 2026), en centavos */
  return syncAportes(s);
}
function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch (e) {}
  if (raw !== null) {
    let leido = null;
    try { leido = JSON.parse(raw); if (validState(leido)) return fixState(leido); } catch (e) {}
    try { localStorage.setItem(KEY + '_corrupto_' + Date.now(), raw); } catch (e) { corruptRaw = raw; }   /* respaldo antes de tocar nada */
    console.warn('[FindTrack] datos dañados: se guardó una copia en ' + KEY + '_corrupto_*');
    const reparado = leido ? repararEstado(leido) : null;   /* rescata lo sano (core.js) */
    if (reparado) {
      avisoDatos = { tipo: 'reparados', quitados: reparado.quitados };
      const s = fixState(reparado.state);
      if (corruptRaw === null) save(s);
      return s;
    }
    avisoDatos = { tipo: 'ilegibles' };
  }
  const s = blank();
  if (corruptRaw === null) save(s);
  return s;
}
let S = load();

/* ---------- Cálculos, dashboard y alertas ---------- */
/* Solo cuenta lo que ya pasó: un movimiento con fecha futura está «programado» y cuenta solo cuando llega su día */
const txHechos = () => hechos(S.tx, iso(new Date()));
function calc() { return calcStats(txHechos(), ym(iso(new Date()))); }

// Ingresos y gastos de los últimos n meses (el último es el mes actual). f filtra transacciones.
function monthly(n = 6, f = () => true) {
  const now = new Date(), data = [];
  for (let k = n - 1; k >= 0; k--) data.push({ m: iso(new Date(now.getFullYear(), now.getMonth() - k, 1)).slice(0, 7), i: 0, g: 0, a: 0, b: 0 });   /* b: gasto que cuenta para el presupuesto; a: lo que resta del saldo sin ser gasto (aportes y abonos que cuentan) */
  txHechos().filter(f).forEach(t => { const o = data.find(d => d.m === ym(t.fecha)); if (o) { if (TIPOS_DEUDA.includes(t.tipo)) o.a -= efectoSaldo(t); else o[t.tipo === 'ingreso' ? 'i' : t.tipo === 'aporte' ? 'a' : 'g'] += t.monto; if (t.tipo === 'gasto' && !t.sinPres) o.b += t.monto; } });
  return data;
}
// Saldo acumulado al cierre de cada mes de M
function balanceSeries(M) {
  let b = S.tx.filter(t => ym(t.fecha) < M[0].m).reduce((s, t) => s + efectoSaldo(t), 0);
  return M.map(d => (b += d.i - d.g - d.a));
}
// Minigráfica sin ejes (SVG)
function spark(v) {
  const mn = Math.min(...v), mx = Math.max(...v), r = mx - mn || 1;
  const d = v.map((y, i) => (i ? 'L' : 'M') + (i / (v.length - 1) * 100).toFixed(1) + ' ' + (14 - (y - mn) / r * 12).toFixed(1)).join('');
  return `<svg class="spark" viewBox="0 0 100 16" preserveAspectRatio="xMinYMid meet" aria-hidden="true"><path d="${d}" pathLength="1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
// ▲/▼ con color según si subir es bueno (upGood) o malo. pp = diferencia en puntos porcentuales.
function delta(cur, prev, upGood, pp, label = 'prev') {
  const d = cur - prev;
  if (Math.abs(d) < 0.005) return `<small class="delta">${I18N.t('delta.same')}</small>`;
  const cls = upGood === (d > 0) ? 'pos' : 'neg', arrow = d > 0 ? '▲' : '▼';
  if (!pp && prev === 0) return `<small class="delta ${cls}">${I18N.t('delta.new', { x: arrow })}</small>`;
  const v = pp ? Math.abs(d).toFixed(0) + ' pp' : Math.abs(d / prev * 100).toFixed(0) + '%';
  return `<small class="delta ${cls}">${I18N.t('delta.' + label, { x: arrow + ' ' + v })}</small>`;
}
/* Diferencia del saldo contra el cierre del mes anterior, en pesos: un porcentaje engaña si el saldo anterior era pequeño o negativo */
function deltaMonto(cur, prev) {
  const d = cur - prev;
  if (Math.abs(d) < 1) return `<small class="delta">${I18N.t('delta.same')}</small>`;
  return `<small class="delta ${d > 0 ? 'pos' : 'neg'}">${I18N.t('delta.close', { x: (d > 0 ? '▲ ' : '▼ ') + moneyC(Math.abs(d)) })}</small>`;
}
const verdictOf = s => s >= 70 ? [I18N.t('health.good'), 'pos'] : s >= 40 ? [I18N.t('health.warn'), 'warn'] : [I18N.t('health.bad'), 'neg'];
function ring(score, cls) {
  const C = 2 * Math.PI * 42;
  return `<svg class="ring ${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42" class="trk"/><circle cx="50" cy="50" r="42" class="bar-r" style="--c:${C.toFixed(1)};--o:${(C * (1 - score / 100)).toFixed(1)}" transform="rotate(-90 50 50)"/></svg>`;
}

/* ---------- Estados vacíos (ilustraciones SVG de la marca) ---------- */
const ART = {
  vacio: `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><rect x="28" y="40" width="104" height="64" rx="14" class="i-a" opacity=".9"/><rect x="28" y="40" width="104" height="22" rx="11" class="i-b"/><rect x="96" y="66" width="36" height="22" rx="11" fill="var(--card)" stroke="currentColor" stroke-width="2"/><circle cx="108" cy="77" r="4" class="i-b"/><circle cx="80" cy="22" r="14" class="i-b"/><text x="80" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="var(--card)">$</text><path d="M22 18l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" class="i-b" opacity=".6"/></svg>`,
  filtro: `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><rect x="24" y="22" width="92" height="70" rx="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 6" opacity=".5"/><path d="M40 46h40M40 62h26" stroke="currentColor" stroke-width="3" stroke-linecap="round" opacity=".35"/><circle cx="104" cy="70" r="22" class="i-a" opacity=".18"/><circle cx="104" cy="70" r="22" fill="none" stroke="var(--accent)" stroke-width="5"/><path d="M120 86l18 18" stroke="var(--accent2)" stroke-width="7" stroke-linecap="round"/><path d="M96 66a10 10 0 0 1 8-8" stroke="var(--accent2)" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  graf: `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><rect x="34" y="70" width="22" height="30" rx="6" class="i-b" opacity=".5"/><rect x="69" y="48" width="22" height="52" rx="6" class="i-a" opacity=".6"/><rect x="104" y="30" width="22" height="70" rx="6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="5 5" opacity=".5"/><path d="M20 106h120" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".4"/></svg>`
};
const emptyHTML = (art, title, sub, act, cta) =>
  `<div class="empty-state">${ART[art]}<h3>${title}</h3><p>${sub}</p><button class="btn" data-act="${act}"><i data-lucide="${act === 'clear' ? 'filter-x' : 'plus'}"></i>${cta}</button></div>`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'new') openTx();
  if (b.dataset.act === 'clear') $('#fClear').click();
  if (b.dataset.act === 'fix') openFx();
  if (b.dataset.act === 'heat') openHeat();
  if (b.dataset.act === 'more') { lim += PAGE; view(); }
  if (b.dataset.act === 'ifnew') { resetIf(); renderIf(); openDlg($('#dlgFixed')); }
});

function renderStats(c) {
  if (!S.tx.length) {
    $('#stats').innerHTML = '<div class="card es">' + emptyHTML('vacio', I18N.t('empty.stats.title'), I18N.t('empty.stats.sub'), 'new', I18N.t('empty.cta')) + '</div>';
    return;
  }
  const M = monthly(), cur = M[5], prev = M[4], B = balanceSeries(M), h = health(c, M, S.budget, { proyectado: proyeccionHoy().gastoProyectadoTotal, dia: new Date().getDate() }), [verdict, vc] = verdictOf(h.score);
  const pct = S.budget > 0 ? c.mG / S.budget * 100 : 0, prevPct = S.budget > 0 ? prev.b / S.budget * 100 : 0;
  const card = (l, v, cls = '', x = '', sp = '', k = '') => `<div class="card stat ${k}"><small>${l}</small><strong class="${cls}">${v}</strong>${x}${sp}</div>`;
  const bar = (p, cls) => `<div class="bar"><i class="${cls}" style="width:${Math.max(0, Math.min(p, 100))}%"></i></div>`;
  const catS = c.top ? monthly(6, t => t.tipo === 'gasto' && t.categoria === c.top[0]).map(d => d.g) : [];
  const G = S.goals, tg = G.reduce((t, g) => t + g.target, 0), sg = G.reduce((t, g) => t + saved(g, iso(new Date())), 0), gpc = tg ? sg / tg * 100 : 0;
  const healthCard = `<div class="card stat health"><div class="hs-h"><small>${I18N.t('health.title')}</small><button type="button" class="info-btn" aria-label="${I18N.t('health.help_aria')}" aria-expanded="false"><i data-lucide="info"></i></button></div><div class="hs-pop" hidden>${healthInfo(h)}</div><div class="hs"><div class="ringbox">${ring(h.score, vc)}<div class="hs-c"><b class="hs-n" data-n="${h.score}">${h.score}</b><span>/100</span></div></div><div class="hs-t"><strong class="verdict ${vc}">${verdict}</strong><small>${h.worst ? I18N.t('health.worst', { w: I18N.t('health.f.' + h.worst) }) : I18N.t('health.ok')}</small></div></div></div>`;
  const pen = pendientesMes(S.fixed, S.ingFijos, new Date()), prog = programadosMes(S.tx, new Date());
  const pl = planesMes(S.deudas, S.goals, new Date());   /* abonos y aportes constantes que faltan este mes */
  const est = c.bal + pen.ingresos - pen.gastos + prog.ingresos - prog.gastos + pl.entran - pl.salen;   /* balance estimado: hoy, más/menos lo fijo, lo programado y los planes que faltan este mes */
  const estNotas = (pen.gastos ? `<small>${I18N.t('stat.est_pay', { a: moneyC(pen.gastos) })}</small>` : '') + (pen.ingresos ? `<small>${I18N.t('stat.est_inc', { a: moneyC(pen.ingresos) })}</small>` : '')
    + (prog.gastos ? `<small>${I18N.t('stat.est_prog_out', { a: moneyC(prog.gastos) })}</small>` : '') + (prog.ingresos ? `<small>${I18N.t('stat.est_prog_in', { a: moneyC(prog.ingresos) })}</small>` : '')
    + (pl.salen ? `<small>${I18N.t('stat.est_plan_out', { a: moneyC(pl.salen) })}</small>` : '') + (pl.entran ? `<small>${I18N.t('stat.est_plan_in', { a: moneyC(pl.entran) })}</small>` : '') || `<small>${I18N.t('stat.est_none')}</small>`;
  $('#stats').innerHTML =
    card(I18N.t('stat.balance'), moneyC(c.bal), c.bal < 0 ? 'neg' : '', deltaMonto(B[5], B[4]) + disponibleHTML(c), spark(B), 'hero') +
    healthCard +
    card(I18N.t('stat.est'), moneyC(est), est < 0 ? 'neg' : '', estNotas, '', 'wide-s est') +
    card(I18N.t('stat.income'), moneyC(c.tI), 'pos', delta(cur.i, prev.i, true), spark(M.map(d => d.i)), 'sp-pos') +
    card(I18N.t('stat.expenses'), moneyC(c.tG), 'neg', delta(cur.g, prev.g, false), spark(M.map(d => d.g)), 'sp-neg') +
    tapCard('budget', I18N.t('stat.edit_budget'), card(I18N.t('stat.budget'), S.budget > 0 ? pct.toFixed(0) + '%' : I18N.t('stat.budget_none'), S.budget > 0 ? '' : 'none',
      S.budget > 0 ? bar(pct, pct >= 100 ? 'neg' : pct >= 80 ? 'warn' : 'pos') + `<small>${I18N.t('of', { a: moneyC(c.mG), b: moneyC(S.budget) })}</small>` + delta(pct, prevPct, false, true) : `<small>${I18N.t('stat.budget_set')}</small>`,
      S.budget > 0 ? spark(M.map(d => d.b)) : '', 'sp-neg m-wide')) +
    tarjetaLimites(bar) +
    card(I18N.t('stat.topcat'), c.top ? esc(nm(c.top[0])) : I18N.t('stat.topcat_none'), c.top ? '' : 'none',
      c.top ? `<span class="badge">${I18N.t('stat.share', { p: (c.top[1] / c.tG * 100).toFixed(0) })}</span><small>${moneyC(c.top[1])}</small>` + delta(catS[5], catS[4], false) : '',
      c.top ? spark(catS) : '', 'sp-neg half') +
    card(G.length === 1 ? esc(nm(G[0].nombre)) : I18N.t('stat.goals'), moneyC(sg), tg && sg >= tg ? 'pos' : '',
      G.length ? bar(gpc, gpc >= 100 ? 'pos' : 'warn') + `<small>${G.length > 1 ? I18N.t('stat.goals_prog_n', { p: gpc.toFixed(0), t: moneyC(tg), n: G.length }) : I18N.t('stat.goals_prog', { p: gpc.toFixed(0), t: moneyC(tg) })}</small>` : `<small>${I18N.t('stat.goals_none')}</small>`,
      '', 'half');
}
/* Convierte una tarjeta del Resumen en botón: al tocarla abre dónde se edita (data-ir) */
const tapCard = (ir, etiqueta, html) => html
  .replace('<div class="card stat ', `<div role="button" tabindex="0" data-ir="${ir}" aria-label="${esc(etiqueta)}" class="tap card stat `)
  .replace('</small>', '<i data-lucide="chevron-right"></i></small>');   /* la flecha indica que se puede tocar */
/* Límites por categoría del mes, con lo ya hecho (los programados cuentan al llegar su día) */
const limitesMes = () => presupuestosCat(txHechos(), S.catBudget, ym(iso(new Date())), S.cats.gasto);
/* Tarjeta «Límites por categoría»: hasta 4 categorías, la más apretada primero. Al tocarla se editan. */
function tarjetaLimites(bar) {
  const lista = limitesMes(), MAX = 4;
  let cuerpo;
  if (!lista.length) cuerpo = `<small>${I18N.t('cb.empty')}</small>`;
  else {
    cuerpo = lista.slice(0, MAX).map(x => `<div class="cb-row"><span class="cb-n">${esc(nm(x.cat))}</span>
      <span class="cb-v ${x.nivel === 'pos' ? '' : x.nivel}">${I18N.t('of', { a: moneyC(x.gastado), b: moneyC(x.limite) })}</span>${bar(x.pct, x.nivel)}</div>`).join('');
    if (lista.length > MAX) cuerpo += `<small>${I18N.t('cb.more', { n: lista.length - MAX })}</small>`;
  }
  const pasadas = lista.filter(x => x.nivel === 'neg').length;
  const valor = !lista.length ? I18N.t('cb.nolimits') : pasadas ? I18N.t(pasadas === 1 ? 'cb.over_1' : 'cb.over_n', { n: pasadas }) : I18N.t('cb.ok_n', { n: lista.length });
  return tapCard('limites', I18N.t('cb.edit'), `<div class="card stat wide-s cb"><small>${I18N.t('cb.title')}</small><strong class="${pasadas ? 'neg' : !lista.length ? 'none' : ''}">${valor}</strong>${cuerpo}</div>`);
}
$('#stats').addEventListener('click', e => { const t = e.target.closest('[data-ir]'); if (t) irEditar(t.dataset.ir); });
$('#stats').addEventListener('keydown', e => {
  const t = e.target.closest('[data-ir]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); irEditar(t.dataset.ir); }
});
function irEditar(destino) {
  if (destino === 'limites') return abrirLimites();
  go('ajustes');   /* presupuesto mensual: el campo está arriba en Ajustes */
  requestAnimationFrame(() => $('#budget').focus());
}
/* «Disponible»: el saldo menos lo apartado para pagos programados (solo si hay algo apartado) */
const apartadoHoy = () => apartadoProgramado(S.tx, iso(new Date()));
function disponibleHTML(c) {
  const apartado = apartadoHoy(); if (!apartado) return '';
  const disp = c.bal - apartado;
  return `<small class="disp">${I18N.t('stat.available', { d: `<b class="${disp < 0 ? 'neg' : ''}">${moneyC(disp)}</b>`, a: moneyC(apartado) })}</small>`;
}
/* Tarjeta «respalda tus datos» (core.js decide cuándo). Tus datos solo viven en este celular. */
const hayDatos = () => S.tx.some(t => !DERIVADOS.includes(t.tipo)) || S.fixed.length + S.ingFijos.length + S.goals.length + S.deudas.length > 0;
function recordatorioRespaldoHTML() {
  const ultimo = leerFecha(ULTIMO_BK), ahora = Date.now();
  if (!tocaRecordarRespaldo({ ahora, ultimoRespaldo: ultimo, ultimoCambio: leerFecha(ULTIMO_CAMBIO), primerUso: leerFecha(PRIMER_USO), masTarde: leerFecha(BK_LUEGO), hayDatos: hayDatos() })) return '';
  const texto = ultimo ? I18N.t('bkr.old', { d: Math.floor((ahora - ultimo) / 864e5) }) : I18N.t('bkr.never');
  return `<div class="alert info bk-rem"><i data-lucide="shield-alert"></i><div><p>${texto}</p><div class="set">
    <button class="btn sm" data-bkr="ahora">${I18N.t(puedeArchivo() ? 'bkr.save_file' : 'bkr.copy')}</button><button class="btn ghost sm" data-bkr="luego">${I18N.t('bkr.later')}</button></div></div></div>`;
}
$('#alerts').addEventListener('click', e => {
  const b = e.target.closest('[data-bkr]'); if (!b) return;
  if (b.dataset.bkr === 'luego') { marcarFecha(BK_LUEGO); renderAlerts(calc()); icons(); toast(I18N.t('bkr.later_ok'), { type: 'info' }); }
  else respaldarAhora();
});
function renderAlerts(c) {
  const a = [], pct = S.budget > 0 ? c.mG / S.budget * 100 : 0;
  if (c.bal < 0) a.push(['danger', 'triangle-alert', I18N.t('alert.neg')]);   /* si el saldo ya es negativo, este aviso incluye al de «este mes gastas más de lo que entra»: no se muestran los dos */
  else if (c.mGt > c.mI) a.push(['danger', 'trending-down', I18N.t('alert.over')]);
  if (pct >= 100) a.push(['danger', 'triangle-alert', I18N.t('alert.b100')]);
  else if (pct >= 80) a.push(['warn', 'circle-alert', I18N.t('alert.b80', { p: pct.toFixed(0) })]);
  limitesMes().filter(x => x.nivel !== 'pos').slice(0, 3).forEach(x => {   /* límites por categoría: 80 % y pasados */
    const datos = { c: esc(nm(x.cat)), a: moneyC(x.gastado), b: moneyC(x.limite), p: x.pct.toFixed(0) };
    a.push(x.nivel === 'neg' ? ['danger', 'triangle-alert', I18N.t('cb.alert100', datos)] : ['warn', 'circle-alert', I18N.t('cb.alert80', datos)]);
  });
  S.goals.filter(g => g.fecha && g.fecha < iso(new Date()) && saved(g, iso(new Date())) < g.target).slice(0, 2).forEach(g => a.push(['warn', 'target', I18N.t('alert.goal', { n: esc(nm(g.nombre)), a: moneyC(saved(g)), t: moneyC(g.target) })]));
  $('#alerts').innerHTML = recordatorioRespaldoHTML() + a.map(([k, i, t]) => `<div class="alert ${k}"><i data-lucide="${i}"></i>${t}</div>`).join('');
}

/* ---------- Gráficos (Canvas 2D nativo) ---------- */
function setup(id) {
  const c = $(id), r = window.devicePixelRatio || 1, h = Math.round(220 * rs());
  // En WebView clientWidth puede ser 0 en el primer frame: respaldo con el ancho real del contenedor
  const w = Math.floor(c.clientWidth || c.getBoundingClientRect().width || (c.parentElement.clientWidth - 32));
  c._w = w;
  c.width = Math.max(w, 1) * r; c.height = h * r; c.style.height = h + 'px';
  const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
  return { x, w, h };
}
const txt = (x, w, h, t) => { x.fillStyle = css('--muted'); x.font = fnt(14); x.textAlign = 'center'; x.fillText(t, w / 2, h / 2); };
function pie(c, pr = 1) {
  const { x, w, h } = setup('#cPie'), e = Object.entries(c.byCat).sort((a, b) => b[1] - a[1]), tot = e.reduce((s, a) => s + a[1], 0);
  $('#legend').innerHTML = e.map(([n, v], i) => `<span><i style="background:${PAL[i % PAL.length]}"></i><em>${esc(nm(n))}</em> ${(v / tot * 100).toFixed(0)}%</span>`).join('');
  if (!tot) return txt(x, w, h, I18N.t('chart.no_exp'));
  const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 8; let a = -Math.PI / 2;
  e.forEach(([n, v], i) => {
    const b = a + v / tot * 2 * Math.PI * pr;
    x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, r, a, b); x.closePath();
    x.fillStyle = PAL[i % PAL.length]; x.fill(); x.strokeStyle = css('--card'); x.lineWidth = 2; x.stroke(); a = b;
  });
  x.beginPath(); x.arc(cx, cy, r * 0.55, 0, 7); x.fillStyle = css('--card'); x.fill();
  x.fillStyle = css('--text'); x.font = fnt(14, 'bold '); x.textAlign = 'center'; x.fillText(moneyC(tot), cx, cy + 5);
}
function bars(pr = 1) {
  const { x, w, h } = setup('#cBar'), data = monthly();
  const max = Math.max(1, ...data.flatMap(d => [d.i, d.g])), pl = 8, pb = 26, pt = 10, bh = h - pb - pt, gw = (w - pl * 2) / 6, bw = Math.min(22, gw / 3);
  x.strokeStyle = css('--border'); x.lineWidth = 1; x.beginPath(); x.moveTo(pl, pt + bh); x.lineTo(w - pl, pt + bh); x.stroke();
  x.font = fnt(11); x.textAlign = 'center';
  data.forEach((d, k) => {
    const cx = pl + gw * k + gw / 2;
    [[d.i, '--pos', -bw], [d.g, '--neg', 0]].forEach(([v, col, o]) => { const hh = v / max * bh * pr; x.fillStyle = css(col); x.fillRect(cx + o, pt + bh - hh, bw, hh); });
    x.fillStyle = css('--muted'); x.fillText(MES[+d.m.slice(5) - 1], cx, h - 8);
  });
}
function line(pr = 1) {
  const { x, w, h } = setup('#cLine'), s = [...txHechos()].sort((a, b) => a.fecha.localeCompare(b.fecha));   /* la gráfica del saldo llega hasta hoy */
  if (s.length < 2) return txt(x, w, h, I18N.t('chart.need2'));
  let b = 0; const all = s.map(t => (b += efectoSaldo(t), { f: t.fecha, v: b }));
  /* El eje horizontal es el tiempo real y hay un punto por día: el saldo al terminar ese día (varios movimientos del mismo día no se apilan).
     Si todo ocurrió el mismo día, se dibuja un punto por movimiento. */
  const days = all.filter((q, i) => i === all.length - 1 || all[i + 1].f !== q.f), pts = days.length >= 2 ? days : all, p = pts.map(q => q.v);
  const d0 = new Date(pts[0].f + 'T00:00:00'), dd = pts.map(q => Math.round((Date.parse(q.f + 'T00:00:00') - d0.getTime()) / 864e5)), span = dd[dd.length - 1];
  const mn = Math.min(0, ...p), mx = Math.max(0, ...p), r = mx - mn || 1, L = 56, R = 12, T = 14, B = Math.round(28 * rs());   /* B: espacio para las fechas */
  const X = i => L + (span ? dd[i] / span : i / (p.length - 1)) * (w - L - R), Y = v => T + (mx - v) / r * (h - T - B), k = v => (v / 100000).toFixed(1) + 'k';
  /* Fechas: marcas a intervalos iguales de tiempo (tantas como quepan), con el año solo si el rango cruza de año */
  const loc = S.lang === 'en' ? 'en-US' : 'es-MX', dateAt = off => new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + off);
  const fm = dateAt(0).getFullYear() !== dateAt(span).getFullYear() ? { day: 'numeric', month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' }, fmtD = off => dateAt(off).toLocaleDateString(loc, fm);
  x.font = fnt(11);
  const lw = 1.5 * Math.max(x.measureText(fmtD(0)).width, x.measureText(fmtD(span)).width) + 12 * rs(), n = span ? Math.max(1, Math.min(6, span, Math.floor((w - L - R) / lw))) : 0;   /* los extremos van alineados hacia dentro: por eso 1.5 veces el ancho */
  for (let j = 0; j <= n; j++) {
    const off = span ? Math.round(span * j / n) : 0, px = L + (span ? off / span : .5) * (w - L - R);
    x.save(); x.globalAlpha = .35; x.strokeStyle = css('--border'); x.lineWidth = 1; x.beginPath(); x.moveTo(px, T); x.lineTo(px, h - B + 4); x.stroke(); x.restore();   /* guía vertical tenue */
    x.fillStyle = css('--muted'); x.textAlign = !span ? 'center' : j === 0 ? 'left' : j === n ? 'right' : 'center';
    x.fillText(fmtD(off), span && j === 0 ? L : span && j === n ? w - R : px, h - 6);
  }
  x.strokeStyle = css('--border'); x.lineWidth = 1; x.beginPath(); x.moveTo(L, Y(0)); x.lineTo(w - R, Y(0)); x.stroke();
  x.fillStyle = css('--muted'); x.font = fnt(11); x.textAlign = 'right';
  x.fillText(k(mx), L - 6, Y(mx) + 4); x.fillText(k(mn), L - 6, Y(mn) + 4); if (mn < 0 && mx > 0) x.fillText('0', L - 6, Y(0) + 4);
  x.save(); x.beginPath(); x.rect(0, 0, L + (w - L) * pr, h); x.clip();
  x.strokeStyle = css('--accent'); x.lineWidth = 2.5; x.beginPath();
  p.forEach((v, i) => i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v))); x.stroke();
  x.fillStyle = css('--accent2'); p.forEach((v, i) => { x.beginPath(); x.arc(X(i), Y(v), 3, 0, 7); x.fill(); });
  x.restore();
}
// Solo se dibuja si la sección Gráficos está visible (un canvas oculto mide 0 px)
let chartTok = 0;
function charts(c = calc(), anim = true) {
  const tok = ++chartTok;
  const tick = n => {
    if (tok !== chartTok || !S.tx.length || !$('#v-graf').classList.contains('on')) return;
    if (!['#cPie', '#cBar', '#cLine'].every(id => $(id).clientWidth > 0)) { if (n < 60) setTimeout(() => tick(n + 1), 100); return; }
    FX.run('charts', anim ? 1100 : 0, pr => { if (!$('#v-graf').classList.contains('on') || !$('#cPie').clientWidth) return; pie(c, pr); bars(pr); line(pr); });   /* si se cambia de sección a media animación, ya no hay dónde dibujar */
  };
  tick(0);
}

/* ---------- Lista, filtros, orden y búsqueda ---------- */
function signed(n) { return (n < 0 ? '−' : '+') + moneyC(Math.abs(n)); }
const net = r => r.reduce((s, x) => s + efectoSaldo(x), 0);
// Grupo de una fecha: Hoy, Ayer, Esta semana, o la fecha formateada
function groupOf(f) {
  const hoy = iso(new Date()), ayer = addDays(hoy, -1);
  if (f > hoy) return ['prog', I18N.t('grp.scheduled')];   /* fecha futura: aún no cuenta */
  if (f === hoy) return ['hoy', I18N.t('grp.today')];
  if (f === ayer) return ['ayer', I18N.t('grp.yesterday')];
  if (f < ayer && f >= weekStart(hoy)) return ['sem', I18N.t('grp.week')];
  const d = new Date(f + 'T00:00:00');
  return [f, d.toLocaleDateString(S.lang === 'en' ? 'en-US' : 'es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: d.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' })];
}
/* Etiqueta «Programado · en N días» (y «· apartado») para algo con fecha futura; '' si ya pasó */
function chipProgramado(fecha, apartado) {
  const dias = Math.round((dateOf(fecha) - dateOf(iso(new Date()))) / 864e5);
  if (dias <= 0) return '';
  return `<span class="chip prog">${I18N.t(dias === 1 ? 'chip.scheduled_1' : 'chip.scheduled', { d: dias })}${apartado ? ' · ' + I18N.t('chip.set_aside') : ''}</span>`;
}
function rowHTML(x) {
  const ab = TIPOS_DEUDA.includes(x.tipo), pr = x.tipo === 'prestamo', ap = x.tipo === 'aporte' || ab, par = x.parentId ? S.fixed.find(f => f.id === x.parentId) : null, cyc = par && par.freq === 'semanal' ? 'w' : 'm';   /* ap: movimiento que sale de una meta o una deuda (no se edita aquí) */
  const apChip = pr ? `<span class="chip">${I18N.t(x.entra ? 'chip.loan_in' : 'chip.loan_out', { n: esc(x.descripcion) })}</span>`
    : ab ? `<span class="chip">${I18N.t(x.entra ? 'chip.debt_in' : 'chip.debt_out', { n: esc(x.descripcion) })}</span>`
    : ap ? `<span class="chip">${I18N.t('chip.goal', { n: esc(nm(x.descripcion)) })}</span>` : '';   /* el chip de la meta va en su propia línea para que no lo corte el texto largo */
  const chip = ap ? '' : x.parentId ? ` <span class="chip">${x.total ? I18N.t('chip.fixed_' + cyc, { n: x.cuota, t: x.total }) : I18N.t('chip.fixed')}</span>` : '';
  const meta = ab ? x.fecha + (x.notas ? ' · ' + esc(x.notas) : '') : ap ? x.fecha : `${esc(nm(x.categoria))} · ${x.fecha} · ${esc(nm(x.metodo))}${x.notas ? ' · ' + esc(x.notas) : ''}`;
  const borrarTxt = ab ? I18N.t('debt.uncount_short') : I18N.t('btn.delete');   /* un abono no se borra desde aquí: solo deja de contar */
  const edit = ap ? '' : `<button class="act edit" data-e="${x.id}" aria-label="${I18N.t('aria.tx_edit')}"><i data-lucide="pencil"></i><span>${I18N.t('btn.edit')}</span></button>\n    `;
  const progChip = chipProgramado(x.fecha, x.apartar), dias = progChip ? 1 : 0;
  return `<div class="tx${dias > 0 ? ' is-prog' : ''}"><div class="dot ${x.tipo}"></div>
    <div class="info"><b>${pr ? I18N.t('row.prestamo') : ab ? I18N.t('row.abono') : ap ? I18N.t('row.aporte') : esc(nm(x.descripcion))}</b><small>${meta}${chip}</small>${apChip}${progChip}</div>
    <strong class="${efectoSaldo(x) > 0 ? 'pos' : 'neg'}">${efectoSaldo(x) > 0 ? '+' : '−'}${moneyC(x.monto)}</strong>
    <div class="ops">${edit}<button class="act del" data-d="${x.id}" aria-label="${borrarTxt}"><i data-lucide="trash-2"></i><span>${borrarTxt}</span></button></div>
    <button class="sdel" data-d="${x.id}" aria-label="${borrarTxt}"><i data-lucide="trash-2"></i><span>${borrarTxt}</span></button></div>`;
}
function view() {
  if (!$('#v-movs').classList.contains('on')) return;   // oculta: no se pinta; go() lo hace al entrar
  const q = $('#q').value.trim().toLowerCase(), t = $('#fType').value, c = $('#fCat').value, f = $('#fFrom').value, to = $('#fTo').value;
  const mn = toC($('#fMin').value), mx = toC($('#fMax').value);
  const r = filterTx(S.tx, { q, t, c, f, to, mn, mx });
  const [k, d] = $('#sort').value.split('-');
  r.sort((a, b) => { const v = k === 'fecha' ? a.fecha.localeCompare(b.fecha) : k === 'monto' ? a.monto - b.monto : a.categoria.localeCompare(b.categoria); return d === 'asc' ? v : -v; });
  const shown = r.slice(0, lim);
  $('#count').textContent = S.tx.length ? I18N.t('list.showing', { r: r.length, t: S.tx.length }) : '';
  let html;
  if (!r.length) {
    html = S.tx.length ? emptyHTML('filtro', I18N.t('empty.filter.title'), I18N.t('empty.filter.sub'), 'clear', I18N.t('empty.filter.cta'))
                       : emptyHTML('vacio', I18N.t('empty.tx.title'), I18N.t('empty.tx.sub'), 'new', I18N.t('empty.cta'));
  } else {
    if (k === 'fecha') {   // agrupado por fecha; con otro orden la lista va plana
      const gs = [];
      shown.forEach(x => { const [key, label] = groupOf(x.fecha), g = gs[gs.length - 1]; if (g && g.key === key) g.rows.push(x); else gs.push({ key, label, d: x.fecha, rows: [x] }); });
      html = gs.map((g, i) => {
        const p = gs[i - 1], wk = p && p.key.length === 10 && g.key.length === 10 && weekStart(p.d) !== weekStart(g.d), n = net(g.rows);
        return `<section class="grp"><div class="gh${wk ? ' wk' : ''}"><span>${g.label}</span><b class="${n < 0 ? 'neg' : 'pos'}">${signed(n)}</b></div>${g.rows.map(rowHTML).join('')}</section>`;
      }).join('');
    } else html = shown.map(rowHTML).join('');
    const n = net(r);
    html += (r.length > shown.length ? `<button class="btn ghost more" data-act="more">${I18N.t('list.more', { n: r.length - shown.length })}</button>` : '') + `<p class="lfoot">${I18N.t(r.length === 1 ? 'list.count_1' : 'list.count_n', { n: r.length })} · <b class="${n < 0 ? 'neg' : 'pos'}">${signed(n)}</b></p>`;
  }
  $('#list').innerHTML = html;
  FX.stagger($('#list'), '.tx');
  icons();
}
function syncCs(el) { if (el._cs) el._cs(); }   // resincroniza un select personalizado sin depender del MutationObserver
const opt = c => `<option value="${esc(c)}">${esc(nm(c))}</option>`;   /* el valor guardado es siempre el nombre original; solo el texto se traduce */
function fillCats() {
  const all = [...new Set([...S.cats.gasto, ...S.cats.ingreso])], sel = $('#fCat'), cur = sel.value;
  sel.innerHTML = `<option value="">${I18N.t('filter.all')}</option>` + all.map(opt).join('');
  sel.value = all.includes(cur) ? cur : '';
  syncCs(sel);
  fillTxCats(); fillFxCats(); fillIfCats();
}
function fillTxCats(sel) {
  const s = $('#tCat');
  s.innerHTML = S.cats[$('#tType').value].map(opt).join('');
  if (sel) s.value = sel;
  syncCs(s);
}
function render() {
  const c = calc(), none = !S.tx.length;
  if (none) $('#alerts').innerHTML = ''; else renderAlerts(c);
  pintarCierre();
  renderStats(c); renderSimple(c); renderQc(); renderNotas();
  $('#v-graf').classList.toggle('no-data', none);
  $('#gEmpty').innerHTML = none ? '<div class="card es">' + emptyHTML('graf', I18N.t('empty.graf.title'), I18N.t('empty.graf.sub'), 'new', I18N.t('empty.cta')) + '</div>' : '';
  FX.stagger($('#alerts')); FX.stagger($('#stats')); FX.count($('#stats'));
  fillCats(); charts(c); view(); renderFx(); renderStatsView(); renderGoals(); renderDeudas(); renderTip(); renderSim(); pintarRespaldo(); pintarBotonLimites(); programarAvisos(); icons();   // programarAvisos solo toca Android si la lista cambió   // icons() aquí porque view() ya no corre con la lista oculta
  cuadrarVista();   /* si el modo cambió (por ejemplo al restaurar un respaldo), deja visible una pantalla que exista en ese modo */
}
function commit() { syncAportes(S); const ok = save(); if (ok !== false) { marcarFecha(ULTIMO_CAMBIO); if (!leerFecha(PRIMER_USO)) marcarFecha(PRIMER_USO); } render(); return ok; }   /* false si no se pudo guardar */
function syncInputs() { $('#budget').value = S.budget ? fromC(S.budget) : ''; pintarBotonLimites(); }
const applyTheme = () => document.documentElement.dataset.theme = S.theme || 'dark';

/* ---------- Validación ---------- */
const FIELD = { monto: 'tAmount', fecha: 'tDate', categoria: 'tCat', descripcion: 'tDesc' };
function showErr(e) {
  if (Object.keys(e).length) snd('error');
  Object.entries(FIELD).forEach(([k, id]) => {
    const l = $('#' + id).closest('label'); l.classList.remove('bad'); if (e[k]) { void l.offsetWidth; l.classList.add('bad'); }
    $('#e-' + id).textContent = tE(e[k]);
  });
}

/* ---------- CRUD de transacciones ---------- */
let editId = null;
/* ---------- Formulario rápido ---------- */
const METODOS = ['efectivo', 'tarjeta', 'transferencia'];
/* Última categoría usada en ese tipo (gasto o ingreso), si todavía existe */
function catRecordada(tipo) {
  const ultima = (S.pref.ultCat || {})[tipo];
  return S.cats[tipo].includes(ultima) ? ultima : '';
}
let sugDesc = [];   /* descripciones ya usadas del tipo elegido, con su categoría (core.js) */
/* Gasto / Ingreso con dos botones; el valor vive en el campo oculto #tType */
function ponerTipo(tipo, categoria) {
  $('#tType').value = tipo;
  document.querySelectorAll('#tTypeSeg button').forEach(b => {
    const elegido = b.dataset.v === tipo;
    b.classList.toggle('on', elegido); b.setAttribute('aria-pressed', String(elegido));
  });
  fillTxCats(categoria !== undefined ? categoria : catRecordada(tipo));
  sugDesc = sugerenciasDesc(S.tx, tipo);
  $('#tDescs').innerHTML = sugDesc.map(x => `<option value="${esc(x.desc)}"></option>`).join('');
  placeholderDesc(); avisoFechaFutura();
}
/* Si la descripción se deja vacía se guarda el nombre de la categoría: el placeholder lo anticipa */
function placeholderDesc() { $('#tDesc').placeholder = nm($('#tCat').value) || ''; }
/* Al elegir (o terminar de escribir) una descripción ya usada, pone la categoría que tuvo */
function categoriaPorDescripcion() {
  const cat = categoriaDeDesc(sugDesc, $('#tDesc').value);
  if (!cat || !S.cats[$('#tType').value].includes(cat) || $('#tCat').value === cat) return;
  $('#tCat').value = cat; placeholderDesc();
}
$('#tTypeSeg').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b && b.dataset.v !== $('#tType').value) ponerTipo(b.dataset.v);
});
$('#tCat').addEventListener('change', placeholderDesc);
$('#tDesc').addEventListener('change', categoriaPorDescripcion);
/* elegir de la lista de sugerencias llega como «insertReplacementText» (o sin tipo en algunos navegadores) */
$('#tDesc').addEventListener('input', e => { if (!e.inputType || e.inputType === 'insertReplacementText') categoriaPorDescripcion(); });

function openTx(id, tipoInicial, datos) {
  editId = id || null;
  const metodo = METODOS.includes(S.pref.ultMetodo) ? S.pref.ultMetodo : 'efectivo';
  const t = id ? S.tx.find(x => x.id === id)
    : { tipo: tipoInicial || 'gasto', monto: '', fecha: iso(new Date()), categoria: undefined, descripcion: '', metodo, notas: '', ...(datos || {}) };   /* datos: valores de partida (la captura rápida) */
  $('#dlgTitle').textContent = id ? I18N.t('tx.title_edit') : I18N.t('tx.title_new');
  ponerTipo(t.tipo, t.categoria);
  $('#tAmount').value = t.monto === '' ? '' : fromC(t.monto); $('#tDate').value = t.fecha; $('#tDesc').value = t.descripcion;
  $('#tPay').value = t.metodo; $('#tNotes').value = t.notas;
  showErr({}); $('#err').textContent = ''; $('#tApartar').checked = !!t.apartar; avisoFechaFutura();
  if (!$('#dlgTx').open) $('#dlgTx').showModal();
  else $('#dlgTx').dataset.inicial = valoresForm($('#frm'));   /* «añadir otro»: la foto para «¿Descartar?» es el formulario nuevo */
  if (!id) $('#tAmount').focus();   /* nuevo: directo al monto (en el celular abre el teclado numérico) */
}
/* Si la fecha es futura, avisa que el movimiento quedará programado */
const esFutura = f => fechaOk(f) && f > iso(new Date());
/* Aviso de fecha futura y «Apartar desde hoy» (solo para un gasto programado) */
function avisoFechaFutura() {
  const f = $('#tDate').value, futura = esFutura(f);
  $('#tDateHint').textContent = futura ? I18N.t('tx.scheduled_hint', { f: fmtLong(f) }) : '';
  $('#tApartarBox').hidden = !(futura && $('#tType').value === 'gasto');
}
$('#tDate').addEventListener('change', avisoFechaFutura);
$('#tDate').addEventListener('input', avisoFechaFutura);
const alertState = () => { const c = calc(); return { over: S.budget > 0 && c.mG > S.budget, neg: c.bal < 0 }; };
/* Cómo va el límite de una categoría este mes ({ nivel, gastado, limite, pct… }) o null si no tiene límite */
const nivelLimite = cat => { const x = limitesMes().find(l => l.cat === cat); return x || null; };
$('#frm').addEventListener('submit', e => {
  e.preventDefault();
  const t = { tipo: $('#tType').value, monto: toC($('#tAmount').value), fecha: $('#tDate').value, categoria: $('#tCat').value,
    descripcion: $('#tDesc').value.trim(), metodo: $('#tPay').value, notas: $('#tNotes').value.trim() };
  t.apartar = esFutura(t.fecha) && t.tipo === 'gasto' && $('#tApartar').checked;   /* apartar solo tiene sentido en un gasto con fecha futura */
  const er = validate(t); showErr(er);
  if (Object.keys(er).length) { $('#err').textContent = I18N.t('err.fields'); return; }
  $('#err').textContent = '';
  if (!t.descripcion) t.descripcion = nm(t.categoria);   /* sin descripción: el nombre de la categoría */
  if (!editId) {   /* recordar para el próximo: categoría de este tipo y método de pago */
    S.pref.ultCat = Object.assign({}, S.pref.ultCat, { [t.tipo]: t.categoria });
    S.pref.ultMetodo = t.metodo;
  }
  const a1 = alertState();   /* estado de alertas antes de guardar */
  const lim1 = t.tipo === 'gasto' ? nivelLimite(t.categoria) : null;
  if (editId) Object.assign(S.tx.find(x => x.id === editId), t); else S.tx.push({ id: uid(), ...t });
  const nuevo = !editId;
  if (!nuevo || S.pref.autoClose) $('#dlgTx').close();
  if (commit()) {
    toast(t.fecha > iso(new Date()) ? I18N.t('toast.tx_scheduled', { f: fmtLong(t.fecha) }) : nuevo ? I18N.t('toast.tx_saved') : I18N.t('toast.tx_updated'), { sfx: nuevo ? (t.tipo === 'ingreso' ? 'income' : 'expense') : 'saved' });
    const a2 = alertState(); if ((a2.over && !a1.over) || (a2.neg && !a1.neg)) setTimeout(() => snd('warn'), 320);   /* aviso si este movimiento rebasa el presupuesto o deja el saldo en rojo */
    const lim2 = t.tipo === 'gasto' ? nivelLimite(t.categoria) : null;
    const orden = { pos: 0, warn: 1, neg: 2 };
    if (lim1 && lim2 && orden[lim2.nivel] > orden[lim1.nivel]) {   /* este gasto cruzó el 80 % o el 100 % del límite de su categoría */
      const datos = { c: nm(lim2.cat), a: moneyC(lim2.gastado), b: moneyC(lim2.limite), p: lim2.pct.toFixed(0) };
      setTimeout(() => toast(I18N.t(lim2.nivel === 'neg' ? 'cb.toast100' : 'cb.toast80', datos), { type: 'info', sfx: 'warn', ms: 7000 }), 450);
    }
  }
  if (nuevo && !S.pref.autoClose) openTx(null, t.tipo);   /* sigue abierta para añadir otro (mismo tipo) */
});
// Confirmación propia (reemplaza a confirm() y prompt()): true/false, o el texto escrito si lleva input
function confirmDialog({ title, text = '', ok = I18N.t('btn.ok'), no = I18N.t('btn.cancel'), danger = false, icon, input }) {
  return new Promise(res => {
    const d = $('#dlgConfirm'), y = $('#cfYes'), inp = $('#cfInput');
    $('#cfTitle').textContent = title; $('#cfText').textContent = text; $('#cfText').hidden = !text;
    $('#cfIco').innerHTML = svgIcon(icon || (input !== undefined ? 'pencil' : danger ? 'trash-2' : 'circle-alert'));
    y.textContent = ok; $('#cfNo').textContent = no; y.classList.toggle('danger-solid', danger); d.classList.toggle('danger', danger);
    inp.hidden = input === undefined; inp.value = input || '';
    const done = v => { if (v) d.dataset.quiet = '1'; d.close(); res(v ? (input !== undefined ? inp.value.trim() : true) : false); };   /* al decir «Sí» suena la acción, no el cierre */
    y.onclick = () => done(true);
    $('#cfNo').onclick = () => done(false);
    inp.onkeydown = e => { if (e.key === 'Enter') done(true); };
    d.oncancel = e => { e.preventDefault(); done(false); };   // tecla Esc o gesto de cerrar
    d.onclick = e => { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) done(false); };  // clic en el fondo
    d.showModal();
    if (input !== undefined) { inp.focus(); inp.select(); } else $('#cfNo').focus();
  });
}

/* Los avisos van dentro de la ventana abierta que está encima. Si no, la ventana (modal) los tapa:
   en el celular la hoja de abajo los cubre y su botón (por ejemplo «Deshacer») no se puede tocar. */
function colocarToasts() {
  const box = $('#toasts'), abiertas = [...document.querySelectorAll('dialog[open]')], destino = abiertas[abiertas.length - 1] || document.body;
  if (box.parentNode !== destino) destino.append(box);
}
// Toast: aviso corto con borde de color por tipo, acción opcional y pausa al pasar el cursor
function toast(text, { type = 'ok', action, onAction, ms = 4000, sfx } = {}) {
  snd(sfx !== undefined ? sfx : type === 'err' ? 'error' : null);   /* los errores suenan solos; los demás avisos piden su sonido */
  colocarToasts();
  const box = $('#toasts'), el = document.createElement('div');
  el.className = 'toast ' + type; el.setAttribute('role', 'status'); el.style.setProperty('--ms', ms + 'ms');
  el.innerHTML = svgIcon({ ok: 'check', err: 'triangle-alert', info: 'circle-alert' }[type]) + `<span>${esc(text)}</span>` + (action ? `<button class="tbtn">${esc(action)}</button>` : '');
  while (box.children.length >= 3) box.firstChild.remove();
  box.append(el);
  let left = ms, t0 = 0, timer = 0;
  const close = () => { clearTimeout(timer); if (!el.isConnected || el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 250); };
  const start = () => { t0 = Date.now(); timer = setTimeout(close, left); };
  el.addEventListener('pointerenter', () => { clearTimeout(timer); left -= Date.now() - t0; });
  el.addEventListener('pointerleave', start);
  const b = el.querySelector('.tbtn'); if (b) b.onclick = () => { if (onAction) onAction(); close(); };
  start();
}

// Borrado con colapso de la fila y "Deshacer" durante 5 s (copia de respaldo en memoria)
function deleteTx(t) {
  const idx = S.tx.findIndex(x => x.id === t.id), btn = document.querySelector('#list [data-d="' + t.id + '"]'), row = btn && btn.closest('.tx');
  const fi = t.tipo === 'ingreso' ? S.ingFijos.find(x => x.id === t.parentId) : null, fd = t.ifFecha || t.fecha, omitir = !!fi && !fi.omitidos.includes(fd);   /* si venía de un ingreso fijo, esa fecha queda descontada para que no se cree otra vez */
  const finish = () => {
    S.tx = S.tx.filter(x => x.id !== t.id);
    if (omitir) fi.omitidos.push(fd);
    if (commit()) toast(I18N.t('toast.tx_deleted'), { type: 'info', sfx: 'delete', action: I18N.t('btn.undo'), ms: 5000, onAction: () => { S.tx.splice(Math.min(idx, S.tx.length), 0, t); if (omitir) fi.omitidos = fi.omitidos.filter(x => x !== fd); if (commit()) toast(I18N.t('toast.tx_restored'), { sfx: 'undo' }); } });
  };
  if (!row || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
  row.style.height = row.offsetHeight + 'px'; void row.offsetHeight;
  row.classList.add('leaving'); setTimeout(finish, 300);
}

$('#list').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.e) openTx(b.dataset.e);
  if (b.dataset.d) {
    const t = S.tx.find(x => x.id === b.dataset.d); if (!t) return;
    if (t.tipo === 'abono') return dejarDeContar(t.deudaId, t.abonoId);
    if (t.tipo === 'prestamo') return prestamoSinContar(t.deudaId);   /* la deuda sigue; su préstamo deja de mover el saldo */   /* el abono sigue en la deuda; solo deja de contar en el resumen */
    const ap = t.tipo === 'aporte', d = ap ? I18N.t('chip.goal', { n: nm(t.descripcion) }) : nm(t.descripcion);
    const ok = await confirmDialog({ title: I18N.t('confirm.tx_title'), text: I18N.t('confirm.tx_text', { d, m: moneyC(t.monto), f: t.fecha }), ok: I18N.t('btn.delete'), danger: true });
    if (ok) { if (ap) quitarAporte(t.goalId, t.contribId); else deleteTx(t); }
  }
});
$('#fab').onclick = () => openTx();

// Hojas inferiores en móvil: se cierran deslizando hacia abajo o tocando el fondo
function closeSheet(d) { const ev = new Event('cancel', { cancelable: true }); d.dispatchEvent(ev); if (!ev.defaultPrevented) d.close(); }
function sheet(d) {
  let y0 = null, dy = 0;
  d.addEventListener('touchstart', e => {
    if (innerWidth > 760 || d.scrollTop > 0 || e.target.closest('input,textarea,select,.cs-list')) return;
    y0 = e.touches[0].clientY; dy = 0; d.style.transition = 'none';
  }, { passive: true });
  d.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy > 0) { d.style.transform = `translateY(${dy}px)`; e.preventDefault(); } else { dy = 0; d.style.transform = ''; }
  }, { passive: false });
  d.addEventListener('touchend', () => {
    if (y0 === null) return; y0 = null;
    d.style.transition = 'transform .25s cubic-bezier(.2,.9,.3,1)';
    if (dy > 110) { d.style.transform = 'translateY(100%)'; setTimeout(() => { d.style.transform = d.style.transition = ''; closeSheet(d); }, 220); }
    else d.style.transform = '';
  });
  d.addEventListener('click', e => {
    if (innerWidth > 760 || d.id === 'dlgConfirm' || !d.open) return;   /* si un botón ya la cerró, este toque no cuenta como «fuera» */
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet(d);
  });
}

/* ---------- Formularios: no perder lo escrito ----------
   Tocar fuera, deslizar la hoja hacia abajo, Atrás y Esc disparan «cancel». Si el formulario cambió desde que se abrió,
   se pregunta antes de descartar. El botón «Cancelar» sí cierra sin preguntar (es una decisión explícita). */
const valoresForm = f => [...f.elements].filter(e => e.type !== 'button' && e.type !== 'submit' && e.tagName !== 'BUTTON')
  .map(e => (e.type === 'checkbox' ? e.checked : e.value)).join('\u0001');
document.querySelectorAll('dialog').forEach(d => {
  const f = d.querySelector('form[novalidate]'); if (!f || d.id === 'dlgSim') return;   /* el simulador no guarda nada */
  new MutationObserver(() => { if (d.open) d.dataset.inicial = valoresForm(f); }).observe(d, { attributes: true, attributeFilter: ['open'] });
  d.addEventListener('cancel', async e => {
    if (!d.open || d.dataset.inicial === undefined || valoresForm(f) === d.dataset.inicial) return;
    e.preventDefault();
    const descartar = await confirmDialog({ title: I18N.t('form.discard_title'), text: I18N.t('form.discard_text'), ok: I18N.t('form.discard_ok'), no: I18N.t('form.discard_no'), danger: true, icon: 'triangle-alert' });
    if (descartar && d.open) d.close();
  });
});

// Deslizar un movimiento a la izquierda revela el botón de borrar (solo móvil)
(function swipeRows() {
  let row = null, open = null, x0 = 0, y0 = 0, dx = 0, lock = null;
  const L = $('#list');
  const reset = r => {
    if (!r) return;
    r.style.transition = 'transform .25s cubic-bezier(.2,.9,.3,1)'; r.style.transform = '';
    setTimeout(() => { if (!r.style.transform) r.classList.remove('sw'); }, 260);
    if (open === r) open = null;
  };
  L.addEventListener('touchstart', e => {
    const r = e.target.closest('.tx');
    if (innerWidth > 760 || !r || e.target.closest('button')) return;
    if (open && open !== r) reset(open);
    row = r; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; lock = null; row.style.transition = 'none';
  }, { passive: true });
  L.addEventListener('touchmove', e => {
    if (!row) return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (!lock) lock = Math.abs(mx) > Math.abs(my) ? 'x' : 'y';
    if (lock === 'y') return;
    row.classList.add('sw');
    dx = Math.max(-120, Math.min(0, (open === row ? -96 : 0) + mx));
    row.style.transform = `translateX(${dx}px)`;
  }, { passive: true });
  L.addEventListener('touchend', () => {
    if (!row) return;
    const r = row; row = null;
    if (lock === 'x' && dx < -80) {
      r.style.transition = 'transform .25s cubic-bezier(.2,.9,.3,1)'; r.style.transform = 'translateX(-96px)';
      if (open !== r) { open = r; if (navigator.vibrate) navigator.vibrate(10); }
    } else reset(r);
  });
  document.addEventListener('touchstart', e => { if (open && !e.target.closest('.tx')) reset(open); }, { passive: true });
})();
$('#btnNew').onclick = () => openTx();
$('#tCancel').onclick = () => $('#dlgTx').close();
['tAmount', 'xAmount', 'xTotal', 'gTarget', 'aAmount', 'simMonto', 'ifMonto', 'ifDia', 'fMin', 'fMax', 'budget'].forEach(id => $('#' + id).addEventListener('keydown', e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); }));
$('#frm').addEventListener('input', e => {
  const l = e.target.closest('label'); if (!l) return;
  l.classList.remove('bad'); const s = l.querySelector('.fe'); if (s) s.textContent = '';
  $('#err').textContent = '';
});

/* ---------- Presupuesto y meta ---------- */
['budget'].forEach(k => $('#' + k).addEventListener('change', e => {
  const raw = e.target.value, v = parseFloat(raw), ok = raw === '' || (v >= 0 && v <= 1e9);
  e.target.closest('label').classList.toggle('bad', !ok);
  $('#e-' + k).textContent = ok ? '' : I18N.t('err.budget');
  if (!ok) return;
  S[k] = v ? toC(raw) : 0; syncInputs(); commit();
}));

/* ---------- Filtros ---------- */
/* Rendimiento: el texto y los montos esperan 200 ms antes de filtrar; la lista muestra 200 filas y el resto con "Mostrar más" */
const deb = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const PAGE = 200; let lim = PAGE;
['q', 'fMin', 'fMax'].forEach(id => $('#' + id).addEventListener('input', deb(() => { lim = PAGE; view(); })));
['fType', 'fCat', 'fFrom', 'fTo', 'sort'].forEach(id => $('#' + id).addEventListener('input', () => { lim = PAGE; view(); }));
$('#fClear').onclick = () => { ['q', 'fType', 'fCat', 'fFrom', 'fTo', 'fMin', 'fMax'].forEach(i => $('#' + i).value = ''); lim = PAGE; view(); };

/* ---------- Categorías ---------- */
function renderCats() {
  $('#catBox').innerHTML = ['gasto', 'ingreso'].map(t => `<h3>${t === 'gasto' ? I18N.t('cats.exp') : I18N.t('cats.inc')}</h3><ul class="cats">` +
    S.cats[t].map(c => `<li><span>${esc(nm(c))}</span><span>
      <button class="btn ghost sm" data-t="${t}" data-n="${esc(c)}" data-a="e" aria-label="${I18N.t('btn.edit')}"><i data-lucide="pencil"></i></button>
      <button class="btn ghost sm danger" data-t="${t}" data-n="${esc(c)}" data-a="d" aria-label="${I18N.t('btn.delete')}"><i data-lucide="trash-2"></i></button></span></li>`).join('') + '</ul>').join('');
  icons();
}
$('#btnCats').onclick = () => { renderCats(); $('#dlgCats').showModal(); };
$('#cClose').onclick = () => $('#dlgCats').close();
$('#catBox').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const { t, n, a } = b.dataset, l = S.cats[t];
  if (a === 'd') {
    if (S.tx.some(x => x.tipo === t && x.categoria === n) || (t === 'gasto' && S.fixed.some(x => x.categoria === n)) || (t === 'ingreso' && S.ingFijos.some(x => x.categoria === n))) return toast(I18N.t('err.cat_used'), { type: 'err' });
    if (l.length < 2) return toast(I18N.t('err.cat_last'), { type: 'err' });
    if (!(await confirmDialog({ title: I18N.t('confirm.cat_title'), text: I18N.t('confirm.cat_text', { n: nm(n) }), ok: I18N.t('btn.delete'), danger: true }))) return;
    S.cats[t] = l.filter(c => c !== n);
    if (t === 'gasto') delete S.catBudget[n];
  } else {
    const v = (await confirmDialog({ title: I18N.t('confirm.cat_rename'), ok: I18N.t('btn.save'), input: n })) || '';
    if (!v || v === n) return;
    if (l.some(c => c.toLowerCase() === v.toLowerCase())) return toast(I18N.t('err.cat_dup'), { type: 'err' });
    l[l.indexOf(n)] = v; S.tx.forEach(x => { if (x.tipo === t && x.categoria === n) x.categoria = v; });
    if (t === 'gasto') S.fixed.forEach(x => { if (x.categoria === n) x.categoria = v; });
    if (t === 'gasto' && S.catBudget[n]) { S.catBudget[v] = S.catBudget[n]; delete S.catBudget[n]; }   /* el límite sigue a la categoría */
    if (t === 'ingreso') S.ingFijos.forEach(x => { if (x.categoria === n) x.categoria = v; });
  }
  save(); renderCats(); render(); snd(a === 'd' ? 'delete' : 'saved');
});
$('#frmCat').addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#cType').value, v = $('#cName').value.trim(), l = S.cats[t];
  if (!v) return;
  if (l.some(c => c.toLowerCase() === v.toLowerCase())) return toast(I18N.t('err.cat_dup'), { type: 'err' });
  l.push(v); $('#cName').value = ''; save(); renderCats(); render(); snd('saved');
});

/* ---------- Respaldos: copia previa, deshacer, copiar y pegar, CSV, importar y borrar todo ----------
   Dentro del APK no se pueden descargar archivos con <a download>, así que el respaldo viaja como texto:
   se copia al portapapeles y se guarda donde quieras (notas, WhatsApp, correo); para restaurarlo se pega.
   Antes de reemplazar los datos (importar, restaurar, borrar todo o deshacer) se guarda una copia previa en BK. */
const esApp = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());   /* true dentro del APK */
const esIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);   /* iPhone o iPad (el iPad se presenta como Mac) */
function fechaHora(texto) {
  const d = new Date(texto);
  return isNaN(d) ? '—' : d.toLocaleString(FMT.loc, { dateStyle: 'medium', timeStyle: 'short' });
}
function leerCopiaPrevia() {   /* { motivo, exportado, state } o null */
  try {
    const raw = localStorage.getItem(BK), r = raw ? parseBackup(raw) : null;
    return r && r.ok ? { motivo: JSON.parse(raw).motivo, exportado: r.exportado, state: r.state } : null;
  } catch (e) { return null; }
}
/* Guarda los datos actuales antes de reemplazarlos. Si no cabe en el almacenamiento, el cambio NO se hace. */
function guardarCopiaPrevia(motivo) {
  try {
    const copia = JSON.parse(exportState(S, new Date()));
    copia.motivo = motivo;
    localStorage.setItem(BK, JSON.stringify(copia));
    resumenCopia = { motivo, exportado: copia.exportado };
    return true;
  } catch (e) {
    toast(I18N.t('err.bk_full'), { type: 'err', ms: 9000 });
    return false;
  }
}
/* Reemplaza todos los datos por "nuevo" (con copia previa) y ofrece deshacer en el aviso */
function reemplazarDatos(nuevo, motivo, mensaje) {
  if (!guardarCopiaPrevia(motivo)) return false;
  S = nuevo;
  materialize(); materializeIf(); materializePlanes();   /* pagos fijos y de planes que tocaron desde la fecha del respaldo */
  applyTheme(); applyCfg(); syncInputs();
  if (commit()) toast(mensaje, { type: 'info', sfx: 'saved', action: I18N.t('btn.undo'), ms: 8000, onAction: () => deshacer(true) });
  return true;
}
/* Vuelve a la copia previa. Los datos de ahora quedan como nueva copia, así que deshacer otra vez = rehacer. */
async function deshacer(sinPreguntar = false) {
  const copia = leerCopiaPrevia();
  if (!copia) return toast(I18N.t('err.undo'), { type: 'err' });
  if (!sinPreguntar) {
    const texto = I18N.t('confirm.undo_text', { m: I18N.t('bk.m.' + copia.motivo), f: fechaHora(copia.exportado) });
    if (!(await confirmDialog({ title: I18N.t('confirm.undo_title'), text: texto, ok: I18N.t('btn.undo'), icon: 'undo-2' }))) return;
  }
  if (!guardarCopiaPrevia('undo')) return;
  S = fixState(copia.state);
  applyTheme(); applyCfg(); syncInputs();
  if (commit()) toast(I18N.t('toast.undone'), { type: 'ok', sfx: 'undo' });
}
/* Fecha y motivo de la copia previa, en memoria para no leer toda la copia en cada render (undefined = aún no se leyó) */
let resumenCopia;
function infoCopia() {
  if (resumenCopia === undefined) { const c = leerCopiaPrevia(); resumenCopia = c ? { motivo: c.motivo, exportado: c.exportado } : null; }
  return resumenCopia;
}
/* Texto de la tarjeta de respaldo: último respaldo copiado y botón Deshacer (solo si hay copia previa) */
function pintarRespaldo() {
  const info = $('#bkInfo'), boton = $('#btnUndo'), detalle = $('#undoInfo'); if (!info) return;
  let ultimo = null; try { ultimo = localStorage.getItem(ULTIMO_BK); } catch (e) {}
  info.textContent = ultimo ? I18N.t('bk.last', { f: fechaHora(ultimo) }) : I18N.t('bk.never');
  $('#btnBkFile').hidden = !puedeArchivo();
  $('#btnBkCopy').classList.toggle('ghost', puedeArchivo());   /* con archivo disponible, ese es el principal */
  const kb = kbUsados(espacioUsado(localStorage, KEY)), lleno = kb >= LIMITE_KB * 0.8;   /* desde el 80 %, en color de aviso */
  $('#bkEspacio').textContent = I18N.t(lleno ? 'bk.space_low' : 'bk.space', { kb, max: LIMITE_KB });
  $('#bkEspacio').classList.toggle('warn-txt', lleno);
  const danadas = clavesDanadas();   /* copias de datos que no se pudieron leer: se pueden copiar para revisarlas o borrar */
  $('#bkDanados').hidden = !danadas.length;
  if (danadas.length) $('#bkDanadosTxt').textContent = I18N.t('data.damaged_n', { n: danadas.length });
  const copia = infoCopia();
  boton.hidden = !copia; detalle.hidden = !copia;
  if (copia) detalle.textContent = I18N.t('bk.undo_info', { m: I18N.t('bk.m.' + copia.motivo), f: fechaHora(copia.exportado) });
  pintarCopias();
}
/* ---------- Cierre de mes: del día 1 al 7, resumen del mes anterior hasta que tocas «Listo» ---------- */
const nombreMes = m => new Date(+m.slice(0, 4), +m.slice(5, 7) - 1, 1).toLocaleDateString(S.lang === 'en' ? 'en-US' : 'es-MX', { month: 'long' });
function pintarCierre() {
  const caja = $('#cierre'), mes = mesCierre(new Date());
  const r = mes && S.pref.cierreVisto !== mes ? cierreMes(txHechos(), mes, S.catBudget, S.cats.gasto) : null;   /* core.js */
  if (!r) { caja.innerHTML = ''; return; }
  const filas = [
    [I18N.t('close.inc'), moneyC(r.ingresos), 'pos'],
    [I18N.t('close.exp'), moneyC(r.gastos), 'neg'],
    [I18N.t('close.save'), moneyC(r.ahorro), r.ahorro < 0 ? 'neg' : 'pos']
  ];
  const notas = [];
  if (r.ahorro < 0) notas.push(I18N.t('close.deficit', { a: moneyC(-r.ahorro) }));
  else if (r.pctAhorro !== null) notas.push(I18N.t('close.save_pct', { p: r.pctAhorro.toFixed(0) }));
  if (r.cambioGasto !== null) {
    const p = Math.abs(r.cambioGasto).toFixed(0), m = nombreMes(r.mesAnterior);
    notas.push(p === '0' ? I18N.t('close.same', { m }) : I18N.t(r.cambioGasto < 0 ? 'close.less' : 'close.more', { p, m }));
  }
  if (r.top) notas.push(I18N.t('close.top', { c: esc(nm(r.top.cat)), a: moneyC(r.top.monto), p: r.top.pct.toFixed(0) }));
  if (r.limites) notas.push(I18N.t('close.limits', { a: r.limites.cumplidos, b: r.limites.total }));
  caja.innerHTML = `<section class="card cierre" aria-labelledby="cierreT">
    <h2 id="cierreT"><i data-lucide="calendar-check"></i>${I18N.t('close.title', { m: nombreMes(r.mes) })}</h2>
    <dl>${filas.map(([etiqueta, valor, clase]) => `<div><dt>${etiqueta}</dt><dd class="${clase}">${valor}</dd></div>`).join('')}</dl>
    <ul>${notas.map(n => `<li>${n}</li>`).join('')}</ul>
    <button class="btn" data-cierre="listo">${I18N.t('close.done')}</button></section>`;
}
/* «Listo»: no vuelve a salir hasta el próximo mes (se guarda en las preferencias, también en el respaldo) */
$('#cierre').addEventListener('click', e => {
  if (!e.target.closest('[data-cierre]')) return;
  S.pref.cierreVisto = mesCierre(new Date());
  commit();
});

/* ---------- Límites por categoría (Ajustes → «Límites por categoría», o tocando su tarjeta en el Resumen) ---------- */
function abrirLimites() {
  const gastado = Object.fromEntries(presupuestosCat(txHechos(), Object.fromEntries(S.cats.gasto.map(c => [c, 1])), ym(iso(new Date())), S.cats.gasto)
    .map(x => [x.cat, x.gastado]));   /* lo gastado este mes en cada categoría, para ayudar a elegir el límite */
  $('#cbList').innerHTML = S.cats.gasto.map((cat, i) => `<label class="cb-edit">
    <span>${esc(nm(cat))}<small class="muted">${I18N.t('cb.spent', { a: moneyC(gastado[cat] || 0) })}</small></span>
    <input type="number" id="cb${i}" data-cat="${esc(cat)}" min="0" step="0.01" inputmode="decimal" placeholder="${esc(I18N.t('cb.none'))}"
      value="${S.catBudget[cat] ? fromC(S.catBudget[cat]) : ''}"></label>`).join('');
  $('#cbErr').textContent = ''; sumaLimites();
  openDlg($('#dlgCatBud'));
}
/* Suma de los límites escritos; avisa si pasa del presupuesto mensual */
function sumaLimites() {
  const suma = [...document.querySelectorAll('#cbList input')].reduce((t, inp) => t + (parseFloat(inp.value) > 0 ? toC(inp.value) : 0), 0);
  const pasa = S.budget > 0 && suma > S.budget;
  $('#cbSuma').textContent = suma ? I18N.t(pasa ? 'cb.sum_over' : 'cb.sum', { a: moneyC(suma), b: moneyC(S.budget) }) : '';
  $('#cbSuma').classList.toggle('warn-txt', pasa);
}
$('#cbList').addEventListener('input', sumaLimites);
$('#cbList').addEventListener('keydown', e => { if (['e', 'E', '+', '-'].includes(e.key)) e.preventDefault(); });
$('#btnCatBud').onclick = abrirLimites;
$('#cbCancel').onclick = () => $('#dlgCatBud').close();
$('#frmCatBud').addEventListener('submit', e => {
  e.preventDefault();
  const nuevos = {}; let malos = 0;
  document.querySelectorAll('#cbList input').forEach(inp => {
    const raw = inp.value.trim(), v = parseFloat(raw), ok = raw === '' || (v >= 0 && v <= 1e9);
    inp.closest('label').classList.toggle('bad', !ok);
    if (!ok) malos++; else if (v > 0) nuevos[inp.dataset.cat] = toC(raw);
  });
  if (malos) { $('#cbErr').textContent = I18N.t('err.cb'); return; }
  S.catBudget = nuevos;
  $('#dlgCatBud').close();
  if (commit()) toast(I18N.t('cb.saved'), { sfx: 'saved' });
});
/* Texto del botón en Ajustes: cuántas categorías tienen límite */
function pintarBotonLimites() {
  const n = Object.keys(S.catBudget).length;
  $('#cbResumen').textContent = n ? I18N.t('cb.btn_n', { n }) : I18N.t('cb.btn_none');
}

/* ---------- Copias automáticas (copias.js guarda en IndexedDB; core.js decide cuándo) ---------- */
let copiasAuto = null;   /* null = aún no se leyeron; 'no' = este navegador no deja usar IndexedDB; si no, la lista */
let diaRevisado = '';    /* para revisar como mucho una vez al día al volver a la app */
async function revisarCopiaAuto() {
  diaRevisado = iso(new Date());
  try {
    let lista = await Copias.listar();
    const ultima = lista.length ? Date.parse(lista[0].fecha) : 0;
    const datos = { ahora: Date.now(), ultimaCopia: ultima, ultimoCambio: leerFecha(ULTIMO_CAMBIO), hayDatos: hayDatos() };
    if (tocaCopiaAuto(datos)) {
      const movs = S.tx.filter(t => !DERIVADOS.includes(t.tipo)).length;
      await Copias.guardar(exportState(S, new Date()), movs, lista);
      lista = await Copias.listar();
    }
    copiasAuto = lista;
  } catch (e) {
    console.warn('[FindTrack] copias automáticas no disponibles:', e);
    copiasAuto = 'no';
  }
  pintarCopias();
}
/* Lista de copias en Ajustes → Respaldo, cada una con su botón Restaurar */
function pintarCopias() {
  const lista = $('#bkAutoList'); if (!lista) return;
  if (copiasAuto === null) { lista.innerHTML = ''; return; }
  if (copiasAuto === 'no') { lista.innerHTML = `<li class="muted">${I18N.t('auto.unavailable')}</li>`; return; }
  if (!copiasAuto.length) { lista.innerHTML = `<li class="muted">${I18N.t('auto.none')}</li>`; return; }
  const loc = S.lang === 'en' ? 'en-US' : 'es-MX';
  lista.innerHTML = copiasAuto.map(c => {
    const d = new Date(c.fecha);   /* fecha en una línea; hora y movimientos debajo, para que no se parta */
    const dia = d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' });
    const hora = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
    return `<li><span><strong>${esc(dia)}</strong>
    <small class="muted">${esc(hora)} · ${I18N.t('auto.movs', { n: c.movs })}</small></span>
    <button class="btn ghost" data-copia="${esc(c.id)}"><i data-lucide="history"></i>${I18N.t('btn.restore')}</button></li>`;
  }).join('');
  icons();
}
/* Restaurar una copia: mismo camino que importar un respaldo (pide confirmación, guarda copia previa y ofrece Deshacer) */
$('#bkAutoList').addEventListener('click', async e => {
  const boton = e.target.closest('[data-copia]'); if (!boton) return;
  let texto = null;
  try { texto = await Copias.leer(boton.dataset.copia); } catch (err) {}
  const r = texto ? parseBackup(texto) : { ok: false };
  if (!r.ok) return toast(I18N.t('err.auto_read'), { type: 'err' });
  aplicarImportacion({ tipo: 'todo', state: r.state, exportado: r.exportado });
});
/* Claves de las copias de datos dañados (KEY_corrupto_<fecha>), de la más nueva a la más vieja */
function clavesDanadas() {
  const l = [];
  try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(KEY + '_corrupto_')) l.push(k); } } catch (e) {}
  return l.sort().reverse();
}
$('#btnDanCopy').onclick = async () => {
  let texto = ''; try { texto = localStorage.getItem(clavesDanadas()[0]) || ''; } catch (e) {}
  if (await copiarTexto(texto)) toast(I18N.t('data.damaged_copied'), { sfx: 'saved', ms: 8000 }); else abrirTexto('ver', texto);
};
$('#btnDanDel').onclick = async () => {
  if (!(await confirmDialog({ title: I18N.t('data.damaged_del_title'), text: I18N.t('data.damaged_del_text'), ok: I18N.t('btn.delete'), danger: true }))) return;
  clavesDanadas().forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  pintarRespaldo(); toast(I18N.t('data.damaged_deleted'), { type: 'info' });
};
/* Portapapeles, con una alternativa para WebView antiguos. Devuelve true si se copió. */
async function copiarTexto(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch (e) {}
  try {
    const area = document.createElement('textarea');
    area.value = texto; area.setAttribute('readonly', ''); area.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(area); area.select();
    const ok = document.execCommand('copy'); area.remove();
    return ok;
  } catch (e) { return false; }
}
/* Ventana de texto: modo 'pegar' (para restaurar) o 'ver' (si no se pudo copiar, el texto queda a la vista para copiarlo a mano) */
let modoBk = 'pegar';
function abrirTexto(modo, texto = '') {
  modoBk = modo;
  const area = $('#bkArea'), ver = modo === 'ver';
  $('#bkTitle').textContent = I18N.t(ver ? 'bk.see_title' : 'bk.paste_title');
  $('#bkText').textContent = I18N.t(ver ? 'bk.see_text' : 'bk.paste_text');
  area.value = texto; area.readOnly = ver; $('#e-bk').textContent = '';
  $('#bkCancel').textContent = I18N.t(ver ? 'btn.close' : 'btn.cancel');
  $('#bkFromClip').hidden = ver; $('#bkOk').hidden = ver;
  openDlg($('#dlgBk'));
  if (ver) { area.focus(); area.select(); } else area.focus();
}
/* Entiende un respaldo completo o, como antes, una lista de movimientos */
function leerImportacion(texto) {
  const r = parseBackup(texto);
  if (r.ok) return { tipo: 'todo', state: r.state, exportado: r.exportado };
  if (r.error === 'formato') { try { return { tipo: 'movs', ...parseImport(texto) }; } catch (e) {} }
  return { error: r.error === 'datos' ? 'err.bk_bad' : 'err.bk_invalid' };
}
/* Pide confirmación y aplica lo importado (siempre con copia previa) */
async function aplicarImportacion(info) {
  if (info.tipo === 'todo') {
    const s = info.state, movs = s.tx.filter(t => !DERIVADOS.includes(t.tipo)).length;
    const texto = I18N.t('confirm.restore_text', { f: fechaHora(info.exportado), t: movs, x: (s.fixed || []).length, i: (s.ingFijos || []).length, g: (s.goals || []).length });
    if (!(await confirmDialog({ title: I18N.t('confirm.restore_title'), text: texto, ok: I18N.t('btn.restore'), danger: true, icon: 'triangle-alert' }))) return;
    reemplazarDatos(fixState(s), 'restore', I18N.t('toast.restored'));
    return;
  }
  const { d, raw, ok } = info;   /* solo movimientos: reemplaza los movimientos y conserva lo demás */
  if (!(await confirmDialog({ title: I18N.t('confirm.imp_title'), text: I18N.t('confirm.imp_text', { a: ok.length, b: raw.length }), ok: I18N.t('btn.import') }))) return;
  const nuevo = JSON.parse(JSON.stringify(S));
  nuevo.tx = ok;
  ok.forEach(t => { if (!nuevo.cats[t.tipo].includes(t.categoria)) nuevo.cats[t.tipo].push(t.categoria); });
  if (!Array.isArray(d) && d.budget >= 0) nuevo.budget = toC(d.budget);
  reemplazarDatos(nuevo, 'import', I18N.t('toast.imp_ok', { n: ok.length }));
}

/* Un respaldo hecho (copiado o guardado como archivo): se anota la fecha y se quita el recordatorio */
function marcarRespaldo() { marcarFecha(ULTIMO_BK); pintarRespaldo(); renderAlerts(calc()); icons(); }
async function copiarRespaldo() {
  const texto = exportState(S, new Date());
  if (!(await copiarTexto(texto))) return abrirTexto('ver', texto);
  marcarRespaldo();
  toast(I18N.t('toast.bk_copied'), { sfx: 'saved', ms: 8000 });
}
/* Guardar el respaldo como archivo .json: en iPhone (y navegadores de celular) con el menú Compartir → Archivos, iCloud,
   WhatsApp…; en la computadora, descarga normal. En el APK no hay ninguna de las dos (haría falta un plugin): se copia. */
const puedeArchivo = () => !esApp() && typeof File === 'function' && typeof Blob === 'function';
async function guardarRespaldoArchivo() {
  const ahora = new Date(), nombre = nombreRespaldo(ahora), texto = exportState(S, ahora);
  let compartir = false, archivo = null;
  try { archivo = new File([texto], nombre, { type: 'application/json' }); compartir = !!(navigator.canShare && navigator.canShare({ files: [archivo] })); } catch (e) {}
  if (compartir) {
    try { await navigator.share({ files: [archivo], title: nombre }); }
    catch (e) { if (e && e.name === 'AbortError') return; return copiarRespaldo(); }   /* cerró el menú: no pasa nada; otro error: se copia */
    marcarRespaldo(); toast(I18N.t('toast.bk_file_shared'), { sfx: 'saved', ms: 8000 });
    return;
  }
  const a = document.createElement('a');   /* computadora: descarga */
  a.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  marcarRespaldo(); toast(I18N.t('toast.bk_file_saved', { n: nombre }), { sfx: 'saved', ms: 8000 });
}
const respaldarAhora = () => (puedeArchivo() ? guardarRespaldoArchivo() : copiarRespaldo());
$('#btnBkCopy').onclick = copiarRespaldo;
$('#btnBkFile').onclick = guardarRespaldoArchivo;
$('#btnBkPaste').onclick = () => abrirTexto('pegar');
$('#bkCancel').onclick = () => $('#dlgBk').close();
$('#bkFromClip').onclick = async () => {   /* algunos celulares no dejan leer el portapapeles: entonces se pega a mano */
  try { const t = await navigator.clipboard.readText(); if (t) { $('#bkArea').value = t; $('#e-bk').textContent = ''; return; } } catch (e) {}
  $('#e-bk').textContent = I18N.t('err.clip_read');
};
$('#bkOk').onclick = () => {
  if (modoBk !== 'pegar') return;
  const texto = $('#bkArea').value.trim();
  if (!texto) { $('#e-bk').textContent = I18N.t('err.bk_empty'); return; }
  const info = leerImportacion(texto);
  if (info.error) { $('#e-bk').textContent = I18N.t(info.error); return; }   /* el error se ve dentro de la ventana, no detrás */
  $('#dlgBk').close();
  aplicarImportacion(info);
};
$('#btnUndo').onclick = () => deshacer();
$('#btnCsv').onclick = async () => {
  const csv = csvTx(S.tx), n = S.tx.length;
  if (esApp()) {   /* en el APK la descarga no funciona: se copia para pegarlo en una hoja de cálculo */
    if (await copiarTexto(csv)) toast(I18N.t('toast.csv_copied', { n }), { sfx: 'saved', ms: 7000 });
    else abrirTexto('ver', csv);
    return;
  }
  if (esIOS() && navigator.canShare) {   /* iPhone: menú Compartir → «Guardar en Archivos»; la descarga no es fiable en la app de pantalla de inicio */
    const archivo = new File(['\ufeff' + csv], `findtrack_${iso(new Date())}.csv`, { type: 'text/csv' });
    if (navigator.canShare({ files: [archivo] })) {
      try { await navigator.share({ files: [archivo] }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }   /* cerró el menú: no hace nada */
    }
    if (await copiarTexto(csv)) toast(I18N.t('toast.csv_copied', { n }), { sfx: 'saved', ms: 7000 }); else abrirTexto('ver', csv);
    return;
  }
  const a = document.createElement('a');   /* en el navegador de la computadora sí se descarga como archivo */
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `findtrack_${iso(new Date())}.csv`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(I18N.t('toast.csv', { n }), { sfx: 'saved' });
};
$('#btnImp').onclick = () => $('#file').click();
$('#file').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    const info = leerImportacion(r.result);
    if (info.error) return toast(I18N.t(info.error), { type: 'err' });
    aplicarImportacion(info);
  };
  r.readAsText(f); e.target.value = '';
};
$('#btnWipe').onclick = async () => {
  if (!(await confirmDialog({ title: I18N.t('confirm.wipe_title'), text: I18N.t('confirm.wipe_text'), ok: I18N.t('btn.wipe'), danger: true, icon: 'triangle-alert' }))) return;
  const vacio = { _v: 2, tx: [], notas: [], cats: defCats(), budget: 0, catBudget: {}, goals: [], deudas: [], theme: S.theme, fixed: [], ingFijos: [], lang: S.lang, currency: S.currency, pref: { ...S.pref } };
  reemplazarDatos(vacio, 'wipe', I18N.t('toast.wiped'));
};
/* ---------- Avisos del sistema (solo en el APK; la capa del plugin está en notify.js) ----------
   Se programan en Android los avisos de los próximos 30 días (máximo 60), calculados por avisosProximos() en core.js.
   Se reprograma al abrir la app, al volver a ella y cuando cambia algo que los afecta (se compara una firma:
   si la lista es la misma, no se toca Android). */
let permAvisos = 'unsupported', exactaOk = false, firmaAvisos = '', timerAvisos = 0;
const nombreCanal = () => I18N.t('av.channel');
/* Lista corta de nombres: «Renta, Internet y 2 más» */
function nombresCortos(lista) {
  const n = lista.map(x => nm(x));
  return n.length <= 2 ? n.join(I18N.t('av.and')) : n.slice(0, 2).join(', ') + I18N.t('av.more', { n: n.length - 2 });
}
/* «Hoy», «Mañana» o «En N días» */
const cuandoAviso = n => (n === 0 ? I18N.t('av.today') : n === 1 ? I18N.t('av.tomorrow') : I18N.t('av.in_days', { n }));
/* Título, texto y destino de cada aviso. Con «Mostrar montos» apagado no aparece ninguna cantidad. */
function textoAviso(a) {
  const conMonto = avisosPref(S.pref.avisos).montos, monto = c => (conMonto ? moneyC(c) : '');
  if (a.tipo === 'fijos') {
    const cuandoTxt = cuandoAviso(a.faltan);
    const nombres = nombresCortos(a.items.map(i => (i.tipo === 'abono' ? I18N.t('av.item_abono', { p: i.descripcion }) : i.tipo === 'aporte' ? I18N.t('av.item_aporte', { n: nm(i.descripcion) }) : i.descripcion)));
    return { title: I18N.t(a.items.length > 1 ? 'av.fx_title_n' : 'av.fx_title', { c: cuandoTxt }), body: nombres + (conMonto ? ' · ' + monto(a.total) : ''), extra: { ir: 'fijos' } };
  }
  if (a.tipo === 'ingreso') {
    const m = conMonto ? ' (' + monto(a.monto) + ')' : '';
    return { title: I18N.t('av.if_title', { n: nm(a.nombre) }), body: I18N.t(a.tarde ? 'av.if_late' : 'av.if_today', { m }), extra: { ir: 'fijos-ingresos' } };
  }
  if (a.tipo === 'meta') {
    const title = a.faltan ? I18N.t('av.goal_title', { n: nm(a.nombre), d: a.faltan }) : I18N.t('av.goal_today', { n: nm(a.nombre) });
    return { title, body: conMonto ? I18N.t('av.goal_left', { m: monto(a.falta) }) : I18N.t('av.goal_left_nomoney'), extra: { ir: 'metas' } };
  }
  if (a.tipo === 'deuda') {
    const debo = a.sentido === 'debo', cuandoTxt = cuandoAviso(a.faltan);
    return { title: I18N.t(debo ? 'av.debt_out_title' : 'av.debt_in_title', { c: cuandoTxt, p: a.persona }),
      body: a.concepto + (conMonto ? ' · ' + I18N.t('av.debt_left', { m: monto(a.falta) }) : ''), extra: { ir: 'deudas', lado: a.sentido } };
  }
  if (a.tipo === 'diario') return { title: I18N.t('av.daily_title'), body: I18N.t('av.daily_body'), extra: { ir: 'nuevo' } };
  return { title: I18N.t('av.bk_title'), body: I18N.t('av.bk_body', { d: a.dias }), extra: { ir: 'ajustes' } };   /* respaldo */
}
/* Programa los avisos un momento después del último cambio (así varios guardados seguidos son una sola vez) */
function programarAvisos(forzar) {
  clearTimeout(timerAvisos);
  timerAvisos = setTimeout(async () => {
    try {
      if (!Notify.nativo || permAvisos !== 'granted') return;
      let ultimo = null; try { ultimo = localStorage.getItem(ULTIMO_BK); } catch (e) {}
      const lista = avisosProximos(S, avisosPref(S.pref.avisos), new Date(), ultimo, 30, 60)
        .map(a => Object.assign({ at: new Date(a.at) }, textoAviso(a)));   /* 'AAAA-MM-DDTHH:MM' sin zona = hora local del celular */
      const firma = JSON.stringify(lista.map(a => [a.at.getTime(), a.title, a.body])) + '|' + exactaOk;
      if (!forzar && firma === firmaAvisos) return;   /* nada cambió: no se reprograma */
      if (await Notify.programar(lista, nombreCanal())) firmaAvisos = firma;
    } catch (e) { console.error('[FindTrack] avisos', e); }
  }, 1200);
}
/* Vuelve a leer los permisos (pudieron cambiar en Ajustes del teléfono) y reprograma si cambiaron */
async function refrescarAvisos() {
  try {
    const perm = await Notify.permiso(), exacta = await Notify.exactaPermitida(true);
    const cambio = perm !== permAvisos || exacta !== exactaOk;
    permAvisos = perm; exactaOk = exacta;
    if (cambio) pintarAvisos();
    programarAvisos(cambio);
  } catch (e) { console.error('[FindTrack] permisos de avisos', e); }
}
/* Al tocar un aviso, la app se abre en la sección que le toca */
function irAviso(extra) {
  const destino = extra && extra.ir;
  if (destino === 'fijos-ingresos') { fxTab = 'i'; go('fijos'); }
  else if (destino === 'nuevo') { go('movs'); $('#btnNew').click(); }
  else if (destino === 'deudas') { go('extras'); abrirDeudas(extra.lado); }
  else if (destino === 'metas') irMetas();
  else if (['fijos', 'ajustes', 'movs', 'resumen'].includes(destino)) go(destino);
}
/* Tarjeta «Avisos» de Ajustes. Toda la fila de un interruptor se puede tocar (más fácil con el dedo). */
function pintarAvisos() {
  const box = $('#avBody'); if (!box) return;
  const web = !Notify.nativo;   /* en el navegador y en iPhone no llegan con la app cerrada: se muestran aquí los próximos */
  const a = avisosPref(S.pref.avisos), foco = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  const estado = {
    prompt: `<p class="muted">${I18N.t('av.prompt')}</p><button class="btn" data-av="activar"><i data-lucide="bell"></i>${I18N.t('av.enable')}</button>`,
    denied: `<p class="muted">${I18N.t('av.denied')}</p>`,
    granted: `<p class="muted">${I18N.t('av.on')}</p>`
  }[permAvisos] || '';
  const estadoTxt = web ? `<p class="muted">${I18N.t('av.web')}</p>${proximosHTML()}` : estado;
  /* Fila: texto a la izquierda, interruptor a la derecha y, si hay, el control de días u hora en una línea aparte */
  const fila = (k, titulo, sub, extra = '') => `<div class="av-row" data-k="${k}"><div class="av-txt"><strong>${titulo}</strong>${sub ? `<small>${sub}</small>` : ''}</div>
    <button type="button" class="switch" role="switch" data-k="${k}" aria-checked="${!!a[k]}" aria-label="${esc(titulo)}"><i></i></button>${extra ? `<div class="av-extra">${extra}</div>` : ''}</div>`;
  const opciones = (k, lista, texto) => `<select data-sel="${k}" aria-label="${esc(I18N.t('av.days_aria'))}">${lista.map(n => `<option value="${n}"${a[k] === n ? ' selected' : ''}>${texto(n)}</option>`).join('')}</select>`;
  const diasFijos = n => (n === 0 ? I18N.t('av.same_day') : I18N.t(n === 1 ? 'av.day_before' : 'av.days_before', { n }));
  const hora = (k, etiqueta) => `<input type="time" data-hora="${k}" value="${a[k]}" aria-label="${esc(etiqueta)}">`;
  box.innerHTML = estadoTxt + `<div class="cfg-list av-list">
    ${fila('fijos', I18N.t('av.k_fijos'), I18N.t('av.k_fijos_s'), a.fijos ? opciones('fijosDias', DIAS_FIJOS, diasFijos) : '')}
    ${fila('ingresos', I18N.t('av.k_ing'), I18N.t('av.k_ing_s'))}
    ${fila('metas', I18N.t('av.k_metas'), I18N.t('av.k_metas_s'), a.metas ? opciones('metasDias', DIAS_METAS, n => I18N.t('av.days_before', { n })) : '')}
    ${fila('deudas', I18N.t('av.k_deudas'), I18N.t('av.k_deudas_s'), a.deudas ? opciones('deudasDias', DIAS_DEUDAS, diasFijos) : '')}
    ${fila('diario', I18N.t('av.k_diario'), I18N.t('av.k_diario_s'), a.diario ? hora('diarioHora', I18N.t('av.k_diario')) : '')}
    ${fila('respaldo', I18N.t('av.k_bk'), I18N.t('av.k_bk_s'))}
    ${fila('montos', I18N.t('av.k_montos'), I18N.t('av.k_montos_s'))}
    <div class="av-row av-hora"><div class="av-txt"><strong>${I18N.t('av.hour')}</strong><small>${I18N.t('av.hour_s')}</small></div>${hora('hora', I18N.t('av.hour'))}</div>
  </div>` + (permAvisos === 'granted' ? `<div class="set"><button class="btn ghost" data-av="probar"><i data-lucide="bell"></i>${I18N.t('av.test')}</button></div>` : '')
    + (permAvisos === 'granted' && !exactaOk ? `<p class="muted">${I18N.t('av.exact_t')}</p><div class="set"><button class="btn ghost" data-av="exacta"><i data-lucide="calendar-check"></i>${I18N.t('av.exact')}</button></div>` : '');
  box.querySelectorAll('select').forEach(cSelect);
  icons();
  if (foco) { const el = box.querySelector(`.switch[data-k="${foco}"]`); if (el) el.focus(); }
}
/* Versión web (iPhone): los próximos 5 avisos, para verlos al abrir la app */
function proximosHTML() {
  let ultimo = null; try { ultimo = localStorage.getItem(ULTIMO_BK); } catch (e) {}
  const lista = avisosProximos(S, avisosPref(S.pref.avisos), new Date(), ultimo, 30, 5);
  if (!lista.length) return `<p class="muted av-prox-none">${I18N.t('av.next_none')}</p>`;
  const fecha = a => new Date(a.at).toLocaleString(FMT.loc, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  return `<div class="av-prox"><strong>${I18N.t('av.next')}</strong>${lista.map(a => { const t = textoAviso(a); return `<div class="ap"><span><b>${esc(t.title)}</b><small>${esc(t.body)}</small></span><small>${fecha(a)}</small></div>`; }).join('')}</div>`;
}
function cambiarAviso(patch) {
  S.pref.avisos = avisosPref(Object.assign({}, S.pref.avisos, patch));
  save(); pintarAvisos(); programarAvisos();
}
$('#avBody').addEventListener('click', async e => {
  const accion = e.target.closest('[data-av]');
  if (accion) {
    const a = accion.dataset.av;
    if (a === 'activar') {
      permAvisos = await Notify.pedirPermiso(); exactaOk = await Notify.exactaPermitida(true);
      pintarAvisos(); programarAvisos(true);
      if (permAvisos === 'granted') toast(I18N.t('av.enabled'), { sfx: 'saved' });
    } else if (a === 'probar') {
      try { await Notify.probar(I18N.t('av.test_title'), I18N.t('av.test_body'), nombreCanal()); toast(I18N.t('av.test_sent'), { type: 'info' }); }
      catch (err) { toast(I18N.t('av.test_fail'), { type: 'err' }); }
    } else if (a === 'exacta') {
      try { exactaOk = await Notify.abrirAjustesExacta(); } catch (err) {}
      pintarAvisos(); programarAvisos(true);
    }
    return;
  }
  if (e.target.closest('select, input, .cs')) return;   /* los controles de días y hora no cambian el interruptor */
  const fila = e.target.closest('.av-row');
  if (fila) { const k = fila.dataset.k; cambiarAviso({ [k]: !avisosPref(S.pref.avisos)[k] }); snd(avisosPref(S.pref.avisos)[k] ? 'on' : 'off'); }
});
$('#avBody').addEventListener('change', e => {
  const sel = e.target.closest('select[data-sel]'), hora = e.target.closest('input[data-hora]');
  if (sel) cambiarAviso({ [sel.dataset.sel]: Number(sel.value) });
  else if (hora && hora.value) cambiarAviso({ [hora.dataset.hora]: hora.value });
});

$('#btnTheme').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; applyTheme(); const sv = save(); charts(undefined, false); applyCfg(); if (sv) toast(S.theme === 'dark' ? I18N.t('toast.theme_dark') : I18N.t('toast.theme_light'), { type: 'info' }); };
window.addEventListener('resize', () => charts(undefined, false));

/* ---------- Modo Simple (diciembre 2026) ----------
   Segunda forma de usar la app: una sola pantalla con el saldo, dos botones grandes para registrar y los últimos movimientos,
   con un menú de 3 opciones. Usa los mismos datos que el modo Completo; solo cambia lo que se muestra.
   Se elige en Configuración o con el botón del encabezado, y se guarda en las preferencias (pref.modo, también en el respaldo). */
const esSimple = () => S.pref.modo === 'simple';
const VISTAS_SIMPLE = ['simple', 'movs', 'ajustes'];
/* Botones del menú que se ven ahora (en modo Simple son 3); el orden decide el sonido y el deslizar entre secciones */
const navOrden = () => [...document.querySelectorAll('#nav button')].filter(b => b.offsetParent !== null).map(b => b.dataset.v);
function renderSimple(c = calc()) {
  const box = $('#simpleBox'); if (!box) return;
  const hoy = iso(new Date()), ayer = addDays(hoy, -1), pct = S.budget > 0 ? c.mG / S.budget * 100 : 0;
  const dia = d => d === hoy ? I18N.t('sm.today') : d === ayer ? I18N.t('sm.yesterday') : fmtLong(d);
  const ult = S.tx.map((t, i) => [t, i]).filter(([t]) => (t.tipo === 'gasto' || t.tipo === 'ingreso') && t.fecha <= hoy)
    .sort((a, b) => b[0].fecha.localeCompare(a[0].fecha) || b[1] - a[1]).slice(0, 4).map(x => x[0]);
  const avance = S.budget > 0
    ? `<div class="sm-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, pct).toFixed(0)}"><i class="${pct >= 100 ? 'bad' : pct >= 80 ? 'warn' : ''}" style="width:${Math.min(100, pct).toFixed(0)}%"></i></div><small>${I18N.t('sm.budget_used', { p: pct.toFixed(0) })}</small>`
    : `<small>${I18N.t('sm.budget_none')}</small>`;
  const fila = t => `<li class="sm-row ${t.tipo === 'ingreso' ? 'in' : ''}"><span class="sm-dot" aria-hidden="true"></span><div><strong>${esc(t.descripcion || nm(t.categoria))}</strong><small>${esc(nm(t.categoria))} · ${dia(t.fecha)}</small></div><b class="${t.tipo === 'ingreso' ? 'pos' : 'neg'}">${t.tipo === 'ingreso' ? '+' : '−'}${moneyC(t.monto)}</b></li>`;
  box.innerHTML = `<div class="sm-wrap">
    <h1 class="sm-eyebrow">${nombreMes(ym(hoy))}</h1>
    <div class="sm-hero card"><span>${I18N.t('sm.balance')}</span><strong class="sm-bal ${c.bal < 0 ? 'neg' : ''}">${moneyC(c.bal)}</strong>${avance}</div>
    ${qcHTML()}
    <div class="sm-actions${SR ? ' con-mic' : ''}"><button type="button" class="sm-btn out" data-sm="gasto"><i data-lucide="minus"></i>${I18N.t('sm.expense')}</button>${SR ? `<button type="button" class="sm-mic" data-sm="mic" aria-label="${esc(I18N.t('sm.mic'))}"><i data-lucide="mic"></i></button>` : ''}<button type="button" class="sm-btn in" data-sm="ingreso"><i data-lucide="plus"></i>${I18N.t('sm.income')}</button></div>
    <div class="sm-head"><h2>${I18N.t('sm.recent')}</h2>${ult.length ? `<button type="button" class="sm-link" data-sm="movs">${I18N.t('sm.all')}</button>` : ''}</div>
    ${ult.length ? `<ul class="sm-list">${ult.map(fila).join('')}</ul>` : `<p class="muted">${I18N.t('sm.empty')}</p>`}
  </div>`;
}
$('#simpleBox').addEventListener('click', e => {
  const b = e.target.closest('[data-sm]'); if (!b) return;
  const k = b.dataset.sm;
  if (k === 'gasto' || k === 'ingreso') openTx(undefined, k);
  else if (k === 'movs') go('movs');
  else if (k === 'mic') dictar($('#simpleBox form.qc'));
});
function cambiarModo(m) {
  if (esSimple() === (m === 'simple')) return;
  setPref({ modo: m });
  renderSimple(); icons();
  go(m === 'simple' ? 'simple' : 'resumen');
  if ($('#dlgCfg').open) $('#dlgCfg').close();
  toast(I18N.t(m === 'simple' ? 'sm.toast_simple' : 'sm.toast_full'), { type: 'info' });
}
/* Deja visible una pantalla que exista en el modo actual (Simple solo tiene Inicio, Movimientos y Ajustes) */
function cuadrarVista() {
  const act = document.querySelector('.view.on'); if (!act) return;
  const v = act.id.slice(2);
  if (esSimple() && !VISTAS_SIMPLE.includes(v)) go('simple');
  else if (!esSimple() && v === 'simple') go('resumen');
}
$('#btnModo').onclick = () => cambiarModo(esSimple() ? 'completo' : 'simple');

/* ---------- Captura en lenguaje natural y por voz (diciembre 2026) ----------
   Escribes o dictas «ayer gasté 2000 en el súper» (o «me compré 8 tacos a 19 cada uno y una coca que me costó 20»),
   parseCaptura (core.js) lo interpreta y una ventana pide confirmar antes de guardar. El dictado lo hace el navegador
   (SpeechRecognition): necesita internet y permiso de micrófono; si no existe, el botón no aparece y queda el micrófono del teclado. */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let quick = null, recog = null;
const qcHTML = () => `<form class="qc" autocomplete="off" novalidate>
    <div class="qc-box"><input type="text" class="qc-in" enterkeyhint="send" placeholder="${esc(I18N.t('qc.placeholder'))}" aria-label="${esc(I18N.t('qc.aria'))}">${SR ? `<button type="button" class="qc-mic${recog ? ' rec' : ''}" aria-label="${esc(I18N.t('qc.mic'))}"><i data-lucide="mic"></i></button>` : ''}<button type="submit" class="qc-go" aria-label="${esc(I18N.t('qc.go'))}"><i data-lucide="check"></i></button></div>
    <p class="qc-hint" role="status" aria-live="polite"></p>
  </form>`;
function renderQc() { const b = $('#qcMovs'); if (b) b.innerHTML = qcHTML(); }
const mismaCat = q => q.items.every(x => x.cat === q.items[0].cat);
/* Registro automático por voz: solo si todo es seguro (monto claro, categorías reconocidas, fecha no futura y un importe razonable); si no, pide confirmar */
const confiable = q => q.items.every(x => x.segura) && !(q.sobras || []).length && q.total > 0 && q.total <= toC(10000) && q.fecha <= iso(new Date());
function procesarCaptura(texto, form, { voz = false } = {}) {
  const hint = form && form.querySelector('.qc-hint'), decir = k => { if (hint) hint.textContent = k ? I18N.t(k) : ''; };
  const aprendidas = { gasto: sugerenciasDesc(S.tx, 'gasto'), ingreso: sugerenciasDesc(S.tx, 'ingreso') };
  const r = parseCaptura(texto, { hoy: iso(new Date()), cats: S.cats, aprendidas });
  if (!r.ok) return decir(r.motivo === 'vacio' ? 'qc.empty' : 'qc.no_amount');
  decir(null);
  quick = { ...r, form, separar: false, voz: voz ? texto : '', metodo: r.metodo || (METODOS.includes(S.pref.ultMetodo) ? S.pref.ultMetodo : 'efectivo') };
  if (voz && S.pref.voz !== 'confirmar' && confiable(quick)) return guardarQuick({ auto: true });
  pintarQuick();
  if (!$('#dlgQuick').open) $('#dlgQuick').showModal();
  $('#qkOk').focus();
}
function pintarQuick() {
  const q = quick; if (!q) return;
  const forzada = !mismaCat(q), sep = q.separar || forzada, etiquetaPago = (document.querySelector(`#tPay option[value="${q.metodo}"]`) || {}).textContent || q.metodo;
  $('#qkTitle').textContent = I18N.t('qk.title');
  $('#qkMeta').textContent = [I18N.t(q.tipo === 'ingreso' ? 'qk.income' : 'qk.expense'), fmtLong(q.fecha), etiquetaPago].join(' · ');
  $('#qkList').innerHTML = q.items.map((x, i) => `<li><div><strong>${esc(x.desc || nm(x.cat))}</strong><span class="qk-cat"><select data-i="${i}" aria-label="${esc(I18N.t('qk.cat_of', { d: x.desc || nm(x.cat) }))}">${S.cats[q.tipo].map(c => `<option value="${esc(c)}"${c === x.cat ? ' selected' : ''}>${esc(nm(c))}</option>`).join('')}</select>${x.segura ? '' : '<em title="?">?</em>'}</span></div><b>${moneyC(x.monto)}</b></li>`).join('')
    + (q.items.length > 1 ? `<li class="tot"><span>${I18N.t('qk.total')}</span><b>${moneyC(q.total)}</b></li>` : '');
  $('#qkSepBox').hidden = q.items.length < 2 || forzada;
  $('#qkSep').checked = q.separar; $('#qkSepTxt').textContent = I18N.t('qk.sep');
  const sobra = (q.sobras || []).length ? I18N.t('qk.leftover', { t: q.sobras.join(' · ') }) : '';   /* lo que no se entendió se muestra, nunca se pierde en silencio */
  $('#qkAviso').textContent = [sobra, q.items.some(x => !x.segura) ? I18N.t('qk.uncertain') : (forzada && q.items.length > 1 ? I18N.t('qk.sep_forced') : '')].filter(Boolean).join(' ');
  $('#qkNo').textContent = I18N.t('qk.cancel'); $('#qkEdit').textContent = I18N.t('qk.edit'); $('#qkOk').textContent = I18N.t('qk.save');
  $('#qkEdit').hidden = sep && q.items.length > 1;   /* el formulario normal edita un solo movimiento */
  $('#qkList').querySelectorAll('select').forEach(cSelect);   /* las categorías de este menú usan el mismo desplegable con diseño que el resto de la app */
}
/* Los movimientos que se van a guardar: uno solo (con el desglose en notas) o uno por artículo */
function txDeQuick(q) {
  const lista = txBase(q);
  if (q.voz) lista.forEach(t => { t.notas = ((t.notas ? t.notas + ' · ' : '') + I18N.t('qk.voice_note', { t: q.voz })).slice(0, 240); });   /* lo dictado queda en las notas del movimiento */
  return lista;
}
function txBase(q) {
  const base = { tipo: q.tipo, fecha: q.fecha, metodo: q.metodo }, sep = q.separar || !mismaCat(q);
  const nombre = x => x.desc || nm(x.cat);
  if (sep || q.items.length === 1) return q.items.map(x => ({ ...base, monto: x.monto, categoria: x.cat, descripcion: nombre(x), notas: '' }));
  const d = q.items.map(nombre), unidas = d.slice(0, -1).join(', ') + ' ' + I18N.t('qk.and') + ' ' + d[d.length - 1];
  return [{ ...base, monto: q.total, categoria: q.items[0].cat, descripcion: unidas.slice(0, 80), notas: q.items.map(x => `${nombre(x)}: ${moneyC(x.monto)}`).join(' · ') }];
}
function guardarQuick({ auto = false } = {}) {
  const q = quick; if (!q) return;
  const lista = txDeQuick(q);
  if (lista.some(bad)) { $('#qkAviso').textContent = I18N.t('err.fields'); return; }
  const a1 = alertState(), lim1 = q.tipo === 'gasto' ? nivelLimite(lista[0].categoria) : null;
  S.pref.ultCat = Object.assign({}, S.pref.ultCat, { [q.tipo]: lista[lista.length - 1].categoria }); S.pref.ultMetodo = q.metodo;
  const ids = lista.map(t => { const id = uid(); S.tx.push({ id, ...t }); return id; });
  $('#dlgQuick').close();
  if (q.form && q.form.isConnected) { const inp = q.form.querySelector('.qc-in'); if (inp) inp.value = ''; }
  if (commit()) {
    const total = moneyC(lista.reduce((s, t) => s + t.monto, 0));
    toast(auto ? I18N.t(lista.length > 1 ? 'qk.auto_n' : 'qk.auto_1', { n: lista.length, d: lista[0].descripcion, t: total }) : I18N.t(lista.length > 1 ? 'qk.saved_n' : 'qk.saved_1', { n: lista.length, t: total }),
      { sfx: q.tipo === 'ingreso' ? 'income' : 'expense', action: I18N.t('btn.undo'), ms: auto ? 9000 : 6000, onAction: () => { S.tx = S.tx.filter(x => !ids.includes(x.id)); commit(); } });
    const a2 = alertState(); if ((a2.over && !a1.over) || (a2.neg && !a1.neg)) setTimeout(() => snd('warn'), 320);
    const lim2 = q.tipo === 'gasto' ? nivelLimite(lista[0].categoria) : null, orden = { pos: 0, warn: 1, neg: 2 };
    if (lim1 && lim2 && orden[lim2.nivel] > orden[lim1.nivel]) {
      const datos = { c: nm(lim2.cat), a: moneyC(lim2.gastado), b: moneyC(lim2.limite), p: lim2.pct.toFixed(0) };
      setTimeout(() => toast(I18N.t(lim2.nivel === 'neg' ? 'cb.toast100' : 'cb.toast80', datos), { type: 'info', sfx: 'warn', ms: 7000 }), 450);
    }
  }
  quick = null;
}
/* Silencio que cierra el dictado: las pausas entre frases ya no lo cortan (antes se cerraba al primer silencio) */
const PAUSA_DICTADO_MS = 3000;
function dictar(form) {
  if (!form) return;
  /* La pantalla se redibuja mientras se dicta (render() reconstruye el formulario), así que nunca se guarda una referencia fija: se busca el formulario vigente */
  const esNota = form.classList.contains('nt');
  const pantalla = esNota ? '#ntForm' : form.closest('#simpleBox') ? '#simpleBox form.qc' : '#qcMovs form.qc';
  const vigente = () => document.querySelector(pantalla) || form;
  const pon = k => { const h = vigente().querySelector('.qc-hint'); if (h) h.textContent = k; };
  if (recog) { recog.stop(); return; }   /* segundo toque: parar */
  if (!SR) { pon(I18N.t('qc.mic_fail')); return; }
  let ultimo = '', fallo = false, corte = null;
  const r = recog = new SR();
  r.lang = 'es-MX'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
  const armarCorte = () => { clearTimeout(corte); corte = setTimeout(() => { try { r.stop(); } catch (_) {} }, PAUSA_DICTADO_MS); };
  const micros = () => document.querySelectorAll('.qc-mic, .sm-mic');
  r.onstart = () => { micros().forEach(b => b.classList.add('rec')); pon(I18N.t('qc.listening')); armarCorte(); };
  r.onresult = e => {
    let t = ''; for (const x of e.results) t += (t ? ' ' : '') + x[0].transcript.trim();   /* cada frase se separa con espacio */
    t = t.trim(); ultimo = t;
    const en = vigente().querySelector('.qc-in'); if (en) en.value = t;
    armarCorte();
  };
  r.onerror = e => { pon(I18N.t(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'qc.mic_denied' : e.error === 'network' ? 'qc.mic_net' : e.error === 'no-speech' ? 'qc.mic_nospeech' : 'qc.mic_fail')); fallo = true; };
  r.onend = () => {
    clearTimeout(corte); micros().forEach(b => b.classList.remove('rec')); recog = null;
    const texto = ultimo;   /* todo lo dictado en la sesión, incluidas las frases sin cerrar */
    if (!fallo && texto) (esNota ? procesarNota : procesarCaptura)(texto, vigente(), { voz: true });
    else if (!fallo) pon(I18N.t('qc.mic_nospeech'));
  };
  try { r.start(); } catch (_) { recog = null; pon(I18N.t('qc.mic_fail')); }
}
/* ---------- Notas y pendientes (diciembre 2026) ----------
   Viven aparte del dinero: no entran a S.tx, así que no tocan saldo, gastos, ingresos ni estadísticas.
   Cada nota puede tener título, tipo (Idea, Regalo, Lista, Recordatorio u Otra), día, hora, valor estimado,
   ser un pendiente y tener varias cosas distintas (elementos que se marcan por separado). */
function procesarNota(texto, form, { voz = false } = {}) {
  const hint = form && form.querySelector('.qc-hint'), decir = k => { if (hint) hint.textContent = k ? I18N.t(k) : ''; };
  const r = parseNota(texto, { hoy: iso(new Date()) });
  if (!r.ok) return decir('nt.empty');
  const nota = { id: uid(), titulo: '', texto: r.texto, pendiente: r.pendiente, categoria: r.categoria, fecha: r.fecha, hora: r.hora, valor: r.valor, varias: false, items: [], hecha: false, creada: iso(new Date()), voz: !!voz };
  S.notas.push(nota);
  decir(null);
  if (form && form.isConnected) { const inp = form.querySelector('.qc-in'); if (inp) inp.value = ''; }
  if (commit()) toast(I18N.t(r.pendiente ? 'nt.saved_task' : 'nt.saved_note'), { sfx: 'saved', action: I18N.t('btn.undo'), ms: 6000, onAction: () => { S.notas = S.notas.filter(x => x.id !== nota.id); commit(); } });
}
const ntNombre = x => x.titulo || x.texto || (x.items[0] && x.items[0].t) || '';
function renderNotas() {
  const box = $('#ntList'); if (!box) return;
  const hoy = iso(new Date()), ntIn = $('#ntIn');
  if (ntIn) { ntIn.placeholder = I18N.t('nt.ph'); ntIn.setAttribute('aria-label', I18N.t('nt.aria')); }
  const info = $('#ntInfo'); if (info) info.textContent = I18N.t('nt.info');
  if (!S.notas.length) { box.innerHTML = `<p class="muted">${I18N.t('nt.list_empty')}</p>`; return; }
  const pendientes = S.notas.filter(x => x.pendiente).sort((a, b) => (a.hecha - b.hecha) || (a.fecha || '9999').localeCompare(b.fecha || '9999') || (a.hora || '99:99').localeCompare(b.hora || '99:99') || b.creada.localeCompare(a.creada));
  const notas = S.notas.filter(x => !x.pendiente).sort((a, b) => b.creada.localeCompare(a.creada));
  const fila = x => {
    const meta = [];
    if (x.fecha) meta.push((x.fecha < hoy && x.pendiente && !x.hecha ? I18N.t('nt.overdue') + ' · ' : '') + fmtLong(x.fecha) + (x.hora ? ' · ' + x.hora : ''));
    if (x.categoria && x.categoria !== 'Otra') meta.push(I18N.t('nt.cat.' + x.categoria));
    if (x.valor) meta.push(I18N.t('nt.value', { a: moneyC(x.valor) }));
    const cuerpo = x.titulo && x.texto ? `<small class="nt-desc">${esc(x.texto)}</small>` : '';
    const elementos = x.varias && x.items.length ? `<ul class="nt-sub">${x.items.map(i => `<li class="${i.hecha ? 'done' : ''}"><button type="button" class="nt-check nt-check-s" data-nt="item" data-id="${x.id}" data-i="${i.id}" aria-pressed="${i.hecha}" aria-label="${esc(I18N.t('nt.mark'))}"><i data-lucide="${i.hecha ? 'check-square' : 'square'}"></i></button><span>${esc(i.t)}</span></li>`).join('')}</ul>` : '';
    return `<li class="nt-row${x.hecha ? ' done' : ''}">
      ${x.pendiente
        ? `<button type="button" class="nt-check" data-nt="toggle" data-id="${x.id}" aria-pressed="${x.hecha}" aria-label="${esc(I18N.t('nt.mark'))}"><i data-lucide="${x.hecha ? 'check-square' : 'square'}"></i></button>`
        : `<span class="nt-ico" aria-hidden="true"><i data-lucide="${x.varias ? 'list' : 'notebook'}"></i></span>`}
      <div><strong>${esc(ntNombre(x))}</strong>${cuerpo}${meta.length ? `<small>${meta.map(esc).join(' · ')}</small>` : ''}${elementos}</div>
      <button type="button" class="nt-edit" data-nt="edit" data-id="${x.id}" aria-label="${esc(I18N.t('nt.edit'))}"><i data-lucide="pencil"></i></button>
      <button type="button" class="nt-del" data-nt="del" data-id="${x.id}" aria-label="${esc(I18N.t('btn.delete'))}"><i data-lucide="trash-2"></i></button>
    </li>`;
  };
  box.innerHTML = (pendientes.length ? `<h2>${I18N.t('nt.tasks')}</h2><ul class="nt-list">${pendientes.map(fila).join('')}</ul>` : '')
    + (notas.length ? `<h2>${I18N.t('nt.notes')}</h2><ul class="nt-list">${notas.map(fila).join('')}</ul>` : '');
}
$('#ntList').addEventListener('click', async e => {
  const b = e.target.closest('[data-nt]'); if (!b) return;
  const x = S.notas.find(n => n.id === b.dataset.id); if (!x) return;
  if (b.dataset.nt === 'toggle') { x.hecha = !x.hecha; commit(); return; }
  if (b.dataset.nt === 'item') { const it = x.items.find(i => i.id === b.dataset.i); if (it) { it.hecha = !it.hecha; commit(); } return; }
  if (b.dataset.nt === 'edit') return abrirNota(x.id);
  if (b.dataset.nt === 'del') {
    if (!(await confirmDialog({ title: I18N.t('nt.del_title'), text: I18N.t('nt.del_text'), ok: I18N.t('btn.delete'), danger: true, icon: 'trash-2' }))) return;
    S.notas = S.notas.filter(n => n.id !== x.id); commit();
  }
});

/* Editor de una nota: alta («Nueva con detalles») o cambio de una existente */
let editNotaId = null, ntPend = false, ntDraft = [];
const ntSeg = () => document.querySelectorAll('#ntTipo button').forEach(b => { const on = (b.dataset.v === 'pendiente') === ntPend; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
function ntPintarItems() {
  $('#ntItems').innerHTML = ntDraft.map((it, i) => `<li><input type="text" maxlength="120" value="${esc(it.t)}" data-k="${i}" aria-label="${esc(I18N.t('nt.item_ph'))}"><button type="button" class="nt-del" data-rm="${i}" aria-label="${esc(I18N.t('btn.delete'))}"><i data-lucide="trash-2"></i></button></li>`).join('');
  icons();
}
function abrirNota(id) {
  editNotaId = id || null;
  const x = id ? S.notas.find(n => n.id === id) : null;
  const v = x || { pendiente: false, titulo: '', texto: '', categoria: 'Otra', fecha: '', hora: '', valor: 0, varias: false, items: [] };
  $('#ntDlgTitle').textContent = id ? I18N.t('nt.edit_title') : I18N.t('nt.new_title');
  ntPend = !!v.pendiente; ntSeg();
  $('#ntTitulo').value = v.titulo || ''; $('#ntTexto').value = v.texto || '';
  $('#ntCat').innerHTML = NOTA_CATEGORIAS.map(c => `<option value="${c}"${c === (v.categoria || 'Otra') ? ' selected' : ''}>${esc(I18N.t('nt.cat.' + c))}</option>`).join('');
  $('#ntValor').value = v.valor ? fromC(v.valor) : '';
  $('#ntFecha').value = v.fecha || ''; $('#ntHora').value = v.hora || '';
  $('#ntVarias').checked = !!v.varias; $('#ntItemsBox').hidden = !v.varias;
  ntDraft = (v.items || []).map(i => ({ id: i.id, t: i.t, hecha: !!i.hecha }));
  ntPintarItems();
  $('#ntErr').textContent = '';
  $('#dlgNota').showModal();
  $('#ntTitulo').focus();
}
$('#ntNueva').onclick = () => abrirNota(null);
$('#ntTipo').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ntPend = b.dataset.v === 'pendiente'; ntSeg(); });
$('#ntVarias').addEventListener('change', e => {
  $('#ntItemsBox').hidden = !e.target.checked;
  if (e.target.checked && !ntDraft.length) { ntDraft.push({ id: uid(), t: '', hecha: false }); ntPintarItems(); }
});
$('#ntAddItem').onclick = () => { ntDraft.push({ id: uid(), t: '', hecha: false }); ntPintarItems(); $('#ntItems').lastElementChild?.querySelector('input')?.focus(); };
$('#ntItems').addEventListener('input', e => { const i = e.target.dataset.k; if (i !== undefined) ntDraft[+i].t = e.target.value; });
$('#ntItems').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (!b) return; ntDraft.splice(+b.dataset.rm, 1); ntPintarItems(); });
$('#ntCancel').onclick = () => $('#dlgNota').close();
$('#frmNota').addEventListener('submit', e => {
  e.preventDefault();
  const titulo = $('#ntTitulo').value.trim().slice(0, 80), texto = $('#ntTexto').value.trim().slice(0, 500), varias = $('#ntVarias').checked;
  const items = varias ? ntDraft.filter(i => i.t.trim()).map(i => ({ id: i.id, t: i.t.trim().slice(0, 120), hecha: i.hecha })) : [];
  if (!titulo && !texto && !items.length) { $('#ntErr').textContent = I18N.t('nt.need_text'); return; }
  const vTxt = $('#ntValor').value, valor = vTxt === '' ? 0 : toC(vTxt);
  if (!(valor >= 0)) { $('#ntErr').textContent = I18N.t('nt.bad_value'); return; }
  const datos = { titulo, texto, pendiente: ntPend, categoria: $('#ntCat').value || 'Otra', fecha: $('#ntFecha').value || '', hora: $('#ntHora').value || '', valor, varias, items };
  if (editNotaId) { const x = S.notas.find(n => n.id === editNotaId); if (!x) return; Object.assign(x, datos); }
  else S.notas.push({ id: uid(), ...datos, hecha: false, creada: iso(new Date()), voz: false });
  $('#dlgNota').close();
  if (commit()) toast(I18N.t(editNotaId ? 'nt.updated' : 'nt.saved_note'), { sfx: 'saved' });
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form.qc'), nf = e.target.closest('form.nt');
  if (nf) { e.preventDefault(); procesarNota(nf.querySelector('.qc-in').value, nf); return; }
  if (!f) return; e.preventDefault(); procesarCaptura(f.querySelector('.qc-in').value, f);
});
document.addEventListener('click', e => { const b = e.target.closest('.qc-mic'); if (b) dictar(b.closest('form.qc, form.nt')); });
if (!SR) document.querySelectorAll('#ntForm .qc-mic').forEach(b => b.remove());   /* sin dictado en este navegador, solo queda escribir */
$('#qkList').addEventListener('change', e => { const s = e.target.closest('select[data-i]'); if (!s || !quick) return; const x = quick.items[+s.dataset.i]; x.cat = s.value; x.segura = true; pintarQuick(); });
$('#qkSep').addEventListener('change', e => { if (quick) { quick.separar = e.target.checked; pintarQuick(); } });
$('#qkNo').onclick = () => { $('#dlgQuick').close(); quick = null; };
$('#qkOk').onclick = guardarQuick;
$('#qkEdit').onclick = () => { const q = quick; if (!q) return; const [t] = txDeQuick({ ...q, separar: false }); $('#dlgQuick').close(); quick = null; openTx(undefined, t.tipo, t); };

/* ---------- Navegación por secciones ---------- */
function go(v) {
  const orden = navOrden(), act = document.querySelector('.view.on'), de = act ? orden.indexOf(act.id.slice(2)) : -1, a = orden.indexOf(v);
  if (de >= 0 && a >= 0 && de !== a) snd(a > de ? 'nav_f' : 'nav_b');   /* sube al ir a la sección siguiente y baja al volver */
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  FX.stagger($('#v-' + v));
  if (v === 'movs') { FX.enter($('#list')); view(); }      // la lista se pinta con la sección ya visible
  if (v === 'graf') requestAnimationFrame(() => requestAnimationFrame(() => charts()));
  if (v === 'ajustes' && !Notify.nativo) pintarAvisos();   /* en la versión web, la lista de próximos avisos al día */
  if (v === 'fijos') renderFx();
  if (v === 'extras') { renderTip(); renderGoals(); }
  if (v === 'stats') renderStatsView();  // y las gráficas después del layout
  scrollTo(0, 0);
}
$('#nav').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v); };
$('#q').addEventListener('input', () => { if (!$('#v-movs').classList.contains('on')) go('movs'); });

/* Deslizar a los lados cambia de sección (táctil): a la izquierda la siguiente, a la derecha la anterior */
(function swipeNav() {
  let x0 = 0, y0 = 0, t0 = 0, ok = false, fila = false;
  const orden = () => navOrden();   // en modo Simple solo cuentan los 3 botones visibles
  const scrollH = el => { for (; el && el !== document.body; el = el.parentElement) { const o = getComputedStyle(el).overflowX; if ((o === 'auto' || o === 'scroll') && el.scrollWidth > el.clientWidth + 1) return true; } return false; };
  document.addEventListener('touchstart', e => {
    ok = false;
    if (e.touches.length !== 1 || document.querySelector('dialog[open]')) return;
    const t = e.touches[0], el = e.target;
    if (t.clientX < 20 || t.clientX > innerWidth - 20) return;                                        // los bordes se dejan al gesto "atrás" del sistema
    if (el.closest('input,textarea,select,.cs,.hs-pop,#nav,.top') || scrollH(el)) return;   // campos y zonas que ya se desplazan de lado
    fila = !!el.closest('.tx');
    if (fila && document.querySelector('.tx.sw')) return;                                              // una fila abierta usa el deslizamiento para cerrarse
    x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); ok = true;
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 2 || Date.now() - t0 > 900) return;       // largo, horizontal y sin demora
    if (fila && dx < 0 && (dx > -170 || Date.now() - t0 > 450)) return;                                // en una fila, a la izquierda se revela "Eliminar"; solo un gesto largo y rápido cambia de sección
    const o = orden(), i = o.indexOf(document.querySelector('.view.on').id.replace('v-', '')) + (dx < 0 ? 1 : -1);
    if (i < 0 || i >= o.length) return;
    go(o[i]);
    const v = $('#v-' + o[i]); v.style.setProperty('--sx', (dx < 0 ? 32 : -32) + 'px');                // la sección nueva entra desde el lado hacia el que deslizaste
    v.classList.remove('swipe'); void v.offsetWidth; v.classList.add('swipe'); setTimeout(() => v.classList.remove('swipe'), 400);
  }, { passive: true });
})();

/* ---------- Menú desplegable personalizado (reemplaza al <select> nativo) ---------- */
const closeAll = () => document.querySelectorAll('.cs.open').forEach(x => { x.classList.remove('open'); const bb = x.querySelector('.cs-btn'); if (bb) { bb.setAttribute('aria-expanded', 'false'); bb.removeAttribute('aria-activedescendant'); } });
document.addEventListener('click', e => { if (!e.composedPath().some(n => n.classList && n.classList.contains('cs'))) closeAll(); });   /* composedPath: el botón pulsado puede haberse redibujado */
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
const fire = el => ['input', 'change'].forEach(n => el.dispatchEvent(new Event(n, { bubbles: true })));
const selD = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
function cSelect(sel) {
  if (sel.dataset.cs) return;                // ya convertido: nunca envolver dos veces
  sel.dataset.cs = '1';
  const w = document.createElement('div'), b = document.createElement('button'), l = document.createElement('ul'), lid = 'cs' + (cSelect.n = (cSelect.n || 0) + 1);
  w.className = 'cs'; b.type = 'button'; b.className = 'cs-btn'; l.className = 'cs-list'; l.id = lid; l.setAttribute('role', 'listbox');
  b.setAttribute('role', 'combobox'); b.setAttribute('aria-haspopup', 'listbox'); b.setAttribute('aria-controls', lid); b.setAttribute('aria-expanded', 'false');
  if (sel.getAttribute('aria-label')) b.setAttribute('aria-label', sel.getAttribute('aria-label'));
  sel.before(w); w.append(sel, b, l); sel.classList.add('cs-native');
  let act = -1, buf = '', bt = 0;
  const items = () => [...l.children].filter(x => x.tagName === 'LI');
  const mark = i => {                        // opción activa del teclado (aria-activedescendant)
    act = i; items().forEach((li, k) => li.classList.toggle('act', k === i));
    const li = items()[i];
    if (li) { b.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-activedescendant');
  };
  const setOpen = o => {
    w.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o));
    if (o) { mark(sel.selectedIndex); l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else b.removeAttribute('aria-activedescendant');
  };
  const sync = () => {
    const o = sel.selectedOptions[0]; b.textContent = o ? o.textContent : '\u00a0';   // nbsp: un botón vacío se colapsa
    l.innerHTML = [...sel.options].map((o, i) => `<li id="${lid}-${i}" role="option" tabindex="-1" aria-selected="${o.selected}" data-v="${esc(o.value)}" class="${o.selected ? 'on' : ''}">${esc(o.textContent)}</li>`).join('');
  };
  sel._cs = sync;
  Object.defineProperty(sel, 'value', { configurable: true, get() { return selD.get.call(sel); }, set(v) { selD.set.call(sel, v); sync(); } });
  new MutationObserver(sync).observe(sel, { childList: true });
  const pickAt = i => { const o = sel.options[i]; if (!o) return; sel.value = o.value; setOpen(false); fire(sel); b.focus(); };
  b.onclick = () => { const o = !w.classList.contains('open'); closeAll(); setOpen(o); };
  b.onkeydown = e => {                       /* ↑ ↓ Inicio Fin Enter Espacio Esc y búsqueda al teclear */
    const n = items().length, open = w.classList.contains('open');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!open) { closeAll(); setOpen(true); } else mark(clamp(act + (e.key === 'ArrowDown' ? 1 : -1), 0, n - 1)); }
    else if ((e.key === 'Home' || e.key === 'End') && open) { e.preventDefault(); mark(e.key === 'Home' ? 0 : n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open) pickAt(act); else { closeAll(); setOpen(true); } }
    else if (e.key === 'Escape') { if (open) { e.preventDefault(); e.stopPropagation(); setOpen(false); } }   // no cierra el diálogo si la lista estaba abierta
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      clearTimeout(bt); buf += e.key.toLowerCase(); bt = setTimeout(() => { buf = ''; }, 600);
      const i = [...sel.options].findIndex(o => o.textContent.trim().toLowerCase().startsWith(buf));
      if (i >= 0) { if (open) mark(i); else { sel.value = sel.options[i].value; fire(sel); } }
    }
  };
  b.onkeyup = e => { if (e.key === ' ') e.preventDefault(); };
  l.onclick = e => { const li = e.target.closest('li'); if (li) pickAt(items().indexOf(li)); };
  sync();
}

/* ---------- Selector de fechas personalizado (reemplaza al <input type=date> nativo) ---------- */
const inD = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
function cDate(inp) {
  const w = document.createElement('div'), b = document.createElement('button'), p = document.createElement('div');
  w.className = 'cs'; b.type = 'button'; b.className = 'cs-btn'; p.className = 'cs-list dp';
  inp.before(w); w.append(inp, b, p); inp.classList.add('cs-native');
  let y, m;
  const label = () => { b.textContent = inp.value ? inp.value.split('-').reverse().join('/') : (inp.title || I18N.t('date.label')); b.classList.toggle('ph', !inp.value); };
  const draw = () => {
    const n = new Date(y, m + 1, 0).getDate(), off = (new Date(y, m, 1).getDay() + 6) % 7, hoy = iso(new Date());
    let h = `<div class="dp-h"><button type="button" class="dp-n" data-n="-1" aria-label="${I18N.t('aria.prev_month')}">${svgIcon('chevron-left')}</button><b>${MES[m]} ${y}</b><button type="button" class="dp-n" data-n="1" aria-label="${I18N.t('aria.next_month')}">${svgIcon('chevron-right')}</button></div><div class="dp-g">`
      + [...WD0()].map(d => `<i>${d}</i>`).join('') + '<span></span>'.repeat(off);
    for (let d = 1; d <= n; d++) { const v = `${y}-${pad(m + 1)}-${pad(d)}`; h += `<button type="button" data-d="${v}" class="${v === inp.value ? 'on' : ''}${v === hoy ? ' today' : ''}">${d}</button>`; }
    p.innerHTML = h + '</div>' + (inp.dataset.clear ? '<button type="button" class="dp-c" data-d="">' + I18N.t('btn.remove_date') + '</button>' : '');
  };
  Object.defineProperty(inp, 'value', { get() { return inD.get.call(inp); }, set(v) { inD.set.call(inp, v); label(); } });
  b.onclick = () => {
    const open = !w.classList.contains('open'); closeAll();
    if (!open) return;
    const d = new Date((inp.value || iso(new Date())) + 'T00:00:00'); y = d.getFullYear(); m = d.getMonth(); draw();
    w.classList.add('open'); p.style.left = ''; p.style.right = 'auto';
    if (p.getBoundingClientRect().right > innerWidth - 8) { p.style.left = 'auto'; p.style.right = '0'; }
    p.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  w.addEventListener('keydown', e => { if (e.key === 'Escape' && w.classList.contains('open')) { e.preventDefault(); e.stopPropagation(); w.classList.remove('open'); b.focus(); } });   /* Esc cierra solo el calendario */
  p.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.n) { m += +x.dataset.n; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); return; }
    inp.value = x.dataset.d; w.classList.remove('open'); fire(inp);
  };
  label();
}

/* ---------- Bloque 3: gastos fijos y estadísticas ---------- */
const weekStart = s => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };

// Convierte en movimientos reales los pagos que ya tocaban (así cuentan en gráficas, resumen y estadísticas)
function materialize() {
  const nuevos = materializeFixed(S.fixed, new Date(), new Set(S.tx.map(t => t.id)));   /* lógica pura en core.js */
  nuevos.forEach(t => { S.tx.push(t); const f = S.fixed.find(x => x.id === t.parentId); f.gen = Math.max(f.gen, t.cuota); });
  if (nuevos.length) save();
  return nuevos.length;
}
function fillFxCats(sel) {
  const s = $('#xCat');
  s.innerHTML = S.cats.gasto.map(opt).join('');
  if (sel) s.value = sel;
  syncCs(s);
}
const FXF = { descripcion: 'xDesc', monto: 'xAmount', inicio: 'xStart', categoria: 'xCat', total: 'xTotal' };
function validateFx(f, old, cuotas) {
  const e = {};
  if (!f.descripcion) e.descripcion = 'err.desc'; else if (f.descripcion.length < 3) e.descripcion = 'err.desc_short';
  if (!Number.isFinite(f.monto) || f.monto <= 0) e.monto = 'err.amount'; else if (f.monto > 1e9) e.monto = 'err.amount_big';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.inicio || '') || isNaN(new Date(f.inicio + 'T00:00:00'))) e.inicio = 'err.date';
  else if (!(old && old.gen) && f.inicio < addDays(iso(new Date()), -1826)) e.inicio = 'err.first_pay';
  if (!f.categoria) e.categoria = 'err.category';
  if (cuotas) {
    if (!Number.isInteger(f.total) || f.total < 2 || f.total > 360) e.total = 'err.total';
    else if (old && f.total < old.gen) e.total = ['err.total_min', { n: old.gen }];
  }
  return e;
}
function showFxErr(e) {
  if (Object.keys(e).length) snd('error');
  Object.entries(FXF).forEach(([k, id]) => {
    const l = $('#' + id).closest('label'); l.classList.remove('bad');
    if (e[k]) { void l.offsetWidth; l.classList.add('bad'); }
    $('#e-' + id).textContent = tE(e[k]);
  });
}
let fxId = null;
function openFx(id) {
  fxId = id || null;
  const f = id ? S.fixed.find(x => x.id === id) : { descripcion: '', monto: '', freq: 'mensual', inicio: iso(new Date()), categoria: '', metodo: 'efectivo', total: 0, notas: '', gen: 0 }, lock = f.gen > 0;
  $('#fxTitle').textContent = id ? I18N.t('fx.title_edit') : I18N.t('fx.title_new');
  $('#xDesc').value = f.descripcion; $('#xAmount').value = f.monto === '' ? '' : fromC(f.monto); $('#xFreq').value = f.freq; $('#xStart').value = f.inicio;
  fillFxCats(f.categoria); $('#xPay').value = f.metodo; $('#xDur').value = f.total ? 'cuotas' : 'sin'; $('#xTotal').value = f.total || ''; $('#xNotes').value = f.notas || '';
  $('#xTotalWrap').hidden = !f.total; $('#xPres').checked = !f.sinPres;
  ['xFreq', 'xStart'].forEach(i => $('#' + i).closest('.cs').classList.toggle('off', lock));
  $('#xHint').hidden = !lock;
  $('#xHint').textContent = lock ? I18N.t('fx.hint_lock') : '';
  showFxErr({}); $('#xErr').textContent = '';
  if (!$('#dlgFx').open) $('#dlgFx').showModal();
}
$('#xDur').addEventListener('change', () => { $('#xTotalWrap').hidden = $('#xDur').value !== 'cuotas'; });
$('#frmFx').addEventListener('input', e => {
  const l = e.target.closest('label'); if (!l) return;
  l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = '';
  $('#xErr').textContent = '';
});
$('#frmFx').addEventListener('submit', e => {
  e.preventDefault();
  const old = fxId && S.fixed.find(x => x.id === fxId), lock = old && old.gen > 0, cuotas = $('#xDur').value === 'cuotas';
  const f = { descripcion: $('#xDesc').value.trim(), monto: toC($('#xAmount').value), categoria: $('#xCat').value, metodo: $('#xPay').value,
    freq: lock ? old.freq : $('#xFreq').value, inicio: lock ? old.inicio : $('#xStart').value, total: cuotas ? parseInt($('#xTotal').value, 10) : 0, notas: $('#xNotes').value.trim(), sinPres: !$('#xPres').checked };
  const er = validateFx(f, old, cuotas); showFxErr(er);
  if (Object.keys(er).length) { $('#xErr').textContent = I18N.t('err.fields'); return; }
  if (old) { Object.assign(old, f); S.tx.forEach(t => { if (t.parentId === old.id) { if (f.sinPres) t.sinPres = true; else delete t.sinPres; } }); }   /* el interruptor también vale para los pagos ya registrados */
  else S.fixed.push({ id: uid(), gen: 0, ...f });
  if (old || S.pref.autoClose) $('#dlgFx').close();
  materialize();
  if (commit()) toast(old ? I18N.t('toast.fx_updated') : I18N.t('toast.fx_saved'), { sfx: 'saved' });
  if (!old && !S.pref.autoClose) { openFx(); $('#xDesc').focus(); }
});
$('#btnFx').onclick = () => openFx();
$('#xCancel').onclick = () => $('#dlgFx').close();
$('#fxList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.fe) openFx(b.dataset.fe);
  if (b.dataset.fd) {
    const f = S.fixed.find(x => x.id === b.dataset.fd); if (!f) return;
    if (!(await confirmDialog({ title: I18N.t('confirm.fx_title'), text: I18N.t('confirm.fx_text', { n: nm(f.descripcion) }), ok: I18N.t('btn.delete'), danger: true }))) return;
    const gen = S.tx.filter(t => t.parentId === f.id);
    const borrar = gen.length ? await confirmDialog({ title: I18N.t('confirm.fx_gen_title'), text: I18N.t('confirm.fx_gen_text', { n: gen.length }), ok: I18N.t('btn.del_also'), no: I18N.t('btn.keep'), danger: true }) : false;
    S.fixed = S.fixed.filter(x => x.id !== f.id);
    if (borrar) S.tx = S.tx.filter(t => t.parentId !== f.id);
    if (commit()) toast(I18N.t('toast.fx_deleted'), { type: 'info', sfx: 'delete' });
  }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && diaRevisado && diaRevisado !== iso(new Date())) revisarCopiaAuto(); });   /* app abierta de un día a otro */
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (materialize() + materializeIf() + materializePlanes()) commit(); else renderStatsView(); refrescarAvisos(); } });   /* al volver: pudo cambiar el permiso de avisos */

function fxCard(f) {
  const done = f.total && f.gen >= f.total, np = done ? null : fxDate(f, f.gen), w = f.freq === 'semanal';
  const tag = !f.total ? I18N.t('fx.tag_none') : done ? I18N.t('fx.tag_done') : f.gen ? I18N.t(w ? 'fx.tag_w' : 'fx.tag_m', { g: f.gen, t: f.total }) : I18N.t('fx.tag_new', { t: f.total });
  return `<div class="card fx${done ? ' done' : ''}"><div class="fx-top"><div class="info"><b>${esc(nm(f.descripcion))}</b><small>${esc(nm(f.categoria))} · ${w ? I18N.t('fx.every_w') : I18N.t('fx.every_m')} · ${esc(nm(f.metodo))}</small></div><strong class="neg">−${moneyC(f.monto)}</strong></div>
    <div class="fx-mid"><span class="chips"><span class="chip">${tag}</span>${f.sinPres ? `<span class="chip alt">${I18N.t('fx.nopres')}</span>` : ''}</span><small class="muted">${np ? I18N.t('fx.next', { d: np }) : I18N.t('fx.no_more')}</small></div>
    ${f.total ? `<div class="bar"><i class="${done ? 'pos' : ''}" style="width:${Math.min(100, f.gen / f.total * 100)}%"></i></div>` : ''}
    <div class="ops"><button class="act edit" data-fe="${f.id}" aria-label="${I18N.t('aria.fx_edit')}"><i data-lucide="pencil"></i><span>${I18N.t('btn.edit')}</span></button>
    <button class="act del" data-fd="${f.id}" aria-label="${I18N.t('aria.fx_del')}"><i data-lucide="trash-2"></i><span>${I18N.t('btn.delete')}</span></button></div></div>`;
}
function renderFx() {
  if (!$('#v-fijos').classList.contains('on')) return;
  const F = S.fixed, vivo = f => !f.total || f.gen < f.total;
  const mes = F.filter(vivo).reduce((s, f) => s + (f.freq === 'semanal' ? Math.round(f.monto * 52 / 12) : f.monto), 0);
  const pend = F.reduce((s, f) => s + (f.total ? Math.max(0, f.total - f.gen) * f.monto : 0), 0);
  const st = (l, v, x = '') => `<div class="card stat"><small>${l}</small><strong>${v}</strong>${x}</div>`;
  $('#fxSum').innerHTML = st(I18N.t('fx.sum_commit'), moneyC(mes), `<small>${I18N.t('fx.sum_commit_sub')}</small>`) + st(I18N.t('fx.sum_left'), moneyC(pend), `<small>${I18N.t('fx.sum_left_sub')}</small>`) + st(I18N.t('fx.sum_active'), I18N.t('of', { a: F.filter(vivo).length, b: F.length }));
  $('#fxList').innerHTML = F.length ? F.map(fxCard).join('')
    : '<div class="card es">' + emptyHTML('vacio', I18N.t('empty.fx.title'), I18N.t('empty.fx.sub'), 'fix', I18N.t('empty.cta')) + '</div>';
  FX.stagger($('#fxSum')); FX.stagger($('#fxList')); renderIfTab(); icons();
}

// Estadísticas que responden preguntas reales (todo sale de S.tx)
function renderStatsView() {
  if (!$('#v-stats').classList.contains('on')) return;
  const box = $('#st');
  if (!S.tx.length) {
    box.innerHTML = '<div class="card es">' + emptyHTML('graf', I18N.t('empty.statsv.title'), I18N.t('empty.statsv.sub'), 'new', I18N.t('empty.cta')) + '</div>';
    icons(); return;
  }
  const gastos = txHechos().filter(t => t.tipo === 'gasto'), hoy = iso(new Date()), por = {};   /* estadísticas solo de lo que ya pasó */
  gastos.forEach(t => { por[t.fecha] = (por[t.fecha] || 0) + t.monto; });
  HEAT.por = por; HEAT.tx = {};
  gastos.forEach(t => { (HEAT.tx[t.fecha] = HEAT.tx[t.fecha] || []).push(t); });
  const weeks = clamp(Math.floor(((box.clientWidth || innerWidth - 32) - 60 * rs()) / (30 * rs())), 4, 26);   // semanas que caben en pantalla
  // Día de la semana con más gasto
  const DIAS = DOW, ab = [...WD0()], wd = [0, 0, 0, 0, 0, 0, 0];
  gastos.forEach(t => { wd[(new Date(t.fecha + 'T00:00:00').getDay() + 6) % 7] += t.monto; });
  const tot = wd.reduce((a, b) => a + b, 0) || 1, top = wd.indexOf(Math.max(...wd));
  const bars = wd.map((v, i) => `<div><i style="height:${Math.max(4, v / wd[top] * 100)}%"${i === top ? ' class="max"' : ''}></i>${ab[i]}</div>`).join('');
  // Promedio diario y proyección del mes
  const now = new Date(), dm = now.getDate(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const mes = gastos.filter(t => ym(t.fecha) === ym(hoy)).reduce((s, t) => s + t.monto, 0), prom = Math.round(mes / dm);
  const pr = proyeccionHoy(), proy = pr.gastoProyectadoTotal, proyB = pr.gastoProyectado;   /* los gastos fijos cuentan tal cual; solo los variables se proyectan (core.js) */
  const veredicto = S.budget > 0 ? (proyB > S.budget ? `<small class="neg">${I18N.t('st.over', { m: moneyC(proyB - S.budget) })}</small>` : `<small class="pos">${I18N.t('st.left', { m: moneyC(S.budget - proyB) })}</small>`) : `<small>${I18N.t('st.set_budget')}</small>`;
  // Descripciones de gasto más repetidas
  const rep = {};
  gastos.forEach(t => { const k = t.descripcion.trim().toLowerCase(); const o = rep[k] || (rep[k] = { n: 0, s: 0, name: t.descripcion.trim() }); o.n++; o.s += t.monto; });
  const t5 = Object.values(rep).sort((a, b) => b.n - a.n || b.s - a.s).slice(0, 5), mx5 = t5.length ? t5[0].n : 1;
  box.innerHTML = `<div class="st-grid">
    <div class="card st-wide"><div class="hm-head"><h2>${I18N.t('st.heat_title')} <small>${I18N.t('st.heat_weeks', { n: weeks })}</small></h2><button class="btn ghost sm" data-act="heat">${I18N.t('btn.detail')}</button></div>${heatBox(weeks, false)}</div>
    <div class="card stat"><small>${I18N.t('st.topday')}</small><strong>${DIAS[top]}</strong><small>${I18N.t('st.topday_sub', { m: moneyC(wd[top]), p: (wd[top] / tot * 100).toFixed(0) })}</small><div class="wkb">${bars}</div></div>
    <div class="card stat"><small>${I18N.t('st.avg')}</small><strong>${moneyC(prom)}</strong><small>${I18N.t('st.so_far', { m: moneyC(mes), n: dm, u: dm === 1 ? I18N.t('unit.day') : I18N.t('unit.days') })}</small>
      <small>${I18N.t('st.pace_a')} <b>${moneyC(proy)}</b> ${I18N.t('st.pace_b')}</small>${veredicto}${dm < 5 ? `<small>${I18N.t('st.early')}</small>` : ''}</div>
    <div class="card st-wide"><h2>${I18N.t('st.rep_title')} <small>${I18N.t('st.rep_sub')}</small></h2><div class="top5">${t5.map(o => `<div class="t5"><b>${esc(nm(o.name))}</b><small>×${o.n} · ${moneyC(o.s)}</small><div class="bar"><i style="width:${o.n / mx5 * 100}%"></i></div></div>`).join('')}</div></div>
  </div>`;
  FX.stagger(box.firstElementChild); icons();
}

/* ---------- Bloque 4: metas de ahorro múltiples y mapa de calor con fechas ---------- */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DOW = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const fmtLong = s => {
  const d = dateOf(s), en = S.lang === 'en', yr = d.getFullYear() === new Date().getFullYear() ? '' : (en ? ', ' : ' de ') + d.getFullYear();
  return en ? `${DOW[(d.getDay() + 6) % 7]}, ${MESES[d.getMonth()]} ${d.getDate()}${yr}` : `${DOW[(d.getDay() + 6) % 7]} ${d.getDate()} de ${MESES[d.getMonth()]}${yr}`;
};
function fmtRange(a, b) {
  const x = dateOf(a), y = dateOf(b), same = x.getMonth() === y.getMonth();
  if (S.lang === 'en') return same ? `${MESES[y.getMonth()]} ${x.getDate()}–${y.getDate()}` : `${MESES[x.getMonth()]} ${x.getDate()} – ${MESES[y.getMonth()]} ${y.getDate()}`;
  return same ? `del ${x.getDate()} al ${y.getDate()} de ${MESES[y.getMonth()]}` : `del ${x.getDate()} de ${MESES[x.getMonth()]} al ${y.getDate()} de ${MESES[y.getMonth()]}`;
}
const HEAT = { por: {}, tx: {} };
function weekSum(mon) { let t = 0; for (let i = 0; i < 7; i++) t += HEAT.por[addDays(mon, i)] || 0; return t; }
// Texto de apoyo del mapa de calor: key = fecha (día) o "w:fecha" (semana que empieza ese lunes)
function heatInfo(key) {
  const hoy = iso(new Date());
  if (key.startsWith('w:')) {
    const m = key.slice(2), cur = m === weekStart(hoy), r = fmtRange(m, addDays(m, 6)), mo = moneyC(weekSum(m));
    return `<b>${cur ? I18N.t('grp.week') : I18N.t('heat.week')}</b> ${cur ? I18N.t('heat.cur_info', { r, m: mo, d: fmtLong(hoy) }) : r + ' · ' + mo}`;
  }
  const det = (HEAT.tx[key] || []).slice().sort((a, b) => b.monto - a.monto);
  const lista = det.slice(0, 4).map(t => `${esc(t.descripcion)} ${moneyC(t.monto)}`).join(' · ') + (det.length > 4 ? ' · ' + I18N.t('heat.more', { n: det.length - 4 }) : '');
  return `<b>${fmtLong(key)}</b> · ${key > hoy ? `<span>${I18N.t('heat.not_yet')}</span>` : (key === hoy ? `<span>${I18N.t('heat.today')}</span> · ` : '') + moneyC(HEAT.por[key] || 0)}${lista ? ' — ' + lista : ''}`;
}
// Una columna por semana (con su lunes y mes arriba), de lunes (arriba) a domingo; la semana actual y hoy van resaltados
function heatBox(weeks, big) {
  const hoy = iso(new Date()), mon0 = weekStart(hoy), ini = addDays(mon0, -(weeks - 1) * 7), vals = [];
  for (let i = 0; i < weeks * 7; i++) vals.push(HEAT.por[addDays(ini, i)] || 0);
  const max = Math.max(1, ...vals);
  let head = '<span></span>', body = '';
  for (let w = 0; w < weeks; w++) {
    const m = addDays(ini, w * 7), d = dateOf(m);
    head += `<span class="wl${m === mon0 ? ' cur' : ''}" data-w="w:${m}" title="${I18N.t('heat.week_title', { r: fmtRange(m, addDays(m, 6)) })}"><b>${d.getDate()}</b><small>${w === 0 || d.getDate() <= 7 ? MESES[d.getMonth()].slice(0, 3) : ''}</small></span>`;
  }
  for (let r = 0; r < 7; r++) {
    body += `<span class="dl">${WD0()[r]}</span>`;
    for (let w = 0; w < weeks; w++) {
      const dd = addDays(ini, w * 7 + r), v = vals[w * 7 + r];
      body += `<span class="hm${v ? ' on' : ''}${dd > hoy ? ' fut' : ''}${dd === hoy ? ' hoy' : ''}" data-d="${dd}" style="--p:${v ? 18 + Math.round(v / max * 82) : 0}%;--i:${w * 7 + r}">${big ? dateOf(dd).getDate() : ''}</span>`;
    }
  }
  return `<div class="hm-box"><p class="hm-info">${heatInfo('w:' + mon0)}</p><div class="hm-scroll"><div class="hm-grid${big ? ' big' : ''}" style="--n:${weeks}">${head}${body}</div></div>
    <div class="hm-leg">${I18N.t('heat.less')} <span class="hm"></span><span class="hm on" style="--p:30%"></span><span class="hm on" style="--p:60%"></span><span class="hm on" style="--p:100%"></span> ${I18N.t('heat.more_leg')}</div></div>`;
}
function hmPick(e) {
  const t = e.target.closest('[data-d],[data-w]'); if (!t) return;
  const p = t.closest('.hm-box'); if (p) p.querySelector('.hm-info').innerHTML = heatInfo(t.dataset.d || t.dataset.w);
}
['#st', '#hmBig'].forEach(id => { $(id).addEventListener('click', hmPick); $(id).addEventListener('pointerover', e => { if (e.pointerType !== 'touch') hmPick(e); }); });
function openHeat() {
  $('#hmBig').innerHTML = heatBox(52, true);
  $('#dlgHeat').showModal();
  const sc = $('#hmBig .hm-scroll'); sc.scrollLeft = sc.scrollWidth;   // abre en la semana actual (al final)
}
$('#hClose').onclick = () => $('#dlgHeat').close();
let rw = innerWidth, rt = 0;
addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(renderStatsView, 200); });

// Metas de ahorro: varias metas, cada una con monto objetivo, fecha límite opcional y aportes
function markErr(map, e) {
  if (Object.values(e).some(Boolean)) snd('error');
  Object.entries(map).forEach(([k, id]) => {
    const l = $('#' + id).closest('label'); l.classList.remove('bad');
    if (e[k]) { void l.offsetWidth; l.classList.add('bad'); }
    $('#e-' + id).textContent = tE(e[k]);
  });
}
const GF = { nombre: 'gName', target: 'gTarget', fecha: 'gDate' }, AF = { monto: 'aAmount', fecha: 'aDate' };
function validateGoal(g, old) {
  const e = {};
  if (!g.nombre) e.nombre = 'err.name'; else if (g.nombre.length < 3) e.nombre = 'err.desc_short';
  if (!Number.isFinite(g.target) || g.target <= 0) e.target = 'err.amount'; else if (g.target > 1e9) e.target = 'err.amount_big';
  if (g.fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(g.fecha) || isNaN(dateOf(g.fecha))) e.fecha = 'err.date';
    else if (!old && g.fecha < iso(new Date())) e.fecha = 'err.deadline';
  }
  return e;
}
let goalId = null, apId = null;
function openGoal(id) {
  goalId = id || null;
  const g = id ? S.goals.find(x => x.id === id) : { nombre: '', target: '', fecha: '' };
  $('#goalTitle').textContent = id ? I18N.t('goal.title_edit') : I18N.t('goal.title_new');
  $('#gName').value = g.nombre; $('#gTarget').value = g.target === '' ? '' : fromC(g.target); $('#gDate').value = g.fecha;
  markErr(GF, {}); $('#gErr').textContent = '';
  $('#dlgGoal').showModal();
}
/* Aporte con fecha futura: aviso y «Apartar desde hoy» */
function avisoAporte() {
  const f = $('#aDate').value, futura = esFutura(f);
  $('#aDateHint').textContent = futura ? I18N.t('goal.ap_scheduled_hint', { f: fmtLong(f) }) : '';
  $('#aApartarBox').hidden = !futura;
}
['change', 'input'].forEach(ev => $('#aDate').addEventListener(ev, avisoAporte));
function openAport(id) {
  apId = id;
  $('#apTitle').textContent = I18N.t('goal.ap_title', { n: nm(S.goals.find(x => x.id === id).nombre) });
  $('#aAmount').value = ''; $('#aDate').value = iso(new Date()); $('#aApartar').checked = false; avisoAporte();
  markErr(AF, {}); $('#aErr').textContent = '';
  $('#dlgAport').showModal();
}
['#frmGoal', '#frmAport'].forEach(id => $(id).addEventListener('input', e => {
  const l = e.target.closest('label'); if (!l) return;
  l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = '';
}));
$('#frmGoal').addEventListener('submit', e => {
  e.preventDefault();
  const old = goalId && S.goals.find(x => x.id === goalId), g = { nombre: $('#gName').value.trim(), target: toC($('#gTarget').value), fecha: $('#gDate').value };
  const er = validateGoal(g, old); markErr(GF, er);
  if (Object.keys(er).length) { $('#gErr').textContent = I18N.t('err.fields'); return; }
  if (old) Object.assign(old, g); else S.goals.push({ id: uid(), contribuciones: [], ...g });
  $('#dlgGoal').close(); if (commit()) toast(old ? I18N.t('toast.goal_updated') : I18N.t('toast.goal_created'), { sfx: 'saved' });
});
$('#frmAport').addEventListener('submit', e => {
  e.preventDefault();
  const g = S.goals.find(x => x.id === apId), a = { monto: toC($('#aAmount').value), fecha: $('#aDate').value }, er = {};
  if (!Number.isFinite(a.monto) || a.monto <= 0) er.monto = 'err.amount'; else if (a.monto > 1e9) er.monto = 'err.amount_big';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.fecha || '') || isNaN(dateOf(a.fecha))) er.fecha = 'err.date';
  markErr(AF, er);
  if (Object.keys(er).length) { $('#aErr').textContent = I18N.t('err.fields'); return; }
  const hoy = iso(new Date()), antes = saved(g, hoy), futura = a.fecha > hoy;
  g.contribuciones.push({ id: uid(), ...a, ...(futura && $('#aApartar').checked ? { apartar: true } : {}) }); $('#dlgAport').close();
  const ahora = saved(g, hoy);
  if (commit()) toast(futura ? I18N.t('goal.ap_scheduled', { f: fmtLong(a.fecha) }) : ahora >= g.target ? I18N.t('toast.goal_done', { n: nm(g.nombre) }) : I18N.t('toast.ap_ok'), { sfx: antes < g.target && ahora >= g.target ? 'goal' : 'saved' });   /* la fanfarria suena solo al cruzar la meta */
});
$('#btnGoal').onclick = () => openGoal();
$('#gCancel').onclick = () => $('#dlgGoal').close();
$('#aCancel').onclick = () => $('#dlgAport').close();
/* Quita un aporte de su meta (el movimiento "aporte" desaparece con él) y permite deshacer */
function quitarAporte(gid, aid) {
  const g = S.goals.find(x => x.id === gid), i = g ? g.contribuciones.findIndex(a => a.id === aid) : -1;
  if (i < 0) return;
  const [ap] = g.contribuciones.splice(i, 1);
  if (commit()) toast(I18N.t('toast.ap_removed'), { type: 'info', sfx: 'delete', action: I18N.t('btn.undo'), ms: 5000, onAction: () => { g.contribuciones.splice(i, 0, ap); commit(); snd('undo'); } });
}
$('#goalList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset;
  if (D.ga) openAport(D.ga);
  if (D.gp) abrirPlan('meta', D.gp);
  if (D.ge) openGoal(D.ge);
  if (D.gd) {
    const g = S.goals.find(x => x.id === D.gd); if (!g) return;
    if (!(await confirmDialog({ title: I18N.t('confirm.goal_title'), text: I18N.t('confirm.goal_text', { n: nm(g.nombre), c: g.contribuciones.length }), ok: I18N.t('btn.delete'), danger: true }))) return;
    S.goals = S.goals.filter(x => x.id !== g.id); if (commit()) toast(I18N.t('toast.goal_deleted'), { type: 'info', sfx: 'delete' });
  }
  if (D.gx) { const [gid, aid] = D.gx.split('|'); quitarAporte(gid, aid); }
});
/* Barra de avance: lo hecho y, más suave, lo programado */
const barra = (pct, pctProg, cls) => `<div class="bar dos"><i class="${cls}" style="width:${pct}%"></i>${pctProg > 0 ? `<i class="prog" style="width:${pctProg}%"></i>` : ''}</div>`;
/* Línea del plan de abonos o aportes constantes en su tarjeta ('' si no hay plan) */
function planLinea(plan, maximo, tipo) {
  if (!plan) return '';
  const prox = proximoPago(plan, iso(new Date()), maximo);
  const cuando = prox ? I18N.t('plan.next', { f: fmtLong(prox.fecha), m: moneyC(prox.monto) }) : I18N.t(tipo === 'abono' ? 'plan.covered' : 'plan.reached');
  return `<div class="plan-line"><i data-lucide="repeat"></i><small>${I18N.t('plan.line_' + plan.freq, { m: moneyC(plan.monto) })} · ${cuando}</small></div>`;
}
function goalCard(g) {
  const hoy = iso(new Date()), got = saved(g, hoy), prog = savedProgramado(g, hoy), pct = Math.min(100, got / g.target * 100), done = got >= g.target, falta = Math.max(0, g.target - got);
  const pctProg = Math.min(100 - pct, prog / g.target * 100);   /* lo programado, en la barra con color más suave */
  const dias = g.fecha ? Math.round((dateOf(g.fecha) - dateOf(hoy)) / 864e5) : null;
  const when = dias === null ? I18N.t('goal.no_deadline') : dias > 0 ? I18N.t('goal.days_left', { d: dias, f: g.fecha }) : dias === 0 ? I18N.t('goal.due_today') : I18N.t('goal.expired', { f: g.fecha });
  const hint = done ? I18N.t('goal.reached') : dias > 0 ? (dias >= 30 ? I18N.t('goal.per_month', { m: moneyC(Math.round(falta / (dias / 30))) }) : I18N.t('goal.short_days', { m: moneyC(falta), d: dias })) : I18N.t('goal.short', { m: moneyC(falta) });
  const aps = [...g.contribuciones].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(a => `<div class="ap"><span>${a.fecha}${chipProgramado(a.fecha, a.apartar)}</span><b class="pos">+${moneyC(a.monto)}</b><button class="tbtn" data-gx="${g.id}|${a.id}">${I18N.t('btn.remove')}</button></div>`).join('');
  return `<div class="card goal${done ? ' done' : ''}"><div class="fx-top"><div class="info"><b>${esc(nm(g.nombre))}</b><small>${when}</small></div><strong class="pos">${moneyC(got)} <small>/ ${moneyC(g.target)}</small></strong></div>
    ${barra(pct, pctProg, done ? 'pos' : 'warn')}
    <div class="fx-mid"><span class="chip">${pct.toFixed(0)}%</span><small class="muted">${hint}</small></div>
    ${prog ? `<small class="muted">${I18N.t('goal.prog', { m: moneyC(prog) })}</small>` : ''}
    ${done ? '' : planLinea(g.plan, faltaMeta(g), 'aporte')}
    <details class="aps"><summary>${I18N.t('goal.aps', { n: g.contribuciones.length })}</summary>${aps || `<p class="muted">${I18N.t('goal.no_aps')}</p>`}</details>
    <div class="ops"><button class="act edit" data-ga="${g.id}"><i data-lucide="plus"></i><span>${I18N.t('btn.contribute')}</span></button>
    ${done ? '' : `<button class="act edit" data-gp="${g.id}"><i data-lucide="repeat"></i><span>${I18N.t('plan.btn_aportes')}</span></button>`}
    <button class="act edit" data-ge="${g.id}"><i data-lucide="pencil"></i><span>${I18N.t('btn.edit')}</span></button>
    <button class="act del" data-gd="${g.id}"><i data-lucide="trash-2"></i><span>${I18N.t('btn.delete')}</span></button></div></div>`;
}
function renderGoals() {
  if (!$('#v-extras').classList.contains('on')) return;
  $('#goalList').innerHTML = S.goals.length ? S.goals.map(goalCard).join('') : `<p class="muted">${I18N.t('goal.none')}</p>`;
  FX.stagger($('#goalList')); icons();
}

/* ---------- Deudas entre amigos (tarjeta en Extras) ----------
   Las deudas no tocan el resumen. Cada abono tiene «Contar en el resumen» (apagado por defecto):
   si se enciende, syncAportes() (core.js) crea un movimiento tipo 'abono' que mueve el saldo, sin ser gasto ni ingreso. */
let histAbierto = new Set(), debtTab = 'debo', deudaEditId = null, deudaSentido = 'debo', abonoCtx = null;   /* abonoCtx = { id, modo: 'abono' | 'aumento' } */
const DF = { persona: 'dPersona', concepto: 'dConcepto', monto: 'dMonto', fecha: 'dFecha', limite: 'dLimite' }, ABF = { monto: 'abMonto', fecha: 'abFecha' };
const deudaDe = id => S.deudas.find(d => d.id === id);
/* «Le debes a Carlos» / «Carlos te debe» */
const deudaQuien = d => I18N.t(d.sentido === 'debo' ? 'debt.you_owe' : 'debt.owes_you', { p: esc(d.persona) });
function deudaCuando(d) {
  if (!d.limite) return '';
  const dias = Math.round((dateOf(d.limite) - dateOf(iso(new Date()))) / 864e5);
  return dias > 0 ? I18N.t('debt.due_in', { f: fmtLong(d.limite), d: dias }) : dias === 0 ? I18N.t('debt.due_today') : I18N.t('debt.due_past', { f: fmtLong(d.limite) });
}
function deudaCard(d) {
  const hoy = iso(new Date()), total = deudaTotal(d), pagado = deudaPagado(d, hoy), prog = deudaProgramado(d, hoy), falta = deudaRestante(d, hoy), listo = deudaSaldada(d, hoy);
  const pct = Math.min(100, pagado / total * 100), pctProg = Math.min(100 - pct, prog / total * 100);   /* lo programado aún no paga: se ve aparte */
  const cuando = listo ? '' : deudaCuando(d), vencida = !listo && d.limite && d.limite < iso(new Date());
  const hist = [...d.abonos.map(a => ({ ...a, k: 'a' })), ...d.aumentos.map(m => ({ ...m, k: 'm' }))].sort((x, y) => y.fecha.localeCompare(x.fecha));
  const fila = h => h.k === 'a'
    ? `<div class="ap debt-h"><span>${h.fecha}${h.nota ? ' · ' + esc(h.nota) : ''}${chipProgramado(h.fecha, h.apartar)}</span><b>${I18N.t(d.sentido === 'debo' ? 'debt.h_abono' : 'debt.h_abono_in', { m: moneyC(h.monto) })}</b>
        <label class="debt-cuenta"><input type="checkbox" class="swt" data-cuenta="${d.id}|${h.id}"${h.cuenta ? ' checked' : ''} aria-label="${esc(I18N.t('debt.count'))}"><small>${I18N.t('debt.count_short')}</small></label>
        <button class="tbtn" data-dx="${d.id}|a|${h.id}">${I18N.t('btn.remove')}</button></div>`
    : `<div class="ap debt-h"><span>${h.fecha}${h.nota ? ' · ' + esc(h.nota) : ''}</span><b>${I18N.t('debt.h_more', { m: moneyC(h.monto) })}</b><span></span>
        <button class="tbtn" data-dx="${d.id}|m|${h.id}">${I18N.t('btn.remove')}</button></div>`;
  const ops = listo
    ? `<button class="act del" data-dd="${d.id}"><i data-lucide="trash-2"></i><span>${I18N.t('btn.delete')}</span></button>`
    : `<button class="act edit" data-da="${d.id}"><i data-lucide="check"></i><span>${I18N.t(d.sentido === 'debo' ? 'debt.pay' : 'debt.got_paid')}</span></button>
       <button class="act edit" data-dp="${d.id}"><i data-lucide="repeat"></i><span>${I18N.t('plan.btn_abonos')}</span></button>
       <button class="act edit" data-dm="${d.id}"><i data-lucide="plus"></i><span>${I18N.t(d.sentido === 'debo' ? 'debt.lent_me_more' : 'debt.lent_more')}</span></button>
       <button class="act edit" data-de="${d.id}"><i data-lucide="pencil"></i><span>${I18N.t('btn.edit')}</span></button>
       <button class="act del" data-dd="${d.id}"><i data-lucide="trash-2"></i><span>${I18N.t('btn.delete')}</span></button>`;
  return `<div class="card goal debt${listo ? ' done' : ''}"><div class="fx-top"><div class="info"><b>${deudaQuien(d)}</b><small>${esc(d.concepto)} · ${d.fecha}</small>${d.cuenta ? `<span class="chip">${I18N.t('debt.loan_counts')}</span>` : ''}</div>
      <strong class="${listo ? 'pos' : d.sentido === 'debo' ? 'neg' : 'pos'}">${listo ? I18N.t('debt.settled') : moneyC(falta)}</strong></div>
    ${barra(pct, pctProg, listo ? 'pos' : 'warn')}
    <div class="fx-mid"><small class="muted">${I18N.t('debt.progress', { a: moneyC(pagado), b: moneyC(total) })}${prog ? ' · ' + I18N.t('debt.prog', { m: moneyC(prog) }) : ''}</small>${cuando ? `<small class="${vencida ? 'neg' : 'muted'}">${cuando}</small>` : ''}</div>
    ${listo ? '' : planLinea(d.plan, deudaPorProgramar(d), 'abono')}
    ${d.notas ? `<small class="muted debt-notas">${esc(d.notas)}</small>` : ''}
    <details class="aps" data-hist="${d.id}"${histAbierto.has(d.id) ? ' open' : ''}><summary>${I18N.t('debt.history', { n: hist.length })}</summary>${hist.map(fila).join('') || `<p class="muted">${I18N.t('debt.no_history')}</p>`}</details>
    <div class="ops">${ops}</div></div>`;
}
/* Resumen en la tarjeta de Extras y, si la ventana está abierta, la lista */
function renderDeudas() {
  const hoyS = iso(new Date()), r = resumenDeudas(S.deudas, hoyS), partes = [];
  if (r.debo) partes.push(I18N.t('debt.sum_owe', { m: moneyC(r.debo), n: r.nDebo }));
  if (r.meDeben) partes.push(I18N.t('debt.sum_owed', { m: moneyC(r.meDeben), n: r.nMeDeben }));
  $('#debtSum').textContent = partes.length ? partes.join(' · ') : I18N.t('debt.sum_none');
  if (!$('#dlgDeudas').open) return;
  histAbierto = new Set([...document.querySelectorAll('#debtList details[data-hist][open]')].map(x => x.dataset.hist));   /* el historial abierto sigue abierto al repintar */
  const saldadasAbiertas = !!document.querySelector('#debtList .debt-saldadas[open]');
  document.querySelectorAll('#debtTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === debtTab));
  const lado = S.deudas.filter(d => d.sentido === debtTab).sort((a, b) => (a.limite || '9999').localeCompare(b.limite || '9999') || b.fecha.localeCompare(a.fecha));
  const abiertas = lado.filter(d => !deudaSaldada(d, hoyS)), saldadas = lado.filter(d => deudaSaldada(d, hoyS));
  const total = debtTab === 'debo' ? r.debo : r.meDeben;
  $('#debtTot').innerHTML = abiertas.length ? `<small>${I18N.t(debtTab === 'debo' ? 'debt.tot_owe' : 'debt.tot_owed')}</small><strong class="${debtTab === 'debo' ? 'neg' : 'pos'}">${moneyC(total)}</strong>` : '';
  $('#debtList').innerHTML = (abiertas.map(deudaCard).join('') || `<p class="muted">${I18N.t(debtTab === 'debo' ? 'debt.none_owe' : 'debt.none_owed')}</p>`)
    + (saldadas.length ? `<details class="debt-saldadas"${saldadasAbiertas ? ' open' : ''}><summary>${I18N.t('debt.settled_n', { n: saldadas.length })}</summary>${saldadas.map(deudaCard).join('')}</details>` : '');
  icons();
}
function abrirDeudas(tab) { if (tab) debtTab = tab; openDlg($('#dlgDeudas')); renderDeudas(); }
function marcarSentido() {
  document.querySelectorAll('#dSentido button').forEach(b => b.classList.toggle('on', b.dataset.v === deudaSentido));
  $('#dCuentaTxt').textContent = I18N.t(deudaSentido === 'debo' ? 'debt.loan_count_in' : 'debt.loan_count_out');   /* explica qué hará con tu saldo */
}
function abrirDeuda(id) {
  deudaEditId = id || null;
  const d = id ? deudaDe(id) : { sentido: debtTab, persona: '', concepto: '', monto: '', fecha: iso(new Date()), limite: '', notas: '', cuenta: false };
  deudaSentido = d.sentido; marcarSentido();
  $('#deudaTitle').textContent = I18N.t(id ? 'debt.title_edit' : 'debt.title_new');
  $('#dPersona').value = d.persona; $('#dConcepto').value = d.concepto; $('#dMonto').value = d.monto === '' ? '' : fromC(d.monto);
  $('#dFecha').value = d.fecha; $('#dLimite').value = d.limite; $('#dNotas').value = d.notas; $('#dCuenta').checked = !!d.cuenta;
  $('#dPersonas').innerHTML = [...new Set(S.deudas.map(x => x.persona))].map(p => `<option value="${esc(p)}">`).join('');   /* sugiere nombres ya usados */
  markErr(DF, {}); $('#dErr').textContent = '';
  openDlg($('#dlgDeuda'));
}
/* Abono con fecha futura: aviso, y «Apartar desde hoy» solo si lo pagas tú y cuenta en el resumen */
function avisoAbono() {
  const d = abonoCtx && deudaDe(abonoCtx.id), f = $('#abFecha').value, futura = esFutura(f), abono = abonoCtx && abonoCtx.modo === 'abono';
  $('#abFechaHint').textContent = futura && abono ? I18N.t('debt.ab_scheduled_hint', { f: fmtLong(f) }) : '';
  $('#abApartarBox').hidden = !(futura && abono && d && d.sentido === 'debo' && $('#abCuenta').checked);
}
['change', 'input'].forEach(ev => $('#abFecha').addEventListener(ev, avisoAbono));
$('#abCuenta').addEventListener('change', avisoAbono);
function abrirAbono(id, modo) {
  const d = deudaDe(id); if (!d) return;
  abonoCtx = { id, modo };
  const hoy = iso(new Date()), abono = modo === 'abono', libre = deudaPorProgramar(d), prog = deudaProgramado(d, hoy), debo = d.sentido === 'debo';
  $('#abTitle').textContent = abono ? I18N.t(debo ? 'debt.ab_title_out' : 'debt.ab_title_in', { p: d.persona }) : I18N.t(debo ? 'debt.more_title_out' : 'debt.more_title_in', { p: d.persona });
  $('#abInfo').textContent = I18N.t('debt.pending', { m: moneyC(deudaRestante(d, hoy)), c: d.concepto }) + (prog ? ' · ' + I18N.t('debt.prog', { m: moneyC(prog) }) : '');
  $('#abMonto').value = ''; $('#abFecha').value = iso(new Date()); $('#abNota').value = '';
  $('#abTodo').hidden = !abono || libre <= 0; $('#abTodo').textContent = I18N.t('debt.all', { m: moneyC(libre) });   /* lo que falta sin contar lo ya programado */
  $('#abCuentaBox').hidden = !abono; $('#abCuenta').checked = !!d.cuenta;   /* por defecto igual que el préstamo: si el préstamo movió tu saldo, el abono también (si no, quedaría descuadrado) */
  $('#abCuentaTxt').textContent = I18N.t(debo ? 'debt.count_out' : 'debt.count_in');
  $('#abApartar').checked = false; avisoAbono();
  markErr(ABF, {}); $('#abErr').textContent = '';
  openDlg($('#dlgAbono'));
}
/* Quita un abono o un aumento de su deuda, con Deshacer */
function quitarDeDeuda(did, k, mid) {
  const d = deudaDe(did), lista = d && (k === 'a' ? d.abonos : d.aumentos), i = lista ? lista.findIndex(x => x.id === mid) : -1;
  if (i < 0) return;
  const [x] = lista.splice(i, 1);
  if (commit()) toast(I18N.t(k === 'a' ? 'debt.ab_removed' : 'debt.more_removed'), { type: 'info', sfx: 'delete', action: I18N.t('btn.undo'), ms: 5000, onAction: () => { lista.splice(i, 0, x); commit(); snd('undo'); } });
}
/* Desde Movimientos: el préstamo deja de mover el saldo (la deuda y sus abonos siguen igual) */
async function prestamoSinContar(did) {
  const d = deudaDe(did); if (!d) return;
  if (!(await confirmDialog({ title: I18N.t('debt.loan_uncount_title'), text: I18N.t('debt.loan_uncount_text', { p: d.persona, c: d.concepto }), ok: I18N.t('debt.uncount_ok') }))) return;
  d.cuenta = false;
  if (commit()) toast(I18N.t('debt.loan_uncounted'), { type: 'info', action: I18N.t('btn.undo'), ms: 5000, onAction: () => { d.cuenta = true; commit(); snd('undo'); } });
}
/* Desde Movimientos: el abono sigue en la deuda, solo deja de contar en el resumen */
async function dejarDeContar(did, aid) {
  const d = deudaDe(did), a = d && d.abonos.find(x => x.id === aid); if (!a) return;
  if (!(await confirmDialog({ title: I18N.t('debt.uncount_title'), text: I18N.t('debt.uncount_text', { m: moneyC(a.monto), p: d.persona }), ok: I18N.t('debt.uncount_ok') }))) return;
  a.cuenta = false;
  if (commit()) toast(I18N.t('debt.uncounted'), { type: 'info', action: I18N.t('btn.undo'), ms: 5000, onAction: () => { a.cuenta = true; commit(); snd('undo'); } });
}
$('#btnDeudas').onclick = () => abrirDeudas();
$('#dClose').onclick = () => $('#dlgDeudas').close();
$('#btnDebtNew').onclick = () => abrirDeuda();
$('#debtTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { debtTab = b.dataset.t; renderDeudas(); } });
$('#dSentido').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { deudaSentido = b.dataset.v; marcarSentido(); } });
$('#dCancel').onclick = () => $('#dlgDeuda').close();
$('#abCancel').onclick = () => $('#dlgAbono').close();
$('#abTodo').onclick = () => { const d = abonoCtx && deudaDe(abonoCtx.id); if (d) { $('#abMonto').value = fromC(deudaPorProgramar(d)); markErr(ABF, {}); } };
['#frmDeuda', '#frmAbono'].forEach(id => $(id).addEventListener('input', e => {
  const l = e.target.closest('label'); if (!l) return;
  l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = '';
}));
$('#frmDeuda').addEventListener('submit', async e => {
  e.preventDefault();
  const old = deudaEditId && deudaDe(deudaEditId);
  const d = { sentido: deudaSentido, persona: $('#dPersona').value.trim(), concepto: $('#dConcepto').value.trim(), monto: toC($('#dMonto').value),
    fecha: $('#dFecha').value, limite: $('#dLimite').value, notas: $('#dNotas').value.trim(), cuenta: $('#dCuenta').checked };
  const er = validarDeuda(d);
  if (!er.monto && old && d.monto + sumaMontos(old.aumentos) < deudaPagado(old)) er.monto = ['err.debt_below_paid', { m: moneyC(deudaPagado(old)) }];   /* no puede quedar por debajo de lo ya abonado */
  markErr(DF, er);
  if (Object.keys(er).length) { $('#dErr').textContent = I18N.t('err.fields'); return; }
  const sinContar = old && !old.cuenta && d.cuenta ? old.abonos.filter(a => !a.cuenta) : [];   /* encendió «cuenta» en una deuda con abonos que no cuentan */
  $('#dlgDeuda').close();
  if (sinContar.length && await confirmDialog({ title: I18N.t('debt.loan_abonos_title'), text: I18N.t('debt.loan_abonos_text', { n: sinContar.length }), ok: I18N.t('debt.loan_abonos_ok'), no: I18N.t('debt.loan_abonos_no') })) {
    sinContar.forEach(a => { a.cuenta = true; });   /* si el préstamo resta y los abonos no suman, el saldo quedaría descuadrado */
  }
  if (old) Object.assign(old, d); else S.deudas.push({ id: uid(), aumentos: [], abonos: [], ...d });
  debtTab = d.sentido;
  if (commit()) toast(I18N.t(old ? 'debt.updated' : 'debt.created'), { sfx: 'saved' });
});
$('#frmAbono').addEventListener('submit', e => {
  e.preventDefault();
  const d = abonoCtx && deudaDe(abonoCtx.id); if (!d) return;
  const abono = abonoCtx.modo === 'abono', m = { monto: toC($('#abMonto').value), fecha: $('#abFecha').value, nota: $('#abNota').value.trim() };
  const libre = deudaPorProgramar(d), er = validarMovDeuda(m, abono ? libre : undefined);
  if (er.monto === 'err.abono_max') er.monto = libre > 0 ? ['err.abono_max', { m: moneyC(libre) }] : 'err.all_scheduled';
  markErr(ABF, er);
  if (Object.keys(er).length) { $('#abErr').textContent = I18N.t('err.fields'); return; }
  const futura = esFutura(m.fecha), apartar = abono && futura && !$('#abApartarBox').hidden && $('#abApartar').checked;
  if (abono) d.abonos.push({ id: uid(), ...m, cuenta: $('#abCuenta').checked, ...(apartar ? { apartar: true } : {}) }); else d.aumentos.push({ id: uid(), ...m });
  $('#dlgAbono').close();
  const saldo = abono && !futura && deudaSaldada(d, iso(new Date()));
  const msg = abono && futura ? I18N.t('debt.ab_scheduled', { f: fmtLong(m.fecha) }) : saldo ? I18N.t(d.sentido === 'debo' ? 'debt.done_out' : 'debt.done_in', { p: d.persona }) : I18N.t(abono ? 'debt.ab_ok' : 'debt.more_ok');
  if (commit()) toast(msg, { sfx: saldo ? 'goal' : 'saved' });
});
$('#debtList').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset;
  if (D.da) abrirAbono(D.da, 'abono');
  if (D.dp) abrirPlan('deuda', D.dp);
  if (D.dm) abrirAbono(D.dm, 'aumento');
  if (D.de) abrirDeuda(D.de);
  if (D.dx) { const [did, k, mid] = D.dx.split('|'); quitarDeDeuda(did, k, mid); }
  if (D.dd) {
    const d = deudaDe(D.dd); if (!d) return;
    const cuentan = d.abonos.filter(a => a.cuenta).length;
    const texto = I18N.t('debt.del_text', { c: d.concepto, p: d.persona }) + (cuentan ? ' ' + I18N.t('debt.del_counted', { n: cuentan }) : '');
    if (!(await confirmDialog({ title: I18N.t('debt.del_title'), text: texto, ok: I18N.t('btn.delete'), danger: true }))) return;
    const i = S.deudas.indexOf(d); S.deudas.splice(i, 1);
    if (commit()) toast(I18N.t('debt.deleted'), { type: 'info', sfx: 'delete', action: I18N.t('btn.undo'), ms: 6000, onAction: () => { S.deudas.splice(i, 0, d); commit(); snd('undo'); } });
  }
});
$('#debtList').addEventListener('change', e => {   /* «Contar en el resumen» de un abono ya registrado */
  const c = e.target.closest('input[data-cuenta]'); if (!c) return;
  const [did, aid] = c.dataset.cuenta.split('|'), d = deudaDe(did), a = d && d.abonos.find(x => x.id === aid); if (!a) return;
  a.cuenta = c.checked;
  if (commit()) toast(I18N.t(a.cuenta ? 'debt.counted' : 'debt.uncounted'), { type: 'info' });
});

/* ---------- Abonos y aportes constantes (plan de una deuda o una meta) ----------
   La lógica está en core.js (fechaPlan, pagosPlan, materializarPlanes). Cada pago se registra solo el día que toca,
   como un abono o aporte normal; si uno no se hizo, se quita del historial y el plan sigue con el siguiente. */
let planCtx = null, planFreq = 'mensual';   /* planCtx = { tipo: 'deuda' | 'meta', id } */
const PF = { monto: 'pMonto', inicio: 'pInicio' };
const planObjeto = () => planCtx && (planCtx.tipo === 'deuda' ? deudaDe(planCtx.id) : S.goals.find(g => g.id === planCtx.id));
const planMaximo = x => (planCtx.tipo === 'deuda' ? deudaPorProgramar(x) : faltaMeta(x));   /* lo que falta (sin contar lo ya programado) */
function materializePlanes() {
  const n = materializarPlanes(S, iso(new Date()));
  if (n) save();
  return n;
}
function marcarFreq() { document.querySelectorAll('#pFreq button').forEach(b => b.classList.toggle('on', b.dataset.v === planFreq)); }
/* Plan tal como está en el formulario; gen se conserva solo si no cambió el calendario */
function planDelFormulario() {
  const x = planObjeto(), old = x && x.plan;
  const p = { monto: toC($('#pMonto').value), freq: planFreq, inicio: $('#pInicio').value, cuenta: planCtx.tipo === 'deuda' && $('#pCuenta').checked };
  const mismoCalendario = !!old && old.freq === p.freq && old.inicio === p.inicio;
  return { p, mismoCalendario, gen: mismoCalendario ? old.gen : 0 };
}
/* Resumen en palabras de lo que hará el plan: cuántos pagos, hasta cuándo y si el primero es hoy */
function resumenPlan() {
  const x = planObjeto(), out = $('#planResumen'); if (!x) return;
  const { p, gen } = planDelFormulario(), hoy = iso(new Date());
  if (!(p.monto > 0) || !fechaOk(p.inicio)) { out.textContent = ''; return; }
  const pagos = pagosPlan({ ...p, gen }, '9999-12-31', planMaximo(x)).filter(q => q.monto > 0 && q.fecha >= hoy);
  if (!pagos.length) { out.textContent = I18N.t(planCtx.tipo === 'deuda' ? 'plan.none_needed_debt' : 'plan.none_needed_goal'); return; }
  const ultimo = pagos[pagos.length - 1], clave = planCtx.tipo === 'deuda' ? 'plan.summary_debt' : 'plan.summary_goal';
  out.textContent = I18N.t(clave, { n: pagos.length, f: fmtLong(ultimo.fecha) }) + (pagos[0].fecha === hoy ? ' ' + I18N.t('plan.first_today') : '');
}
function abrirPlan(tipo, id) {
  planCtx = { tipo, id };
  const x = planObjeto(); if (!x) return;
  const deuda = tipo === 'deuda', plan = x.plan;
  $('#planTitle').textContent = I18N.t(deuda ? 'plan.title_abonos' : 'plan.title_aportes');
  $('#planInfo').textContent = deuda
    ? I18N.t(x.sentido === 'debo' ? 'plan.info_debt_out' : 'plan.info_debt_in', { p: x.persona, c: x.concepto, m: moneyC(deudaPorProgramar(x)) })
    : I18N.t('plan.info_goal', { n: nm(x.nombre), m: moneyC(faltaMeta(x)) });
  $('#pMonto').value = plan ? fromC(plan.monto) : '';
  planFreq = plan ? plan.freq : 'mensual'; marcarFreq();
  $('#pInicio').value = plan ? plan.inicio : iso(new Date());
  $('#pCuentaBox').hidden = !deuda;
  $('#pCuenta').checked = deuda && (plan ? !!plan.cuenta : !!x.cuenta);   /* como un abono suelto: por defecto igual que el préstamo */
  if (deuda) $('#pCuentaTxt').textContent = I18N.t(x.sentido === 'debo' ? 'debt.count_out' : 'debt.count_in');
  $('#pQuitar').hidden = !plan;
  markErr(PF, {}); $('#pErr').textContent = '';
  resumenPlan();
  openDlg($('#dlgPlan'));
}
$('#pFreq').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { planFreq = b.dataset.v; marcarFreq(); resumenPlan(); } });
['input', 'change'].forEach(ev => ['#pMonto', '#pInicio', '#pCuenta'].forEach(id => $(id).addEventListener(ev, resumenPlan)));
/* Al corregir un campo se quita su error (las fechas avisan con «change», no con «input») */
['input', 'change'].forEach(ev => $('#frmPlan').addEventListener(ev, e => {
  const l = e.target.closest('label'); if (!l) return;
  l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = '';
  if (!$('#frmPlan .bad')) $('#pErr').textContent = '';
}));
$('#pCancel').onclick = () => $('#dlgPlan').close();
$('#frmPlan').addEventListener('submit', e => {
  e.preventDefault();
  const x = planObjeto(); if (!x) return;
  const { p, mismoCalendario, gen } = planDelFormulario(), hoy = iso(new Date()), nuevo = !x.plan;
  const er = validarPlan(p, hoy, mismoCalendario); markErr(PF, er);
  if (Object.keys(er).length) { $('#pErr').textContent = I18N.t('err.fields'); return; }
  x.plan = { ...p, gen };
  const n = materializarPlanes(S, hoy);   /* si el primero es hoy, se registra ya */
  $('#dlgPlan').close();
  if (commit()) toast(n ? I18N.t('plan.saved_now', { n }) : I18N.t(nuevo ? 'plan.saved' : 'plan.updated'), { sfx: 'saved' });
});
$('#pQuitar').onclick = () => {
  const x = planObjeto(); if (!x || !x.plan) return;
  const plan = x.plan; x.plan = null;
  $('#dlgPlan').close();
  if (commit()) toast(I18N.t('plan.removed'), { type: 'info', sfx: 'delete', action: I18N.t('btn.undo'), ms: 6000, onAction: () => { x.plan = plan; commit(); snd('undo'); } });
};

/* ---------- Versión y novedades (al final de Ajustes) ----------
   version.js lo escribe GitHub al compilar (null en el repositorio = versión de desarrollo).
   novedades.js guarda qué cambió en cada versión; la más reciente va primero. */
const VERSION = window.APP_VERSION || null;
const NOVEDADES = Array.isArray(window.NOVEDADES) ? window.NOVEDADES : [];
const claveNovedad = e => e.fecha + ':' + (e.cambios || []).length;   /* cambia si se añade una entrada o un cambio a la de hoy */
const textoCambio = c => (typeof c === 'string' ? c : c[S.lang] || c.es || '');
const fechaLarga = f => { const d = dateOf(f); return isNaN(d) ? f : d.toLocaleDateString(FMT.loc, { day: 'numeric', month: 'long', year: 'numeric' }); };
function pintarVersion() {
  $('#verTxt').textContent = VERSION ? I18N.t('news.ver', { n: VERSION.numero, f: fechaLarga(VERSION.fecha) }) : I18N.t('news.dev');
  $('#btnNews').hidden = !NOVEDADES.length;
}
function verNovedades() {
  S.pref.novedadVista = NOVEDADES.length ? claveNovedad(NOVEDADES[0]) : null; save();
  $('#newsBody').innerHTML = NOVEDADES.map((e, i) => `<section><h3>${esc(fechaLarga(e.fecha))}${i === 0 && VERSION ? ` <span class="chip">${I18N.t('news.ver_short', { n: esc(VERSION.numero) })}</span>` : ''}</h3>
    <ul>${(e.cambios || []).map(c => `<li>${esc(textoCambio(c))}</li>`).join('')}</ul></section>`).join('');
  openDlg($('#dlgNews'));
  $('#dlgNews').scrollTop = 0;   /* empieza arriba, en lo más nuevo */
}
/* Al abrir tras una actualización: un aviso con «Ver», una sola vez. En una instalación nueva (sin datos) no avisa. */
function novedadesAlAbrir() {
  if (!NOVEDADES.length) return;
  const k = claveNovedad(NOVEDADES[0]);
  if (S.pref.novedadVista === k) return;
  const sinDatos = !S.tx.length && !S.fixed.length && !S.ingFijos.length && !S.goals.length && !S.deudas.length;
  if (!S.pref.novedadVista && sinDatos) { S.pref.novedadVista = k; save(); return; }
  toast(I18N.t('news.toast'), { type: 'info', ms: 10000, action: I18N.t('news.see'), onAction: verNovedades });
  S.pref.novedadVista = k; save();
}
$('#btnNews').onclick = verNovedades;
$('#newsClose').onclick = () => $('#dlgNews').close();

/* ---------- Bloque 5: Extras (consejo del día, simulador de compra, ingresos fijos) ---------- */
function openDlg(d) { if (d.open) d.close(); d.showModal(); }   /* en WebView no se abre dos veces seguidas */

/* Envoltorios: la lógica pura vive en core.js y aquí solo se le pasan el estado y la fecha de hoy */
const metaMensualHoy = () => metaMensual(S.goals, new Date());
const proyeccionHoy = () => proyeccion(S.tx, S.ingFijos, S.budget, new Date(), S.fixed);   /* con los gastos fijos: cuentan tal cual, no se proyectan */

/* Consejo del día: se usa la primera regla que se cumpla */
function renderTip() {
  const el = $('#tip'); if (!el) return;
  const c = calc(), p = proyeccionHoy(), hoy = new Date(), dia = hoy.getDate(), dim = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const m = ym(iso(hoy)), mp = ym(iso(new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1))), cat = {}, catP = {};
  const gm = txHechos().filter(t => t.tipo === 'gasto' && ym(t.fecha) === m);
  gm.forEach(t => { cat[t.categoria] = (cat[t.categoria] || 0) + t.monto; });
  S.tx.filter(t => t.tipo === 'gasto' && ym(t.fecha) === mp).forEach(t => { catP[t.categoria] = (catP[t.categoria] || 0) + t.monto; });
  const top = Object.entries(cat).sort((a, b) => b[1] - a[1])[0], meta = metaMensualHoy(), pequeno = pequenoDe(S.currency), peq = gm.filter(t => t.monto < pequeno);   /* "pequeño": menos de ~100 MXN o su cifra redonda en otra moneda (core.js) */
  const adelanto = gastoAdelantado(p, S.budget, hoy);   /* solo mira los gastos variables (core.js) */
  const hoyS = iso(new Date()), prox = S.ingFijos.filter(f => f.activo).map(f => { const nx = ifNext(f, hoyS); return nx && { f, d: Math.round((Date.parse(nx) - Date.parse(hoyS)) / 864e5) }; }).filter(Boolean).sort((a, b) => a.d - b.d)[0];
  let t;
  if (!S.tx.length) t = { icono: 'circle-alert', titulo: I18N.t('tip.first.title'), texto: I18N.t('tip.first.text'), accion: null };
  else if (c.mGt > p.ingresoEsperado && top) t = { icono: 'trending-down', titulo: I18N.t('tip.over.title'), texto: I18N.t('tip.over.text', { c: nm(top[0]), m: moneyC(top[1]) }), accion: 'graf' };
  else if (top && catP[top[0]] > 0 && top[1] / catP[top[0]] > 1.25) t = { icono: 'triangle-alert', titulo: I18N.t('tip.spike.title', { c: nm(top[0]) }), texto: I18N.t('tip.spike.text', { c: nm(top[0]), p: Math.round((top[1] / catP[top[0]] - 1) * 100) }), accion: 'graf' };
  else if (meta > 0 && c.save < meta / 2) t = { icono: 'target', titulo: I18N.t('tip.save.title'), texto: I18N.t('tip.save.text', { m: moneyC(meta), s: moneyC(Math.max(0, c.save)), f: moneyC(meta - Math.max(0, c.save)) }), accion: 'metas' };
  else if (adelanto !== null) t = { icono: 'triangle-alert', titulo: I18N.t('tip.ahead.title'), texto: I18N.t('tip.ahead.text', { p: adelanto, m: moneyC(p.gastoProyectado) }), accion: 'graf' };
  else if (peq.length > 5) t = { icono: 'filter-x', titulo: I18N.t('tip.ants.title'), texto: I18N.t('tip.ants.text', { n: peq.length, m: moneyC(peq.reduce((s, x) => s + x.monto, 0)) }), accion: 'movs' };
  else if (prox && prox.d <= 5) t = { icono: 'calendar-check', titulo: I18N.t('tip.next.title'), texto: I18N.t('tip.next.text', { n: nm(prox.f.nombre), d: prox.f.dia, m: moneyC(prox.f.monto) }), accion: 'fijos-ingresos' };
  else t = { icono: 'sparkles', titulo: I18N.t('tip.none.title'), texto: I18N.t('tip.none.text'), accion: null };
  el.innerHTML = `<i data-lucide="${t.icono}"></i><div><strong>${esc(t.titulo)}</strong><p>${esc(t.texto)}</p></div>${t.accion ? `<button class="btn ghost sm" data-tip-go="${t.accion}">${I18N.t('btn.view')}</button>` : ''}`;
  icons();
}
$('#tip').addEventListener('click', e => { const g = e.target.closest('[data-tip-go]'); if (g) { const a = g.dataset.tipGo; if (a === 'fijos-ingresos') { fxTab = 'i'; go('fijos'); } else if (a === 'metas') irMetas(); else go(a); } });
/* Las metas de ahorro viven en Extras, debajo del simulador y las deudas */
function irMetas() { go('extras'); requestAnimationFrame(() => $('#goalsBox').scrollIntoView({ behavior: 'smooth', block: 'start' })); }

/* Simulador de compra: veredicto verde, amarillo o rojo */
let simLast = false;
function simulate(silent) {
  const monto = toC($('#simMonto').value), meses = parseInt($('#simMeses').value, 10) || 1, nombre = $('#simNombre').value.trim();
  if (!Number.isFinite(monto) || monto <= 0) { simLast = false; $('#simOut').innerHTML = ''; markErr({ m: 'simMonto' }, { m: 'err.sim' }); return; }
  markErr({ m: 'simMonto' }, {}); simLast = true;
  const c = calc(), p = proyeccionHoy(), pen = pendientesMes(S.fixed, S.ingFijos, new Date()), cuota = Math.round(monto / meses), prog = p.programados, nuevoGasto = p.gastoActual + pen.gastosPres + prog.gastosPres + cuota, excede = S.budget > 0 && nuevoGasto > S.budget, excedePor = excede ? nuevoGasto - S.budget : 0;
  const nuevoBalance = p.ingresoEsperado - (p.gastoTotalActual + pen.gastos + prog.gastosTx + cuota), meta = metaMensualHoy(), rompe = meta > 0 && nuevoBalance < meta, apartado = apartadoHoy(), pl = planesMes(S.deudas, S.goals, new Date()), saldo = c.bal - apartado - monto, saldoFin = c.bal - monto + pen.ingresos - pen.gastos + prog.ingresos - prog.gastos + pl.entran - pl.salen;   /* saldo: sin lo apartado para pagos programados */   /* saldo tras la compra y tras lo que falta por pagar/cobrar este mes */
  const rojo = saldo < 0 || saldoFin < 0 || (excede && excedePor / S.budget > 0.3), verde = !excede && !rompe && saldo >= 0 && saldoFin >= 0;
  const [cls, txt] = rojo ? ['neg', I18N.t('sim.v_no')] : verde ? ['pos', I18N.t('sim.v_ok')] : ['warn', I18N.t('sim.v_tight')];
  const ln = [S.budget > 0 ? I18N.t('sim.l_bud', { a: moneyC(nuevoGasto), b: moneyC(S.budget), r: excede ? I18N.t('sim.r_over', { c: moneyC(excedePor) }) : I18N.t('sim.r_ok') }) : I18N.t('sim.l_bud_none'),
    I18N.t('sim.l_bal', { a: moneyC(nuevoBalance), r: nuevoBalance < 0 ? I18N.t('sim.r_red') : I18N.t('sim.r_ok') })];
  if (meta > 0) ln.push(I18N.t('sim.l_goal', { a: moneyC(meta), r: rompe ? I18N.t('sim.r_short', { c: moneyC(meta - nuevoBalance) }) : I18N.t('sim.r_ok') }));
  ln.push(I18N.t(apartado ? 'sim.l_avail' : 'sim.l_total', { a: moneyC(saldo) }));
  if (pen.gastos) ln.push(I18N.t('sim.l_pend', { a: moneyC(pen.gastos) }));
  if (pen.gastos || pen.ingresos) ln.push(I18N.t('sim.l_final', { a: moneyC(saldoFin), r: saldoFin < 0 ? I18N.t('sim.r_red') : I18N.t('sim.r_ok') }));
  if (meses > 1) ln.push(I18N.t('sim.l_months', { a: moneyC(cuota), n: meses }));
  if (!silent) snd(rojo ? 'verdict_bad' : verde ? 'verdict_ok' : 'verdict_mid');   /* al volver a dibujarlo (idioma, moneda) no suena otra vez */
  $('#simOut').innerHTML = `<div class="verdict-box"><small>${esc(nombre || I18N.t('sim.this'))} · ${moneyC(monto)}</small><div class="vd ${cls}">${txt}</div>${ln.map(x => `<small>${esc(x)}</small>`).join('')}</div>`;
}
function renderSim() { if (simLast && $('#dlgSim').open) simulate(true); }
$('#btnSim').onclick = () => { simLast = false; $('#simOut').innerHTML = ''; markErr({ m: 'simMonto' }, {}); openDlg($('#dlgSim')); };
$('#frmSim').addEventListener('submit', e => { e.preventDefault(); simulate(); });
$('#frmSim').addEventListener('input', e => { const l = e.target.closest('label'); if (l) { l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = ''; } });
$('#simClose').onclick = () => $('#dlgSim').close();

/* Ingresos fijos: sueldo u otros ingresos mensuales (se usan como ingreso esperado, no crean movimientos) */
const IF_F = { nombre: 'ifNombre', monto: 'ifMonto', dia: 'ifDia', categoria: 'ifCat' };
let ifId = null;
function fillIfCats(sel) {
  const s = $('#ifCat');
  s.innerHTML = S.cats.ingreso.map(opt).join('');
  if (sel) s.value = sel;
  syncCs(s);
}
function renderIf() { renderIfTab(); icons(); }   /* la lista vive en la pestaña Fijos */
const dLoc = () => (S.lang === 'en' ? 'en-US' : 'es-MX');
const fmtDay = (d, o) => new Date(d + 'T00:00:00').toLocaleDateString(dLoc(), o);
const WDN = (d, st) => new Date(2026, 9, 4 + d).toLocaleDateString(dLoc(), { weekday: st });   /* el 4 de octubre de 2026 es domingo: d = 0 (dom) … 6 (sáb) */
const WEEK = [1, 2, 3, 4, 5, 6, 0];                                                             /* la semana empieza en lunes */
function listDias(dias) {
  const n = WEEK.filter(d => dias.includes(d)).map(d => WDN(d, 'long'));
  try { return new Intl.ListFormat(dLoc(), { style: 'long', type: 'conjunction' }).format(n); } catch (_) { return n.join(', '); }
}
function buildIfDias(sel) { $('#ifDias').innerHTML = WEEK.map(d => `<button type="button" class="wd" data-wd="${d}" aria-pressed="${sel.includes(d)}" aria-label="${WDN(d, 'long')}">${WDN(d, 'short')}</button>`).join(''); }
const ifDiasSel = () => [...document.querySelectorAll('#ifDias .wd[aria-pressed="true"]')].map(b => +b.dataset.wd).sort((a, b) => a - b);
const showIfFreq = () => { const w = $('#ifFreq').value === 'semanal'; $('#ifDiaWrap').hidden = w; $('#ifDiasWrap').hidden = !w; };
$('#ifFreq').addEventListener('change', showIfFreq);
$('#ifDias').addEventListener('click', e => { const b = e.target.closest('.wd'); if (!b) return; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); $('#ifDiasWrap').classList.remove('bad'); $('#e-ifDias').textContent = ''; });
function resetIf(f) {
  ifId = f ? f.id : null;
  $('#ifTitle').textContent = f ? I18N.t('if.title_edit') : I18N.t('if.title_new');
  $('#ifNombre').value = f ? f.nombre : ''; $('#ifMonto').value = f ? fromC(f.monto) : ''; $('#ifDia').value = f ? f.dia : '';
  fillIfCats(f ? f.categoria : ''); $('#ifActivo').checked = f ? f.activo : true; $('#ifAuto').checked = f ? !!f.auto : true;
  $('#ifFreq').value = f ? f.freq : 'mensual'; syncCs($('#ifFreq')); buildIfDias(f ? f.dias : []); showIfFreq(); $('#ifDiasWrap').classList.remove('bad'); $('#e-ifDias').textContent = '';
  markErr(IF_F, {}); $('#ifErr').textContent = '';
}
function validateIf(f) {
  const e = {};
  if (!f.nombre) e.nombre = 'err.name'; else if (f.nombre.length < 3) e.nombre = 'err.desc_short';
  if (!Number.isFinite(f.monto) || f.monto <= 0) e.monto = 'err.amount'; else if (f.monto > 1e9) e.monto = 'err.amount_big';
  if (f.freq === 'semanal') { if (!f.dias.length) e.dias = 'err.days'; } else if (!Number.isInteger(f.dia) || f.dia < 1 || f.dia > 28) e.dia = 'err.day';
  if (!f.categoria) e.categoria = 'err.category';
  return e;
}
$('#ifClose').onclick = () => $('#dlgFixed').close();
$('#frmIf').addEventListener('input', e => { const l = e.target.closest('label'); if (l) { l.classList.remove('bad'); const sm = l.querySelector('.fe'); if (sm) sm.textContent = ''; } $('#ifErr').textContent = ''; });
$('#frmIf').addEventListener('submit', e => {
  e.preventDefault();
  const freq = $('#ifFreq').value === 'semanal' ? 'semanal' : 'mensual';
  const f = { nombre: $('#ifNombre').value.trim(), monto: toC($('#ifMonto').value), freq, dia: freq === 'mensual' ? parseInt($('#ifDia').value, 10) : 1, dias: freq === 'semanal' ? ifDiasSel() : [], categoria: $('#ifCat').value, activo: $('#ifActivo').checked, auto: $('#ifAuto').checked };
  const er = validateIf(f); markErr(IF_F, er); $('#e-ifDias').textContent = tE(er.dias); $('#ifDiasWrap').classList.toggle('bad', !!er.dias);
  if (Object.keys(er).length) { $('#ifErr').textContent = I18N.t('err.fields'); return; }
  const old = ifId && S.ingFijos.find(x => x.id === ifId);
  const hoy = iso(new Date()), desde = f.freq === 'semanal' ? hoy : ym(hoy) + '-01';   /* un horario semanal nuevo cuenta desde hoy: no inventa días anteriores */
  if (old) { const cambio = old.freq !== f.freq || (f.freq === 'semanal' && old.dias.join() !== f.dias.join()); Object.assign(old, f); if (cambio) old.desde = desde; }
  else S.ingFijos.push({ id: uid(), ...f, omitidos: [], desde });
  materializeIf(); const sv = save(); renderIf(); render();
  if (old || S.pref.autoClose) $('#dlgFixed').close();
  resetIf(); if (sv) toast(old ? I18N.t('toast.if_updated') : I18N.t('toast.if_saved'), { sfx: 'saved' });
});
const ifAct = async e => {
  const b = e.target.closest('button'); if (!b) return;
  const D = b.dataset, f = S.ingFijos.find(x => x.id === (D.it || D.ie || D.ix || D.iy));
  if (!f) return;
  if (D.iy) openDet(f);
  if (D.it) { f.activo = !f.activo; materializeIf(); save(); renderIf(); render(); }
  if (D.ie) { resetIf(f); if (!$('#dlgFixed').open) { renderIf(); openDlg($('#dlgFixed')); } }
  if (D.ix) {
    if (!(await confirmDialog({ title: I18N.t('confirm.if_title'), text: I18N.t('confirm.if_text', { n: nm(f.nombre) }), ok: I18N.t('btn.delete'), danger: true }))) return;
    const gen = S.tx.filter(t => t.parentId === f.id);
    const borrar = gen.length ? await confirmDialog({ title: I18N.t('confirm.if_gen_title'), text: I18N.t('confirm.if_gen_text', { n: gen.length }), ok: I18N.t('btn.del_also'), no: I18N.t('btn.keep'), danger: true }) : false;
    S.ingFijos = S.ingFijos.filter(x => x.id !== f.id);
    if (borrar) S.tx = S.tx.filter(t => t.parentId !== f.id);
    const sv = save(); renderIf(); render(); resetIf(); if (sv) toast(I18N.t('toast.if_deleted'), { type: 'info', sfx: 'delete' });
  }
};
$('#ifCards').addEventListener('click', ifAct);

/* Detalles de un ingreso fijo: todos sus pagos desde que empezó, por mes. Cada pago se puede contar o descontar (si faltaste: no tienes ese dinero y se resta de tu saldo) */
let dtId = null, dtOpen = new Set();
function renderDet() {
  const f = S.ingFijos.find(x => x.id === dtId); if (!f) return;
  const hoy = iso(new Date()), m0 = ym(hoy), all = ifAll(f, hoy), est = d => (f.omitidos.includes(d) ? 'miss' : d > hoy ? 'next' : 'got'), n = { got: 0, miss: 0, next: 0 };
  document.querySelectorAll('#dtBody details').forEach(x => { if (x.open) dtOpen.add(x.dataset.m); else dtOpen.delete(x.dataset.m); });   /* se conservan los meses abiertos al actualizar */
  const sc = $('#dlgDet').scrollTop; all.forEach(d => n[est(d)]++);
  $('#dtTitle').textContent = I18N.t('if.det_title', { n: nm(f.nombre) }); $('#dtHint').textContent = I18N.t('if.det_hint');
  $('#dtSum').innerHTML = ['got', 'miss', 'next'].map(k => `<div class="dts ${k}"><small>${I18N.t('if.s_' + k)}</small><strong>${k === 'miss' && n[k] ? '−' : ''}${moneyC(n[k] * f.monto)}</strong><small>${n[k] === 1 ? I18N.t('if.s_n1') : I18N.t('if.s_n', { n: n[k] })}</small></div>`).join('');
  $('#dtBody').innerHTML = [...new Set(all.map(d => d.slice(0, 7)))].sort().reverse().map(mes => {
    const ds = all.filter(d => d.startsWith(mes)).reverse(), got = ds.filter(d => est(d) === 'got').length, nombre = new Date(+mes.slice(0, 4), +mes.slice(5, 7) - 1, 1).toLocaleDateString(dLoc(), { month: 'long', year: 'numeric' });
    const filas = ds.map(d => {
      const e = est(d), m = moneyC(f.monto);
      return `<label class="dr ${e}"><span class="dr-d"><b>${+d.slice(8)}</b><small>${esc(fmtDay(d, { weekday: 'short' }))}</small></span><span class="dr-t"><b>${esc(fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' }))}</b><small>${I18N.t('if.r_' + e, { m })}</small></span><input type="checkbox" class="swt" data-day="${d}" aria-label="${esc(fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' }))}"${e === 'miss' ? '' : ' checked'}></label>`;
    }).join('');
    return `<details class="dt-m" data-m="${mes}"${dtOpen.has(mes) ? ' open' : ''}><summary><b>${nombre}</b><small>${I18N.t('if.m_sum', { a: got, b: ds.length, m: moneyC(got * f.monto) })}</small></summary><div class="dt-rows">${filas}</div></details>`;
  }).join('') || `<p class="muted">${I18N.t('if.det_none')}</p>`;
  $('#dlgDet').scrollTop = sc;
}
function openDet(f) { dtId = f.id; dtOpen = new Set([ym(iso(new Date()))]); $('#dtBody').innerHTML = ''; renderDet(); openDlg($('#dlgDet')); $('#dlgDet').scrollTop = 0; }
$('#dtBody').addEventListener('change', e => {
  const c = e.target.closest('[data-day]'); if (!c) return;
  const f = S.ingFijos.find(x => x.id === dtId); if (!f) return;
  const d = c.dataset.day, antes = S.tx.length, m = moneyC(f.monto); let msg;
  if (!c.checked) { if (!f.omitidos.includes(d)) f.omitidos.push(d); S.tx = S.tx.filter(t => !ifIs(t, f, d)); msg = S.tx.length < antes ? I18N.t('toast.det_off', { m }) : I18N.t('toast.day_off'); }   /* descontar: se quita el ingreso de ese día */
  else { f.omitidos = f.omitidos.filter(x => x !== d); materializeIf(); msg = S.tx.length > antes ? I18N.t('toast.det_on', { m }) : I18N.t('toast.day_on'); }    /* contar: si ya llegó, se registra */
  const sv = commit(); renderDet(); renderIf();
  if (sv) toast(msg, { type: 'info' });
});
$('#dtClose').onclick = () => $('#dlgDet').close();

/* ---------- Bloque 6: tamaño según pantalla, ingresos fijos en Fijos y configuración ---------- */
const rs = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;   /* escala de la interfaz (1 = 16 px) */
const fnt = (px, b = '') => `${b}${(px * rs()).toFixed(1)}px sans-serif`;
const WD0 = () => (S.lang === 'en' ? 'MTWTFSS' : 'LMMJVSD');

/* Ingresos fijos con "registrar como movimiento": crean un movimiento por cada fecha programada que ya llegó (desde f.desde hasta hoy),
   salvo las que el usuario descontó. Los mensuales solo crean uno por mes. */
const ifTx = (f, d) => ({ id: `if-${f.id}-${d}`, tipo: 'ingreso', monto: f.monto, fecha: d, ifFecha: d, categoria: f.categoria, descripcion: f.nombre, metodo: 'transferencia', notas: '', parentId: f.id });
function materializeIf() {
  const hoy = iso(new Date()); let n = 0;
  S.ingFijos.forEach(f => {
    if (!f.activo || !f.auto) return;
    ifAll(f, hoy).forEach(d => { if (d > hoy || f.omitidos.includes(d) || ifHas(S.tx, f, d)) return; S.tx.push(ifTx(f, d)); n++; });
  });
  if (n) save();
  return n;
}
function ifCard(f) {
  const hoy = iso(new Date()), tag = !f.activo ? I18N.t('if.tag_paused') : f.auto ? I18N.t('if.tag_auto') : I18N.t('if.tag_exp'), nx = f.activo ? ifNext(f, hoy) : null;
  const cuando = f.freq === 'semanal' ? I18N.t('if.small_w', { c: esc(nm(f.categoria)), d: listDias(f.dias) }) : I18N.t('if.small', { c: esc(nm(f.categoria)), d: f.dia });
  const prog = ifDates(f, ym(hoy)), est = d => (f.omitidos.includes(d) ? 'miss' : d > hoy ? 'next' : 'got'), got = prog.filter(d => est(d) === 'got').length;
  const strip = prog.length ? `<div class="mstrip"><div class="dots">${prog.map(d => `<i class="ds-${est(d)}"></i>`).join('')}</div><small>${I18N.t('if.m_this', { a: got, b: prog.length, m: moneyC(got * f.monto) })}</small></div>` : '';
  return `<div class="card fx${f.activo ? '' : ' done'}"><div class="fx-top"><div class="info"><b>${esc(nm(f.nombre))}</b><small>${cuando}</small></div><strong class="pos">+${moneyC(f.monto)}</strong></div>
    <div class="fx-mid"><span class="chip">${tag}</span>${nx ? `<small class="muted">${I18N.t('if.next', { d: fmtDay(nx, { weekday: 'short', day: 'numeric', month: 'short' }) })}</small>` : ''}</div>
    ${strip}
    <button class="det-btn" data-iy="${f.id}"><span class="det-ic"><i data-lucide="calendar-check"></i></span><span class="det-t"><b>${I18N.t('if.det_btn')}</b><small>${I18N.t('if.det_sub')}</small></span><i data-lucide="chevron-right"></i></button>
    <div class="ops"><button class="tbtn" data-it="${f.id}">${f.activo ? I18N.t('btn.pause') : I18N.t('btn.activate')}</button>
    <button class="act edit" data-ie="${f.id}"><i data-lucide="pencil"></i><span>${I18N.t('btn.edit')}</span></button>
    <button class="act del" data-ix="${f.id}"><i data-lucide="trash-2"></i><span>${I18N.t('btn.delete')}</span></button></div></div>`;
}
let fxTab = 'g';
function renderIfTab() {
  document.querySelectorAll('#fxTabs button').forEach(b => b.classList.toggle('on', b.dataset.t === fxTab));
  $('#fxG').hidden = fxTab !== 'g'; $('#fxI').hidden = fxTab !== 'i';
  const A = S.ingFijos, vivos = A.filter(f => f.activo), mes = vivos.reduce((t, f) => t + f.monto * ifNet(f, ym(iso(new Date()))).length, 0);   /* lo que cae este mes (los semanales cuentan cada día) */
  const st = (l, v, x = '') => `<div class="card stat"><small>${l}</small><strong class="pos">${v}</strong>${x}</div>`;
  $('#ifSum').innerHTML = st(I18N.t('if.sum_month'), moneyC(mes), `<small>${I18N.t('if.sum_month_sub')}</small>`) + st(I18N.t('if.sum_active'), I18N.t('of', { a: vivos.length, b: A.length }));
  $('#ifCards').innerHTML = A.length ? A.map(ifCard).join('')
    : '<div class="card es">' + emptyHTML('vacio', I18N.t('empty.if.title'), I18N.t('empty.if.sub'), 'ifnew', I18N.t('empty.cta')) + '</div>';
  FX.stagger($('#ifSum')); FX.stagger($('#ifCards'));
}
$('#fxTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { fxTab = b.dataset.t; renderFx(); icons(); } });
$('#btnIfNew').onclick = () => { resetIf(); renderIf(); openDlg($('#dlgFixed')); };

/* Configuración: idioma, moneda, tema, brillo del cursor, animaciones y tamaño del texto (se guarda en S) */
function applyCfg() {
  const r = document.documentElement, p = S.pref, fuerte = p.spotLevel === 'strong';
  r.dataset.estilo = p.estilo === 'aurora' ? 'aurora' : 'clasico';   /* estilo visual: solo cambia el CSS, nunca los datos */
  r.classList.toggle('no-spot', !p.spot); r.classList.toggle('big', p.big); r.classList.toggle('reduce', p.reduce); r.dataset.modo = esSimple() ? 'simple' : 'completo';
  r.style.setProperty('--spot-c', p.spotColor); r.style.setProperty('--spot-a', fuerte ? '20%' : '9%'); r.style.setProperty('--spot-b', fuerte ? '24%' : '12%');
  FMT.cur = S.currency; FMT.loc = S.lang === 'en' ? 'en-US' : 'es-MX';
  FX.setReduce(p.reduce); I18N.set(S.lang, S.currency);
  $('#btnEstilo').setAttribute('aria-pressed', String(p.estilo === 'aurora'));
  $('#btnSpot').setAttribute('aria-pressed', String(p.spot)); $('#btnModo').setAttribute('aria-pressed', String(esSimple()));
  const cur = { estilo: p.estilo === 'aurora' ? 'aurora' : 'clasico', lang: S.lang, theme: S.theme, spotLevel: p.spotLevel, size: p.big ? 'big' : 'normal', soundVol: p.soundVol, modo: esSimple() ? 'simple' : 'completo', voz: p.voz === 'confirmar' ? 'confirmar' : 'auto' };
  document.querySelectorAll('#dlgCfg .seg').forEach(g => g.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === cur[g.dataset.k])));
  $('#cfgSpot').setAttribute('aria-checked', String(p.spot)); $('#cfgMotion').setAttribute('aria-checked', String(p.reduce)); $('#cfgAuto').setAttribute('aria-checked', String(p.autoClose));
  $('#cfgSound').setAttribute('aria-checked', String(p.sound)); $('#cfgTap').setAttribute('aria-checked', String(p.soundTap));
  try { SFX.configure({ on: p.sound, vol: p.soundVol, tap: p.soundTap }); } catch (_) {}
  document.querySelectorAll('#cfgColors button').forEach(b => b.classList.toggle('on', b.dataset.c === p.spotColor));
  $('#cfgCur').value = S.currency;
  document.querySelectorAll('select').forEach(syncCs);
}
function setPref(patch) { Object.assign(S.pref, patch); save(); applyCfg(); }
$('#btnCfg').onclick = () => openDlg($('#dlgCfg'));
$('#cfgClose').onclick = () => $('#dlgCfg').close();
$('#btnSpot').onclick = () => setPref({ spot: !S.pref.spot });
$('#btnEstilo').onclick = () => setPref({ estilo: S.pref.estilo === 'aurora' ? 'clasico' : 'aurora' });
$('#cfgSpot').onclick = () => setPref({ spot: !S.pref.spot });
$('#cfgMotion').onclick = () => setPref({ reduce: !S.pref.reduce });
$('#cfgAuto').onclick = () => setPref({ autoClose: !S.pref.autoClose });
$('#cfgSound').onclick = () => setPref({ sound: !S.pref.sound });
$('#cfgTap').onclick = () => setPref({ soundTap: !S.pref.soundTap });
$('#sfxTest').addEventListener('click', e => { const b = e.target.closest('button'); if (b) snd(b.dataset.s, { force: true }); });   /* se oyen aunque los sonidos estén apagados */
$('#cfgColors').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setPref({ spotColor: b.dataset.c, spot: true }); });
$('#dlgCfg').addEventListener('click', e => {
  const b = e.target.closest('.seg button'); if (!b) return;
  const k = b.closest('.seg').dataset.k, v = b.dataset.v;
  if (k === 'lang') { S.lang = v; save(); applyCfg(); render(); pintarVersion(); }
  else if (k === 'theme') { S.theme = v; applyTheme(); save(); applyCfg(); charts(undefined, false); }
  else if (k === 'estilo') setPref({ estilo: v });
  else if (k === 'spotLevel') setPref({ spotLevel: v });
  else if (k === 'soundVol') { setPref({ soundVol: v }); snd('on'); }
  else if (k === 'size') { setPref({ big: v === 'big' }); charts(undefined, false); }
  else if (k === 'modo') cambiarModo(v);
  else if (k === 'voz') setPref({ voz: v });
});
$('#cfgCur').addEventListener('change', e => {
  const to = e.target.value; if (S.currency === to) return;
  S.currency = to;   /* solo cambia el símbolo y el formato: los montos guardados no se convierten (ver core.js) */
  save(); applyCfg(); render();
  toast(I18N.t('toast.cur_format', { c: to }), { type: 'info' });
});

/* ---------- Ayuda de la salud financiera ---------- */
const HP = ['save', 'budget', 'balance', 'pace'];   /* mismos factores que health() en core.js */
function healthInfo(h) {
  return `<strong>${I18N.t('health.how')}</strong><p>${I18N.t('health.how_sub')}</p><ul>${HP.map((id, i) => `<li><span><b>${I18N.t('health.p.' + id + '.t')}</b><em>${h.parts[i][1]}/${h.parts[i][2]}</em></span><small>${I18N.t('health.p.' + id + '.d')}</small></li>`).join('')}</ul><p>${I18N.t('health.ranges')}</p>`;
}
const closeHelp = () => document.querySelectorAll('.hs-pop:not([hidden])').forEach(p => { p.hidden = true; p.parentNode.classList.remove('pop-on'); const b = p.parentNode.querySelector('.info-btn'); if (b) b.setAttribute('aria-expanded', 'false'); });
$('#stats').addEventListener('click', e => {
  const b = e.target.closest('.info-btn'); if (!b) return;
  const p = b.closest('.health').querySelector('.hs-pop'), abrir = p.hidden;
  closeHelp(); p.hidden = !abrir; p.parentNode.classList.toggle('pop-on', abrir); b.setAttribute('aria-expanded', String(abrir));   /* pop-on sube toda la tarjeta sobre las demás */
});
document.addEventListener('click', e => { if (!e.target.closest('.info-btn, .hs-pop')) closeHelp(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeHelp(); });

/* ---------- Sonidos de interfaz: ventanas, toques e interruptores (los de acción se piden desde cada acción) ---------- */
document.querySelectorAll('dialog').forEach(d => {
  const abrir = d.showModal.bind(d);
  d.showModal = () => { snd('open'); abrir(); };
  d.addEventListener('close', colocarToasts);   /* al cerrar una ventana, los avisos vuelven a la de abajo o a la página */
  d.addEventListener('close', () => { if (d.dataset.quiet) { delete d.dataset.quiet; return; } if (!d.open) snd('close'); });   /* si se volvió a abrir enseguida, no suena el cierre */
});
document.addEventListener('click', e => {
  const sw = e.target.closest('.switch');
  if (sw) return void snd(sw.getAttribute('aria-checked') === 'true' ? 'on' : 'off');   /* el interruptor ya cambió su estado en su propio clic */
  const b = e.target.closest('button, summary, [role="option"], [data-d], [data-w]'); if (!b || b.disabled) return;
  if (b.getAttribute('role') === 'option' || b.tagName !== 'BUTTON' && b.tagName !== 'SUMMARY') return void snd('select');   // opciones de menú y celdas del mapa de calor
  if (b.type === 'submit' && b.form) return;                                            // Guardar suena al guardar (o suena el error)
  if (b.closest('#dlgConfirm')) return;                                                // en la confirmación, «No» suena al cerrar y «Sí» suena con la acción
  setTimeout(() => snd('tap'), 30);   /* todos los demás botones, también dentro de las ventanas. Va 30 ms después: si el botón abrió o cerró una ventana,
                                         o hizo una acción con sonido propio, ese sonido manda y el toque se calla */
});
document.addEventListener('change', e => { const i = e.target; if (i.matches && i.matches('input.swt, .chk input[type="checkbox"]')) snd(i.checked ? 'on' : 'off'); });

/* ---------- Inicio ---------- */
const safe = (name, fn) => { try { fn(); } catch (e) { console.error('[FindTrack] falló: ' + name, e); } };  // un error no detiene el resto
safe('tema', applyTheme);
safe('ajustes', syncInputs);
safe('config', applyCfg);                                                        // idioma, moneda y brillo antes de pintar nada
safe('fijos', () => { materialize(); materializeIf(); if (materializePlanes()) syncAportes(S); });                                                      // genera los pagos fijos que ya tocaban
safe('categorías', fillCats);                                                    // 1) llenar los selects ANTES de convertirlos
safe('selects', () => document.querySelectorAll('select').forEach(cSelect));     // 2) convertir (con guard)
safe('fechas', () => document.querySelectorAll('input[type=date]').forEach(cDate));
safe('render', render);
safe('avisos', () => { pintarAvisos(); refrescarAvisos(); Notify.alTocar(irAviso); });   // lee permisos y programa al abrir
safe('novedades', () => { pintarVersion(); novedadesAlAbrir(); });   // tras actualizar, avisa una vez de lo nuevo
safe('copias automáticas', () => { revisarCopiaAuto(); });
safe('almacenamiento', () => {
  if (!localStorage.getItem(PRIMER_USO) && hayDatos()) marcarFecha(PRIMER_USO);   /* desde aquí cuenta el recordatorio de respaldo */
  if (leerFecha(ULTIMO_BK) && !localStorage.getItem(ULTIMO_CAMBIO)) marcarFecha(ULTIMO_CAMBIO);
  /* En la versión web, pide al navegador que no borre los datos si le falta espacio (como Mi Manga). En el APK no hace falta. */
  if (!esApp() && navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(ya => ya || navigator.storage.persist()).catch(() => {});
});
safe('datos dañados', () => {   // si al abrir los datos no se pudieron leer, se avisa (antes solo quedaba en la consola)
  if (!avisoDatos) return;
  if (avisoDatos.tipo === 'reparados') { toast(I18N.t('data.repaired', { n: avisoDatos.quitados }), { type: 'info', ms: 12000 }); return; }
  confirmDialog({ title: I18N.t('data.unreadable_title'), text: I18N.t('data.unreadable_text'), ok: I18N.t('data.go_backup'), no: I18N.t('btn.close'), icon: 'triangle-alert' })
    .then(ir => { if (ir) go('ajustes'); });
});
safe('sw', () => {   // service worker: solo en la versión web (iPhone), para que abra sin internet
  if (!('serviceWorker' in navigator)) return;
  if (esApp()) {   // en el APK los archivos ya están dentro de la app: se quita cualquiera registrado antes para no servir archivos viejos
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    return;
  }
  if (/^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
});
safe('entrada', () => FX.stagger($('#v-resumen')));
safe('altura', () => { const h = () => document.documentElement.style.setProperty('--hh', $('.top').offsetHeight + 'px'); h(); addEventListener('resize', h); });
safe('hojas', () => ['#dlgTx', '#dlgFx', '#dlgGoal', '#dlgAport', '#dlgHeat', '#dlgDet', '#dlgSim', '#dlgFixed', '#dlgCfg', '#dlgCats', '#dlgConfirm', '#dlgBk', '#dlgDeudas', '#dlgDeuda', '#dlgAbono', '#dlgNews', '#dlgPlan'].forEach(id => sheet($(id))));
if (window.ResizeObserver) {
  new ResizeObserver(entries => {
    for (const e of entries) {
      if (e.contentRect.width > 10) { charts(undefined, false); break; }
    }
  }).observe($('#v-graf'));
} else {
  window.addEventListener('resize', () => charts(undefined, false));
}

/* ---------- Botón Atrás de Android (solo dentro del APK) ----------
   Sin esto, Atrás cerraría la app aunque hubiera una ventana abierta. Orden: cerrar menú o ayuda → cerrar la ventana de arriba
   → volver a Resumen → salir de la app. Usa el complemento App de Capacitor (@capacitor/app, ya incluido en package.json). */
function capApp() {
  const c = window.Capacitor;
  if (!c || !(c.isNativePlatform ? c.isNativePlatform() : c.getPlatform && c.getPlatform() !== 'web')) return null;   // en el navegador no hay botón Atrás
  if (typeof c.isPluginAvailable === 'function' && !c.isPluginAvailable('App')) return null;
  if (c.Plugins && c.Plugins.App && c.Plugins.App.addListener) return c.Plugins.App;
  if (typeof c.registerPlugin === 'function') { try { const p = c.registerPlugin('App'); if (p && p.addListener) return p; } catch (e) {} }
  return null;
}
function backStep() {   /* devuelve true si Atrás hizo algo dentro de la app; false = salir */
  if (document.querySelector('.cs.open')) { closeAll(); return true; }
  if (document.querySelector('.hs-pop:not([hidden])')) { closeHelp(); return true; }
  const abiertas = [...document.querySelectorAll('dialog[open]')], d = abiertas[abiertas.length - 1];
  if (d) {
    const ev = new Event('cancel', { cancelable: true }); d.dispatchEvent(ev);   // igual que la tecla Esc: la confirmación responde «No»
    if (!ev.defaultPrevented && d.open) d.close();
    return true;
  }
  const v = document.querySelector('.view.on');
  const inicio = esSimple() ? 'simple' : 'resumen';
  if (v && v.id !== 'v-' + inicio) { go(inicio); return true; }
  return false;
}
safe('atrás', () => {
  const ap = capApp(); if (!ap) return;
  ap.addListener('backButton', () => {
    let usado = false;
    try { usado = backStep(); } catch (e) { console.error('[FindTrack] atrás', e); }
    if (!usado) { try { ap.exitApp(); } catch (e) {} }
  });
  ap.addListener('appStateChange', st => { if (st && st.isActive) refrescarAvisos(); });   /* por si visibilitychange no llega al volver a la app */
});
