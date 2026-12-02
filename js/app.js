(function () {
  "use strict";

  // Datos del negocio: edita estas constantes para actualizar la demo.
  const SUCURSALES = [
    {
      id: "piantini",
      nombre: "Sucursal Piantini",
      direccion: "Av. Abraham Lincoln #456, Piantini, Santo Domingo D.N.",
      referencia: "A 2 cuadras de la Av. 27 de Febrero, junto a la farmacia",
      dias: "Lun · Sáb",
      horario: "10:00 – 20:00",
      imagen: "assets/sucursal-piantini.svg",
      mapaUrl:
        "https://www.google.com/maps/search/?api=1&query=Av.+Abraham+Lincoln+%23456%2C+Piantini%2C+Santo+Domingo%2C+Rep.+Dominicana",
    },
    {
      id: "gazcue",
      nombre: "Sucursal Gazcue",
      direccion: "Av. Independencia #789, Gazcue, Santo Domingo D.N.",
      referencia: "Frente al Parque Independencia, local con letrero verde",
      dias: "Lun · Sáb",
      horario: "10:00 – 20:00",
      imagen: "assets/sucursal-gazcue.svg",
      mapaUrl:
        "https://www.google.com/maps/search/?api=1&query=Av.+Independencia+%23789%2C+Gazcue%2C+Santo+Domingo%2C+Rep.+Dominicana",
    },
  ];

  const SERVICIOS = [
    {
      id: "corte-clasico",
      nombre: "Corte clásico",
      duracionMin: 45,
      precio: 800,
      moneda: "DOP",
      imagen: "assets/servicio-corte-clasico.svg",
    },
    {
      id: "arreglo-barba",
      nombre: "Arreglo de barba",
      duracionMin: 30,
      precio: 500,
      moneda: "DOP",
      imagen: "assets/servicio-arreglo-barba.svg",
    },
    {
      id: "afeitado-navaja",
      nombre: "Afeitado a navaja",
      duracionMin: 30,
      precio: 700,
      moneda: "DOP",
      imagen: "assets/servicio-afeitado-navaja.svg",
    },
    {
      id: "corte-barba",
      nombre: "Corte + barba",
      duracionMin: 75,
      precio: 1200,
      moneda: "DOP",
      imagen: "assets/servicio-corte-barba.svg",
    },
    {
      id: "corte-infantil",
      nombre: "Corte infantil",
      duracionMin: 30,
      precio: 600,
      moneda: "DOP",
      imagen: "assets/servicio-corte-infantil.svg",
    },
    {
      id: "camuflaje-canas",
      nombre: "Camuflaje de canas",
      duracionMin: 45,
      precio: 900,
      moneda: "DOP",
      imagen: "assets/servicio-camuflaje-canas.svg",
    },
  ];

  const HORARIOS = {
    diasAbiertos: [1, 2, 3, 4, 5, 6],
    cerrados: [0],
    rango: {
      apertura: "10:00",
      cierre: "20:00",
    },
    intervaloMin: 30,
  };

  const WHATSAPP = {
    numero: "18099890970",
    demo: false,
  };

  const DIAS_SEMANA = ["L", "M", "X", "J", "V", "S", "D"];
  const NOMBRES_VISTAS = {
    1: "Elige tu sucursal",
    2: "Servicio y día",
    3: "Elige la hora",
    4: "Tus datos",
  };

  // Estado único de la reserva y del calendario.
  const hoy = new Date();
  const estado = {
    vistaActual: 1,
    sucursalId: SUCURSALES.length ? SUCURSALES[0].id : null,
    servicioId: SERVICIOS.length ? SERVICIOS[0].id : null,
    fecha: null,
    hora: null,
    enviandoWhatsApp: false,
    mesCalendario: new Date(hoy.getFullYear(), hoy.getMonth(), 1),
  };

  // Referencias al HTML compartido.
  const elementos = {
    agendar: document.getElementById("agendar"),
    form: document.getElementById("booking-form"),
    sucursalesPublicas: document.querySelector(".locs"),
    serviciosPublicos: document.getElementById("servicios-publicos"),
    progress: document.getElementById("booking-progress"),
    sucursales: document.getElementById("sucursales-pick"),
    servicio: document.getElementById("servicio"),
    calendario: document.getElementById("cal"),
    slots: document.getElementById("slots"),
    slotsEmpty: document.querySelector(".slots__empty"),
    resumen: document.getElementById("resumen"),
    nombre: document.getElementById("nombre"),
    telefono: document.getElementById("telefono"),
    observacion: document.getElementById("observacion"),
    consentimiento: document.getElementById("consent"),
    botonWhatsApp: document.getElementById("btn-wa"),
  };
  const vistas = Array.from(document.querySelectorAll(".view[data-v]"));

  if (
    !elementos.agendar ||
    !elementos.form ||
    !elementos.progress ||
    !elementos.sucursales ||
    !elementos.servicio ||
    !elementos.calendario ||
    !elementos.slots ||
    !elementos.slotsEmpty ||
    !elementos.resumen ||
    !elementos.nombre ||
    !elementos.telefono ||
    !elementos.observacion ||
    !elementos.consentimiento ||
    !elementos.botonWhatsApp ||
    !vistas.length
  ) {
    return;
  }

  // Helpers de presentación y construcción segura del DOM.
  function crearElemento(tag, className, texto) {
    const elemento = document.createElement(tag);
    if (className) elemento.className = className;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
  }

  function obtenerSucursalSeleccionada() {
    return SUCURSALES.find(function (sucursal) {
      return sucursal.id === estado.sucursalId;
    });
  }

  function obtenerServicioSeleccionado() {
    return SERVICIOS.find(function (servicio) {
      return servicio.id === estado.servicioId;
    });
  }

  function formatoPrecio(servicio) {
    if (!servicio) return "—";
    return "RD$" + new Intl.NumberFormat("es-DO", {
      maximumFractionDigits: 0,
    }).format(servicio.precio);
  }

  function fechaDesdeClave(clave) {
    if (!clave) return null;
    const partes = clave.split("-").map(Number);
    return new Date(partes[0], partes[1] - 1, partes[2]);
  }

  function claveDeFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    return anio + "-" + mes + "-" + dia;
  }

  function fechaLegible(fecha) {
    if (!fecha) return "";
    const texto = new Intl.DateTimeFormat("es-DO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(fecha);
    return texto.charAt(0).toLocaleUpperCase("es-DO") + texto.slice(1);
  }

  function minutosDesdeHora(hora) {
    const partes = hora.split(":").map(Number);
    return partes[0] * 60 + partes[1];
  }

  function horaDesdeMinutos(minutos) {
    const horas = String(Math.floor(minutos / 60)).padStart(2, "0");
    const resto = String(minutos % 60).padStart(2, "0");
    return horas + ":" + resto;
  }

  // Render de sucursales y servicios desde las constantes.
  function renderizarSucursales() {
    const tarjetas = SUCURSALES.map(function (sucursal) {
      const boton = crearElemento("button", "opt");
      boton.type = "button";
      boton.dataset.sucursalId = sucursal.id;
      boton.setAttribute(
        "aria-pressed",
        String(sucursal.id === estado.sucursalId)
      );
      if (sucursal.id === estado.sucursalId) boton.classList.add("on");

      const detalles = crearElemento("div");
      detalles.appendChild(crearElemento("b", "", sucursal.nombre));
      detalles.appendChild(
        crearElemento(
          "p",
          "",
          sucursal.direccion + " · " + sucursal.referencia
        )
      );

      const insignia = crearElemento("span", "opt__badge");
      const dias = crearElemento("span", "", sucursal.dias);
      const horario = crearElemento("span", "", sucursal.horario);
      insignia.append(dias, document.createElement("br"), horario);
      boton.append(detalles, insignia);
      return boton;
    });

    elementos.sucursales.replaceChildren.apply(elementos.sucursales, tarjetas);
  }

  function renderizarSucursalesPublicas() {
    if (!elementos.sucursalesPublicas) return;

    const tarjetas = SUCURSALES.map(function (sucursal) {
      const tarjeta = crearElemento("article", "loc");
      const mapaVisual = crearElemento("div", "loc__map");
      const imagen = crearElemento("img", "loc__img");
      imagen.src = sucursal.imagen;
      imagen.width = 800;
      imagen.height = 500;
      imagen.alt = "Interior de la barbería — " + sucursal.nombre;
      imagen.loading = "lazy";

      const insignia = crearElemento("span", "loc__badge", sucursal.dias);
      const nombre = crearElemento("h3", "loc__name", sucursal.nombre);
      const zonaImagen = crearElemento("div", "imgzone");
      zonaImagen.appendChild(imagen);
      mapaVisual.append(insignia, zonaImagen, nombre);

      const cuerpo = crearElemento("div", "loc__body");
      cuerpo.appendChild(
        crearElemento(
          "p",
          "",
          sucursal.direccion + " — " + sucursal.referencia
        )
      );

      const datosHorario = crearElemento("div", "loc__mini");
      const cajaDias = crearElemento("div", "loc__box");
      cajaDias.append(
        crearElemento("small", "", "Días"),
        crearElemento("b", "", sucursal.dias)
      );
      const cajaHorario = crearElemento("div", "loc__box");
      cajaHorario.append(
        crearElemento("small", "", "Horario"),
        crearElemento("b", "", sucursal.horario)
      );
      datosHorario.append(cajaDias, cajaHorario);

      const botones = crearElemento("div", "loc__btns");
      const agendar = crearElemento("a", "btn", "Agendar");
      agendar.href = "#agendar";
      agendar.dataset.sucursalId = sucursal.id;
      const mapa = crearElemento("a", "btn btn--ghost", "Ver mapa");
      mapa.href = sucursal.mapaUrl;
      mapa.target = "_blank";
      mapa.rel = "noopener noreferrer";
      botones.append(agendar, mapa);
      cuerpo.append(datosHorario, botones);

      tarjeta.append(mapaVisual, cuerpo);
      return tarjeta;
    });

    elementos.sucursalesPublicas.replaceChildren.apply(
      elementos.sucursalesPublicas,
      tarjetas
    );
  }

  function renderizarServiciosPublicos() {
    if (!elementos.serviciosPublicos) return;

    const tarjetas = SERVICIOS.map(function (servicio) {
      const tarjeta = crearElemento("article", "serv-card");
      const imagen = crearElemento("img", "serv-card__img");
      imagen.src = servicio.imagen;
      imagen.width = 400;
      imagen.height = 300;
      imagen.alt = servicio.nombre;
      imagen.loading = "lazy";

      const cuerpo = crearElemento("div", "serv-card__body");
      cuerpo.appendChild(crearElemento("h3", "", servicio.nombre));
      cuerpo.appendChild(
        crearElemento("p", "", servicio.duracionMin + " min")
      );
      cuerpo.appendChild(crearElemento("p", "", formatoPrecio(servicio)));
      tarjeta.append(imagen, cuerpo);
      return tarjeta;
    });

    elementos.serviciosPublicos.replaceChildren.apply(
      elementos.serviciosPublicos,
      tarjetas
    );
  }

  function renderizarServicios() {
    const opciones = SERVICIOS.map(function (servicio) {
      const opcion = crearElemento(
        "option",
        "",
        servicio.nombre +
          " — " +
          formatoPrecio(servicio) +
          " · " +
          servicio.duracionMin +
          " min"
      );
      opcion.value = servicio.id;
      return opcion;
    });

    elementos.servicio.replaceChildren.apply(elementos.servicio, opciones);
    elementos.servicio.value = estado.servicioId || "";
  }

  // Calendario mensual: semana de lunes a domingo y días cerrados deshabilitados.
  function estaAbierto(diaSemana) {
    return (
      HORARIOS.diasAbiertos.includes(diaSemana) &&
      !HORARIOS.cerrados.includes(diaSemana)
    );
  }

  function renderizarCalendario() {
    const anio = estado.mesCalendario.getFullYear();
    const mes = estado.mesCalendario.getMonth();
    const primerDia = new Date(anio, mes, 1);
    const desplazamiento = (primerDia.getDay() + 6) % 7;
    const cantidadDias = new Date(anio, mes + 1, 0).getDate();
    const fechaActual = new Date();
    fechaActual.setHours(0, 0, 0, 0);
    const claveHoy = claveDeFecha(fechaActual);
    if (estado.fecha && estado.fecha < claveHoy) {
      estado.fecha = null;
      estado.hora = null;
      renderizarHoras();
      actualizarResumen();
    }

    const mesActual = new Date(
      fechaActual.getFullYear(),
      fechaActual.getMonth(),
      1
    );
    const mesMostrado = new Date(anio, mes, 1);
    const mesAnteriorDeshabilitado = mesMostrado <= mesActual;
    const nombreMes = new Intl.DateTimeFormat("es-DO", {
      month: "long",
      year: "numeric",
    }).format(primerDia);

    const encabezado = crearElemento("div", "cal__head");
    const anterior = crearElemento("button", "cal__nav", "‹");
    anterior.type = "button";
    anterior.dataset.calendarMove = "-1";
    anterior.setAttribute("aria-label", "Mes anterior");
    anterior.disabled = mesAnteriorDeshabilitado;
    anterior.setAttribute(
      "aria-disabled",
      String(mesAnteriorDeshabilitado)
    );
    anterior.style.opacity = mesAnteriorDeshabilitado ? "0.5" : "";
    anterior.style.cursor = mesAnteriorDeshabilitado ? "not-allowed" : "";

    const titulo = crearElemento(
      "span",
      "cal__title",
      nombreMes.charAt(0).toLocaleUpperCase("es-DO") + nombreMes.slice(1)
    );

    const siguiente = crearElemento("button", "cal__nav", "›");
    siguiente.type = "button";
    siguiente.dataset.calendarMove = "1";
    siguiente.setAttribute("aria-label", "Mes siguiente");
    encabezado.append(anterior, titulo, siguiente);

    const grilla = crearElemento("div", "cal__grid");
    DIAS_SEMANA.forEach(function (dia) {
      const etiqueta = crearElemento("span", "cal__dow", dia);
      etiqueta.setAttribute("aria-hidden", "true");
      grilla.appendChild(etiqueta);
    });

    for (let espacio = 0; espacio < desplazamiento; espacio += 1) {
      const celdaVacia = crearElemento("span");
      celdaVacia.setAttribute("aria-hidden", "true");
      grilla.appendChild(celdaVacia);
    }

    for (let dia = 1; dia <= cantidadDias; dia += 1) {
      const fecha = new Date(anio, mes, dia);
      const clave = claveDeFecha(fecha);
      const cerrado = !estaAbierto(fecha.getDay());
      const pasado = fecha < fechaActual;
      const esHoy =
        fechaActual.getFullYear() === anio &&
        fechaActual.getMonth() === mes &&
        fechaActual.getDate() === dia;
      const seleccionado = clave === estado.fecha;
      const clases = ["cal__day"];
      if (cerrado) clases.push("cal__day--closed");
      if (pasado) clases.push("cal__day--past");
      if (esHoy) clases.push("cal__day--today");
      if (seleccionado) clases.push("on");

      const botonDia = crearElemento("button", clases.join(" "), String(dia));
      botonDia.type = "button";
      botonDia.dataset.date = clave;
      botonDia.disabled = cerrado || pasado;
      botonDia.setAttribute("aria-pressed", String(seleccionado));
      botonDia.setAttribute("aria-label", fechaLegible(fecha));
      grilla.appendChild(botonDia);
    }

    elementos.calendario.replaceChildren(encabezado, grilla);
  }

  // Horas disponibles generadas desde el rango y el intervalo configurados.
  function obtenerHorasDisponibles() {
    // Simplificación de demo: los slots no consideran la duración del servicio;
    // por ejemplo, una cita de 75 min a las 19:30 termina después del cierre.
    const inicio = minutosDesdeHora(HORARIOS.rango.apertura);
    const fin = minutosDesdeHora(HORARIOS.rango.cierre);
    const horas = [];

    for (
      let minuto = inicio;
      minuto < fin;
      minuto += HORARIOS.intervaloMin
    ) {
      horas.push(horaDesdeMinutos(minuto));
    }
    return horas;
  }

  function renderizarHoras() {
    const fechaActual = new Date();
    const esHoy = estado.fecha === claveDeFecha(fechaActual);
    const minutosActuales =
      fechaActual.getHours() * 60 + fechaActual.getMinutes();

    if (
      esHoy &&
      estado.hora &&
      minutosDesdeHora(estado.hora) <= minutosActuales
    ) {
      estado.hora = null;
      actualizarResumen();
    }

    const horas = estado.fecha ? obtenerHorasDisponibles() : [];
    const botones = horas.map(function (hora) {
      const seleccionado = hora === estado.hora;
      const pasada = esHoy && minutosDesdeHora(hora) <= minutosActuales;
      const boton = crearElemento("button", "slot", hora);
      boton.type = "button";
      boton.dataset.time = hora;
      boton.classList.toggle("on", seleccionado);
      if (pasada) {
        boton.disabled = true;
        boton.setAttribute("aria-disabled", "true");
        boton.classList.add("slot--past");
      }
      boton.setAttribute("aria-pressed", String(seleccionado));
      return boton;
    });

    elementos.slots.replaceChildren.apply(elementos.slots, botones);
    elementos.slotsEmpty.hidden = botones.length > 0;
  }

  // Resumen visible de la reserva, actualizado tras cada selección.
  function actualizarResumen() {
    const sucursal = obtenerSucursalSeleccionada();
    const servicio = obtenerServicioSeleccionado();
    const fecha = fechaDesdeClave(estado.fecha);
    const sucursalResumen =
      elementos.resumen.querySelector('[data-summary="sucursal"]');
    const servicioResumen =
      elementos.resumen.querySelector('[data-summary="servicio"]');
    const fechaResumen =
      elementos.resumen.querySelector('[data-summary="fecha-hora"]');
    const totalResumen =
      elementos.resumen.querySelector('[data-summary="total"]');

    if (sucursalResumen) {
      sucursalResumen.textContent = sucursal ? sucursal.nombre : "Elige una sucursal";
    }
    if (servicioResumen) {
      servicioResumen.textContent = servicio
        ? servicio.nombre +
          " · " +
          servicio.duracionMin +
          " min · " +
          formatoPrecio(servicio)
        : "Elige un servicio";
    }
    if (fechaResumen) {
      fechaResumen.textContent =
        fecha && estado.hora
          ? fechaLegible(fecha) + " · " + estado.hora
          : "Elige un día y una hora";
    }
    if (totalResumen) {
      totalResumen.textContent = servicio ? formatoPrecio(servicio) : "—";
    }
  }

  // Navegación entre las cuatro vistas y barra accesible de avance.
  function actualizarProgreso(vista) {
    const barras = Array.from(elementos.progress.querySelectorAll("i"));
    barras.forEach(function (barra, indice) {
      barra.classList.toggle("on", indice < vista);
    });
    elementos.progress.setAttribute("aria-valuenow", String(vista));
    elementos.progress.setAttribute("aria-valuetext", NOMBRES_VISTAS[vista]);
  }

  function mostrarVista(vista, desplazar) {
    estado.vistaActual = vista;
    vistas.forEach(function (elemento) {
      elemento.hidden = elemento.dataset.v !== String(vista);
    });
    actualizarProgreso(vista);

    if (desplazar) {
      elementos.agendar.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  // Errores accesibles asociados a los campos definidos en el HTML.
  function mostrarError(idError, idCampo, mensaje) {
    const error = document.getElementById(idError);
    const campo = document.getElementById(idCampo);
    if (error) error.textContent = mensaje;
    if (campo) campo.setAttribute("aria-invalid", "true");
  }

  function limpiarError(idError, idCampo) {
    const error = document.getElementById(idError);
    const campo = document.getElementById(idCampo);
    if (error) error.textContent = "";
    if (campo) campo.removeAttribute("aria-invalid");
  }

  function validarSucursal() {
    return Boolean(obtenerSucursalSeleccionada());
  }

  function validarServicioYFecha() {
    const servicioValido = Boolean(obtenerServicioSeleccionado());
    const fechaValida = Boolean(estado.fecha);

    if (servicioValido) {
      limpiarError("servicio-error", "servicio");
    } else {
      mostrarError("servicio-error", "servicio", "Selecciona un servicio.");
    }

    if (fechaValida) {
      limpiarError("fecha-error", "cal");
    } else {
      mostrarError(
        "fecha-error",
        "cal",
        "Selecciona una fecha disponible."
      );
    }

    return servicioValido && fechaValida;
  }

  function validarHora() {
    if (estado.hora) {
      limpiarError("hora-error", "slots");
      return true;
    }
    mostrarError("hora-error", "slots", "Selecciona una hora disponible.");
    return false;
  }

  function avanzarA(vistaDestino) {
    if (vistaDestino > estado.vistaActual) {
      if (estado.vistaActual === 1 && !validarSucursal()) return;
      if (estado.vistaActual === 2 && !validarServicioYFecha()) return;
      if (estado.vistaActual === 3 && !validarHora()) return;
    }
    mostrarVista(vistaDestino, true);
  }

  // Validación del contacto y generación del enlace final de WhatsApp.
  function validarContacto() {
    const nombre = elementos.nombre.value.trim();
    const telefono = elementos.telefono.value.trim();
    const digitosTelefono = telefono.replace(/\D/g, "");
    const formatoTelefonoValido = /^[+\d\s-]+$/.test(telefono);
    let valido = true;

    if (!nombre) {
      mostrarError("nombre-error", "nombre", "Escribe tu nombre.");
      valido = false;
    } else {
      limpiarError("nombre-error", "nombre");
    }

    if (!formatoTelefonoValido || digitosTelefono.length < 9) {
      mostrarError(
        "telefono-error",
        "telefono",
        "Ingresa un teléfono con al menos 9 dígitos."
      );
      valido = false;
    } else {
      limpiarError("telefono-error", "telefono");
    }

    if (!elementos.consentimiento.checked) {
      mostrarError(
        "consent-error",
        "consent",
        "Debes aceptar el uso de tus datos para solicitar la cita."
      );
      valido = false;
    } else {
      limpiarError("consent-error", "consent");
    }

    return valido;
  }

  function abrirWhatsApp() {
    if (estado.enviandoWhatsApp) return;
    if (!validarSucursal()) {
      mostrarVista(1, true);
      return;
    }
    if (!validarServicioYFecha()) {
      mostrarVista(2, true);
      return;
    }
    if (!validarHora()) {
      mostrarVista(3, true);
      return;
    }
    if (!validarContacto()) return;

    const sucursal = obtenerSucursalSeleccionada();
    const servicio = obtenerServicioSeleccionado();
    const fecha = fechaDesdeClave(estado.fecha);
    const observacion = elementos.observacion.value.trim();
    const mensaje = [
      "Hola, quisiera solicitar una cita con estos datos:",
      "Sucursal: " + sucursal.nombre,
      "Servicio: " +
        servicio.nombre +
        " · " +
        servicio.duracionMin +
        " min · " +
        formatoPrecio(servicio),
      "Fecha y hora: " + fechaLegible(fecha) + " · " + estado.hora,
      "Nombre: " + elementos.nombre.value.trim(),
      "Teléfono: " + elementos.telefono.value.trim(),
      "Observación: " + (observacion || "Sin observaciones"),
    ].join("\n");
    const url =
      "https://wa.me/" +
      WHATSAPP.numero +
      "?text=" +
      encodeURIComponent(mensaje);

    estado.enviandoWhatsApp = true;
    elementos.botonWhatsApp.disabled = true;
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(function () {
      estado.enviandoWhatsApp = false;
      elementos.botonWhatsApp.disabled = false;
    }, 1500);
  }

  // Eventos delegados para selecciones y botones dinámicos.
  elementos.sucursales.addEventListener("click", function (evento) {
    const boton = evento.target.closest(".opt[data-sucursal-id]");
    if (!boton || !elementos.sucursales.contains(boton)) return;

    estado.sucursalId = boton.dataset.sucursalId;
    elementos.sucursales.querySelectorAll(".opt").forEach(function (opcion) {
      const seleccionado = opcion === boton;
      opcion.classList.toggle("on", seleccionado);
      opcion.setAttribute("aria-pressed", String(seleccionado));
    });
    actualizarResumen();
  });

  if (elementos.sucursalesPublicas) {
    elementos.sucursalesPublicas.addEventListener("click", function (evento) {
      const enlace = evento.target.closest(".loc__btns .btn[data-sucursal-id]");
      if (!enlace || !elementos.sucursalesPublicas.contains(enlace)) return;

      evento.preventDefault();
      estado.sucursalId = enlace.dataset.sucursalId;
      renderizarSucursales();
      actualizarResumen();
      elementos.agendar.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  elementos.servicio.addEventListener("change", function () {
    estado.servicioId = elementos.servicio.value || null;
    if (estado.servicioId) limpiarError("servicio-error", "servicio");
    actualizarResumen();
  });

  elementos.calendario.addEventListener("click", function (evento) {
    const controlMes = evento.target.closest("[data-calendar-move]");
    if (controlMes) {
      const mesDestino = new Date(
        estado.mesCalendario.getFullYear(),
        estado.mesCalendario.getMonth() +
          Number(controlMes.dataset.calendarMove),
        1
      );
      const ahora = new Date();
      const mesActual = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
      if (mesDestino < mesActual) return;
      estado.mesCalendario = mesDestino;
      renderizarCalendario();
      return;
    }

    const botonDia = evento.target.closest(".cal__day[data-date]");
    if (!botonDia || botonDia.disabled) return;

    estado.fecha = botonDia.dataset.date;
    estado.hora = null;
    limpiarError("fecha-error", "cal");
    limpiarError("hora-error", "slots");
    renderizarCalendario();
    renderizarHoras();
    actualizarResumen();
  });

  elementos.slots.addEventListener("click", function (evento) {
    const botonHora = evento.target.closest(".slot[data-time]");
    if (!botonHora || !elementos.slots.contains(botonHora)) return;

    estado.hora = botonHora.dataset.time;
    elementos.slots.querySelectorAll(".slot").forEach(function (opcion) {
      const seleccionado = opcion === botonHora;
      opcion.classList.toggle("on", seleccionado);
      opcion.setAttribute("aria-pressed", String(seleccionado));
    });
    limpiarError("hora-error", "slots");
    actualizarResumen();
  });

  document.querySelectorAll("[data-go]").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const destino = Number(boton.dataset.go);
      if (destino >= 1 && destino <= 4) avanzarA(destino);
    });
  });

  elementos.nombre.addEventListener("input", function () {
    if (elementos.nombre.value.trim()) limpiarError("nombre-error", "nombre");
  });

  elementos.telefono.addEventListener("input", function () {
    const digitos = elementos.telefono.value.replace(/\D/g, "");
    if (/^[+\d\s-]+$/.test(elementos.telefono.value) && digitos.length >= 9) {
      limpiarError("telefono-error", "telefono");
    }
  });

  elementos.consentimiento.addEventListener("change", function () {
    if (elementos.consentimiento.checked) {
      limpiarError("consent-error", "consent");
    }
  });

  elementos.botonWhatsApp.addEventListener("click", abrirWhatsApp);
  elementos.form.addEventListener("submit", function (evento) {
    evento.preventDefault();
    if (estado.vistaActual === 4) abrirWhatsApp();
  });

  // Render inicial: sustituye el contenido demo y sincroniza todo el estado.
  renderizarSucursales();
  renderizarSucursalesPublicas();
  renderizarServicios();
  renderizarServiciosPublicos();
  renderizarCalendario();
  renderizarHoras();
  actualizarResumen();
  mostrarVista(1, false);
})();
