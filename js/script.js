// Header reveal on scroll (throttled with requestAnimationFrame)
let lastScrollTop = 0;
let scrollTicking = false;
const header = document.getElementById("header");

if (header) {
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        const scrollTop = Math.max(
          0,
          window.pageYOffset || document.documentElement.scrollTop
        );
        const hideHeader = scrollTop > lastScrollTop && scrollTop > 80;
        header.style.top = hideHeader ? "-80px" : "0";
        document.documentElement.style.setProperty(
          "--events-sticky-top",
          hideHeader ? "10px" : "76px"
        );
        lastScrollTop = scrollTop;
        scrollTicking = false;
      });
    },
    { passive: true }
  );
}

// Menu toggle
const menu = document.querySelector("#menu");
const menuIcon = menu ? menu.querySelector("i") : null;
const navbar = document.querySelector(".nav");
const navLinks = document.querySelectorAll(
  ".nav-close, .nav-close1, .nav-close2, .nav-close3"
);

if (menu && navbar) {
  const setMenuState = (open) => {
    navbar.classList.toggle("active", open);
    menu.setAttribute("aria-expanded", String(open));
    if (menuIcon) {
      menuIcon.classList.toggle("bx-x", open);
      menuIcon.classList.toggle("bx-menu-alt-right", !open);
    }
  };

  menu.addEventListener("click", () => {
    setMenuState(!navbar.classList.contains("active"));
  });

  navLinks.forEach((link) =>
    link.addEventListener("click", () => setMenuState(false))
  );

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navbar.classList.contains("active")) {
      setMenuState(false);
    }
  });
}

// Gallery popups (1..7)
const galleryModals = [];

function closeAllGalleryModals() {
  galleryModals.forEach((m) => m.classList.remove("active"));
  document.body.style.overflow = "";
}

for (let i = 1; i <= 7; i++) {
  const trigger = document.querySelector(`#gallery${i}`);
  const modal = document.querySelector(`.pictures${i}`);
  const closeBtn = document.querySelector(`.close${i}`);

  if (modal) galleryModals.push(modal);

  if (trigger && modal) {
    trigger.addEventListener("click", () => {
      closeAllGalleryModals();
      modal.classList.add("active");
      modal.scrollTop = 0;
      document.body.style.overflow = "hidden";
    });
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    });
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const anyOpen = galleryModals.some((m) => m.classList.contains("active"));
    if (anyOpen) closeAllGalleryModals();
  }
});

// Places slider + crisp transition
const btns = document.querySelectorAll(".date");
const slides = document.querySelectorAll(".places");
const datesBar = document.querySelector(".dates");
const placesWrapper = document.querySelector(".places-wrapper");

function sliderNav(manual, fromClick = false) {
  btns.forEach((btn) => {
    btn.classList.remove("active");
    btn.setAttribute("aria-pressed", "false");
  });
  slides.forEach((slide) => slide.classList.remove("active"));
  if (btns[manual]) {
    btns[manual].classList.add("active");
    btns[manual].setAttribute("aria-pressed", "true");

    if (fromClick && datesBar && datesBar.scrollWidth > datesBar.clientWidth) {
      const btn = btns[manual];
      const targetLeft =
        btn.offsetLeft - (datesBar.clientWidth - btn.offsetWidth) / 2;
      datesBar.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  }
  if (slides[manual]) {
    slides[manual].classList.add("active");
    if (typeof gsap !== "undefined") {
      gsap.fromTo(
        slides[manual],
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" }
      );
    }
  }

  if (fromClick && placesWrapper && window.innerWidth <= 1024) {
    const rect = placesWrapper.getBoundingClientRect();
    if (rect.top < 110) {
      const stickyHeight = datesBar ? datesBar.offsetHeight : 52;
      const targetY = window.scrollY + rect.top - (88 + stickyHeight);
      window.scrollTo({
        top: Math.max(0, targetY),
        behavior: "smooth",
      });
    }
  }
}

btns.forEach((btn, i) => {
  btn.addEventListener("click", () => {
    sliderNav(i, true);
  });
});

// Reveal animations using IntersectionObserver (replaces 3 scroll listeners)
const revealElements = document.querySelectorAll(
  ".reveal, .reveal-left, .reveal-right"
);

if ("IntersectionObserver" in window && revealElements.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
        } else {
          entry.target.classList.remove("active");
        }
      });
    },
    {
      threshold: 0,
      rootMargin: "0px 0px -120px 0px",
    }
  );

  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("active"));
}

// Interactive Ways to Give cause selector & MoMo copy
const causeCards = document.querySelectorAll(".donate-box[data-cause]");
const pledgeCauseName = document.getElementById("pledge-cause-name");
const pledgeRefCode = document.getElementById("pledge-ref-code");
const copyMomoBtn = document.getElementById("copy-momo-btn");

if (causeCards.length > 0 && pledgeCauseName && pledgeRefCode) {
  causeCards.forEach((card) => {
    card.addEventListener("click", () => {
      causeCards.forEach((item) => {
        item.classList.remove("is-selected");
        item.setAttribute("aria-pressed", "false");
      });
      card.classList.add("is-selected");
      card.setAttribute("aria-pressed", "true");
      pledgeCauseName.textContent = card.dataset.cause || "General Support";
      pledgeRefCode.textContent = card.dataset.ref || "JCF";
    });
  });
}

function attachMomoCopyHandler(buttonEl, defaultLabel) {
  if (!buttonEl) return;
  buttonEl.addEventListener("click", async () => {
    const momoNumber = "0530442951";
    try {
      await navigator.clipboard.writeText(momoNumber);
      buttonEl.textContent = defaultLabel === "Copy" ? "Copied" : "Copied 0530442951";
    } catch {
      buttonEl.textContent = "MoMo: 0530442951";
    }
    window.setTimeout(() => {
      buttonEl.textContent = defaultLabel;
    }, 2400);
  });
}

attachMomoCopyHandler(copyMomoBtn, "Copy MoMo Number");
attachMomoCopyHandler(
  document.getElementById("footer-copy-momo-btn"),
  "Copy"
);

// Keep footer copyright year up to date
const copyrightYearEl = document.getElementById("copyright-year");
if (copyrightYearEl) {
  copyrightYearEl.textContent = String(new Date().getFullYear());
}
