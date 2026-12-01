/* ==========================================================================
   ESTILO & NAVAJA — Lógica del sitio (JS puro, sin dependencias)
   ==========================================================================
   Todo el contenido editable vive en js/data.js. Acá solo está la lógica:
   render de secciones, flujo de reserva en 4 pasos y enlace de WhatsApp.
   ========================================================================== */
"use strict";

var D = window.SITE_DATA;

/* ---------- Utilidades ---------------------------------------------------- */

function qs(sel, root) { return (root || document).querySelector(sel); }
function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

function getPath(obj, path) {
  return path.split(".").reduce(function (acc, key) {
    return acc == null ? undefined : acc[key];
  }, obj);
}

/** Íconos inline (estilo lucide) para el contenido generado por JS. */
var ICONS = {
  pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
  clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  calendar: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  arrowRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
  arrowUpRight: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
  users: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  sparkles: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.7a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-2a2 2 0 0 0 1.3-1.3Z"/></svg>',
  check: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  clockSm: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
};

var priceFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function formatPrice(value) {
  return priceFormatter.format(value).replace(/\u00a0/g, " ");
}

function formatDuration(minutes) {
  if (minutes < 60) return minutes + " min";
  var h = Math.floor(minutes / 60);
  var rest = minutes % 60;
  return rest ? h + " h " + rest + " min" : h + " h";
}

function formatWeekdays(days) {
  var labels = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
  var sorted = days.slice().sort(function (a, b) { return (a === 0 ? 7 : a) - (b === 0 ? 7 : b); });
  if (sorted.length === 6 && sorted.indexOf(0) === -1) return "Lunes a sábado";
  if (sorted.length === 5 && sorted.indexOf(0) === -1 && sorted.indexOf(6) === -1) return "Lunes a viernes";
  if (sorted.length === 1) return labels[sorted[0]];
  return sorted.map(function (d) { return labels[d]; }).join(" · ");
}

var longDateFormatter = new Intl.DateTimeFormat("es-AR", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function formatDateLong(isoDate) {
  // "12:00" evita el corrimiento de zona horaria de medianoche.
  var date = new Date(isoDate + "T12:00:00");
  var text = longDateFormatter.format(date);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/* ---------- WhatsApp ------------------------------------------------------ */

function normalizePhone(value) {
  return String(value || "").replace(/\D/g, "");
}

function buildWhatsAppUrl(message, number) {
  var clean = normalizePhone(number || D.whatsapp.number);
  var text = (message || "").trim() || D.whatsapp.defaultMessage;
  return "https://wa.me/" + clean + "?text=" + encodeURIComponent(text);
}

function buildAppointmentMessage(appointment, branch, service) {
  var lines = [
    "Hola " + D.brand.name + "! 👋 Quiero confirmar mi cita:",
    "",
    "👤 Nombre: " + appointment.customerName,
    "📱 Teléfono: " + appointment.phone,
    "💈 Servicio: " + (service ? service.name : "A consultar"),
    "📍 Sucursal: " + (branch ? branch.name + " — " + branch.address + ", " + branch.neighborhood : "A confirmar"),
    "📅 Fecha: " + formatDateLong(appointment.date),
    "⏰ Hora: " + appointment.time,
  ];
  if (service) lines.push("💰 Precio orientativo: " + formatPrice(service.price));
  if (appointment.notes && appointment.notes.trim()) lines.push("📝 Nota: " + appointment.notes.trim());
  lines.push("", "Quedo atento/a a la confirmación. Gracias!");
  return lines.join("\n");
}

/* ---------- Horarios disponibles ------------------------------------------ */

function toMinutes(hhmm) {
  var parts = hhmm.split(":");
  return Number(parts[0]) * 60 + Number(parts[1]);
}

function toHHMM(totalMinutes) {
  var h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  var m = String(totalMinutes % 60).padStart(2, "0");
  return h + ":" + m;
}

/** Devuelve true si la sucursal abre el día de la semana (0=domingo). */
function isOpenOn(branch, isoDate) {
  var weekday = new Date(isoDate + "T12:00:00").getDay();
  return branch.openDays.indexOf(weekday) !== -1;
}

/** Bloques de horario: desde la apertura, cada slotMinutes, sin pasar la hora de cierre. */
function getSlots(branch, service) {
  var step = branch.slotMinutes || 30;
  var end = toMinutes(branch.closeTime) - (service ? service.durationMinutes : 0);
  var start = toMinutes(branch.openTime);
  var slots = [];
  while (start <= end) {
    slots.push(toHHMM(start));
    start += step;
  }
  return slots;
}

/* ---------- Estado de la reserva ------------------------------------------- */

var DRAFT_KEY = "agenda-citas-draft";

var state = {
  step: 1,
  branchId: null,
  serviceId: null,
  date: "",
  time: "",
  name: "",
  phone: "",
  notes: "",
};

function getBranch(id) {
  for (var i = 0; i < D.branches.length; i++) {
    if (D.branches[i].id === id) return D.branches[i];
  }
  return undefined;
}

function getService(id) {
  for (var i = 0; i < D.services.length; i++) {
    if (D.services[i].id === id) return D.services[i];
  }
  return undefined;
}

function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      branchId: state.branchId,
      serviceId: state.serviceId,
      date: state.date,
      time: state.time,
      name: state.name,
      phone: state.phone,
      notes: state.notes,
    }));
  } catch (e) { /* localStorage no disponible: seguir sin persistencia */ }
}

