import * as THREE from "./node_modules/three/build/three.module.js";
import { gsap } from "./node_modules/gsap/index.js";
import { ScrollTrigger } from "./node_modules/gsap/ScrollTrigger.js";
import { ScrollToPlugin } from "./node_modules/gsap/ScrollToPlugin.js";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(pointer: fine)");

const hero = document.querySelector(".hero");
const heroCopy = document.querySelector(".hero__copy");
const heroScene = document.querySelector(".hero__scene");
const heroThreeMount = document.querySelector(".hero__three");
const heroEyebrow = document.querySelector(".hero__eyebrow");
const heroTitle = document.querySelector(".hero__title");
const heroText = document.querySelector(".hero__text");
const heroActions = document.querySelector(".hero__actions");
const heroMeta = Array.from(document.querySelectorAll(".hero__meta span"));
const heroTrail = document.querySelector(".hero__trail");
const heroRelics = Array.from(document.querySelectorAll(".hero__relics .relic-chip"));
const heroPoster = document.querySelector(".hero__poster");
const heroSigils = Array.from(document.querySelectorAll(".hero__sigils .sigil-card"));
const heroLightfall = Array.from(document.querySelectorAll(".hero__lightfall span"));
const heroPetals = Array.from(document.querySelectorAll(".hero__petals span"));
const moonHalo = document.querySelector(".moon-halo");
const brandCrest = document.querySelector(".brand__crest");
const brandSub = document.querySelector(".brand__sub");

const previewDialog = document.getElementById("preview-dialog");
const previewImage = document.getElementById("preview-image");
const previewKind = document.getElementById("preview-kind");
const previewTitle = document.getElementById("preview-title");
const previewMeta = document.getElementById("preview-meta");
const previewText = document.getElementById("preview-text");
const previewTriggers = Array.from(document.querySelectorAll("[data-preview-title]"));
const previewCloseButton = document.querySelector(".preview-dialog__close");

const backTopButton = document.querySelector(".back-top");
const enterWorksButton = document.querySelector('.hero__actions .button--primary[href="#treasures"]');
const sanctumSection = document.getElementById("sanctum");
const treasuresSection = document.getElementById("treasures");
const reelsSection = document.getElementById("reels");
const gallerySection = document.getElementById("gallery");
const chronicleSection = document.getElementById("chronicle");
const contactSection = document.getElementById("contact");
const glanceSection = document.querySelector(".glance");

let lastPreviewTrigger = null;
let isPreviewClosing = false;
let heroMotionState = null;

const gsapControlledNodes = Array.from(
  document.querySelectorAll(
    ".hero__copy, .hero__scene, .glance-card, .sanctum-card, .artifact-card, .reel-card, .gallery-tile, .chronicle-card, .profile-card, .side-card"
  )
);

gsapControlledNodes.forEach((node) => node.removeAttribute("data-reveal"));

const revealNodes = Array.from(document.querySelectorAll("[data-reveal]"));

function prepareBrandGlyphs() {
  if (!(brandCrest instanceof HTMLElement)) {
    return [];
  }

  const text = brandCrest.textContent?.trim() || "";
  if (!text) {
    return [];
  }

  brandCrest.innerHTML = "";
  const fragment = document.createDocumentFragment();

  text.split("").forEach((char) => {
    const span = document.createElement("span");
    span.className = "brand__glyph";
    span.textContent = char;
    fragment.appendChild(span);
  });

  brandCrest.appendChild(fragment);
  return Array.from(brandCrest.querySelectorAll(".brand__glyph"));
}

function setupObserverReveal() {
  if (revealNodes.length === 0 || reduceMotionQuery.matches) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  revealNodes.forEach((node) => observer.observe(node));
}

