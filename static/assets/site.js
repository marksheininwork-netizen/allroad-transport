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

  /* Mobile menu */
  var mToggle = $("[data-mobile-toggle]"), mMenu = $("[data-mobile-menu]");
  if (mToggle && mMenu) {
    mToggle.addEventListener("click", function () {
      var open = mMenu.classList.toggle("hidden") === false;
      mToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    $$("[data-mobile-sub]", mMenu).forEach(function (b) {
      b.addEventListener("click", function () {
        var sub = mMenu.querySelector('[data-mobile-submenu="' + b.getAttribute("data-mobile-sub") + '"]');
        $$("[data-mobile-submenu]", mMenu).forEach(function (s) { if (s !== sub) s.classList.add("hidden"); });
        sub.classList.toggle("hidden");
      });
    });
  }

  /* Search: a simple page finder */
  var sBtn = $("[data-search-toggle]");
  if (sBtn) {
    var pages = null, box = null;
    sBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (box) { box.remove(); box = null; return; }
      box = document.createElement("div");
      box.className = "fixed inset-x-0 top-24 z-50 mx-auto w-[min(92vw,32rem)] bg-navy border border-white/10 shadow-2xl shadow-black/40 p-4";
      box.innerHTML = '<label class="sr-only" for="site-search">Search pages</label><input id="site-search" class="w-full h-11 px-3 bg-white/8 border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-cyan" placeholder="Search pages..." autocomplete="off"><div class="mt-2 max-h-72 overflow-y-auto" role="listbox"></div>';
      box.addEventListener("click", function (ev) { ev.stopPropagation(); });
      document.body.appendChild(box);
      var input = box.querySelector("input"), list = box.querySelector("[role=listbox]");
      var render = function () {
        var q = input.value.trim().toLowerCase();
        list.innerHTML = "";
        Object.keys(pages || {}).forEach(function (p) {
          var t = pages[p].replace(/ \| AllRoad$/, "");
          if (!q || t.toLowerCase().indexOf(q) > -1) {
            var a = document.createElement("a");
            a.href = BASE + p; a.textContent = t;
            a.className = "block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/5";
            list.appendChild(a);
          }
        });
      };
      input.addEventListener("input", render);
      input.focus();
      if (pages) render(); else fetch(BASE + "/pages.json").then(function (r) { return r.json(); }).then(function (j) { pages = j; render(); }).catch(function () {});
    });
    document.addEventListener("click", function () { if (box) { box.remove(); box = null; } });
  }

  /* Cookie banner */
  var banner = $("[data-cookie-banner]");
  if (banner) {
    if (!store.get("allroad_cookie_consent")) banner.removeAttribute("hidden");
    $$("[data-cookie-choice]", banner).forEach(function (b) {
      b.addEventListener("click", function () { store.set("allroad_cookie_consent", b.getAttribute("data-cookie-choice")); banner.setAttribute("hidden", ""); });
    });
  }

  /* Accessibility panel */
  var widget = $("[data-a11y-widget]"), aBtn = $("[data-a11y-toggle]");
  if (widget && aBtn) {
    var root = document.documentElement;
    var state = {};
    try { state = JSON.parse(store.get("allroad_a11y") || "{}"); } catch (e) { state = {}; }
    state.size = state.size || 100; state.spacing = state.spacing || 0;
    var toggles = [
      ["Visual", [["contrast", "High Contrast"], ["invert", "Invert Colors"], ["grayscale", "Grayscale"], ["highlight-links", "Highlight Links"], ["big-cursor", "Large Cursor"]]],
      ["Text", [["line-height", "Increase Line Height"], ["bold", "Bold Text"], ["underline", "Underline Links"], ["left-align", "Left-Align Text"], ["readable", "Readable Font"], ["word-spacing", "Increase Word Spacing"]]],
      ["Behavior", [["pause", "Pause Animations"], ["focus", "Enhanced Keyboard Nav"]]]
    ];
    var apply = function () {
      root.style.fontSize = state.size + "%";
      root.style.setProperty("--a11y-letter", state.spacing + "px");
      toggles.forEach(function (g) { g[1].forEach(function (t) { root.classList.toggle("a11y-" + t[0], !!state[t[0]]); }); });
      store.set("allroad_a11y", JSON.stringify(state));
      if (panel) draw();
    };
    var panel = null;
    var count = function () { var n = state.size !== 100 ? 1 : 0; if (state.spacing) n++; toggles.forEach(function (g) { g[1].forEach(function (t) { if (state[t[0]]) n++; }); }); return n; };
    var btnCls = "flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white text-xs transition-colors";
    var draw = function () {
      var h = '<div class="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0"><span class="text-white text-sm font-semibold">Accessibility (' + count() + ' active)</span><button type="button" data-a11y-close class="text-white/40 hover:text-white" aria-label="Close">&times;</button></div><div class="overflow-y-auto flex-1 p-3 space-y-4">';
      h += '<div><p class="text-white/50 text-[10px] uppercase tracking-wider mb-1.5">Text Size (' + state.size + '%)</p><div class="flex gap-2"><button type="button" data-a="size-" class="' + btnCls + '">Smaller</button><button type="button" data-a="size+" class="' + btnCls + '">Larger</button></div></div>';
      h += '<div><p class="text-white/50 text-[10px] uppercase tracking-wider mb-1.5">Letter Spacing (' + state.spacing + 'px)</p><div class="flex gap-2"><button type="button" data-a="sp-" class="' + btnCls + '">Less</button><button type="button" data-a="sp+" class="' + btnCls + '">More</button></div></div>';
      toggles.forEach(function (g) {
        h += '<div><p class="text-white/50 text-[10px] uppercase tracking-wider mb-1.5">' + g[0] + '</p><div class="space-y-1">';
        g[1].forEach(function (t) {
          var on = !!state[t[0]];
          h += '<button type="button" aria-pressed="' + on + '" data-t="' + t[0] + '" class="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ' + (on ? "bg-cyan/20 text-white border border-cyan/40" : "bg-white/5 text-white/70 hover:bg-white/10 border border-transparent") + '">' + t[1] + '<span>' + (on ? "On" : "Off") + '</span></button>';
        });
        h += '</div></div>';
      });
      h += '<button type="button" data-a="reset" class="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/70 hover:text-white text-xs transition-colors border border-white/5">Reset All</button></div>';
      panel.innerHTML = h;
    };
    aBtn.setAttribute("aria-expanded", "false");
    aBtn.addEventListener("click", function () {
      if (panel) { panel.remove(); panel = null; aBtn.setAttribute("aria-expanded", "false"); return; }
      panel = document.createElement("div");
      panel.className = "mb-2 bg-navy border border-white/10 rounded-xl shadow-2xl w-64 flex flex-col";
      panel.style.maxHeight = "80vh";
      panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Accessibility options");
      widget.insertBefore(panel, aBtn);
      aBtn.setAttribute("aria-expanded", "true");
      draw();
      panel.addEventListener("click", function (e) {
        var t = e.target.closest("button"); if (!t) return;
        if (t.hasAttribute("data-a11y-close")) { aBtn.click(); return; }
        var a = t.getAttribute("data-a"), k = t.getAttribute("data-t");
        if (a === "size-") state.size = Math.max(80, state.size - 10);
        if (a === "size+") state.size = Math.min(150, state.size + 10);
        if (a === "sp-") state.spacing = Math.max(0, state.spacing - 1);
        if (a === "sp+") state.spacing = Math.min(5, state.spacing + 1);
        if (a === "reset") state = { size: 100, spacing: 0 };
        if (k) state[k] = !state[k];
        apply();
      });
    });
    apply();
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