function loadDraft() {
  try {
    var raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return;
    var draft = JSON.parse(raw);
    if (draft && typeof draft === "object") {
      state.branchId = getBranch(draft.branchId) ? draft.branchId : null;
      state.serviceId = getService(draft.serviceId) ? draft.serviceId : null;
      state.date = draft.date || "";
      state.time = draft.time || "";
      state.name = draft.name || "";
      state.phone = draft.phone || "";
      state.notes = draft.notes || "";
    }
  } catch (e) { /* draft corrupto: ignorar */ }
}

/* ---------- Bindings de contenido (js/data.js -> HTML) --------------------- */

function applyBindings() {
  qsa("[data-bind]").forEach(function (el) {
    var value = getPath(D, el.getAttribute("data-bind"));
    if (value != null) el.textContent = String(value);
  });
  qsa("[data-wa]").forEach(function (a) {
    a.setAttribute("href", buildWhatsAppUrl(D.whatsapp.defaultMessage));
  });
}

/* ---------- Render de secciones -------------------------------------------- */

function renderStats() {
  var wrap = qs("#hero-stats");
  if (!wrap) return;
  D.texts.stats.forEach(function (stat) {
    var card = document.createElement("div");
    card.className = "stat-card";
    card.innerHTML = '<span class="stat-card__icon">' + ICONS.calendar + "</span>";
    var box = document.createElement("div");
    var strong = document.createElement("strong");
    strong.textContent = stat.value;
    var small = document.createElement("small");
    small.textContent = stat.label;
    box.appendChild(strong);
    box.appendChild(small);
    card.appendChild(box);
    wrap.appendChild(card);
  });
}