function initHeroMotionState() {
  if (
    !(hero instanceof HTMLElement) ||
    reduceMotionQuery.matches ||
    !finePointerQuery.matches
  ) {
    return;
  }

  heroMotionState = {
    active: false,
    frame: 0,
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
  };

  function renderHeroMotion() {
    if (!heroMotionState) return;

    heroMotionState.currentX += (heroMotionState.targetX - heroMotionState.currentX) * 0.12;
    heroMotionState.currentY += (heroMotionState.targetY - heroMotionState.currentY) * 0.12;

    const auraStrength =
      Math.min(
        1,
        Math.abs(heroMotionState.currentX) / 18 +
          Math.abs(heroMotionState.currentY) / 18
      ) * 0.9;

    hero.style.setProperty("--pointer-x", `${heroMotionState.currentX.toFixed(2)}px`);
    hero.style.setProperty("--pointer-y", `${heroMotionState.currentY.toFixed(2)}px`);
    hero.style.setProperty(
      "--mist-shift",
      `${(heroMotionState.currentX * 0.75).toFixed(2)}px`
    );
    hero.style.setProperty("--aura-strength", auraStrength.toFixed(3));

    const isSettled =
      Math.abs(heroMotionState.targetX - heroMotionState.currentX) < 0.08 &&
      Math.abs(heroMotionState.targetY - heroMotionState.currentY) < 0.08;

    if (!heroMotionState.active && isSettled) {
      heroMotionState.frame = 0;
      return;
    }

    heroMotionState.frame = window.requestAnimationFrame(renderHeroMotion);
  }

  function ensureHeroMotion() {
    if (!heroMotionState || heroMotionState.frame !== 0) {
      return;
    }

    heroMotionState.frame = window.requestAnimationFrame(renderHeroMotion);
  }

  hero.addEventListener("pointermove", (event) => {
    if (!heroMotionState) return;

    const rect = hero.getBoundingClientRect();
    const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;

    heroMotionState.active = true;
    heroMotionState.targetX = normalizedX * 24;
    heroMotionState.targetY = normalizedY * 18;
    ensureHeroMotion();
  });

  hero.addEventListener("pointerleave", () => {
    if (!heroMotionState) return;

    heroMotionState.active = false;
    heroMotionState.targetX = 0;
    heroMotionState.targetY = 0;
    ensureHeroMotion();
  });
}

function setupHeroScrollState() {
  if (!(hero instanceof HTMLElement) || reduceMotionQuery.matches) {
    return;
  }

  let frame = 0;

  function renderHeroScroll() {
    frame = 0;

    const rect = hero.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, (-rect.top) / Math.max(rect.height, 1)));
    hero.style.setProperty("--hero-scroll", `${(progress * 28).toFixed(2)}px`);
  }

  function requestRender() {
    if (frame !== 0) return;
    frame = window.requestAnimationFrame(renderHeroScroll);
  }

  window.addEventListener("scroll", requestRender, { passive: true });
  window.addEventListener("resize", requestRender, { passive: true });
  requestRender();
}

