/* ==========================================================
   Navi Viajes — globo 3D nevado: del Polo Norte a Bolivia
   Three.js r160 desde jsDelivr (importmap en index.html)
   ========================================================== */

(async function () {
  "use strict";
  // Script clásico + import() dinámico: así funciona también abriendo el archivo
  // directamente (file://), donde los módulos locales están bloqueados.
  let THREE, OrbitControls;
  try {
    THREE = await import("three");
    ({ OrbitControls } = await import("three/addons/controls/OrbitControls.js"));
  } catch (e) {
    THREE = null;
  }

  const TEX_URL = "https://unpkg.com/three-globe@2.31.0/example/img/earth-blue-marble.jpg";
  const BUMP_URL = "https://unpkg.com/three-globe@2.31.0/example/img/earth-topology.png";

  const PLACES = [
    { id: "uyuni", name: "Salar de Uyuni", lat: -20.13, lon: -67.49, days: "3 días", price: 390,
      text: "En diciembre empiezan las lluvias y el salar se vuelve el espejo más grande del mundo. Brindamos con api caliente al amanecer." },
    { id: "titicaca", name: "Lago Titicaca e Isla del Sol", lat: -16.02, lon: -69.17, days: "2 días", price: 240,
      text: "Navidad a 3.800 metros: misa en la Basílica de Copacabana y noche en la Isla del Sol bajo un cielo lleno de estrellas." },
    { id: "lapaz", name: "La Paz desde el teleférico", lat: -16.5, lon: -68.15, days: "2 días", price: 180,
      text: "La ciudad iluminada vista desde Mi Teleférico, picana el 24 y mercado de la Alasita navideña en el centro." },
    { id: "sucre", name: "Sucre, la Ciudad Blanca", lat: -19.04, lon: -65.26, days: "3 días", price: 260,
      text: "Villancicos en la plaza 25 de Mayo, buñuelos con api y los nacimientos de las iglesias coloniales." },
    { id: "samaipata", name: "Samaipata y El Fuerte", lat: -18.18, lon: -63.87, days: "2 días", price: 210,
      text: "A tres horas de Santa Cruz: el templo de piedra de El Fuerte, viñedos y cena de Nochebuena entre cerros." },
    { id: "madidi", name: "Parque Madidi", lat: -14.44, lon: -67.53, days: "4 días", price: 450,
      text: "Selva amazónica desde Rurrenabaque: noche en ecolodge, guacamayos al amanecer y paseo en canoa por el río Beni." },
    { id: "potosi", name: "Potosí", lat: -19.58, lon: -65.75, days: "2 días", price: 200,
      text: "La Casa de la Moneda, el Cerro Rico y una Navidad andina con tantawawas recién horneadas." },
  ];
  const TC = 12.09;
  const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const R = 1; // radio del globo
  const NORTH_POLE = { lat: 90, lon: 0 };

  /* ---------- Utilidades ---------- */
  function toVec(lat, lon, r = R) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    return new THREE.Vector3(
      -r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta)
    );
  }
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function softDot() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.4, "rgba(255,255,255,0.7)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  /* ---------- Escena ---------- */
  const stage = document.getElementById("globe-stage");
  const btn = document.getElementById("globe-go");
  const card = document.getElementById("globe-card");
  const status = document.getElementById("globe-status");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function supportsWebGL() {
    try {
      const c = document.createElement("canvas");
      return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch (e) {
      return false;
    }
  }

  if (stage && THREE && supportsWebGL()) init();
  else if (stage) {
    stage.classList.add("is-fallback");
    status.textContent = "Tu navegador no puede mostrar el globo 3D, pero puedes elegir un destino igualmente.";
    btn.addEventListener("click", () => showCard(PLACES[Math.floor(Math.random() * PLACES.length)]));
  }

  function init() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);

    // Luces: un sol frío y un relleno azulado
    scene.add(new THREE.AmbientLight(0x8fa8c8, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-3, 2, 4);
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    // Tierra
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const earthMat = new THREE.MeshPhongMaterial({ color: 0x2b5c8a, shininess: 12 });
    const earth = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 96), earthMat);
    world.add(earth);
    loader.load(TEX_URL, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      earthMat.map = tex;
      earthMat.color.set(0xffffff);
      earthMat.needsUpdate = true;
      stage.classList.add("is-ready");
    }, undefined, () => stage.classList.add("is-ready"));
    loader.load(BUMP_URL, (tex) => {
      earthMat.bumpMap = tex;
      earthMat.bumpScale = 0.04;
      earthMat.needsUpdate = true;
    });

    // Capa de nieve: casquetes polares con borde irregular
    const snowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {},
      vertexShader: `
        varying vec3 vPos;
        varying vec3 vNormal;
        void main() {
          vPos = position;
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec3 vPos;
        varying vec3 vNormal;
        float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float noise(vec3 p) {
          vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
        }
        void main() {
          float lat = abs(normalize(vPos).y);
          float n = noise(vPos * 7.0) * 0.5 + noise(vPos * 19.0) * 0.25;
          float cap = smoothstep(0.8, 0.9, lat + n * 0.12);
          float light = 0.75 + 0.25 * max(dot(vNormal, normalize(vec3(-0.5, 0.4, 0.8))), 0.0);
          gl_FragColor = vec4(vec3(0.96, 0.98, 1.0) * light, cap * 0.92);
        }`,
    });
    world.add(new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 96, 96), snowMat));

    // Atmósfera
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.12, 64, 64),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`,
        fragmentShader: `
          varying vec3 vNormal;
          void main() {
            float i = pow(0.72 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
            gl_FragColor = vec4(0.55, 0.8, 1.0, 1.0) * i;
          }`,
      })
    );
    scene.add(atmo);

    // Nieve que cae alrededor del planeta
    const FLAKES = 1400;
    const flakePos = new Float32Array(FLAKES * 3);
    const flakeSpeed = new Float32Array(FLAKES);
    for (let i = 0; i < FLAKES; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(1.15 + Math.random() * 1.1);
      flakePos.set([v.x, v.y, v.z], i * 3);
      flakeSpeed[i] = 0.0015 + Math.random() * 0.003;
    }
    const flakeGeo = new THREE.BufferGeometry();
    flakeGeo.setAttribute("position", new THREE.BufferAttribute(flakePos, 3));
    const flakes = new THREE.Points(
      flakeGeo,
      new THREE.PointsMaterial({ size: 0.022, map: softDot(), transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.9 })
    );
    scene.add(flakes);

    // Pines de los lugares de Bolivia
    const pinGeo = new THREE.SphereGeometry(0.012, 16, 16);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xe8b54a });
    const haloTex = softDot();
    const pins = PLACES.map((p) => {
      const g = new THREE.Group();
      const pos = toVec(p.lat, p.lon, R * 1.005);
      const dot = new THREE.Mesh(pinGeo, pinMat);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xe8b54a, transparent: true, depthWrite: false }));
      halo.scale.setScalar(0.05);
      g.add(dot, halo);
      g.position.copy(pos);
      world.add(g);
      return { place: p, group: g, halo };
    });

    // Polo Norte: estrella de salida
    const poleStar = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xff6b81, transparent: true, depthWrite: false }));
    poleStar.position.copy(toVec(90, 0, R * 1.03));
    poleStar.scale.setScalar(0.14);
    world.add(poleStar);

    // Trineo de luz que vuela por el arco
    const sled = new THREE.Group();
    const sledCore = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1c9 }));
    const sledGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xe8b54a, transparent: true, depthWrite: false }));
    sledGlow.scale.setScalar(0.16);
    sled.add(sledCore, sledGlow);
    sled.visible = false;
    world.add(sled);

    // Estela de chispas detrás del trineo
    const TRAIL = 60;
    const trailPos = new Float32Array(TRAIL * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
    const trail = new THREE.Points(
      trailGeo,
      new THREE.PointsMaterial({ size: 0.03, map: haloTex, color: 0xffd98a, transparent: true, depthWrite: false, opacity: 0.85 })
    );
    trail.visible = false;
    world.add(trail);

    let arcLine = null;

    /* ---------- Cámara y controles ---------- */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 2.4;
    controls.maxDistance = 5;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.6;

    const FAR = 3.4;
    const NEAR = 3.0;
    camera.position.copy(toVec(62, -30, FAR));
    camera.lookAt(0, 0, 0);

    function resize() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    new ResizeObserver(resize).observe(stage);

    /* ---------- Viaje ---------- */
    let current = NORTH_POLE;
    let flight = null;
    let lastIndex = -1;

    function arcPoints(a, b, n = 120) {
      const va = toVec(a.lat, a.lon).normalize();
      const vb = toVec(b.lat, b.lon).normalize();
      const angle = va.angleTo(vb);
      const lift = 0.12 + angle * 0.18;
      const q = new THREE.Quaternion().setFromUnitVectors(va, vb);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const v = va.clone().applyQuaternion(new THREE.Quaternion().slerp(q, t));
        pts.push(v.multiplyScalar(R * 1.01 + Math.sin(Math.PI * t) * lift));
      }
      return pts;
    }

    function fly() {
      if (flight) return;
      let i;
      do { i = Math.floor(Math.random() * PLACES.length); } while (i === lastIndex && PLACES.length > 1);
      lastIndex = i;
      const target = PLACES[i];

      const pts = arcPoints(current, target);
      if (arcLine) { world.remove(arcLine); arcLine.geometry.dispose(); }
      const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
      arcGeo.setDrawRange(0, 0);
      arcLine = new THREE.Line(arcGeo, new THREE.LineDashedMaterial({ color: 0xe8b54a, dashSize: 0.02, gapSize: 0.012, transparent: true, opacity: 0.9 }));
      arcLine.computeLineDistances();
      world.add(arcLine);

      card.hidden = true;
      btn.disabled = true;
      btn.textContent = "Volando…";
      status.textContent = current === NORTH_POLE ? "Saliendo del Polo Norte…" : `Saliendo de ${current.name}…`;
      controls.autoRotate = false;
      controls.enabled = false;
      sled.visible = true;
      trail.visible = true;
      trailPos.fill(0);
      for (let k = 0; k < TRAIL; k++) trailPos.set([pts[0].x, pts[0].y, pts[0].z], k * 3);

      // dirección de cámara: de la actual a la de destino (en coordenadas del mundo)
      const camFrom = camera.position.clone();
      const dirTo = toVec(target.lat + 4, target.lon).normalize();

      flight = {
        start: performance.now(),
        duration: reduceMotion ? 1 : 4200,
        pts, target, camFrom, dirTo,
        distFrom: camFrom.length(),
      };
    }

    function updateFlight(now) {
      const f = flight;
      const raw = Math.min(1, Math.max(0, (now - f.start) / f.duration));
      const t = ease(raw);

      // arco y trineo
      const idx = Math.min(f.pts.length - 1, Math.floor(t * (f.pts.length - 1)));
      arcLine.geometry.setDrawRange(0, idx + 1);
      const p = f.pts[idx];
      sled.position.copy(p);
      for (let k = TRAIL - 1; k > 0; k--) {
        trailPos[k * 3] = trailPos[(k - 1) * 3] + (Math.random() - 0.5) * 0.006;
        trailPos[k * 3 + 1] = trailPos[(k - 1) * 3 + 1] + (Math.random() - 0.5) * 0.006;
        trailPos[k * 3 + 2] = trailPos[(k - 1) * 3 + 2] + (Math.random() - 0.5) * 0.006;
      }
      trailPos.set([p.x, p.y, p.z], 0);
      trailGeo.attributes.position.needsUpdate = true;

      // cámara: gira hacia el destino y se acerca al final
      const fromDir = f.camFrom.clone().normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(fromDir, f.dirTo);
      const dir = fromDir.applyQuaternion(new THREE.Quaternion().slerp(q, t));
      const zoomOut = Math.sin(Math.PI * t) * 0.5; // se aleja a mitad de vuelo
      const dist = THREE.MathUtils.lerp(f.distFrom, NEAR, t) + zoomOut;
      camera.position.copy(dir.multiplyScalar(dist));
      camera.lookAt(0, 0, 0);

      if (raw >= 1) arrive();
    }

    function arrive() {
      const { target } = flight;
      flight = null;
      current = target;
      sled.visible = false;
      trail.visible = false;
      controls.enabled = true;
      btn.disabled = false;
      btn.textContent = "Llévame a otro lugar";
      status.textContent = `Has llegado a ${target.name}.`;
      pins.forEach((pin) => (pin.active = pin.place === target));
      burst(toVec(target.lat, target.lon, R * 1.01));
      showCard(target);
    }

    // Explosión de nieve dorada al aterrizar
    let sparks = null;
    function burst(at) {
      if (sparks) { world.remove(sparks.points); sparks.points.geometry.dispose(); }
      const n = 80;
      const pos = new Float32Array(n * 3);
      const vel = [];
      for (let i = 0; i < n; i++) {
        pos.set([at.x, at.y, at.z], i * 3);
        const v = new THREE.Vector3().randomDirection().multiplyScalar(0.004 + Math.random() * 0.01);
        v.add(at.clone().normalize().multiplyScalar(0.006));
        vel.push(v);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      const mat = new THREE.PointsMaterial({ size: 0.03, map: haloTex, color: 0xffe3a3, transparent: true, depthWrite: false });
      const points = new THREE.Points(geo, mat);
      world.add(points);
      sparks = { points, vel, life: 1 };
    }

    btn.addEventListener("click", fly);

    /* ---------- Bucle ---------- */
    const clock = new THREE.Clock();
    function loop(now) {
      const dt = clock.getDelta();
      if (flight) updateFlight(now);

      // nieve: cae hacia el sur y gira lentamente
      const arr = flakeGeo.attributes.position.array;
      for (let i = 0; i < FLAKES; i++) {
        arr[i * 3 + 1] -= flakeSpeed[i];
        if (arr[i * 3 + 1] < -2.2) arr[i * 3 + 1] = 2.2;
      }
      flakeGeo.attributes.position.needsUpdate = true;
      flakes.rotation.y += dt * 0.05;

      // pines que laten
      const s = 0.045 + Math.sin(now / 300) * 0.01;
      pins.forEach((pin) => pin.halo.scale.setScalar(pin.active ? s * 2 : s));
      poleStar.scale.setScalar(0.12 + Math.sin(now / 400) * 0.03);

      if (sparks) {
        const a = sparks.points.geometry.attributes.position.array;
        sparks.vel.forEach((v, i) => {
          a[i * 3] += v.x; a[i * 3 + 1] += v.y; a[i * 3 + 2] += v.z;
          v.multiplyScalar(0.95);
        });
        sparks.points.geometry.attributes.position.needsUpdate = true;
        sparks.life -= dt * 0.6;
        sparks.points.material.opacity = Math.max(0, sparks.life);
        if (sparks.life <= 0) { world.remove(sparks.points); sparks = null; }
      }

      if (!flight) controls.update();
      renderer.render(scene, camera);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Tarjeta del destino ---------- */
  function showCard(p) {
    card.querySelector("[data-name]").textContent = p.name;
    card.querySelector("[data-text]").textContent = p.text;
    card.querySelector("[data-days]").textContent = p.days;
    card.querySelector("[data-price]").textContent = "US$ " + miles(p.price);
    card.querySelector("[data-price-bob]").textContent = "Bs " + miles(p.price * TC);
    card.querySelector("[data-link]").href = "contacto.html?viajes=" + p.id;
    card.hidden = false;
  }

})();
