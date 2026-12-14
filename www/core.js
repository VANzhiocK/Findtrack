'use strict';
/* FindTrack · funciones puras (sin DOM ni estado). Las usan app.js y tests.html.
   DINERO: todo monto guardado es un ENTERO en centavos. money() recibe unidades; moneyC() recibe centavos. */
const FMT = { loc: 'es-MX', cur: 'MXN' };   /* idioma y moneda actuales (los cambia la configuración) */
const money = (n, loc = FMT.loc, cur = FMT.cur) => Number(n).toLocaleString(loc, { style: 'currency', currency: cur });
const moneyC = (c, loc, cur) => money(c / 100, loc, cur);        /* centavos → texto */
const toC = v => Math.round(parseFloat(v) * 100 + 1e-9);          /* unidades (texto o número) → centavos; NaN si no es número */
const fromC = c => c / 100;                                       /* centavos → unidades */
/* La moneda es solo formato: cambiarla cambia el símbolo, pero NO convierte los montos guardados
   (las tasas fijas se desactualizaban y convertían todo el historial con la tasa de un solo día).
   PEQUENO: a partir de cuánto un gasto deja de ser «pequeño» (gastos hormiga), en centavos de cada moneda.
   Son cifras redondas aproximadas, no tipos de cambio. */
const PEQUENO = { MXN: 10000, USD: 500, EUR: 500, COP: 2000000, ARS: 500000, CLP: 500000 };
const pequenoDe = cur => PEQUENO[cur] || PEQUENO.MXN;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const ym = d => d.slice(0, 7);
const ago = (m, d) => { const n = new Date(); return iso(new Date(n.getFullYear(), n.getMonth() - m, m ? d : Math.min(d, n.getDate()))); };
const clamp = (v, a, b) => (Number.isNaN(v) ? a : Math.max(a, Math.min(b, v)));
const dateOf = s => new Date(s + 'T00:00:00');
const addDays = (s, n) => { const d = dateOf(s); d.setDate(d.getDate() + n); return iso(d); };
/* Total aportado a una meta. Con hoyS ('AAAA-MM-DD') solo cuenta lo que ya pasó: un aporte programado cuenta en su día */
const saved = (g, hoyS) => g.contribuciones.reduce((t, a) => t + (!hoyS || a.fecha <= hoyS ? a.monto : 0), 0);
const savedProgramado = (g, hoyS) => saved(g) - saved(g, hoyS);   /* aportes con fecha futura */
const faltaMeta = g => Math.max(0, g.target - saved(g));          /* lo que falta contando también lo programado */

/* Valida un movimiento. Devuelve { campo: 'clave.de.mensaje' } (vacío si todo está bien); app.js traduce la clave */
function validate(t) {
  const e = {};
  if (!Number.isFinite(t.monto) || t.monto <= 0) e.monto = 'err.amount';
  else if (t.monto > 1e9) e.monto = 'err.amount_big';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t.fecha || '') || isNaN(new Date(t.fecha + 'T00:00:00'))) e.fecha = 'err.date';
  if (!t.categoria) e.categoria = 'err.category';
  /* La descripción es opcional: si se deja vacía, el formulario usa el nombre de la categoría */
  if (t.descripcion && t.descripcion.length < 3) e.descripcion = 'err.desc_short';
  return e;
}
const bad = t => Object.keys(validate(t)).length > 0;

/* Totales; mes = 'AAAA-MM' del mes en curso. Los aportes a metas y los abonos de deudas que cuentan mueven el saldo, pero no son gasto ni ingreso (ni categoría ni presupuesto) */
/* Cuánto mueve el saldo un movimiento: + ingresos y abonos que te pagaron; − gastos, aportes y abonos que pagaste */
const TIPOS_DEUDA = ['abono', 'prestamo'];   /* movimientos que salen de una deuda: el préstamo (si cuenta) y los abonos que cuentan */
const efectoSaldo = t => (t.tipo === 'ingreso' || (TIPOS_DEUDA.includes(t.tipo) && t.entra) ? t.monto : -t.monto);
function calcStats(tx, mes) {
  const inc = tx.filter(t => t.tipo === 'ingreso'), exp = tx.filter(t => t.tipo === 'gasto'), apo = tx.filter(t => t.tipo === 'aporte'), sum = a => a.reduce((s, t) => s + t.monto, 0);
  const tD = tx.filter(t => TIPOS_DEUDA.includes(t.tipo)).reduce((s, t) => s + (t.entra ? -t.monto : t.monto), 0);   /* préstamos y abonos que cuentan: el dinero que sale resta y el que entra suma (no son gasto ni ingreso) */
  const tI = sum(inc), tG = sum(exp), tA = sum(apo), mI = sum(inc.filter(t => ym(t.fecha) === mes)), mGt = sum(exp.filter(t => ym(t.fecha) === mes)), mG = sum(exp.filter(t => ym(t.fecha) === mes && !t.sinPres));   /* mG: gasto del mes que cuenta para el presupuesto (sin los gastos fijos marcados «fuera del presupuesto»); mGt: todo el gasto del mes */
  const byCat = {};
  exp.forEach(t => { byCat[t.categoria] = (byCat[t.categoria] || 0) + t.monto; });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  return { tI, tG, tA, tD, bal: tI - tG - tA - tD, mI, mG, mGt, byCat, top, save: mI - mGt };
}
/* Filtros combinados (q = texto, t = tipo, c = categoría, f/to = fechas, mn/mx = monto en centavos) */
function filterTx(tx, o = {}) {
  const { q = '', t = '', c = '', f = '', to = '', mn = NaN, mx = NaN } = o, s = q.trim().toLowerCase();
  return tx.filter(x => (!t || x.tipo === t) && (!c || x.categoria === c) && (!f || x.fecha >= f) && (!to || x.fecha <= to) &&
    (isNaN(mn) || x.monto >= mn) && (isNaN(mx) || x.monto <= mx) &&
    (!s || `${x.descripcion} ${x.notas} ${x.categoria}`.toLowerCase().includes(s)));
}
/* Lee un JSON de movimientos (montos en unidades, como los escribe una persona) y los devuelve en centavos */
function parseImport(text) {
  const d = JSON.parse(text), raw = Array.isArray(d) ? d : d.tx;
  if (!Array.isArray(raw)) throw new Error('formato');
  const ok = raw.map(t => ({ id: String(t.id || uid()), tipo: t.tipo, monto: Math.round(Number(t.monto) * 100 + 1e-9), fecha: t.fecha,
    categoria: String(t.categoria || '').trim(), descripcion: String(t.descripcion || '').trim() || String(t.categoria || '').trim(),   /* sin descripción: la categoría, como en el formulario */
    metodo: t.metodo || 'efectivo', notas: String(t.notas || '') }))
    .filter(t => ['ingreso', 'gasto'].includes(t.tipo) && !bad(t));
  if (!ok.length) throw new Error('vacío');
  return { d, raw, ok };
}

/* ---------- Estado guardado: validez, migración a centavos y aportes ---------- */
function validState(s) {
  return !!s && typeof s === 'object' && Array.isArray(s.tx) && s.tx.every(t => t && typeof t === 'object' && typeof t.tipo === 'string' && typeof t.fecha === 'string')
    && !!s.cats && Array.isArray(s.cats.gasto) && Array.isArray(s.cats.ingreso);
}
/* Intenta rescatar un estado que no pasa validState (por ejemplo, un movimiento dañado).
   Quita solo lo que está mal (movimientos sin tipo, fecha o monto válidos, y listas que no son listas) y conserva lo demás.
   Devuelve { state, quitados } o null si no hay nada que rescatar (no es un objeto con movimientos). */
function repararEstado(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || !Array.isArray(s.tx)) return null;
  const r = { ...s }, antes = s.tx.length;
  const txOk = t => t && typeof t === 'object' && ['gasto', 'ingreso', 'aporte', 'abono', 'prestamo'].includes(t.tipo)
    && typeof t.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.fecha) && Number.isFinite(t.monto) && t.monto > 0;
  r.tx = s.tx.filter(txOk);
  const cats = s.cats && typeof s.cats === 'object' ? s.cats : {};
  r.cats = { gasto: Array.isArray(cats.gasto) ? cats.gasto.filter(x => typeof x === 'string') : [], ingreso: Array.isArray(cats.ingreso) ? cats.ingreso.filter(x => typeof x === 'string') : [] };
  ['fixed', 'ingFijos', 'goals', 'deudas'].forEach(k => { if (k in r && !Array.isArray(r[k])) r[k] = []; });
  return validState(r) ? { state: r, quitados: antes - r.tx.length } : null;
}
/* [clave, objeto, propiedad] de cada monto guardado (los aportes salen de las metas, no se cuentan aparte) */
function moneyFields(s) {
  const f = [];
  (s.tx || []).forEach(t => { if (t.tipo !== 'aporte') f.push(['t:' + t.id, t, 'monto']); });
  (s.fixed || []).forEach(x => f.push(['f:' + x.id, x, 'monto']));
  (s.ingFijos || []).forEach(x => f.push(['i:' + x.id, x, 'monto']));
  (s.goals || []).forEach(g => { f.push(['g:' + g.id, g, 'target']); (g.contribuciones || []).forEach(a => f.push(['c:' + a.id, a, 'monto'])); });
  f.push(['b', s, 'budget']);
  return f;
}
/* Una sola vez: pasa los montos de unidades a centavos y marca _v = 2 (devuelve true si migró) */
function migrateCents(s) {
  if (s._v >= 2) return false;
  moneyFields(s).forEach(([, o, p]) => { if (Number.isFinite(o[p])) o[p] = Math.round(o[p] * 100); });
  s._v = 2; delete s._fxPrev;
  return true;
}
/* Los aportes a metas y los abonos de deudas marcados «Contar en el resumen» aparecen en Movimientos
   como tx tipo 'aporte' y 'abono', y el préstamo de una deuda con «cuenta» como tx tipo 'prestamo'. Se regeneran siempre desde las metas y las deudas: nunca se editan a mano. */
