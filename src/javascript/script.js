/* Global portfolio interactions + Motion animations (Framer's Motion One for vanilla JS) */

(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function qs(sel, root = document) {
    return root.querySelector(sel);
  }

  function qsa(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function getStoredTheme() {
    return localStorage.getItem("theme");
  }

  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const themeLabel = qs("#themeLabel");
    if (themeLabel) themeLabel.textContent = theme === "dark" ? "Dark" : "Light";
    const themeIcon = qs("#themeIcon");
    if (themeIcon) themeIcon.innerHTML = theme === "dark" ? iconMoon() : iconSun();
  }

  function initTheme() {
    const stored = getStoredTheme();
    if (stored === "dark" || stored === "light") {
      setTheme(stored);
      return;
    }
    const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(systemDark ? "dark" : "light");
  }

  function initThemeToggle() {
    const btn = qs("#themeToggle");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      setTheme(current === "dark" ? "light" : "dark");
    });
  }

  function initMobileNav() {
    const menuBtn = qs("#menuBtn");
    const mobilePanel = qs("#mobilePanel");
    const mobileBackdrop = qs("#mobileBackdrop");
    if (!menuBtn || !mobilePanel || !mobileBackdrop) return;

    function setOpen(open) {
      mobilePanel.setAttribute("data-open", open ? "true" : "false");
      mobilePanel.classList.toggle("translate-x-0", open);
      mobilePanel.classList.toggle("translate-x-full", !open);
      mobileBackdrop.classList.toggle("hidden", !open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) mobilePanel.querySelector("a")?.focus();
    }

    menuBtn.addEventListener("click", () => {
      const open = mobilePanel.getAttribute("data-open") === "true";
      setOpen(!open);
    });

    mobileBackdrop.addEventListener("click", () => setOpen(false));
    qsa("a[data-nav]", mobilePanel).forEach((a) => a.addEventListener("click", () => setOpen(false)));

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (mobilePanel.getAttribute("data-open") === "true") setOpen(false);
    });
  }

  function initActiveNav() {
    const path = (location.pathname || "").toLowerCase();
    qsa("a[data-page]").forEach((a) => {
      const href = (a.getAttribute("href") || "").toLowerCase();
      const isActive = href && (path.endsWith(href.replace("./", "")) || (href.endsWith("index.html") && (path.endsWith("/") || path.endsWith("portfolio/"))));
      if (isActive) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function hideLoadingOverlay() {
    const overlay = qs("#loadingOverlay");
    if (!overlay) return;
    window.setTimeout(() => overlay.setAttribute("data-hidden", "true"), 250);
  }

  function initBackToTop() {
    const btn = qs("#backToTop");
    if (!btn) return;
    const onScroll = () => {
      const visible = window.scrollY > 450;
      btn.setAttribute("data-visible", visible ? "true" : "false");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" }));
  }

  function motionReady() {
    return typeof window.motion !== "undefined" && window.motion?.animate;
  }

  function animatePageIn() {
    if (prefersReducedMotion || !motionReady()) return;
    const main = qs("main");
    if (!main) return;
    window.motion.animate(main, { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] }, { duration: 0.55, easing: "ease-out" });
  }

  function initPageTransitions() {
    if (prefersReducedMotion || !motionReady()) return;
    qsa("a[data-transition]").forEach((a) => {
      a.addEventListener("click", async (e) => {
        const href = a.getAttribute("href");
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
        if (a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        const main = qs("main");
        if (main) {
          await window.motion.animate(main, { opacity: [1, 0], transform: ["translateY(0px)", "translateY(8px)"] }, { duration: 0.25, easing: "ease-in" }).finished;
        }
        location.href = href;
      });
    });
  }

  function initRevealOnScroll() {
    const nodes = qsa("[data-reveal]");
    if (!nodes.length) return;
    if (prefersReducedMotion || !motionReady() || !("IntersectionObserver" in window)) {
      nodes.forEach((el) => el.style.opacity = "1");
      return;
    }

    nodes.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
    });

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          io.unobserve(el);
          window.motion.animate(el, { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] }, { duration: 0.55, easing: "ease-out" });
        }
      },
      { threshold: 0.12 }
    );

    nodes.forEach((el) => io.observe(el));
  }

  function initProgressBars() {
    const root = qs("[data-progress-root]");
    if (!root) return;
    const bars = qsa("[data-progress]", root);
    if (!bars.length) return;

    const setBar = (bar, pct) => {
      bar.style.width = `${pct}%`;
    };

    const animateBar = (bar, pct) => {
      if (prefersReducedMotion || !motionReady()) {
        setBar(bar, pct);
        return;
      }
      window.motion.animate(bar, { width: ["0%", `${pct}%`] }, { duration: 0.9, easing: "ease-out" });
    };

    const run = () => {
      bars.forEach((bar) => {
        const pct = Math.max(0, Math.min(100, Number(bar.getAttribute("data-progress") || "0")));
        animateBar(bar, pct);
      });
    };

    if (!("IntersectionObserver" in window)) {
      run();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          io.disconnect();
          run();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(root);
  }

  function initTestimonialsSlider() {
    const root = qs("[data-testimonials]");
    if (!root) return;
    const slides = qsa("[data-slide]", root);
    const prev = qs("[data-prev]", root);
    const next = qs("[data-next]", root);
    const dots = qs("[data-dots]", root);
    if (!slides.length) return;

    let idx = 0;
    let timer = null;

    function render() {
      slides.forEach((s, i) => s.classList.toggle("hidden", i !== idx));
      if (dots) {
        dots.innerHTML = slides
          .map((_, i) => `<button class="icon-btn w-9 h-9 ${i === idx ? "border-[rgba(99,102,241,0.55)]" : ""}" aria-label="Go to testimonial ${i + 1}" data-dot="${i}">${i + 1}</button>`)
          .join("");
        qsa("[data-dot]", dots).forEach((b) =>
          b.addEventListener("click", () => {
            idx = Number(b.getAttribute("data-dot"));
            render();
            restart();
          })
        );
      }
    }

    function restart() {
      if (timer) window.clearInterval(timer);
      timer = window.setInterval(() => {
        idx = (idx + 1) % slides.length;
        render();
      }, 6500);
    }

    prev?.addEventListener("click", () => {
      idx = (idx - 1 + slides.length) % slides.length;
      render();
      restart();
    });

    next?.addEventListener("click", () => {
      idx = (idx + 1) % slides.length;
      render();
      restart();
    });

    render();
    restart();
  }

  function initProjectFiltering() {
    const root = qs("[data-projects]");
    if (!root) return;
    const buttons = qsa("[data-filter]", root);
    const cards = qsa("[data-project-card]", root);
    if (!buttons.length || !cards.length) return;

    function setActive(btn) {
      buttons.forEach((b) => b.classList.remove("border-[rgba(99,102,241,0.55)]"));
      btn.classList.add("border-[rgba(99,102,241,0.55)]");
    }

    function apply(filter) {
      cards.forEach((card) => {
        const tags = (card.getAttribute("data-tags") || "").split(",").map((t) => t.trim().toLowerCase());
        const show = filter === "all" ? true : tags.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = (btn.getAttribute("data-filter") || "all").toLowerCase();
        setActive(btn);
        apply(filter);
      });
    });

    setActive(buttons[0]);
    apply((buttons[0].getAttribute("data-filter") || "all").toLowerCase());
  }

  function initContactForm() {
    const form = qs("#contactForm");
    if (!form) return;
    const modal = qs("#successModal");
    const closeBtn = qs("#closeSuccessModal");
    const backdrop = qs("#successBackdrop");

    function close() {
      if (!modal) return;
      modal.setAttribute("aria-hidden", "true");
      closeBtn?.blur();
    }

    function open() {
      if (!modal) return;
      modal.setAttribute("aria-hidden", "false");
      closeBtn?.focus();
      if (!prefersReducedMotion && motionReady()) {
        const panel = qs("#successPanel");
        if (panel) window.motion.animate(panel, { opacity: [0, 1], transform: ["translateY(10px)", "translateY(0px)"] }, { duration: 0.35, easing: "ease-out" });
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.reset();
      open();
    });

    closeBtn?.addEventListener("click", close);
    backdrop?.addEventListener("click", close);
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (modal?.getAttribute("aria-hidden") === "false") close();
    });
  }

  function iconSun() {
    return `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z" stroke="currentColor" stroke-width="2"/>
        <path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `;
  }

  function iconMoon() {
    return `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M21 13.2A8.5 8.5 0 0 1 10.8 3 7.5 7.5 0 1 0 21 13.2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initThemeToggle();
    initMobileNav();
    initActiveNav();
    initBackToTop();
    initRevealOnScroll();
    initProgressBars();
    initTestimonialsSlider();
    initProjectFiltering();
    initContactForm();
    initPageTransitions();
    hideLoadingOverlay();
    animatePageIn();
  });
})();

