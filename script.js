/* =========================================================
   POLUX PUBLICIDAD TOTAL · script.js
   - Un solo bucle rAF para todo el movimiento ligado al scroll.
   - Todo tiene respaldo: si una librería o un observador falla,
     el contenido queda visible.
   ========================================================= */
'use strict';

/* Número de WhatsApp: ÚNICA constante. Vacía = se ocultan botón y envío. */
const WHATSAPP = '525574486865';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const esAncho = () => matchMedia('(min-width: 900px)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const waURL = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;

/* Estado compartido entre módulos */
const S = { heroP: 0, vel: 0, mx: 0, my: 0, px: innerWidth / 2, py: innerHeight / 2, ultimoMov: 0 };
const tickers = [];
let lenis = null;

/* =========================================================
   WHATSAPP
   ========================================================= */
function iniciarWhatsApp() {
  if (!WHATSAPP) {
    root.classList.add('sin-wa');
    return;
  }
  $$('[data-wa]').forEach((a) => {
    const msg = a.dataset.wa;
    if (a.tagName === 'A') {
      a.href = waURL(msg);
      a.target = '_blank';
      a.rel = 'noopener';
    }
  });
  const flot = $('#waFlot');
  if (flot) {
    setTimeout(() => {
      flot.classList.add('abre');
      setTimeout(() => flot.classList.remove('abre'), 5200);
    }, 4000);
  }
}

/* =========================================================
   CARGADOR · apertura del ojo (≤ 2.4 s)
   ========================================================= */
function iniciarCargador() {
  const c = $('#cargador');
  const abrir = () => root.classList.add('listo');
  if (!c) { abrir(); return; }
  let terminado = false;
  const num = $('#cargador-num');
  const t0 = performance.now();
  (function contar() {
    const t = clamp((performance.now() - t0) / 1750);
    if (num) num.textContent = String(Math.round(t * 100)).padStart(3, '0');
    if (t < 1 && !terminado) requestAnimationFrame(contar);
  })();

  if (window.anime && !reduce) {
    window.anime({
      targets: '#cargador .trazo',
      strokeDashoffset: [window.anime.setDashoffset, 0],
      duration: 1100,
      easing: 'easeInOutSine',
      delay: window.anime.stagger(120, { start: 80 })
    });
  } else {
    c.classList.add('estatico');
  }

  const cerrar = () => {
    if (terminado) return;
    terminado = true;
    if (num) num.textContent = '100';
    abrir();
    c.hidden = true;
  };
  setTimeout(() => c.classList.add('parpadeo'), 1750);
  setTimeout(abrir, 1850);
  setTimeout(cerrar, 2300);
  addEventListener('load', () => setTimeout(cerrar, 2350));
}

/* =========================================================
   LENIS · scroll lento
   ========================================================= */
function iniciarLenis() {
  if (!window.Lenis || !fine || reduce) return;
  try {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    tickers.unshift((t) => lenis.raf(t));
  } catch (e) { lenis = null; }
}
function irA(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.8 });
  else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/* =========================================================
   MOTOR DE PROGRESO · --p y --e en cada [data-prog]
   ========================================================= */
function iniciarProgreso() {
  if (reduce) return;
  const lista = $$('[data-prog]').map((el) => ({ el, p: null, ult: -1 }));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  tickers.push(() => {
    const vh = innerHeight;
    const ancho = esAncho();
    for (const o of lista) {
      const r = o.el.getBoundingClientRect();
      let modo = o.el.dataset.prog;
      if (o.el.dataset.progM && !ancho) modo = o.el.dataset.progM;
      const t = modo === 'pin'
        ? clamp(-r.top / Math.max(1, r.height - vh))
        : clamp((vh - r.top) / (vh + r.height));
      if (o.p === null) o.p = t;
      o.p += (t - o.p) * 0.12;
      if (Math.abs(t - o.p) < 0.0004) o.p = t;
      if (o.p !== o.ult) {
        o.el.style.setProperty('--p', o.p.toFixed(4));
        o.el.style.setProperty('--e', ease(o.p).toFixed(4));
        o.ult = o.p;
      }
      if (o.el.id === 'inicio') S.heroP = o.p;
    }
  });
}

/* =========================================================
   REVELADOS · IntersectionObserver + respaldo por geometría
   ========================================================= */
