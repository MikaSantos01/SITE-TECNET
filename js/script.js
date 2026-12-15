/* =========================================================
   TECNET – Scripts
   ========================================================= */

/*
 * Número do WhatsApp: [PREENCHER]
 * Formato: código do país + DDD + número, só dígitos. Ex.: "5581999999999".
 * Enquanto estiver vazio, os botões de WhatsApp levam à seção de contato.
 */
const WHATSAPP_NUMERO = "";
const WHATSAPP_MENSAGEM = "Olá! Gostaria de solicitar uma cotação.";

document.addEventListener("DOMContentLoaded", () => {
  const header = document.getElementById("header");
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("menu");
  const links = document.querySelectorAll(".nav__link");

  /* ---------- Links de WhatsApp ---------- */
  document.querySelectorAll(".js-whatsapp").forEach((el) => {
    if (WHATSAPP_NUMERO) {
      el.href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAGEM)}`;
    } else {
      el.href = "#contato";
      el.removeAttribute("target");
    }
  });

  /* ---------- Menu hambúrguer ---------- */
  const closeMenu = () => {
    menu.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  };

  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    toggle.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });

  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- Sombra no header ao rolar ---------- */
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Fade-in ao rolar ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Link ativo no menu ---------- */
  const sections = [...links].map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  const updateActive = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const line = window.scrollY + window.innerHeight / 3;
    let current = sections[0];
    sections.forEach((s) => { if (s.offsetTop <= line) current = s; });
    if (atBottom) current = sections[sections.length - 1];
    links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${current.id}`));
  };
  updateActive();
  window.addEventListener("scroll", updateActive, { passive: true });

  /* ---------- Ano atual no rodapé ---------- */
  document.getElementById("ano").textContent = new Date().getFullYear();

  initHeroWave();
  initAreaTabs();
  initCarousel();
  initPortfolio();
});

/* =========================================================
   Portfólio – filtros e luz que segue o mouse
   ========================================================= */
function initPortfolio() {
  const products = [...document.querySelectorAll(".product")];
  const filters = [...document.querySelectorAll(".filter")];
  if (!products.length) return;

  // Contagem de itens em cada filtro
  filters.forEach((btn) => {
    const cat = btn.dataset.filter;
    const n = cat === "todos" ? products.length : products.filter((p) => p.dataset.category === cat).length;
    btn.querySelector(".filter__count").textContent = n;
  });

  const apply = (cat) => {
    let i = 0;
    products.forEach((p) => {
      const show = cat === "todos" || p.dataset.category === cat;
      p.classList.toggle("is-hidden", !show);
      if (show) {
        // Reinicia a animação de entrada, em sequência
        p.style.setProperty("--i", i++);
        p.style.animation = "none";
        void p.offsetWidth;
        p.style.animation = "";
      }
    });
  };

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      apply(btn.dataset.filter);
    });
  });

  products.forEach((p, i) => {
    p.style.setProperty("--i", i);
    p.addEventListener("pointermove", (e) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--mx", `${e.clientX - r.left}px`);
      p.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

/* =========================================================
   Soluções – abas com imagem
   ========================================================= */
function initAreaTabs() {
  const tabs = [...document.querySelectorAll(".area-tab")];
  if (!tabs.length) return;

  const activate = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panel.classList.toggle("is-active", on);
      panel.hidden = !on;
    });
    if (focus) tab.focus();
    // No celular, mantém a aba escolhida visível na faixa rolável
    tab.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) {
        e.preventDefault();
        activate(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === "Home") {
        e.preventDefault(); activate(tabs[0], true);
      } else if (e.key === "End") {
        e.preventDefault(); activate(tabs[tabs.length - 1], true);
      }
    });
  });
}

/* =========================================================
   Sobre – carrossel de diferenciais (setas + arrastar)
   ========================================================= */
function initCarousel() {
  const track = document.getElementById("diffTrack");
  const prev = document.getElementById("diffPrev");
  const next = document.getElementById("diffNext");
  if (!track) return;

  const step = () => {
    const card = track.querySelector(".diff-card");
    const gap = parseFloat(getComputedStyle(track).columnGap) || 20;
    return card ? card.getBoundingClientRect().width + gap : 300;
  };

  const updateButtons = () => {
    const max = track.scrollWidth - track.clientWidth - 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max;
  };

  prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
  next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  track.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons);
  updateButtons();

  // Arrastar com o mouse (no toque, a rolagem nativa já funciona)
  let startX = 0, startScroll = 0, dragging = false, moved = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    dragging = true; moved = false;
    startX = e.clientX; startScroll = track.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4 && !moved) { moved = true; track.classList.add("is-dragging"); }
    if (moved) track.scrollLeft = startScroll - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      // Solta e encaixa no card mais próximo
      const s = step();
      const target = Math.round(track.scrollLeft / s) * s;
      track.classList.remove("is-dragging");
      track.scrollTo({ left: target, behavior: "smooth" });
    }
  });
}

/* =========================================================
   Hero – malha de pontos em onda que reage ao mouse
   Mistura dois tons: índigo (cor principal) e azul-claro.
   ========================================================= */
