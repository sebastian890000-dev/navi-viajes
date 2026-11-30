/* ==========================================================
   Navi Viajes — contacto: validación, viajeros y envío
   ========================================================== */
(function () {
  "use strict";

  const TRIP_NAMES = {
    mde: "Medellín y sus alumbrados",
    poa: "Gramado, Natal Luz",
    cuz: "Cusco y el Santurantikuy",
    ush: "Ushuaia, el fin del mundo",
    fte: "Patagonia: El Calafate",
    cjc: "San Pedro de Atacama",
    gig: "Año Nuevo en Copacabana",
    scl: "Año Nuevo en Valparaíso",
    ctg: "Cartagena de Indias",
    mvd: "Punta del Este",
    uyuni: "Salar de Uyuni",
    titicaca: "Lago Titicaca e Isla del Sol",
    lapaz: "La Paz desde el teleférico",
    sucre: "Sucre, la Ciudad Blanca",
    samaipata: "Samaipata y El Fuerte",
    madidi: "Parque Madidi",
    potosi: "Potosí",
  };

  const form = document.getElementById("contact-form");
  const success = document.getElementById("form-success");
  if (!form) return;

  /* ---------- Viajes elegidos en el catálogo ---------- */
  const ids = (new URLSearchParams(location.search).get("viajes") || "")
    .split(",")
    .filter((id) => TRIP_NAMES[id]);
  if (ids.length) {
    const box = document.getElementById("selected-trips");
    const ul = document.getElementById("selected-list");
    ids.forEach((id) => {
      const li = document.createElement("li");
      li.textContent = TRIP_NAMES[id];
      ul.appendChild(li);
    });
    box.hidden = false;
  }

  /* ---------- Selector de viajeros ---------- */
  const out = document.getElementById("viajeros-out");
  const hidden = document.getElementById("viajeros");
  const MIN = 1;
  const MAX = 12;
  const stepBtns = form.querySelectorAll("[data-step]");

  function setTravellers(n) {
    n = Math.min(MAX, Math.max(MIN, n));
    out.textContent = n;
    hidden.value = n;
    document.getElementById("viajeros-label").textContent = n === 1 ? "persona" : "personas";
    stepBtns.forEach((b) => {
      const step = Number(b.dataset.step);
      b.disabled = (step < 0 && n <= MIN) || (step > 0 && n >= MAX);
    });
  }
  stepBtns.forEach((b) =>
    b.addEventListener("click", () => setTravellers(Number(hidden.value) + Number(b.dataset.step)))
  );
  setTravellers(2);

  /* ---------- Contador de caracteres ---------- */
  const msg = document.getElementById("mensaje");
  const msgCount = document.getElementById("mensaje-count");
  msg.addEventListener("input", () => (msgCount.textContent = msg.value.length));

  /* ---------- Validación ---------- */
  const rules = {
    nombre: (v) => (v.trim().length < 2 ? "Escribe tu nombre para saber cómo dirigirnos a ti." : ""),
    email: (v) =>
      !v.trim()
        ? "Escribe tu correo para enviarte el presupuesto."
        : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
        ? "Revisa el correo: debe tener la forma nombre@dominio.com."
        : "",
    telefono: (v) =>
      v.trim() && !/^[+\d][\d\s-]{7,}$/.test(v.trim()) ? "El teléfono debe tener al menos 8 dígitos." : "",
    privacidad: (_, el) => (!el.checked ? "Marca la casilla para que podamos responderte." : ""),
  };

  function validateField(name) {
    const el = form.elements[name];
    const message = rules[name](el.value, el);
    const errorEl = document.getElementById(name + "-error");
    errorEl.textContent = message;
    el.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) el.setAttribute("aria-describedby", name + "-error");
    else el.removeAttribute("aria-describedby");
    return !message;
  }

  Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    const evt = el.type === "checkbox" ? "change" : "blur";
    el.addEventListener(evt, () => validateField(name));
    el.addEventListener("input", () => {
      if (el.getAttribute("aria-invalid") === "true") validateField(name);
    });
  });

  /* ---------- Envío (simulado) ---------- */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const btn = form.querySelector(".submit");
    btn.disabled = true;
    btn.textContent = "Echando al buzón…";
    form.classList.add("is-sending");

    setTimeout(() => {
      const name = form.elements.nombre.value.trim().split(" ")[0];
      const email = form.elements.email.value.trim();
      document.getElementById("success-text").textContent =
        `Gracias, ${name}. Te enviaremos el presupuesto a ${email} en menos de 24 horas.`;
      form.hidden = true;
      success.hidden = false;
      success.focus();
      try { localStorage.removeItem("navi-mi-viaje"); } catch (err) { /* sin almacenamiento */ }
      btn.disabled = false;
      btn.textContent = "Enviar postal";
    }, 1150);
  });

  document.getElementById("reset-form").addEventListener("click", () => {
    form.reset();
    setTravellers(2);
    msgCount.textContent = "0";
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    success.hidden = true;
    form.classList.remove("is-sending");
    form.hidden = false;
    form.elements.nombre.focus();
  });
})();