function iniciarRevelados() {
  const elems = $$('.rv, .pieza');
  const recortes = $$('.recorte');

  const mostrar = (el) => {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.classList.contains('pieza')) setTimeout(() => el.classList.add('fija'), 2200);
    $$('[data-cuenta]', el).forEach(contar);
  };
  const cargarRecorte = (el) => el.classList.add('on');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    elems.forEach((el) => io.observe(el));

    const io2 = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { cargarRecorte(e.target); io2.unobserve(e.target); } });
    }, { rootMargin: '500px 300px 500px 300px' });
    recortes.forEach((el) => io2.observe(el));
  }

  /* Respaldo por geometría */
  let pend = false;
  const revisar = () => {
    pend = false;
    const vh = innerHeight, vw = innerWidth;
    elems.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.92 && r.bottom > 0) mostrar(el);
    });
    recortes.forEach((el) => {
      if (el.classList.contains('on')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh + 500 && r.bottom > -500 && r.left < vw + 300 && r.right > -300) cargarRecorte(el);
    });
  };
  const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(revisar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  revisar();
  setTimeout(revisar, 2000);
  setTimeout(() => {
    elems.forEach(mostrar);
    recortes.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 3) cargarRecorte(el);
    });
  }, 4000);
}

/* Contadores con anime.js (sin anime: queda el número final del HTML) */
function contar(el) {
  const fin = parseInt(el.dataset.cuenta, 10);
  if (!window.anime || reduce || isNaN(fin) || el.dataset.hecho) return;
  el.dataset.hecho = '1';
  const o = { v: 0 };
  el.textContent = '0';
  window.anime({
    targets: o, v: fin, duration: 1600, easing: 'easeOutExpo', round: 1,
    update: () => { el.textContent = String(o.v); },
    complete: () => { el.textContent = String(fin); }
  });
  setTimeout(() => { el.textContent = String(fin); }, 2400);
}

/* =========================================================
   COSMOS · estrellas con warp, destellos y parallax
   ========================================================= */
