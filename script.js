// A3 System custom script
// Wrapped so its variables stay private and can't clash with other scripts.
(function () {
/////////// NAVBAR HIDES ON SCROLL
document.addEventListener("DOMContentLoaded", function () {
  const showAnim = gsap
    .from(".nav_wrap", {
      yPercent: -100,
      paused: true,
      duration: 0.3,
      force3D: false, // This keeps your backdrop-filter alive!
    })
    .progress(1);

  ScrollTrigger.create({
    start: "top top",
    end: 99999,
    onUpdate: (self) => {
      // If scrolling down, hide nav. If scrolling up, show nav.
      self.direction === 1 ? showAnim.reverse() : showAnim.play();
    },
  });
});

/////////// MENU ANIMATIONS
window.addEventListener("DOMContentLoaded", (event) => {
  let navButton = $(".nav_btn");
  let logo = $(".nav_logo_link");
  let menuWrap = $(".menu_wrap");
  let menuBackground = $(".menu_background");
  let lines = $(".nav_btn_line");

  let showMainMenu = gsap.timeline({
    paused: true,
    defaults: { duration: 1.1, ease: "power4.out" },
    onReverseComplete: () => {
      navButton.attr("aria-label", "Open Main Menu");
    },
    onComplete: () => {
      menuWrap.find("button").first().focus();
      navButton.attr("aria-label", "Close Main Menu");
    },
  });
  showMainMenu.set(menuWrap, { display: "block" });
  showMainMenu.to("html", { "--navbar--text": "#131936" }, "<");
  showMainMenu.set(menuBackground, { display: "block" }, "<");
  showMainMenu.from(
    menuWrap,
    { y: "-50%", opacity: 0, filter: "blur(20px)" },
    "<"
  );
  showMainMenu.from(menuBackground, { opacity: 0 }, "<");
  showMainMenu.to(lines.eq(0), { y: 6, rotate: 45, duration: 0.4 }, "<");
  showMainMenu.to(lines.eq(1), { autoAlpha: 0, duration: 0.2 }, "<");
  showMainMenu.to(lines.eq(2), { y: -7, rotate: -45, duration: 0.4 }, "<");
  showMainMenu.to(logo, { color: "var(--brand-colors--almost-black)" }, "<");

  navButton.on("click", function () {
    if (showMainMenu.progress() === 0) {
      showMainMenu.play();
    } else {
      showMainMenu.reverse();
      navButton.attr("aria-label", "Open Main Menu");
    }
  });

  menuBackground.on("click", function () {
    showMainMenu.reverse();
  });
  $(document).on("keydown", function (e) {
    if (e.key === "Escape") showMainMenu.reverse();
  });

  // Close menu when clicking an anchor link inside the menu
  menuWrap.find("a").on("click", function () {
    showMainMenu.reverse();
  });
});

/////// HOME HERO: ARROWS INSTEAD OF NUMBERS ON MOBILE
// Under 768px the numbered bullets are hidden and two arrow buttons
// (same .nav-btn.is-white style as the other sliders) take their place.
// The arrows sit next to the bullets, not inside them, because Swiper can
// redraw the bullets box.
function addHeroMobileArrows(component, swiper) {
  const wrap = component.querySelector(".temp-slider_bullet_wrap");
  if (!wrap) return;

  if (!document.getElementById("a3-hero-arrows-css")) {
    const css = document.createElement("style");
    css.id = "a3-hero-arrows-css";
    css.textContent = `
      .a3-hero-arrows { display: none; position: absolute; align-items: center; gap: 12px; }
      .a3-hero-arrows .nav-btn { position: relative; }
      .a3-hero-arrows .nav-btn::after { content: ""; position: absolute; inset: -10px; } /* bigger tap area */
      @media (max-width: 767px) {
        .temp-slider_bullet_wrap { visibility: hidden; }
        .a3-hero-arrows { display: flex; }
      }
    `;
    document.head.appendChild(css);
  }

  const box = document.createElement("div");
  box.className = "a3-hero-arrows";
  ["prev", "next"].forEach((dir) => {
    const btn = document.createElement("div");
    btn.className = "nav-btn is-white";
    btn.setAttribute("role", "button");
    btn.setAttribute("aria-label", dir === "prev" ? "Previous slide" : "Next slide");
    btn.tabIndex = 0;
    btn.innerHTML = a3ArrowSvg(dir);
    const go = () => (dir === "prev" ? swiper.slidePrev() : swiper.slideNext());
    btn.addEventListener("click", go);
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        go();
      }
    });
    box.appendChild(btn);
  });
  wrap.insertAdjacentElement("afterend", box);

  // Keep the arrows exactly where the bullets are
  const place = () => {
    box.style.left = wrap.offsetLeft + "px";
    box.style.top = wrap.offsetTop + "px";
    box.style.height = wrap.offsetHeight + "px";
    box.style.zIndex = getComputedStyle(wrap).zIndex;
  };
  place();
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
}

