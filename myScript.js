(() => {
  const TARGET_HEIGHT = 800; // Reference height in px
  const MIN_SCALE = 0.7;     // Smallest scale when height is much larger than TARGET_HEIGHT
  const MAX_SCALE = 1.8;     // Largest scale when height is much smaller than TARGET_HEIGHT
  let lastContent = "";
  let rafId = null;

  function buildViewportContent() {
    const height = window.innerHeight;
    if (!height) {
      return "width=device-width, initial-scale=1.0";
    }

    // Smaller height -> larger ratio -> bigger scale; larger height -> smaller scale
    const rawScale = TARGET_HEIGHT / height;
    const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, rawScale)).toFixed(4);

    return `width=device-width, initial-scale=${scale}, minimum-scale=${scale}`;
  }

  function applyViewport(forceReplace = false) {
    const nextContent = buildViewportContent();
    if (!forceReplace && nextContent === lastContent) {
      return;
    }

    lastContent = nextContent;
    const existing = document.querySelector('meta[name="viewport"]');

    if (existing && !forceReplace && existing.getAttribute("content") === nextContent) {
      return;
    }

    const replacement = document.createElement("meta");
    replacement.name = "viewport";
    replacement.content = nextContent;

    if (existing && existing.parentNode) {
      existing.parentNode.replaceChild(replacement, existing);
    } else if (document.head) {
      document.head.appendChild(replacement);
    }
  }

  function scheduleUpdate(forceReplace = false) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
    }
    rafId = requestAnimationFrame(() => {
      rafId = null;
      applyViewport(forceReplace);
    });
  }

  applyViewport(false);

  window.addEventListener("resize", () => scheduleUpdate(false), { passive: true });
  window.addEventListener("orientationchange", () => {
    setTimeout(() => scheduleUpdate(true), 150);
  }, { passive: true });
})();