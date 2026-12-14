const fs = require('fs'), vm = require('vm'), path = process.argv[2] || './core.js';
const ctx = { console, Date, Math, JSON, Intl, Set, Map, Number, String, Array, Object, parseInt, parseFloat, RegExp };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path, 'utf8') + ';this.parseCaptura = parseCaptura; this.capNumeros = capNumeros;', ctx);
const cats = { gasto: ['Alimentación', 'Vivienda', 'Transporte', 'Entretenimiento', 'Salud', 'Educación', 'Otros'], ingreso: ['Salario', 'Freelance', 'Otros ingresos'] };
const HOY = '2026-12-10';   // jueves
const p = t => ctx.parseCaptura(t, { hoy: HOY, cats });
const peso = c => (c / 100).toFixed(2);
// [frase, esperado]  esperado: { tipo, fecha, metodo, items: [[desc, pesos, cat]] }
const CASOS = [
  ['ayer gasté 2000 en el súper', { tipo: 'gasto', fecha: '2026-12-09', items: [['Súper', 2000, 'Alimentación']] }],
  ['me compré 8 tacos a 19 cada uno y una coca que me costó 20', { tipo: 'gasto', fecha: HOY, items: [['8 tacos', 152, 'Alimentación'], ['Coca', 20, 'Alimentación']] }],
  ['me compré 8 tacos a 19 cada uno y una coca que me costó veinte', { items: [['8 tacos', 152, 'Alimentación'], ['Coca', 20, 'Alimentación']] }],
  ['me compré ocho tacos a diecinueve cada uno y una coca que me costó veinte', { items: [['8 tacos', 152, 'Alimentación'], ['Coca', 20, 'Alimentación']] }],
  ['gasté 150 en gasolina con tarjeta', { metodo: 'tarjeta', items: [['Gasolina', 150, 'Transporte']] }],
  ['recibí 1500 de mi beca', { tipo: 'ingreso', items: [['Beca', 1500, 'Otros ingresos']] }],
  ['el lunes pagué 350 de renta', { fecha: '2026-12-07', items: [['Renta', 350, 'Vivienda']] }],
  ['hace 3 días pagué 80 de uber', { fecha: '2026-12-07', items: [['Uber', 80, 'Transporte']] }],
  ['compré dos mil quinientos pesos de despensa', { items: [['Despensa', 2500, 'Alimentación']] }],
  ['pagué mil doscientos de internet el 5 de diciembre', { fecha: '2026-12-05', items: [['Internet', 1200, 'Vivienda']] }],
  ['gasté 45.50 en café', { items: [['Café', 45.5, 'Alimentación']] }],
  ['gasté 45,50 en café', { items: [['Café', 45.5, 'Alimentación']] }],
  ['tacos 80', { items: [['Tacos', 80, 'Alimentación']] }],
  ['gasté veinte en un refresco', { items: [['Refresco', 20, 'Alimentación']] }],
  ['me pagaron 3500 por un logo', { tipo: 'ingreso', items: [['Logo', 3500, 'Freelance']] }],
  ['gasté 300', { items: [['', 300, 'Otros']] }],
  ['anoche gasté 120 en cena con tarjeta', { fecha: '2026-12-09', metodo: 'tarjeta', items: [['Cena', 120, 'Alimentación']] }],
  ['me compré una coca de 20 y unos tacos de 60', { items: [['Coca', 20, 'Alimentación'], ['Tacos', 60, 'Alimentación']] }],
  ['gasté 2 mil en el súper', { items: [['Súper', 2000, 'Alimentación']] }],
  ['gasté 1,500 en la colegiatura', { items: [['Colegiatura', 1500, 'Educación']] }],
  ['gasté $85 en el cine el sábado', { fecha: '2026-12-05', items: [['Cine', 85, 'Entretenimiento']] }],
  ['pagué 120 de cine y 60 de palomitas en efectivo', { metodo: 'efectivo', items: [['Cine', 120, 'Entretenimiento'], ['Palomitas', 60, 'Otros']] }],
  ['ayer compré 3 tacos de pastor a 25', { fecha: '2026-12-09', items: [['3 tacos de pastor', 75, 'Alimentación']] }],
  ['compré treinta y cinco pesos de pan', { items: [['Pan', 35, 'Alimentación']] }],
  ['gasté 200 en entretenimiento', { items: [['Entretenimiento', 200, 'Entretenimiento']] }],
  ['hoy me depositaron 1800 de un proyecto', { tipo: 'ingreso', items: [['Proyecto', 1800, 'Freelance']] }],
  ['el día 3 gasté 1000 en la renta', { fecha: '2026-12-03', items: [['Renta', 1000, 'Vivienda']] }],
  ['el 25 de diciembre gasté 500 en regalos', { fecha: '2025-12-25', items: [['Regalos', 500, 'Otros']] }],
  ['hace una semana compré medicinas por 230', { fecha: '2026-12-03', items: [['Medicinas', 230, 'Salud']] }],
  ['gasté 3 tacos por 60', { items: [['3 tacos', 60, 'Alimentación']] }],
  ['gasté cien pesos en gasolina', { items: [['Gasolina', 100, 'Transporte']] }],
  ['gasté ciento cincuenta en farmacia', { items: [['Farmacia', 150, 'Salud']] }],
  ['este lunes pasado pagué 90 de uber', { fecha: '2026-12-07', items: [['Uber', 90, 'Transporte']] }],
  ['gasté 2000 en el super', { items: [['Súper', 2000, 'Alimentación']] }],
  ['gasté 15 en café con tarjeta el martes', { fecha: '2026-12-08', metodo: 'tarjeta', items: [['Café', 15, 'Alimentación']] }],
  ['ayer me comí 3 taquitos de res de a 15 y una coca de 20', { tipo: 'gasto', fecha: '2026-12-09', total: 65, items: [['3 taquitos de res', 45, 'Alimentación'], ['Coca', 20, 'Alimentación']] }],
  ['hoy me tomé 2 cafés a 35 y una dona de 25', { tipo: 'gasto', total: 95, items: [['2 cafés', 70, 'Alimentación'], ['Dona', 25, 'Alimentación']] }],
  ['ayer pagué 3 boletos de camión a 12', { fecha: '2026-12-09', total: 36, items: [['3 boletos de camión', 36, 'Transporte']] }],
  ['me pagaron 2 mil pesos de mi sueldo', { tipo: 'ingreso', total: 2000, items: [['Sueldo', 2000, 'Salario']] }],
  ['el viernes vendí mi bocina en 500', { tipo: 'ingreso', fecha: '2026-12-04', total: 500, items: [['Bocina', 500, 'Otros ingresos']] }],
  ['se me fueron 200 en gasolina', { tipo: 'gasto', total: 200, items: [['Gasolina', 200, 'Transporte']] }],
  ['ayer cené 2 hamburguesas de a 80', { fecha: '2026-12-09', total: 160, items: [['2 hamburguesas', 160, 'Alimentación']] }],
  ['me cayeron 800 de mi beca', { tipo: 'ingreso', total: 800, items: [['Beca', 800, 'Otros ingresos']] }],
  ['me comí unos tacos que me costaron 90', { tipo: 'gasto', total: 90, items: [['Tacos', 90, 'Alimentación']] }],
  ['tomé 3 refrescos a 18 y compré un pan de 12', { tipo: 'gasto', total: 66, items: [['3 refrescos', 54, 'Alimentación'], ['Pan', 12, 'Alimentación']] }],
  ['ayer me comí 5 tacos de a 19 y dos aguas de a 12', { fecha: '2026-12-09', total: 119, items: [['5 tacos', 95, 'Alimentación'], ['2 aguas', 24, 'Alimentación']] }],
  ['hola cómo estás', { ok: false, motivo: 'sin_monto' }],
  ['', { ok: false, motivo: 'vacio' }],
];
let fallos = 0;
for (const [frase, esp] of CASOS) {
  const r = p(frase), errs = [];
  if (esp.ok === false) { if (r.ok || r.motivo !== esp.motivo) errs.push(`esperaba rechazo (${esp.motivo}) y fue ${JSON.stringify(r)}`); }
  else if (!r.ok) errs.push('no entendió: ' + r.motivo);
  else {
    if (esp.tipo && r.tipo !== esp.tipo) errs.push(`tipo ${r.tipo} ≠ ${esp.tipo}`);
    if (esp.fecha && r.fecha !== esp.fecha) errs.push(`fecha ${r.fecha} ≠ ${esp.fecha}`);
    if (esp.metodo !== undefined && r.metodo !== esp.metodo) errs.push(`método ${r.metodo} ≠ ${esp.metodo}`);
    if (esp.total !== undefined && peso(r.total) !== esp.total.toFixed(2)) errs.push(`total ${peso(r.total)} ≠ ${esp.total.toFixed(2)}`);
    if (esp.items) {
      if (r.items.length !== esp.items.length) errs.push(`${r.items.length} artículos ≠ ${esp.items.length}`);
      esp.items.forEach((e, i) => { const x = r.items[i]; if (!x) return;
        if (x.desc !== e[0]) errs.push(`desc «${x.desc}» ≠ «${e[0]}»`);
        if (peso(x.monto) !== e[1].toFixed(2)) errs.push(`monto ${peso(x.monto)} ≠ ${e[1].toFixed(2)}`);
        if (x.cat !== e[2]) errs.push(`cat ${x.cat} ≠ ${e[2]}`); });
    }
  }
  if (errs.length) { fallos++; console.log('✗', JSON.stringify(frase), '\n    ', errs.join(' | '), '\n     →', r.ok ? JSON.stringify({ t: r.tipo, f: r.fecha, m: r.metodo, i: r.items.map(x => [x.desc, peso(x.monto), x.cat, x.segura]) }) : r.motivo); }
}
console.log(`\n${CASOS.length - fallos}/${CASOS.length} frases correctas`);
