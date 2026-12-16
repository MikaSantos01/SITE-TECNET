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
  const sections = [...links]
    .filter((l) => !l.dataset.openTab) // "Suporte" abre uma aba dentro de Soluções
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);
  const updateActive = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const line = window.scrollY + window.innerHeight / 3;
    let current = sections[0];
    sections.forEach((s) => { if (s.offsetTop <= line) current = s; });
    if (atBottom) current = sections[sections.length - 1];
    links.forEach((l) => l.classList.toggle("is-active", !l.dataset.openTab && l.getAttribute("href") === `#${current.id}`));
  };
  updateActive();
  window.addEventListener("scroll", updateActive, { passive: true });

  /* ---------- Ano atual no rodapé ---------- */
  document.getElementById("ano").textContent = new Date().getFullYear();

  initHeroWave();
  initAreaTabs();
  initLicenses();
  initDiffSlides();
});

/* =========================================================
   Soluções – licenças que aparecem ao passar o mouse pela foto
   ========================================================= */
function initLicenses() {
  const stage = document.getElementById("licStage");
  const items = [...document.querySelectorAll("#licList .lic-item")];
  if (!stage || !items.length) return;

  const card = document.getElementById("licCard");
  const logo = document.getElementById("licLogo");
  const tag = document.getElementById("licTag");
  const name = document.getElementById("licName");
  const text = document.getElementById("licText");
  const laptop = document.getElementById("laptop");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let current = -1;
  let swapTimer = null;
  let previous = -1;
  const show = (i, forcedDir) => {
    if (i === current) return;
    current = i;
    const item = items[i];
    items.forEach((el, k) => el.classList.toggle("is-active", k === i));

    const fill = () => {
      logo.src = item.dataset.logo;
      tag.textContent = item.dataset.tag;
      name.textContent = item.textContent.trim();
      text.textContent = item.dataset.text;
    };

    // A licença desliza pela tela do notebook (na direção do movimento)
    clearTimeout(swapTimer);
    if (reduceMotion || previous < 0 || !card.animate) { fill(); previous = i; return; }
    const dir = forcedDir || (i > previous ? 1 : -1);
    previous = i;
    card.getAnimations().forEach((a) => a.cancel());
    card.animate(
      [{ transform: "translateX(0)", opacity: 1 }, { transform: `translateX(${-40 * dir}%)`, opacity: 0 }],
      { duration: 180, easing: "ease-in", fill: "forwards" }
    );
    swapTimer = setTimeout(() => {
      fill();
      card.getAnimations().forEach((a) => a.cancel());
      card.animate(
        [{ transform: `translateX(${40 * dir}%)`, opacity: 0 }, { transform: "translateX(0)", opacity: 1 }],
        { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
      );
    }, 170);
  };

  // Clique: setas ou o próprio notebook passam a licença
  const next = () => show((current + 1) % items.length, 1);
  const prev = () => show((current - 1 + items.length) % items.length, -1);
  laptop.addEventListener("click", next);
  document.getElementById("licNext").addEventListener("click", next);
  document.getElementById("licPrev").addEventListener("click", prev);

  // Lista ao lado: clicar escolhe a licença
  items.forEach((item, i) => {
    item.addEventListener("click", () => show(i));
  });

  show(0);
}

/* =========================================================
   Soluções – abas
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
    // No celular, mantém a aba escolhida visível na faixa rolável (sem mexer na rolagem da página)
    const strip = tab.parentElement;
    if (strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: tab.offsetLeft - 20, behavior: "smooth" });
    }
  };

  // Links que abrem uma aba direto (ex.: "Suporte" no menu)
  document.querySelectorAll("[data-open-tab]").forEach((link) => {
    link.addEventListener("click", () => {
      const tab = document.getElementById(`tab-${link.dataset.openTab}`);
      if (tab) activate(tab);
    });
  });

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
   Hero – rede de pontos conectados que flutua e reage ao mouse
   Usa tons do azul principal (#3e4095).
   ========================================================= */
function initHeroWave() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas || !canvas.getContext) return;

  const card = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TONE_A = "62, 64, 149";   // azul principal (#3e4095)
  const TONE_B = "127, 130, 216"; // tom claro do mesmo azul
  const LINK = 130;               // distância máxima para ligar dois pontos (px)
  const MOUSE_RADIUS = 180;       // alcance do mouse (px)

  let w = 0, h = 0;
  let points = [];
  let running = false;
  let rafId = null;
  let time = 0;
  const mouse = { x: -9999, y: -9999, active: false };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = card.clientWidth;
    h = card.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Mais pontos à direita, onde não há texto
    const count = Math.min(110, Math.round((w * h) / 9000));
    const mobile = w < 760;
    points = Array.from({ length: count }, () => ({
      x: mobile ? Math.random() * w : w * (0.38 + 0.62 * Math.random()),
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.6 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      tone: Math.random() < 0.65 ? TONE_A : TONE_B,
    }));
  }

  function step() {
    for (const p of points) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      // O mouse puxa os pontos de leve, formando um "nó" de conexões
      if (mouse.active) {
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < MOUSE_RADIUS && d > 1) {
          const f = (1 - d / MOUSE_RADIUS) * 0.6;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    // Linhas entre pontos próximos
    ctx.lineWidth = 1.2;
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${TONE_A}, ${(1 - d / LINK) * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Linhas do mouse até os pontos ao redor
    if (mouse.active) {
      for (const p of points) {
        const d = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        if (d < MOUSE_RADIUS) {
          ctx.strokeStyle = `rgba(${TONE_A}, ${(1 - d / MOUSE_RADIUS) * 0.8})`;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
      }
      const halo = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, MOUSE_RADIUS);
      halo.addColorStop(0, `rgba(${TONE_B}, 0.18)`);
      halo.addColorStop(1, `rgba(${TONE_B}, 0)`);
      ctx.fillStyle = halo;
      ctx.fillRect(mouse.x - MOUSE_RADIUS, mouse.y - MOUSE_RADIUS, MOUSE_RADIUS * 2, MOUSE_RADIUS * 2);
    }

    // Pontos, piscando devagar
    for (const p of points) {
      const twinkle = 0.65 + 0.35 * Math.sin(time * 1.6 + p.phase);
      const near = mouse.active ? Math.max(0, 1 - Math.hypot(mouse.x - p.x, mouse.y - p.y) / MOUSE_RADIUS) : 0;
      ctx.fillStyle = `rgba(${p.tone}, ${Math.min(1, 0.75 * twinkle + near * 0.4)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + near * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame() {
    time += 0.016;
    step();
    draw();
    rafId = running && !reduceMotion ? requestAnimationFrame(frame) : null;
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
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
    if (reduceMotion) draw();
  });
  card.addEventListener("pointerleave", () => {
    mouse.active = false;
    if (reduceMotion) draw();
  });

  window.addEventListener("resize", () => {
    resize();
    if (!rafId) draw();
  });

  // Só anima quando o topo está visível na tela
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop())).observe(card);
  } else {
    start();
  }

  resize();
  draw();
}

/* =========================================================
   Sobre – diferenciais em abas (um por vez, com passagem automática)
   ========================================================= */
function initDiffSlides() {
  const wrap = document.getElementById("diffSlides");
  const tabsBox = document.getElementById("diffTabs");
  if (!wrap || !tabsBox) return;

  const slides = [...wrap.children];
  const DELAY = 6000;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  tabsBox.style.setProperty("--diff-time", `${DELAY}ms`);

  // Uma aba para cada card, com o nome em data-tab
  const tabs = slides.map((slide, i) => {
    slide.id = slide.id || `diff-slide-${i}`;
    slide.setAttribute("role", "tabpanel");
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "diff-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", slide.id);
    tab.textContent = slide.dataset.tab;
    tabsBox.appendChild(tab);
    return tab;
  });

  let current = 0;
  let timer = null;
  let paused = false;

  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const on = k === current;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", String(!on));
    });
    tabs.forEach((t, k) => {
      const on = k === current;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.remove("is-timing");
    });
    // Mantém a aba ativa visível na faixa rolável (celular)
    const tab = tabs[current];
    if (tabsBox.scrollWidth > tabsBox.clientWidth) {
      tabsBox.scrollTo({ left: tab.offsetLeft - 20, behavior: "smooth" });
    }
    restart();
  };

  const restart = () => {
    clearTimeout(timer);
    if (reduceMotion || paused) return;
    const tab = tabs[current];
    void tab.offsetWidth; // reinicia a barrinha do tempo
    tab.classList.add("is-timing");
    timer = setTimeout(() => show(current + 1), DELAY);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => show(i));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); tabs[current].focus(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); tabs[current].focus(); }
    });
  });
  document.getElementById("diffNext")?.addEventListener("click", () => show(current + 1));
  document.getElementById("diffPrev")?.addEventListener("click", () => show(current - 1));

  // Pausa com o mouse em cima e quando a seção não está na tela
  const pause = (on) => {
    paused = on;
    if (on) { clearTimeout(timer); tabs.forEach((t) => t.classList.remove("is-timing")); }
    else restart();
  };
  wrap.addEventListener("mouseenter", () => pause(true));
  wrap.addEventListener("mouseleave", () => pause(false));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => pause(!entry.isIntersecting), { threshold: 0.3 }).observe(wrap);
  }

  // Deslizar no celular
  let startX = null;
  wrap.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  wrap.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  show(0);
}