/////// HOME HERO SLIDER
document
  .querySelectorAll(".temp-hero-slider_component")
  .forEach((component) => {
    // 1. Find the common parent
    const parentSection = component.closest(".section.is-hero");
    if (!parentSection) return;

    // 2. Find the specific elements within that parent
    const bgCmsWrap = component.querySelector(".swiper");
    const textCmsWrap = parentSection.querySelector(
      ".hero_text-slider_component .swiper"
    );

    if (!bgCmsWrap || !textCmsWrap) return;

    // Initialize Text Swiper
    const textSwiper = new Swiper(textCmsWrap, {
      direction: "vertical",
      slidesPerView: 1,
      speed: 1000,
      loop: true,
      loopPreventsSliding: false, // arrows/bullets respond even mid-transition
      allowTouchMove: false,
      parallax: true,
    });

    // Initialize Background Swiper
    const bgSwiper = new Swiper(bgCmsWrap, {
      slidesPerView: 1,
      speed: 1200,
      loop: true,
      loopPreventsSliding: false, // arrows/bullets respond even mid-transition
      effect: "fade",
      fadeEffect: {
        crossFade: true,
      },
      autoplay: {
        delay: 1300,
        disableOnInteraction: false,
      },
      controller: {
        control: textSwiper,
      },
      pagination: {
        el: component.querySelector(".temp-slider_bullet_wrap"),
        bulletActiveClass: "is-active",
        bulletClass: "temp-slider_bullet_item",
        clickable: true,
        renderBullet: function (index, className) {
          return '<span class="' + className + '">' + (index + 1) + "</span>";
        },
      },
    });

    // On mobile, show prev/next arrows instead of the numbers
    addHeroMobileArrows(component, bgSwiper);
  });

/////// ABOUT PROJECTS SLIDER
document.querySelectorAll(".about-projects_component").forEach((component) => {
  // 1. Find the common parent
  const parentSection = component.closest(".section");
  if (!parentSection) return;

  // 2. Find the specific elements within that parent
  const bgCmsWrap = component.querySelector(".swiper.is-temp");
  const textCmsWrap = parentSection.querySelector(
    ".hero_text-slider_component .swiper"
  );

  if (!bgCmsWrap || !textCmsWrap) return;

  // Initialize Text Swiper
  const textSwiper = new Swiper(textCmsWrap, {
    direction: "vertical",
    slidesPerView: 1,
    speed: 1000,
    loop: true,
    loopPreventsSliding: false, // arrows/bullets respond even mid-transition
    allowTouchMove: false,
    parallax: true,
  });

  // Initialize Background Swiper
  const bgSwiper = new Swiper(bgCmsWrap, {
    slidesPerView: 1,
    speed: 1200,
    loop: true,
    loopPreventsSliding: false, // arrows/bullets respond even mid-transition
    effect: "fade",
    fadeEffect: {
      crossFade: true,
    },
    autoplay: {
      delay: 1300,
      disableOnInteraction: false,
    },
    controller: {
      control: textSwiper,
    },
    navigation: {
      nextEl: component.querySelector(".next-btn"),
      prevEl: component.querySelector(".prev-btn"),
    },
  });
});

/////// DARK SECTIONS SWITCHER
const darkSections = document.querySelectorAll("[dark-section]");

darkSections.forEach((section) => {
  // Change the variables only inside the section
  //gsap.to(section, {
  // Change the variables globally
  gsap.to(document.documentElement, {
    // These must match the names of your Webflow Variables exactly
    "--_color-themes---text-color": "#ffffff",
    "--_color-themes---background-color": "#000000",
    duration: 1.2,
    ease: "power2.out",
    scrollTrigger: {
      trigger: section,
      start: "top 30%",
      end: "bottom 30%",
      // Reverts the variables to their original values when scrolling away
      toggleActions: "play reverse play reverse",
    },
  });
});

