/* ==========================================================
   Navi Viajes — catálogo: filtros, orden y “Mi viaje”
   ========================================================== */
(function () {
  "use strict";

  const TRIPS = [
    { id: "rvn", from: "MAD", to: "RVN", name: "Rovaniemi, Laponia", tipo: "nieve", desc: "Aldea de Papá Noel, trineo de huskies y caza de auroras con guía.", date: "2026-12-18", nights: 4, price: 1290, seats: 3 },
    { id: "vie", from: "MAD", to: "VIE", name: "Viena y sus mercados", tipo: "mercados", desc: "Rathausplatz, Schönbrunn y concierto de valses en el Kursalon.", date: "2026-12-05", nights: 3, price: 640, seats: 14 },
    { id: "prg", from: "BCN", to: "PRG", name: "Praga mágica", tipo: "mercados", desc: "Plaza de la Ciudad Vieja, castillo iluminado y cena bohemia.", date: "2026-12-06", nights: 3, price: 520, seats: 9 },
    { id: "sxb", from: "MAD", to: "SXB", name: "Estrasburgo y Alsacia", tipo: "mercados", desc: "La capital de la Navidad y los pueblos de Colmar y Riquewihr.", date: "2026-12-11", nights: 4, price: 780, seats: 2 },
    { id: "tos", from: "MAD", to: "TOS", name: "Tromsø ártico", tipo: "nieve", desc: "Fiordos, avistamiento de ballenas y noche en cabaña de cristal.", date: "2026-12-26", nights: 5, price: 1680, seats: 6 },
    { id: "kef", from: "BCN", to: "KEF", name: "Islandia en invierno", tipo: "nieve", desc: "Círculo Dorado, Laguna Azul y auroras desde el jeep.", date: "2026-12-27", nights: 5, price: 1450, seats: 8 },
    { id: "jfk", from: "MAD", to: "JFK", name: "Nochevieja en Nueva York", tipo: "ciudad", desc: "Rockefeller Center, patinaje en Central Park y la bola de Times Square.", date: "2026-12-29", nights: 5, price: 1890, seats: 4 },
    { id: "lhr", from: "MAD", to: "LHR", name: "Londres, fin de año", tipo: "ciudad", desc: "Winter Wonderland, musical en el West End y fuegos sobre el Támesis.", date: "2026-12-30", nights: 3, price: 890, seats: 11 },
    { id: "lpa", from: "MAD", to: "LPA", name: "Gran Canaria al sol", tipo: "sol", desc: "Belén de arena en Las Canteras y cena de Nochebuena junto al mar.", date: "2026-12-22", nights: 5, price: 590, seats: 20 },
    { id: "cun", from: "MAD", to: "CUN", name: "Cancún todo incluido", tipo: "sol", desc: "Riviera Maya, cenotes y Navidad caribeña en resort frente al mar.", date: "2026-12-20", nights: 7, price: 1540, seats: 5 },
  ];

  const STORE_KEY = "navi-mi-viaje";
  const fmt = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  const fmtDate = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });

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
            <div class="price">${fmt.format(t.price)}</div>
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
          <span class="trip-item-price">${fmt.format(t.price)}</span>
          <button class="remove" data-remove="${t.id}" aria-label="Quitar ${t.name}">×</button>
        </li>`
      )
      .join("");

    const has = items.length > 0;
    empty.hidden = has;
    total.hidden = !has;
    cta.hidden = !has;
    document.getElementById("trip-sum").textContent = fmt.format(items.reduce((s, t) => s + t.price, 0));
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
