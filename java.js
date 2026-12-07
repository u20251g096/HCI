document.addEventListener("DOMContentLoaded", () => {
  // Base de datos local ligera para detalles de clínicas (funciona incluso con conexión limitada)
  const CLINIC_INFO = {
    recordatorio: {
      title: "Recordatorio de Chequeo Preventivo",
      serviceValue: "Jornada Preventiva Activa",
      price: "30.00",
      description:
        "Tu evaluación médica preventiva incluye toma de presión arterial, control de glucosa y consulta general en menos de 30 minutos.",
      schedule: "Lunes a Sábado: 07:30 AM – 07:00 PM",
      location: "Sede Central Conecta Salud o teleconsulta"
    },
    dermalab: {
      title: "DermaLab — Clínica Dermatológica",
      serviceValue: "DermoLab - Consulta Dermatológica",
      price: "60.00",
      description:
        "Especialistas en dermatología clínica, diagnóstico de alergias cutáneas y prevención dermatológica con resultados el mismo día.",
      schedule: "Lunes a Viernes: 08:00 AM – 06:30 PM",
      location: "Av. Salud 450, Piso 2"
    },
    interna: {
      title: "Clínica Interna — Especialistas",
      serviceValue: "Clínica Interna - Medicina General",
      price: "50.00",
      description:
        "Atención integral en medicina interna, control de hipertensión, diabetes y chequeos ejecutivos rápidos.",
      schedule: "Lunes a Sábado: 08:00 AM – 08:00 PM",
      location: "Jr. Bienestar 210, Consultorio 104"
    },
    "clinica-salud": {
      title: "Clínica Salud — Servicios Médicos",
      serviceValue: "Clínica Salud - Atención Médica Integral",
      price: "55.00",
      description:
        "Centro médico multidisciplinario con laboratorio propio, rayos X y atención prioritaria sin largas filas.",
      schedule: "Atención continua: 07:00 AM – 09:00 PM",
      location: "Av. Principal 1020"
    },
    preventiva: {
      title: "Jornada Preventiva Activa",
      serviceValue: "Jornada Preventiva Activa",
      price: "30.00",
      description:
        "Campaña periódica de vacunación, descarte cardiovascular y orientación nutricional preventiva.",
      schedule: "Martes, Jueves y Sábados: 08:00 AM – 02:00 PM",
      location: "Módulo Preventivo Conecta Salud"
    },
    bienestar: {
      title: "Programa Bienestar y Pausa Saludable",
      serviceValue: "Programa Bienestar y Pausa Saludable",
      price: "35.00",
      description:
        "Sesiones guiadas de ergonomía en oficina, fisioterapia preventiva y manejo del estrés laboral.",
      schedule: "Lunes a Viernes: 05:00 PM – 08:00 PM (Presencial / Virtual)",
      location: "Centro de Bienestar Integral"
    }
  };

  // Referencias del DOM
  const screens = document.querySelectorAll(".screen");
  const navLinks = document.querySelectorAll(".nav-link[data-goto]");
  const drawerMenu = document.getElementById("drawer-menu");
  const btnMenuToggle = document.getElementById("btn-menu-toggle");
  const btnA11y = document.getElementById("toggle-a11y");
  const topAlert = document.getElementById("top-alert");
  const closeBannerBtn = document.getElementById("close-banner");

  // Elementos de filtros (Pantalla 2)
  const filterChips = document.querySelectorAll(".filter-chip[data-filter]");
  const serviceItems = document.querySelectorAll(".service-item");
  const resetFilterBtn = document.getElementById("reset-filter");

  // Elementos de pago (Pantalla 3)
  const paymentForm = document.getElementById("payment-form");
  const serviceSelect = document.getElementById("service-select");
  const paymentTotal = document.getElementById("payment-total");
  const citaFechaInput = document.getElementById("cita-fecha");
  const cardNumberInput = document.getElementById("card-number");
  const cardCvvInput = document.getElementById("card-cvv");
  const cardExpInput = document.getElementById("card-exp");
  const cardNameInput = document.getElementById("card-name");

  // Modales
  const modalDetails = document.getElementById("modal-details");
  const modalDetailsTitle = document.getElementById("modal-details-title");
  const modalDetailsBody = document.getElementById("modal-details-body");
  const modalBookBtn = document.getElementById("modal-book-btn");
  const modalAuth = document.getElementById("modal-auth");
  const authSummaryBox = document.getElementById("auth-summary-box");
  const confirmPaymentBtn = document.getElementById("confirm-payment-btn");
  const modalPerfil = document.getElementById("modal-perfil");
  const bookedList = document.getElementById("booked-appointments-list");

  const confirmedAppointments = [];
  let selectedClinicForModal = null;

  // Inicializar fecha mínima de cita al día de hoy
  const todayISO = new Date().toISOString().split("T")[0];
  if (citaFechaInput) {
    citaFechaInput.min = todayISO;
    citaFechaInput.value = todayISO;
  }

  // =========================================================
  // 1. NAVEGACIÓN ENTRE PANTALLAS
  // =========================================================
  function showScreen(screenId) {
    screens.forEach((sec) => {
      const isTarget = sec.id === screenId;
      sec.hidden = !isTarget;
      sec.classList.toggle("active", isTarget);
    });

    navLinks.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.goto === screenId);
    });

    // Cerrar menú desplegable si estaba abierto
    drawerMenu.hidden = true;
    btnMenuToggle.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-goto]").forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      showScreen(trigger.dataset.goto);
    });
  });

  // =========================================================
  // 2. MENÚ HAMBURGUESA Y ACCESIBILIDAD
  // =========================================================
  btnMenuToggle.addEventListener("click", () => {
    const isExpanded = btnMenuToggle.getAttribute("aria-expanded") === "true";
    btnMenuToggle.setAttribute("aria-expanded", String(!isExpanded));
    drawerMenu.hidden = isExpanded;
  });

  btnA11y.addEventListener("click", () => {
    const active = document.body.classList.toggle("a11y-large");
    btnA11y.setAttribute("aria-pressed", String(active));
  });

  if (closeBannerBtn && topAlert) {
    closeBannerBtn.addEventListener("click", () => {
      topAlert.hidden = true;
    });
  }

  // =========================================================
  // 3. FILTRADO DE CATEGORÍAS (Pantalla 2 y Menú)
  // =========================================================
  function applyCategoryFilter(category) {
    showScreen("screen-servicios");

    filterChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.filter === category);
    });

    serviceItems.forEach((card) => {
      const match = category === "todos" || card.dataset.category === category;
      card.hidden = !match;
    });

    resetFilterBtn.hidden = category === "todos";
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      applyCategoryFilter(chip.dataset.filter);
    });
  });

  document.querySelectorAll(".cat-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyCategoryFilter(btn.dataset.filter);
    });
  });

  resetFilterBtn.addEventListener("click", () => {
    applyCategoryFilter("todos");
  });

  // =========================================================
  // 4. MODAL "MÁS DETALLES" Y PRESELECCIÓN DE CITA
  // =========================================================
  function goToBooking(serviceName, price) {
    showScreen("screen-pagos");
    for (const opt of serviceSelect.options) {
      if (opt.value === serviceName) {
        serviceSelect.value = serviceName;
        break;
      }
    }
    if (price) {
      paymentTotal.textContent = `$${Number(price).toFixed(2)}`;
    } else {
      updateTotalFromSelect();
    }
  }

  document.querySelectorAll(".btn-details").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.clinic;
      const info = CLINIC_INFO[key];
      if (!info) return;

      selectedClinicForModal = info;
      modalDetailsTitle.textContent = info.title;
      modalDetailsBody.innerHTML = `
        <p>${info.description}</p>
        <p><strong>Horario:</strong> ${info.schedule}</p>
        <p><strong>Ubicación:</strong> ${info.location}</p>
        <p><strong>Tarifa referencial:</strong> $${info.price}</p>
      `;
      modalDetails.showModal();
    });
  });

  modalBookBtn.addEventListener("click", () => {
    modalDetails.close();
    if (selectedClinicForModal) {
      goToBooking(selectedClinicForModal.serviceValue, selectedClinicForModal.price);
    }
  });

  document.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      goToBooking(btn.dataset.book, btn.dataset.price);
    });
  });

  // =========================================================
  // 5. FORMULARIO DE PAGO, FORMATO Y AUTORIZACIÓN EXPLÍCITA
  // =========================================================
  function updateTotalFromSelect() {
    const selectedOption = serviceSelect.options[serviceSelect.selectedIndex];
    const price = selectedOption ? selectedOption.dataset.price : "55.00";
    paymentTotal.textContent = `$${Number(price).toFixed(2)}`;
  }

  serviceSelect.addEventListener("change", updateTotalFromSelect);

  // Formateo automático de número de tarjeta (grupos de 4 dígitos)
  cardNumberInput.addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    e.target.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
  });

  // Solo dígitos para CVV
  cardCvvInput.addEventListener("input", (e) => {
    e.target.value = e.target.value.replace(/\D/g, "").slice(0, 4);
  });

  // Formato MM/AA para vencimiento
  cardExpInput.addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  });

  function validatePaymentForm() {
    let valid = true;
    const rawCard = cardNumberInput.value.replace(/\s+/g, "");
    const rawCvv = cardCvvInput.value.trim();
    const rawExp = cardExpInput.value.trim();
    const rawName = cardNameInput.value.trim();

    document.getElementById("err-card").textContent = "";
    document.getElementById("err-cvv").textContent = "";
    document.getElementById("err-exp").textContent = "";
    document.getElementById("err-name").textContent = "";

    if (rawCard.length < 13 || rawCard.length > 16) {
      document.getElementById("err-card").textContent = "Ingresa un número de tarjeta válido (13 a 16 dígitos).";
      valid = false;
    }

    if (rawCvv.length < 3) {
      document.getElementById("err-cvv").textContent = "Ingresa los 3 o 4 dígitos de seguridad (CVV).";
      valid = false;
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(rawExp)) {
      document.getElementById("err-exp").textContent = "Usa el formato MM/AA (ejemplo: 08/29).";
      valid = false;
    }

    if (rawName.length < 3) {
      document.getElementById("err-name").textContent = "Escribe el nombre del titular de la tarjeta.";
      valid = false;
    }

    return valid;
  }

  paymentForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validatePaymentForm()) return;

    const last4 = cardNumberInput.value.replace(/\s+/g, "").slice(-4);
    const serviceText = serviceSelect.value;
    const dateText = citaFechaInput.value;
    const hourText = document.getElementById("cita-hora").value;
    const totalText = paymentTotal.textContent;

    authSummaryBox.innerHTML = `
      <p><strong>Servicio:</strong> ${serviceText}</p>
      <p><strong>Fecha y hora:</strong> ${dateText} a las ${hourText}</p>
      <p><strong>Tarjeta terminada en:</strong> •••• ${last4}</p>
      <p><strong>Monto total:</strong> ${totalText}</p>
    `;

    modalAuth.showModal();
  });

  confirmPaymentBtn.addEventListener("click", () => {
    modalAuth.close();

    const record = `${serviceSelect.value} — ${citaFechaInput.value} (${document.getElementById("cita-hora").value})`;
    confirmedAppointments.push(record);

    // Actualizar lista en Perfil
    bookedList.innerHTML = confirmedAppointments
      .map((item) => `<li><strong>Confirmada:</strong> ${item}</li>`)
      .join("");

    // Limpiar datos sensibles de tarjeta
    cardNumberInput.value = "";
    cardCvvInput.value = "";
    cardExpInput.value = "";

    alert(`¡Pago autorizado y cita confirmada!\n\n${record}\n\nPuedes revisar tu reserva en la sección "Perfil".`);
    showScreen("screen-inicio");
  });

  // =========================================================
  // 6. PERFIL Y CIERRE DE MODALES
  // =========================================================
  document.getElementById("btn-perfil").addEventListener("click", () => {
    modalPerfil.showModal();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetModal = document.getElementById(btn.dataset.closeModal);
      if (targetModal) targetModal.close();
    });
  });
});