/* ==========================================================
   Navi Viajes — scripts compartidos (menú, nieve, toast)
   ========================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menú móvil ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  /* ---------- Nieve en canvas ---------- */
  document.querySelectorAll(".snow-canvas").forEach((canvas) => {
    const ctx = canvas.getContext("2d");
    let flakes = [];
    let w = 0;
    let h = 0;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / 9000);
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.2 + 0.6,
        s: Math.random() * 0.6 + 0.25,
        d: Math.random() * Math.PI * 2,
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(244, 247, 251, 0.85)";
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function tick() {
      for (const f of flakes) {
        f.d += 0.01;
        if (f.vx !== undefined) {
          // copos de una ráfaga: salen disparados y frenan
          f.x += f.vx;
          f.y += f.vy;
          f.vx *= 0.96;
          f.vy = f.vy * 0.96 + 0.05;
          if (Math.abs(f.vx) < 0.05) delete f.vx;
        } else {
          f.y += f.s + f.r * 0.15;
          f.x += Math.sin(f.d) * 0.35;
        }
        if (f.y > h + 4) {
          if (f.burst) { f.dead = true; continue; }
          f.y = -4; f.x = Math.random() * w;
        }
      }
      if (flakes.some((f) => f.dead)) flakes = flakes.filter((f) => !f.dead);
      draw();
      requestAnimationFrame(tick);
    }

    // Ráfaga de nieve al hacer clic en el cielo
    const host = canvas.parentElement;
    host.addEventListener("click", (e) => {
      if (reduceMotion || e.target.closest("a, button, .board, input, select, textarea")) return;
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      for (let i = 0; i < 36; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = Math.random() * 4 + 1;
        flakes.push({
          x: cx, y: cy,
          r: Math.random() * 2.6 + 0.8,
          s: Math.random() * 0.6 + 0.3,
          d: Math.random() * Math.PI * 2,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.5,
          burst: true,
        });
      }
    });

    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) draw();
    else requestAnimationFrame(tick);
  });

  /* ---------- Año en el pie ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Toast global ---------- */
  let toastTimer;
  window.showToast = function (msg) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    requestAnimationFrame(() => toast.classList.add("is-visible"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
  };
})();
