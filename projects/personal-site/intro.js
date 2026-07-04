const { gsap } = window;

const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const stage = document.querySelector(".intro-stage");
const panel = document.querySelector(".intro-panel");
const gate = document.querySelector(".intro-gate");
const gateShell = document.querySelector(".intro-gate-shell");
const gatePrompt = document.querySelector(".intro-gate__prompt");
const gateSeal = document.querySelector(".intro-gate__seal");
const gateSealRings = Array.from(document.querySelectorAll(".intro-gate__seal-ring"));
const gateSealCore = document.querySelector(".intro-gate__seal-core");
const gateLeaves = Array.from(document.querySelectorAll(".intro-gate__leaf"));
const gateThreads = Array.from(document.querySelectorAll(".intro-gate__thread"));
const gateSigils = Array.from(document.querySelectorAll(".intro-gate__sigil"));
const gateHinges = Array.from(document.querySelectorAll(".intro-gate__hinge"));
const gateBurst = Array.from(document.querySelectorAll(".intro-gate__burst span"));
const gateVapors = Array.from(document.querySelectorAll(".intro-gate__vapor"));
const seamCore = document.querySelector(".intro-gate__seam-core");
const seamFlare = document.querySelector(".intro-gate__seam-flare");
const gateHalo = document.querySelector(".intro-gate__halo");
const crown = document.querySelector(".intro-gate-crown");
const realmParticles = Array.from(document.querySelectorAll(".intro-realm__particles span"));
const realmMists = Array.from(document.querySelectorAll(".intro-realm__mist"));
const realmGlows = Array.from(document.querySelectorAll(".intro-realm__glow"));

const titleGlyphs = Array.from(document.querySelectorAll(".intro-title span"));
const kicker = document.querySelector(".intro-kicker");
const subtitle = document.querySelector(".intro-subtitle");
const copy = document.querySelector(".intro-copy");
const previewCards = Array.from(document.querySelectorAll(".intro-preview-card"));
const enterButton = document.querySelector(".intro-enter");
const hint = document.querySelector(".intro-hint");

let isOpening = false;

function applyReduceMotionBehavior() {
  if (!(enterButton instanceof HTMLAnchorElement)) {
    return;
  }

  const targetHref = enterButton.getAttribute("href");
  if (!targetHref) {
    return;
  }

  if (gate instanceof HTMLAnchorElement) {
    gate.addEventListener("click", () => {
      window.location.href = targetHref;
    });

    gate.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }
      event.preventDefault();
      window.location.href = targetHref;
    });
  }
}