function renderServices() {
  var list = qs("#services-list");
  var img = qs("#services-img");
  var count = qs("#services-count");
  if (img) img.src = D.images.services;
  if (count) count.textContent = String(D.services.length);
  if (!list) return;
  D.services.forEach(function (service) {
    var row = document.createElement("article");
    row.className = "menu-row";

    var top = document.createElement("div");
    top.className = "menu-row__top";
    var name = document.createElement("h3");
    name.className = "menu-row__name";
    name.textContent = service.name;
    var leader = document.createElement("span");
    leader.className = "menu-row__leader";
    leader.setAttribute("aria-hidden", "true");
    var price = document.createElement("span");
    price.className = "menu-row__price";
    price.textContent = formatPrice(service.price);
    top.appendChild(name);
    top.appendChild(leader);
    top.appendChild(price);

    var meta = document.createElement("div");
    meta.className = "menu-row__meta";
    var chip = document.createElement("span");
    chip.className = "menu-row__chip";
    chip.innerHTML = ICONS.clockSm;
    chip.appendChild(document.createTextNode(" " + formatDuration(service.durationMinutes)));
    var note = document.createElement("span");
    note.className = "menu-row__note";
    note.textContent = D.texts.priceNote;
    var desc = document.createElement("p");
    desc.textContent = service.description;
    meta.appendChild(chip);
    meta.appendChild(note);
    meta.appendChild(desc);

    row.appendChild(top);
    row.appendChild(meta);
    list.appendChild(row);
  });
}

function renderBranches() {
  var grid = qs("#branches-grid");
  if (!grid) return;
  D.branches.forEach(function (branch) {
    var card = document.createElement("article");
    card.className = "branch-card";

    var media = document.createElement("div");
    media.className = "branch-card__media";
    var img = document.createElement("img");
    img.src = branch.image;
    img.alt = branch.name + " · " + branch.neighborhood;
    img.loading = "lazy";
    media.appendChild(img);

    var body = document.createElement("div");
    body.className = "branch-card__body";

    var head = document.createElement("div");
    head.className = "branch-card__head";
    var h3 = document.createElement("h3");
    h3.textContent = branch.name;
    var badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = branch.city;
    head.appendChild(h3);
    head.appendChild(badge);

    var address = document.createElement("p");
    address.className = "branch-card__address";
    address.innerHTML = ICONS.pin;
    address.appendChild(document.createTextNode(" " + branch.address + ", " + branch.neighborhood));

    var info = document.createElement("div");
    info.className = "branch-card__info";
    var rowHours = document.createElement("div");
    rowHours.className = "branch-card__row";
    rowHours.innerHTML = ICONS.clock;
    rowHours.appendChild(document.createTextNode(" " + formatWeekdays(branch.openDays)));
    var strongHours = document.createElement("strong");
    strongHours.textContent = branch.openTime + " – " + branch.closeTime;
    rowHours.appendChild(strongHours);
    var rowSlots = document.createElement("div");
    rowSlots.className = "branch-card__row";
    rowSlots.innerHTML = ICONS.calendar;
    rowSlots.appendChild(document.createTextNode(" Bloques de " + branch.slotMinutes + " min"));
    var strongSlots = document.createElement("strong");
    strongSlots.textContent = branch.capacity + " sillas";
    rowSlots.appendChild(strongSlots);
    info.appendChild(rowHours);
    info.appendChild(rowSlots);

    var availability = document.createElement("div");
    availability.className = "branch-card__availability";
    availability.innerHTML = '<span class="dot dot--green" aria-hidden="true"></span>';
    availability.appendChild(document.createTextNode(" " + branch.availabilityLabel));

    var actions = document.createElement("div");
    actions.className = "branch-card__actions";
    var bookBtn = document.createElement("button");
    bookBtn.className = "btn btn--primary btn--sm";
    bookBtn.type = "button";
    bookBtn.setAttribute("data-action", "book-branch");
    bookBtn.setAttribute("data-branch", branch.id);
    bookBtn.innerHTML = "Agendar " + ICONS.arrowRight;
    var mapLink = document.createElement("a");
    mapLink.className = "btn btn--outline btn--sm";
    mapLink.href = branch.mapsUrl;
    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";
    mapLink.innerHTML = "Ver mapa " + ICONS.arrowUpRight;
    actions.appendChild(bookBtn);
    actions.appendChild(mapLink);

    body.appendChild(head);
    body.appendChild(address);
    body.appendChild(info);
    body.appendChild(availability);
    body.appendChild(actions);

    card.appendChild(media);
    card.appendChild(body);
    grid.appendChild(card);
  });
}