const DERIVADOS = ['aporte', 'abono', 'prestamo'];   /* tipos de movimiento que salen de otra parte y no se guardan en el respaldo */
function syncAportes(s) {
  s.tx = (s.tx || []).filter(t => !DERIVADOS.includes(t.tipo));
  (s.goals || []).forEach(g => (g.contribuciones || []).forEach(a => s.tx.push({ id: 'ap-' + a.id, tipo: 'aporte', monto: a.monto, fecha: a.fecha, categoria: '', descripcion: g.nombre, metodo: '', notas: '', goalId: g.id, contribId: a.id, ...(a.apartar ? { apartar: true } : {}) })));
  (s.deudas || []).forEach(d => (d.abonos || []).filter(a => a.cuenta).forEach(a => s.tx.push({ id: 'ab-' + a.id, tipo: 'abono', entra: d.sentido === 'meDeben', monto: a.monto, fecha: a.fecha, categoria: '', descripcion: d.persona, metodo: '', notas: d.concepto, deudaId: d.id, abonoId: a.id, ...(a.apartar ? { apartar: true } : {}) })));
  /* Préstamo que cuenta en el saldo: el monto inicial y cada «me prestó más / le presté más», en su fecha.
     Si yo debo, ese dinero me entró; si me deben, me salió. */
  (s.deudas || []).filter(d => d.cuenta).forEach(d => [{ id: d.id, monto: d.monto, fecha: d.fecha }, ...(d.aumentos || [])].forEach(m =>
    s.tx.push({ id: 'pr-' + m.id, tipo: 'prestamo', entra: d.sentido === 'debo', monto: m.monto, fecha: m.fecha, categoria: '', descripcion: d.persona, metodo: '', notas: d.concepto, deudaId: d.id })));
  return s;
}
/* ---------- Respaldo completo (copiar y pegar) y CSV ---------- */
/* Texto del respaldo: todo el estado (movimientos, fijos, ingresos fijos, metas, categorías, presupuesto y ajustes).
   Los aportes y abonos se quitan porque se regeneran desde las metas y las deudas al restaurar. ahora es un Date. */
function exportState(s, ahora) {
  const state = JSON.parse(JSON.stringify(s));
  state.tx = (state.tx || []).filter(t => !DERIVADOS.includes(t.tipo));
  delete state._fxPrev;
  return JSON.stringify({ app: 'fintrack', version: 1, exportado: ahora.toISOString(), state });
}
/* Lee un respaldo pegado o importado. Acepta el formato de exportState o un estado completo suelto.
   Devuelve { ok: true, state, exportado } o { ok: false, error } con error 'json' (no es JSON),
   'formato' (no es un respaldo completo; puede ser una lista de movimientos) o 'datos' (respaldo dañado). */
function parseBackup(text) {
  let d;
  try { d = JSON.parse(String(text).trim()); } catch (e) { return { ok: false, error: 'json' }; }
  const esRespaldo = d && typeof d === 'object' && !Array.isArray(d) && d.state !== undefined && ['fintrack', 'findtrack'].includes(d.app);
  const estadoSuelto = d && typeof d === 'object' && !Array.isArray(d) && Array.isArray(d.tx) && !!d.cats;   /* sin cats es el formato viejo de importación (solo movimientos) */
  if (!esRespaldo && !estadoSuelto) return { ok: false, error: 'formato' };
  const state = esRespaldo ? d.state : d;
  if (!validState(state)) return { ok: false, error: 'datos' };
  return { ok: true, state, exportado: esRespaldo ? d.exportado || '' : '' };
}
/* Movimientos en CSV (montos en unidades, no centavos). Cada valor va entre comillas para que comas y saltos no rompan columnas. */
function csvTx(tx) {
  const campos = ['id', 'tipo', 'monto', 'fecha', 'categoria', 'descripcion', 'metodo', 'notas'];
  /* Un texto que empieza con = + - @ se tomaría como fórmula en Excel o Sheets: se le pone ' adelante (los números no) */
  const seguro = v => { const t = String(v ?? ''); return /^[=+\-@\t\r]/.test(t) && !/^-?\d+(\.\d+)?$/.test(t) ? "'" + t : t; };
  const celda = v => '"' + seguro(v).replace(/"/g, '""') + '"';
  const filas = tx.map(t => campos.map(k => celda(k === 'monto' ? fromC(t[k]) : t[k])).join(','));
  return [campos.join(','), ...filas].join('\r\n');
}

/* ---------- Lógica de negocio pura (reciben todo por parámetros; no leen el estado) ---------- */
/* Fecha del pago número k (0 = el primero). Mensual: mismo día de cada mes (se ajusta a meses cortos). Semanal: cada 7 días. */
function fxDate(f, k) {
  if (f.freq === 'semanal') return addDays(f.inicio, 7 * k);
  const [y, m, d] = f.inicio.split('-').map(Number), base = new Date(y, m - 1 + k, 1);
  return iso(new Date(base.getFullYear(), base.getMonth(), Math.min(d, new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate())));
}
/* Pagos fijos que ya tocaban a la fecha hoy (Date) y aún no existen; devuelve movimientos nuevos y NO muta nada */
function materializeFixed(fixed, hoy, existingIds = new Set()) {
  const h = iso(hoy), out = [];
  fixed.forEach(f => {
    let k = f.gen, guard = 0;
    while ((!f.total || k < f.total) && fxDate(f, k) <= h && guard++ < 520) {
      const id = `fx-${f.id}-${k}`;
      if (!existingIds.has(id)) out.push({ id, tipo: 'gasto', monto: f.monto, fecha: fxDate(f, k), categoria: f.categoria, descripcion: f.descripcion, metodo: f.metodo, notas: f.notas || '', parentId: f.id, cuota: k + 1, total: f.total || 0, ...(f.sinPres ? { sinPres: true } : {}) });
      k++;
    }
  });
  return out;
}
/* Salud financiera 0-100: ahorro del mes (40) + presupuesto (30) + saldo (15) + ritmo de gasto (15).
   c = calcStats, M = serie mensual [{i, g}…] (el último es el mes actual), budget en centavos. parts = [id, puntos, máximo] */
/* ritmo (opcional) = { proyectado, dia }: el ritmo compara lo que vas a gastar este mes a tu paso actual
   (gasto proyectado: fijos tal cual + variables proyectados) con el gasto del mes pasado, en vez de comparar
   «lo que va del mes» contra un mes completo (eso inflaba la calificación al inicio de cada mes).
   Los primeros 6 días aún no hay ritmo: da un valor medio. Sin «ritmo» se usa el gasto del mes tal cual. */
function health(c, M, budget, ritmo) {
  const cur = M[M.length - 1], prev = M[M.length - 2] || { i: 0, g: 0 }, rate = cur.i > 0 ? (cur.i - cur.g) / cur.i : 0, u = budget > 0 ? (cur.b === undefined ? cur.g : cur.b) / budget : null;   /* b: gasto del mes que cuenta para el presupuesto */
  const f = [
    ['save', Math.round(40 * clamp(rate / 0.2, 0, 1)), 40],
    ['budget', u === null ? 15 : Math.round(u <= 0.8 ? 30 : u <= 1 ? 30 - (u - 0.8) / 0.2 * 15 : clamp(15 - (u - 1) * 75, 0, 15)), 30],
    ['balance', c.bal > 0 ? 15 : 0, 15],
    ['pace', prev.g === 0 || (ritmo && ritmo.dia < 7) ? 8 : Math.round(15 * clamp(1 - ((ritmo ? ritmo.proyectado : cur.g) / prev.g - 1) / 0.5, 0, 1)), 15]
  ];
  const worst = f.reduce((a, x) => (x[2] - x[1] > a[2] - a[1] ? x : a));
  return { score: f.reduce((s, x) => s + x[1], 0), worst: worst[2] - worst[1] > 2 ? worst[0] : null, parts: f };
}
/* Lo que hay que apartar al mes para cumplir las metas con fecha límite (las metas sin fecha no cuentan) */
function metaMensual(goals, hoy) {
  const h = iso(hoy);
  return Math.round(goals.reduce((s, g) => {
    const falta = g.target - saved(g), dias = g.fecha ? Math.round((dateOf(g.fecha) - dateOf(h)) / 864e5) : 0;
    return s + (falta > 0 && dias > 0 ? falta / Math.max(1, dias / 30) : 0);
  }, 0));
}
/* Ingresos fijos por fecha. Un ingreso cae un día al mes (freq 'mensual', f.dia) o en ciertos días de la semana (freq 'semanal', f.dias: 0 = domingo … 6 = sábado).
   ifDates: fechas ISO programadas en un mes 'AAAA-MM' (no antes de f.desde); ifNet: sin las que el usuario descontó (f.omitidos). */
function ifDates(f, mes) {
  const y = +mes.slice(0, 4), m = +mes.slice(5, 7), dim = new Date(y, m, 0).getDate(), out = [];
  if (f.freq === 'semanal') { for (let d = 1; d <= dim; d++) if ((f.dias || []).includes(new Date(y, m - 1, d).getDay())) out.push(`${mes}-${pad(d)}`); }
  else out.push(`${mes}-${pad(Math.min(f.dia || 1, dim))}`);
  return out.filter(d => !f.desde || d >= f.desde);
}
/* todas las fechas programadas de un ingreso fijo, desde f.desde hasta el fin del mes de 'hasta' (ISO), con las descontadas incluidas */
function ifAll(f, hasta) {
  const out = []; let mes = ym(f.desde || hasta);
  for (let i = 0; mes <= ym(hasta) && i < 600; i++, mes = nextYm(mes)) out.push(...ifDates(f, mes));
  return out;
}
const ifNet = (f, mes) => ifDates(f, mes).filter(d => !(f.omitidos || []).includes(d));
/* ¿este movimiento es el de ese ingreso fijo en esa fecha? (en los mensuales basta con que sea del mismo mes, por si se le cambió la fecha) */
const ifIs = (t, f, d) => t.parentId === f.id && ((t.ifFecha || t.fecha) === d || (f.freq !== 'semanal' && ym(t.fecha) === ym(d)));
const ifHas = (tx, f, d) => tx.some(t => ifIs(t, f, d));
const prevYm = m => ym(iso(new Date(+m.slice(0, 4), +m.slice(5, 7) - 2, 1)));
const nextYm = m => ym(iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 1)));
/* próxima fecha (desde hoy, ISO) en que cae el ingreso, este mes o el siguiente; null si no hay */
const ifNext = (f, hoy) => [...ifNet(f, ym(hoy)), ...ifNet(f, nextYm(ym(hoy)))].find(d => d >= hoy) || null;
/* ---------- Movimientos programados: los que tienen fecha después de hoy ----------
   No cuentan en el saldo, los totales, la salud ni las gráficas hasta que llega su día (entonces cuentan solos).
   hoyS = 'AAAA-MM-DD'. */
