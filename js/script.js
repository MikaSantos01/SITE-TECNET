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
});
