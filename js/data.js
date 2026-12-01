/* ============================================================================
   ESTILO & NAVAJA — DATOS EDITABLES (TODO centralizado aquí)
   ----------------------------------------------------------------------------
   Este archivo contiene TODA la información que puedes cambiar sin tocar
   el código de la aplicación (js/app.js). No hay variables de entorno:
   la web funciona igual en Cloudflare Pages y en GitHub Pages.

   Reglas sencillas para no-programadores:
   - Cambia solo lo que está entre comillas "así" o los números.
   - No borres comas ni llaves { }.
   - Si agregas elementos a una lista, agrega una coma al final del anterior.
   ============================================================================ */

var DATA = {

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — MARCA
  --------------------------------------------------------------------------- */
  marca: {
    nombre: "Estilo & Navaja",
    lema: "Barbería · Estilo",
    iniciales: "E&N",
    descripcion: "Barbería clásica con terminado moderno: cortes precisos, barba con toalla caliente y atención 100% personalizada."
  },

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — CONTACTO
     numeroWhatsapp: código de país + número, SIN espacios, guiones ni "+".
     Ejemplos: México 52 → "5215512345678" | Argentina 54 → "5491155501234"
  --------------------------------------------------------------------------- */
  numeroWhatsapp: "5491155501234",   // ← CAMBIA ESTE NÚMERO por el tuyo
  contactoEmail: "citas@estiloynavaja.com", // ← pon "" para ocultar el email

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — SUCURSAL DESTACADA EN EL HERO
     La insignia "Hoy abierto · 09:00–20:00" del hero se calcula dinámicamente
     con el horario de ESTA sucursal y el día actual, calculado en la zona
     America/Argentina/Buenos_Aires (no depende del reloj del dispositivo).
  --------------------------------------------------------------------------- */
  sucursalHero: "centro",

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — FOTOS
     Son URLs externas (podés usar las de tu barbería o de Unsplash).
     Si dejás una URL vacía "" la sección muestra un fondo elegante en CSS,
     sin romper nada.
  --------------------------------------------------------------------------- */
  fotos: {
    hero: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=920&h=1080&fit=crop&q=80&auto=format",
    servicios: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=720&h=880&fit=crop&q=80&auto=format",
    sucursales: {
      centro: "https://images.pexels.com/photos/18702143/pexels-photo-18702143.jpeg?auto=compress&cs=tinysrgb&w=640&h=440&fit=crop",
      norte:  "https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?w=640&h=440&fit=crop&q=80&auto=format",
      oeste:  "https://images.pexels.com/photos/9992819/pexels-photo-9992819.jpeg?auto=compress&cs=tinysrgb&w=640&h=440&fit=crop"
    }
  },

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — SUCURSALES
     id: interno, sin espacios y sin repetir.
     zona: etiqueta corta de la esquina de la foto (ej. "CABA").
     dias: texto de días y horarios que se muestra en la tarjeta.
     detalle: dato operativo (sillones, barberos, disponibilidad).
     mapaUrl: enlace de Google Maps que abre "Ver mapa".
  --------------------------------------------------------------------------- */
  sucursales: [
    {
      id: "centro",
      nombre: "Sucursal Centro",
      zona: "CABA",
      direccion: "Av. Santa Fe 2150, CABA",
      dias: "Lun a Sáb · 9:00 – 20:00",
      detalle: "4 sillones · 2 barberos · alta disponibilidad de mañana",
      mapaUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Santa+Fe+2150+CABA",
      /* EDITA AQUÍ — horario estructurado: lo usa el calendario, el paso 3 y la
         insignia del hero. diasAbierto: 0 = domingo, 1 = lunes … 6 = sábado. */
      horario: { diasAbierto: [1, 2, 3, 4, 5, 6], desde: "09:00", hasta: "20:00" },
      /* EDITA AQUÍ — coordenadas para "Ver mapa" (Google Maps por lat,lng). */
      coords: { lat: -34.5884, lng: -58.4046 }
    },
    {
      id: "norte",
      nombre: "Sucursal Norte",
      zona: "CABA",
      direccion: "Av. Cabildo 3050, Belgrano, CABA",
      dias: "Lun a Sáb · 10:00 – 19:00",
      detalle: "3 sillones · Turnos express de 30 min al mediodía",
      mapaUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Cabildo+3050+Belgrano+CABA",
      horario: { diasAbierto: [1, 2, 3, 4, 5, 6], desde: "10:00", hasta: "19:00" },
      coords: { lat: -34.5620, lng: -58.4560 }
    },
    {
      id: "oeste",
      nombre: "Sucursal Oeste",
      zona: "CABA",
      direccion: "Av. Rivadavia 8900, Flores, CABA",
      dias: "Mar a Dom · 9:00 – 20:00",
      detalle: "5 sillones · Atención con cita y sin espera",
      mapaUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Rivadavia+8900+Flores+CABA",
      horario: { diasAbierto: [2, 3, 4, 5, 6, 0], desde: "09:00", hasta: "20:00" },
      coords: { lat: -34.6305, lng: -58.4800 }
    }
  ],

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — SERVICIOS
     duracionMin: en minutos (60 se muestra como "1 h").
     precioDesde: precio orientativo (se formatea $8.500 automáticamente).
     desc: descripción breve para la sección de servicios.
  --------------------------------------------------------------------------- */
  servicios: [
    {
      id: "corte-fade",
      nombre: "Corte clásico / Fade",
      duracionMin: 45,
      precioDesde: 8500,
      desc: "Tijera o máquina con degradé prolijo y terminado con navaja en contornos."
    },
    {
      id: "barba-caliente",
      nombre: "Barba + toalla caliente",
      duracionMin: 30,
      precioDesde: 6500,
      desc: "Perfilado a navaja, toalla caliente y aceites para cerrar la piel."
    },
    {
      id: "corte-barba-completo",
      nombre: "Corte + Barba completo",
      duracionMin: 60,
      precioDesde: 13500,
      desc: "La experiencia completa: corte a elección más arreglo de barba."
    },
    {
      id: "cejas",
      nombre: "Diseño de cejas",
      duracionMin: 30,
      precioDesde: 5000,
      desc: "Limpieza y definición con pinza y navaja, sin burning."
    },
    {
      id: "limpieza",
      nombre: "Limpieza facial / Capilar",
      duracionMin: 45,
      precioDesde: 9500,
      desc: "Exfoliación, vapor y mascarilla para cerrar el servicio."
    }
  ],

  /* ---------------------------------------------------------------------------
     FRANJAS DE HORARIO (agrupación visual del paso 3)
     desde / hasta: formato "HH:MM" en 24 horas.
     Regla de clasificación: MAÑANA = < 12:00 · TARDE = 12:00 a 18:59 ·
     NOCHE = >= 19:00. Los horarios individuales se generan cada 30 min
     dentro de cada franja.
     La insignia "Hoy abierto · HH:MM–HH:MM" del hero ya NO usa este rango:
     usa el horario estructurado de DATA.sucursalHero (ver arriba).
  --------------------------------------------------------------------------- */
  franjas: [
    { id: "manana", titulo: "Mañana", icono: "🌅", desde: "09:00", hasta: "12:00" },
    { id: "tarde",  titulo: "Tarde",  icono: "☀️", desde: "12:00", hasta: "19:00" },
    { id: "noche",  titulo: "Noche",  icono: "🌙", desde: "19:00", hasta: "20:00" }
  ],

  /* ---------------------------------------------------------------------------
     DISPONIBILIDAD
     diasCerrados: día(s) cerrados en TODAS las sucursales.
       0 = domingo, 1 = lunes … 6 = sábado. [0] = cerramos domingos.
     mesesAdelante: cuántos meses puede navegar el cliente en el calendario.
     ocupacion: disponibilidad simulada y determinista.
       tasa: 0 = todo libre · 0.5 = mitad ocupada · 1 = todo ocupado.
       CONFIRMADO: ya es determinista (hash de semilla + sucursal + fecha +
       hora en js/app.js, sin Math.random): los mismos huecos ocupados se
       mantienen entre recargas y visitas.
  --------------------------------------------------------------------------- */
  disponibilidad: {
    diasCerrados: [0],   // domingo cerrado
    mesesAdelante: 3,
    ocupacion: {
      tasa: 0.38,        // 38% de los horarios aparecen ocupados (demo)
      semilla: "estilo-navaja-2026"  // cambia esto para "barajar" la demo
    }
  },

  /* ---------------------------------------------------------------------------
     EDITA AQUÍ — TEXTOS DE LA INTERFAZ
  --------------------------------------------------------------------------- */
  textos: {
    subtitulo: "Elegí sucursal, día y horario. Confirmamos por WhatsApp al instante.",
    pill1: "Tus datos no se envían a ningún servidor",
    pill2: "Sin registro ni costo · Enviás por WhatsApp",

    /* ---- HERO ---- */
    hero: {
      eyebrow: "· AGENDADO RÁPIDO · CORTE CLÁSICO · BARBERÍA · ESTILO",
      tituloA: "Tu corte,",
      tituloB: "tu manera.",
      parrafo: "Elegí tu sucursal, el día y el horario que mejor te caigan. En dos minutos tenés tu turno listo, sin llamadas ni esperas.",
      fotoAlt: "Interior de la barbería Estilo & Navaja",
      /* EDITA AQUÍ con datos reales: texto de la insignia sobre la foto del hero
         (calificación y cantidad de cortes). Se muestra tal cual. */
      rating: "4.9 ★ · +2.800 cortes",
      /* Minis del hero (microcopy editable). Máximo 3: el HTML tiene 3 slots. */
      minis: [
        { titulo: "Presenciales", texto: "3 sucursales en CABA" },
        { titulo: "Atención", texto: "Uno a uno, con tu barbero" },
        { titulo: "Agenda", texto: "Turno listo en 2 minutos" }
      ],
      experienciaEtiqueta: "LA EXPERIENCIA",
      experienciaTexto: "Sillón listo. Barbero listo. Vos también.",
      estadoAbierto: "Hoy abierto · {horario}",
      estadoCerrado: "Hoy cerrado",
      whatsappMensaje: "Hola, quiero hacer una consulta en Estilo & Navaja."
    },

    /* ---- SECCIÓN SERVICIOS ---- */
    serviciosSeccion: {
      eyebrow: "LO QUE HACEMOS",
      titulo: "Cada detalle, bien hecho.",
      subtitulo: "Cinco servicios pensados para salir del sillón viéndote mejor que nunca, sin apuro y sin sorpresas en el precio.",
      badgeTitulo: "5 SERVICIOS",
      badgeSub: "Cortos o completos",
      btnReservar: "Reservar este",
      firmaTitulo: "NUESTRA FIRMA",
      firmaTexto: "El detalle está en el terminado."
    },

    /* ---- SECCIÓN SUCURSALES ---- */
    sucursalesSeccion: {
      eyebrow: "DÓNDE ESTAMOS",
      titulo: "Elegí tu sucursal.",
      subtitulo: "Tres sedes, el mismo estándar: sillón cómodo, barbero afilado y tu reserva lista antes de salir de casa.",
      btnAgendar: "Agendar",
      btnMapa: "Ver mapa"
    },

    /* ---- BANNER INTERMEDIO ---- */
    banner: {
      etiqueta: "RESERVA RÁPIDA",
      titulo: "Tu próximo corte empieza aquí.",
      boton: "Agendar cita"
    },

    /* ---- RESERVA: AYUDA POR PASO ---- */
    ayuda: {
      1: "Elegí una sucursal para continuar",
      2: "Seleccioná un día disponible en el calendario",
      3: "Elegí un horario",
      4: "Completá tus datos y revisá la cita",
      5: "Revisá el comprobante y enviá por WhatsApp",
      listas: {
        1: "Todo listo para continuar",
        2: "Todo listo para continuar",
        3: "Todo listo para continuar",
        4: "Todo listo: revisá el comprobante",
        5: "Revisá el comprobante y enviá por WhatsApp"
      }
    },

    botones: {
      continuar: "Continuar",
      revisar: "Revisar cita",
      enviar: "Enviar por WhatsApp",
      editar: "Editar datos",
      reiniciar: "Reiniciar reserva",
      descargarIcs: "Descargar .ics",
      volverInicio: "Volver al inicio",
      atras: "Atrás"
    },

    /* ---- CALENDARIO: motivos y atajo al próximo día disponible ---- */
    calendario: {
      proximoDisponible: "Ir al próximo día disponible",
      motivoPasado: "La fecha ya pasó",
      motivoCerrado: "Cerrado los {dia}",
      sinProximo: "No hay días disponibles en los próximos {meses} meses."
    },

    /* ---- PASO 3: nota de duración del servicio elegido ---- */
    horarios: {
      duracion: "Duración: {duracion}"
    },

    /* ---- PANTALLA DE CONFIRMACIÓN (tras enviar a WhatsApp) ---- */
    confirmacion: {
      eyebrow: "E&N · Cita registrada",
      titulo: "¡Listo, {nombre}!",
      tituloSinNombre: "¡Listo!",
      texto: "Te abrimos WhatsApp con el resumen: tocá enviar y listo. Mientras tanto, te dejamos el comprobante y podés descargar la cita a tu calendario.",
      nota: "La hora final la confirma la barbería al responder tu mensaje."
    },

    /* ---- LEYENDAS DEL CALENDARIO ---- */
    leyenda: {
      ok: "Disponible",
      ocupado: "Ocupado o ya pasó",
      cerrado: "Cerrado / no hábil",
      bloques: "Bloques de 30 min"
    },

    /* ---- COMPROBANTE / PASO FINAL ---- */
    comprobante: {
      eyebrow: "E&N · Comprobante de reserva",
      saludo: "¿Todo correcto, {nombre}?",
      saludoSinNombre: "¿Todo correcto?",
      aviso: "Los datos no se guardan en ningún servidor: todo vive en tu navegador y se envía directo al WhatsApp de la barbería."
    },

    avisoPrivacidad: "Tus datos solo se usan para gestionar esta cita. La disponibilidad mostrada es orientativa: la hora final la confirma la barbería por WhatsApp.",

    /* ---- MENSAJE DE WHATSAPP (con marcadores {así}) ---- */
    mensajeWhatsapp: [
      "Hola, quiero agendar una cita en {marca}.",
      "Sucursal: {sucursal}",
      "Fecha: {fecha}",
      "Hora: {hora}",
      "Servicio: {servicio}",
      "Duración: {duracion} · Precio orientativo: {precio}",
      "Nombre: {nombre}",
      "Teléfono: {telefono}",
      "Nota: {nota}"
    ],

    /* ---- FOOTER ---- */
    footer: {
      exploraTitulo: "EXPLORAR",
      contactoTitulo: "CONTACTO",
      revisarCita: "Revisar mi cita",
      legalTitulo: "Política de privacidad"
    },

    /* ---- MINI SECCIÓN DE PRIVACIDAD (ancla #privacidad) ---- */
    privacidad: [
      "Los datos de la reserva (nombre, teléfono, nota) se guardan únicamente en tu navegador para que puedas retomar el proceso.",
      "No usamos servidores ni bases de datos: al confirmar, la información viaja por WhatsApp directamente a la barbería.",
      "Podés borrar todo en cualquier momento con el enlace \u201cReiniciar reserva\u201d del comprobante."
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
  Object.freeze(DATA.textos.ayuda.listas);
  Object.freeze(DATA.textos.botones);
  Object.freeze(DATA.textos.calendario);
  Object.freeze(DATA.textos.horarios);
  Object.freeze(DATA.textos.confirmacion);
  Object.freeze(DATA.textos.leyenda);
  Object.freeze(DATA.textos.comprobante);
  Object.freeze(DATA.textos);
}