/////// PULSING NIP ANIMATION
gsap.to(".nip_inner", {
  scale: 1.2, // Subtle growth
  duration: 1.5, // Slower duration feels more "calm"
  repeat: -1, // Infinite loop
  yoyo: true, // Reverses the animation
  ease: "sine.inOut", // Natural acceleration/deceleration
  overwrite: "auto", // Prevents conflicts if other scripts touch these elements
});

/////// MARQUEE (draggable)
// Glides continuously at a steady speed; you can drag/swipe it, and when you
// let go it carries on from where you left it (no snapping back).
// Pauses when off-screen. If all logos fit on screen it stays still and centered.
// Speed: SECONDS_PER_LOGO = time for one logo to pass.
$(".brands-marquee_component").each(function (index) {
  const el = $(this).find(".swiper")[0];
  if (!el) return;
  const SECONDS_PER_LOGO = 5;

  const swiper = new Swiper(el, {
    slidesPerView: 2,
    spaceBetween: 8,
    loop: true,
    centerInsufficientSlides: true,
    allowTouchMove: true,
    grabCursor: true,
    freeMode: { enabled: true, momentum: true, momentumBounce: false },
    breakpoints: {
      // when it gets bigger than 478px
      478: {
        slidesPerView: 3,
        spaceBetween: 8,
      },
      // when it gets bigger than 768px
      768: {
        slidesPerView: 4,
        spaceBetween: 8,
      },
      // when it gets bigger than 991px
      991: {
        slidesPerView: 6,
        spaceBetween: 24,
      },
    },
  });

  let held = false; // finger/mouse is down
  let glideUntil = 0; // let the swipe momentum finish before gliding again
  let onScreen = true;
  let last = performance.now();

  swiper.on("touchStart", () => {
    held = true;
  });
  swiper.on("touchEnd", () => {
    held = false;
    glideUntil = performance.now() + 1200;
  });
  swiper.on("transitionEnd", () => {
    glideUntil = 0;
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        onScreen = entries[0].isIntersecting;
      },
      { rootMargin: "100px 0px" }
    ).observe(el);
  }

  const step = (now) => {
    if (swiper.destroyed) return;
    const dt = Math.min(now - last, 1000);
    last = now;
    // isLocked = all logos fit on screen: stay still and centered, as before
    if (!held && onScreen && now > glideUntil && !swiper.isLocked) {
      const pxPerMs =
        (swiper.slidesSizesGrid[0] + swiper.params.spaceBetween) /
        (SECONDS_PER_LOGO * 1000);
      const t = swiper.getTranslate() - pxPerMs * dt;
      swiper.setTransition(0);
      swiper.setTranslate(t);
      swiper.updateProgress(t);
      swiper.updateActiveIndex();
      swiper.updateSlidesClasses();
      swiper.loopFix({ direction: "next" });
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});

/////// SWIPERONE LOGIC
document.addEventListener("DOMContentLoaded", () => {
  // Helper to init Swiper only if element exists
  const safeSwiper = (el, options) => (el ? new Swiper(el, options) : null);

  // 1. Find all "Project" components
  const components = document.querySelectorAll(".swiperone_component");

  components.forEach((component, index) => {
    // --- A. GALLERY LOGIC (Iterate over ALL gallery-containers) ---
    // CHANGED: Use querySelectorAll to find every gallery in this component
    const galleryWrappers = component.querySelectorAll(".gallery-container");

    galleryWrappers.forEach((galleryWrapper) => {
      const thumbEl = galleryWrapper.querySelector(".is-thumbs");
      const mainEl = galleryWrapper.querySelector(".is-main-image");

      // Initialize Thumbs
      const thumbsInstance = safeSwiper(thumbEl, {
        spaceBetween: 16,
        slidesPerView: 3,
        watchSlidesProgress: true,
        breakpoints: {
          640: { slidesPerView: 4 },
          1280: { slidesPerView: 5 },
        },
      });

      // Initialize Main Image (linked to thumbs)
      if (thumbsInstance) {
        safeSwiper(mainEl, {
          spaceBetween: 0,
          effect: "fade",
          speed: 800,
          fadeEffect: { crossFade: true },
          thumbs: { swiper: thumbsInstance },
          // OPTIONAL: Add 'nested: true' if this gallery is inside another swiper
          // to prevent the parent from swiping when you swipe the gallery.
          nested: true,
        });
      }
    });

    // --- B. VISUAL MASTER ---
    const visualMaster = safeSwiper(
      component.querySelector(".is-visual-master"),
      {
        allowTouchMove: false,
        speed: 1000,
        effect: "creative",
        creativeEffect: {
          prev: {
            shadow: true,
            translate: ["-20%", 0, -1],
            opacity: 0,
            scale: 0.8,
          },
          next: { translate: ["100%", 0, 0] },
        },
      }
    );

    // --- C. TEXT SWIPER ---
    const textSwiper = safeSwiper(component.querySelector(".is-text-slide"), {
      speed: 1000,
      pagination: {
        el: component.querySelector(".custom-pagination"),
        clickable: true,
        renderBullet: (i, c) => `<span class="${c}">${i + 1}</span>`,
      },
      navigation: {
        nextEl: component.querySelector(".next-btn"),
        prevEl: component.querySelector(".prev-btn"),
      },
      on: {
        slideChange: function () {
          component.setAttribute("data-active-index", this.activeIndex);
        },
      },
    });

    // --- D. CONTROLLER SYNC ---
    if (textSwiper && visualMaster) {
      textSwiper.controller.control = visualMaster;
      visualMaster.controller.control = textSwiper;
    }
  });
});

////////// HEADQUARTER SLIDER
document
  .querySelectorAll(".headquarte-slider_component")
  .forEach((component) => {
    const cmsWrap = component.querySelector(".swiper");
    if (!cmsWrap) return;

    const swiper = new Swiper(cmsWrap, {
      slidesPerView: 1,
      speed: 800,
      loop: true,
      loopPreventsSliding: false, // arrows/bullets respond even mid-transition
      effect: "fade",
      autoplay: {
        delay: 4000,
        disableOnInteraction: false,
      },
      navigation: {
        nextEl: component.querySelector(".next-btn"),
        prevEl: component.querySelector(".prev-btn"),
      },
    });
  });

////////// LUTRON SLIDER
document.querySelectorAll(".lutron-slider_component").forEach((component) => {
  const cmsWrap = component.querySelector(".swiper");
  if (!cmsWrap) return;

  const swiper = new Swiper(cmsWrap, {
    slidesPerView: 1,
    speed: 800,
    loop: true,
    loopPreventsSliding: false, // arrows/bullets respond even mid-transition
    effect: "creative",
    creativeEffect: {
      prev: {
        shadow: true,
        translate: ["-20%", 0, -1],
        opacity: 0,
        scale: 0.8,
      },
      next: { translate: ["100%", 0, 0] },
    },
    // effect: "fade",
    // autoplay: {
    //   delay: 4000,
    //   disableOnInteraction: false,
    // },
    navigation: {
      nextEl: component.querySelector(".next-btn"),
      prevEl: component.querySelector(".prev-btn"),
    },
    pagination: {
      el: component.querySelector(".custom-pagination"),
      clickable: true,
      renderBullet: (i, c) => `<span class="${c} is-white">${i + 1}</span>`,
    },
  });
});

/////// PROJECTS THUMBS GALLERY (Realizzazioni)
// iOS memory fix. Three rules, so the page stays light however far you scroll:
// 1. Only cards near the screen (within ~1.5 screens) have their photos;
//    cards further away give them back (src swapped for a 1px placeholder).
// 2. Until a card is used it shows only its first photo, with no Swiper
//    (fade sliders stack every slide as its own graphics layer).
// 3. A card's slider starts the first time someone hovers/touches/focuses its
//    arrows or touches its photo. pointerdown comes before click, so the
//    first tap already moves the slider.
// Listeners are delegated, so cards added or re-ordered by the filters work too.
const A3_BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function a3StashImg(img) {
  if (img.dataset.a3Src !== undefined) return;
  img.dataset.a3Src = img.getAttribute("src") || "";
  if (img.hasAttribute("srcset")) {
    img.dataset.a3Srcset = img.getAttribute("srcset");
    img.removeAttribute("srcset");
  }
  img.setAttribute("src", A3_BLANK);
}

function a3RestoreImg(img) {
  if (img.dataset.a3Src === undefined) return;
  if (img.dataset.a3Srcset) img.setAttribute("srcset", img.dataset.a3Srcset);
  img.setAttribute("src", img.dataset.a3Src);
  delete img.dataset.a3Src;
  delete img.dataset.a3Srcset;
}

function a3CardImgs(card, allSlides) {
  const slides = [...card.querySelectorAll(".swiper-slide")];
  return (allSlides ? slides : slides.slice(0, 1)).flatMap((s) => [...s.querySelectorAll("img")]);
}

(function () {
  const cards = document.querySelectorAll(".project_card");
  if (!cards.length) return;

  const css = document.createElement("style");
  css.textContent = `
    .project_card .swiper:not(.swiper-initialized) .swiper-slide:not(:first-child) { display: none; }
  `;
  document.head.appendChild(css);

  const isStarted = (card) => !!card.querySelector(".swiper")?.swiper;

  // 1. photos only near the screen
  const near = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const card = entry.target;
        const imgs = a3CardImgs(card, isStarted(card));
        if (entry.isIntersecting) imgs.forEach(a3RestoreImg);
        else a3CardImgs(card, true).forEach(a3StashImg);
      });
    },
    { rootMargin: "150% 0px" }
  );

  cards.forEach((card) => {
    a3CardImgs(card, true).forEach(a3StashImg);
    near.observe(card);
  });

  // 3. start a card's slider on first use
  const start = (card) => {
    const cmsWrap = card.querySelector(".swiper");
    if (!cmsWrap || cmsWrap.swiper) return;
    a3CardImgs(card, true).forEach(a3RestoreImg);
    new Swiper(cmsWrap, {
      slidesPerView: 1,
      speed: 250,
      loop: true,
      loopPreventsSliding: false, // arrows respond even mid-transition
      effect: "fade",
      navigation: {
        nextEl: card.querySelector(".next-btn"),
        prevEl: card.querySelector(".prev-btn"),
      },
    });
  };

  const onIntent = (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const hit = t.closest(".project_card .next-btn, .project_card .prev-btn") ||
      (e.type === "touchstart" && t.closest(".project_card .swiper"));
    if (hit) start(hit.closest(".project_card"));
  };
  ["pointerover", "pointerdown", "focusin"].forEach((type) => document.addEventListener(type, onIntent, true));
  document.addEventListener("touchstart", onIntent, { capture: true, passive: true });
})();