function initHeroBackground() {
  if (
    !(heroThreeMount instanceof HTMLElement) ||
    !(hero instanceof HTMLElement) ||
    reduceMotionQuery.matches
  ) {
    return;
  }

  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 0, 8.4);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    heroThreeMount.appendChild(renderer.domElement);

    const particleCount = window.innerWidth < 720 ? 90 : 160;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const colorA = new THREE.Color("#f0d6ff");
    const colorB = new THREE.Color("#d2bfff");
    const colorC = new THREE.Color("#f0ffd3");

    for (let i = 0; i < particleCount; i += 1) {
      const baseIndex = i * 3;
      positions[baseIndex] = (Math.random() - 0.5) * 14;
      positions[baseIndex + 1] = (Math.random() - 0.5) * 9;
      positions[baseIndex + 2] = (Math.random() - 0.5) * 6;

      const mixOne = colorA.clone().lerp(colorB, Math.random() * 0.8);
      const finalColor = mixOne.lerp(colorC, Math.random() * 0.35);
      colors[baseIndex] = finalColor.r;
      colors[baseIndex + 1] = finalColor.g;
      colors[baseIndex + 2] = finalColor.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: window.innerWidth < 720 ? 0.072 : 0.058,
      transparent: true,
      opacity: 0.72,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(geometry, material);
    particles.position.z = -0.6;
    scene.add(particles);

    const glowGeometry = new THREE.BufferGeometry();
    const glowCount = window.innerWidth < 720 ? 28 : 42;
    const glowPositions = new Float32Array(glowCount * 3);

    for (let i = 0; i < glowCount; i += 1) {
      const baseIndex = i * 3;
      glowPositions[baseIndex] = (Math.random() - 0.5) * 11;
      glowPositions[baseIndex + 1] = (Math.random() - 0.5) * 7;
      glowPositions[baseIndex + 2] = (Math.random() - 0.5) * 5;
    }

    glowGeometry.setAttribute("position", new THREE.BufferAttribute(glowPositions, 3));

    const glowMaterial = new THREE.PointsMaterial({
      size: window.innerWidth < 720 ? 0.16 : 0.12,
      color: "#f2c5ff",
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    const glowPoints = new THREE.Points(glowGeometry, glowMaterial);
    glowPoints.position.set(1.2, 0.1, -1.4);
    scene.add(glowPoints);

    const clock = new THREE.Clock();

    function resizeRenderer() {
      const rect = heroThreeMount.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }

    function renderScene() {
      const elapsed = clock.getElapsedTime();
      const motionX = heroMotionState?.currentX ?? 0;
      const motionY = heroMotionState?.currentY ?? 0;

      particles.rotation.y = elapsed * 0.035 + motionX * 0.0028;
      particles.rotation.x = Math.sin(elapsed * 0.21) * 0.045 + motionY * -0.0022;
      particles.position.y = Math.sin(elapsed * 0.26) * 0.12;

      glowPoints.rotation.z = elapsed * 0.03;
      glowPoints.position.x = 1.2 + Math.sin(elapsed * 0.34) * 0.18;
      glowPoints.position.y = Math.cos(elapsed * 0.28) * 0.14;

      const targetCameraX = (motionX / 18) * 0.34;
      const targetCameraY = (-motionY / 18) * 0.24;

      camera.position.x += (targetCameraX - camera.position.x) * 0.05;
      camera.position.y += (targetCameraY - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      window.requestAnimationFrame(renderScene);
    }

    resizeRenderer();
    renderScene();
    window.addEventListener("resize", resizeRenderer, { passive: true });
  } catch (error) {
    console.warn("Hero background initialization skipped:", error);
  }
}

function setupSectionReveal(trigger, targets, options = {}) {
  if (!(trigger instanceof Element) || targets.length === 0) {
    return;
  }

  if (reduceMotionQuery.matches) {
    gsap.set(targets, { clearProps: "all" });
    return;
  }

  gsap.set(targets, {
    autoAlpha: 0,
    y: options.y ?? 34,
  });

  ScrollTrigger.create({
    trigger,
    start: options.start ?? "top 74%",
    once: true,
    onEnter: () => {
      gsap.to(targets, {
        autoAlpha: 1,
        y: 0,
        duration: options.duration ?? 0.92,
        ease: "power2.out",
        stagger: options.stagger ?? 0.08,
        clearProps: "opacity,visibility,transform",
      });
    },
  });
}

function animatePreviewOpen() {
  if (!(previewDialog instanceof HTMLDialogElement)) {
    return;
  }

  const previewBody = previewDialog.querySelector(".preview-dialog__body");
  gsap.killTweensOf([previewDialog, previewBody]);

  gsap.fromTo(
    previewDialog,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.18, ease: "power1.out" }
  );

  if (previewBody) {
    gsap.fromTo(
      previewBody,
      { autoAlpha: 0, y: 28, scale: 0.98 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.34, ease: "power2.out" }
    );
  }
}

function closePreview() {
  if (
    !(previewDialog instanceof HTMLDialogElement) ||
    isPreviewClosing ||
    !previewDialog.open
  ) {
    return;
  }

  isPreviewClosing = true;
  const previewBody = previewDialog.querySelector(".preview-dialog__body");

  gsap.to(previewBody, {
    autoAlpha: 0,
    y: 18,
    scale: 0.985,
    duration: 0.22,
    ease: "power1.in",
  });

  gsap.to(previewDialog, {
    autoAlpha: 0,
    duration: 0.2,
    ease: "power1.in",
    onComplete: () => {
      previewDialog.close();
      gsap.set([previewDialog, previewBody], { clearProps: "all" });
      isPreviewClosing = false;
    },
  });
}

function openPreview(trigger) {
  if (
    !(previewDialog instanceof HTMLDialogElement) ||
    !(previewImage instanceof HTMLImageElement) ||
    !(previewKind instanceof HTMLElement) ||
    !(previewTitle instanceof HTMLElement) ||
    !(previewMeta instanceof HTMLElement) ||
    !(previewText instanceof HTMLElement)
  ) {
    return;
  }

  previewImage.src = trigger.dataset.previewImage || previewImage.src;
  previewImage.alt = trigger.dataset.previewTitle || "";
  previewKind.textContent = trigger.dataset.previewKind || "藏宝阁";
  previewTitle.textContent = trigger.dataset.previewTitle || "";
  previewMeta.textContent = trigger.dataset.previewMeta || "";
  previewText.textContent = trigger.dataset.previewCopy || "";
  lastPreviewTrigger = trigger;
  previewDialog.showModal();
  animatePreviewOpen();
}

function setupPreviewInteractions() {
  previewTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openPreview(trigger));
  });

  if (!(previewDialog instanceof HTMLDialogElement)) {
    return;
  }

  previewDialog.addEventListener("click", (event) => {
    const rect = previewDialog.getBoundingClientRect();
    const isInside =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!isInside) {
      closePreview();
    }
  });

  previewDialog.addEventListener("close", () => {
    if (lastPreviewTrigger instanceof HTMLElement) {
      lastPreviewTrigger.focus();
    }
  });

  if (previewCloseButton instanceof HTMLButtonElement) {
    previewCloseButton.addEventListener("click", closePreview);
  }
}

