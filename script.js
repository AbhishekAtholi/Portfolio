/* ==========================================================================
   ABHISHEK A — CREAM / LIME EDITORIAL PORTFOLIO INTERACTIONS
   ========================================================================== */

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouch = window.matchMedia("(hover: none)").matches;
const isMobile = () => window.innerWidth <= 768;

document.addEventListener("DOMContentLoaded", () => {
  initHeaderScroll();
  initActiveSectionNav();
  initMobileMenu();
  initHeroAvatar3D();
  initScrollReveal();
  initTiltCards();
  initCopyToast();
  initCaseStudyModal();
});

/* 1. Sticky Navbar */
function initHeaderScroll() {
  const header = document.getElementById("siteHeader");
  if (!header) return;
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 18);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* 2. Active-Section Lime Underline */
function initActiveSectionNav() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link[data-section]");
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("data-section") === id));
      });
    },
    { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* 3. Mobile Menu */
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const drawer = document.getElementById("mobileNav");
  if (!toggle || !drawer) return;

  toggle.addEventListener("click", () => {
    const isOpen = drawer.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* 4. Hero 3D Avatar Tilt (max 8deg) + Multi-Layer Parallax + Click Bounce */
function initHeroAvatar3D() {
  const stage = document.getElementById("avatarStage");
  const sticker = document.getElementById("avatarSticker");
  if (!stage || !sticker) return;

  // Click = small bounce
  sticker.addEventListener("click", () => {
    if (prefersReducedMotion) return;
    sticker.classList.remove("bouncing");
    void sticker.offsetWidth;
    sticker.classList.add("bouncing");
  });

  if (prefersReducedMotion || isTouch || isMobile()) return;

  const layers = stage.querySelectorAll(".parallax-layer[data-depth]");
  stage.addEventListener("mousemove", (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    const rotX = (-ny * 16).toFixed(2); // max 8deg
    const rotY = (nx * 16).toFixed(2);  // max 8deg

    layers.forEach((layer) => {
      const depth = parseFloat(layer.getAttribute("data-depth") || "20");
      const tx = (nx * depth).toFixed(1);
      const ty = (ny * depth).toFixed(1);

      if (layer === sticker) {
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      } else if (layer.classList.contains("avatar-offset-ring")) {
        layer.style.transform = `translate3d(${12 + parseFloat(tx)}px, ${12 + parseFloat(ty)}px, 0)`;
      } else if (layer.classList.contains("paper-sticker")) {
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(-6deg)`;
      } else if (layer.classList.contains("sticker-meta")) {
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(-6deg)`;
      } else if (layer.classList.contains("sticker-shopify")) {
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(6deg)`;
      } else {
        layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }
    });
  });

  stage.addEventListener("mouseleave", () => {
    layers.forEach((layer) => {
      layer.style.transform = "";
    });
  });
}

/* 6. Scroll Reveal */
function initScrollReveal() {
  const items = document.querySelectorAll(".reveal-up");
  if (!items.length) return;
  if (prefersReducedMotion) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el) => observer.observe(el));
}

/* 7. Card Hover Tilt */
function initTiltCards() {
  if (prefersReducedMotion || isTouch) return;
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * 6).toFixed(2)}deg) rotateY(${((px - 0.5) * 6).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

/* 8. Copy Email Toast */
function triggerCopyEmail() {
  const email = "abhishekatholi42@gmail.com";
  const toast = document.getElementById("copyToast");
  navigator.clipboard?.writeText(email).then(() => {
    if (!toast) return;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }).catch(() => {
    window.location.href = `mailto:${email}`;
  });
}

function initCopyToast() {
  const btn = document.getElementById("copyEmailBtn");
  if (btn) btn.addEventListener("click", triggerCopyEmail);
}

/* 9. Case Study Modal */
function initCaseStudyModal() {
  const modal = document.getElementById("caseModal");
  const closeBtn = document.getElementById("closeCaseModal");
  const titleEl = document.getElementById("caseModalTitle");
  const kickerEl = document.getElementById("caseModalKicker");
  const bodyEl = document.getElementById("caseModalBody");
  const contactBtn = document.getElementById("modalContactBtn");
  if (!modal) return;

  const data = {
    shopify: {
      kicker: "Case Study 01 · E-commerce",
      title: "Shopify E-commerce & Dropshipping",
      problem: "Needed a validated product catalog and reliable storefront operations from scratch.",
      did: "Handled product research, Shopify Admin setup, high-converting product listings, and end-to-end dropshipping order management.",
      result: "Built a fully operational Shopify storefront aligned for Meta Ads acquisition and fulfillment.",
    },
    webdeploy: {
      kicker: "Case Study 02 · Web & Deployment",
      title: "Custom Website Design, Build & Deployment",
      problem: "Generic templates felt slow and lacked custom conversion flows.",
      did: "Designed and coded responsive websites using HTML5, CSS3, JavaScript, and React.js, then configured hosting and live production deployment.",
      result: "Shipped fast, responsive custom sites with clean UI and reliable deployment.",
    },
    ai: {
      kicker: "Case Study 03 · Content & Analytics",
      title: "AI-Powered Content & Retention System",
      problem: "Manual content creation and performance reporting slowed weekly iteration.",
      did: "Combined AI content/video workflows (ChatGPT, Claude, Gemini, Perplexity) with Tableau, Excel, and Google Sheets retention tracking.",
      result: "Faster short-form output guided directly by audience retention metrics.",
    },
  };

  const closeModal = () => { modal.hidden = true; };

  document.querySelectorAll(".case-btn[data-case]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = data[btn.getAttribute("data-case")];
      if (!item) return;
      kickerEl.textContent = item.kicker;
      titleEl.textContent = item.title;
      bodyEl.innerHTML = `
        <p><strong>Problem:</strong> ${item.problem}</p>
        <p><strong>What I did:</strong> ${item.did}</p>
        <p><strong>Result:</strong> ${item.result}</p>
      `;
      modal.hidden = false;
    });
  });

  closeBtn?.addEventListener("click", closeModal);
  contactBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}
