/* AllRoad static site behaviour: menus, cookie banner, accessibility panel,
   blog filter, tracking demo and email forms. No external dependencies. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var EMAIL = "info@allroad-transport.com";
  var BASE = document.documentElement.getAttribute("data-base") || "";

  /* Desktop dropdowns */
  $$("[data-dropdown]").forEach(function (btn) {
    var menu = btn.parentNode.querySelector("[data-dropdown-menu]");
    var icon = btn.querySelector("svg");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = menu.classList.contains("hidden");
      $$("[data-dropdown-menu]").forEach(function (m) { m.classList.add("hidden"); });
      $$("[data-dropdown]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); var i = b.querySelector("svg"); if (i) i.classList.remove("rotate-180"); });
      if (open) { menu.classList.remove("hidden"); btn.setAttribute("aria-expanded", "true"); if (icon) icon.classList.add("rotate-180"); }
    });
  });
  document.addEventListener("click", function () {
    $$("[data-dropdown-menu]").forEach(function (m) { m.classList.add("hidden"); });
    $$("[data-dropdown]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); var i = b.querySelector("svg"); if (i) i.classList.remove("rotate-180"); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") document.body.click(); });

  /* Mobile menu (as on the live site: X while open, chevrons, one submenu at a time) */
  var mToggle = $("[data-mobile-toggle]"), mMenu = $("[data-mobile-menu]");
  if (mToggle && mMenu) {
    var closeSubs = function () {
      $$("[data-mobile-submenu]", mMenu).forEach(function (s) { s.classList.add("hidden"); });
      $$("[data-mobile-sub] svg", mMenu).forEach(function (i) { i.classList.remove("rotate-180"); });
    };
    mToggle.addEventListener("click", function () {
      var open = mMenu.classList.toggle("hidden") === false;
      if (!open) closeSubs();
      mToggle.setAttribute("aria-expanded", open ? "true" : "false");
      mToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      var ic = $$("svg", mToggle);
      if (ic.length > 1) { ic[0].classList.toggle("hidden", open); ic[1].classList.toggle("hidden", !open); }
    });
    $$("[data-mobile-sub]", mMenu).forEach(function (b) {
      b.setAttribute("aria-expanded", "false");
      b.addEventListener("click", function () {
        var sub = mMenu.querySelector('[data-mobile-submenu="' + b.getAttribute("data-mobile-sub") + '"]');
        var wasOpen = !sub.classList.contains("hidden");
        closeSubs();
        $$("[data-mobile-sub]", mMenu).forEach(function (x) { x.setAttribute("aria-expanded", "false"); });
        if (!wasOpen) { sub.classList.remove("hidden"); b.setAttribute("aria-expanded", "true"); var i = b.querySelector("svg"); if (i) i.classList.add("rotate-180"); }
      });
    });
  }

  /* Search: like the live site, the icon shows a search box that closes when it loses focus */
  var sBtn = $("[data-search-toggle]");
  if (sBtn) {
    var sBox = null;
    sBtn.addEventListener("mousedown", function (e) { if (sBox) e.preventDefault(); });
    sBtn.addEventListener("click", function () {
      if (sBox) { sBox.remove(); sBox = null; return; }
      sBox = document.createElement("input");
      sBox.setAttribute("placeholder", "Search...");
      sBox.setAttribute("aria-label", "Search");
      sBox.className = "flex rounded-md border px-3 py-1 shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm w-40 h-8 bg-white/8 border-white/10 text-white placeholder:text-white/30 text-sm mr-2";
      sBtn.parentNode.insertBefore(sBox, sBtn);
      sBox.addEventListener("blur", function () { if (sBox) { sBox.remove(); sBox = null; } });
      sBox.focus();
    });
  }

  /* Cookie banner */
  var banner = $("[data-cookie-banner]");
  if (banner) {
    if (!store.get("cookie_consent")) banner.removeAttribute("hidden");
    $$("[data-cookie-choice]", banner).forEach(function (b) {
      b.addEventListener("click", function () { store.set("cookie_consent", b.getAttribute("data-cookie-choice")); banner.setAttribute("hidden", ""); });
    });
  }

  /* Accessibility panel: the same options, wording and effects as the live
     site's panel. Like the original, settings last until the page changes. */
  var widget = $("[data-a11y-widget]"), aBtn = $("[data-a11y-toggle]");
  if (widget && aBtn) {
    var root = document.documentElement, body = document.body;
    var GROUPS = [["Display", [["High Contrast", "contrast", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-sun w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"></circle><path d=\"M12 2v2\"></path><path d=\"M12 20v2\"></path><path d=\"m4.93 4.93 1.41 1.41\"></path><path d=\"m17.66 17.66 1.41 1.41\"></path><path d=\"M2 12h2\"></path><path d=\"M20 12h2\"></path><path d=\"m6.34 17.66-1.41 1.41\"></path><path d=\"m19.07 4.93-1.41 1.41\"></path></svg>"], ["Dark Mode", "dark", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-moon w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"></path></svg>"], ["Invert Colors", "invert", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-eye-off w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49\"></path><path d=\"M14.084 14.158a3 3 0 0 1-4.242-4.242\"></path><path d=\"M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143\"></path><path d=\"m2 2 20 20\"></path></svg>"], ["Grayscale", "gray", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-filter w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><polygon points=\"22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3\"></polygon></svg>"], ["Boost Saturation", "sat", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-zap w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z\"></path></svg>"], ["Reduce Motion", "motion", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-pause w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"></rect><rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"></rect></svg>"], ["Focus Highlight", "focus", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-focus w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"></path><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"></path><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"></path><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"></path></svg>"], ["Hide Images", "hideimg", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-image w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"></rect><circle cx=\"9\" cy=\"9\" r=\"2\"></circle><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path></svg>"], ["Reading Guide Line", "guide", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-scan-line w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"></path><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"></path><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"></path><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"></path><path d=\"M7 12h10\"></path></svg>"], ["Screen Dim Mask", "mask", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-maximize2 w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><polyline points=\"15 3 21 3 21 9\"></polyline><polyline points=\"9 21 3 21 3 15\"></polyline><line x1=\"21\" x2=\"14\" y1=\"3\" y2=\"10\"></line><line x1=\"3\" x2=\"10\" y1=\"21\" y2=\"14\"></line></svg>"], ["Large Cursor", "cursor", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-mouse-pointer w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M12.586 12.586 19 19\"></path><path d=\"M3.688 3.037a.497.497 0 0 0-.651.651l6.5 15.999a.501.501 0 0 0 .947-.062l1.569-6.083a2 2 0 0 1 1.448-1.479l6.124-1.579a.5.5 0 0 0 .063-.947z\"></path></svg>"], ["Highlight Links", "links", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-link w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71\"></path><path d=\"M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71\"></path></svg>"], ["Highlight Buttons", "buttons", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-focus w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M3 7V5a2 2 0 0 1 2-2h2\"></path><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"></path><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"></path><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"></path></svg>"]]], ["Text", [["Increase Line Height", "lh", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-up-down w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"m21 16-4 4-4-4\"></path><path d=\"M17 20V4\"></path><path d=\"m3 8 4-4 4 4\"></path><path d=\"M7 4v16\"></path></svg>"], ["Bold Text", "bold", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-bold w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8\"></path></svg>"], ["Underline Links", "underline", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-underline w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M6 4v6a6 6 0 0 0 12 0V4\"></path><line x1=\"4\" x2=\"20\" y1=\"20\" y2=\"20\"></line></svg>"], ["Left-Align Text", "left", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-align-left w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M15 12H3\"></path><path d=\"M17 18H3\"></path><path d=\"M21 6H3\"></path></svg>"], ["Force Left Align", "forceleft", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-align-left w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M15 12H3\"></path><path d=\"M17 18H3\"></path><path d=\"M21 6H3\"></path></svg>"], ["Readable Font", "font", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-book-open w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M12 7v14\"></path><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"></path></svg>"], ["Dyslexia-Friendly Font", "dyslexia", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-languages w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"m5 8 6 6\"></path><path d=\"m4 14 6-6 2-3\"></path><path d=\"M2 5h12\"></path><path d=\"M7 2h1\"></path><path d=\"m22 22-5-10-5 10\"></path><path d=\"M14 18h6\"></path></svg>"], ["Increase Word Spacing", "word", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-move w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M12 2v20\"></path><path d=\"m15 19-3 3-3-3\"></path><path d=\"m19 9 3 3-3 3\"></path><path d=\"M2 12h20\"></path><path d=\"m5 9-3 3 3 3\"></path><path d=\"m9 5 3-3 3 3\"></path></svg>"], ["Capitalize Text", "caps", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-type w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><polyline points=\"4 7 4 4 20 4 20 7\"></polyline><line x1=\"9\" x2=\"15\" y1=\"20\" y2=\"20\"></line><line x1=\"12\" x2=\"12\" y1=\"4\" y2=\"20\"></line></svg>"], ["Two-Column Layout", "cols", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-columns2 w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"></rect><path d=\"M12 3v18\"></path></svg>"]]], ["Behavior", [["Pause Animations", "pause", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-pause w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><rect x=\"14\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"></rect><rect x=\"6\" y=\"4\" width=\"4\" height=\"16\" rx=\"1\"></rect></svg>"], ["Mute Media", "mute", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-volume2 w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"></path><path d=\"M16 9a5 5 0 0 1 0 6\"></path><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"></path></svg>"], ["Enhanced Keyboard Nav", "kbd", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-keyboard w-3.5 h-3.5 shrink-0\" aria-hidden=\"true\"><path d=\"M10 8h.01\"></path><path d=\"M12 12h.01\"></path><path d=\"M14 8h.01\"></path><path d=\"M16 12h.01\"></path><path d=\"M18 8h.01\"></path><path d=\"M6 8h.01\"></path><path d=\"M7 16h10\"></path><path d=\"M8 12h.01\"></path><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"></rect></svg>"]]]];
    var ICON = {"x": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x w-4 h-4\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg>", "zoomOut": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-zoom-out w-3 h-3\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"></circle><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"></line><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"></line></svg>", "zoomIn": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-zoom-in w-3 h-3\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"8\"></circle><line x1=\"21\" x2=\"16.65\" y1=\"21\" y2=\"16.65\"></line><line x1=\"11\" x2=\"11\" y1=\"8\" y2=\"14\"></line><line x1=\"8\" x2=\"14\" y1=\"11\" y2=\"11\"></line></svg>", "minus": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-minus w-3 h-3\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path></svg>", "reset": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-rotate-ccw w-3 h-3\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"></path><path d=\"M3 3v5h5\"></path></svg>"};
    var CURSOR = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'40\' height=\'40\' viewBox=\'0 0 40 40\'%3E%3Cpath d=\'M5 3l25 15-11 2-5 11z\' fill=\'%23000\' stroke=\'%23fff\' stroke-width=\'2\'/%3E%3C/svg%3E") 4 4, auto';
    var SHEETS = {
      motion: ["reduce-motion-style", "*, *::before, *::after { animation-duration: 0.001ms !important; transition-duration: 0.001ms !important; }"],
      focus: ["focus-style", "*:focus { outline: 3px solid #00b4d8 !important; outline-offset: 3px !important; }"],
      hideimg: ["hide-img-style", "img { opacity: 0 !important; }"],
      links: ["link-style", "a { background: #fef08a !important; color: #1e3a5f !important; padding: 0 2px; border-radius: 2px; }"],
      buttons: ["btn-style", "button { outline: 2px solid #00b4d8 !important; }"],
      bold: ["bold-style", "body, body * { font-weight: bold !important; }"],
      underline: ["underline-style", "a { text-decoration: underline !important; text-decoration-thickness: 2px !important; }"],
      font: ["font-style", "body, body * { font-family: Arial, Helvetica, sans-serif !important; }"],
      word: ["word-style", "body, body * { word-spacing: 0.25em !important; }"],
      caps: ["caps-style", "body, body * { text-transform: uppercase !important; font-size: 0.85em !important; }"],
      pause: ["pause-style", "*, *::before, *::after { animation-play-state: paused !important; }"],
      kbd: ["kbd-style", "*:focus-visible { outline: 4px solid #00b4d8 !important; outline-offset: 4px !important; box-shadow: 0 0 0 8px rgba(0,180,216,0.2) !important; }"],
      dyslexia: ["dyslexia-style", "body, body * { font-family: 'Comic Sans MS', 'Comic Sans', cursive !important; letter-spacing: 0.05em !important; word-spacing: 0.2em !important; }"],
      mask: ["mask-style", "body::after { content: ''; position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); pointer-events: none; z-index: 9998; mix-blend-mode: multiply; }"],
      cols: ["col-style", "p { column-count: 2 !important; column-gap: 2em !important; }"],
      forceleft: ["align-style", "p, li, td, div { text-align: left !important; }"],
      guide: ["guide-style", "body::before { content: ''; position: fixed; top: 45%; left: 0; right: 0; height: 2.5rem; background: rgba(0,180,216,0.12); border-top: 2px solid rgba(0,180,216,0.5); border-bottom: 2px solid rgba(0,180,216,0.5); pointer-events: none; z-index: 9999; }"]
    };
    var on = {}, size = 100, spacing = 0, panel = null;
    var sheet = function (k, v) {
      var d = SHEETS[k], el = document.getElementById(d[0]);
      if (!el) { el = document.createElement("style"); el.id = d[0]; document.head.appendChild(el); }
      el.textContent = v ? d[1] : "";
    };
    var filters = function () {
      var f = [];
      if (on.contrast) f.push("contrast(2)");
      if (on.invert) f.push("invert(1)");
      if (on.gray) f.push("grayscale(1)");
      if (on.sat) f.push("saturate(2)");
      root.style.filter = f.join(" ");
    };
    var effect = function (k, v) {
      if (SHEETS[k]) sheet(k, v);
      if (k === "contrast") root.classList.toggle("high-contrast", v);
      if (k === "dark") root.classList.toggle("dark", v);
      if (k === "cursor") body.style.cursor = v ? CURSOR : "";
      if (k === "lh") body.style.lineHeight = v ? "2.2" : "";
      if (k === "left") body.style.textAlign = v ? "left" : "";
      if (k === "mute") $$("video, audio").forEach(function (m) { m.muted = v; });
      filters();
    };
    var count = function () { var n = size !== 100 ? 1 : 0; Object.keys(on).forEach(function (k) { if (on[k]) n++; }); return n; };
    var sBtnCls = "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs transition-colors";
    var label = "text-white/50 text-[10px] uppercase tracking-wider mb-1.5";
    var draw = function () {
      var h = '<div class="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0"><span class="text-white text-sm font-semibold">Accessibility (' + count() + ' active)</span><button type="button" data-a="close" class="text-white/40 hover:text-white" aria-label="Close">' + ICON.x + '</button></div><div class="overflow-y-auto flex-1 p-3 space-y-4">';
      h += '<div><p class="' + label + '">Text Size (' + size + '%)</p><div class="flex gap-2"><button type="button" data-a="size-" class="' + sBtnCls + '">' + ICON.zoomOut + ' Smaller</button><button type="button" data-a="size+" class="' + sBtnCls + '">' + ICON.zoomIn + ' Larger</button></div></div>';
      h += '<div><p class="' + label + '">Letter Spacing (' + spacing + 'px)</p><div class="flex gap-2"><button type="button" data-a="sp-" class="' + sBtnCls + '">' + ICON.minus + ' Less</button><button type="button" data-a="sp+" class="' + sBtnCls + '">' + ICON.zoomIn + ' More</button></div></div>';
      GROUPS.forEach(function (g) {
        h += '<div><p class="' + label + '">' + g[0] + '</p><div class="space-y-1">';
        g[1].forEach(function (t) {
          var v = !!on[t[1]];
          h += '<button type="button" data-t="' + t[1] + '" aria-pressed="' + v + '" class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ' + (v ? "bg-cyan text-white" : "bg-white/5 hover:bg-white/10 text-white") + '"><span class="flex items-center gap-2">' + t[2] + t[0] + '</span><span class="text-[10px] px-1.5 py-0.5 rounded shrink-0 ' + (v ? "bg-white/20" : "bg-white/10") + '">' + (v ? "ON" : "OFF") + '</span></button>';
        });
        h += '</div></div>';
      });
      h += '<button type="button" data-a="reset" class="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-white text-xs transition-colors border border-white/5">' + ICON.reset + ' Reset All</button></div>';
      var sc = panel.querySelector(".overflow-y-auto"), top = sc ? sc.scrollTop : 0;
      panel.innerHTML = h;
      sc = panel.querySelector(".overflow-y-auto"); if (sc) sc.scrollTop = top;
    };
    var close = function () { if (panel) { panel.remove(); panel = null; } aBtn.setAttribute("aria-expanded", "false"); };
    aBtn.setAttribute("aria-expanded", "false");
    aBtn.addEventListener("click", function () {
      if (panel) { close(); return; }
      panel = document.createElement("div");
      panel.className = "mb-2 bg-navy border border-white/10 rounded-xl shadow-2xl w-64 flex flex-col";
      panel.style.maxHeight = "80vh";
      panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Accessibility options");
      widget.insertBefore(panel, aBtn);
      aBtn.setAttribute("aria-expanded", "true");
      draw();
      panel.addEventListener("click", function (e) {
        var t = e.target.closest("button"); if (!t) return;
        var a = t.getAttribute("data-a"), k = t.getAttribute("data-t");
        if (a === "close") { close(); return; }
        if (a === "size-" || a === "size+") { size = a === "size+" ? Math.min(size + 10, 160) : Math.max(size - 10, 70); root.style.fontSize = size + "%"; }
        if (a === "sp-" || a === "sp+") { spacing = a === "sp+" ? Math.min(spacing + 1, 5) : Math.max(spacing - 1, 0); body.style.letterSpacing = spacing > 0 ? spacing + "px" : ""; }
        if (a === "reset") {
          size = 100; spacing = 0; on = {};
          root.style.fontSize = "100%"; root.style.filter = ""; root.classList.remove("high-contrast", "dark");
          body.style.cursor = ""; body.style.lineHeight = ""; body.style.textAlign = ""; body.style.letterSpacing = "";
          Object.keys(SHEETS).forEach(function (s) { var el = document.getElementById(SHEETS[s][0]); if (el) el.textContent = ""; });
        }
        if (k) { on[k] = !on[k]; effect(k, on[k]); }
        draw();
      });
    });
  }

  /* Blog category filter */
  var filters = $$("[data-blog-filter]");
  if (filters.length) {
    var onCls = filters[0].className, offCls = filters[1] ? filters[1].className : onCls;
    filters.forEach(function (b) {
      b.setAttribute("type", "button");
      b.addEventListener("click", function () {
        var cat = b.getAttribute("data-blog-filter");
        filters.forEach(function (f) { f.className = f === b ? onCls : offCls; f.setAttribute("aria-pressed", f === b ? "true" : "false"); });
        $$("article[data-category]").forEach(function (a) { a.hidden = !(cat === "All" || a.getAttribute("data-category") === cat); });
      });
    });
  }

  /* Track & Trace: same sample shipment the original page shows */
  var tForm = $('form[data-mail-form="TrackOrder"]');
  if (tForm) {
    tForm.removeAttribute("action");
    var resultHost = tForm.closest("section").nextElementSibling;
    var holder = resultHost && resultHost.querySelector(".max-w-7xl");
    var empty = holder && holder.innerHTML;
    var sample = { id: "AR-2024-00892", status: "In Transit", origin: "Hamburg, Germany", destination: "Novi Sad, Serbia", eta: "March 22, 2026",
      steps: [["Order Received", "Mar 10, 2026", 1], ["Cargo Picked Up", "Mar 12, 2026", 1], ["In Transit", "Mar 15, 2026", 1], ["Customs Clearance", "Mar 19, 2026", 0], ["Out for Delivery", "Mar 21, 2026", 0], ["Delivered", "Mar 22, 2026", 0]] };
    tForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!holder) return;
      var v = tForm.querySelector("input").value.trim();
      if (!v) { holder.innerHTML = empty.replace("Enter a tracking number above to see shipment status.", "No shipment found for that tracking number."); return; }
      var info = function (label, val) { return '<div class="flex items-start gap-3"><div><p class="text-xs text-muted-foreground mb-1 uppercase tracking-wider">' + label + '</p><p class="font-semibold text-foreground">' + val + '</p></div></div>'; };
      var steps = sample.steps.map(function (s, i) {
        return '<div class="flex gap-5 items-start"><div class="flex flex-col items-center shrink-0"><div class="w-3 h-3 mt-1 ' + (s[2] ? "bg-cyan" : "bg-border border-2 border-muted-foreground/20") + '"></div>' + (i < sample.steps.length - 1 ? '<div class="w-px flex-1 min-h-[36px] ' + (s[2] ? "bg-cyan/30" : "bg-border") + '"></div>' : "") + '</div><div class="pb-8"><p class="text-sm font-semibold ' + (s[2] ? "text-foreground" : "text-muted-foreground") + '">' + s[0] + '</p><p class="text-xs text-muted-foreground mt-0.5">' + s[1] + '</p></div></div>';
      }).join("");
      holder.innerHTML = '<div class="grid lg:grid-cols-[1fr_320px] gap-10"><div><div class="border border-border p-8 mb-8"><div class="flex flex-wrap items-start justify-between gap-4 mb-8"><div><p class="text-xs text-muted-foreground uppercase tracking-widest mb-2">Tracking Number</p><p class="font-syne font-bold text-3xl text-foreground">' + sample.id + '</p></div><span class="bg-cyan text-white text-xs font-bold px-5 py-2 uppercase tracking-wider">' + sample.status + '</span></div><div class="grid sm:grid-cols-3 gap-6 text-sm">' + info("Origin", sample.origin) + info("Destination", sample.destination) + info("Est. Delivery", sample.eta) + '</div></div></div><div><h3 class="font-syne font-bold mb-6 uppercase tracking-widest text-xs text-muted-foreground">Shipment Timeline</h3><div class="space-y-0">' + steps + '</div></div></div>';
    });
  }

  /* Contact and quote forms: open an email to the company with the answers */
  $$("form[data-mail-form]").forEach(function (f) {
    if (f.getAttribute("data-mail-form") === "TrackOrder") return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.reportValidity()) return;
      var lines = [];
      $$("input, select, textarea", f).forEach(function (el) {
        if (!el.name || !el.value) return;
        var v = el.tagName === "SELECT" ? el.options[el.selectedIndex].text : el.value;
        lines.push(el.name + ": " + v);
      });
      var page = f.getAttribute("data-mail-form");
      var subjEl = f.querySelector('[name="Subject"]');
      var subject = page === "GetQuote" ? "Quote request" : (subjEl && subjEl.value) || "Website enquiry";
      window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
      var note = f.querySelector("[data-mail-note]");
      if (!note) {
        note = document.createElement("p");
        note.setAttribute("data-mail-note", ""); note.setAttribute("role", "status");
        note.className = "text-sm mt-4 text-muted-foreground";
        f.appendChild(note);
      }
      note.textContent = "Your email app should open with your message to " + EMAIL + ". If it doesn't, please write to us there directly.";
    });
  });
})();
