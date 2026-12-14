'use strict';
/* FindTrack · copias automáticas guardadas en IndexedDB.
   IndexedDB es otro almacén del navegador, aparte de localStorage: tiene mucho más espacio,
   así que estas copias no le quitan lugar a los datos reales (fintrack_v1, límite de unos 5 MB).
   Funciona igual en el APK (WebView de Android) y en la versión web del iPhone.
   Cuándo copiar y cuáles borrar lo deciden tocaCopiaAuto() y copiasSobrantes() en core.js.
   Ojo: las copias viven en el mismo celular. Si se borra la app, se borran con ella. */
const Copias = (() => {
  const BASE = 'fintrack_copias', ALMACEN = 'copias';
  let conexion = null;

  /* Abre (o crea) la base de datos. Rechaza si el navegador no tiene IndexedDB o no deja usarla. */
  function abrir() {
    if (conexion) return conexion;
    conexion = new Promise((ok, mal) => {
      if (!window.indexedDB) return mal(new Error('IndexedDB no disponible'));
      const pedido = indexedDB.open(BASE, 1);
      pedido.onupgradeneeded = () => pedido.result.createObjectStore(ALMACEN, { keyPath: 'id' });
      pedido.onsuccess = () => ok(pedido.result);
      pedido.onerror = () => mal(pedido.error);
      pedido.onblocked = () => mal(new Error('IndexedDB bloqueada'));
    });
    conexion.catch(() => { conexion = null; });   /* si falló, se puede volver a intentar después */
    return conexion;
  }

  /* Ejecuta una operación dentro de una transacción y espera a que termine de verdad (oncomplete) */
  async function operar(modo, accion) {
    const db = await abrir();
    return new Promise((ok, mal) => {
      const tx = db.transaction(ALMACEN, modo), almacen = tx.objectStore(ALMACEN);
      let resultado;
      const pedido = accion(almacen);
      if (pedido) pedido.onsuccess = () => { resultado = pedido.result; };
      tx.oncomplete = () => ok(resultado);
      tx.onerror = () => mal(tx.error);
      tx.onabort = () => mal(tx.error || new Error('Transacción cancelada'));
    });
  }

  /* Lista de copias sin su contenido: [{ id, fecha, movs }], la más nueva primero */
  async function listar() {
    const todas = await operar('readonly', a => a.getAll());
    return (todas || []).map(c => ({ id: c.id, fecha: c.fecha, movs: c.movs }))
      .sort((a, b) => (a.fecha < b.fecha) - (a.fecha > b.fecha));
  }

  /* El texto del respaldo de una copia (el mismo formato que «Copiar respaldo»), o null */
  async function leer(id) {
    const copia = await operar('readonly', a => a.get(id));
    return copia ? copia.texto : null;
  }

  /* Guarda una copia nueva y borra las que sobran (actuales: lo que devolvió listar()),
     todo en una sola transacción: si algo falla, no se borra ninguna copia vieja. */
  async function guardar(texto, movs, actuales) {
    const fecha = new Date().toISOString(), id = 'c' + Date.now();
    const sobrantes = copiasSobrantes([...actuales, { id, fecha }]);   /* core.js: conserva las 3 más nuevas */
    await operar('readwrite', a => {
      a.put({ id, fecha, movs, texto });
      sobrantes.forEach(viejo => a.delete(viejo));
    });
    return { id, fecha, movs };
  }

  return { listar, leer, guardar };
})();