const hechos = (tx, hoyS) => tx.filter(t => t.fecha <= hoyS);
/* Programados de lo que queda del mes (después de hoy): para el balance estimado y la proyección.
   gastos / ingresos: todo lo que moverá el saldo (incluye aportes y abonos); gastosTx / ingresosTx: solo gastos e ingresos;
   gastosPres: gastos que cuentan para el presupuesto. */
function programadosMes(tx, hoy) {
  const hoyS = iso(hoy), mes = ym(hoyS), lista = tx.filter(t => t.fecha > hoyS && ym(t.fecha) === mes), sumar = l => l.reduce((s, t) => s + t.monto, 0);
  return {
    n: lista.length,
    gastos: lista.reduce((s, t) => s + Math.max(0, -efectoSaldo(t)), 0), ingresos: lista.reduce((s, t) => s + Math.max(0, efectoSaldo(t)), 0),
    gastosTx: sumar(lista.filter(t => t.tipo === 'gasto')), gastosPres: sumar(lista.filter(t => t.tipo === 'gasto' && !t.sinPres)), ingresosTx: sumar(lista.filter(t => t.tipo === 'ingreso'))
  };
}
/* Dinero apartado desde hoy: pagos programados (fecha futura) marcados «Apartar desde hoy».
   No cambia el saldo real; sirve para mostrar el «Disponible» = saldo − apartado. Solo salidas: lo que entra no se aparta. */
function apartadoProgramado(tx, hoyS) {
  return tx.filter(t => t.fecha > hoyS && t.apartar).reduce((s, t) => s + Math.max(0, -efectoSaldo(t)), 0);
}
/* Proyección del mes. El gasto se separa en dos partes:
   - FIJO: los pagos de la sección Fijos (los movimientos con parentId) más los que aún faltan este mes. Cuentan tal cual.
   - VARIABLE: todo lo demás. Solo esto se proyecta: lo gastado ÷ días transcurridos × días del mes.
   Ejemplo: renta de $5,000 el día 1 → el día 2 la proyección sigue siendo $5,000 (no $75,000).
   Ingresos: lo ya registrado más los ingresos fijos activos (los automáticos que ya pasaron ya están registrados).
   fixed (opcional) es la lista de gastos fijos; sin ella no se suman los pagos fijos que faltan. */
function proyeccion(txTodos, ingFijos, budget, hoy, fixed = []) {
  const tx = hechos(txTodos, iso(hoy)), prog = programadosMes(txTodos, hoy);   /* lo que ya pasó, y lo programado para lo que queda del mes (cuenta tal cual, como un fijo) */
  const dia = hoy.getDate(), dim = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate(), m = ym(iso(hoy));
  const reg = tx.filter(t => t.tipo === 'ingreso' && ym(t.fecha) === m).reduce((s, t) => s + t.monto, 0);
  const hoyS = iso(hoy), fijos = ingFijos.filter(f => f.activo), futuros = fijos.reduce((s, f) => s + f.monto * ifNet(f, m).filter(d => d > hoyS).length, 0);
  /* ingresos fijos que aún no están registrados: los automáticos se registran solos en su día; los otros, cuando los confirmas (si ya lo hiciste, ya van en «reg») */
  const todos = fijos.reduce((s, f) => s + f.monto * ifNet(f, m).filter(d => (f.auto ? d > hoyS : !ifHas(tx, f, d))).length, 0);
  const cs = calcStats(tx, m), gastoActual = cs.mG, diasRestantes = dim - dia + 1, ingresoTotal = reg + todos + prog.ingresosTx;

  /* Gastos del mes separados en fijos y variables ("Pres" = solo lo que cuenta para el presupuesto) */
  const sumar = lista => lista.reduce((s, t) => s + t.monto, 0);
  const gastosMes = tx.filter(t => t.tipo === 'gasto' && ym(t.fecha) === m);
  const fijosPagados = gastosMes.filter(t => t.parentId), variables = gastosMes.filter(t => !t.parentId);
  const pendientes = pendientesMes(fixed, [], hoy);   /* pagos fijos que todavía no llegan este mes */
  const gastoFijo = sumar(fijosPagados.filter(t => !t.sinPres)) + pendientes.gastosPres + prog.gastosPres;
  const gastoFijoTotal = sumar(fijosPagados) + pendientes.gastos + prog.gastosTx;
  const gastoVariable = sumar(variables.filter(t => !t.sinPres)), gastoVariableTotal = sumar(variables);
  const proyectar = monto => Math.round(monto / dia * dim);   /* solo para los gastos variables */

  const gastoProyectado = gastoFijo + proyectar(gastoVariable);                       /* lo que contará para el presupuesto al cerrar el mes */
  const gastoProyectadoTotal = gastoFijoTotal + proyectar(gastoVariableTotal);         /* todo el gasto, incluido lo «fuera del presupuesto» */
  const balanceProyectado = ingresoTotal - gastoProyectadoTotal;
  const disponible = budget > 0 ? budget - gastoActual - pendientes.gastosPres - prog.gastosPres : ingresoTotal - cs.mGt - pendientes.gastos - prog.gastosTx;
  return { ingresoEsperado: reg + futuros + prog.ingresosTx, ingresoTotal, gastoActual, gastoTotalActual: cs.mGt, gastoProyectado, gastoProyectadoTotal, balanceProyectado, diasRestantes,
    gastoFijo, gastoVariable, fijosPendientes: pendientes.gastos, programados: prog, porDia: Math.round(disponible / diasRestantes) };
}
/* ¿Los gastos VARIABLES van más rápido que el mes? Compara el % gastado de lo que queda del presupuesto después de los fijos
   con el % del mes que ya pasó. Devuelve los puntos de adelanto (p. ej. 25) o null si no hay aviso.
   Ejemplo: presupuesto $10,000 y renta $5,000 → quedan $5,000 para variables; el día 15 de 30 (50 % del mes)
   con $2,500 de variables (50 %) vas justo a ritmo: no hay aviso. */
function gastoAdelantado(p, budget, hoy) {
  const libre = budget - p.gastoFijo;   /* lo que deja el presupuesto para gastos variables */
  if (!(budget > 0) || libre <= 0 || p.gastoVariable <= 0) return null;   /* sin presupuesto, o los fijos ya se lo comen todo (eso lo avisa la alerta del presupuesto) */
  const dim = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate();
  const adelanto = p.gastoVariable / libre * 100 - hoy.getDate() / dim * 100;
  return adelanto > 15 ? Math.round(adelanto) : null;
}
/* Pagos que aún faltan este mes: gastos fijos por pagar (los que todavía no son movimientos) e ingresos fijos por llegar. hoy es un Date */
function pendientesMes(fixed, ingFijos, hoy) {
  const fin = iso(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)), dia = hoy.getDate();
  let gastos = 0, gastosPres = 0;   /* gastosPres: la parte que cuenta para el presupuesto */
  fixed.forEach(f => { for (let k = f.gen, g = 0; (!f.total || k < f.total) && fxDate(f, k) <= fin && g++ < 520; k++) { gastos += f.monto; if (!f.sinPres) gastosPres += f.monto; } });
  const hoyS = iso(hoy), mes = ym(hoyS), ingresos = ingFijos.filter(f => f.activo).reduce((s, f) => s + f.monto * ifNet(f, mes).filter(d => d > hoyS).length, 0);
  return { gastos, gastosPres, ingresos };
}