function updateBackTopVisibility() {
  if (!(backTopButton instanceof HTMLButtonElement)) {
    return;
  }

  backTopButton.classList.toggle("is-visible", window.scrollY > 720);
}

function setupBackTop() {
  if (!(backTopButton instanceof HTMLButtonElement)) {
    return;
  }

  backTopButton.addEventListener("click", () => {
    if (reduceMotionQuery.matches) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    gsap.to(window, {
      duration: 1.05,
      ease: "power2.inOut",
      scrollTo: { y: 0 },
    });
  });
}

function setupAnchorScroll() {
  const anchors = Array.from(document.querySelectorAll('a[href^="#"]')).filter(
    (anchor) => anchor !== enterWorksButton
  );

  anchors.forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!(target instanceof HTMLElement)) return;

      event.preventDefault();

      if (reduceMotionQuery.matches) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }

      gsap.to(window, {
        duration: 0.95,
        ease: "power2.inOut",
        scrollTo: { y: target, offsetY: 24 },
      });
    });
  });
}

function setupHeroTimeline() {
  if (reduceMotionQuery.matches) {
    return;
  }

  const glyphs = prepareBrandGlyphs();

  if (!(heroCopy instanceof HTMLElement) || !(heroScene instanceof HTMLElement)) {
    return;
  }

  heroCopy.classList.add("is-visible");
  heroScene.classList.add("is-visible");

  const timeline = gsap.timeline({
    defaults: { ease: "power2.out" },
  });

  if (glyphs.length > 0) {
    timeline.from(glyphs, {
      autoAlpha: 0,
      y: 18,
      filter: "blur(6px)",
      duration: 0.64,
      stagger: 0.08,
    });
  }

  timeline
    .from(
      brandSub,
      {
        autoAlpha: 0,
        y: 10,
        duration: 0.48,
      },
      glyphs.length > 0 ? "-=0.28" : 0
    )
    .from(
      heroThreeMount,
      {
        autoAlpha: 0,
        duration: 0.8,
      },
      "-=0.22"
    )
    .from(
      heroEyebrow,
      {
        autoAlpha: 0,
        y: 26,
        duration: 0.7,
      },
      "-=0.1"
    )
    .from(
      heroTitle,
      {
        autoAlpha: 0,
        y: 42,
        filter: "blur(12px)",
        duration: 0.84,
      },
      "-=0.34"
    )
    .from(
      heroText,
      {
        autoAlpha: 0,
        y: 24,
        duration: 0.7,
      },
      "-=0.48"
    )
    .from(
      heroMeta,
      {
        autoAlpha: 0,
        y: 20,
        duration: 0.54,
        stagger: 0.08,
      },
      "-=0.38"
    )
    .from(
      heroActions?.children || [],
      {
        autoAlpha: 0,
        y: 20,
        duration: 0.58,
        stagger: 0.12,
      },
      "-=0.3"
    )
    .from(
      heroTrail,
      {
        autoAlpha: 0,
        x: -18,
        duration: 0.5,
      },
      "-=0.28"
    )
    .from(
      heroPoster,
      {
        autoAlpha: 0,
        y: 46,
        scale: 0.96,
        duration: 0.98,
      },
      "-=0.72"
    )
    .from(
      moonHalo,
      {
        autoAlpha: 0,
        scale: 0.86,
        duration: 0.86,
      },
      "-=0.7"
    )
    .from(
      heroLightfall,
      {
        autoAlpha: 0,
        y: -24,
        duration: 0.78,
        stagger: 0.1,
      },
      "-=0.88"
    )
    .from(
      heroPetals,
      {
        autoAlpha: 0,
        scale: 0.92,
        duration: 0.68,
        stagger: 0.12,
      },
      "-=0.82"
    )
    .from(
      heroSigils,
      {
        autoAlpha: 0,
        y: 22,
        duration: 0.6,
        stagger: 0.14,
      },
      "-=0.58"
    )
    .from(
      heroRelics,
      {
        autoAlpha: 0,
        y: 20,
        duration: 0.52,
        stagger: 0.08,
      },
      "-=0.42"
    );
}

