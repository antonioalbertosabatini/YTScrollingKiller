/**
 * YT Scrolling Killer — content script
 * Blocks scrolling between YouTube Shorts and hides Shorts shelves.
 * Always on; disable the extension in the browser to turn it off.
 */
(function () {
  "use strict";

  const OVERLAY_ID = "ysk-block-overlay";
  const HOME_URL = "https://www.youtube.com/";
  const STYLE_FLAG = "ysk-active";

  /** @type {string | null} */
  let lockedShortId = null;
  let overlayVisible = false;
  let listenersBound = false;
  /** @type {number | null} */
  let pauseKeepAlive = null;
  /** @type {Function | null} */
  let onVideoPlay = null;

  function t(key) {
    try {
      const msg = chrome.i18n.getMessage(key);
      if (msg) return msg;
    } catch (_) {
      /* ignore */
    }
    const fallback = {
      overlayTitle: "Scrolling blocked",
      overlayBody:
        "YT Scrolling Killer lets you watch a single Short. Scrolling to the next one is not allowed.",
      overlayButton: "Go to YouTube home",
    };
    return fallback[key] || key;
  }

  function isShortsPath(pathname) {
    return /^\/shorts(\/|$)/.test(pathname || "");
  }

  function getShortIdFromPath(pathname) {
    const match = (pathname || "").match(/^\/shorts\/([^/?#]+)/);
    return match ? match[1] : null;
  }

  function goHome() {
    window.location.assign(HOME_URL);
  }

  function ensureOverlay() {
    let overlay = document.getElementById(OVERLAY_ID);
    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "ysk-overlay-title");

    overlay.innerHTML = [
      '<div class="ysk-overlay-card">',
      '  <div class="ysk-overlay-icon" aria-hidden="true">',
      '    <svg viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg" focusable="false">',
      '      <circle cx="28" cy="28" r="24" fill="none" stroke="currentColor" stroke-width="4"/>',
      '      <rect x="14" y="24" width="28" height="8" rx="2" fill="currentColor"/>',
      "    </svg>",
      "  </div>",
      '  <h1 id="ysk-overlay-title" class="ysk-overlay-title"></h1>',
      '  <p class="ysk-overlay-body"></p>',
      '  <button type="button" class="ysk-overlay-btn"></button>',
      "</div>",
    ].join("");

    const titleEl = overlay.querySelector(".ysk-overlay-title");
    const bodyEl = overlay.querySelector(".ysk-overlay-body");
    const btnEl = overlay.querySelector(".ysk-overlay-btn");
    if (titleEl) titleEl.textContent = t("overlayTitle");
    if (bodyEl) bodyEl.textContent = t("overlayBody");
    if (btnEl) {
      btnEl.textContent = t("overlayButton");
      btnEl.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        goHome();
      });
    }

    // Block interaction from bubbling into YouTube under the overlay.
    overlay.addEventListener("wheel", stopEvent, { passive: false });
    overlay.addEventListener("touchmove", stopEvent, { passive: false });
    overlay.addEventListener("keydown", stopEvent, true);

    const root = document.documentElement || document.body;
    if (root) root.appendChild(overlay);
    return overlay;
  }

  function pauseVisibleShort() {
    document.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
      } catch (_) {
        /* ignore */
      }
    });
  }

  function startKeepPaused() {
    stopKeepPaused();
    pauseVisibleShort();

    onVideoPlay = (e) => {
      if (!overlayVisible) return;
      const target = e.target;
      if (!(target instanceof HTMLVideoElement)) return;
      try {
        target.pause();
      } catch (_) {
        /* ignore */
      }
    };
    document.addEventListener("play", onVideoPlay, true);

    pauseKeepAlive = setInterval(() => {
      if (!overlayVisible) {
        stopKeepPaused();
        return;
      }
      pauseVisibleShort();
    }, 400);
  }

  function stopKeepPaused() {
    if (pauseKeepAlive !== null) {
      clearInterval(pauseKeepAlive);
      pauseKeepAlive = null;
    }
    if (onVideoPlay) {
      document.removeEventListener("play", onVideoPlay, true);
      onVideoPlay = null;
    }
  }

  function showOverlay() {
    if (overlayVisible) return;
    const overlay = ensureOverlay();
    overlay.classList.add("ysk-visible");
    overlayVisible = true;
    document.documentElement.classList.add("ysk-overlay-open");
    startKeepPaused();
  }

  function hideOverlay() {
    const overlay = document.getElementById(OVERLAY_ID);
    if (overlay) overlay.classList.remove("ysk-visible");
    overlayVisible = false;
    document.documentElement.classList.remove("ysk-overlay-open");
    stopKeepPaused();
  }

  function stopEvent(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
  }

  function onScrollAttempt(e) {
    if (!isShortsPath(location.pathname)) return;
    if (overlayVisible) {
      stopEvent(e);
      return;
    }
    // Allow horizontal pans that are clearly not vertical feed navigation.
    if (e.type === "touchmove" && e.touches && e.touches.length === 1) {
      const touch = e.touches[0];
      const start = onScrollAttempt._touchStart;
      if (start) {
        const dy = Math.abs(touch.clientY - start.y);
        const dx = Math.abs(touch.clientX - start.x);
        if (dy < 12 || dy < dx) return;
      }
    }
    stopEvent(e);
    showOverlay();
  }

  function onTouchStart(e) {
    if (!isShortsPath(location.pathname)) return;
    if (e.touches && e.touches.length === 1) {
      onScrollAttempt._touchStart = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    }
  }

  function onKeyDown(e) {
    if (!isShortsPath(location.pathname)) return;
    if (overlayVisible) {
      stopEvent(e);
      return;
    }
    const blockKeys = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
    ];
    if (blockKeys.includes(e.key)) {
      stopEvent(e);
      showOverlay();
    }
  }

  function onClickCapture(e) {
    if (!isShortsPath(location.pathname)) return;
    const target = e.target;
    if (!(target instanceof Element)) return;

    // Next / previous navigation controls inside the Shorts player.
    const navControl = target.closest(
      [
        "#navigation-button-up",
        "#navigation-button-down",
        "ytd-shorts #navigation-button-up",
        "ytd-shorts #navigation-button-down",
        "button[aria-label*='Next' i]",
        "button[aria-label*='Previous' i]",
        "button[aria-label*='Successivo' i]",
        "button[aria-label*='Precedente' i]",
        "[class*='navigation-button']",
      ].join(",")
    );
    if (navControl) {
      stopEvent(e);
      showOverlay();
    }
  }

  function bindListeners() {
    if (listenersBound) return;
    listenersBound = true;

    const opts = { capture: true, passive: false };
    window.addEventListener("wheel", onScrollAttempt, opts);
    window.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", onScrollAttempt, opts);
    window.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("click", onClickCapture, true);

    // Block programmatic scroll anchoring on the shorts feed.
    window.addEventListener(
      "scroll",
      () => {
        if (!isShortsPath(location.pathname) || overlayVisible) return;
        // If the page scrolled significantly while on Shorts, treat as attempt.
        // YouTube often scrolls the reel container, not window — handled via URL watch.
      },
      { passive: true }
    );
  }

  function syncShortLock() {
    const onShorts = isShortsPath(location.pathname);
    document.documentElement.classList.toggle(STYLE_FLAG, onShorts);

    if (!onShorts) {
      lockedShortId = null;
      hideOverlay();
      return;
    }

    const currentId = getShortIdFromPath(location.pathname);
    if (!currentId) return;

    if (lockedShortId === null) {
      lockedShortId = currentId;
      hideOverlay();
      return;
    }

    if (currentId !== lockedShortId) {
      // Navigation to another Short despite gesture blocks → show overlay.
      showOverlay();
    }
  }

  function hideShortsShelves() {
    // YouTube Shorts shelves / rails outside the dedicated player.
    // Selectors are intentionally broad; CSS display:none is the main hide.
    // Re-run on DOM mutations because YouTube is a SPA.
    const selectors = [
      "ytd-rich-shelf-renderer[is-shorts]",
      "ytd-reel-shelf-renderer",
      "grid-shelf-view-model:has(a[href*='/shorts/'])",
      "ytd-rich-section-renderer:has(a[href*='/shorts/'])",
      "ytd-item-section-renderer:has(ytd-reel-shelf-renderer)",
      "ytm-reel-shelf-renderer",
      "ytm-shorts-lockup-view-model",
    ];

    for (const sel of selectors) {
      let nodes;
      try {
        nodes = document.querySelectorAll(sel);
      } catch (_) {
        continue;
      }
      nodes.forEach((el) => {
        if (el.dataset.yskHidden === "1") return;
        el.dataset.yskHidden = "1";
        el.classList.add("ysk-hide-shorts-shelf");
      });
    }

    // Hide individual Short chips in mixed grids when marked as shorts.
    document
      .querySelectorAll(
        "ytd-rich-item-renderer:has(a[href*='/shorts/']), ytm-rich-item-renderer:has(a[href*='/shorts/'])"
      )
      .forEach((el) => {
        // Only hide when inside a shorts-heavy shelf context, not every video on search.
        // On home, rich items that are shorts often sit in shorts shelves already covered.
        const inShelf = el.closest(
          "ytd-rich-shelf-renderer, ytd-reel-shelf-renderer, grid-shelf-view-model"
        );
        if (inShelf) {
          el.classList.add("ysk-hide-shorts-shelf");
        }
      });
  }

  function onNavigate() {
    syncShortLock();
    hideShortsShelves();
  }

  function installSpaHooks() {
    document.addEventListener("yt-navigate-finish", onNavigate);
    document.addEventListener("yt-page-data-updated", onNavigate);

    const wrapHistory = (method) => {
      const original = history[method];
      if (typeof original !== "function") return;
      history[method] = function (...args) {
        const result = original.apply(this, args);
        queueMicrotask(onNavigate);
        return result;
      };
    };
    wrapHistory("pushState");
    wrapHistory("replaceState");
    window.addEventListener("popstate", onNavigate);

    let lastHref = location.href;
    setInterval(() => {
      if (location.href !== lastHref) {
        lastHref = location.href;
        onNavigate();
      }
      hideShortsShelves();
    }, 800);
  }

  function observeDom() {
    const start = () => {
      const root = document.documentElement;
      if (!root) return;
      const observer = new MutationObserver(() => {
        hideShortsShelves();
        if (isShortsPath(location.pathname)) {
          syncShortLock();
        }
      });
      observer.observe(root, { childList: true, subtree: true });
    };
    if (document.documentElement) start();
    else document.addEventListener("DOMContentLoaded", start, { once: true });
  }

  function init() {
    bindListeners();
    installSpaHooks();
    observeDom();
    onNavigate();
  }

  init();
})();