function setupIdleMotion() {
  if (!gsap) {
    return;
  }

  if (realmParticles.length > 0) {
    realmParticles.forEach((particle, index) => {
      const xOffset = [10, -8, 14, -10, 12, -12, 8, -6][index] ?? 8;
      const yOffset = [-14, -18, -12, -16, -10, -20, -12, -15][index] ?? -12;

      gsap.to(particle, {
        x: xOffset,
        y: yOffset,
        scale: 1.16,
        autoAlpha: 0.82,
        duration: 5.4 + index * 0.32,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        delay: index * 0.2,
      });
    });
  }

  if (gateThreads.length > 0) {
    gateThreads.forEach((thread, index) => {
      gsap.to(thread, {
        xPercent: index % 2 === 0 ? 8 : -6,
        opacity: index % 2 === 0 ? 0.92 : 0.72,
        duration: 6.4 + index * 0.56,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }

  if (gateSigils.length > 0) {
    gateSigils.forEach((sigil, index) => {
      gsap.to(sigil, {
        scale: 1.05 + index * 0.01,
        rotate: index % 2 === 0 ? 8 : -8,
        opacity: 0.52,
        duration: 12 + index * 1.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }

  if (gateVapors.length > 0) {
    gateVapors.forEach((vapor, index) => {
      gsap.to(vapor, {
        x: index === 1 ? 14 : index === 2 ? 0 : -14,
        y: index === 2 ? -18 : -10,
        scale: index === 2 ? 1.12 : 1.06,
        autoAlpha: index === 2 ? 0.78 : 0.58,
        duration: 6.6 + index * 1.1,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }

  if (gateSeal instanceof HTMLElement) {
    gsap.to(gateSeal, {
      y: -6,
      scale: 1.03,
      duration: 4.6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  if (gateSealRings.length > 0) {
    gateSealRings.forEach((ring, index) => {
      gsap.to(ring, {
        rotate: index % 2 === 0 ? 16 : -16,
        scale: 1.02 + index * 0.02,
        opacity: 0.82 - index * 0.12,
        duration: 10 + index * 2.2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }

  if (gateSealCore instanceof HTMLElement) {
    gsap.to(gateSealCore, {
      scale: 1.12,
      opacity: 1,
      duration: 2.8,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  if (gateHalo instanceof HTMLElement) {
    gsap.to(gateHalo, {
      scale: 1.06,
      opacity: 0.66,
      duration: 8.4,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  if (crown instanceof HTMLElement) {
    gsap.to(crown, {
      y: -6,
      duration: 8.6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  if (panel instanceof HTMLElement) {
    gsap.to(panel, {
      y: -8,
      duration: 9.6,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  if (realmMists.length > 0) {
    realmMists.forEach((mist, index) => {
      gsap.to(mist, {
        x: index === 0 ? -16 : 12,
        y: index === 0 ? 8 : -10,
        duration: 12 + index * 2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }

  if (realmGlows.length > 0) {
    realmGlows.forEach((glow, index) => {
      gsap.to(glow, {
        scale: index === 0 ? 1.06 : 1.1,
        opacity: index === 0 ? 0.8 : 0.56,
        duration: 10 + index * 1.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    });
  }
}

function setupPointerMotion() {
  if (!gsap || !(stage instanceof HTMLElement) || !(gate instanceof HTMLElement)) {
    return;
  }

  stage.addEventListener("pointermove", (event) => {
    if (isOpening) {
      return;
    }

    const rect = stage.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
    const offsetY = (event.clientY - rect.top) / rect.height - 0.5;

    gsap.to(stage, {
      rotationY: offsetX * 1.6,
      rotationX: offsetY * -1.4,
      duration: 1,
      ease: "power2.out",
    });

    gsap.to(gateShell, {
      x: offsetX * 10,
      y: offsetY * 8,
      duration: 1.1,
      ease: "power2.out",
    });

    gsap.to(panel, {
      x: offsetX * -12,
      y: offsetY * -10,
      duration: 1.14,
      ease: "power2.out",
    });

    gsap.to(gateLeaves, {
      x: (index) => offsetX * (index === 0 ? -12 : 12),
      y: offsetY * 6,
      duration: 1.16,
      ease: "power2.out",
    });

    gsap.to(gateThreads, {
      x: (index) => offsetX * (6 + (index % 4) * 2),
      y: (index) => offsetY * (4 + (index % 3) * 2),
      duration: 1.18,
      ease: "power2.out",
    });
  });

  stage.addEventListener("pointerleave", () => {
    if (isOpening) {
      return;
    }

    gsap.to(stage, {
      rotationX: 0,
      rotationY: 0,
      duration: 1.3,
      ease: "power2.out",
    });

    gsap.to([gateShell, panel, ...gateLeaves, ...gateThreads], {
      x: 0,
      y: 0,
      duration: 1.34,
      ease: "power2.out",
    });
  });

  gate.addEventListener("pointerenter", () => {
    if (isOpening || !(stage instanceof HTMLElement)) {
      return;
    }

    stage.classList.add("is-hovering");
    gsap.to(gatePrompt, {
      y: -4,
      scale: 1.01,
      duration: 0.38,
      ease: "power2.out",
    });

    if (gateSeal instanceof HTMLElement) {
      gsap.to(gateSeal, {
        scale: 1.08,
        duration: 0.4,
        ease: "power2.out",
      });
    }

    if (gateSealCore instanceof HTMLElement) {
      gsap.to(gateSealCore, {
        scale: 1.24,
        opacity: 1,
        duration: 0.36,
        ease: "power2.out",
      });
    }
  });

  gate.addEventListener("pointerleave", () => {
    if (!(stage instanceof HTMLElement)) {
      return;
    }

    stage.classList.remove("is-hovering");
    gsap.to(gatePrompt, {
      y: 0,
      scale: 1,
      duration: 0.42,
      ease: "power2.out",
    });

    if (gateSeal instanceof HTMLElement) {
      gsap.to(gateSeal, {
        scale: 1,
        duration: 0.42,
        ease: "power2.out",
      });
    }
  });
}

function openGate(targetHrefOverride) {
  if (!gsap || isOpening || !(enterButton instanceof HTMLAnchorElement)) {
    return;
  }

  const targetHref = targetHrefOverride || enterButton.getAttribute("href");
  if (!targetHref) {
    return;
  }

  isOpening = true;
  stage?.classList.add("is-opening");
  stage?.classList.remove("is-hovering");

  gsap
    .timeline({
      defaults: { ease: "power2.inOut" },
      onComplete: () => {
        window.location.href = targetHref;
      },
    })
    .to(
      gateSeal,
      {
        scale: 1.22,
        rotate: 18,
        autoAlpha: 1,
        duration: 0.24,
      },
      0
    )
    .to(
      gateSealCore,
      {
        scale: 1.42,
        autoAlpha: 1,
        duration: 0.22,
      },
      0.02
    )
    .to(
      gateSealRings,
      {
        scale: (index) => 1.14 + index * 0.08,
        rotate: (index) => (index % 2 === 0 ? 28 : -28),
        autoAlpha: 0.96,
        duration: 0.28,
        stagger: 0.02,
      },
      0.02
    )
    .to(
      gatePrompt,
      {
        autoAlpha: 0,
        y: 22,
        duration: 0.3,
      },
      0
    )
    .to(
      seamFlare,
      {
        autoAlpha: 1,
        scaleY: 1.45,
        scaleX: 1.2,
        duration: 0.22,
      },
      0.02
    )
    .to(
      seamCore,
      {
        autoAlpha: 1,
        scaleY: 1.2,
        boxShadow: "0 0 34px rgba(255, 255, 255, 0.9), 0 0 110px rgba(255, 255, 255, 0.5)",
        duration: 0.24,
      },
      0.02
    )
    .to(
      gateBurst,
      {
        autoAlpha: 0.78,
        scaleY: 1.24,
        duration: 0.22,
        stagger: 0.04,
      },
      0.04
    )
    .to(
      gateVapors,
      {
        y: (index) => (index === 2 ? -44 : -28),
        x: (index) => (index === 0 ? -22 : index === 1 ? 22 : 0),
        scale: (index) => (index === 2 ? 1.26 : 1.14),
        autoAlpha: 0.92,
        duration: 0.72,
        stagger: 0.04,
      },
      0.05
    )
    .to(
      gateLeaves[0],
      {
        rotateY: -78,
        xPercent: -10,
        z: -40,
        duration: 1.48,
      },
      0.18
    )
    .to(
      gateLeaves[1],
      {
        rotateY: 78,
        xPercent: 10,
        z: -40,
        duration: 1.48,
      },
      0.18
    )
    .to(
      gateThreads,
      {
        xPercent: (index) => (index % 2 === 0 ? -22 : 22),
        scaleX: 1.2,
        autoAlpha: 0.26,
        duration: 1.28,
        stagger: 0.02,
      },
      0.22
    )
    .to(
      gateSigils,
      {
        scale: 1.18,
        autoAlpha: 0.18,
        duration: 1.1,
        stagger: 0.06,
      },
      0.22
    )
    .to(
      gateHinges,
      {
        autoAlpha: 0.22,
        scale: 1.18,
        duration: 0.8,
        stagger: 0.04,
      },
      0.28
    )
    .to(
      gateHalo,
      {
        scale: 1.24,
        autoAlpha: 1,
        duration: 0.92,
      },
      0.24
    )
    .to(
      panel,
      {
        autoAlpha: 1,
        filter: "blur(0px)",
        scale: 1,
        duration: 0.84,
      },
      0.68
    )
    .to(
      [kicker, subtitle, copy],
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.62,
        stagger: 0.08,
      },
      0.74
    )
    .to(
      titleGlyphs,
      {
        autoAlpha: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.76,
        stagger: 0.12,
      },
      0.68
    )
    .to(
      previewCards,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.56,
        stagger: 0.08,
      },
      1
    )
    .to(
      [enterButton, hint],
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.44,
        stagger: 0.06,
      },
      1.08
    )
    .to(
      realmMists,
      {
        autoAlpha: 0.96,
        scale: 1.18,
        duration: 1.06,
        stagger: 0.1,
      },
      0.46
    )
    .to(
      realmGlows,
      {
        autoAlpha: 1,
        scale: 1.24,
        duration: 0.98,
        stagger: 0.08,
      },
      0.48
    )
    .to(
      stage,
      {
        filter: "brightness(1.26)",
        duration: 0.62,
      },
      1.02
    )
    .to(
      [gateShell, stage],
      {
        autoAlpha: 0,
        filter: "blur(12px) brightness(1.08)",
        scale: 1.03,
        duration: 0.8,
      },
      1.56
    );
}

function bindGateInteraction() {
  if (!(gate instanceof HTMLAnchorElement)) {
    return;
  }

  gate.addEventListener("click", (event) => {
    if (!gsap) {
      return;
    }

    event.preventDefault();
    openGate(gate.getAttribute("href"));
  });

  gate.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") {
      return;
    }

    event.preventDefault();
    if (!gsap) {
      window.location.href = gate.getAttribute("href") || "portfolio.html";
      return;
    }
    openGate(gate.getAttribute("href"));
  });
}

if (!gsap) {
  bindGateInteraction();
} else if (reduceMotionQuery.matches) {
  applyReduceMotionBehavior();
} else {
  gsap.set(panel, {
    autoAlpha: 0.17,
    filter: "blur(14px)",
    scale: 0.96,
  });
  gsap.set([kicker, subtitle, copy, previewCards, enterButton, hint], {
    autoAlpha: 0,
    y: 20,
  });
  gsap.set(titleGlyphs, {
    autoAlpha: 0,
    y: 36,
    filter: "blur(10px)",
  });
  gsap.set(gatePrompt, { autoAlpha: 1, y: 0, scale: 1 });
  gsap.set(gateSeal, { autoAlpha: 0.9, scale: 1, rotate: 0 });
  gsap.set(gateSealRings, { autoAlpha: 0.7, scale: 1, rotate: 0 });
  gsap.set(gateSealCore, { autoAlpha: 0.92, scale: 1 });
  gsap.set(gateLeaves, { rotateY: 0, xPercent: 0, z: 0 });
  gsap.set(gateThreads, { autoAlpha: 0.92 });
  gsap.set(gateSigils, { autoAlpha: 0.42, scale: 1 });
  gsap.set(gateHinges, { autoAlpha: 0.58, scale: 1 });
  gsap.set(gateBurst, { autoAlpha: 0.22 });
  gsap.set(gateVapors, { autoAlpha: 0.34, x: 0, y: 0, scale: 1 });
  gsap.set(seamFlare, { autoAlpha: 0.34, scaleY: 1, scaleX: 1 });
  gsap.set(seamCore, { autoAlpha: 0.78, scaleY: 1 });
  gsap.set(gateHalo, { autoAlpha: 0.62, scale: 1 });
  gsap.set(realmMists, { autoAlpha: 0.7, scale: 1 });
  gsap.set(realmGlows, { autoAlpha: 0.72, scale: 1 });

  setupIdleMotion();
  setupPointerMotion();
  bindGateInteraction();
}
