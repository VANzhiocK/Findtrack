'use strict';
/* FindTrack · avisos del sistema con @capacitor/local-notifications.
   Solo funcionan dentro del APK: Android guarda los avisos programados y los muestra
   aunque la app esté cerrada o la pantalla apagada.
   En el navegador no hay plugin y todo esto no hace nada (la API Notification no existe en el WebView,
   y en la versión web un aviso solo llegaría con la página abierta, así que no se usa).
   Qué avisos tocan y cuándo lo decide avisosProximos() en core.js; los textos los arma app.js. */
const Notify = (() => {
  const PRIMER_ID = 1000, ULTIMO_ID = 1998;   /* rango propio de esta app para los avisos programados */
  const ID_PRUEBA = 1999;                     /* el aviso de «Probar aviso» */
  const CANAL = 'avisos';
  let plugin, canalListo = null, exactaCache = null;

  /* El plugin nativo, o null en el navegador (o si el APK no lo trae) */
  function getPlugin() {
    if (plugin !== undefined) return plugin;
    plugin = null;
    try {
      const cap = window.Capacitor;
      const nativo = cap && (cap.isNativePlatform ? cap.isNativePlatform() : cap.getPlatform && cap.getPlatform() !== 'web');
      if (nativo && (!cap.isPluginAvailable || cap.isPluginAvailable('LocalNotifications'))) {
        plugin = (cap.Plugins && cap.Plugins.LocalNotifications) || cap.registerPlugin('LocalNotifications');
      }
    } catch (e) { plugin = null; }
    return plugin;
  }

  /* Canal de Android 8+: Android lo exige antes de mostrar avisos; el usuario puede cambiar su sonido en Ajustes */
  function asegurarCanal(nombre) {
    if (!canalListo) {
      canalListo = getPlugin().createChannel({ id: CANAL, name: nombre, importance: 4, visibility: 0, vibration: true })
        .catch(e => { canalListo = null; throw e; });   /* visibility 0 = privado: en la pantalla de bloqueo se oculta el texto si el teléfono lo pide */
    }
    return canalListo;
  }

  /* Permiso de notificaciones: 'granted', 'denied', 'prompt' o 'unsupported' (navegador) */
  async function permiso() {
    const ln = getPlugin();
    if (!ln) return 'unsupported';
    const r = await ln.checkPermissions();
    return r.display === 'granted' ? 'granted' : r.display === 'denied' ? 'denied' : 'prompt';
  }
  async function pedirPermiso() {
    const ln = getPlugin();
    if (!ln) return 'unsupported';
    await ln.requestPermissions();
    return permiso();
  }

  /* Alarmas exactas (Android 12+). Sin ellas, Android puede retrasar los avisos unos minutos.
     refrescar = true vuelve a preguntar a Android (el usuario pudo cambiarlo en Ajustes). */
  async function exactaPermitida(refrescar) {
    const ln = getPlugin();
    if (!ln) return false;
    if (exactaCache === null || refrescar) {
      try { exactaCache = (await ln.checkExactNotificationSetting()).exact_alarm === 'granted'; }
      catch (e) { exactaCache = true; }   /* Android antiguo: no existe ese permiso y todos los avisos son exactos */
    }
    return exactaCache;
  }
  /* Abre Ajustes → «Alarmas y recordatorios» de esta app. Solo se llama desde el botón. */
  async function abrirAjustesExacta() {
    const ln = getPlugin();
    if (!ln) return false;
    const r = await ln.changeExactNotificationSetting();
    exactaCache = r.exact_alarm === 'granted';
    return exactaCache;
  }

  /* Exacto solo si ya hay permiso: con la versión 8.3+ del plugin, pedir exacto sin permiso
     hace que Android abra Ajustes en cada schedule(). allowWhileIdle deja avisar en reposo (Doze). */
  async function cuando(fecha) {
    return { schedule: { at: fecha, allowWhileIdle: true }, isExactNotification: await exactaPermitida() };
  }

  /* Reemplaza todos los avisos programados por la lista nueva. lista: [{ at: Date, title, body, extra }]
     Antes cancela los de nuestro rango de ids (getPending + cancel); no toca otros. */
  async function programar(lista, nombreCanal) {
    const ln = getPlugin();
    if (!ln || await permiso() !== 'granted') return false;
    await asegurarCanal(nombreCanal);
    const pendientes = (await ln.getPending()).notifications || [];
    const viejos = pendientes.filter(n => n.id >= PRIMER_ID && n.id <= ULTIMO_ID).map(n => ({ id: n.id }));
    if (viejos.length) await ln.cancel({ notifications: viejos });
    const nuevos = [];
    for (let i = 0; i < lista.length && PRIMER_ID + i <= ULTIMO_ID; i++) {
      const a = lista[i];
      nuevos.push(Object.assign({ id: PRIMER_ID + i, title: a.title, body: a.body, extra: a.extra || null, channelId: CANAL, autoCancel: true }, await cuando(a.at)));
    }
    if (nuevos.length) await ln.schedule({ notifications: nuevos });
    return true;
  }

  /* Aviso inmediato para comprobar que llegan */
  async function probar(title, body, nombreCanal) {
    const ln = getPlugin();
    if (!ln) return false;
    await asegurarCanal(nombreCanal);
    await ln.schedule({ notifications: [{ id: ID_PRUEBA, title, body, channelId: CANAL, autoCancel: true }] });
    return true;
  }

  /* Al tocar un aviso: avisa a app.js con los datos "extra" (por ejemplo, a qué sección ir) */
  function alTocar(fn) {
    const ln = getPlugin();
    if (!ln || !ln.addListener) return;
    ln.addListener('localNotificationActionPerformed', ev => { try { fn((ev && ev.notification && ev.notification.extra) || {}); } catch (e) {} });
  }

  return { get nativo() { return !!getPlugin(); }, permiso, pedirPermiso, exactaPermitida, abrirAjustesExacta, programar, probar, alTocar };
})();