/* ---------- Flujo de reserva ----------------------------------------------- */

var STEP_HEADS = ["PASO 1", "PASO 2", "PASO 3", "PASO 4"];

function updateStepper() {
  qsa(".stepper__item").forEach(function (li) {
    var n = Number(li.getAttribute("data-step"));
    li.classList.toggle("stepper__item--active", n === state.step);
    li.classList.toggle("stepper__item--done", n < state.step);
    var btn = qs("button", li);
    if (btn) btn.disabled = n > state.step;
  });
  var fill = qs("#stepper-fill");
  if (fill) fill.style.width = (state.step / 4) * 100 + "%";

  var hint = qs("#booking-hint");
  if (hint) hint.textContent = "Paso " + state.step + " de 4";

  var back = qs("#btn-back");
  if (back) back.hidden = state.step === 1;
  var next = qs("#btn-next");
  if (next) next.hidden = state.step === 4;
}

function showPanel(step) {
  [1, 2, 3, 4].forEach(function (n) {
    var panel = qs("#panel-" + n);
    if (panel) panel.hidden = n !== step;
  });
  var footer = qs("#booking-footer");
  if (footer) footer.hidden = false;
  var card = qs("#booking-card");
  if (card) card.hidden = false;
  var ticket = qs("#ticket");
  if (ticket) ticket.hidden = true;
}

function updateSummary() {
  var wrap = qs("#booking-summary");
  if (!wrap) return;
  var branch = getBranch(state.branchId);
  var service = getService(state.serviceId);
  var chips = [];
  if (branch) chips.push("📍 " + branch.name);
  if (service) chips.push("💈 " + service.name);
  if (state.date) chips.push("📅 " + formatDateLong(state.date));
  if (state.time) chips.push("⏰ " + state.time);
  wrap.hidden = chips.length === 0;
  wrap.textContent = "";
  chips.forEach(function (text) {
    var span = document.createElement("span");
    span.textContent = text;
    wrap.appendChild(span);
  });
}

function refreshBookingUi() {
  updateStepper();
  showPanel(state.step);
  updateSummary();
  renderBranchPicker();
  renderServicePicker();
  updateDateConstraints();
  updateTimeSelect();
  var name = qs("#input-name");
  var phone = qs("#input-phone");
  var notes = qs("#input-notes");
  if (name && !name.value) name.value = state.name;
  if (phone && !phone.value) phone.value = state.phone;
  if (notes && !notes.value) notes.value = state.notes;
}

function renderBranchPicker() {
  var wrap = qs("#branch-picker");
  if (!wrap) return;
  wrap.textContent = "";
  D.branches.forEach(function (branch) {
    var card = document.createElement("button");
    card.type = "button";
    card.className = "pick-card" + (state.branchId === branch.id ? " pick-card--selected" : "");
    card.setAttribute("data-pick-branch", branch.id);

    var check = document.createElement("span");
    check.className = "pick-card__check";
    check.innerHTML = ICONS.check;
    var head = document.createElement("div");
    head.className = "pick-card__head";
    head.innerHTML = ICONS.pin;
    var strong = document.createElement("strong");
    strong.textContent = branch.name;
    head.appendChild(strong);
    var address = document.createElement("span");
    address.className = "pick-card__address";
    address.textContent = branch.address + ", " + branch.neighborhood;
    var meta = document.createElement("span");
    meta.className = "pick-card__meta";
    meta.innerHTML = ICONS.clock;
    meta.appendChild(document.createTextNode(" " + branch.openTime + " – " + branch.closeTime + " · " + formatWeekdays(branch.openDays)));

    card.appendChild(check);
    card.appendChild(head);
    card.appendChild(address);
    card.appendChild(meta);
    wrap.appendChild(card);
  });
}