function setupSectionAnimations() {
  setupSectionReveal(
    glanceSection,
    Array.from(document.querySelectorAll(".glance-card")),
    { start: "top 76%", stagger: 0.12, y: 28, duration: 0.82 }
  );

  setupSectionReveal(
    sanctumSection,
    Array.from(document.querySelectorAll(".sanctum-card")),
    { start: "top 76%", stagger: 0.1, y: 30, duration: 0.86 }
  );

  setupSectionReveal(
    treasuresSection,
    Array.from(document.querySelectorAll(".artifact-card")),
    { start: "top 72%", stagger: 0.1, y: 38, duration: 0.92 }
  );

  setupSectionReveal(
    reelsSection,
    Array.from(document.querySelectorAll(".reel-card")),
    { start: "top 74%", stagger: 0.1, y: 34, duration: 0.88 }
  );

  setupSectionReveal(
    gallerySection,
    Array.from(document.querySelectorAll(".gallery-tile")),
    { start: "top 76%", stagger: 0.08, y: 30, duration: 0.84 }
  );

  setupSectionReveal(
    chronicleSection,
    Array.from(document.querySelectorAll(".chronicle-card")),
    { start: "top 76%", stagger: 0.1, y: 28, duration: 0.84 }
  );

  setupSectionReveal(
    document.querySelector(".hall-side"),
    Array.from(document.querySelectorAll(".hall-side .panel")),
    { start: "top 78%", stagger: 0.12, y: 28, duration: 0.82 }
  );

  setupSectionReveal(
    contactSection,
    Array.from(document.querySelectorAll(".ally__links article, .ally__links .button")),
    { start: "top 80%", stagger: 0.1, y: 26, duration: 0.8 }
  );
}

function setupEnterWorksTransition() {
  if (
    !(enterWorksButton instanceof HTMLAnchorElement) ||
    !(hero instanceof HTMLElement) ||
    !(treasuresSection instanceof HTMLElement)
  ) {
    return;
  }

  let isNavigating = false;

  enterWorksButton.addEventListener("click", (event) => {
    event.preventDefault();
    if (isNavigating) return;

    if (reduceMotionQuery.matches) {
      treasuresSection.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }

    isNavigating = true;

    gsap
      .timeline({
        onComplete: () => {
          gsap.set(hero, { clearProps: "opacity,filter,scale,transform" });
          isNavigating = false;
        },
      })
      .to(hero, {
        opacity: 0.58,
        filter: "blur(1px)",
        scale: 0.992,
        duration: 0.32,
        ease: "power2.out",
      })
      .to(
        window,
        {
          duration: 1.1,
          ease: "power2.inOut",
          scrollTo: { y: treasuresSection, offsetY: 24 },
        },
        0.1
      )
      .to(
        hero,
        {
          opacity: 1,
          filter: "blur(0px)",
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
        },
        0.58
      );
  });
}

setupObserverReveal();
initHeroMotionState();
setupHeroScrollState();
initHeroBackground();
setupHeroTimeline();
setupSectionAnimations();
setupPreviewInteractions();
setupBackTop();
setupAnchorScroll();
setupEnterWorksTransition();

window.addEventListener("scroll", updateBackTopVisibility, { passive: true });
updateBackTopVisibility();
