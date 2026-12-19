// ==UserScript==
// @name         JanitorAI Dejunk+
// @namespace    https://github.com/your-name/janitorai-dejunk
// @version      1.0.0
// @description  Hides JanitorAI Plus/premium upsells, pitch modals, cap-reached
//               popup, app promos, chat nudges and seasonal snowfall; marks
//               hidden dialogs inert and restores scrolling locked by them.
// @match        https://janitorai.com/*
// @run-at       document-start
// @grant        none
// @license      MIT
// ==/UserScript==

(function () {
  'use strict';

  // ---- 1. CSS hides -------------------------------------------------------
  // Each rule stands alone on purpose: if one selector ever stops parsing,
  // the others keep working. Stems are build-hash-proof via [class*="..."].
  const CSS = `
    /* restore scrolling locked by dialogs */
    html, body { overflow: auto !important; }

    /* Plus upsell modal surfaces (desktop launch + mobile bottom sheet) */
    [class*="_plusSurface_"],
    [class*="_launchSurface_"],
    [class*="_mobileSheetSurface_"] { display: none !important; }

    /* Premium pitch dialog + its own scrim/backdrop */
    [class*="_pitch_"],
    [class*="_scrim_"],
    [class*="_backdrop_"],
    [class*="_janitorPlusLogo_"] { display: none !important; }

    /* Cap-reached modal (hash-locked stems; refresh if they stop matching) */
    [class*="_overlay_1fel2"],
    [class*="_dialog_1fel2"] { display: none !important; }

    /* "skip the line" chat nudge (broad; may hide the style picker too) */
    aside[class*="_nudge_"] { display: none !important; }

    /* home Plus banner + card ads */
    div.hp-plus-banner,
    .hp-plus-banner-content,
    .hp-plus-card-wrapper,
    .hp-plus-grid-card,
    [class*="_plusCardWrapper_"] { display: none !important; }

    /* "get the app" rail + promo containers */
    [class*="_rail_"],
    [class*="_appPromotionContainer_"],
    [class*="bentoAppPromotionBanner_"],
    [class*="bentoAppBanner_"] { display: none !important; }

    /* profile nudges + account-menu Plus entry */
    section[class*="_goldNudge_"],
    section[class*="_upsellCard_"],
    [class*="_plusItem_"] { display: none !important; }

    /* seasonal snowfall overlay */
    canvas[data-testid="SnowfallCanvas"] { display: none !important; }
  `;

  function injectStyle() {
    const style = document.createElement('style');
    style.setAttribute('data-janitorai-dejunk', '1');
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  injectStyle();

  // ---- 2. Observer: neutralize dialogs that still mount --------------------
  const OVERLAY_STEMS =
    '[class*="_modalOverlay_"],[class*="_modalContainer_"],' +
    '[class*="_bottomSheetOverlay_"],[class*="_bottomSheetContainer_"],' +
    '[class*="_plusSurface_"],[class*="_launchSurface_"],' +
    '[class*="_mobileSheetSurface_"],[class*="_scrim_"],[class*="_backdrop_"],' +
    '[class*="_pitch_"],[class*="_overlay_1fel2"],[class*="_dialog_1fel2"]';

  function neutralize(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll(OVERLAY_STEMS).forEach((el) => {
      el.setAttribute('inert', '');
      el.setAttribute('aria-hidden', 'true');
    });
  }

  function unlockScroll() {
    ['html', 'body'].forEach((sel) => {
      const el = document.querySelector(sel);
      if (el && el.style.overflow === 'hidden') {
        el.style.setProperty('overflow', 'auto', 'important');
        el.style.removeProperty('position');
      }
    });
  }

  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      neutralize(document);
      unlockScroll();
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  // Belt-and-suspenders: periodic re-assertion for SPA route changes.
  setInterval(() => {
    neutralize(document);
    unlockScroll();
  }, 2000);

  // ---- 3. Never touch these ------------------------------------------------
  // Login dialog (RequireAuthModal _overlay_1yrg6) is functional UI —
  // intentionally NOT hidden. Plus badges/shiny usernames stay visible.
})();