/* ---------- Avisos del sistema: qué avisos tocan y cuándo (lógica pura; notify.js y app.js los programan) ---------- */
/* Preferencias de avisos por defecto. Las horas van como 'HH:MM'. */
const AVISOS_DEF = { fijos: true, fijosDias: 2, ingresos: true, metas: true, metasDias: 10, deudas: false, deudasDias: 3, diario: false, diarioHora: '21:00', respaldo: false, hora: '09:00', montos: true };
const DIAS_FIJOS = [0, 1, 2, 3, 5, 7], DIAS_METAS = [3, 7, 10, 14], DIAS_DEUDAS = [0, 1, 3, 7];   /* opciones de anticipación que ofrece la tarjeta */
const horaOk = h => (/^([01]\d|2[0-3]):[0-5]\d$/.test(h || '') ? h : null);
/* Completa y corrige las preferencias guardadas (respaldos viejos, valores fuera de las opciones) */
function avisosPref(p) {
  const a = Object.assign({}, AVISOS_DEF, p || {});
  if (!DIAS_FIJOS.includes(a.fijosDias)) a.fijosDias = AVISOS_DEF.fijosDias;
  if (!DIAS_METAS.includes(a.metasDias)) a.metasDias = AVISOS_DEF.metasDias;
  if (!DIAS_DEUDAS.includes(a.deudasDias)) a.deudasDias = AVISOS_DEF.deudasDias;
  a.hora = horaOk(a.hora) || AVISOS_DEF.hora; a.diarioHora = horaOk(a.diarioHora) || AVISOS_DEF.diarioHora;
  return a;
}
/* Lista de avisos de los próximos "dias" días, ordenada por hora y sin los que ya pasaron (máximo "maximo").
   datos = { tx, fixed, ingFijos, goals, deudas }; av = preferencias (avisosPref); ahora = Date;
   ultimoRespaldo = fecha ISO del último respaldo copiado, o null.
   Cada aviso: { key, at: 'AAAA-MM-DDTHH:MM', tipo, ...datos para armar el texto }. Los tipos:
   - 'fijos':   pagos fijos, gastos programados, abonos que pagas y aportes que vienen (varios el mismo día van juntos): { fecha, faltan, items: [{ descripcion, monto }], total }
   - 'ingreso': ingreso fijo NO automático por confirmar, el día que llega y otra vez al día siguiente: { nombre, monto, fecha, tarde }
   - 'meta':    meta con fecha límite sin completar, "metasDias" antes y el mismo día: { nombre, faltan, falta }
   - 'deuda':   deuda con fecha para pagar y saldo pendiente, "deudasDias" antes y el mismo día: { persona, concepto, sentido, faltan, falta }
   - 'diario':  recordatorio para registrar gastos (14 días; el de hoy no, si hoy ya registraste algo)
   - 'respaldo': 14 días sin copiar respaldo y luego cada 7: { dias } */
function avisosProximos(datos, av, ahora, ultimoRespaldo, dias = 30, maximo = 60) {
  const hoy = iso(ahora), ultimo = addDays(hoy, dias - 1), out = [];
  const ahoraTxt = hoy + 'T' + pad(ahora.getHours()) + ':' + pad(ahora.getMinutes());
  const dentro = dia => dia >= hoy && dia <= ultimo;
  const entreDias = (a, b) => Math.round((dateOf(b) - dateOf(a)) / 864e5);
  const tx = datos.tx || [];

  if (av.fijos) {   /* pagos fijos pendientes (los ya registrados avanzaron f.gen), agrupados por día de aviso */
    const porDia = {};
    (datos.fixed || []).forEach(f => {
      for (let k = f.gen, vueltas = 0; (!f.total || k < f.total) && vueltas++ < 520; k++) {
        const pago = fxDate(f, k), dia = addDays(pago, -av.fijosDias);
        if (dia > ultimo) break;
        if (!dentro(dia)) continue;
        const g = porDia[dia] || (porDia[dia] = {});
        (g[pago] = g[pago] || []).push({ descripcion: f.descripcion, monto: f.monto });
      }
    });
    /* Otros pagos con fecha futura avisan igual que un pago fijo: gastos programados, abonos que tú pagas
       y aportes a metas (puestos a mano o de un plan de abonos/aportes constantes). item.tipo: '' | 'abono' | 'aporte' */
    const agregar = (pago, item) => {
      const dia = addDays(pago, -av.fijosDias);
      if (pago <= hoy || !dentro(dia)) return;
      const g = porDia[dia] || (porDia[dia] = {});
      (g[pago] = g[pago] || []).push(item);
    };
    const hastaPago = addDays(ultimo, av.fijosDias);   /* el último pago cuyo aviso cae dentro de la ventana */
    tx.filter(t => t.tipo === 'gasto' && !t.parentId).forEach(t => agregar(t.fecha, { descripcion: t.descripcion, monto: t.monto, tipo: '' }));
    (datos.deudas || []).filter(d => d.sentido === 'debo').forEach(d => {
      (d.abonos || []).forEach(a => agregar(a.fecha, { descripcion: d.persona, monto: a.monto, tipo: 'abono' }));
      if (d.plan) pagosPlan(d.plan, hastaPago, deudaPorProgramar(d)).filter(p => p.monto > 0).forEach(p => agregar(p.fecha, { descripcion: d.persona, monto: p.monto, tipo: 'abono' }));
    });
    (datos.goals || []).forEach(g => {
      (g.contribuciones || []).forEach(a => agregar(a.fecha, { descripcion: g.nombre, monto: a.monto, tipo: 'aporte' }));
      if (g.plan) pagosPlan(g.plan, hastaPago, faltaMeta(g)).filter(p => p.monto > 0).forEach(p => agregar(p.fecha, { descripcion: g.nombre, monto: p.monto, tipo: 'aporte' }));
    });
    Object.keys(porDia).forEach(dia => Object.keys(porDia[dia]).forEach(pago => {
      const items = porDia[dia][pago];
      out.push({ key: 'fx:' + pago, at: dia + 'T' + av.hora, tipo: 'fijos', fecha: pago, faltan: entreDias(dia, pago), items, total: items.reduce((s, i) => s + i.monto, 0) });
    }));
  }

  if (av.ingresos) {   /* ingresos que el usuario cuenta a mano: el día que llegan y el siguiente, si siguen sin confirmar */
    (datos.ingFijos || []).filter(f => f.activo && !f.auto).forEach(f => {
      for (let mes = ym(addDays(hoy, -1)), i = 0; mes <= ym(ultimo) && i < 24; mes = nextYm(mes), i++) {
        ifNet(f, mes).forEach(fecha => {
          if (ifHas(tx, f, fecha)) return;   /* ya registrado */
          [[fecha, false], [addDays(fecha, 1), true]].forEach(([dia, tarde]) => {
            if (dentro(dia)) out.push({ key: 'if:' + f.id + ':' + fecha + (tarde ? ':2' : ''), at: dia + 'T' + av.hora, tipo: 'ingreso', nombre: f.nombre, monto: f.monto, fecha, tarde });
          });
        });
      }
    });
  }

  if (av.metas) {   /* metas con fecha límite que aún no se cumplen */
    (datos.goals || []).filter(g => g.fecha && saved(g) < g.target).forEach(g => {
      [av.metasDias, 0].forEach(antes => {
        const dia = addDays(g.fecha, -antes);
        if (dentro(dia)) out.push({ key: 'meta:' + g.id + ':' + antes, at: dia + 'T' + av.hora, tipo: 'meta', nombre: g.nombre, faltan: antes, falta: g.target - saved(g) });
      });
    });
  }

  if (av.deudas) {   /* solo deudas con fecha para pagar que aún no se saldan (desactivado por defecto: entre amigos no siempre se cobra a fecha) */
    (datos.deudas || []).filter(d => d.limite && !deudaSaldada(d)).forEach(d => {
      [...new Set([av.deudasDias, 0])].forEach(antes => {
        const dia = addDays(d.limite, -antes);
        if (dentro(dia)) out.push({ key: 'deuda:' + d.id + ':' + antes, at: dia + 'T' + av.hora, tipo: 'deuda', persona: d.persona, concepto: d.concepto, sentido: d.sentido, faltan: antes, falta: deudaRestante(d) });
      });
    });
  }

  if (av.diario) {   /* recordatorio diario; hoy no, si ya registraste a mano algún gasto o ingreso */
    const yaHoy = tx.some(t => t.fecha === hoy && (t.tipo === 'gasto' || t.tipo === 'ingreso') && !t.parentId);
    for (let i = yaHoy ? 1 : 0; i < Math.min(14, dias); i++) {
      const dia = addDays(hoy, i);
      out.push({ key: 'dia:' + dia, at: dia + 'T' + av.diarioHora, tipo: 'diario' });
    }
  }

  if (av.respaldo) {   /* fechas fijas desde el último respaldo (o el primer movimiento): así reabrir la app no adelanta el aviso */
    const manuales = tx.filter(t => !DERIVADOS.includes(t.tipo));
    const base = ultimoRespaldo ? iso(new Date(ultimoRespaldo)) : manuales.reduce((m, t) => (!m || t.fecha < m ? t.fecha : m), null);
    if (base && manuales.length) {
      for (let d = 14; d < 14 + 7 * 60; d += 7) {
        const dia = addDays(base, d);
        if (dia > ultimo) break;
        if (dentro(dia)) out.push({ key: 'bk:' + dia, at: dia + 'T' + av.hora, tipo: 'respaldo', dias: d });
      }
    }
  }

  return out.filter(a => a.at > ahoraTxt).sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).slice(0, maximo);
}

