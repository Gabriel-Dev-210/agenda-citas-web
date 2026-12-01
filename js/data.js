/* ==========================================================================
   ESTILO & NAVAJA — CONTENIDO DEL SITIO
   ==========================================================================
   Este archivo es TODO lo que el dueño del negocio necesita editar.
   Cambiá textos, precios, sucursales y el número de WhatsApp AQUÍ.
   No hace falta tocar js/app.js ni index.html para cambiar contenido.

   Reglas:
   - Número de WhatsApp: formato internacional SIN "+", espacios ni guiones.
     Ejemplo República Dominicana: +1 829 989 0970  ->  "18299890970"
   - Precios en números simples (sin puntos ni $): 8000
   - Horarios en formato 24 h "HH:MM".
   - openDays: 0 = domingo, 1 = lunes ... 6 = sábado.
   ========================================================================== */

window.SITE_DATA = {

  /* ------------------------------------------------------------------
     EDITA AQUÍ — Marca y contacto
     ------------------------------------------------------------------ */
  brand: {
    name: "Estilo & Navaja",            // Nombre en navbar, hero, footer y ticket
    taglineSmall: "Barbería · Estilo",  // Texto chico debajo del nombre
    tagline: "Corte clásico · Barbería · Estilo", // Frase superior del hero
  },

  whatsapp: {
    // Número que recibe las reservas (sin +, sin espacios, sin guiones)
    number: "18299890970",
    // Mensaje del botón "WhatsApp" cuando no hay una cita cargada
    defaultMessage: "Hola! Quiero agendar una cita en Estilo & Navaja.",
  },

  links: {
    instagram: "https://www.instagram.com/", // Enlace del footer (podés dejarlo vacío: "")
  },

  /* ------------------------------------------------------------------
     EDITA AQUÍ — Imágenes (pueden ser de Unsplash o rutas locales)
     ------------------------------------------------------------------ */
  images: {
    hero: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1100&q=85",
    services: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=1000&q=85",
  },

  /* ------------------------------------------------------------------
     EDITA AQUÍ — Textos de la página
     ------------------------------------------------------------------ */
  texts: {
    heroBadge: "Agenda abierta hoy",
    heroLead:
      "Elegí sucursal, fecha y horario en menos de un minuto. Nosotros nos encargamos del resto: " +
      "tijera, navaja y ese detalle que hace la diferencia.",
    rating: "4.9 · +2.000 cortes",
    overlayKicker: "LA EXPERIENCIA",
    overlayLine: "Silla lista. Barbero listo. Vos también.",

    stats: [
      { value: "3 sucursales", label: "Cerca tuyo" },
      { value: "Atención", label: "100% personalizada" },
      { value: "Agenda", label: "Abierta 24/7" },
    ],

    servicesCaption: "El detalle está en el terminado.",
    servicesLead:
      "Cortes con técnica, barbas con carácter y una experiencia pensada para que salgas " +
      "sintiéndote como querés. Precios orientativos, siempre claros.",
    priceNote: "Precio orientativo",

    branchesLead:
      "Tres espacios, la misma pasión por el oficio. Encontrá el más cercano y reservá tu turno.",

    bookingLead:
      "Cuatro pasos rápidos: sucursal, servicio con fecha, horario y tus datos. " +
      "Te lleva menos de un minuto y la confirmación llega por WhatsApp.",
    bookingProvider: "Confirmación por WhatsApp",
    bookingHint: "Sin registro · sin bases de datos",

    step1Lead: "Todas las sucursales comparten carta y equipo. Elegí la que tengas más a mano.",
    step2Lead: "¿Qué te hacés hoy? Después elegí el día: solo mostramos los días abiertos.",
    step3Lead: "Horarios según el bloque de la sucursal y la duración del servicio elegido.",
    step4Lead:
      "Tus datos viajan directo al WhatsApp de la barbería para confirmar la cita. " +
      "No se guardan en ningún servidor.",
    consent: "Acepto que me contacten por WhatsApp para confirmar mi cita.",

    bannerTitle: "Tu próximo corte empieza aquí.",
    bannerText: "Sin llamadas, sin esperas. Elegí tu horario y te esperamos con la silla lista.",

    footerIntro:
      "Barbería de barrio con estándar de ciudad. Cortes, barbas y buenas conversaciones " +
      "desde hace más de 10 años.",
    privacidad:
      "Usamos tus datos únicamente para gestionar y confirmar tu cita. No los compartimos con " +
      "terceros. Podés pedir su eliminación escribiéndonos por WhatsApp.",

    ticketLead: "Revisá el resumen y envialo para bloquear tu horario.",
    ticketStatus: "Pendiente de confirmación por WhatsApp",
    ticketFineprint: "Al enviar se abre WhatsApp con el resumen listo para mandar.",
  },

  /* ------------------------------------------------------------------
     EDITA AQUÍ — Sucursales
     image: foto (Unsplash o ruta local). mapsUrl: enlace de Google Maps.
     slotMinutes: duración de cada bloque de reserva. capacity: sillas.
     ------------------------------------------------------------------ */
  branches: [
    {
      id: "centro",
      name: "Sucursal Centro",
      address: "Av. Corrientes 1234",
      neighborhood: "San Nicolás",
      city: "CABA",
      openDays: [1, 2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "20:00",
      slotMinutes: 30,
      capacity: 2,
      image: "https://images.unsplash.com/photo-1792735207211-a96ca7e6ea77?auto=format&fit=crop&w=800&q=80&fm=jpg",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Corrientes+1234+CABA",
      availabilityLabel: "Turnos disponibles esta semana",
    },
    {
      id: "norte",
      name: "Sucursal Norte",
      address: "Av. Santa Fe 3456",
      neighborhood: "Belgrano",
      city: "CABA",
      openDays: [2, 3, 4, 5, 6],
      openTime: "10:00",
      closeTime: "21:00",
      slotMinutes: 45,
      capacity: 3,
      image: "https://images.unsplash.com/photo-1792523297859-6b92444b583c?auto=format&fit=crop&w=800&q=80&fm=jpg",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Santa+Fe+3456+CABA",
      availabilityLabel: "Buena disponibilidad",
    },
    {
      id: "oeste",
      name: "Sucursal Oeste",
      address: "Av. Rivadavia 7890",
      neighborhood: "Caballito",
      city: "CABA",
      openDays: [1, 2, 3, 4, 5, 6],
      openTime: "09:00",
      closeTime: "19:00",
      slotMinutes: 30,
      capacity: 2,
      image: "https://images.unsplash.com/photo-1781768526571-ef9c333279c7?auto=format&fit=crop&w=800&q=80&fm=jpg",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Av.+Rivadavia+7890+CABA",
      availabilityLabel: "Últimos turnos del día",
    },
  ],

  /* ------------------------------------------------------------------
     EDITA AQUÍ — Servicios (carta)
     durationMinutes: cuánto ocupa el turno. price: en números simples.
     ------------------------------------------------------------------ */
  services: [
    {
      id: "corte",
      name: "Corte clásico / Fade",
      description: "Corte a medida con tijera y máquina, lavado y terminación.",
      durationMinutes: 30,
      price: 8000,
    },
    {
      id: "barba",
      name: "Barba + toalla caliente",
      description: "Perfilado, toalla caliente, aceites y finishing.",
      durationMinutes: 30,
      price: 6000,
    },
    {
      id: "combo",
      name: "Corte + Barba completo",
      description: "La experiencia completa: corte, barba y toalla caliente.",
      durationMinutes: 60,
      price: 12000,
    },
    {
      id: "cejas",
      name: "Diseño de cejas",
      description: "Diseño y depilación con cuchilla, simetría facial.",
      durationMinutes: 20,
      price: 4500,
    },
    {
      id: "facial",
      name: "Limpieza facial / Capilar",
      description: "Rutina de limpieza e hidratación para rostro y cabello.",
      durationMinutes: 45,
      price: 9000,
    },
  ],
};
