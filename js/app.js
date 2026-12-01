/* ============================================================================
   ESTILO & NAVAJA — LÓGICA DE LA APLICACIÓN
   ----------------------------------------------------------------------------
   Todo el flujo de reserva vive aquí: stepper, calendario, horarios,
   formulario, comprobante final, validación y enlace de WhatsApp.
   Además renderiza las secciones de la página (hero, servicios, sucursales)
   a partir de ./js/data.js para que todo sea editable en un solo lugar.

   - Estado en memoria + respaldo en localStorage (con try/catch: si el
   almacenamiento está bloqueado, la app sigue funcionando sin guardar).
   - Sin frameworks, sin dependencias. Vanilla JS (ES2015+).
   ============================================================================ */
(function () {
  "use strict";

  /* ============================== UTILIDADES ============================== */

  var STEP_TITULOS = ["Sucursal", "Fecha", "Horario", "Datos"];
  var TOTAL_PASOS = 4;      // pasos visibles del stepper
  var PASO_REVISION = 5;    // vista final de comprobante
  var PASO_CONFIRMADO = 6;  // vista "¡Listo!" tras enviar a WhatsApp
  var MAX_PASO = 6;

  /* localStorage versionado: esquema v2. Los datos de versiones previas
     (estilo-navaja-cita-v1) se descartan al cargar. */
  var STORAGE_KEY = "en_reserva_v2";
  var STORAGE_VERSION = 2;
  var STORAGE_LEGACY = "estilo-navaja-cita-v1";
  var STORAGE_MAX_MS = 24 * 60 * 60 * 1000; // el estado guardado caduca a las 24 h

  /* Todas las fechas y horas se calculan en la zona de la barbería,
     nunca con el reloj del dispositivo (ver partesBA / hoy). */
  var TZ = "America/Argentina/Buenos_Aires";

  function $(id) { return document.getElementById(id); }

  /** Crea un elemento de forma segura: todo texto va por textContent. */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else if (k === "html") node.innerHTML = v; // solo SVG fijo de confianza
        else if (k === "click") node.addEventListener("click", v);
        else if (k.indexOf("on") === 0) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v === true ? "" : String(v));
      });
    }
    if (children) {
      for (var i = 0; i < children.length; i++) {
        var c = children[i];
        if (c === null || c === undefined) continue;
        node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      }
    }
    return node;
  }

  /* ---------- Fechas ---------- */
  var DIAS_SEMANA = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"]; // lunes primero
  var MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
               "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /** "2026-12-01" a partir de un Date, en horario local. */
  function keyFecha(d) {
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function fechaDesdeKey(key) {
    var p = key.split("-");
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  /** Partes de fecha/hora actuales en America/Argentina/Buenos_Aires,
      calculadas con Intl (no depende del reloj del dispositivo). */
  var _fmtBA = null;
  function partesBA() {
    if (!_fmtBA) {
      _fmtBA = new Intl.DateTimeFormat("en-GB", {
        timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23"
      });
    }
    var map = {};
    _fmtBA.formatToParts(new Date()).forEach(function (p) { map[p.type] = p.value; });
    return map;
  }

  function hoy() {
    var p = partesBA();
    return new Date(Number(p.year), Number(p.month) - 1, Number(p.day));
  }

  /** Minutos desde medianoche "ahora", en la zona de la barbería. */
  function minutosAhora() {
    var p = partesBA();
    return Number(p.hour) * 60 + Number(p.minute);
  }

  function esHoy(key) { return key === keyFecha(hoy()); }

  function esPasado(key) {
    return fechaDesdeKey(key).getTime() < hoy().getTime();
  }

  /** "lunes 1 de diciembre de 2026" */
  function fechaLarga(key) {
    var d = fechaDesdeKey(key);
    var dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    var meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio",
                 "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return dias[d.getDay()] + " " + d.getDate() + " de " + meses[d.getMonth()] + " de " + d.getFullYear();
  }

  /** "09:30" → 570 minutos desde medianoche. */
  function minutos(hhmm) {
    var p = hhmm.split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }

  /* ---------- Formatos de dinero y duración ---------- */

  /** 8500 → "$8.500" (separador de miles con punto, tabular en CSS). */
  function formatMoney(n) {
    var s = String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return "$" + s;
  }

  /** 60 → "1 h" · 45 → "45 min" · 30 → "30 min". */
  function duracionTexto(min) {
    min = Number(min) || 0;
    if (min >= 60 && min % 60 === 0) return (min / 60) + " h";
    return min + " min";
  }

  /* ---------- Horarios generados desde las franjas de data.js ---------- */
  function horariosDeFranja(franja) {
    var out = [];
    var desde = minutos(franja.desde);
    var hasta = minutos(franja.hasta);
    for (var m = desde; m < hasta; m += 30) {
      out.push(pad2(Math.floor(m / 60)) + ":" + pad2(m % 60));
    }
    return out;
  }

  /* ---------- Ocupación determinista (misma siempre para la misma fecha) ---------- */
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function estaOcupado(sucursalId, fechaKey, hora) {
    var o = DATA.disponibilidad.ocupacion;
    var firma = o.semilla + "|" + sucursalId + "|" + fechaKey + "|" + hora;
    return (hashStr(firma) % 100) < Math.round(o.tasa * 100);
  }

  function horaYaPaso(fechaKey, hora) {
    if (!esHoy(fechaKey)) return false;
    return minutos(hora) <= minutosAhora();
  }

  /* ---------- Horario estructurado de cada sucursal (desde data.js) ---------- */
  var DIAS_NOMBRE_PLURAL = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];

  /** Devuelve { diasAbierto, desde, hasta } de una sucursal, con fallback
      global (diasCerrados + extremos de las franjas) si faltara en data.js. */
  function horarioSucursal(sucursalId) {
    var s = sucursalPorId(sucursalId);
    var h = s && s.horario;
    if (h && h.desde && h.hasta && h.diasAbierto && h.diasAbierto.length) return h;
    var dias = [];
    for (var i = 0; i < 7; i++) {
      if (DATA.disponibilidad.diasCerrados.indexOf(i) === -1) dias.push(i);
    }
    return {
      diasAbierto: dias,
      desde: DATA.franjas[0] ? DATA.franjas[0].desde : "09:00",
      hasta: DATA.franjas[DATA.franjas.length - 1] ? DATA.franjas[DATA.franjas.length - 1].hasta : "20:00"
    };
  }

  /** Horarios posibles de las franjas, recortados al rango de la sucursal
      (ej. Norte abre 10:00: no ofrece 09:00/09:30). */
  function horasDeSucursal(sucursalId) {
    var h = sucursalId ? horarioSucursal(sucursalId) : null;
    var out = [];
    DATA.franjas.forEach(function (f) {
      horariosDeFranja(f).forEach(function (hora) {
        var m = minutos(hora);
        if (h && (m < minutos(h.desde) || m >= minutos(h.hasta))) return;
        if (out.indexOf(hora) === -1) out.push(hora);
      });
    });
    return out;
  }

  /** Motivo por el que NO se atiende ese día en esa sucursal (o null si atiende).
      Ej.: "Cerrado los domingos". La sucursal manda sobre el cierre global. */
  function motivoCerrado(sucursalId, fechaKey) {
    var dow = fechaDesdeKey(fechaKey).getDay();
    if (sucursalId) {
      var h = horarioSucursal(sucursalId);
      if (h.diasAbierto.indexOf(dow) !== -1) return null;
      return DATA.textos.calendario.motivoCerrado.replace("{dia}", DIAS_NOMBRE_PLURAL[dow]);
    }
    if (DATA.disponibilidad.diasCerrados.indexOf(dow) !== -1) {
      return DATA.textos.calendario.motivoCerrado.replace("{dia}", DIAS_NOMBRE_PLURAL[dow]);
    }
    return null;
  }

  /** ¿El día está abierto (no cerrado por semana y no pasado)?
      Con sucursal elegida, se rige por el horario de esa sucursal. */
  function diaAbierto(fechaKey) {
    if (esPasado(fechaKey)) return false;
    return motivoCerrado(state.sucursal, fechaKey) === null;
  }

  /** ¿Queda al menos un horario libre ese día? (para el punto del calendario) */
  function diaConCupos(sucursalId, fechaKey) {
    if (!diaAbierto(fechaKey)) return false;
    var hs = horasDeSucursal(sucursalId);
    for (var i = 0; i < hs.length; i++) {
      if (!estaOcupado(sucursalId, fechaKey, hs[i]) && !horaYaPaso(fechaKey, hs[i])) return true;
    }
    return false;
  }

  /** Salta al primer día hábil con cupos desde hoy (atajo del calendario). */
  function irProximoDisponible() {
    var d = hoy();
    var meses = Number(DATA.disponibilidad.mesesAdelante) || 0;
    var limite = new Date(d.getTime());
    limite.setMonth(limite.getMonth() + meses);
    while (d.getTime() <= limite.getTime()) {
      var key = keyFecha(d);
      if (diaAbierto(key) && diaConCupos(state.sucursal, key)) {
        state.fecha = key;
        state.hora = null;
        state.mes = key.slice(0, 7);
        guardarEstado();
        renderPaso();
        return;
      }
      d.setDate(d.getDate() + 1);
    }
    if (refs && refs.status) {
      refs.status.textContent = DATA.textos.calendario.sinProximo.replace("{meses}", String(meses));
    }
  }

  /* ============================== ESTADO ============================== */

  var state = {
    version: STORAGE_VERSION,
    paso: 1,
    sucursal: null,   // id de sucursal
    fecha: null,      // "YYYY-MM-DD"
    hora: null,       // "HH:MM"
    servicio: null,   // id de servicio
    nombre: "",
    telefono: "",
    nota: "",
    acepta: false,
    mes: keyFecha(hoy()).slice(0, 7), // "YYYY-MM" mes visible del calendario
    guardadoEn: 0     // timestamp de la última escritura (caducidad 24 h)
  };

  /* ---------- localStorage con try/catch + fallback en memoria ---------- */
  var memStorage = {};

  function storageGet(clave) {
    try { return window.localStorage.getItem(clave); } catch (e) {
      return Object.prototype.hasOwnProperty.call(memStorage, clave) ? memStorage[clave] : null;
    }
  }

  function storageSet(clave, valor) {
    try { window.localStorage.setItem(clave, valor); } catch (e) { memStorage[clave] = valor; }
  }

  function storageRemove(clave) {
    try { window.localStorage.removeItem(clave); } catch (e) { /* almacenamiento bloqueado */ }
    delete memStorage[clave];
  }

  function guardarEstado() {
    state.version = STORAGE_VERSION;
    state.guardadoEn = Date.now();
    storageSet(STORAGE_KEY, JSON.stringify(state));
  }

  function cargarEstado() {
    // Descarta cualquier dato de versiones previas del esquema
    storageRemove(STORAGE_LEGACY);

    var saved = null;
    try {
      var raw = storageGet(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { saved = null; } // datos corruptos: estado por defecto

    // Caducidad: esquema distinto o más de 24 h desde el último guardado
    var vigente = saved && typeof saved === "object" && saved.version === STORAGE_VERSION;
    var caducado = !vigente || !saved.guardadoEn ||
      (Date.now() - Number(saved.guardadoEn)) > STORAGE_MAX_MS;
    if (vigente && !caducado) {
      Object.keys(state).forEach(function (k) {
        if (saved[k] !== undefined && saved[k] !== null) state[k] = saved[k];
      });
    }

    // Saneamiento: descartar selecciones que ya no son válidas
    if (!sucursalPorId(state.sucursal)) state.sucursal = null;
    if (state.fecha && !state.sucursal) { state.fecha = null; state.hora = null; }
    if (state.fecha && esPasado(state.fecha)) { state.fecha = null; state.hora = null; }
    if (state.fecha && !diaAbierto(state.fecha)) { state.fecha = null; state.hora = null; }
    if (state.hora && !state.fecha) state.hora = null;
    if (state.hora && horasDeSucursal(state.sucursal).indexOf(state.hora) === -1) state.hora = null;
    if (state.hora && horaYaPaso(state.fecha, state.hora)) state.hora = null;
    if (state.servicio && !servicioPorId(state.servicio)) state.servicio = null;

    var mesActual = keyFecha(hoy()).slice(0, 7);
    if (!state.mes || state.mes < mesActual) state.mes = mesActual;
    state.paso = Math.min(Math.max(1, Number(state.paso) || 1), MAX_PASO);

    // Revisión y confirmación exigen todo el flujo; si falta algo, volvemos al paso 4
    if (state.paso >= PASO_REVISION) {
      var srv = servicioPorId(state.servicio);
      if (!state.sucursal || !state.fecha || !state.hora || !srv ||
          !state.nombre.trim() || !state.telefono.trim() || !state.acepta) {
        state.paso = TOTAL_PASOS;
      }
    }
  }

  function resetSelecciones(desdePaso) {
    if (desdePaso <= 1) state.sucursal = null;
    if (desdePaso <= 2) { state.fecha = null; state.hora = null; }
    if (desdePaso <= 3) state.hora = null;
  }

  /** Borra TODO el estado (localStorage incluido) y vuelve al paso 1. */
  function resetReserva() {
    storageRemove(STORAGE_KEY);
    state.paso = 1;
    state.sucursal = null;
    state.fecha = null;
    state.hora = null;
    state.servicio = null;
    state.nombre = "";
    state.telefono = "";
    state.nota = "";
    state.acepta = false;
    state.mes = keyFecha(hoy()).slice(0, 7);
    state.guardadoEn = 0;
    guardarEstado();
    render();
    scrollReserva();
  }

  /* ============================== LOOKUPS ============================== */

  function sucursalPorId(id) {
    for (var i = 0; i < DATA.sucursales.length; i++) {
      if (DATA.sucursales[i].id === id) return DATA.sucursales[i];
    }
    return null;
  }

  function servicioPorId(id) {
    for (var i = 0; i < DATA.servicios.length; i++) {
      if (DATA.servicios[i].id === id) return DATA.servicios[i];
    }
    return null;
  }

  /* ============================== RENDER: STEPPER Y CHIPS ============================== */

  var refs = {};

  function renderStepper() {
    var ol = refs.stepper;
    ol.textContent = "";
    for (var i = 1; i <= TOTAL_PASOS; i++) {
      (function (n) {
        var estado = n === state.paso ? "activo" : (n < state.paso ? "completado" : "futuro");
        var circulo = el("span", { class: "stepper__circle", "aria-hidden": "true" });
        if (estado === "completado") {
          circulo.appendChild(el("span", { class: "stepper__check", html:
            '<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">' +
            '<path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' }));
        } else {
          circulo.textContent = String(n);
        }
        var btn = el("button", {
          type: "button",
          class: "stepper__btn",
          "aria-current": estado === "activo" ? "step" : null
        }, [circulo, el("span", { class: "stepper__label", text: STEP_TITULOS[n - 1] })]);
        if (n < state.paso) {
          btn.classList.add("is-done");
          btn.addEventListener("click", function () {
            state.paso = n;
            render();
          });
        } else {
          btn.disabled = n !== state.paso;
          if (estado === "activo") btn.classList.add("is-active");
        }
        ol.appendChild(el("li", { class: "stepper__item", "aria-current": estado === "activo" ? "step" : null }, [btn]));
      })(i);
    }
    /* Proporción exacta: el paso activo cuenta como completado.
       Ej.: paso 3 de 4 → 75%. Revisión y confirmación → 100%. */
    var pasoProgreso = Math.min(state.paso, TOTAL_PASOS);
    var progreso = pasoProgreso / TOTAL_PASOS;
    refs.progress.style.width = (progreso * 100) + "%";
  }

  function renderChips() {
    var cont = refs.chips;
    cont.textContent = "";
    var chips = [];

    if (state.sucursal) {
      var s = sucursalPorId(state.sucursal);
      if (s) chips.push(chip("Sucursal: " + s.nombre, "Quitar sucursal", function () {
        state.fecha = null; state.hora = null;
        resetSelecciones(1); state.paso = 1; render();
      }));
    }
    if (state.fecha) {
      chips.push(chip(fechaLarga(state.fecha), "Quitar fecha", function () {
        state.fecha = null; state.hora = null; state.paso = 2; render();
      }));
    }
    if (state.hora) {
      chips.push(chip("Hora: " + state.hora, "Quitar hora", function () {
        state.hora = null; state.paso = 3; render();
      }));
    }
    if (state.servicio) {
      var srv = servicioPorId(state.servicio);
      if (srv) chips.push(chip(srv.nombre, "Quitar servicio", function () {
        state.servicio = null; state.paso = 4; render();
      }));
    }
    if (!chips.length) {
      cont.appendChild(el("p", { class: "chips__empty", text: "Todavía no elegiste nada: empezá por la sucursal." }));
    } else {
      chips.forEach(function (c) { cont.appendChild(c); });
    }

    function chip(texto, etiqueta, onQuitar) {
      return el("span", { class: "chip" }, [
        el("span", { class: "chip__text", text: texto }),
        el("button", {
          type: "button",
          class: "chip__remove",
          "aria-label": etiqueta,
          click: onQuitar
        }, [el("span", { "aria-hidden": "true", text: "×" })])
      ]);
    }
  }

  /* ============================== PASO 1: SUCURSAL ============================== */

  function renderSucursal() {
    var cont = refs.step1;
    cont.textContent = "";
    cont.appendChild(el("h2", { class: "step__title", id: "step-1-title", text: "Elegí tu sucursal" }));

    var grid = el("div", { class: "branch-grid", role: "radiogroup", "aria-label": "Sucursales disponibles" });
    DATA.sucursales.forEach(function (s) {
      var input = el("input", {
        type: "radio", name: "sucursal", id: "suc-" + s.id, value: s.id,
        class: "visually-hidden"
      });
      input.checked = state.sucursal === s.id;
      input.addEventListener("change", function () {
        if (state.sucursal !== s.id) { state.sucursal = s.id; resetSelecciones(2); }
        guardarEstado(); renderPaso();
      });
      var card = el("label", { class: "branch-card" + (state.sucursal === s.id ? " is-selected" : ""), for: "suc-" + s.id }, [
        input,
        el("span", { class: "branch-card__radio", "aria-hidden": "true" }),
        el("span", { class: "branch-card__body" }, [
          el("span", { class: "branch-card__name", text: s.nombre }),
          el("span", { class: "branch-card__meta" }, [
            el("span", { class: "branch-card__dir", text: s.direccion }),
            el("span", { class: "branch-card__horario tnum", text: s.dias || s.horario })
          ])
        ])
      ]);
      grid.appendChild(card);
    });
    cont.appendChild(grid);
  }

  /* ============================== PASO 2: CALENDARIO ============================== */

  function renderCalendario() {
    var cont = refs.step2;
    cont.textContent = "";
    cont.appendChild(el("h2", { class: "step__title", id: "step-2-title", text: "Elegí el día" }));

    var partes = state.mes.split("-");
    var anio = Number(partes[0]);
    var mesIdx = Number(partes[1]) - 1;

    var mesActual = keyFecha(hoy()).slice(0, 7);
    var limite = new Date(hoy());
    limite.setMonth(limite.getMonth() + Number(DATA.disponibilidad.mesesAdelante));
    var mesLimite = keyFecha(limite).slice(0, 7);

    // --- Barra superior: < Mes de Año > ---
    var barra = el("div", { class: "cal-bar" });
    var btnPrev = el("button", {
      type: "button", class: "cal-nav", "aria-label": "Mes anterior",
      html: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    });
    if (state.mes <= mesActual) btnPrev.disabled = true;
    else btnPrev.addEventListener("click", function () { moverMes(-1); });

    var btnNext = el("button", {
      type: "button", class: "cal-nav", "aria-label": "Mes siguiente",
      html: '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7.5 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    });
    if (state.mes >= mesLimite) btnNext.disabled = true;
    else btnNext.addEventListener("click", function () { moverMes(1); });

    barra.appendChild(btnPrev);
    barra.appendChild(el("p", { class: "cal-bar__label", "aria-live": "polite",
      text: MESES[mesIdx] + " de " + anio }));
    barra.appendChild(btnNext);
    cont.appendChild(barra);

    // --- Cuadrícula ---
    var grid = el("div", { class: "cal-grid", role: "grid", "aria-label": "Días de " + MESES[mesIdx] + " de " + anio });
    DIAS_SEMANA.forEach(function (d) {
      grid.appendChild(el("span", { class: "cal-head tnum", role: "columnheader", text: d }));
    });

    var primero = new Date(anio, mesIdx, 1);
    var offset = (primero.getDay() + 6) % 7; // lunes = 0
    var diasMes = new Date(anio, mesIdx + 1, 0).getDate();

    for (var v = 0; v < offset; v++) grid.appendChild(el("span", { class: "cal-cell cal-cell--void", "aria-hidden": "true" }));

    for (var dNum = 1; dNum <= diasMes; dNum++) {
      (function (d) {
        var key = anio + "-" + pad2(mesIdx + 1) + "-" + pad2(d);
        var abierto = diaAbierto(key) && !!state.sucursal;
        var conCupos = state.sucursal ? diaConCupos(state.sucursal, key) : false;
        var seleccionado = state.fecha === key;

        // Motivo visible en title/aria-label para los días no disponibles
        var motivo = null;
        if (!abierto) {
          if (esPasado(key)) motivo = DATA.textos.calendario.motivoPasado;
          else motivo = motivoCerrado(state.sucursal, key) || "No disponible";
        }
        var etiquetaDia = fechaLarga(key) +
          (abierto
            ? (conCupos ? ", con horarios disponibles" : ", sin horarios disponibles")
            : ", " + motivo);

        var btn = el("button", {
          type: "button",
          class: "cal-day tnum" + (seleccionado ? " is-selected" : "") + (!abierto ? " is-off" : "") + (conCupos ? " has-cupos" : ""),
          title: etiquetaDia,
          "aria-label": etiquetaDia,
          "aria-pressed": seleccionado ? "true" : "false"
        }, [
          el("span", { class: "cal-day__num", text: String(d) }),
          el("span", { class: "cal-day__dot", "aria-hidden": "true" })
        ]);

        if (!abierto) {
          btn.disabled = true;
        } else {
          btn.addEventListener("click", function () {
            state.fecha = key;
            state.hora = null; // el horario depende del día
            guardarEstado();
            renderPaso();
          });
        }
        grid.appendChild(el("span", { class: "cal-cell", role: "gridcell" }, [btn]));
      })(dNum);
    }
    cont.appendChild(grid);

    // --- Leyenda + nota sobre duración de bloques ---
    var leg = DATA.textos.leyenda;
    cont.appendChild(el("div", { class: "legend-row" }, [
      el("p", { class: "legend" }, [
        el("span", { class: "legend__dot legend__dot--ok", "aria-hidden": "true" }),
        el("span", { text: leg.ok }),
        el("span", { class: "legend__sep", "aria-hidden": "true" }),
        el("span", { class: "legend__dot legend__dot--off", "aria-hidden": "true" }),
        el("span", { text: leg.ocupado }),
        el("span", { class: "legend__sep", "aria-hidden": "true" }),
        el("span", { class: "legend__dot legend__dot--closed", "aria-hidden": "true" }),
        el("span", { text: leg.cerrado })
      ]),
      el("p", { class: "legend legend--note tnum", text: leg.bloques })
    ]));

    if (!state.sucursal) {
      cont.appendChild(el("p", { class: "step__hint", text: "Volvé al paso 1 y elegí una sucursal para ver la disponibilidad." }));
    } else {
      // Atajo: salta al primer día hábil con cupos desde hoy
      cont.appendChild(el("button", {
        type: "button",
        class: "btn btn--ghost btn--sm cal-next",
        click: irProximoDisponible
      }, [document.createTextNode(DATA.textos.calendario.proximoDisponible)]));
    }

    function moverMes(delta) {
      var d = new Date(anio, mesIdx + delta, 1);
      state.mes = d.getFullYear() + "-" + pad2(d.getMonth() + 1);
      guardarEstado();
      renderPaso();
    }
  }

  /* ============================== PASO 3: HORARIOS ============================== */

  function renderHorarios() {
    var cont = refs.step3;
    cont.textContent = "";
    cont.appendChild(el("h2", { class: "step__title", id: "step-3-title", text: "Elegí tu horario" }));

    if (!state.fecha) {
      cont.appendChild(el("p", { class: "step__hint", text: "Elegí primero un día en el calendario." }));
      return;
    }

    var totalLibres = 0;
    var srv = servicioPorId(state.servicio);

    // Duración del servicio elegido, visible mientras se elige la hora
    if (srv) {
      cont.appendChild(el("p", {
        class: "step__hint tnum",
        text: DATA.textos.horarios.duracion.replace("{duracion}", duracionTexto(srv.duracionMin))
      }));
    }

    // Recorta las franjas al rango real de la sucursal elegida
    var rangoSucursal = state.sucursal ? horarioSucursal(state.sucursal) : null;

    DATA.franjas.forEach(function (f) {
      var horarios = horariosDeFranja(f).filter(function (h) {
        if (!rangoSucursal) return true;
        var m = minutos(h);
        return m >= minutos(rangoSucursal.desde) && m < minutos(rangoSucursal.hasta);
      });
      if (!horarios.length) return;
      var libres = 0;
      var btns = [];
      horarios.forEach(function (h) {
        var ocupado = estaOcupado(state.sucursal, state.fecha, h);
        var pasado = horaYaPaso(state.fecha, h);
        var libre = !ocupado && !pasado;
        if (libre) { libres++; totalLibres++; }
        var btn = el("button", {
          type: "button",
          class: "slot tnum" + (state.hora === h ? " is-active" : "") + (!libre ? " is-off" : ""),
          "aria-pressed": state.hora === h ? "true" : "false",
          "aria-label": h + (libre ? ", disponible" : ", ocupado o ya pasó")
        }, [el("span", { text: h })]);
        if (libre) {
          btn.addEventListener("click", function () {
            state.hora = h;
            guardarEstado();
            renderPaso();
          });
        } else {
          btn.disabled = true;
        }
        btns.push(btn);
      });

      var head = el("div", { class: "band__head" }, [
        el("h3", { class: "band__title" }, [
          el("span", { class: "band__icon", "aria-hidden": "true", text: f.icono }),
          el("span", { text: f.titulo })
        ]),
        el("span", { class: "band__count tnum", "aria-label": libres + " horarios disponibles", text: libres + " disponibles" })
      ]);
      var grid = el("div", { class: "band__grid" }, btns);
      cont.appendChild(el("section", { class: "band", "aria-label": "Horarios de la " + f.titulo.toLowerCase() }, [head, grid]));
    });

    var leg = DATA.textos.leyenda;
    cont.appendChild(el("p", { class: "legend" }, [
      el("span", { class: "legend__dot legend__dot--ok", "aria-hidden": "true" }),
      el("span", { text: leg.ok }),
      el("span", { class: "legend__sep", "aria-hidden": "true" }),
      el("span", { class: "legend__dot legend__dot--off", "aria-hidden": "true" }),
      el("span", { text: leg.ocupado })
    ]));
    cont.appendChild(el("p", { class: "legend legend--note tnum", text: leg.bloques }));

    if (totalLibres === 0) {
      cont.appendChild(el("p", { class: "step__hint", text: "No queda ningún horario libre este día. Probá otra fecha en el calendario." }));
    }
  }

  /* ============================== PASO 4: DATOS + RESUMEN ============================== */

  function renderDatos() {
    var cont = refs.step4;
    cont.textContent = "";
    cont.appendChild(el("h2", { class: "step__title", id: "step-4-title", text: "Tus datos" }));

    var form = el("form", { class: "form", novalidate: "novalidate", id: "booking-form" });
    form.addEventListener("submit", function (e) { e.preventDefault(); avanzar(); });

    // --- Fila 1: nombre + teléfono (2 col) ---
    var fila1 = el("div", { class: "form__row" }, [
      campoTexto({
        id: "f-nombre", label: "Nombre completo", tipo: "text", valor: state.nombre,
        placeholder: "Ej. Ana Torres", maxlength: 60,
        hint: null, errorId: "err-nombre"
      }),
      campoTexto({
        id: "f-telefono", label: "WhatsApp / Teléfono", tipo: "tel", valor: state.telefono,
        placeholder: "Ej. 55 1234 5678", maxlength: 20,
        hint: "Con característica. Ahí recibimos la confirmación.", errorId: "err-telefono"
      })
    ]);
    form.appendChild(fila1);

    // --- Servicio: control propio segmentado (radios reales ocultos) ---
    var fs = el("fieldset", { class: "field field--full", "aria-describedby": "servicio-hint" });
    fs.appendChild(el("legend", { class: "field__label", text: "Servicio / Motivo de la cita" }));
    var opts = el("div", { class: "service-list", role: "presentation" });
    DATA.servicios.forEach(function (s) {
      var input = el("input", { type: "radio", name: "servicio", id: "srv-" + s.id, value: s.id, class: "visually-hidden" });
      input.checked = state.servicio === s.id;
      input.addEventListener("change", function () {
        state.servicio = s.id;
        guardarEstado();
        renderPaso();
      });
      opts.appendChild(el("label", {
        class: "service-opt" + (state.servicio === s.id ? " is-selected" : ""),
        for: "srv-" + s.id
      }, [
        input,
        el("span", { class: "service-opt__name", text: s.nombre }),
        el("span", { class: "service-opt__meta tnum", text: duracionTexto(s.duracionMin) + " · desde " + formatMoney(s.precioDesde) })
      ]));
    });
    fs.appendChild(opts);
    fs.appendChild(el("p", { class: "field__hint tnum", id: "servicio-hint", text: hintServicio() }));
    fs.appendChild(el("p", { class: "field-error", id: "err-servicio" }));
    form.appendChild(fs);

    // --- Nota adicional ---
    var notaWrap = el("div", { class: "field field--full" });
    notaWrap.appendChild(el("label", { class: "field__label", for: "f-nota", text: "Nota adicional (opcional)" }));
    var nota = el("textarea", {
      id: "f-nota", class: "input input--area", rows: "3", maxlength: "300",
      placeholder: "Ej. Prefiero rebordear la barba con navaja."
    });
    nota.value = state.nota;
    nota.addEventListener("input", function () {
      state.nota = nota.value;
      guardarEstado();
    });
    notaWrap.appendChild(nota);
    form.appendChild(notaWrap);

    // --- Checkbox de aceptación ---
    var aceptaWrap = el("div", { class: "field field--full field--check" });
    var chk = el("input", { type: "checkbox", id: "f-acepta", class: "visually-hidden" });
    chk.checked = state.acepta;
    chk.addEventListener("change", function () {
      state.acepta = chk.checked;
      setError("err-acepta", "");
      guardarEstado();
    });
    aceptaWrap.appendChild(el("label", { class: "check" + (state.acepta ? " is-checked" : ""), for: "f-acepta" }, [
      chk,
      el("span", { class: "check__box", "aria-hidden": "true", html:
        '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' }),
      el("span", { class: "check__text", text: "Confirmo mis datos y acepto recibir la confirmación por WhatsApp." })
    ]));
    aceptaWrap.appendChild(el("p", { class: "field-error", id: "err-acepta" }));
    form.appendChild(aceptaWrap);

    form.appendChild(el("p", { class: "form__notice", text: DATA.textos.avisoPrivacidad }));
    cont.appendChild(form);

    /* ---------- helpers locales ---------- */

    function campoTexto(cfg) {
      var wrap = el("div", { class: "field" });
      wrap.appendChild(el("label", { class: "field__label", for: cfg.id, text: cfg.label }));
      var input = el("input", {
        id: cfg.id, type: cfg.tipo, class: "input",
        placeholder: cfg.placeholder || "", maxlength: cfg.maxlength,
        "aria-describedby": (cfg.hint ? cfg.id + "-hint " : "") + cfg.errorId,
        autocomplete: cfg.tipo === "tel" ? "tel" : "name"
      });
      input.value = cfg.valor;
      input.addEventListener("input", function () {
        state[cfg.id === "f-nombre" ? "nombre" : "telefono"] = input.value;
        setError(cfg.errorId, "");
        guardarEstado();
      });
      wrap.appendChild(input);
      if (cfg.hint) wrap.appendChild(el("p", { class: "field__hint", id: cfg.id + "-hint", text: cfg.hint }));
      wrap.appendChild(el("p", { class: "field-error", id: cfg.errorId, role: "alert" }));
      return wrap;
    }

    function hintServicio() {
      var s = servicioPorId(state.servicio);
      if (s) return "Duración estimada: " + duracionTexto(s.duracionMin) + " · Desde " + formatMoney(s.precioDesde);
      var max = 0, precio = Infinity;
      DATA.servicios.forEach(function (x) {
        max = Math.max(max, x.duracionMin);
        precio = Math.min(precio, x.precioDesde);
      });
      return "Duración estimada: entre 30 y " + duracionTexto(max) + " · Desde " + formatMoney(precio);
    }
  }

  /* ============================== PASO 5: COMPROBANTE ============================== */

  /** Filas del resumen (compartido entre el comprobante y la confirmación). */
  function filasReserva() {
    var s = sucursalPorId(state.sucursal);
    var srv = servicioPorId(state.servicio);
    return [
      ["Sucursal", (s ? s.nombre : "—"), (s ? s.direccion : "")],
      ["Servicio", srv ? srv.nombre : "—", ""],
      ["Fecha", state.fecha ? fechaLarga(state.fecha) : "—", ""],
      ["Horario", state.hora || "—", ""],
      ["Duración", srv ? duracionTexto(srv.duracionMin) : "—", ""],
      ["Precio orientativo", srv ? formatMoney(srv.precioDesde) : "—", ""],
      ["Nombre", state.nombre.trim() || "—", ""],
      ["Teléfono", state.telefono.trim() || "—", ""],
      ["Nota", state.nota.trim() || "Sin nota", ""]
    ];
  }

  /** <dl> con el comprobante de la reserva. */
  function listaReserva() {
    var dl = el("dl", { class: "summary summary--review", "aria-label": "Comprobante de la reserva" });
    filasReserva().forEach(function (f) {
      var dd = el("dd", { class: "summary__desc" + (f[0] === "Horario" || f[0] === "Duración" || f[0] === "Precio orientativo" || f[0] === "Teléfono" ? " tnum" : "") },
        [document.createTextNode(f[1])]);
      if (f[2]) {
        dd.appendChild(el("span", { class: "summary__sub", text: f[2] }));
      }
      dl.appendChild(el("div", { class: "summary__row" + (f[0] === "Precio orientativo" ? " summary__row--price" : "") }, [
        el("dt", { class: "summary__term", text: f[0] }),
        dd
      ]));
    });
    return dl;
  }

  function renderRevision() {
    var cont = refs.step5;
    cont.textContent = "";

    var comp = DATA.textos.comprobante;
    var nombre = state.nombre.trim();
    var saludo = nombre
      ? comp.saludo.replace("{nombre}", nombre)
      : comp.saludoSinNombre;
    cont.appendChild(el("p", { class: "review__eyebrow", text: comp.eyebrow }));
    cont.appendChild(el("h2", { class: "review__title", id: "step-5-title", text: saludo }));

    // Resumen / comprobante
    cont.appendChild(listaReserva());

    // Aviso: los datos no se guardan en ningún servidor
    cont.appendChild(el("p", { class: "review__aviso", text: comp.aviso }));

    // Acciones: WhatsApp (principal) · Editar datos · Reiniciar reserva
    var acciones = el("div", { class: "review__actions" });
    acciones.appendChild(el("button", {
      type: "button",
      class: "btn btn--primary",
      click: enviarYConfirmar
    }, [document.createTextNode(DATA.textos.botones.enviar)]));
    acciones.appendChild(el("button", {
      type: "button",
      class: "btn btn--ghost",
      click: function () { state.paso = TOTAL_PASOS; guardarEstado(); render(); }
    }, [document.createTextNode(DATA.textos.botones.editar)]));
    acciones.appendChild(el("button", {
      type: "button",
      class: "review__reset",
      click: resetReserva
    }, [document.createTextNode(DATA.textos.botones.reiniciar)]));
    cont.appendChild(acciones);
  }

  /* ============================== VALIDACIÓN ============================== */

  function setError(id, mensaje) {
    var nodo = $(id);
    if (!nodo) return;
    nodo.textContent = mensaje;
  }

  function validarFormulario() {
    var ok = true;

    var nombre = state.nombre.trim();
    if (nombre.length < 3 || !/[a-zA-ZÀ-ÿ\u00f1\u00d1]/.test(nombre)) {
      setError("err-nombre", "Escribí tu nombre completo (mínimo 3 letras).");
      ok = false;
    } else setError("err-nombre", "");

    var tel = state.telefono.trim();
    if (!/^[+]?[0-9\s()\-]{8,16}$/.test(tel)) {
      setError("err-telefono", "Escribí un teléfono válido (8 a 16 dígitos, puede incluir + y espacios).");
      ok = false;
    } else setError("err-telefono", "");

    if (!state.servicio) {
      setError("err-servicio", "Elegí un servicio para tu cita.");
      ok = false;
    } else setError("err-servicio", "");

    if (!state.acepta) {
      setError("err-acepta", "Necesitamos tu confirmación para continuar.");
      ok = false;
    } else setError("err-acepta", "");

    return ok;
  }

  /* ============================== WHATSAPP ============================== */

  function construirMensaje() {
    var s = sucursalPorId(state.sucursal);
    var srv = servicioPorId(state.servicio);
    var lineas = DATA.textos.mensajeWhatsapp.map(function (linea) {
      return linea
        .replace("{marca}", DATA.marca.nombre)
        .replace("{sucursal}", s ? s.nombre : "")
        .replace("{fecha}", state.fecha ? fechaLarga(state.fecha) : "")
        .replace("{hora}", state.hora || "")
        .replace("{servicio}", srv ? srv.nombre : "")
        .replace("{duracion}", srv ? duracionTexto(srv.duracionMin) : "")
        .replace("{precio}", srv ? formatMoney(srv.precioDesde) : "")
        .replace("{nombre}", state.nombre.trim())
        .replace("{telefono}", state.telefono.trim())
        .replace("{nota}", state.nota.trim() || "Sin nota");
    });
    return lineas.join("\n");
  }

  function enlaceWhatsapp() {
    var numero = String(DATA.numeroWhatsapp).replace(/[^0-9]/g, "");
    return "https://wa.me/" + numero + "?text=" + encodeURIComponent(construirMensaje());
  }

  function intentarEnviar() {
    if (!validarFormulario()) {
      refs.status.textContent = "Revisá los campos marcados en rojo.";
      var primerError = document.querySelector(".field-error:not(:empty)");
      if (primerError) primerError.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    refs.status.textContent = "Abriendo WhatsApp…";
    window.open(enlaceWhatsapp(), "_blank", "noopener");
  }

  /** Abre WhatsApp y pasa a la pantalla de confirmación "¡Listo!". */
  function enviarYConfirmar() {
    intentarEnviar();
    state.paso = PASO_CONFIRMADO;
    guardarEstado();
    render();
  }

  /* ---------- Pantalla de confirmación + descarga .ics (sin servidor) ---------- */

  /** "2026-12-01" + "09:30" → "20261201T093000" (hora local flotante). */
  function stampICS(fechaKey, hhmm) {
    var p = fechaKey.split("-");
    var hm = hhmm.split(":");
    return p[0] + p[1] + p[2] + "T" + hm[0] + hm[1] + "00";
  }

  /** Escapa los caracteres especiales del formato iCalendar. */
  function escaparICS(texto) {
    return String(texto)
      .replace(/\\/g, "\\\\")
      .replace(/([,;])/g, "\\$1")
      .replace(/\n/g, "\\n");
  }

  function descargarICS() {
    var s = sucursalPorId(state.sucursal);
    var srv = servicioPorId(state.servicio);
    if (!s || !state.fecha || !state.hora) return;

    var dur = srv ? (Number(srv.duracionMin) || 30) : 30;
    var minFin = minutos(state.hora) + dur;
    var horaFin = pad2(Math.floor(minFin / 60) % 24) + ":" + pad2(minFin % 60);
    var ahoraP = partesBA();

    var lineas = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Estilo y Navaja//Reserva web//ES",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + state.fecha + "T" + state.hora.replace(":", "") + "-" + state.sucursal + "@estiloynavaja",
      "DTSTAMP:" + stampICS(ahoraP.year + "-" + ahoraP.month + "-" + ahoraP.day, ahoraP.hour + ":" + ahoraP.minute),
      "DTSTART:" + stampICS(state.fecha, state.hora),
      "DTEND:" + stampICS(state.fecha, horaFin),
      "SUMMARY:" + escaparICS((srv ? srv.nombre + " · " : "") + DATA.marca.nombre),
      "LOCATION:" + escaparICS(s.nombre + ", " + s.direccion),
      "DESCRIPTION:" + escaparICS(construirMensaje()),
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    try {
      var blob = new Blob([lineas.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = el("a", { href: url, download: "reserva-estilo-navaja.ics" });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      refs.status.textContent = "Cita descargada como .ics.";
    } catch (e) {
      refs.status.textContent = "No se pudo generar el archivo de calendario.";
    }
  }

  /* ============================== PASO 6: CONFIRMACIÓN ============================== */

  function renderConfirmacion() {
    var cont = refs.step6;
    cont.textContent = "";

    var c = DATA.textos.confirmacion;
    var nombre = state.nombre.trim();

    cont.appendChild(el("p", { class: "review__eyebrow", text: c.eyebrow }));
    cont.appendChild(el("h2", {
      class: "review__title", id: "step-6-title",
      text: nombre ? c.titulo.replace("{nombre}", nombre) : c.tituloSinNombre
    }));
    cont.appendChild(el("p", { class: "review__aviso", text: c.texto }));
    cont.appendChild(listaReserva());

    var acciones = el("div", { class: "review__actions" });
    acciones.appendChild(el("button", {
      type: "button",
      class: "btn btn--primary",
      "aria-label": "Descargar la cita como archivo de calendario (.ics)",
      click: descargarICS
    }, [document.createTextNode(DATA.textos.botones.descargarIcs)]));
    acciones.appendChild(el("button", {
      type: "button",
      class: "btn btn--ghost",
      click: function () {
        resetReserva();
        var t = $("top");
        if (t && t.scrollIntoView) t.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, [document.createTextNode(DATA.textos.botones.volverInicio)]));
    cont.appendChild(acciones);

    cont.appendChild(el("p", { class: "legend", text: c.nota }));
  }

  /* ============================== NAVEGACIÓN DEL FLUJO ============================== */

  function pasoCompleto(n) {
    if (n === 1) return !!state.sucursal;
    if (n === 2) return !!state.fecha && diaAbierto(state.fecha);
    if (n === 3) return !!state.hora;
    if (n === TOTAL_PASOS) return validarFormulario();
    return true;
  }

  function etiquetaBotonPrincipal() {
    if (state.paso === PASO_REVISION) return DATA.textos.botones.enviar;
    if (state.paso === TOTAL_PASOS) return DATA.textos.botones.revisar;
    return DATA.textos.botones.continuar;
  }

  function textoEstado() {
    if (state.paso === PASO_CONFIRMADO) return "";
    var t = DATA.textos.ayuda;
    return pasoCompleto(state.paso) ? t.listas[state.paso] : t[state.paso];
  }

  function avanzar() {
    if (state.paso === PASO_REVISION) { enviarYConfirmar(); return; }
    if (state.paso === TOTAL_PASOS) {
      if (!validarFormulario()) {
        refs.status.textContent = "Revisá los campos marcados en rojo.";
        var primerError = document.querySelector(".field-error:not(:empty)");
        if (primerError) primerError.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      if (!state.fecha || !state.hora) {
        state.paso = 2;
        guardarEstado();
        render();
        return;
      }
      state.paso = PASO_REVISION;
      guardarEstado();
      render();
      return;
    }
    if (!pasoCompleto(state.paso)) {
      refs.status.textContent = textoEstado();
      return;
    }
    state.paso += 1;
    guardarEstado();
    render();
  }

  function retroceder() {
    if (state.paso <= 1) return;
    state.paso -= 1;
    guardarEstado();
    render();
  }

  /* ============================== RENDER PRINCIPAL ============================== */

  function renderPaso() {
    renderSucursal();
    renderCalendario();
    renderHorarios();
    renderDatos();
    renderRevision();
    renderConfirmacion();
    refs.steps.forEach(function (sec, i) {
      sec.hidden = i + 1 !== state.paso;
    });
  }

  function render() {
    renderStepper();
    renderChips();
    renderPaso();

    // En la pantalla de confirmación la barra inferior no aplica
    refs.navbar.style.display = state.paso === PASO_CONFIRMADO ? "none" : "";
    refs.back.disabled = state.paso === 1;
    var etiqueta = etiquetaBotonPrincipal();
    refs.next.textContent = "";
    refs.next.appendChild(document.createTextNode(etiqueta));
    refs.next.appendChild(el("span", { "aria-hidden": "true", text: state.paso === TOTAL_PASOS || state.paso === PASO_REVISION ? "" : " →" }));
    refs.status.textContent = textoEstado();
  }

  /* ============================== SECCIONES DE LA PÁGINA ============================== */

  function aplicarFoto(img, url, alt) {
    if (!img) return;
    if (alt) img.alt = alt;
    if (url) {
      img.src = url;
      img.style.display = "";
      if (img.parentElement) img.parentElement.classList.remove("photo--fallback");
    } else {
      img.removeAttribute("src");
      img.style.display = "none";
      if (img.parentElement) img.parentElement.classList.add("photo--fallback");
    }
  }

  function renderHero() {
    var t = DATA.textos.hero;

    aplicarFoto($("hero-img"), DATA.fotos.hero, t.fotoAlt);

    var eyebrow = $("hero-eyebrow");
    if (eyebrow) eyebrow.textContent = t.eyebrow;
    var tA = $("hero-titulo-a");
    if (tA) tA.textContent = t.tituloA;
    var tB = $("hero-titulo-b");
    if (tB) tB.textContent = t.tituloB;
    var p = $("hero-parrafo");
    if (p) p.textContent = t.parrafo;
    var rating = $("hero-rating");
    if (rating) rating.textContent = t.rating;
    var expLbl = $("hero-exp-label");
    if (expLbl) expLbl.textContent = t.experienciaEtiqueta;
    var expTxt = $("hero-exp-texto");
    if (expTxt) expTxt.textContent = t.experienciaTexto;

    // Botón WhatsApp del hero
    var wa = $("hero-wa");
    if (wa) {
      var numero = String(DATA.numeroWhatsapp).replace(/[^0-9]/g, "");
      wa.href = "https://wa.me/" + numero + "?text=" + encodeURIComponent(t.whatsappMensaje);
    }

    // Insignia "Hoy abierto · HH:MM–HH:MM": DINÁMICA — se calcula con el día
    // actual (zona America/Argentina/Buenos_Aires) y el horario de la
    // sucursal destacada en el hero (DATA.sucursalHero, editable en data.js).
    var st = $("hero-status");
    if (st) {
      var hid = sucursalPorId(DATA.sucursalHero) ? DATA.sucursalHero : DATA.sucursales[0].id;
      var hs = horarioSucursal(hid);
      var dow = hoy().getDay();
      var cerradoHoy = hs.diasAbierto.indexOf(dow) === -1;
      st.textContent = cerradoHoy
        ? t.estadoCerrado
        : t.estadoAbierto.replace("{horario}", hs.desde + "–" + hs.hasta);
    }

    // Microcopy de los minis del hero (editable en data.js → textos.hero.minis)
    (t.minis || []).forEach(function (m, i) {
      var ti = $("hero-mini-" + (i + 1) + "-titulo");
      var tx = $("hero-mini-" + (i + 1) + "-texto");
      if (ti) ti.textContent = m.titulo;
      if (tx) tx.textContent = m.texto;
    });
  }

  function renderServicios() {
    var cont = $("servicios-list");
    if (!cont) return;
    cont.textContent = "";

    aplicarFoto($("serv-img"), DATA.fotos.servicios, "Detalle de barbería: herramientas y sillón");

    var t = DATA.textos.serviciosSeccion;
    var badge = $("serv-badge-titulo");
    if (badge) badge.textContent = t.badgeTitulo;
    var badgeSub = $("serv-badge-sub");
    if (badgeSub) badgeSub.textContent = t.badgeSub;
    var firmaT = $("serv-firma-titulo");
    if (firmaT) firmaT.textContent = t.firmaTitulo;
    var firmaTxt = $("serv-firma-texto");
    if (firmaTxt) firmaTxt.textContent = t.firmaTexto;

    DATA.servicios.forEach(function (s) {
      cont.appendChild(el("article", { class: "svc-card" }, [
        el("div", { class: "svc-card__info" }, [
          el("h3", { class: "svc-card__nombre", text: s.nombre }),
          el("p", { class: "svc-card__desc", text: s.desc || "" })
        ]),
        el("div", { class: "svc-card__meta" }, [
          el("span", { class: "svc-card__precio tnum", text: formatMoney(s.precioDesde) }),
          el("span", { class: "svc-card__dur tnum", text: duracionTexto(s.duracionMin) }),
          el("button", {
            type: "button",
            class: "btn btn--ghost btn--sm svc-card__btn",
            "aria-label": "Reservar " + s.nombre,
            click: function () { agendarServicio(s.id); }
          }, [document.createTextNode(t.btnReservar || "Reservar este")])
        ])
      ]));
    });
  }

  function renderSucursalesGrid() {
    var cont = $("sucursales-grid");
    if (!cont) return;
    cont.textContent = "";

    var t = DATA.textos.sucursalesSeccion;

    DATA.sucursales.forEach(function (s) {
      var foto = (DATA.fotos.sucursales || {})[s.id] || "";

      var img = el("img", {
        alt: "Frente de " + s.nombre,
        loading: "lazy",
        decoding: "async",
        width: "640",
        height: "440"
      });
      if (foto) img.src = foto;
      else img.style.display = "none";

      var media = el("div", { class: "store-card__media" + (foto ? "" : " photo--fallback") }, [
        img,
        el("span", { class: "store-card__zona", text: s.zona })
      ]);

      var body = el("div", { class: "store-card__body" }, [
        el("h3", { class: "store-card__nombre", text: s.nombre }),
        el("p", { class: "store-card__dir", text: s.direccion }),
        el("p", { class: "store-card__dias tnum", text: s.dias || s.horario || "" }),
        el("p", { class: "store-card__detalle", text: s.detalle || "" })
      ]);

      var acciones = el("div", { class: "store-card__acciones" }, [
        el("button", {
          type: "button",
          class: "btn btn--primary btn--sm",
          "aria-label": "Agendar en " + s.nombre,
          click: function () { agendarSucursal(s.id); }
        }, [document.createTextNode(t.btnAgendar)]),
        el("a", {
          class: "btn btn--ghost btn--sm",
          href: urlMapaSucursal(s),
          target: "_blank",
          rel: "noopener noreferrer"
        }, [document.createTextNode(t.btnMapa)])
      ]);

      cont.appendChild(el("article", { class: "store-card" }, [media, body, acciones]));
    });
  }

  /** URL de Google Maps: usa las coordenadas (lat,lng) de data.js si existen;
      si no, hace fallback al texto de la dirección. */
  function urlMapaSucursal(s) {
    var c = s.coords;
    if (c && typeof c.lat === "number" && typeof c.lng === "number") {
      return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(c.lat + "," + c.lng);
    }
    return s.mapaUrl || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(s.direccion));
  }

  function renderFooter() {
    var f = DATA.textos.footer;

    var desc = $("footer-desc");
    if (desc) desc.textContent = DATA.marca.descripcion;

    var wa = $("footer-wa");
    if (wa) {
      var numero = String(DATA.numeroWhatsapp).replace(/[^0-9]/g, "");
      wa.href = "https://wa.me/" + numero;
      wa.rel = "noopener noreferrer";
    }

    var email = $("footer-email");
    if (email) {
      if (DATA.contactoEmail) {
        email.href = "mailto:" + DATA.contactoEmail;
        email.textContent = DATA.contactoEmail;
      } else {
        email.style.display = "none";
      }
    }

    var priv = $("footer-priv");
    if (priv) {
      priv.textContent = "";
      DATA.textos.privacidad.forEach(function (linea) {
        priv.appendChild(el("p", { text: linea }));
      });
    }

    var year = $("footer-year");
    if (year) year.textContent = String(new Date().getFullYear());
  }

  /** Preselecciona una sucursal (desde las tarjetas de #sucursales) y baja a #reserva. */
  function agendarSucursal(id) {
    var s = sucursalPorId(id);
    if (!s) return;
    if (state.sucursal !== id) {
      state.sucursal = id;
      state.fecha = null;
      state.hora = null;
    }
    if (state.paso >= PASO_REVISION) state.paso = 1;
    guardarEstado();
    render();
    scrollReserva();
  }

  /** Preselecciona un servicio (desde las tarjetas de #servicios) y baja a #reserva. */
  function agendarServicio(id) {
    if (!servicioPorId(id)) return;
    state.servicio = id;
    if (state.paso >= PASO_REVISION) state.paso = TOTAL_PASOS;
    if (!state.sucursal) state.paso = 1;
    else if (!state.fecha || !diaAbierto(state.fecha)) state.paso = 2;
    else if (!state.hora) state.paso = 3;
    else if (state.paso < TOTAL_PASOS) state.paso = TOTAL_PASOS;
    guardarEstado();
    render();
    scrollReserva();
  }

  function scrollReserva() {
    var r = $("reserva");
    if (r && r.scrollIntoView) r.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // API pública mínima: los botones "Agendar" de las tarjetas de sucursal
  window.EstiloNavaja = {
    agendarSucursal: agendarSucursal,
    agendarServicio: agendarServicio,
    reiniciar: resetReserva
  };

  /* ============================== ARRANQUE ============================== */

  function init() {
    refs = {
      stepper: $("stepper"),
      progress: $("stepper-progress-fill"),
      chips: $("chips"),
      step1: $("step-1"),
      step2: $("step-2"),
      step3: $("step-3"),
      step4: $("step-4"),
      step5: $("step-5"),
      step6: $("step-6"),
      steps: [$("step-1"), $("step-2"), $("step-3"), $("step-4"), $("step-5"), $("step-6")],
      back: $("btn-back"),
      next: $("btn-next"),
      status: $("nav-status"),
      navbar: $("navbar")
    };

    // Subtítulo desde data.js
    var sub = $("booking-subtitle");
    if (sub && DATA.textos.subtitulo) sub.textContent = DATA.textos.subtitulo;

    cargarEstado();
    refs.back.addEventListener("click", retroceder);
    refs.next.addEventListener("click", avanzar);

    // "Empezar de nuevo" en la cabecera del asistente (ítem 2)
    var empezar = $("btn-empezar-nuevo");
    if (empezar) empezar.addEventListener("click", resetReserva);

    render();

    // Secciones informativas de la página
    renderHero();
    renderServicios();
    renderSucursalesGrid();
    renderFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
