/* ==========================================================
   Navi Viajes — catálogo: filtros, orden y “Mi viaje”
   ========================================================== */
(function () {
  "use strict";

  // Precios por persona en dólares (USD). Salidas desde Santa Cruz (VVI) y La Paz (LPB).
  const TRIPS = [
    { id: "mde", from: "VVI", to: "MDE", name: "Medellín y sus alumbrados", tipo: "luces", desc: "Millones de luces sobre el río Medellín, la Comuna 13 y el Pueblito Paisa de noche.", date: "2026-12-12", nights: 4, price: 890, seats: 9 },
    { id: "poa", from: "VVI", to: "POA", name: "Gramado, Natal Luz", tipo: "luces", desc: "El festival de Navidad más grande de Brasil: desfiles, Lago Negro iluminado y chocolate artesanal.", date: "2026-12-18", nights: 5, price: 1150, seats: 3 },
    { id: "cuz", from: "LPB", to: "CUZ", name: "Cusco y el Santurantikuy", tipo: "luces", desc: "La feria navideña de la Plaza de Armas el 24, chocolatada andina y Machu Picchu.", date: "2026-12-22", nights: 4, price: 620, seats: 12 },
    { id: "ush", from: "VVI", to: "USH", name: "Ushuaia, el fin del mundo", tipo: "aventura", desc: "Canal Beagle, Parque Nacional Tierra del Fuego y pingüinos en la Isla Martillo.", date: "2026-12-26", nights: 5, price: 1480, seats: 6 },
    { id: "fte", from: "VVI", to: "FTE", name: "Patagonia: El Calafate", tipo: "aventura", desc: "Glaciar Perito Moreno, navegación entre témpanos y cordero patagónico.", date: "2026-12-27", nights: 5, price: 1390, seats: 8 },
    { id: "cjc", from: "LPB", to: "CJC", name: "San Pedro de Atacama", tipo: "aventura", desc: "Valle de la Luna, géiseres del Tatio y noche de estrellas en el desierto más seco del mundo.", date: "2026-12-19", nights: 4, price: 840, seats: 4 },
    { id: "gig", from: "VVI", to: "GIG", name: "Año Nuevo en Copacabana", tipo: "anonuevo", desc: "Vístete de blanco, salta siete olas y mira los fuegos desde la arena.", date: "2026-12-29", nights: 5, price: 1290, seats: 4 },
    { id: "scl", from: "VVI", to: "SCL", name: "Año Nuevo en Valparaíso", tipo: "anonuevo", desc: "El gran show de fuegos sobre la bahía desde los cerros, con día de playa en Viña del Mar.", date: "2026-12-29", nights: 4, price: 980, seats: 11 },
    { id: "ctg", from: "VVI", to: "CTG", name: "Cartagena de Indias", tipo: "playa", desc: "Navidad en la ciudad amurallada, Islas del Rosario y cenas frente al Caribe.", date: "2026-12-20", nights: 6, price: 1190, seats: 5 },
    { id: "mvd", from: "VVI", to: "MVD", name: "Punta del Este", tipo: "playa", desc: "Nochebuena junto a Playa Brava, atardecer en Casapueblo y paseo a José Ignacio.", date: "2026-12-23", nights: 5, price: 1050, seats: 20 },
  ];

  const STORE_KEY = "navi-mi-viaje";
  const TC = 12.09; // tipo de cambio: 1 USD = 12,09 Bs
  const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const usd = (n) => "US$ " + miles(n);
  const bob = (n) => "Bs " + miles(n * TC);
  const fmtDate = new Intl.DateTimeFormat("es-BO", { day: "numeric", month: "short" });

  const passesEl = document.getElementById("passes");
  const countEl = document.getElementById("result-count");
  const sortEl = document.getElementById("sort");
  const chips = document.querySelectorAll(".chip");

  const state = {
    filter: new URLSearchParams(location.search).get("tipo") || "todos",
    sort: "fecha",
    selected: loadSelected(),
  };

  function loadSelected() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
  function saveSelected() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.selected)); } catch (e) { /* sin almacenamiento */ }
  }

  const planeIcon =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" transform="rotate(90 12 12)"/></svg>';

  // Código de barras único para cada viaje a partir de su id
  function barcode(id) {
    let seed = [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7);
    const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    let x = 0;
    const stops = [];
    while (x < 100) {
      const bar = 1 + Math.floor(rand() * 3);
      const gap = 1 + Math.floor(rand() * 2);
      stops.push(`var(--night) ${x}% ${x + bar}%`, `transparent ${x + bar}% ${x + bar + gap}%`);
      x += bar + gap;
    }
    return `linear-gradient(90deg, ${stops.join(", ")})`;
  }

  let justStamped = null;

  function passTemplate(t) {
    const added = state.selected.includes(t.id);
    const low = t.seats <= 4;
    const stampClass = added ? (t.id === justStamped ? " is-booked is-stamping" : " is-booked") : "";
    return `
      <article class="pass${stampClass}" data-tipo="${t.tipo}">
        <div class="stamp" aria-hidden="true"><span>Reservado</span><small>${t.to} · dic 2026</small></div>
        <div class="pass-main">
          <div class="pass-route" aria-label="De ${t.from} a ${t.to}">
            <span class="iata">${t.from}</span>
            <span class="route-line">${planeIcon}</span>
            <span class="iata">${t.to}</span>
          </div>
          <h3>${t.name}</h3>
          <p class="pass-desc">${t.desc}</p>
          <dl class="pass-meta">
            <div><dt>Salida</dt><dd>${fmtDate.format(new Date(t.date + "T12:00:00"))}</dd></div>
            <div><dt>Noches</dt><dd>${t.nights}</dd></div>
            <div><dt>Incluye</dt><dd>Vuelo + hotel</dd></div>
          </dl>
        </div>
        <div class="pass-stub">
          <div>
            <div class="price-from">desde</div>
            <div class="price">${usd(t.price)}</div>
            <div class="price-bob">${bob(t.price)}</div>
          </div>
          <span class="seats${low ? " is-low" : ""}">${low ? `Quedan ${t.seats} plazas` : `${t.seats} plazas libres`}</span>
          <span class="barcode" style="background:${barcode(t.id)}" aria-hidden="true"></span>
          <button class="btn add-btn" data-id="${t.id}" aria-pressed="${added}">
            ${added ? "Añadido" : "Añadir"}
          </button>
        </div>
      </article>`;
  }

  function render() {
    let list = TRIPS.filter((t) => state.filter === "todos" || t.tipo === state.filter);
    if (state.sort === "fecha") list.sort((a, b) => a.date.localeCompare(b.date));
    if (state.sort === "precio-asc") list.sort((a, b) => a.price - b.price);
    if (state.sort === "precio-desc") list.sort((a, b) => b.price - a.price);

    passesEl.innerHTML = list.map(passTemplate).join("");
    countEl.textContent = list.length === 1 ? "1 viaje disponible" : `${list.length} viajes disponibles`;

    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === state.filter)));
    renderPanel();
  }

  function renderPanel() {
    const listEl = document.getElementById("trip-list");
    const empty = document.getElementById("trip-empty");
    const total = document.getElementById("trip-total");
    const cta = document.getElementById("trip-cta");
    const items = TRIPS.filter((t) => state.selected.includes(t.id));

    listEl.innerHTML = items
      .map(
        (t) => `
        <li>
          <span class="trip-item-name">${t.name}</span>
          <span class="trip-item-price">${usd(t.price)}<small>${bob(t.price)}</small></span>
          <button class="remove" data-remove="${t.id}" aria-label="Quitar ${t.name}">×</button>
        </li>`
      )
      .join("");

    const has = items.length > 0;
    empty.hidden = has;
    total.hidden = !has;
    cta.hidden = !has;
    const sum = items.reduce((s, t) => s + t.price, 0);
    document.getElementById("trip-sum").textContent = usd(sum);
    document.getElementById("trip-sum-bob").textContent = bob(sum);
    if (has) cta.href = "contacto.html?viajes=" + encodeURIComponent(items.map((t) => t.id).join(","));
  }

  function toggleTrip(id) {
    const trip = TRIPS.find((t) => t.id === id);
    if (state.selected.includes(id)) {
      state.selected = state.selected.filter((x) => x !== id);
      window.showToast && window.showToast(`${trip.name} quitado de tu viaje`);
    } else {
      state.selected.push(id);
      justStamped = id;
      window.showToast && window.showToast(`${trip.name} añadido a tu viaje`);
    }
    saveSelected();
    const hadFocus = document.activeElement && document.activeElement.dataset.id === id;
    render();
    justStamped = null;
    if (hadFocus) {
      const btn = passesEl.querySelector(`.add-btn[data-id="${id}"]`);
      if (btn) btn.focus();
    }
  }

  /* ---------- Eventos ---------- */
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.filter;
      const url = new URL(location.href);
      if (state.filter === "todos") url.searchParams.delete("tipo");
      else url.searchParams.set("tipo", state.filter);
      history.replaceState(null, "", url);
      render();
    })
  );

  sortEl.addEventListener("change", () => {
    state.sort = sortEl.value;
    render();
  });

  passesEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-btn");
    if (btn) toggleTrip(btn.dataset.id);
  });

  document.getElementById("trip-list").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove]");
    if (btn) toggleTrip(btn.dataset.remove);
  });


  render();
})();
