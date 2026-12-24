const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
const siteHeader = document.querySelector(".site-header");
const hero = document.querySelector(".hero");
const heroBackground = document.querySelector(".hero-background-slides");
const heroCloudLayer = document.querySelector(".hero-cloud-layer");
const logoVideo = document.querySelector(".logo-animation-source");
const logoCanvas = document.querySelector(".logo-animation");
const introVideo = document.querySelector(".about-intro-source");
const introCanvas = document.querySelector(".about-intro-animation");
const aboutVideo = document.querySelector(".about-bearing-source");
const aboutCanvas = document.querySelector(".about-bearing-animation");

const brandList = document.querySelector(".brand-list");
document.querySelectorAll(".brand-track").forEach((brandTrack) => {
  const brandSet = brandTrack.querySelector(".brand-set");
  if (!brandSet) return;

  for (let copy = 0; copy < 2; copy += 1) {
    const repeatedBrandSet = brandSet.cloneNode(true);
    repeatedBrandSet.setAttribute("aria-hidden", "true");
    repeatedBrandSet.querySelectorAll(".brand-logo").forEach((logo) => logo.setAttribute("aria-hidden", "true"));
    brandTrack.append(repeatedBrandSet);
  }
});

brandList?.addEventListener("click", () => {
  const isPaused = brandList.classList.toggle("is-paused");
  brandList.setAttribute("aria-label", isPaused ? "الماركات المتوفرة - الحركة متوقفة مؤقتًا" : "الماركات المتوفرة");
});

const sectorList = document.querySelector(".sector-list");
const sectorScrollButton = document.querySelector(".sector-scroll-button");
sectorScrollButton?.addEventListener("click", () => {
  const lastSector = sectorList?.querySelector(".sector-card:last-child");
  if (!sectorList || !lastSector) return;

  lastSector.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "nearest",
    inline: "end"
  });
});

const createBackgroundRemover = (width, height, isBackgroundPixel) => {
  const pixelCount = width * height;
  const backgroundPixels = new Uint8Array(pixelCount);
  const fillQueue = new Uint32Array(pixelCount);

  return (pixels) => {
    let queueStart = 0;
    let queueEnd = 0;
    backgroundPixels.fill(0);

    const addBackgroundPixel = (index) => {
      const offset = index * 4;
      if (!backgroundPixels[index] && isBackgroundPixel(pixels[offset], pixels[offset + 1], pixels[offset + 2])) {
        backgroundPixels[index] = 1;
        fillQueue[queueEnd++] = index;
      }
    };

    for (let x = 0; x < width; x += 1) {
      addBackgroundPixel(x);
      addBackgroundPixel((height - 1) * width + x);
    }
    for (let y = 1; y < height - 1; y += 1) {
      addBackgroundPixel(y * width);
      addBackgroundPixel(y * width + width - 1);
    }

    while (queueStart < queueEnd) {
      const index = fillQueue[queueStart++];
      const x = index % width;
      if (x > 0) addBackgroundPixel(index - 1);
      if (x < width - 1) addBackgroundPixel(index + 1);
      if (index >= width) addBackgroundPixel(index - width);
      if (index < pixelCount - width) addBackgroundPixel(index + width);
    }

    for (let index = 0; index < queueEnd; index += 1) {
      pixels[fillQueue[index] * 4 + 3] = 0;
    }
  };
};

const logoContext = logoCanvas.getContext("2d", { willReadFrequently: true });

if (!logoContext) {
  console.error("Unable to create a canvas context for the animated logo.");
  logoCanvas.hidden = true;
  logoVideo.classList.remove("logo-animation-source");
} else {
  const removeLogoBackground = createBackgroundRemover(
    logoCanvas.width,
    logoCanvas.height,
    (red, green, blue) => {
      const minimum = Math.min(red, green, blue);
      return minimum >= 232 && Math.max(red, green, blue) - minimum <= 30;
    }
  );

  const drawKeyedFrame = () => {
    logoContext.drawImage(logoVideo, 0, 0, logoCanvas.width, logoCanvas.height);
    const frame = logoContext.getImageData(0, 0, logoCanvas.width, logoCanvas.height);
    removeLogoBackground(frame.data);
    logoContext.putImageData(frame, 0, 0);
  };

  const startRendering = () => {
    let lastRenderedTime = -1;
    const renderFrame = () => {
      if (logoVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && logoVideo.currentTime !== lastRenderedTime) {
        drawKeyedFrame();
        lastRenderedTime = logoVideo.currentTime;
      }
    };
    renderFrame();
    window.setInterval(renderFrame, 33);
  };
  if (logoVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    startRendering();
  } else {
    logoVideo.addEventListener("loadeddata", startRendering, { once: true });
  }
}

