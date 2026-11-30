/* ==========================================================
   Navi Viajes — landing: tablero de salidas y cuenta atrás
   ========================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZÑÁÉÍÓÚ ";

  const departures = [
    { time: "07:40", dest: "MEDELLÍN", gate: "25", status: ["Últimas plazas", "last"] },
    { time: "09:15", dest: "CUSCO", gate: "12", status: ["Embarcando", "ok"] },
    { time: "11:05", dest: "GRAMADO", gate: "08", status: ["A tiempo", "ok"] },
    { time: "13:30", dest: "USHUAIA", gate: "24", status: ["Nuevo", "new"] },
    { time: "16:50", dest: "RÍO DE JANEIRO", gate: "31", status: ["A tiempo", "ok"] },
    { time: "19:20", dest: "CARTAGENA", gate: "17", status: ["Últimas plazas", "last"] },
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
    clock.textContent = now.toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" });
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
    1: ["Documentos al día", "Para Perú, Colombia, Brasil, Argentina, Chile y Uruguay suele bastar la cédula de identidad vigente. Revisa que no venza durante el viaje."],
    2: ["US$ 30 menos en Cusco", "Usa este código al pedir presupuesto para Cusco.", "CUSCO30"],
    3: ["Altura sin sustos", "En Cusco y San Pedro de Atacama, el primer día camina despacio, toma mate de coca y mucha agua."],
    4: ["Capas para la Patagonia", "En diciembre es verano, pero en el Perito Moreno el viento es frío. Lleva rompevientos y gorro."],
    5: ["Traslado gratis", "Te regalamos el traslado aeropuerto-hotel en Medellín o Gramado.", "LUCES26"],
    6: ["Alumbrados: ve de noche", "En Medellín las luces se encienden al anochecer. Entre semana hay menos gente que el fin de semana."],
    7: ["Maleta inteligente", "Deja un 20 % de la maleta vacía para los regalos y el chocolate de Gramado."],
    8: ["Protector solar siempre", "En el altiplano y en el desierto el sol quema más de lo que parece, aunque haga fresco."],
    9: ["Reserva la cena del 24", "En Cartagena y Punta del Este los restaurantes frente al mar se llenan semanas antes."],
    10: ["Noche extra gratis", "Añade una noche a tu viaje a El Calafate sin coste.", "GLACIAR1"],
    11: ["Lleva dólares en billetes nuevos", "En Argentina y Brasil los cambian mejor si están limpios y sin roturas."],
    12: ["Natal Luz en Gramado", "Compra con tiempo las entradas para el gran desfile: son lo primero que se agota."],
    13: ["Cielos de Atacama", "Para ver estrellas, elige noches cerca de la luna nueva. Te ayudamos a cuadrar las fechas."],
    14: ["Seguro de viaje", "Con vuelos llenos en diciembre hay cambios. Un seguro con cancelación te ahorra disgustos."],
    15: ["US$ 50 de descuento", "En cualquier viaje de Año Nuevo reservado esta semana.", "ANONUEVO50"],
    16: ["Moneda local", "En Perú se paga en soles, en Colombia en pesos colombianos y en Brasil en reales. Evita cambiar en el aeropuerto."],
    17: ["Pingüinos en Ushuaia", "La Isla Martillo tiene cupos diarios limitados. Si te interesa, dínoslo al reservar."],
    18: ["Ropa blanca para Río", "En Copacabana todo el mundo recibe el año vestido de blanco. Ponlo en la maleta."],
    19: ["Fotos de luces", "Desactiva el flash y apóyate en una baranda: las fotos de los alumbrados salen mucho más nítidas."],
    20: ["Playa en Navidad", "En Cartagena el agua está a 28 °C. Lleva sandalias y un gorro de Papá Noel para la foto."],
    21: ["Día más largo", "Hoy es el solsticio de verano en el sur: en Ushuaia casi no oscurece."],
    22: ["Siete olas", "En Río la tradición es saltar siete olas a medianoche y pedir un deseo por cada una."],
    23: ["Check-in online", "Haz el check-in 24 horas antes: en estas fechas el aeropuerto de Viru Viru se llena."],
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
