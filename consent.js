/*
 * Cookie consent banner + Google Consent Mode v2 bridge (cadguide.tools style).
 *
 * Kept separate from app.js on purpose: app.min.js also carries the contact
 * form logic and must not be rebuilt for consent changes.
 *
 * The regional default (denied in EEA/UK/CH, granted elsewhere) and the
 * restore of a saved choice are set inline in each page's <head> before
 * gtag('config'). This file renders the bottom-left dark banner + Customize
 * preferences view and persists choices under PREFS_KEY.
 */
(function () {
  "use strict";
  var PREFS_KEY = "learncad-cookie-prefs-v2";
  var SESSION_KEY = "learncad-cookie-banner-dismissed";
  var GA_ID = "G-ZV3YR72933";
  var EXPIRY_MS = 90 * 24 * 60 * 60 * 1000;

  function getPrefs() {
    try {
      var raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return null;
      var item = JSON.parse(raw);
      if (!item || typeof item !== "object") return null;
      if (item.expiry && Date.now() > item.expiry) {
        localStorage.removeItem(PREFS_KEY);
        return null;
      }
      return item;
    } catch (e) {
      return null;
    }
  }

  function savePrefs(analytics, functional, mode) {
    var payload = {
      analytics: !!analytics,
      functional: !!functional,
      essential: true,
      value: mode || (analytics ? "accepted" : "declined"),
      expiry: Date.now() + EXPIRY_MS
    };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    } catch (e) {
      /* ignore */
    }
    return payload;
  }

  function applyPrefs(p) {
    if (!p) return;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: p.analytics ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
    }
    window["ga-disable-" + GA_ID] = !p.analytics;
  }

  var existing = getPrefs();
  if (existing) {
    applyPrefs(existing);
    return;
  }
  try {
    if (sessionStorage.getItem(SESSION_KEY) === "1") return;
  } catch (e) {
    /* ignore */
  }

  function injectStyles() {
    if (document.getElementById("gstar-cookie-style")) return;
    var s = document.createElement("style");
    s.id = "gstar-cookie-style";
    s.textContent =
      ".gstar-cc-wrap{position:fixed;bottom:24px;left:24px;z-index:9999;width:420px;max-width:calc(100vw - 32px);opacity:0;transform:translateY(16px);pointer-events:none;transition:opacity .35s ease,transform .35s ease;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,sans-serif;box-sizing:border-box}" +
      ".gstar-cc-wrap.is-visible{opacity:1;transform:translateY(0);pointer-events:auto}" +
      ".gstar-cc-wrap.is-dismissed{opacity:0;transform:translateY(16px);pointer-events:none;display:none}" +
      ".gstar-cc-wrap *,.gstar-cc-wrap *::before,.gstar-cc-wrap *::after{box-sizing:border-box}" +
      ".gstar-cc-card{position:relative;overflow:hidden;background:rgba(2,6,23,.96);color:#f1f5f9;padding:22px 24px 20px;border-radius:16px;border:1px solid rgba(51,65,85,.75);box-shadow:0 12px 36px rgba(0,0,0,.6);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px)}" +
      ".gstar-cc-glow{position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,#3b82f6,#6366f1,#a855f7);opacity:.85}" +
      ".gstar-cc-close{position:absolute;top:14px;right:14px;width:26px;height:26px;display:flex;align-items:center;justify-content:center;background:transparent;border:none;border-radius:9999px;color:#94a3b8;font-size:14px;line-height:1;cursor:pointer;transition:color .2s ease,background .2s ease;padding:0}" +
      ".gstar-cc-close:hover{color:#ffffff;background:rgba(30,41,59,.7)}" +
      ".gstar-cc-title{margin:0 0 10px;font-size:16px;font-weight:700;color:#ffffff;display:flex;align-items:center;gap:8px;line-height:1.3;padding-right:24px}" +
      ".gstar-cc-emoji{font-size:19px;line-height:1}" +
      ".gstar-cc-desc{margin:0 0 18px;font-size:12.5px;line-height:1.6;color:#cbd5e1}" +
      ".gstar-cc-desc a{color:#60a5fa;text-decoration:underline;font-weight:500}" +
      ".gstar-cc-desc a:hover{color:#93c5fd}" +
      ".gstar-cc-actions{display:flex;gap:8px;width:100%}" +
      ".gstar-cc-btn{flex:1;height:36px;padding:0 12px;border-radius:12px;font-size:12.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:background .2s ease,border-color .2s ease,transform .12s ease;white-space:nowrap;font-family:inherit}" +
      ".gstar-cc-btn:active{transform:scale(.98)}" +
      ".gstar-cc-btn-sec{background:#0f172a;color:#ffffff;border:1px solid rgba(148,163,184,.38)}" +
      ".gstar-cc-btn-sec:hover{background:#1e293b;border-color:rgba(148,163,184,.6)}" +
      ".gstar-cc-btn-pri{background:#2563eb;color:#ffffff;border:1px solid #2563eb;font-weight:700;box-shadow:0 4px 12px rgba(37,99,235,.28)}" +
      ".gstar-cc-btn-pri:hover{background:#3b82f6;border-color:#3b82f6}" +
      ".gstar-cc-back{background:none;border:none;padding:0;margin:0 0 10px;color:#cbd5e1;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:4px;font-family:inherit}" +
      ".gstar-cc-back:hover{color:#ffffff}" +
      ".gstar-cc-prefs{display:flex;flex-direction:column;gap:14px;border-top:1px solid rgba(51,65,85,.6);border-bottom:1px solid rgba(51,65,85,.6);padding:14px 0;margin:0 0 16px}" +
      ".gstar-cc-row{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}" +
      ".gstar-cc-row-info{flex:1}" +
      ".gstar-cc-row-head{display:flex;align-items:center;gap:6px;margin-bottom:3px}" +
      ".gstar-cc-row-name{font-size:12.5px;font-weight:600;color:#ffffff}" +
      ".gstar-cc-badge{font-size:9px;background:#1e293b;color:#cbd5e1;padding:2px 6px;border-radius:4px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;text-transform:uppercase;letter-spacing:.04em}" +
      ".gstar-cc-row-desc{margin:0;font-size:11px;line-height:1.45;color:#94a3b8}" +
      ".gstar-cc-switch{position:relative;display:inline-block;width:40px;height:24px;flex-shrink:0;margin-top:2px;cursor:pointer}" +
      ".gstar-cc-switch input{opacity:0;width:0;height:0;position:absolute}" +
      ".gstar-cc-slider{position:absolute;inset:0;background:#1e293b;border:1px solid rgba(71,85,105,.7);border-radius:9999px;transition:background .2s ease,border-color .2s ease}" +
      ".gstar-cc-slider::after{content:'';position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:9999px;background:#94a3b8;transition:transform .2s ease,background .2s ease}" +
      ".gstar-cc-switch input:checked + .gstar-cc-slider{background:#2563eb;border-color:#3b82f6}" +
      ".gstar-cc-switch input:checked + .gstar-cc-slider::after{transform:translateX(16px);background:#ffffff}" +
      ".gstar-cc-switch.is-disabled{cursor:not-allowed;opacity:.78}" +
      ".gstar-cc-view-prefs{display:none}" +
      ".gstar-cc-wrap.is-prefs .gstar-cc-view-simple{display:none}" +
      ".gstar-cc-wrap.is-prefs .gstar-cc-view-prefs{display:block}" +
      "@media (max-width:480px){.gstar-cc-wrap{bottom:16px;left:16px;right:16px;width:auto;max-width:none}.gstar-cc-card{padding:18px}.gstar-cc-actions{flex-direction:column}}";
    document.head.appendChild(s);
  }

  function init() {
    injectStyles();

    // data-consent-banner (not data-cookie-banner) so legacy handler in app.min.js stays inert.
    var wrap = document.createElement("div");
    wrap.className = "gstar-cc-wrap";
    wrap.setAttribute("data-consent-banner", "");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-label", "Cookie Settings");
    wrap.innerHTML =
      '<div class="gstar-cc-card">' +
        '<div class="gstar-cc-glow"></div>' +
        '<button type="button" class="gstar-cc-close" data-consent="close" aria-label="Close cookie banner">&#10005;</button>' +
        '<div class="gstar-cc-view-simple">' +
          '<h3 class="gstar-cc-title"><span class="gstar-cc-emoji" aria-hidden="true">&#127850;</span>Cookie Settings</h3>' +
          '<p class="gstar-cc-desc">We use cookies to personalize your learning experience, optimize performance, and improve our CAD curriculum and tools. By continuing, you agree to our <a href="/privacy">Privacy Policy</a>.</p>' +
          '<div class="gstar-cc-actions">' +
            '<button type="button" class="gstar-cc-btn gstar-cc-btn-sec" data-consent="customize">Customize</button>' +
            '<button type="button" class="gstar-cc-btn gstar-cc-btn-sec" data-consent="reject">Decline All</button>' +
            '<button type="button" class="gstar-cc-btn gstar-cc-btn-pri" data-consent="accept">Accept All</button>' +
          "</div>" +
        "</div>" +
        '<div class="gstar-cc-view-prefs">' +
          '<button type="button" class="gstar-cc-back" data-consent="back">&larr; Back to simple view</button>' +
          '<h3 class="gstar-cc-title">Customize Preferences</h3>' +
          '<p class="gstar-cc-desc" style="margin-bottom:12px;font-size:11.5px;color:#94a3b8">Manage your consent choices for different cookies below. For more information, please read our <a href="/privacy">Privacy Policy</a>.</p>' +
          '<div class="gstar-cc-prefs">' +
            '<div class="gstar-cc-row">' +
              '<div class="gstar-cc-row-info">' +
                '<div class="gstar-cc-row-head"><span class="gstar-cc-row-name">Strictly Necessary</span><span class="gstar-cc-badge">Required</span></div>' +
                '<p class="gstar-cc-row-desc">Essential for navigation, basic features, and security of the site. They cannot be turned off.</p>' +
              "</div>" +
              '<label class="gstar-cc-switch is-disabled"><input type="checkbox" checked disabled /><span class="gstar-cc-slider"></span></label>' +
            "</div>" +
            '<div class="gstar-cc-row">' +
              '<div class="gstar-cc-row-info">' +
                '<div class="gstar-cc-row-head"><span class="gstar-cc-row-name">Analytics &amp; Performance</span></div>' +
                '<p class="gstar-cc-row-desc">Helps us understand how visitors use the academy (page visits, loading speed) to improve overall design.</p>' +
              "</div>" +
              '<label class="gstar-cc-switch"><input type="checkbox" data-pref="analytics" checked /><span class="gstar-cc-slider"></span></label>' +
            "</div>" +
            '<div class="gstar-cc-row">' +
              '<div class="gstar-cc-row-info">' +
                '<div class="gstar-cc-row-head"><span class="gstar-cc-row-name">Functional &amp; Preferences</span></div>' +
                '<p class="gstar-cc-row-desc">Remembers your study progress, quiz settings, and interface preferences across sessions.</p>' +
              "</div>" +
              '<label class="gstar-cc-switch"><input type="checkbox" data-pref="functional" checked /><span class="gstar-cc-slider"></span></label>' +
            "</div>" +
          "</div>" +
          '<div class="gstar-cc-actions">' +
            '<button type="button" class="gstar-cc-btn gstar-cc-btn-sec" data-consent="save">Save Choices</button>' +
            '<button type="button" class="gstar-cc-btn gstar-cc-btn-pri" data-consent="accept">Accept All</button>' +
          "</div>" +
        "</div>" +
      "</div>";

    document.body.appendChild(wrap);

    function dismiss() {
      wrap.classList.remove("is-visible");
      wrap.classList.add("is-dismissed");
    }

    wrap.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var btn = target.closest("[data-consent]");
      if (!btn) return;
      var action = btn.getAttribute("data-consent");

      if (action === "accept") {
        applyPrefs(savePrefs(true, true, "accepted"));
        dismiss();
      } else if (action === "reject") {
        applyPrefs(savePrefs(false, false, "declined"));
        dismiss();
      } else if (action === "customize") {
        wrap.classList.add("is-prefs");
      } else if (action === "back") {
        wrap.classList.remove("is-prefs");
      } else if (action === "save") {
        var anEl = wrap.querySelector('[data-pref="analytics"]');
        var fnEl = wrap.querySelector('[data-pref="functional"]');
        applyPrefs(savePrefs(anEl ? anEl.checked : true, fnEl ? fnEl.checked : true, "custom"));
        dismiss();
      } else if (action === "close") {
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch (err) {
          /* ignore */
        }
        dismiss();
      }
    });

    setTimeout(function () {
      requestAnimationFrame(function () {
        wrap.classList.add("is-visible");
      });
    }, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