logoVideo.addEventListener("error", () => {
  console.error("Unable to load the animated logo video.");
});
logoVideo.play().catch((error) => {
  console.error("Unable to play the animated logo video:", error);
});

const introContext = introCanvas.getContext("2d", { willReadFrequently: true });
if (!introContext) {
  console.error("Unable to create a canvas context for the about-section intro video.");
  introCanvas.hidden = true;
} else {
  const removeIntroBackground = createBackgroundRemover(
    introCanvas.width,
    introCanvas.height,
    (red, green, blue) => {
      const minimum = Math.min(red, green, blue);
      return minimum >= 232 && Math.max(red, green, blue) - minimum <= 30;
    }
  );

  const drawIntroFrame = () => {
    introContext.drawImage(introVideo, 0, 0, introCanvas.width, introCanvas.height);
    const frame = introContext.getImageData(0, 0, introCanvas.width, introCanvas.height);
    removeIntroBackground(frame.data);
    introContext.putImageData(frame, 0, 0);
  };

  const startIntroRendering = () => {
    let lastRenderedTime = -1;
    const renderFrame = () => {
      if (introVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && introVideo.currentTime !== lastRenderedTime) {
        drawIntroFrame();
        lastRenderedTime = introVideo.currentTime;
      }
    };
    renderFrame();
    window.setInterval(renderFrame, 41);
  };

  if (introVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    startIntroRendering();
  } else {
    introVideo.addEventListener("loadeddata", startIntroRendering, { once: true });
  }
}

introVideo.addEventListener("error", () => {
  console.error("Unable to load the about-section intro video.");
});
introVideo.play().catch((error) => {
  console.error("Unable to play the about-section intro video:", error);
});

const aboutContext = aboutCanvas.getContext("2d", { willReadFrequently: true });
if (!aboutContext) {
  console.error("Unable to create a canvas context for the about-section video.");
  aboutCanvas.hidden = true;
} else {
  const removeAboutBackground = createBackgroundRemover(
    aboutCanvas.width,
    aboutCanvas.height,
    (red, green, blue) => {
      const minimum = Math.min(red, green, blue);
      return minimum >= 170 && Math.max(red, green, blue) - minimum <= 42;
    }
  );

  const drawAboutFrame = () => {
    aboutContext.drawImage(aboutVideo, 0, 0, aboutCanvas.width, aboutCanvas.height);
    const frame = aboutContext.getImageData(0, 0, aboutCanvas.width, aboutCanvas.height);
    removeAboutBackground(frame.data);
    aboutContext.putImageData(frame, 0, 0);
  };

  const startAboutRendering = () => {
    let lastRenderedTime = -1;
    const renderFrame = () => {
      if (aboutVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && aboutVideo.currentTime !== lastRenderedTime) {
        drawAboutFrame();
        lastRenderedTime = aboutVideo.currentTime;
      }
    };
    renderFrame();
    window.setInterval(renderFrame, 41);
  };

  if (aboutVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    startAboutRendering();
  } else {
    aboutVideo.addEventListener("loadeddata", startAboutRendering, { once: true });
  }
}

aboutVideo.addEventListener("error", () => {
  console.error("Unable to load the about-section bearing video.");
});
aboutVideo.play().catch((error) => {
  console.error("Unable to play the about-section bearing video:", error);
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "فتح القائمة" : "إغلاق القائمة");
  mainNav.classList.toggle("is-open", !isExpanded);
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "فتح القائمة");
    mainNav.classList.remove("is-open");
  }
});

