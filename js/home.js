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