/////// iOS MEMORY: LIGHTER LAYERS
// On iPhone these styles turned large parts of the page into permanent
// graphics layers and crashed Realizzazioni:
// - .projects_wrap always had transform: translate(0px), so the whole
//   ~24,000px project list became one layer. It now has no transform at rest;
//   the filter animation (is-list-filtering) still slides and fades.
// - fade-up elements had will-change: opacity, transform, filter forever, and
//   kept filter: blur(0px) after appearing. The browser still creates layers
//   on its own while the fade runs; once visible, the filter is removed.
// - project cards on mobile fade and slide without the blur (heaviest part).
(function () {
  const css = document.createElement("style");
  css.textContent = `
    .projects_wrap:not(.is-list-filtering) { transform: none; }
    [fade-up]:not([fade-up="stagger"]), [fade-up="stagger"] > * { will-change: auto !important; }
    [fade-up].is-visible, [fade-up="stagger"] > .is-visible { filter: none; }
    @media (max-width: 767px) {
      .projects_list > * { filter: none !important; }
    }
  `;
  document.head.appendChild(css);
})();

/////// FADE UP EFFECT
document.addEventListener("DOMContentLoaded", () => {
  const reveal = (el, i) => {
    // Stagger only within the batch that appears together
    el.style.transitionDelay = `${i * 0.12}s`;
    el.classList.add("is-visible");
    // Clear the delay so later transitions (hover, filters) aren't held back
    el.addEventListener("transitionend", () => (el.style.transitionDelay = ""), { once: true });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          reveal(entry.target, i);
          observer.unobserve(entry.target);
        });
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0 }
  );

  // Realizzazioni only (the page with the project filters): whatever is
  // already on screen when the page opens fades in straight away, instead
  // of waiting for the visitor to scroll. Elsewhere: unchanged.
  const revealOnScreenAtLoad = !!document.querySelector(".project_filters");

  // Wait one tick so page scripts that run on DOMContentLoaded (like the one
  // that moves the "All" filter into the list) have finished first.
  setTimeout(() => {
    let instant = 0;
    document.querySelectorAll("[fade-up]").forEach((el) => {
      const isStagger = el.getAttribute("fade-up") === "stagger";
      const targets = isStagger ? Array.from(el.children) : [el];
      targets.forEach((t) => {
        if (revealOnScreenAtLoad && t.getBoundingClientRect().top < window.innerHeight) {
          reveal(t, instant++);
        } else {
          observer.observe(t);
        }
      });

      // Items added to a stagger list later also get the fade-up.
      if (isStagger) {
        new MutationObserver((mutations) => {
          mutations.forEach((m) =>
            m.addedNodes.forEach((node) => {
              if (node.nodeType === 1 && !node.classList.contains("is-visible")) observer.observe(node);
            })
          );
        }).observe(el, { childList: true });
      }
    });
  }, 0);
});