function renderServicePicker() {
  var wrap = qs("#service-picker");
  if (!wrap) return;
  wrap.textContent = "";
  D.services.forEach(function (service) {
    var card = document.createElement("button");
    card.type = "button";
    card.className = "pick-card" + (state.serviceId === service.id ? " pick-card--selected" : "");
    card.setAttribute("data-pick-service", service.id);

    var check = document.createElement("span");
    check.className = "pick-card__check";
    check.innerHTML = ICONS.check;
    var head = document.createElement("div");
    head.className = "pick-card__head";
    head.innerHTML = ICONS.sparkles.replace('width="19" height="19"', 'width="15" height="15"');
    var strong = document.createElement("strong");
    strong.textContent = service.name;
    head.appendChild(strong);
    var meta = document.createElement("span");
    meta.className = "pick-card__meta";
    meta.innerHTML = ICONS.clockSm;
    meta.appendChild(document.createTextNode(" " + formatDuration(service.durationMinutes) + " · " + formatPrice(service.price)));

    card.appendChild(check);
    card.appendChild(head);
    card.appendChild(meta);
    wrap.appendChild(card);
  });
}

function updateDateConstraints() {
  var input = qs("#input-date");
  if (!input) return;
  var today = new Date();
  var max = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
  function iso(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  input.min = iso(today);
  input.max = iso(max);
  if (state.date) input.value = state.date;
}

function updateTimeSelect() {
  var select = qs("#input-time");
  var alert = qs("#time-alert");
  var hoursSmall = qs("#slots-branch-hours");
  if (!select) return;
  select.textContent = "";
  var placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = "Elegí un horario…";
  select.appendChild(placeholder);

  var branch = getBranch(state.branchId);
  var service = getService(state.serviceId);
  if (hoursSmall && branch) {
    hoursSmall.textContent = formatWeekdays(branch.openDays) + " · " + branch.openTime + " – " + branch.closeTime;
  }

  var closed = false;
  if (branch && state.date && !isOpenOn(branch, state.date)) closed = true;

  if (alert) {
    if (closed) {
      alert.hidden = false;
      alert.textContent = "La sucursal cierra ese día. Elegí otra fecha.";
    } else {
      alert.hidden = true;
      alert.textContent = "";
    }
  }
  if (!branch || !state.date || closed) {
    state.time = "";
    select.value = "";
    return;
  }

  getSlots(branch, service).forEach(function (slot) {
    var opt = document.createElement("option");
    opt.value = slot;
    opt.textContent = slot;
    select.appendChild(opt);
  });
  select.value = state.time && getSlots(branch, service).indexOf(state.time) !== -1 ? state.time : "";
  if (!select.value) state.time = "";
}

function goToStep(step) {
  state.step = Math.min(4, Math.max(1, step));
  refreshBookingUi();
}

function scrollToBooking() {
  var target = qs("#reserva");
  if (target && target.scrollIntoView) {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function preselectBranch(branchId) {
  state.branchId = branchId || state.branchId;
  goToStep(1);
  scrollToBooking();
}

/* Validación por paso antes de avanzar. Devuelve mensaje de error o null. */
function stepError(step) {
  var branch = getBranch(state.branchId);
  if (step >= 2 && !branch) return "Elegí una sucursal para continuar.";
  if (step >= 3) {
    if (!state.date) return "Elegí una fecha.";
    if (branch && state.date && !isOpenOn(branch, state.date)) return "La sucursal cierra ese día. Elegí otra fecha.";
  }
  if (step >= 4 && !state.time) return "Elegí un horario.";
  return null;
}

function bindEvents() {
  // Botones "Agendar" (navbar, hero, banner, footer)
  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-action]");
    if (!el) return;
    var action = el.getAttribute("data-action");
    if (action === "book") {
      goToStep(1);
      scrollToBooking();
    } else if (action === "book-branch") {
      preselectBranch(el.getAttribute("data-branch"));
    }
  });

  qsa("[data-goto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = Number(btn.getAttribute("data-goto"));
      if (target < state.step) {
        goToStep(target);
        return;
      }
      for (var s = state.step; s < target; s++) {
        var err = stepError(s + 1);
        if (err) {
          state.step = s; // avanzar hasta el último paso válido
          refreshBookingUi();
          scrollToBooking();
          return;
        }
      }
      goToStep(target);
      scrollToBooking();
    });
  });

  var back = qs("#btn-back");
  if (back) back.addEventListener("click", function () { goToStep(state.step - 1); });

  var next = qs("#btn-next");
  if (next) {
    next.addEventListener("click", function () {
      var err = stepError(state.step + 1);
      if (err) {
        // Asegurar que los paneles intermedios estén sincronizados
        if (state.step === 2 && !state.date) {
          var input = qs("#input-date");
          if (input && input.value) { state.date = input.value; }
        }
        var retry = stepError(state.step + 1);
        if (retry) {
          window.alert(retry);
          return;
        }
      }
      goToStep(state.step + 1);
      scrollToBooking();
    });
  }

  // Selecciones (delegación)
  document.addEventListener("click", function (event) {
    var branchCard = event.target.closest("[data-pick-branch]");
    if (branchCard) {
      state.branchId = branchCard.getAttribute("data-pick-branch");
      state.time = "";
      renderBranchPicker();
      updateTimeSelect();
      updateSummary();
      saveDraft();
      return;
    }
    var serviceCard = event.target.closest("[data-pick-service]");
    if (serviceCard) {
      var id = serviceCard.getAttribute("data-pick-service");
      state.serviceId = state.serviceId === id ? null : id; // permitir deseleccionar
      state.time = "";
      renderServicePicker();
      updateTimeSelect();
      updateSummary();
      saveDraft();
    }
  });

  var dateInput = qs("#input-date");
  if (dateInput) {
    dateInput.addEventListener("change", function () {
      state.date = dateInput.value;
      state.time = "";
      updateTimeSelect();
      updateSummary();
      saveDraft();
    });
  }

  var timeSelect = qs("#input-time");
  if (timeSelect) {
    timeSelect.addEventListener("change", function () {
      state.time = timeSelect.value;
      updateSummary();
      saveDraft();
    });
  }

  ["input-name", "input-phone", "input-notes"].forEach(function (id) {
    var el = qs("#" + id);
    if (!el) return;
    el.addEventListener("input", function () {
      if (id === "input-name") state.name = el.value;
      if (id === "input-phone") state.phone = el.value;
      if (id === "input-notes") state.notes = el.value;
      saveDraft();
    });
  });

  var form = qs("#booking-form");
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameEl = qs("#input-name");
      var phoneEl = qs("#input-phone");
      var consentEl = qs("#input-consent");
      var name = (nameEl && nameEl.value.trim()) || "";
      var phone = (phoneEl && phoneEl.value.trim()) || "";
      var notesEl = qs("#input-notes");

      if (name.length < 2) { window.alert("Escribí tu nombre para reservar."); return; }
      if (normalizePhone(phone).length < 8) { window.alert("Escribí un teléfono válido (incluí característica)."); return; }
      if (consentEl && !consentEl.checked) { window.alert("Necesitamos tu permiso para contactarte por WhatsApp."); return; }

      state.name = name;
      state.phone = phone;
      state.notes = notesEl ? notesEl.value : "";
      saveDraft();
      confirmAppointment();
    });
  }

  // Navbar responsive
  var toggle = qs("#nav-toggle");
  var links = qs("#nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("navbar__links--open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    qsa("a", links).forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("navbar__links--open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Sombra del navbar al scrollear
  var navbar = qs("#navbar");
  if (navbar) {
    var onScroll = function () {
      navbar.classList.toggle("navbar--scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Ocultar el botón flotante de WhatsApp mientras se ve la sección reserva
  var waFloat = qs(".wa-float");
  var bookingSection = qs("#reserva");
  if (waFloat && bookingSection && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        waFloat.classList.toggle("wa-float--in-booking", entry.isIntersecting);
      });
    }, { threshold: 0.15 }).observe(bookingSection);
  }
}