/* ---------- Deudas entre amigos (sin intereses) ----------
   Por defecto una deuda NO cambia el saldo ni nada del resumen. Lo mueven solo el préstamo si la deuda tiene «cuenta»
   y los abonos marcados «cuenta» (ver syncAportes). Nunca son gasto ni ingreso.
   { id, sentido: 'debo' | 'meDeben', persona, concepto, monto (lo prestado al inicio, en centavos), fecha,
     cuenta (true = el préstamo movió tu saldo: resta si prestaste, suma si te prestaron; por defecto false),
     limite (fecha para pagar, opcional: ''), notas, aumentos: [{ id, monto, fecha, nota }],
     abonos: [{ id, monto, fecha, nota, cuenta }] } */
const sumaMontos = l => (l || []).reduce((s, x) => s + x.monto, 0);
const deudaTotal = d => d.monto + sumaMontos(d.aumentos);            /* lo prestado más lo que se fue sumando */
/* Con hoyS ('AAAA-MM-DD') solo cuentan los abonos que ya pasaron: uno programado no paga la deuda antes de su día.
   Sin hoyS cuentan todos (lo pagado más lo programado). */
const deudaPagado = (d, hoyS) => sumaMontos((d.abonos || []).filter(a => !hoyS || a.fecha <= hoyS));
const deudaProgramado = (d, hoyS) => deudaPagado(d) - deudaPagado(d, hoyS);
const deudaRestante = (d, hoyS) => Math.max(0, deudaTotal(d) - deudaPagado(d, hoyS));
const deudaSaldada = (d, hoyS) => deudaPagado(d, hoyS) >= deudaTotal(d);
const deudaPorProgramar = d => deudaRestante(d);   /* lo que aún no está pagado ni programado: el máximo de un abono nuevo */
const fechaOk = f => /^\d{4}-\d{2}-\d{2}$/.test(f || '') && !isNaN(dateOf(f));
/* Valida los datos de una deuda. Devuelve { campo: 'clave.de.mensaje' } (vacío si está bien) */
function validarDeuda(d) {
  const e = {};
  if (!d.persona) e.persona = 'err.name';
  if (!d.concepto) e.concepto = 'err.desc'; else if (d.concepto.length < 3) e.concepto = 'err.desc_short';
  if (!Number.isFinite(d.monto) || d.monto <= 0) e.monto = 'err.amount'; else if (d.monto > 1e9) e.monto = 'err.amount_big';
  if (!fechaOk(d.fecha)) e.fecha = 'err.date';
  if (d.limite && !fechaOk(d.limite)) e.limite = 'err.date';
  else if (d.limite && fechaOk(d.fecha) && d.limite < d.fecha) e.limite = 'err.limit_before';
  return e;
}
/* Valida un abono o un aumento. maximo = lo que aún se debe (solo para abonos; un abono no puede pasarse) */
function validarMovDeuda(m, maximo) {
  const e = {};
  if (!Number.isFinite(m.monto) || m.monto <= 0) e.monto = 'err.amount';
  else if (m.monto > 1e9) e.monto = 'err.amount_big';
  else if (maximo !== undefined && m.monto > maximo) e.monto = 'err.abono_max';
  if (!fechaOk(m.fecha)) e.fecha = 'err.date';
  return e;
}
/* Totales para la tarjeta de Extras: cuánto debes, cuánto te deben y a cuántas personas (solo deudas abiertas; con hoyS, lo programado aún no paga) */
function resumenDeudas(deudas, hoyS) {
  const abiertas = (deudas || []).filter(d => !deudaSaldada(d, hoyS)), lado = s => abiertas.filter(d => d.sentido === s);
  const personas = l => new Set(l.map(d => d.persona.trim().toLowerCase())).size;
  return { debo: sumaMontos(lado('debo').map(d => ({ monto: deudaRestante(d, hoyS) }))), meDeben: sumaMontos(lado('meDeben').map(d => ({ monto: deudaRestante(d, hoyS) }))),
    nDebo: personas(lado('debo')), nMeDeben: personas(lado('meDeben')) };
}

/* ---------- Espacio usado en el almacenamiento del celular ----------
   localStorage tiene un límite de unos 5 millones de caracteres (varía según el teléfono).
   Cuenta los caracteres de todas las claves de la app (las que empiezan con «prefijo»): datos, copia previa, etc.
   almacen = localStorage (o un objeto con length, key() y getItem() en las pruebas). */
const LIMITE_KB = 5000;
function espacioUsado(almacen, prefijo) {
  let total = 0;
  try {
    for (let i = 0; i < almacen.length; i++) {
      const clave = almacen.key(i);
      if (clave && clave.startsWith(prefijo)) total += clave.length + (almacen.getItem(clave) || '').length;
    }
  } catch (e) {}
  return total;
}
const kbUsados = caracteres => Math.round(caracteres / 1024);

/* ---------- Abonos y aportes constantes (planes) ----------
   Una deuda o una meta puede tener plan = { monto, freq, inicio: 'AAAA-MM-DD', gen, cuenta }:
   gen = cuántos pagos del calendario ya pasaron; cuenta = el abono cuenta en el resumen (solo deudas).
   Igual que los gastos fijos, cada pago se registra solo el día que toca (materializarPlanes) y no se registra
   nada que ya no haga falta: el último pago se recorta y, con la deuda cubierta o la meta cumplida, ya no hay más. */
const FRECUENCIAS = ['semanal', 'quincenal', 'mensual'];
/* Quincenal = 2 al mes, como una quincena: el día de inicio y 15 días después (o antes), dentro del mismo mes */
function fechaQuincena(inicio, k) {
  const [y, m, d] = inicio.split('-').map(Number), primero = d <= 15 ? d : d - 15, salto = d <= 15 ? 0 : 1;
  const n = k + salto, mes = new Date(y, m - 1 + Math.floor(n / 2), 1), diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  return iso(new Date(mes.getFullYear(), mes.getMonth(), Math.min(n % 2 ? primero + 15 : primero, diasMes)));
}
/* Fecha del pago número k (0 = el primero) */
function fechaPlan(plan, k) {
  if (plan.freq === 'semanal') return addDays(plan.inicio, 7 * k);
  if (plan.freq === 'quincenal') return fechaQuincena(plan.inicio, k);
  return fxDate({ freq: 'mensual', inicio: plan.inicio }, k);   /* mismo día de cada mes, ajustado a meses cortos */
}
/* Pagos del plan desde el número plan.gen hasta «hasta» (incluida). maximo = lo que falta: el último se recorta
   y los siguientes quedan en 0 (ya no hace falta pagar). Devuelve [{ k, fecha, monto }] y no muta nada. */
function pagosPlan(plan, hasta, maximo) {
  const out = [];
  let queda = Math.max(0, maximo);
  for (let k = plan.gen || 0, vueltas = 0; vueltas++ < 520; k++) {
    const fecha = fechaPlan(plan, k);
    if (fecha > hasta) break;
    const monto = Math.min(plan.monto, queda);
    queda -= monto;
    out.push({ k, fecha, monto });
  }
  return out;
}
const proximoPago = (plan, hoyS, maximo) => pagosPlan(plan, addDays(hoyS, 70), maximo).find(p => p.fecha >= hoyS && p.monto > 0) || null;
/* Valida un plan. inicioLibre = true si se conserva el calendario anterior (entonces puede empezar antes de hoy) */
function validarPlan(p, hoyS, inicioLibre) {
  const e = {};
  if (!Number.isFinite(p.monto) || p.monto <= 0) e.monto = 'err.amount'; else if (p.monto > 1e9) e.monto = 'err.amount_big';
  if (!FRECUENCIAS.includes(p.freq)) e.freq = 'err.freq';
  if (!fechaOk(p.inicio)) e.inicio = 'err.date'; else if (!inicioLibre && p.inicio < hoyS) e.inicio = 'err.plan_past';
  return e;
}
/* Registra los pagos de los planes que ya tocaban (hasta hoy). Muta el estado y devuelve cuántos registró.
   Los abonos toman «cuenta» del plan; app.js llama después a syncAportes (commit) para los movimientos. */
function materializarPlanes(s, hoyS) {
  let n = 0;
  const aplicar = (plan, maximo, agregar) => pagosPlan(plan, hoyS, maximo).forEach(p => {
    if (p.monto > 0) { agregar(p); n++; }
    plan.gen = p.k + 1;   /* un pago que ya no hacía falta también se da por pasado: no se registra después */
  });
  (s.deudas || []).filter(d => d.plan).forEach(d => aplicar(d.plan, deudaPorProgramar(d),
    p => d.abonos.push({ id: uid(), monto: p.monto, fecha: p.fecha, nota: '', cuenta: !!d.plan.cuenta, plan: true })));
  (s.goals || []).filter(g => g.plan).forEach(g => aplicar(g.plan, faltaMeta(g),
    p => g.contribuciones.push({ id: uid(), monto: p.monto, fecha: p.fecha, plan: true })));
  return n;
}
/* Pagos de los planes que faltan en lo que queda del mes, para el balance estimado: lo que saldrá y entrará del saldo.
   Solo cuentan los abonos de planes con «cuenta»; los aportes siempre salen del saldo. */