//////////// COUNTERUP STATS
const counters = document.querySelectorAll(".counter-value");
const options = {
  // Use a negative bottom margin to move the "trigger line" up.
  // This example triggers when the element is 20% above the bottom of the screen.
  rootMargin: "0px 0px -10% 0px",
  threshold: 0,
};

const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const rawValue = el.dataset.count; // Get as string first
      const value = parseFloat(rawValue);

      // Check if there's a decimal point and count the digits after it
      const decimalCount = rawValue.includes(".")
        ? rawValue.split(".")[1].length
        : 0;

      const counter = new countUp.CountUp(el, value, {
        duration: 2,
        separator: ",",
        decimalPlaces: decimalCount, // Dynamically set decimals
      });

      if (!counter.error) counter.start();
      observer.unobserve(el);
    }
  });
}, options);

counters.forEach((el) => observer.observe(el));

/////// CUSTOM CURSOR
function initBasicCustomCursor() {
  gsap.set(".cursor", { xPercent: -50, yPercent: -50 });

  let xTo = gsap.quickTo(".cursor", "x", { duration: 0.6, ease: "power3" });
  let yTo = gsap.quickTo(".cursor", "y", { duration: 0.6, ease: "power3" });

  window.addEventListener("mousemove", (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });
}

// Initialize Basic Custom Cursor (only on devices with a real mouse)
document.addEventListener("DOMContentLoaded", () => {
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    initBasicCustomCursor();
  } else {
    gsap.set(".cursor", { display: "none" });
  }
});