function initHeroWave() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || !canvas.getContext) return;

  const card = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TONE_A = "111, 115, 232"; // índigo claro (derivado de #3e4095)
  const TONE_B = "56, 182, 255";  // azul-claro

  const COLS = 64;
  const ROWS = 34;
  const X_RANGE = 3.2;            // largura da malha no "mundo"
  const Z_NEAR = 1;
  const Z_FAR = 6.5;
  const CAM_Y = 1;
  const MOUSE_RADIUS = 150;       // px

  let w = 0, h = 0, focal = 0, originX = 0, horizon = 0, vScale = 0;
  let gradient;
  let time = 0;
  let running = false;
  let rafId = null;

  const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };
  const sx = new Float32Array(COLS * ROWS);
  const sy = new Float32Array(COLS * ROWS);
  const glow = new Float32Array(COLS * ROWS);

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = card.clientWidth;
    h = card.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mobile = w < 760;
    focal = Math.max(w, 700) * 0.5;
    originX = mobile ? w * 0.5 : w * 0.64;
    horizon = mobile ? h * 0.5 : h * 0.4;
    vScale = (h - horizon) * 0.95;

    gradient = ctx.createLinearGradient(w * 0.25, 0, w, h);
    gradient.addColorStop(0, `rgb(${TONE_A})`);
    gradient.addColorStop(0.55, `rgb(${TONE_A})`);
    gradient.addColorStop(1, `rgb(${TONE_B})`);
  }

  function waveHeight(x, z, t) {
    return 0.26 * Math.sin(x * 1.1 + t * 0.6) * Math.cos(z * 0.8 - t * 0.45)
         + 0.12 * Math.sin((x + z) * 0.9 + t * 0.4);
  }

  function computePoints() {
    const strength = mouse.strength;
    const r2 = 2 * MOUSE_RADIUS * MOUSE_RADIUS;

    for (let r = 0; r < ROWS; r++) {
      const z = Z_NEAR + (r / (ROWS - 1)) * (Z_FAR - Z_NEAR);
      const persp = 1 / z;
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const x = -X_RANGE + (c / (COLS - 1)) * X_RANGE * 2;
        const y = waveHeight(x, z, time);

        const px = originX + x * focal * persp;
        let py = horizon + (CAM_Y - y) * vScale * persp;

        // Elevação ao redor do mouse
        let g = 0;
        if (strength > 0.001) {
          const dx = px - mouse.x;
          const dy = py - mouse.y;
          g = strength * Math.exp(-(dx * dx + dy * dy) / r2);
          py -= g * 0.55 * vScale * persp;
        }

        sx[i] = px;
        sy[i] = py;
        glow[i] = g;
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = gradient;
    ctx.fillStyle = gradient;
    ctx.lineWidth = 0.7;

    // Linhas horizontais (uma por fileira, mais fracas ao fundo)
    for (let r = 0; r < ROWS; r++) {
      const depth = 1 - r / (ROWS - 1);
      ctx.globalAlpha = 0.12 + depth * 0.32;
      ctx.beginPath();
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        c === 0 ? ctx.moveTo(sx[i], sy[i]) : ctx.lineTo(sx[i], sy[i]);
      }
      ctx.stroke();
    }

    // Linhas em profundidade
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const i = r * COLS + c;
        r === 0 ? ctx.moveTo(sx[i], sy[i]) : ctx.lineTo(sx[i], sy[i]);
      }
    }
    ctx.stroke();

    // Pontos (crescem e brilham perto do mouse)
    for (let r = 0; r < ROWS; r++) {
      const depth = 1 - r / (ROWS - 1);
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const g = glow[i];
        const size = 0.8 + depth * 1.8 + g * 3;
        ctx.globalAlpha = Math.min(1, 0.35 + depth * 0.65 + g * 0.8);
        ctx.fillRect(sx[i] - size / 2, sy[i] - size / 2, size, size);
      }
    }

    // Brilho suave ao redor do mouse
    if (mouse.strength > 0.01) {
      const halo = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, MOUSE_RADIUS * 1.3);
      halo.addColorStop(0, `rgba(${TONE_B}, ${0.16 * mouse.strength})`);
      halo.addColorStop(1, `rgba(${TONE_B}, 0)`);
      ctx.globalAlpha = 1;
      ctx.fillStyle = halo;
      ctx.fillRect(mouse.x - MOUSE_RADIUS * 1.3, mouse.y - MOUSE_RADIUS * 1.3, MOUSE_RADIUS * 2.6, MOUSE_RADIUS * 2.6);
    }

    // Dissolve a malha perto do horizonte
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 1;
    const fade = ctx.createLinearGradient(0, horizon - h * 0.08, 0, horizon + h * 0.22);
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, horizon + h * 0.22);
    ctx.globalCompositeOperation = "source-over";
  }

  function frame() {
    if (!reduceMotion) time += 0.016;

    // Movimento suave do mouse e da intensidade
    if (mouse.x < -9000) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;
    mouse.strength += (mouse.target - mouse.strength) * 0.06;

    computePoints();
    draw();

    const settling = Math.abs(mouse.target - mouse.strength) > 0.002;
    if (running && (!reduceMotion || settling)) {
      rafId = requestAnimationFrame(frame);
    } else {
      rafId = null;
    }
  }

  function start() {
    running = true;
    if (!rafId) rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();
    mouse.tx = e.clientX - rect.left;
    mouse.ty = e.clientY - rect.top;
    mouse.target = 1;
    if (reduceMotion && running && !rafId) rafId = requestAnimationFrame(frame);
  });
  card.addEventListener("pointerleave", () => {
    mouse.target = 0;
    if (reduceMotion && running && !rafId) rafId = requestAnimationFrame(frame);
  });

  window.addEventListener("resize", () => {
    resize();
    if (!rafId) { computePoints(); draw(); }
  });

  // Só anima quando o hero está visível na tela
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(card);
  } else {
    start();
  }

  resize();
  computePoints();
  draw();
}