function planesMes(deudas, goals, hoy) {
  const hoyS = iso(hoy), fin = iso(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0)), r = { salen: 0, entran: 0 };
  const futuros = (plan, maximo) => pagosPlan(plan, fin, maximo).filter(p => p.fecha > hoyS);
  (deudas || []).filter(d => d.plan && d.plan.cuenta).forEach(d => futuros(d.plan, deudaPorProgramar(d)).forEach(p => { r[d.sentido === 'debo' ? 'salen' : 'entran'] += p.monto; }));
  (goals || []).filter(g => g.plan).forEach(g => futuros(g.plan, faltaMeta(g)).forEach(p => { r.salen += p.monto; }));
  return r;
}

/* ---------- Recordatorio de respaldo (tarjeta en el Resumen) ----------
   Fechas en milisegundos (0 = nunca). Se muestra si hay datos y:
   - nunca has respaldado: desde el día siguiente a tu primer uso;
   - ya respaldaste: pasaron 7 días o más desde el último y hubo cambios después.
   «Más tarde» lo calla 3 días. */
function tocaRecordarRespaldo({ ahora, ultimoRespaldo, ultimoCambio, primerUso, masTarde, hayDatos }) {
  const DIA = 864e5;
  if (!hayDatos || ahora - (masTarde || 0) < 3 * DIA) return false;
  if (ultimoRespaldo) return ultimoCambio > ultimoRespaldo && ahora - ultimoRespaldo >= 7 * DIA;
  return !!primerUso && ahora - primerUso >= DIA;
}
/* Nombre del archivo de respaldo: findtrack_respaldo_AAAA-MM-DD.json */
const nombreRespaldo = ahora => `findtrack_respaldo_${iso(ahora)}.json`;

/* Descripciones ya usadas de un tipo (gasto o ingreso), la más reciente primero y sin repetir
   (sin distinguir mayúsculas). Cada una lleva la categoría de su último uso para que el formulario
   pueda ponerla sola al elegir la descripción. */
function sugerenciasDesc(tx, tipo, limite = 60) {
  const vistas = new Set(), lista = [];
  const recientes = tx.filter(t => t.tipo === tipo && t.descripcion).reverse()   /* a igual fecha, el último añadido gana */
    .sort((a, b) => (a.fecha < b.fecha) - (a.fecha > b.fecha));
  for (const t of recientes) {
    const texto = String(t.descripcion).trim(), clave = texto.toLowerCase();
    if (!clave || vistas.has(clave)) continue;
    vistas.add(clave);
    lista.push({ desc: texto, cat: t.categoria });
    if (lista.length >= limite) break;
  }
  return lista;
}
/* Categoría que corresponde a un texto escrito, si coincide exacto con una sugerencia; si no, '' */
function categoriaDeDesc(sugerencias, texto) {
  const clave = String(texto || '').trim().toLowerCase();
  const hallada = clave && sugerencias.find(s => s.desc.toLowerCase() === clave);
  return hallada ? hallada.cat : '';
}

/* ---------- Copias automáticas (las guarda copias.js en IndexedDB) ---------- */
const MAX_COPIAS = 3;
/* ¿Toca guardar una copia automática al abrir la app? Una al día como máximo y solo si hubo cambios
   después de la última. Sin copias todavía, basta con que haya datos. Fechas en milisegundos. */
function tocaCopiaAuto({ ahora, ultimaCopia, ultimoCambio, hayDatos }) {
  if (!hayDatos) return false;
  if (!ultimaCopia) return true;
  return iso(new Date(ultimaCopia)) < iso(new Date(ahora)) && ultimoCambio > ultimaCopia;
}
/* Ids de las copias que sobran: se conservan las max más recientes. copias: [{ id, fecha }] (fecha ISO) */
function copiasSobrantes(copias, max = MAX_COPIAS) {
  return copias.slice().sort((a, b) => (a.fecha < b.fecha) - (a.fecha > b.fecha)).slice(max).map(c => c.id);
}

/* ---------- Presupuesto por categoría ---------- */
/* Cómo va cada límite en el mes: [{ cat, limite, gastado, pct, nivel }], el más apretado primero.
   tx: solo lo ya hecho (sin programados). Como el presupuesto general, no cuenta los gastos marcados
   «no cuenta para el presupuesto» (sinPres). cats: categorías de gasto que existen (las demás se ignoran).
   nivel: 'pos' (bien), 'warn' (80 % o más) o 'neg' (100 % o más). */
function presupuestosCat(tx, limites, mes, cats) {
  return Object.entries(limites || {})
    .filter(([cat, limite]) => limite > 0 && (!cats || cats.includes(cat)))
    .map(([cat, limite]) => {
      const gastado = tx.filter(t => t.tipo === 'gasto' && !t.sinPres && t.categoria === cat && ym(t.fecha) === mes)
        .reduce((suma, t) => suma + t.monto, 0);
      const pct = gastado / limite * 100;
      return { cat, limite, gastado, pct, nivel: pct >= 100 ? 'neg' : pct >= 80 ? 'warn' : 'pos' };
    })
    .sort((a, b) => b.pct - a.pct);
}
/* Deja solo límites válidos (montos enteros > 0) de categorías de gasto que existen */
function limpiarLimites(limites, cats) {
  const limpio = {};
  if (limites && typeof limites === 'object' && !Array.isArray(limites)) {
    Object.entries(limites).forEach(([cat, limite]) => {
      if (cats.includes(cat) && Number.isInteger(limite) && limite > 0) limpio[cat] = limite;
    });
  }
  return limpio;
}

/* ---------- Cierre de mes ---------- */
/* Mes que toca cerrar ('AAAA-MM'): el anterior, solo del día 1 al 7; si no, null */
function mesCierre(hoy) {
  if (hoy.getDate() > 7) return null;
  return iso(new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1)).slice(0, 7);
}
/* Resumen de un mes ya terminado. tx: solo lo ya hecho. limites/cats: los límites por categoría de hoy.
   Devuelve null si ese mes no tiene ingresos ni gastos. */
function cierreMes(tx, mes, limites, cats) {
  const delMes = m => tx.filter(t => ym(t.fecha) === m);
  const suma = (lista, tipo) => lista.filter(t => t.tipo === tipo).reduce((total, t) => total + t.monto, 0);
  const movs = delMes(mes), ingresos = suma(movs, 'ingreso'), gastos = suma(movs, 'gasto');
  if (!ingresos && !gastos) return null;
  const [anio, num] = mes.split('-').map(Number);
  const mesAnterior = iso(new Date(anio, num - 2, 1)).slice(0, 7), gastosAntes = suma(delMes(mesAnterior), 'gasto');
  const porCat = {};
  movs.filter(t => t.tipo === 'gasto').forEach(t => { porCat[t.categoria] = (porCat[t.categoria] || 0) + t.monto; });
  const top = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0];
  const lims = presupuestosCat(tx, limites, mes, cats);
  return {
    mes, mesAnterior, ingresos, gastos, ahorro: ingresos - gastos,
    pctAhorro: ingresos ? (ingresos - gastos) / ingresos * 100 : null,
    cambioGasto: gastosAntes ? (gastos - gastosAntes) / gastosAntes * 100 : null,   /* % contra el mes anterior; null sin datos */
    top: top ? { cat: top[0], monto: top[1], pct: top[1] / gastos * 100 } : null,
    limites: lims.length ? { cumplidos: lims.filter(x => x.pct < 100).length, total: lims.length } : null
  };
}

/* ---------- Captura en lenguaje natural (diciembre 2026) ----------
   «ayer gasté 2000 en el súper» → tipo, fecha, método de pago y uno o varios artículos con monto y categoría.
   Es un intérprete de reglas (sin IA ni internet): entiende frases comunes y, cuando duda, lo marca para que la persona lo revise.
   Es lógica pura (no toca la pantalla ni los datos), por eso se puede probar sola. */