function iniciarCosmos() {
  const cv = $('#cosmos');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr, estrellas = [], fugaz = null, proxFugaz = performance.now() + 4000;
  const colores = ['#ffffff', '#cfd8ff', '#ffffff', '#ffe9cf'];

  const montar = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = W < 700 ? 90 : 220;
    estrellas = Array.from({ length: n }, (_, i) => {
      const capa = i % 3;
      const d = [0.35, 0.65, 1][capa];
      const naranja = i % 12 === 0;
      const azul = i % 29 === 0;
      return {
        x: Math.random() * W, y: Math.random() * H, d,
        r: rnd(0.4, 1.1) * (0.6 + d * 0.8),
        a: rnd(0.35, 0.95), tw: rnd(0.6, 2.2), ph: rnd(0, 6.28),
        c: naranja ? '#FF9A3C' : azul ? '#4B7BFF' : colores[i % colores.length]
      };
    });
  };
  montar();
  addEventListener('resize', montar);

  let ultY = scrollY;
  const dibujar = (t, estatico) => {
    ctx.clearRect(0, 0, W, H);
    const dy = scrollY - ultY; ultY = scrollY;
    S.vel += (Math.min(Math.abs(dy), 140) - S.vel) * 0.1;
    const sentido = dy >= 0 ? -1 : 1;
    const warp = S.vel * 0.9 + clamp((S.heroP - 0.8) / 0.2) * 90;
    for (const s of estrellas) {
      if (!estatico) {
        s.y += (0.04 + 0.1 * s.d);
        if (s.y > H + 20) { s.y = -20; s.x = Math.random() * W; }
        s.y += (dy * -0.0) ;
      }
      const px = s.x + S.mx * 14 * s.d;
      const py = s.y + S.my * 10 * s.d;
      const al = estatico ? s.a : s.a * (0.6 + 0.4 * Math.sin(t * 0.001 * s.tw + s.ph));
      ctx.globalAlpha = al;
      ctx.strokeStyle = s.c; ctx.fillStyle = s.c;
      const largo = warp * s.d * 0.55;
      if (largo > 2) {
        ctx.lineWidth = s.r * 1.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + sentido * largo * -1); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(px, py, s.r, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    /* Estrella fugaz */
    if (!estatico) {
      if (!fugaz && t > proxFugaz && W > 0) {
        fugaz = { x: rnd(W * 0.4, W), y: rnd(0, H * 0.35), vx: -9, vy: 5, vida: 0 };
        proxFugaz = t + rnd(6000, 9000);
      }
      if (fugaz) {
        fugaz.x += fugaz.vx; fugaz.y += fugaz.vy; fugaz.vida += 1;
        const g = ctx.createLinearGradient(fugaz.x, fugaz.y, fugaz.x - fugaz.vx * 12, fugaz.y - fugaz.vy * 12);
        g.addColorStop(0, 'rgba(255,180,84,.95)'); g.addColorStop(1, 'rgba(255,122,24,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(fugaz.x, fugaz.y); ctx.lineTo(fugaz.x - fugaz.vx * 12, fugaz.y - fugaz.vy * 12); ctx.stroke();
        if (fugaz.vida > 70 || fugaz.x < -60 || fugaz.y > H + 60) fugaz = null;
      }
    }
  };
  if (reduce) { dibujar(0, true); addEventListener('resize', () => dibujar(0, true)); return; }
  tickers.push((t) => { if (!document.hidden) dibujar(t, false); });
}

/* =========================================================
   OJO DEL HERO: espiral, iris que mira, tilt 3D, partículas
   ========================================================= */
function iniciarOjo() {
  const esp = $('#espiral');
  if (esp) {
    const vueltas = 3.2, rMin = 6, rMax = 62, max = vueltas * Math.PI * 2, cx = 300, cy = 184;
    let d = '';
    for (let a = 0; a <= max; a += 0.12) {
      const r = rMin + (rMax - rMin) * (a / max);
      d += (a === 0 ? 'M' : 'L') + (cx + Math.cos(a) * r).toFixed(1) + ' ' + (cy + Math.sin(a) * r).toFixed(1) + ' ';
    }
    esp.setAttribute('d', d);
  }
  const iris = $('#iris');
  const tilt = $('#ojoTilt');
  if (!iris || reduce) return;
  let ix = 0, iy = 0;
  const hero = $('#inicio');
  tickers.push((t) => {
    if (S.heroP > 0.95) return;
    const idle = !fine || performance.now() - S.ultimoMov > 2500;
    let tx, ty, nx = 0, ny = 0;
    if (idle) {
      tx = Math.sin(t * 0.0006) * 11 + Math.sin(t * 0.0011) * 3;
      ty = Math.cos(t * 0.00045) * 6;
      nx = tx / 40; ny = ty / 30;
    } else {
      const r = hero.getBoundingClientRect();
      nx = clamp((S.px / innerWidth) * 2 - 1, -1, 1);
      ny = clamp((S.py / innerHeight) * 2 - 1, -1, 1);
      tx = nx * 14; ty = ny * 14;
    }
    ix += (tx - ix) * 0.07; iy += (ty - iy) * 0.07;
    iris.setAttribute('transform', `translate(${ix.toFixed(2)} ${iy.toFixed(2)})`);
    if (tilt && fine) tilt.style.transform = `rotateX(${(-ny * 6).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
  });
}

function iniciarParticulas() {
  const cv = $('#particulas');
  if (!cv || reduce) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr;
  const orbitas = [
    { rx: 0.40, ry: 0.15, tilt: -0.28, n: 32, v: 0.35, c: '#FF7A18' },
    { rx: 0.33, ry: 0.23, tilt: 0.55, n: 30, v: -0.28, c: '#FFB454' },
    { rx: 0.46, ry: 0.11, tilt: 0.95, n: 28, v: 0.45, c: '#FF9A3C' }
  ];
  const ps = [];
  orbitas.forEach((o, i) => { for (let k = 0; k < o.n; k++) ps.push({ o, a: (k / o.n) * 6.283 + i, r: rnd(0.7, 2.1), z: rnd(0.8, 1.2) }); });
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    const r = cv.getBoundingClientRect();
    W = Math.max(10, cv.offsetWidth); H = Math.max(10, cv.offsetHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  medir();
  addEventListener('resize', medir);
  let boost = 0, ux = S.px, uy = S.py;
  tickers.push(() => {
    if (document.hidden || S.heroP > 0.4) return;
    const v = Math.hypot(S.px - ux, S.py - uy); ux = S.px; uy = S.py;
    boost += (clamp(v / 40, 0, 2.5) - boost) * 0.08;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.2)';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const cx = W / 2, cy = H / 2;
    for (const p of ps) {
      p.a += p.o.v * 0.012 * (1 + boost);
      let x = Math.cos(p.a) * p.o.rx * W;
      let y = Math.sin(p.a) * p.o.ry * W;
      const ct = Math.cos(p.o.tilt), st = Math.sin(p.o.tilt);
      const X = cx + x * ct - y * st, Y = cy + x * st + y * ct;
      ctx.fillStyle = p.o.c;
      ctx.shadowColor = p.o.c; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(X, Y, p.r * p.z, 0, 6.283); ctx.fill();
    }
    ctx.shadowBlur = 0;
  });
}

/* Rotador de palabras */
function iniciarRotador() {
  const el = $('#rotador');
  if (!el || reduce || !el.animate) return;
  const palabras = ['lonas', 'vinil', 'uniformes', 'tazas', 'bordados', 'papelería', 'espacios'];
  let i = 0;
  setInterval(() => {
    if (document.hidden) return;
    const sale = el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-110%)', opacity: 0 }], { duration: 260, easing: 'ease-in' });
    sale.onfinish = () => {
      i = (i + 1) % palabras.length;
      el.textContent = palabras[i];
      el.animate([{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
    };
  }, 2200);
}

/* =========================================================
   HEADER, PROGRESO DE LECTURA, MENÚ, RAIL, ANCLAS
   ========================================================= */
function iniciarNavegacion() {
  const cab = $('#cab'), barra = $('#barra'), burger = $('#burger'), menu = $('#menu');
  let ultY = scrollY;
  const enScroll = () => {
    const y = scrollY;
    if (cab) {
      if (y > 220 && y - ultY > 6) cab.classList.add('oculto');
      else if (y - ultY < -6 || y < 220) cab.classList.remove('oculto');
    }
    ultY = y;
    const total = document.documentElement.scrollHeight - innerHeight;
    if (barra) barra.style.transform = `scaleX(${total > 0 ? clamp(y / total) : 0})`;
  };
  addEventListener('scroll', enScroll, { passive: true });
  enScroll();

  const alternar = (abrir) => {
    if (!menu) return;
    menu.classList.toggle('abierto', abrir);
    menu.setAttribute('aria-hidden', String(!abrir));
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    root.classList.toggle('bloq', abrir);
    if (lenis) abrir ? lenis.stop() : lenis.start();
  };
  if (burger) burger.addEventListener('click', () => alternar(!menu.classList.contains('abierto')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu && menu.classList.contains('abierto')) alternar(false); });

  /* Anclas */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-wa') && WHATSAPP) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const dest = $(id);
    if (!dest) return;
    e.preventDefault();
    if (menu && menu.classList.contains('abierto')) alternar(false);
    setTimeout(() => irA(dest), menu && menu.classList.contains('abierto') ? 60 : 0);
  });

  /* Sección activa (rail + nav) */
  const secs = $$('main > section[id]');
  const puntos = $$('.rail a');
  const navs = $$('.cab-nav a');
  let activa = '';
  const marcar = () => {
    const ref = innerHeight * 0.45;
    let id = secs[0] ? secs[0].id : '';
    for (const s of secs) {
      const r = s.getBoundingClientRect();
      if (r.top <= ref) id = s.id;
    }
    if (id === activa) return;
    activa = id;
    puntos.forEach((p) => p.classList.toggle('act', p.dataset.sec === id));
    navs.forEach((n) => n.classList.toggle('act', n.getAttribute('href') === '#' + id));
  };
  addEventListener('scroll', () => requestAnimationFrame(marcar), { passive: true });
  marcar();
}

/* =========================================================
   CURSOR HALO + puntero global
   ========================================================= */
function iniciarPuntero() {
  const halo = $('#halo');
  addEventListener('pointermove', (e) => {
    S.px = e.clientX; S.py = e.clientY;
    S.mx = (e.clientX / innerWidth) * 2 - 1;
    S.my = (e.clientY / innerHeight) * 2 - 1;
    S.ultimoMov = performance.now();
    if (halo && fine && !reduce) {
      halo.style.opacity = '1';
      halo.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (halo) halo.style.opacity = '0'; });
}

/* =========================================================
   MANIFIESTO · palabras que se encienden con el scroll
   ========================================================= */
function iniciarManifiesto() {
  const p = $('#manifiesto');
  if (!p) return;
  const palabras = p.textContent.trim().split(/\s+/);
  p.setAttribute('aria-label', p.textContent.trim());
  p.textContent = '';
  const n = palabras.length;
  palabras.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'pal';
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--r', (i / n).toFixed(3));
    s.textContent = w + (i < n - 1 ? ' ' : '');
    p.appendChild(s);
  });
}

/* =========================================================
   EXPLORADOR DE MUESTRAS DE VINIL
   ========================================================= */
function iniciarVinil() {
  const tabs = $('#tabs'), ul = $('#muestras'), panel = $('#panelMuestras');
  if (!tabs || !ul) return;
  const K = { Blanco: '#f3f3ee', Negro: '#15151a', Rojo: '#d6232a', Azul: '#1f4fd8', Amarillo: '#ffd21a', Verde: '#1f9d4d', Naranja: '#ff7a18', Rosa: '#f06aa8', Plata: '#c4c8cf', Dorado: '#d4a437', Gris: '#8b8f98', Morado: '#7a3bc8' };
  const pl = (...n) => n.map((x) => [x, K[x]]);
  const FAM = {
    'Básico': { t: 'plano', m: pl('Blanco', 'Negro', 'Rojo', 'Azul', 'Amarillo', 'Verde', 'Naranja', 'Rosa', 'Plata', 'Dorado') },
    'Automotivo': { t: 'plano', m: pl('Blanco', 'Negro', 'Rojo', 'Azul', 'Amarillo', 'Verde', 'Naranja', 'Plata', 'Gris', 'Dorado') },
    'Efecto madera': { t: 'madera', m: [['Roble', '#b98b55', '#9c6f3b'], ['Nogal', '#6b4528', '#4e301a'], ['Caoba', '#8a3b22', '#662a17'], ['Cereza', '#a2492c', '#7d3720'], ['Maple', '#dcb67a', '#c49c5e'], ['Wengue', '#3a2820', '#271a14'], ['Pino', '#e0bf86', '#cba46a'], ['Teka', '#9a6b3a', '#7c5429'], ['Gris Madera', '#9a9690', '#7e7a74'], ['Blanco Decapé', '#efe9df', '#d9d1c4']] },
    'Efecto metálico': { t: 'metal', m: [['Cromo', '#f0f3f8', '#8e97a8'], ['Oro', '#f7d774', '#b88a1e'], ['Plata', '#e2e5ea', '#9aa0ab'], ['Oro Rosa', '#f2bfa8', '#b9735c'], ['Rojo Metálico', '#ff5a5a', '#8d1010'], ['Azul Metálico', '#5d8dff', '#12348f'], ['Verde Metálico', '#4ddc8c', '#0c5a33'], ['Morado Metálico', '#b57bff', '#4a1c8f'], ['Negro Metálico', '#4a4d57', '#0a0a0d'], ['Titanio', '#b9bcc4', '#5d616b']] },
    'Colores neón': { t: 'neon', m: [['Amarillo Neón', '#f6ff00'], ['Naranja Neón', '#ff8a00'], ['Rosa Neón', '#ff4fd8'], ['Verde Neón', '#39ff14'], ['Azul Neón', '#1ec8ff'], ['Rojo Neón', '#ff1744'], ['Morado Neón', '#b14bff'], ['Lima Neón', '#c6ff00'], ['Coral Neón', '#ff6b5e'], ['Fucsia Neón', '#ff1ea8']] },
    'Textil': { t: 'plano', m: pl('Blanco', 'Negro', 'Rojo', 'Azul', 'Amarillo', 'Gris', 'Rosa', 'Verde', 'Morado', 'Naranja') },
    'Textil Glitter': { t: 'glitter', m: [['Plata', '#c9ccd4'], ['Oro', '#d9a93a'], ['Rojo', '#d6232a'], ['Rosa', '#f06aa8'], ['Morado', '#7a3bc8'], ['Azul', '#1f4fd8'], ['Verde', '#1f9d4d'], ['Negro', '#1b1b22'], ['Multicolor', '#c050ff'], ['Blanco', '#f3f3ee']] },
    'Textil Holográfico': { t: 'holo', m: [['Plata Holográfico', '#d8dde8'], ['Oro Holográfico', '#e6c46a'], ['Arcoíris Holográfico', '#ff6ec7'], ['Azul Holográfico', '#6ec7ff'], ['Rosa Holográfico', '#ff9ad5'], ['Verde Holográfico', '#7bffb0'], ['Púrpura Holográfico', '#b46eff'], ['Naranja Holográfico', '#ffb36e'], ['Rojo Holográfico', '#ff7a8a'], ['Tornasol Holográfico', '#c9b6ff']] },
    'Textil PU Detalle': { t: 'plano', m: pl('Blanco', 'Negro', 'Rojo', 'Azul', 'Amarillo', 'Verde', 'Rosa', 'Gris', 'Naranja', 'Dorado') },
    'Textil Imprimible': { t: 'imprimible', m: [['Blanco', '#fafafa'], ['Beige', '#e6d8b8'], ['Gris Claro', '#d9dbe0'], ['Blanco Perforado', '#fafafa', 'perf'], ['Transparente', '#eef3f7'], ['180 Micras', '#f1f1ec'], ['100 Micras', '#f6f6f2'], ['PU Detalle', '#e9e9ee'], ['Bloqueo de Luz', '#2a2a30'], ['Canvas Textil', '#e3d9c3']] }
  };
  const botones = $$('button', tabs);

  const pintar = (nombre) => {
    const f = FAM[nombre];
    if (!f) return;
    ul.dataset.t = f.t;
    ul.textContent = '';
    f.m.forEach((m, i) => {
      const li = document.createElement('li');
      li.className = 'nuevo';
      li.style.setProperty('--i', i);
      li.style.setProperty('--c', m[1]);
      if (f.t === 'madera' || f.t === 'metal') li.style.setProperty('--c2', m[2]);
      if (f.t === 'imprimible' && m[2] === 'perf') li.setAttribute('data-perf', '');
      const d = document.createElement('span'); d.className = 'disco';
      const n = document.createElement('span'); n.className = 'nom'; n.textContent = m[0];
      li.append(d, n);
      ul.appendChild(li);
    });
  };
  botones.forEach((b) => b.addEventListener('click', () => {
    botones.forEach((x) => { x.classList.toggle('act', x === b); x.setAttribute('aria-selected', String(x === b)); });
    pintar(b.textContent.trim());
    b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* Tilt 3D del panel + holográfico que gira con el puntero */
  if (panel && fine && !reduce) {
    panel.addEventListener('pointermove', (e) => {
      const r = panel.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      panel.style.setProperty('--trx', (-y * 7).toFixed(2) + 'deg');
      panel.style.setProperty('--try', (x * 9).toFixed(2) + 'deg');
      ul.style.setProperty('--ha', ((x + 0.5) * 360).toFixed(0) + 'deg');
    });
    panel.addEventListener('pointerleave', () => { panel.style.setProperty('--trx', '0deg'); panel.style.setProperty('--try', '0deg'); });
  }
}

/* =========================================================
   ACORDEÓN TEXTIL
   ========================================================= */
function iniciarAcordeon() {
  const ac = $('#acordeon');
  if (!ac) return;
  const items = $$('.ac', ac);
  items.forEach((it) => {
    const bt = $('.ac-bt', it);
    bt.addEventListener('click', () => {
      const abrir = !it.classList.contains('abierto');
      items.forEach((o) => { o.classList.remove('abierto'); $('.ac-bt', o).setAttribute('aria-expanded', 'false'); });
      if (abrir) { it.classList.add('abierto'); bt.setAttribute('aria-expanded', 'true'); }
    });
  });
}

/* =========================================================
   ARTÍCULOS · paneles (tap en móvil) + órbita
   ========================================================= */
function iniciarArticulos() {
  const paneles = $$('#paneles .panel');
  paneles.forEach((p) => {
    p.addEventListener('click', () => {
      if (esAncho()) return;
      const ya = p.classList.contains('activo');
      paneles.forEach((o) => o.classList.remove('activo'));
      if (!ya) p.classList.add('activo');
    });
    p.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); p.click(); }
    });
  });

  const orb = $('#orbita');
  if (!orb) return;
  const items = $$('.orb', orb);
  const n = items.length;
  const posicionar = (t) => {
    const w = orb.clientWidth, h = orb.clientHeight;
    const rx = w * 0.42, ry = h * 0.3;
    items.forEach((el, i) => {
      const a = t * 0.00035 + (i / n) * 6.283;
      const s = Math.sin(a);
      const x = Math.cos(a) * rx, y = s * ry;
      const esc = 0.72 + 0.28 * ((s + 1) / 2);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${esc.toFixed(3)})`;
      el.style.zIndex = String(Math.round((s + 1) * 10));
      el.style.opacity = (0.55 + 0.45 * ((s + 1) / 2)).toFixed(2);
    });
  };
  posicionar(0);
  if (reduce) return;
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(orb);
  tickers.push((t) => { if (visible) posicionar(t); });
}

/* =========================================================
   PAPELERÍA · tilt con brillo hacia el cursor
   ========================================================= */
function iniciarPapeleria() {
  if (!fine || reduce) return;
  $$('.pieza').forEach((p) => {
    p.addEventListener('pointermove', (e) => {
      if (!p.classList.contains('in')) return;
      const r = p.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      p.classList.add('fija');
      p.style.setProperty('--ry', ((x - 0.5) * 14).toFixed(2) + 'deg');
      p.style.setProperty('--rx', ((0.5 - y) * 14).toFixed(2) + 'deg');
      p.style.setProperty('--mx', (x * 100).toFixed(0) + '%');
      p.style.setProperty('--my', (y * 100).toFixed(0) + '%');
    });
    p.addEventListener('pointerleave', () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
  });
}

/* =========================================================
   PROCESO · pasos que se iluminan cuando el orbe llega
   ========================================================= */
function iniciarProceso() {
  const wrap = $('#lineaWrap'), orbe = $('#orbe');
  if (!wrap || !orbe) return;
  const pasos = $$('.paso', wrap);
  let n = 0;
  tickers.push(() => {
    if ((++n) % 4) return;
    const oy = orbe.getBoundingClientRect().top + 11;
    pasos.forEach((p) => {
      const r = p.getBoundingClientRect();
      p.classList.toggle('lit', oy > r.top + 30);
    });
  });
  if (reduce) pasos.forEach((p) => p.classList.add('lit'));
}

/* =========================================================
   COBERTURA · red de luz (canvas)
   ========================================================= */
function iniciarRed() {
  const cv = $('#red');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W, H, dpr, visible = false;
  const medir = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    W = Math.max(10, cv.offsetWidth); H = Math.max(10, cv.offsetHeight);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  medir();
  addEventListener('resize', medir);
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(cv);
  else visible = true;
  const paquetes = Array.from({ length: 7 }, (_, i) => ({ t: i / 7, v: rnd(0.0022, 0.0042), d: i % 2 ? 1 : -1 }));

  const dibujar = (t) => {
    ctx.clearRect(0, 0, W, H);
    const paso = W < 700 ? 34 : 44;
    ctx.fillStyle = 'rgba(255,180,84,.16)';
    for (let x = paso / 2; x < W; x += paso) for (let y = paso / 2; y < H; y += paso) ctx.fillRect(x, y, 1.6, 1.6);
    const A = { x: W * 0.28, y: H * 0.26 };   /* Monterrey: arriba-izquierda */
    const B = { x: W * 0.72, y: H * 0.78 };   /* CDMX: abajo-centro */
    const C = { x: (A.x + B.x) / 2 + W * 0.12, y: Math.min(A.y, B.y) - H * 0.12 };
    ctx.strokeStyle = 'rgba(255,122,24,.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(C.x, C.y, B.x, B.y); ctx.stroke();
    const pt = (u) => {
      const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
      return { x: a * A.x + b * C.x + c * B.x, y: a * A.y + b * C.y + c * B.y };
    };
    ctx.globalCompositeOperation = 'lighter';
    for (const p of paquetes) {
      if (!reduce) { p.t += p.v * p.d; if (p.t > 1) p.t = 0; if (p.t < 0) p.t = 1; }
      const q = pt(p.t);
      const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, 14);
      g.addColorStop(0, 'rgba(255,226,184,1)'); g.addColorStop(0.35, 'rgba(255,122,24,.8)'); g.addColorStop(1, 'rgba(255,122,24,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, 14, 0, 6.283); ctx.fill();
    }
    [A, B].forEach((n, i) => {
      for (let k = 0; k < 3; k++) {
        const u = ((t * 0.0004 + k / 3 + i * 0.2) % 1);
        ctx.strokeStyle = `rgba(255,122,24,${(0.6 * (1 - u)).toFixed(3)})`;
        ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(n.x, n.y, 8 + u * 46, 0, 6.283); ctx.stroke();
      }
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, 26);
      g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#FFB454'); g.addColorStop(1, 'rgba(255,122,24,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n.x, n.y, 26, 0, 6.283); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  };
  dibujar(0);
  if (reduce) return;
  tickers.push((t) => { if (visible && !document.hidden) dibujar(t); });
}

/* =========================================================
   FORMULARIO → WHATSAPP
   ========================================================= */
function iniciarFormulario() {
  const f = $('#formWa');
  if (!f) return;
  const req = [
    { id: 'f-nombre', err: 'e-nombre', msg: 'Escribe tu nombre para saber a quién responder.' },
    { id: 'f-ciudad', err: 'e-ciudad', msg: 'Elige tu ciudad.' },
    { id: 'f-servicio', err: 'e-servicio', msg: 'Elige qué necesitas.' }
  ];
  const validar = (r) => {
    const el = $('#' + r.id), er = $('#' + r.err);
    const ok = el.value.trim() !== '';
    er.textContent = ok ? '' : r.msg;
    el.closest('.campo').classList.toggle('invalido', !ok);
    el.setAttribute('aria-invalid', String(!ok));
    return ok;
  };
  req.forEach((r) => {
    const el = $('#' + r.id);
    el.addEventListener('blur', () => validar(r));
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') validar(r); });
  });
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const oks = req.map(validar);
    if (oks.includes(false)) { const mal = req.find((r) => !validar(r)); if (mal) $('#' + mal.id).focus(); return; }
    if (!WHATSAPP) return;
    const v = (id) => $('#' + id).value.trim();
    const empresa = v('f-empresa');
    const det = v('f-detalles');
    const texto = `Hola Polux Publicidad Total, soy ${v('f-nombre')}${empresa ? ' de ' + empresa : ''}. Estoy en ${v('f-ciudad')} y me interesa ${v('f-servicio')}.${det ? ' ' + det : ''}`;
    window.open(waURL(texto), '_blank', 'noopener');
  });
}

/* =========================================================
   LIGHTBOX DE CARTELES
   ========================================================= */
function iniciarLightbox() {
  const dlg = $('#lightbox');
  if (!dlg || typeof dlg.showModal !== 'function') {
    $$('[data-cartel]').forEach((b) => { b.hidden = true; });
    return;
  }
  const CARTELES = [
    ['001-whatsapp-image-20261207-224842.jpg', 'Cartel «¿Quiénes somos?» de Polux Publicidad Total'],
    ['002-whatsapp-image-20261207-224901.jpg', 'Cartel de artículos publicitarios: serigrafía y tampografía'],
    ['003-whatsapp-image-20261207-224902.jpg', 'Cartel de diseño y comunicación visual'],
    ['004-whatsapp-image-20261207-224902.jpg', 'Cartel de papelería corporativa con diez piezas'],
    ['005-whatsapp-image-20261207-224902.jpg', 'Cartel de plotter de alta resolución y materiales'],
    ['006-whatsapp-image-20261207-224903.jpg', 'Cartel de vinil adherible y textil'],
    ['007-whatsapp-image-20261207-224903.jpg', 'Cartel de publicidad textil: sublimación, bordados y PPF'],
    ['008-whatsapp-image-20261207-224903.jpg', 'Cartel de remodelación con vinil: antes y después']
  ];
  const img = $('#lbImg'), pie = $('#lbPie'), marco = $('#lbMarco');
  let idx = 0, z = 1, tx = 0, ty = 0;
  const aplicar = () => { img.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`; img.classList.toggle('zoom', z > 1); };
  const reset = () => { z = 1; tx = 0; ty = 0; img.style.transformOrigin = '50% 50%'; aplicar(); };
  const mostrar = (i) => {
    idx = (i + CARTELES.length) % CARTELES.length;
    img.src = 'assets/img/' + CARTELES[idx][0];
    img.alt = CARTELES[idx][1];
    pie.textContent = `${idx + 1} / ${CARTELES.length} · ${CARTELES[idx][1]}`;
    reset();
  };
  const abrir = (i) => { mostrar(i); dlg.showModal(); root.classList.add('bloq'); if (lenis) lenis.stop(); };
  const cerrar = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { root.classList.remove('bloq'); if (lenis) lenis.start(); });
  $$('[data-cartel]').forEach((b) => b.addEventListener('click', () => abrir(parseInt(b.dataset.cartel, 10) - 1)));
  $('#lbCerrar').addEventListener('click', cerrar);
  $('#lbPrev').addEventListener('click', () => mostrar(idx - 1));
  $('#lbNext').addEventListener('click', () => mostrar(idx + 1));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) cerrar(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(idx - 1);
    if (e.key === 'ArrowRight') mostrar(idx + 1);
  });
  /* Zoom: doble clic y pellizco */
  img.addEventListener('dblclick', (e) => {
    if (z > 1) { reset(); return; }
    const r = img.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width * 100).toFixed(0)}% ${((e.clientY - r.top) / r.height * 100).toFixed(0)}%`;
    z = 2.4; aplicar();
  });
  const ptrs = new Map();
  let dist0 = 0, z0 = 1, ult = null;
  marco.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, e); ult = { x: e.clientX, y: e.clientY }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; dist0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); z0 = z; } });
  marco.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, e);
    if (ptrs.size === 2 && dist0) {
      const [a, b] = [...ptrs.values()];
      z = clamp(z0 * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / dist0, 1, 4);
      aplicar();
    } else if (ptrs.size === 1 && z > 1 && ult) {
      tx += (e.clientX - ult.x) / z; ty += (e.clientY - ult.y) / z;
      ult = { x: e.clientX, y: e.clientY }; aplicar();
    }
  });
  const soltar = (e) => { ptrs.delete(e.pointerId); dist0 = 0; ult = null; if (z <= 1) reset(); };
  marco.addEventListener('pointerup', soltar);
  marco.addEventListener('pointercancel', soltar);
}

/* =========================================================
   BUCLE ÚNICO + ARRANQUE
   ========================================================= */
function bucle(t) {
  for (const fn of tickers) { try { fn(t); } catch (e) { /* un módulo no debe romper el resto */ } }
  requestAnimationFrame(bucle);
}

function arrancar() {
  const modulos = [
    iniciarWhatsApp, iniciarCargador, iniciarLenis, iniciarManifiesto, iniciarProgreso,
    iniciarRevelados, iniciarCosmos, iniciarOjo, iniciarParticulas, iniciarRotador,
    iniciarNavegacion, iniciarPuntero, iniciarVinil, iniciarAcordeon, iniciarArticulos,
    iniciarPapeleria, iniciarProceso, iniciarRed, iniciarFormulario, iniciarLightbox
  ];
  modulos.forEach((m) => { try { m(); } catch (e) { console.warn('Módulo con error:', m.name, e); } });
  requestAnimationFrame(bucle);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
else arrancar();