const revealElements = document.querySelectorAll(
  ".trust-strip-title, .sector-card, .about-grid, .brands-heading, .brand-logo, .branches-heading, .branch-gallery, .contact-inner, .contact-option, .hero h1, .section-heading h2, .contact-inner h2, .branch-gallery-brand h3"
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroSlides = Array.from(document.querySelectorAll(".hero-slide"));
const heroSlideControls = Array.from(document.querySelectorAll(".hero-slide-control"));
const heroSlideControlGroup = document.querySelector(".hero-slide-controls");
let activeHeroSlide = heroSlides.findIndex((slide) => slide.classList.contains("is-active"));
hero.classList.toggle("is-airplane-slide", heroSlides[activeHeroSlide]?.classList.contains("hero-slide-airplane"));
let heroSlideTransitioning = false;
let pendingHeroSlide = null;
let heroAutoAdvanceTimer;
let heroAutoAdvancePaused = false;
let heroVideoPinned = false;

const playHeroSlideVideo = (slide) => {
  const video = slide.querySelector(".hero-slide-video");
  if (video) {
    video.play().catch((error) => {
      if (error?.name === "AbortError") return;
      console.error("Unable to play the main branch video:", error);
    });
  }
};

const activeHeroSlideElement = heroSlides[activeHeroSlide];
if (activeHeroSlideElement?.querySelector(".hero-slide-video")) {
  heroVideoPinned = true;
  playHeroSlideVideo(activeHeroSlideElement);
}

const showHeroSlide = (nextIndex, playVideo = false) => {
  if (!heroSlides[nextIndex]) return;
  if (nextIndex === activeHeroSlide) {
    heroSlides.forEach((slide, index) => {
      slide.classList.toggle("is-active", index === nextIndex);
      slide.classList.remove("is-entering");
    });
    heroSlideControls.forEach((control) => {
      const isActive = Number(control.dataset.slideIndex) === nextIndex;
      control.classList.toggle("is-active", isActive);
      control.setAttribute("aria-pressed", String(isActive));
    });
    hero.classList.toggle("is-airplane-slide", heroSlides[nextIndex].classList.contains("hero-slide-airplane"));
    return;
  }

  const outgoingSlide = heroSlides[activeHeroSlide];
  const incomingSlide = heroSlides[nextIndex];
  const incomingIsAirplane = incomingSlide.classList.contains("hero-slide-airplane");
  outgoingSlide.classList.remove("is-active");
  incomingSlide.classList.add("is-entering");
  incomingSlide.classList.add("is-active");
  outgoingSlide.querySelector(".hero-slide-video")?.pause();
  activeHeroSlide = nextIndex;
  hero.classList.toggle("is-airplane-slide", incomingIsAirplane);
  if (playVideo) playHeroSlideVideo(incomingSlide);
  heroSlideControls.forEach((control) => {
    const isActive = Number(control.dataset.slideIndex) === nextIndex;
    control.classList.toggle("is-active", isActive);
    control.setAttribute("aria-pressed", String(isActive));
  });

  window.setTimeout(() => {
    incomingSlide.classList.remove("is-entering");
  }, 1300);
};

const scheduleHeroAdvance = () => {
  window.clearTimeout(heroAutoAdvanceTimer);
  if (prefersReducedMotion || heroAutoAdvancePaused || heroVideoPinned) return;
  heroAutoAdvanceTimer = window.setTimeout(() => {
    if (document.visibilityState === "visible") {
      showHeroSlide((activeHeroSlide + 1) % heroSlides.length);
    }
    scheduleHeroAdvance();
  }, 5200);
};

heroSlideControls.forEach((control) => {
  control.addEventListener("click", () => {
    const nextIndex = Number(control.dataset.slideIndex);
    const nextSlide = heroSlides[nextIndex];
    heroVideoPinned = Boolean(nextSlide?.querySelector(".hero-slide-video"));
    if (heroVideoPinned) playHeroSlideVideo(nextSlide);
    showHeroSlide(nextIndex, heroVideoPinned);
    scheduleHeroAdvance();
  });
});

heroSlideControlGroup.addEventListener("pointerenter", () => {
  heroAutoAdvancePaused = true;
  window.clearTimeout(heroAutoAdvanceTimer);
});
heroSlideControlGroup.addEventListener("pointerleave", () => {
  heroAutoAdvancePaused = false;
  scheduleHeroAdvance();
});
heroSlideControlGroup.addEventListener("focusin", () => {
  heroAutoAdvancePaused = true;
  window.clearTimeout(heroAutoAdvanceTimer);
});
heroSlideControlGroup.addEventListener("focusout", (event) => {
  if (!heroSlideControlGroup.contains(event.relatedTarget)) {
    heroAutoAdvancePaused = false;
    scheduleHeroAdvance();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") {
    scheduleHeroAdvance();
  } else {
    window.clearTimeout(heroAutoAdvanceTimer);
  }
});
scheduleHeroAdvance();

let scrollUpdatePending = false;
const updateScrollPresentation = () => {
  const scrollY = window.scrollY;
  siteHeader.classList.toggle("is-scrolled", scrollY > window.innerHeight * 0.3);
  if (!prefersReducedMotion) {
    const heroScroll = Math.min(scrollY, hero.offsetHeight);
    heroBackground.style.setProperty("--hero-parallax", `${heroScroll * 0.22}px`);
    heroCloudLayer.style.setProperty("--cloud-parallax", `${-heroScroll * 0.16}px`);
  }
  scrollUpdatePending = false;
};
const scheduleScrollPresentation = () => {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  window.requestAnimationFrame(updateScrollPresentation);
};
window.addEventListener("scroll", scheduleScrollPresentation, { passive: true });
window.addEventListener("resize", scheduleScrollPresentation);
updateScrollPresentation();

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        if (entry.target.matches(".trust-strip-title, .section-heading h2, .contact-inner h2, .branch-gallery-brand h3")) {
          entry.target.classList.add("animated-writing");
        }
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -28px 0px" });

  revealElements.forEach((element, index) => {
    element.classList.add("scroll-reveal");
    element.style.setProperty("--reveal-delay", `${(index % 5) * 65}ms`);
    revealObserver.observe(element);
  });
  document.documentElement.classList.add("motion-ready");
}