/////// TABS: ONE SWIPEABLE ROW ON MOBILE
// Under 768px the tab cards sit on one row that scrolls sideways and snaps
// card by card; 1.5 cards are visible (the next one is cut in half). Swiping
// activates the tab you land on. Tapping a card that is
// partly off-screen slides it into view.
document.addEventListener("DOMContentLoaded", () => {
  const menus = document.querySelectorAll(".tabs_menu");
  if (!menus.length) return;

  const css = document.createElement("style");
  css.textContent = `
    @media (max-width: 767px) {
      .tabs_menu {
        display: flex;
        gap: 8px;
        overflow-x: auto;
        overflow-y: hidden;            /* horizontal only, never vertical */
        overscroll-behavior-x: contain; /* a sideways swipe doesn't move the page */
        scroll-snap-type: x mandatory;
        padding-top: 40px; padding-bottom: 40px;   /* room for the fade-up slide-in, */
        margin-top: -40px; margin-bottom: -40px;   /* without changing the layout */
        margin-left: -20px; margin-right: -20px;   /* run edge to edge */
        padding-left: 20px; padding-right: 20px;
        scroll-padding: 0 20px;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .tabs_menu::-webkit-scrollbar { display: none; }
      .tabs_menu > .tab_card {
        /* 1.5 cards visible: one full card + half of the next.
           100% = row width; +20px = the right edge bleed; -8px = the gap */
        flex: 0 0 calc((100% + 20px - 8px) / 1.5);
        min-width: 0;
        scroll-snap-align: start;
      }
    }
  `;
  document.head.appendChild(css);

  menus.forEach((menu) => {
    menu.querySelectorAll(".tab_card").forEach((card) => {
      card.addEventListener("click", () => {
        if (menu.scrollWidth <= menu.clientWidth) return; // not in one-row mode
        const m = menu.getBoundingClientRect();
        const c = card.getBoundingClientRect();
        if (c.left < m.left + 20 || c.right > m.right - 20) {
          menu.scrollTo({ left: menu.scrollLeft + c.left - m.left - 20, behavior: "smooth" });
        }
      });
    });

    // Swiping activates the tab you swipe to: when the row settles, the card
    // snapped at the left edge becomes the active tab (the last card at the
    // very end of the row, since it can't reach the left edge).
    let settleTimer = null;
    const activateSnapped = () => {
      if (menu.scrollWidth <= menu.clientWidth) return; // not in one-row mode
      const cards = [...menu.querySelectorAll(".tab_card")];
      if (!cards.length) return;
      const atEnd = menu.scrollLeft >= menu.scrollWidth - menu.clientWidth - 2;
      const m = menu.getBoundingClientRect();
      const target = atEnd
        ? cards[cards.length - 1]
        : cards.reduce((best, c) =>
            Math.abs(c.getBoundingClientRect().left - m.left - 20) <
            Math.abs(best.getBoundingClientRect().left - m.left - 20) ? c : best
          );
      if (!target.classList.contains("w--current")) target.click();
    };
    const onSettle = () => {
      clearTimeout(settleTimer);
      settleTimer = setTimeout(activateSnapped, 120);
    };
    if ("onscrollend" in window) menu.addEventListener("scrollend", onSettle);
    else menu.addEventListener("scroll", onSettle, { passive: true });
  });
});

