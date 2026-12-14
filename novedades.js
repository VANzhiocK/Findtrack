// FindTrack · Novedades: qué cambió en cada versión. Se ven en Ajustes → «Ver novedades».
// Cómo añadir cambios (en cada subida que se note al usar la app):
//   - Si ya hay una entrada con la fecha de hoy, suma el cambio a su lista.
//   - Si no, crea una entrada NUEVA ARRIBA DEL TODO con fecha 'AAAA-MM-DD'.
//   - Frases cortas pensadas para quien usa la app, no técnicas: { es: '...', en: '...' }.
// Las entradas viejas no se borran: así queda el historial de todas las versiones.
window.NOVEDADES = [
  {
    fecha: '2026-12-10',
    cambios: [
      { es: 'Modo Simple: una sola pantalla con tu saldo, dos botones grandes para registrar y tus últimos movimientos, con un menú de 3 opciones.', en: 'Simple mode: one screen with your balance, two big buttons to add and your latest transactions, with a 3-option menu.' },
      { es: 'Cámbialo en Configuración o con el botón nuevo del encabezado. Tus datos son los mismos en los dos modos.', en: 'Switch it in Settings or with the new header button. Your data is the same in both modes.' },
      { es: 'Captura rápida: escribe o dicta «ayer gasté 2000 en el súper» (o varios artículos a la vez) y la app arma el movimiento; tú confirmas antes de guardar.', en: 'Quick capture: type or speak “ayer gasté 2000 en el súper” (or several items at once) and the app builds the transaction; you confirm before saving.' },
      { es: 'Registro por voz: toca el micrófono, di tu gasto y se guarda solo (con Deshacer y lo dictado en las notas). Si dudo de algo, te pido confirmar.', en: 'Voice entry: tap the mic, say your expense and it saves itself (with Undo and what you said in the notes). If I\'m unsure, I\'ll ask you to confirm.' }
    ]
  },
  {
    fecha: '2026-12-07',
    cambios: [
      { es: 'El Resumen ya no repite avisos: si tu saldo es negativo, te lo dice una sola vez.', en: 'The Summary no longer repeats warnings: if your balance is negative, it tells you just once.' },
      { es: 'Las tarjetas del Resumen llenan cada fila en pantallas anchas, sin huecos.', en: 'Summary cards now fill every row on wide screens, with no gaps.' },
      { es: 'Si aún no tienes presupuesto, límites o gastos, la tarjeta lo dice con palabras en vez de mostrar una raya.', en: 'If you have no budget, limits or expenses yet, the card says so in words instead of showing a dash.' }
    ]
  },
  {
    fecha: '2026-11-13',
    cambios: [
      { es: 'Registrar es más rápido: el monto queda listo para escribir y Gasto / Ingreso son dos botones.', en: 'Adding is faster: the amount is ready to type and Expense / Income are two buttons.' },
      { es: 'La descripción ahora es opcional: si la dejas vacía se usa el nombre de la categoría.', en: 'The description is now optional: if you leave it empty, the category name is used.' },
      { es: 'La app recuerda tu última categoría y tu método de pago, y te sugiere descripciones que ya usaste (con su categoría).', en: 'The app remembers your last category and payment method, and suggests descriptions you already used (with their category).' },
      { es: 'Las metas de ahorro se mudaron a Extras.', en: 'Savings goals moved to Extras.' },
      { es: 'El engrane y los botones (i) son más fáciles de tocar.', en: 'The gear and (i) buttons are easier to tap.' },
      { es: 'Copias automáticas: una vez al día, si hubo cambios, la app guarda una copia y conserva las 3 más recientes. Las restauras desde Ajustes → Respaldo.', en: 'Automatic copies: once a day, if something changed, the app saves a copy and keeps the 3 most recent. Restore them from Settings → Backup.' },
      { es: 'Límites por categoría: ponle un tope mensual a Comida, Ocio o la que quieras (Ajustes, o tocando su tarjeta en el Resumen). Te avisa al 80 % y al pasarte.', en: 'Category limits: set a monthly cap for Food, Fun or any category (Settings, or tap its card in the Summary). You get a heads-up at 80 % and when you go over.' },
      { es: 'Al tocar la tarjeta del presupuesto mensual vas directo a editarlo.', en: 'Tapping the monthly budget card takes you straight to editing it.' },
      { es: 'Cierre de mes: del día 1 al 7 el Resumen te muestra cómo te fue el mes anterior (ingresos, gastos, ahorro, comparación y límites).', en: 'Month wrap-up: from the 1st to the 7th, the Summary shows how last month went (income, expenses, savings, comparison and limits).' }
    ]
  },
  {
    fecha: '2026-11-12',
    cambios: [
      { es: 'Si tocas fuera de un formulario o lo deslizas hacia abajo con algo escrito, ahora pregunta antes de descartar.', en: 'If you tap outside a form or swipe it down with something typed, it now asks before discarding.' },
      { es: 'La salud financiera mide el ritmo con lo que vas a gastar en el mes, no con lo que va del mes: ya no sale inflada al inicio.', en: 'Financial health now measures pace with what you\'ll spend this month, not what you\'ve spent so far: it no longer looks inflated early in the month.' },
      { es: 'El Balance total compara con el mes anterior en pesos, no en porcentaje.', en: 'Total balance now compares with last month in money, not as a percentage.' },
      { es: 'Si tus datos guardados se dañan, la app rescata lo sano, te avisa y deja una copia en Respaldo.', en: 'If your saved data gets damaged, the app rescues what it can, tells you, and keeps a copy in Backup.' },
      { es: 'El CSV ya no puede confundir descripciones con fórmulas en Excel o Sheets.', en: 'The CSV can no longer turn descriptions into formulas in Excel or Sheets.' },
      { es: 'Recordatorio de respaldo en el Resumen: aparece si nunca has guardado una copia o si la última tiene más de 7 días y hubo cambios.', en: 'Backup reminder in the Summary: it shows if you\'ve never saved a copy, or if the last one is over 7 days old and something changed.' },
      { es: 'En el iPhone y el navegador, el respaldo se puede guardar como archivo (Archivos, WhatsApp, Drive…).', en: 'On iPhone and in the browser, the backup can be saved as a file (Files, WhatsApp, Drive…).' },
      { es: 'En la versión web la app pide al navegador que no borre tus datos para liberar espacio.', en: 'In the web version the app asks the browser not to clear your data to free up space.' }
    ]
  },
  {
    fecha: '2026-11-03',
    cambios: [
      { es: 'Abonos y aportes con fecha futura: ya no cuentan como pagados o ahorrados antes de su día. Se ven como «Programado».', en: 'Payments and contributions with a future date no longer count as paid or saved before their day. They show as "Scheduled".' },
      { es: 'Abonos y aportes constantes: cada semana, quincena o mes. Se registran solos y se detienen al saldar la deuda o cumplir la meta.', en: 'Recurring payments and contributions: weekly, twice a month or monthly. They record themselves and stop when the debt is paid or the goal is reached.' },
      { es: 'Nueva opción «Apartar desde hoy» en pagos programados: el Resumen muestra tu dinero disponible sin lo apartado.', en: 'New "Set aside from today" option for scheduled payments: the Summary shows your available money without what is set aside.' },
      { es: 'El balance estimado y los avisos también incluyen tus abonos y aportes programados.', en: 'The estimated balance and notifications also include your scheduled payments and contributions.' },
      { es: 'Arreglo: los avisos con «Deshacer» ya se ven y se pueden tocar aunque haya una ventana abierta.', en: 'Fix: notices with "Undo" are now visible and tappable even when a window is open.' }
    ]
  },
  {
    fecha: '2026-10-28',
    cambios: [
      { es: 'Un movimiento con fecha futura queda «Programado»: no cuenta en tu saldo hasta que llega su día, y entonces cuenta solo.', en: 'A transaction with a future date is "Scheduled": it doesn\'t count in your balance until its day arrives, then it counts on its own.' },
      { es: 'El balance estimado a fin de mes incluye los gastos e ingresos programados de este mes, igual que los fijos.', en: 'The estimated end-of-month balance includes this month\'s scheduled expenses and income, like fixed ones.' },
      { es: 'Los avisos de gastos fijos también te avisan antes de un gasto programado.', en: 'Fixed expense notifications also remind you before a scheduled expense.' }
    ]
  },
  {
    fecha: '2026-10-27',
    cambios: [
      { es: 'Deudas: nueva opción «El préstamo cuenta en mi saldo». Enciéndela si el dinero salió (o entró) de lo que llevas en la app; apágala para un préstamo viejo que ya no quieres que te reste.', en: 'Debts: new option "The loan counts in my balance". Turn it on if the money left (or came into) what you track in the app; leave it off for an old loan you don\'t want subtracted.' },
      { es: 'Si el préstamo cuenta, sus abonos vienen marcados para contar; si no, vienen apagados y tú decides.', en: 'If the loan counts, its payments come set to count; if not, they start off and you decide.' }
    ]
  },
  {
    fecha: '2026-10-25',
    cambios: [
      { es: 'En Ajustes → Respaldo ves cuánto espacio usan tus datos en el celular, y te avisa si queda poco.', en: 'In Settings → Backup you can see how much space your data uses on the phone, with a warning if it is running low.' }
    ]
  },
  {
    fecha: '2026-10-24',
    cambios: [
      { es: 'Nueva sección «Novedades» al final de Ajustes, con el número de versión y lo que cambió en cada una.', en: 'New "What\'s new" section at the end of Settings, with the version number and what changed in each one.' },
      { es: 'Deudas entre amigos (en Extras): lo que debes y lo que te deben, sin intereses, con abonos e historial.', en: 'Debts between friends (in Extras): what you owe and what you are owed, no interest, with payments and history.' },
      { es: 'Las deudas no cuentan en tu resumen. Cada abono tiene «Contar en el resumen», apagado al inicio.', en: 'Debts don\'t count in your summary. Each payment has "Count in summary", off by default.' },
      { es: 'Aviso opcional antes de la fecha para pagar una deuda (viene apagado).', en: 'Optional notification before a debt\'s due date (off by default).' },
      { es: 'iPhone: el acceso directo ya tiene icono y la app abre sin internet.', en: 'iPhone: the home screen shortcut now has an icon and the app opens offline.' },
      { es: 'iPhone: los sonidos funcionan, el CSV se guarda con el menú Compartir y en Avisos ves los próximos.', en: 'iPhone: sounds work, the CSV is saved with the Share menu and Notifications shows the upcoming ones.' }
    ]
  },
  {
    fecha: '2026-10-21',
    cambios: [
      { es: 'Android: avisos aunque la app esté cerrada: gastos fijos, ingresos por confirmar, metas, recordatorio diario y respaldo.', en: 'Android: notifications even when the app is closed: fixed expenses, income to confirm, goals, daily reminder and backup.' },
      { es: 'La proyección del mes ya no se dispara con la renta: los gastos fijos cuentan tal cual y solo se proyectan los variables.', en: 'The monthly projection no longer jumps because of rent: fixed expenses count as they are and only variable ones are projected.' },
      { es: 'Respaldo completo: cópialo y pégalo para guardar o recuperar todos tus datos.', en: 'Full backup: copy and paste it to save or recover all your data.' },
      { es: 'Importar, restaurar y «Borrar todo» guardan una copia antes, y puedes deshacerlo.', en: 'Import, restore and "Delete everything" save a copy first, and you can undo them.' },
      { es: 'Cambiar de moneda ya no convierte tus montos: solo cambia el símbolo.', en: 'Changing currency no longer converts your amounts: it only changes the symbol.' },
      { es: 'La app ahora se llama FindTrack.', en: 'The app is now called FindTrack.' }
    ]
  },
  {
    fecha: '2026-10-20',
    cambios: [
      { es: 'Primera versión: movimientos, resumen, gastos e ingresos fijos, estadísticas, gráficos, metas y simulador de compra.', en: 'First version: transactions, summary, fixed expenses and income, statistics, charts, goals and purchase simulator.' },
      { es: 'Sonidos más fuertes y en todos los botones.', en: 'Louder sounds, on every button.' }
    ]
  }
];