const quickContact = document.querySelector(".quick-contact");
const quickContactToggle = quickContact.querySelector(".quick-contact-toggle");
const quickContactDrag = quickContact.querySelector(".quick-contact-drag");
quickContactToggle.addEventListener("click", () => {
  const isCollapsed = quickContact.classList.toggle("is-collapsed");
  quickContactToggle.textContent = isCollapsed ? "+" : "×";
  quickContactToggle.setAttribute("aria-expanded", String(!isCollapsed));
  quickContactToggle.setAttribute("aria-label", isCollapsed ? "إظهار شريط التواصل" : "إخفاء شريط التواصل");
  quickContact.querySelector(".quick-contact-phones").open = false;
});

const setQuickContactPosition = (left, top) => {
  const bounds = quickContact.getBoundingClientRect();
  quickContact.style.left = `${Math.max(0, Math.min(left, window.innerWidth - bounds.width))}px`;
  quickContact.style.top = `${Math.max(0, Math.min(top, window.innerHeight - bounds.height))}px`;
  quickContact.style.transform = "none";
};

let dragOffsetX = 0;
let dragOffsetY = 0;
quickContactDrag.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  event.preventDefault();
  const bounds = quickContact.getBoundingClientRect();
  dragOffsetX = event.clientX - bounds.left;
  dragOffsetY = event.clientY - bounds.top;
  quickContact.style.left = `${bounds.left}px`;
  quickContact.style.top = `${bounds.top}px`;
  quickContact.style.transform = "none";
  quickContactDrag.setPointerCapture(event.pointerId);
});

quickContactDrag.addEventListener("pointermove", (event) => {
  if (!quickContactDrag.hasPointerCapture(event.pointerId)) return;
  setQuickContactPosition(event.clientX - dragOffsetX, event.clientY - dragOffsetY);
});

quickContactDrag.addEventListener("keydown", (event) => {
  const bounds = quickContact.getBoundingClientRect();
  const step = event.shiftKey ? 30 : 10;
  const offsets = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step]
  };
  const offset = offsets[event.key];
  if (!offset) return;
  event.preventDefault();
  setQuickContactPosition(bounds.left + offset[0], bounds.top + offset[1]);
});

document.querySelector("#year").textContent = new Date().getFullYear();