/* ---------- Confirmación ---------------------------------------------------- */

function fillTicketRows(appointment, branch, service) {
  var rows = qs("#ticket-rows");
  if (!rows) return;
  rows.textContent = "";
  function row(label, value, isTotal, isNote) {
    var div = document.createElement("div");
    div.className = "ticket__row" + (isTotal ? " ticket__row--total" : isNote ? " ticket__row--note" : "");
    var dt = document.createElement("dt");
    dt.textContent = label;
    var leader = document.createElement("span");
    leader.className = "ticket__leader";
    leader.setAttribute("aria-hidden", "true");
    var dd = document.createElement("dd");
    dd.textContent = value;
    div.appendChild(dt);
    div.appendChild(leader);
    div.appendChild(dd);
    rows.appendChild(div);
  }
  row("Nombre", appointment.customerName);
  row("Teléfono", appointment.phone);
  row("Servicio", service ? service.name : "A consultar");
  row("Sucursal", branch ? branch.name + " — " + branch.address : "A confirmar");
  row("Fecha", formatDateLong(appointment.date));
  row("Hora", appointment.time);
  if (service) row("Precio orientativo", formatPrice(service.price), true);
  if (appointment.notes.trim()) row("Nota", appointment.notes.trim(), false, true);
}

function confirmAppointment() {
  var branch = getBranch(state.branchId);
  var service = getService(state.serviceId);
  var appointment = {
    customerName: state.name,
    phone: state.phone,
    date: state.date,
    time: state.time,
    notes: state.notes || "",
  };

  var url = buildWhatsAppUrl(buildAppointmentMessage(appointment, branch, service));

  // Guardar la última reserva (solo en el navegador del cliente)
  try {
    localStorage.setItem("agenda-citas-last", JSON.stringify({
      at: new Date().toISOString(),
      appointment: appointment,
      branchId: state.branchId,
      serviceId: state.serviceId,
    }));
  } catch (e) { /* sin persistencia */ }

  fillTicketRows(appointment, branch, service);
  var actions = qs("#ticket-actions");
  if (actions) {
    actions.textContent = "";
    var send = document.createElement("a");
    send.className = "btn btn--gold";
    send.href = url;
    send.target = "_blank";
    send.rel = "noopener noreferrer";
    send.innerHTML = "Abrir WhatsApp " + ICONS.arrowUpRight;
    var again = document.createElement("button");
    again.type = "button";
    again.className = "text-button";
    again.textContent = "Hacer otra reserva";
    again.addEventListener("click", function () {
      state.step = 1;
      state.date = "";
      state.time = "";
      state.serviceId = null;
      saveDraft();
      refreshBookingUi();
      scrollToBooking();
    });
    actions.appendChild(send);
    actions.appendChild(again);
  }

  var footer = qs("#booking-footer");
  if (footer) footer.hidden = true;
  var card = qs("#booking-card");
  if (card) card.hidden = true;
  var ticket = qs("#ticket");
  if (ticket) ticket.hidden = false;

  // Abrir WhatsApp automáticamente; si el navegador bloquea el pop-up,
  // el botón "Abrir WhatsApp" del ticket queda disponible.
  var win = window.open(url, "_blank", "noopener");
  if (win) win.opener = null;
}

/* ---------- Arranque -------------------------------------------------------- */

function boot() {
  applyBindings();
  renderStats();
  renderServices();
  renderBranches();

  var yearEl = qs("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var firstBranch = D.branches[0];
  var hoursText = qs("#hero-hours-text");
  if (hoursText && firstBranch) {
    hoursText.textContent = "Hoy abierto · " + firstBranch.openTime + "–" + firstBranch.closeTime;
  }
  var heroImg = qs("#hero-img");
  if (heroImg) heroImg.src = D.images.hero;

  loadDraft();
  refreshBookingUi();
  bindEvents();
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  boot();
}
