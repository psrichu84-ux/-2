/**
 * ============================================================================
 * ระบบแสงไดนามิก Liquid Glass สัมผัสเมาส์ (ปรับวงแสงให้กระชับพอดี)
 * ============================================================================
 */

(function () {
  "use strict";

  const SELECTOR = [
    ".menu-card",
    ".nav-pill",
    ".admin-glass-btn",
    ".icon-glass-btn",
    ".section-glass-card",
    ".liquid-glass-modal",
    ".glass-chip-btn",
    ".studio-tab",
    ".back-to-top-glass",
  ].join(",");

  let activeTarget = null;
  let pendingX = 0;
  let pendingY = 0;
  let bgX = 50;
  let bgY = 42;
  let rafId = null;

  function flushFrame() {
    rafId = null;

    document.documentElement.style.setProperty("--bg-mx", `${bgX.toFixed(1)}%`);
    document.documentElement.style.setProperty("--bg-my", `${bgY.toFixed(1)}%`);

    if (!activeTarget) return;
    const rect = activeTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const localX = pendingX - rect.left;
    const localY = pendingY - rect.top;
    const tiltX = ((localY / rect.height) - 0.5) * -2.4;
    const tiltY = ((localX / rect.width) - 0.5) * 2.4;

    activeTarget.style.setProperty("--mx", `${localX.toFixed(1)}px`);
    activeTarget.style.setProperty("--my", `${localY.toFixed(1)}px`);
    activeTarget.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
    activeTarget.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
  }

  function scheduleUpdate() {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(flushFrame);
  }

  document.addEventListener("pointermove", (e) => {
    pendingX = e.clientX;
    pendingY = e.clientY;

    bgX = (e.clientX / Math.max(window.innerWidth, 1)) * 100;
    bgY = (e.clientY / Math.max(window.innerHeight, 1)) * 100;

    const target = e.target && e.target.closest ? e.target.closest(SELECTOR) : null;
    if (activeTarget && activeTarget !== target) {
      activeTarget.classList.remove("glass-lit");
      activeTarget.style.removeProperty("--tilt-x");
      activeTarget.style.removeProperty("--tilt-y");
    }

    activeTarget = target;
    if (activeTarget) {
      activeTarget.classList.add("glass-lit");
    }
    scheduleUpdate();
  });

  document.addEventListener("pointerleave", () => {
    if (activeTarget) {
      activeTarget.classList.remove("glass-lit");
      activeTarget.style.removeProperty("--tilt-x");
      activeTarget.style.removeProperty("--tilt-y");
      activeTarget = null;
    }
  });
})();
