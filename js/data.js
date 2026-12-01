/* ============================================================================
   ESTILO & NAVAJA — DATOS EDITABLES
   ----------------------------------------------------------------------------
   Este archivo contiene TODA la información que puedes cambiar sin tocar
   el código de la aplicación (js/app.js).

   Reglas sencillas:
   - Cambia solo lo que está entre comillas "así" o los números.
   - No borres comas ni llaves { }.
   - Si agregas elementos a una lista, agrega una coma al final del anterior.
   ============================================================================ */

var DATA = {

  /* ---------------------------------------------------------------------------
     MARCA Y NÚMERO DE WHATSAPP
     ----------------------------------------------------------------------------
     numeroWhatsapp: código de país + número, SIN espacios, guiones ni "+".
     Ejemplos: México 52 → "5215512345678" | Colombia 57 → "573001234567"
     Este número recibe las confirmaciones de cita.
  --------------------------------------------------------------------------- */
  marca: {
    nombre: "Estilo & Navaja",
    lema: "Barbería · Citas en línea"
  },

  numeroWhatsapp: "5215512345678", // ← CAMBIA ESTE NÚMERO por el tuyo

  /* ---------------------------------------------------------------------------
     SUCURSALES
     ----------------------------------------------------------------------------
     id: interno, no repitas entre sucursales (no uses espacios).
     nombre, direccion, horario: texto libre que se muestra en la tarjeta.
  --------------------------------------------------------------------------- */
  sucursales: [
    {
      id: "centro",
      nombre: "Sucursal Centro",
      direccion: "Av. Reforma 128, Col. Centro",
      horario: "Lun a Sáb · 9:00 – 20:00"
    },
    {
      id: "norte",
      nombre: "Sucursal Norte",
      direccion: "Plaza Norte Local 14, Av. Insurgentes",
      horario: "Lun a Sáb · 10:00 – 19:00"
    }
  ],

  /* ---------------------------------------------------------------------------
     SERVICIOS / MOTIVOS DE CITA
     ----------------------------------------------------------------------------
     duracionMin: duración en minutos (número).
     precioDesde: precio de referencia en pesos (número, sin $).
     Se muestran como "Duración estimada: 45 min · Desde $350".
  --------------------------------------------------------------------------- */
  servicios: [
    { id: "corte-clasico",  nombre: "Corte clásico",        duracionMin: 45, precioDesde: 350 },
    { id: "corte-barba",    nombre: "Corte + arreglo de barba", duracionMin: 60, precioDesde: 450 },
    { id: "barba",          nombre: "Arreglo de barba",     duracionMin: 30, precioDesde: 250 },
    { id: "afeitado",       nombre: "Afeitado clásico a navaja", duracionMin: 45, precioDesde: 380 },
    { id: "corte-infantil", nombre: "Corte infantil",       duracionMin: 30, precioDesde: 280 }
  ],

  /* ---------------------------------------------------------------------------
     FRANJAS DE HORARIO (agrupación visual del paso 3)
     ----------------------------------------------------------------------------
     desde / hasta: formato "HH:MM" en 24 horas.
     Los horarios individuales se generan cada 30 min dentro de cada franja.
  --------------------------------------------------------------------------- */
  franjas: [
    { id: "manana", titulo: "Mañana", icono: "🌅", desde: "09:00", hasta: "12:00" },
    { id: "tarde",  titulo: "Tarde",  icono: "☀️", desde: "12:00", hasta: "17:00" },
    { id: "noche",  titulo: "Noche",  icono: "🌙", desde: "17:00", hasta: "20:00" }
  ],

  /* ---------------------------------------------------------------------------
     DISPONIBILIDAD
     ----------------------------------------------------------------------------
     diasCerrados: día(s) de la semana cerrados en TODAS las sucursales.
       0 = domingo, 1 = lunes … 6 = sábado. Ejemplo [0] = cerramos domingos.
     mesesAdelante: cuántos meses puede navegar el cliente en el calendario.
     ocupacion: disponibilidad simulada y determinista (misma siempre).
       tasa: 0 = todo libre · 0.5 = mitad ocupada · 1 = todo ocupado.
       Puedes dejar de usar la simulación poniendo tasa en 0.
  --------------------------------------------------------------------------- */
  disponibilidad: {
    diasCerrados: [0],   // domingo cerrado
    mesesAdelante: 3,
    ocupacion: {
      tasa: 0.38,        // 38% de los horarios aparecen ocupados (demo)
      semilla: "estilo-navaja-2024"  // cambia esto para “barajar” la demo
    }
  },

  /* ---------------------------------------------------------------------------
     TEXTOS DE LA INTERFAZ
     ----------------------------------------------------------------------------
     Mensajes de ayuda de la barra inferior y avisos legales breves.
  --------------------------------------------------------------------------- */
  textos: {
    subtitulo: "Elige sucursal, día y horario. Confirmamos por WhatsApp al instante.",
    pill1: "Validación de datos en el navegador",
    pill2: "Sin registro ni costo · Envía por WhatsApp",

    ayuda: {
      1: "Elige una sucursal para continuar",
      2: "Selecciona un día disponible en el calendario",
      3: "Elige un horario",
      4: "Completa tus datos y revisa la cita",
      listas: {
        1: "Todo listo para continuar",
        2: "Todo listo para continuar",
        3: "Todo listo para continuar",
        4: "Revisa el resumen y envía por WhatsApp"
      }
    },

    botones: {
      continuar: "Continuar",
      revisar: "Revisar cita",
      enviar: "Enviar por WhatsApp"
    },

    avisoPrivacidad: "Tus datos solo se usan para gestionar esta cita. La disponibilidad mostrada es orientativa: la hora final la confirma la barbería por WhatsApp.",

    mensajeWhatsapp: [
      "Hola, quiero agendar una cita en {marca}.",
      "Sucursal: {sucursal}",
      "Fecha: {fecha}",
      "Hora: {hora}",
      "Servicio: {servicio}",
      "Nombre: {nombre}",
      "Teléfono: {telefono}",
      "Nota: {nota}"
    ]
  }
};

/* Congelamos el objeto para evitar modificaciones accidentales desde app.js */
if (typeof Object.freeze === "function") {
  Object.freeze(DATA.marca);
  Object.freeze(DATA.sucursales.map(Object.freeze));
  Object.freeze(DATA.sucursales);
  Object.freeze(DATA.servicios.map(Object.freeze));
  Object.freeze(DATA.servicios);
  Object.freeze(DATA.franjas.map(Object.freeze));
  Object.freeze(DATA.franjas);
  Object.freeze(DATA.disponibilidad);
  Object.freeze(DATA.disponibilidad.ocupacion);
  Object.freeze(DATA.textos.ayuda);
  Object.freeze(DATA.textos.botones);
  Object.freeze(DATA.textos);
}