const sinTildes = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const CAP_UNI = { uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
const CAP_DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
const CAP_CEN = { cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400, quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800, novecientos: 900, novecientas: 900 };
const CAP_ART = ['un', 'una', 'uno'];   /* «una coca» es artículo, no el número 1: solo cuenta como número dentro de «treinta y uno», «ciento una»… */
/* Número escrito con palabras que empieza en p[i]: { v, j } (j = índice siguiente) o null */
function capNumeroEn(p, i) {
  const grupo = i0 => {   /* de 1 a 999 */
    let v = 0, j = i0, hay = false;
    if (CAP_CEN[p[j]]) { v += CAP_CEN[p[j]]; j++; hay = true; }
    const w = p[j];
    if (CAP_DEC[w]) {
      v += CAP_DEC[w]; j++;
      if (p[j] === 'y' && CAP_UNI[p[j + 1]] && CAP_UNI[p[j + 1]] < 10) { v += CAP_UNI[p[j + 1]]; j += 2; }
    } else if (CAP_UNI[w] && (hay || !CAP_ART.includes(w))) { v += CAP_UNI[w]; j++; }
    return j > i0 ? { v, j } : null;
  };
  const g1 = grupo(i);
  if (g1 && p[g1.j] === 'mil') { const g2 = grupo(g1.j + 1); return { v: g1.v * 1000 + (g2 ? g2.v : 0), j: g2 ? g2.j : g1.j + 1 }; }
  if (p[i] === 'mil') { const g2 = grupo(i + 1); return { v: 1000 + (g2 ? g2.v : 0), j: g2 ? g2.j : i + 1 }; }
  return g1;
}
/* Unifica cómo se escriben los números: «dos mil quinientos», «2 mil», «1,500», «45,50», «$19» → dígitos con punto decimal */
function capNumeros(n) {
  n = n.replace(/\$\s*/g, '')
    .replace(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g, m => m.replace(/,/g, ''))
    .replace(/\b\d{1,3}(?:\.\d{3})+\b(?!,\d)/g, m => m.replace(/\./g, ''))
    .replace(/\b(\d+),(\d{1,2})\b/g, '$1.$2')
    .replace(/\b(\d+(?:\.\d+)?)\s*(?:mil|k)\b/g, (_, x) => String(Math.round(parseFloat(x) * 1000)));
  const p = n.split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < p.length;) { const r = capNumeroEn(p, i); if (r) { out.push(String(r.v)); i = r.j; } else out.push(p[i++]); }
  return out.join(' ');
}
const CAP_MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const CAP_DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
/* Busca una fecha en la frase («ayer», «el lunes», «hace 3 días», «el 5 de diciembre»…); devuelve { fecha | null, resto } */
function capFecha(n, hoy) {
  const h = dateOf(hoy), valida = (y, m, d) => { const x = new Date(y, m, d); return x.getFullYear() === y && x.getMonth() === m && x.getDate() === d ? iso(x) : null; };
  const reglas = [
    [/(?:\bel\s+)?(?:\bdia\s+)?\b(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?:\s+(?:de|del)\s+(\d{4}))?/, m => {
      const mes = CAP_MESES.indexOf(m[2]), dia = +m[1];
      let f = valida(m[3] ? +m[3] : h.getFullYear(), mes, dia);
      if (f && !m[3] && f > hoy) f = valida(h.getFullYear() - 1, mes, dia);   /* sin año y todavía no llega: fue el año pasado */
      return f; }],
    [/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/, m => valida(m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : h.getFullYear(), +m[2] - 1, +m[1])],
    [/\bhace\s+(\d+)\s+(dias?|semanas?)\b/, m => addDays(hoy, -(+m[1]) * (m[2].startsWith('semana') ? 7 : 1))],
    [/\bhace\s+una\s+semana\b/, () => addDays(hoy, -7)],
    [/(?:\b(?:el|este|ese)\s+)?\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)(\s+pasado)?\b/, m => {
      let d = (h.getDay() - CAP_DIAS.indexOf(m[1]) + 7) % 7; if (d === 0 && m[2]) d = 7; return addDays(hoy, -d); }],
    [/\b(?:antes\s+de\s+ayer|anteayer|antier)\b/, () => addDays(hoy, -2)],
    [/\b(?:ayer|anoche)\b/, () => addDays(hoy, -1)],
    [/\b(?:hoy|esta\s+(?:manana|tarde|noche|madrugada)|hace\s+un\s+rato)\b/, () => hoy],
    [/(?:\bel\s+)?\bdia\s+(\d{1,2})\b/, m => { let f = valida(h.getFullYear(), h.getMonth(), +m[1]); if (f && f > hoy) f = valida(h.getFullYear(), h.getMonth() - 1, +m[1]); return f; }],
  ];
  for (const [re, fn] of reglas) { const m = n.match(re); if (m) { const f = fn(m); if (f) return { fecha: f, resto: n.replace(re, ' ') }; } }
  return { fecha: null, resto: n };
}
const CAP_METODOS = [
  ['tarjeta', /(?:\b(?:con|en|por|de|usando|pagando\s+con)\s+)?(?:\bmi\s+)?\btarjeta(?:\s+de\s+(?:debito|credito))?\b|\b(?:con|en)\s+(?:mi\s+)?(?:debito|credito)\b/],
  ['efectivo', /(?:\b(?:en|con|de)\s+)?\befectivo\b/],
  ['transferencia', /(?:\b(?:por|con|en|via|de)\s+)?(?:\buna\s+)?\b(?:transferencia|spei)\b/],
];
const CAP_VERBOS_INGRESO = /\b(?:me\s+pagaron|me\s+depositaron|me\s+transfirieron|me\s+llegaron|me\s+llego|me\s+dieron|me\s+cayeron|me\s+cayo|me\s+regalaron|me\s+mandaron|me\s+abonaron|me\s+paga|me\s+pago|recibi|recibimos|cobre|gane|ganamos|vendi|vendimos|ingrese|ingreso)\b/;
const CAP_VERBOS_GASTO = /\b(?:se\s+me\s+fue(?:ron)?|(?:me\s+)?(?:compre|compramos|gaste|gastamos|pague|pagamos|consumi|inverti|comi|comimos|tome|tomamos|bebi|desayune|almorce|cene|pedi|pedimos))\b/g;   /* comer y beber también son gasto */
/* Palabras que sugieren la categoría (se buscan en la descripción); la categoría solo se usa si la persona la tiene */
const CAP_CLAVES = {
  gasto: {
    'Alimentación': 'adobada adobadas pastor suadero bistec chorizo barbacoa carnitas asada asadas taco tacos taquito taquitos quesadilla quesadillas gordita gorditas sope sopes tamal tamales tostada tostadas flautas enchilada enchiladas chilaquiles pozole birria hotdog hotdogs papas nachos dona donas pastel pasteles licuado malteada jarritos boing comida comidas comer torta tortas pizza pizzas hamburguesa hamburguesas refresco refrescos coca cola pepsi sprite agua jugo cafe cafecito desayuno almuerzo cena cenas restaurante antojitos elote elotes esquites pan helado helados dulce dulces botana botanas snack sushi pollo carne verdura verduras fruta frutas despensa mandado super supermercado mercado tienda galletas leche huevo tortillas oxxo walmart soriana chedraui',
    'Transporte': 'uber didi taxi camion autobus metro metrobus gasolina pasaje pasajes estacionamiento casetas caseta moto bici',
    'Entretenimiento': 'cine pelicula peliculas netflix spotify disney hbo youtube videojuego videojuegos juego juegos steam boliche fiesta antro bar cerveza cervezas chelas concierto concierto entradas entrada teatro salida salidas parque karaoke',
    'Salud': 'farmacia medicina medicinas medicamento pastillas doctor doctora consulta dentista hospital analisis lentes vitaminas',
    'Educación': 'libro libros curso cursos copias fotocopias colegiatura escuela universidad papeleria utiles cuaderno cuadernos examen clase clases',
    'Vivienda': 'renta alquiler luz internet predial hogar muebles gas recibo',
  },
  ingreso: {
    'Salario': 'sueldo salario nomina quincena chamba',
    'Freelance': 'freelance proyecto cliente logo diseno pagina web sitio app',
    'Otros ingresos': 'beca regalo venta vendi reembolso',
  },
};
const capNombreCat = (cats, nombre) => cats.find(c => sinTildes(c).toLowerCase() === sinTildes(nombre).toLowerCase()) || null;
/* Categoría de un artículo: 1) lo que la persona ya usó con esa descripción, 2) si nombra una de sus categorías, 3) palabras clave, 4) «Otros» (y se marca como dudosa) */
function capCategoria(desc, tipo, cats, aprendidas) {
  const lista = cats[tipo] || [], d = sinTildes(desc).toLowerCase(), palabras = d.split(/[^a-z0-9ñ]+/).filter(Boolean);
  const ya = (aprendidas && aprendidas[tipo]) || [];
  let hit = ya.find(x => sinTildes(x.desc).toLowerCase() === d) || ya.find(x => palabras.some(w => w.length >= 4 && sinTildes(x.desc).toLowerCase().split(/[^a-z0-9ñ]+/).includes(w)));
  if (hit && lista.includes(hit.cat)) return { cat: hit.cat, segura: true };
  const propia = lista.find(c => palabras.includes(sinTildes(c).toLowerCase()));
  if (propia) return { cat: propia, segura: true };
  for (const [nombre, claves] of Object.entries(CAP_CLAVES[tipo] || {})) {
    const lista2 = claves.split(' ');
    if (palabras.some(w => lista2.includes(w) || lista2.includes(w.replace(/s$/, '')) || lista2.includes(w.replace(/es$/, '')))) {   /* también el plural: «cafés» → «cafe» */ const c = capNombreCat(lista, nombre); if (c) return { cat: c, segura: true }; }
  }
  return { cat: capNombreCat(lista, tipo === 'ingreso' ? 'Otros ingresos' : 'Otros') || lista[0] || '', segura: false };
}
/* Un trozo de la frase (un artículo) → { desc, monto en pesos } o null */
function capSegmento(seg) {
  let m;
  if ((m = seg.match(/^(\d{1,3})\s+(.+?)\s+(de\s+a|a|x|por|de)\s+(\d+(?:\.\d+)?)(?:\s*(?:pesos|mxn|varos|baros))?(?:\s+(cada\s+\w+|c\/u|la\s+pieza))?\s*$/))) {
    const q = +m[1], precio = parseFloat(m[4]), porUnidad = /^(?:de\s+a|a|x)$/.test(m[3]) || !!m[5];
    return { desc: `${q} ${m[2].replace(/^de\s+/, '')}`, monto: porUnidad ? q * precio : precio };
  }
  if ((m = seg.match(/^(\d+(?:\.\d+)?)\s*(?:pesos|mxn|varos|baros)?\s*(?:(?:en|de|para|por|a)\s+)?(.*)$/))) return { desc: m[2], monto: parseFloat(m[1]) };
  if ((m = seg.match(/^(.+?)\s+(?:que\s+)?(?:me\s+)?(?:costo|costaron|cuesta|cuestan|cobraron|salio|salieron|valio|fue(?:ron)?(?:\s+de)?|total|por|a|de|en)\s+(\d+(?:\.\d+)?)(?:\s*(?:pesos|mxn|varos|baros))?\s*$/))) return { desc: m[1], monto: parseFloat(m[2]) };
  if ((m = seg.match(/^(.+?)\s+(\d+(?:\.\d+)?)(?:\s*(?:pesos|mxn|varos|baros))?\s*$/))) return { desc: m[1], monto: parseFloat(m[2]) };
  return null;
}
function capLimpiar(desc, acentos) {
  let d = desc.replace(/\b(?:pesos|mxn|varos|baros)\b/g, ' ').replace(/\b(?:cada\s+\w+|c\/u)\b/g, ' ').replace(/\s+/g, ' ').trim();
  for (let k = 0; k < 4; k++) d = d.replace(/^(?:el|la|los|las|un|una|unos|unas|mi|mis|su|de|del|en|para|por|que|me|se|lo|al|a)\s+/, '');
  d = d.replace(/\s+(?:de|en|a|por|que|y)$/, '').trim();
  d = d.split(' ').map(w => acentos[w] || w).join(' ');
  if (d.length < 3) return '';
  return d.charAt(0).toUpperCase() + d.slice(1);
}
/* texto → { ok, tipo, fecha, metodo, items:[{ desc, monto (centavos), cat, segura }], total } o { ok:false, motivo } */
function parseCaptura(texto, { hoy, cats, aprendidas } = {}) {
  const original = String(texto || '').normalize('NFC').toLowerCase().trim();
  if (!original) return { ok: false, motivo: 'vacio' };
  const acentos = { super: 'súper', cafe: 'café', camion: 'camión', te: 'té' };   /* para devolver las tildes a las palabras de la descripción («super» → «súper») */
  original.split(/[^\p{L}\p{N}]+/u).forEach(w => { const k = sinTildes(w); if (w && (!acentos[k] || w !== k)) acentos[k] = w; });
  let n = capNumeros(sinTildes(original).replace(/[¿?¡!"“”]/g, ' ').replace(/(?<!\d)\.|\.(?!\d)/g, ' '))   /* los puntos que cierran frase no son decimales */
    .replace(/\b(\d+(?:\.\d+)?)((?:\s+(?:pesos|mxn|varos|baros))?)\s+y\s+(?:medio|media)\b/g, (_, x, u) => String(+x + 0.5) + u);   /* «28 pesos y medio» → 28.5 pesos */
  const f = capFecha(n, hoy); n = f.resto;
  let metodo = null;
  for (const [nombre, re] of CAP_METODOS) if (!metodo && re.test(n)) { metodo = nombre; n = n.replace(re, ' '); }
  const tipo = CAP_VERBOS_INGRESO.test(n) ? 'ingreso' : 'gasto';
  n = n.replace(CAP_VERBOS_INGRESO, ' ').replace(CAP_VERBOS_GASTO, ' ').replace(/\s+/g, ' ').trim();
  const items = []; let pend = [];
  for (const seg of n.split(/\s*(?:,|;|\by\b|\bmas\b|\bademas\b|\btambien\b)\s*/).map(s => s.replace(/^(?:(?:este|esta|ese|esa|pues|oye|bueno)\s+)+/, '').trim()).filter(Boolean)) {
    const it = capSegmento(seg);
    if (!it || !(it.monto > 0)) { pend.push(seg); continue; }
    const desc = [...pend.map(p => capLimpiar(p, acentos)), capLimpiar(it.desc, acentos)].filter(Boolean).join(' y ');
    items.push({ desc, monto: toC(it.monto) }); pend = [];
  }
  if (!items.length) return { ok: false, motivo: 'sin_monto' };
  const sobras = pend.map(p => p.trim()).filter(Boolean);   /* trozos con los que no se pudo sacar monto: se avisa, no se pierden en silencio */
  const lista = (cats && cats[tipo]) || [];
  items.forEach(it => Object.assign(it, capCategoria(it.desc || '', tipo, cats || {}, aprendidas)));
  if (tipo === 'ingreso' && /\bvend(?:i|imos)\b/.test(sinTildes(original))) items.forEach(it => { if (!it.segura) { const o = capNombreCat(lista, 'Otros ingresos'); if (o) Object.assign(it, { cat: o, segura: true }); } });   /* vender algo: ingreso «Otros ingresos» */
  return { ok: true, tipo, fecha: f.fecha || hoy, metodo, items, sobras, total: items.reduce((s, x) => s + x.monto, 0) };
}

/* ---------- Notas y pendientes (diciembre 2026) ----------
   Un bloque aparte del dinero: nada de aquí entra al saldo, a los gastos ni a los ingresos.
   «pendiente llamar al dentista el viernes a las 5» → pendiente con día y hora; «regalo de mamá, reloj de unos 2000 pesos» → nota con valor estimado (solo informativo). */
const NOTA_TAREA_RE = /^(?:pendientes?|tareas?|por hacer|recordar|recuerdame|recuerda|no olvidar|no olvides|hay que|tengo que|debo|hacer)\b\s*:?\s*/;
const NOTA_CATEGORIAS = ['Otra', 'Idea', 'Regalo', 'Lista', 'Recordatorio'];
function parseNota(texto, { hoy } = {}) {
  const t = String(texto || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 500);
  if (!t) return { ok: false, motivo: 'vacio' };
  let n = capNumeros(t.toLowerCase());
  let valor = 0;   /* centavos; solo es un dato de referencia, nunca cuenta como dinero */
  const mv = n.match(/(?:\b(?:de\s+unos?|unos?|valor(?:\s+de)?|vale|valia|cuesta|costo|costaba|de)\s+)?\$?\s*(\d+(?:\.\d+)?)\s*(?:pesos|mxn|varos|baros)\b/)
    || n.match(/\b(?:valor(?:\s+de)?|vale|valia)\s+\$?\s*(\d+(?:\.\d+)?)\b/);
  if (mv) { valor = toC(mv[1]); n = n.replace(mv[0], ' '); }
  let hora = '';   /* «a las 5», «a las 17:30», «a las 5 de la tarde» */
  const mh = n.match(/\ba\s+las?\s+(\d{1,2})(?::(\d{2}))?(?:\s*(am|pm|a\.?\s*m\.?|p\.?\s*m\.?|de\s+la\s+(?:mañana|manana|tarde|noche)))?\b/);
  if (mh) {
    let h = +mh[1]; const mi = mh[2] || '00', sufijo = (mh[3] || '').replace(/[\s.]/g, '');
    if (/^pm|tarde|noche/.test(sufijo) && h < 12) h += 12;
    if (/^am|manana/.test(sufijo) && h === 12) h = 0;
    if (h < 24) hora = String(h).padStart(2, '0') + ':' + mi;
    n = n.replace(mh[0], ' ');
  }
  const hoyS = hoy || iso(new Date());
  let f = capFecha(n, hoyS); n = f.resto;
  if (!f.fecha && /\b(?:mañana|manana)\b(?!\s+(?:de\s+la\s+)?(?:mañana|manana))/.test(n) && !/de la (?:mañana|manana)/.test(n)) { f = { fecha: addDays(hoyS, 1), resto: n.replace(/\b(?:mañana|manana)\b/, ' ') }; n = f.resto; }   /* «mañana» = el día siguiente */
  /* una tarea «el 5 de enero» habla del próximo 5 de enero, no del que ya pasó */
  let fecha = f.fecha || '';
  if (fecha && fecha < hoyS && /\b\d{1,2}\s+de\s+[a-z]+\b/i.test(t) && !/\b20\d{2}\b/.test(t)) fecha = (parseInt(fecha, 10) + 1) + fecha.slice(4);
  const pre = sinTildes(n).trim().match(NOTA_TAREA_RE);
  const pendiente = !!pre;
  if (pre) n = n.trim().slice(pre[0].length);
  n = n.replace(/\s+/g, ' ').replace(/^[\s,;:.\-]+|[\s,;:.\-]+$/g, '');
  if (n.length < 2) return { ok: false, motivo: 'vacio' };
  const s = sinTildes(t).toLowerCase();
  const categoria = /\bregalo/.test(s) ? 'Regalo' : /\bidea/.test(s) ? 'Idea' : /\blista\b|\bcompras?\b/.test(s) ? 'Lista' : pendiente && /recordar|recuerd/.test(s) ? 'Recordatorio' : 'Otra';
  return { ok: true, pendiente, texto: n.charAt(0).toUpperCase() + n.slice(1), valor, fecha: pendiente || fecha ? fecha : '', hora, categoria };
}
