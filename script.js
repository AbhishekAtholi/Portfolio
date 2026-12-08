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
  initCustomCursor();
  initHeroAvatar3D();
  initScrollReveal();
  initTiltCards();
  initCopyToast();
  initCaseStudyModal();
  initCommandPalette();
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

/* 4. Custom Cursor (Desktop Only) */
function initCustomCursor() {
  if (prefersReducedMotion || isTouch) return;
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (!dot || !ring) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let rx = mx;
  let ry = my;

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = `${mx}px`;
    dot.style.top = `${my}px`;
  });

  function loop() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(loop);
  }
  loop();

  document.querySelectorAll("a, button").forEach((el) => {
    el.addEventListener("mouseenter", () => ring.classList.add("active"));
    el.addEventListener("mouseleave", () => ring.classList.remove("active"));
  });
}

/* 5. Hero 3D Avatar Tilt (max 8deg) + Multi-Layer Parallax + Click Bounce */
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

/* 10. Command Palette (Ctrl/Cmd + K) */
function initCommandPalette() {
  const modal = document.getElementById("cmdModal");
  const openBtn = document.getElementById("openCmdBtn");
  const input = document.getElementById("cmdInput");
  const list = document.getElementById("cmdList");
  if (!modal || !input || !list) return;

  const commands = [
    { label: "Go to Home", tag: "Hero", run: () => { location.hash = "#hero"; } },
    { label: "Go to About Me", tag: "Section", run: () => { location.hash = "#about"; } },
    { label: "Go to Services", tag: "Section", run: () => { location.hash = "#services"; } },
    { label: "Go to My Journey", tag: "Experience", run: () => { location.hash = "#experience"; } },
    { label: "Go to What I've Built", tag: "Work", run: () => { location.hash = "#projects"; } },
    { label: "Go to My Toolkit", tag: "Skills", run: () => { location.hash = "#skills"; } },
    { label: "Go to Contact", tag: "Hire", run: () => { location.hash = "#contact"; } },
    { label: "Download Resume (PDF)", tag: "Action", run: () => {
      const a = document.createElement("a");
      a.href = "./public/Abhishek_A_Resume.pdf";
      a.download = "Abhishek_A_Resume.pdf";
      a.click();
    }},
    { label: "View Resume (PDF)", tag: "New Tab", run: () => window.open("./public/Abhishek_A_Resume.pdf", "_blank", "noopener,noreferrer") },
    { label: "Message on WhatsApp", tag: "External", run: () => window.open("https://wa.me/918088824279?text=Hi%20Abhishek%2C%20I%20saw%20your%20portfolio", "_blank", "noopener,noreferrer") },
    { label: "Email Abhishek A", tag: "Mailto", run: () => { location.href = "mailto:abhishekatholi42@gmail.com"; } },
    { label: "Copy Email Address", tag: "Clipboard", run: triggerCopyEmail },
    { label: "Open LinkedIn", tag: "External", run: () => window.open("https://www.linkedin.com/in/abhishekatholi/", "_blank", "noopener,noreferrer") },
    { label: "Open GitHub", tag: "External", run: () => window.open("https://github.com/AbhishekAtholi", "_blank", "noopener,noreferrer") },
  ];

  let filtered = [...commands];
  let selectedIdx = 0;

  function render() {
    list.innerHTML = filtered
      .map((cmd, i) => `<li class="cmd-item ${i === selectedIdx ? "selected" : ""}" data-idx="${i}"><span>${cmd.label}</span><span>${cmd.tag}</span></li>`)
      .join("");
    list.querySelectorAll(".cmd-item").forEach((el) => {
      el.addEventListener("click", () => {
        const idx = parseInt(el.getAttribute("data-idx"), 10);
        close();
        filtered[idx]?.run();
      });
    });
  }

  function open() {
    modal.hidden = false;
    input.value = "";
    filtered = [...commands];
    selectedIdx = 0;
    render();
    setTimeout(() => input.focus(), 20);
  }

  function close() {
    modal.hidden = true;
  }

  openBtn?.addEventListener("click", open);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
    selectedIdx = 0;
    render();
  });

  window.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      modal.hidden ? open() : close();
      return;
    }
    if (modal.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIdx = (selectedIdx + 1) % Math.max(filtered.length, 1);
      render();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIdx = (selectedIdx - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
      render();
    } else if (e.key === "Enter" && filtered[selectedIdx]) {
      e.preventDefault();
      const action = filtered[selectedIdx].run;
      close();
      action();
    }
  });
}