/////// TABS: SWITCH ANIMATION
// Cards cross-fade their colors instead of switching instantly, and the new
// content rises in gently. The cards' fade-up transitions are kept.
(function () {
  if (!document.querySelector(".tabs_menu")) return;
  const css = document.createElement("style");
  css.textContent = `
    .tabs_menu > .tab_card {
      transition: opacity 1.2s ease-out, transform 1.2s ease-out, filter 0.8s ease-out,
        background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
    }
    .tab_card .tab_circle { transition: background-color 0.4s ease, border-color 0.4s ease; }
    @keyframes a3TabIn {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: none; }
    }
    .w-tab-content > .w-tab-pane.w--tab-active > * {
      animation: a3TabIn 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
  `;
  document.head.appendChild(css);
})();

/////// ARROWS INSIDE SLIDER BUTTONS
// Adds a thin chevron to every empty .prev-btn / .next-btn.
// The arrow color uses the same formula as the button border in Webflow,
// so it always matches it (also when the dark-section switcher changes the theme).
function a3ArrowSvg(dir) {
  const ARROW_SIZE = 10; // px
  const d = dir === "prev" ? "M7.5 2 L3.5 6 L7.5 10" : "M4.5 2 L8.5 6 L4.5 10";
  return (
    `<svg viewBox="0 0 12 12" width="${ARROW_SIZE}" height="${ARROW_SIZE}" aria-hidden="true" ` +
    `style="display:block;position:relative;top:50%;margin:0 auto;transform:translateY(-50%);` +
    `pointer-events:none;overflow:visible">` +
    `<path class="a3-arrow" d="${d}" fill="none" stroke-width="1.25" ` +
    `stroke-linecap="round" stroke-linejoin="round"/></svg>`
  );
}

document.addEventListener("DOMContentLoaded", () => {
  const style = document.createElement("style");
  style.textContent = `
    .nav-btn .a3-arrow { stroke: color-mix(in srgb, var(--_color-themes---text-color), transparent 70%); }
    .nav-btn.is-white .a3-arrow { stroke: color-mix(in srgb, var(--brand-colors--white), transparent 50%); }
  `;
  document.head.appendChild(style);

  document.querySelectorAll(".prev-btn, .next-btn").forEach((btn) => {
    if (btn.children.length) return; // leave buttons that already have content
    btn.innerHTML = a3ArrowSvg(btn.classList.contains("prev-btn") ? "prev" : "next");
  });
});

/////// PAUSE AUTOPLAY SLIDERS WHEN OFF-SCREEN
// Runs after all sliders above are initialized. Only touches sliders that
// have autoplay on; they stop when scrolled out of view and resume on return.
document.addEventListener("DOMContentLoaded", () => {
  if (!("IntersectionObserver" in window)) return;

  const autoplaySwipers = Array.from(document.querySelectorAll(".swiper"))
    .map((el) => el.swiper)
    .filter((sw) => sw && sw.params.autoplay && sw.params.autoplay.enabled);

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const sw = entry.target.swiper;
        if (!sw || sw.destroyed) return;
        if (entry.isIntersecting) {
          if (!sw.autoplay.running) sw.autoplay.start();
        } else if (sw.autoplay.running) {
          sw.autoplay.stop();
        }
      });
    },
    { rootMargin: "100px 0px" }
  );

  autoplaySwipers.forEach((sw) => visibilityObserver.observe(sw.el));
});
})();
