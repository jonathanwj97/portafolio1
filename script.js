const root = document.documentElement;
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector("[data-nav-links]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const year = document.querySelector("[data-year]");
const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-img]");
const lightboxCaption = document.querySelector("[data-lightbox-caption]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const revealItems = document.querySelectorAll(
  ".hero-content > *, .hero-media, .section-heading, .about-grid > *, .skill-card, .project-card, .timeline article, .contact > *, .footer > *"
);

year.textContent = new Date().getFullYear();

const savedTheme = localStorage.getItem("portfolio-theme");
if (savedTheme === "dark") {
  root.classList.add("dark");
  themeToggle.textContent = "☀";
}

navToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion) {
  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--reveal-delay", `${Math.min((index % 6) * 85, 340)}ms`);
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px",
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));

  let ticking = false;

  const updateAmbientScroll = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;

    root.style.setProperty("--scroll-progress", progress.toFixed(4));
    root.style.setProperty("--ambient-shift", `${Math.round(progress * 120)}px`);
    root.style.setProperty("--scene-tilt", `${(progress * 14 - 7).toFixed(2)}deg`);
    ticking = false;
  };

  const requestAmbientUpdate = () => {
    if (!ticking) {
      window.requestAnimationFrame(updateAmbientScroll);
      ticking = true;
    }
  };

  updateAmbientScroll();
  window.addEventListener("scroll", requestAmbientUpdate, { passive: true });
  window.addEventListener("resize", requestAmbientUpdate);
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const openLightbox = (image) => {
  lightboxImage.src = image.currentSrc || image.src;
  lightboxImage.alt = image.alt;
  lightboxCaption.textContent = image.alt;
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
};

const closeLightbox = () => {
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.style.overflow = "";
};

document.querySelectorAll("[data-lightbox-image]").forEach((image) => {
  image.addEventListener("click", () => openLightbox(image));
  image.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLightbox(image);
    }
  });
  image.setAttribute("tabindex", "0");
  image.setAttribute("role", "button");
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) {
    closeLightbox();
  }
});

themeToggle.addEventListener("click", () => {
  const isDark = root.classList.toggle("dark");
  localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
  themeToggle.textContent = isDark ? "☀" : "☾";
});
