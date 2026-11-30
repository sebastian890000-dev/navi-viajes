/* ==========================================================
   Navi Viajes — landing: tablero de salidas y cuenta atrás
   ========================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÑÖ ";

  const departures = [
    { time: "07:40", dest: "ROVANIEMI", gate: "25", status: ["Últimas plazas", "last"] },
    { time: "09:15", dest: "VIENA", gate: "12", status: ["Embarcando", "ok"] },
    { time: "11:05", dest: "PRAGA", gate: "08", status: ["A tiempo", "ok"] },
    { time: "13:30", dest: "TROMSØ", gate: "24", status: ["Nuevo", "new"] },
    { time: "16:50", dest: "NUEVA YORK", gate: "31", status: ["A tiempo", "ok"] },
    { time: "19:20", dest: "ESTRASBURGO", gate: "17", status: ["Últimas plazas", "last"] },
  ];

  /* ---------- Tablero ---------- */
  const tbody = document.getElementById("board-rows");
  if (tbody) {
    const flaps = [];

    departures.forEach((d) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${d.time}</td>
        <td><span class="flap" aria-label="${d.dest}"></span></td>
        <td>${d.gate}</td>
        <td><span class="status status-${d.status[1]}">${d.status[0]}</span></td>`;
      const flap = tr.querySelector(".flap");
      const cells = [...d.dest].map((ch) => {
        const s = document.createElement("span");
        s.setAttribute("aria-hidden", "true");
        s.textContent = ch === " " ? " " : ch;
        flap.appendChild(s);
        return { el: s, target: ch };
      });
      flaps.push(cells);
      tbody.appendChild(tr);
    });

    // Animación de entrada: las letras giran hasta su destino
    if (!reduceMotion) {
      flaps.forEach((cells, row) => {
        cells.forEach((cell, i) => {
          let steps = 6 + Math.floor(Math.random() * 10) + i;
          const start = row * 180;
          setTimeout(function spin() {
            if (steps-- <= 0) {
              cell.el.textContent = cell.target === " " ? " " : cell.target;
              return;
            }
            cell.el.textContent = CHARS[Math.floor(Math.random() * CHARS.length)];
            cell.el.classList.remove("is-flipping");
            void cell.el.offsetWidth;
            cell.el.classList.add("is-flipping");
            setTimeout(spin, 60);
          }, start);
        });
      });
    }
  }

  /* ---------- Reloj del tablero ---------- */
  const clock = document.getElementById("board-clock");
  function updateClock() {
    if (!clock) return;
    const now = new Date();
    clock.textContent = now.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ---------- Cuenta atrás hasta Nochebuena ---------- */
  const countdown = document.getElementById("countdown");
  if (countdown) {
    const units = {
      dias: countdown.querySelector('[data-unit="dias"]'),
      horas: countdown.querySelector('[data-unit="horas"]'),
      min: countdown.querySelector('[data-unit="min"]'),
      seg: countdown.querySelector('[data-unit="seg"]'),
    };

    function target() {
      const now = new Date();
      let t = new Date(now.getFullYear(), 11, 24, 20, 0, 0);
      if (now > new Date(now.getFullYear(), 11, 26)) {
        t = new Date(now.getFullYear() + 1, 11, 24, 20, 0, 0);
      }
      return t;
    }

    function tick() {
      const diff = Math.max(0, target() - new Date());
      const s = Math.floor(diff / 1000);
      units.dias.textContent = Math.floor(s / 86400);
      units.horas.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
      units.min.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      units.seg.textContent = String(s % 60).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }
})();

/* ==========================================================
   Calendario de adviento viajero
   ========================================================== */
(function () {
  "use strict";

  const grid = document.getElementById("advent");
  if (!grid) return;

  const STORE_KEY = "navi-adviento";
  const SURPRISES = {
    1: ["Pasaporte al día", "Comprueba que tu pasaporte caduca al menos 6 meses después de volver. Para Nueva York también necesitas la ESTA."],
    2: ["5 % en Viena", "Usa este código al pedir presupuesto para Viena.", "VIENA5"],
    3: ["Capas, no abrigos", "En Laponia funciona mejor ropa térmica, forro polar y chaqueta que un abrigo enorme."],
    4: ["Vino caliente con taza", "En los mercados alemanes pagas un depósito por la taza. Quédatela: es el mejor recuerdo."],
    5: ["Traslado gratis", "Te regalamos el traslado al hotel en cualquier viaje de mercados.", "MERCADO25"],
    6: ["Auroras: mira al norte", "Las mejores horas son entre las 22:00 y la 1:00. Apaga el flash y usa trípode."],
    7: ["Maleta inteligente", "Deja un 20 % de la maleta vacía para los regalos de vuelta."],
    8: ["Praga a pie", "El casco histórico se recorre andando. Lleva calzado con suela antideslizante."],
    9: ["Cena de Nochebuena", "Reserva la cena del 24 con antelación: en Viena y Praga muchos restaurantes cierran."],
    10: ["Noche extra gratis", "Añade una noche a tu viaje de Islandia sin coste.", "AURORA1"],
    11: ["Batería y frío", "El frío vacía las baterías. Guarda el móvil en un bolsillo interior."],
    12: ["Mercado tranquilo", "En Estrasburgo, el mercado de la Place du Marché-aux-Poissons tiene menos gente."],
    13: ["Santa Lucía", "Si estás en el norte de Europa, busca las procesiones de luces de hoy."],
    14: ["Seguro de viaje", "Con nieve hay retrasos. Un seguro con cancelación te ahorra disgustos."],
    15: ["50 € de descuento", "En cualquier viaje de Nochevieja reservado esta semana.", "NOCHEVIEJA50"],
    16: ["Moneda local", "En Praga se paga en coronas checas. Evita cambiar en el aeropuerto."],
    17: ["Huskies felices", "En la excursión de trineo, los perros tiran mejor si no gritas. De verdad."],
    18: ["Uvas preparadas", "En Londres y Nueva York no hay uvas de la suerte. Llévate las tuyas en lata."],
    19: ["Fotos en la nieve", "Sube la exposición +1: la cámara tiende a dejar la nieve gris."],
    20: ["Playa en Navidad", "En Canarias y Cancún el protector solar es tan necesario como el gorro de Papá Noel."],
    21: ["Solsticio", "Hoy es la noche más larga del año: perfecta para ver auroras."],
    22: ["Lotería de Navidad", "Si viajas hoy, el sorteo se puede seguir en directo desde el móvil."],
    23: ["Check-in online", "Haz el check-in 24 horas antes: en estas fechas los mostradores se llenan."],
    24: ["¡Feliz Nochebuena!", "Gracias por viajar con nosotros. Tu próximo viaje lleva un 10 % de regalo.", "FELIZ2026"],
  };

  const ORDER = [7, 19, 3, 14, 22, 10, 1, 16, 24, 5, 12, 20, 9, 2, 17, 11, 23, 6, 13, 21, 4, 18, 8, 15];
  const gift = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zm0 0c2-4 6-4 6-1.5S14 9 12 9z"/></svg>';

  let opened = [];
  try { opened = JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { opened = []; }

  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const today = now.getDate();
  const isUnlocked = (n) => !isDecember || n <= today;

  const note = document.getElementById("advent-note");
  if (!isDecember && note) {
    note.textContent = "Todavía no es diciembre, así que puedes abrir todas las puertas por adelantado. Desde el día 1 se abrirá una cada día.";
  }

  const revealBox = document.getElementById("advent-reveal");
  const tag = document.getElementById("reveal-tag");
  const title = document.getElementById("reveal-title");
  const text = document.getElementById("reveal-text");
  const code = document.getElementById("reveal-code");

  function reveal(n) {
    const [t, body, c] = SURPRISES[n];
    tag.textContent = n + " de diciembre";
    title.textContent = t;
    text.textContent = body;
    code.hidden = !c;
    if (c) code.textContent = c;
    revealBox.classList.remove("is-new");
    void revealBox.offsetWidth;
    revealBox.classList.add("is-new");
  }

  ORDER.forEach((n) => {
    const door = document.createElement("button");
    door.type = "button";
    door.className = "door";
    door.innerHTML = '<span class="door-back">' + gift + '</span><span class="door-front">' + n + "</span>";
    if (!isUnlocked(n)) {
      door.classList.add("is-locked");
      door.setAttribute("aria-label", "Puerta " + n + ", se abre el " + n + " de diciembre");
    } else {
      door.setAttribute("aria-label", "Abrir puerta " + n);
    }
    if (isDecember && n === today) door.classList.add("is-current");
    if (opened.includes(n) && isUnlocked(n)) door.classList.add("is-open");

    door.addEventListener("click", () => {
      if (!isUnlocked(n)) {
        door.classList.remove("is-shake");
        void door.offsetWidth;
        door.classList.add("is-shake");
        if (window.showToast) window.showToast("Paciencia: esta puerta se abre el " + n + " de diciembre");
        return;
      }
      door.classList.add("is-open");
      if (!opened.includes(n)) {
        opened.push(n);
        try { localStorage.setItem(STORE_KEY, JSON.stringify(opened)); } catch (e) { /* sin almacenamiento */ }
      }
      reveal(n);
    });
    grid.appendChild(door);
  });
})();
