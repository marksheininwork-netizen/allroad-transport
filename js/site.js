// Hosted-copy first-visit terms acceptance. No network requests or tracking.
(function () {
  "use strict";
  var site = "AllRoad", base = "/allroad-transport", source = "https://allroad-transport.com/";
  var version = "2026-12-22", key = "ww.site-terms:" + base, accepted = false;
  function read(storage) { try { var v = JSON.parse(window[storage].getItem(key)); return !!(v && v.version === version && v.accepted === true); } catch(e) { return false; } }
  accepted = read("localStorage") || read("sessionStorage");
  var css = document.createElement("style");
  css.textContent = "#ww-site-terms{box-sizing:border-box;width:min(92vw,480px);max-height:90dvh;margin:auto;padding:clamp(1.2rem,5vw,2rem);border:none;border-radius:20px;background:#fff;color:#16202c;font:inherit;text-align:left;box-shadow:0 24px 72px #0005;overflow:auto}#ww-site-terms::backdrop{background:#111b29ad}#ww-site-terms h2{font-size:1.65rem;line-height:1.15;margin:0 0 1rem;color:inherit}#ww-site-terms p{font-size:1rem;line-height:1.55;margin:.75rem 0;color:inherit}#ww-site-terms a{color:#235e88;text-decoration:underline;text-underline-offset:.15em}#ww-site-terms .ww-terms-actions{display:flex;flex-wrap:wrap;gap:.65rem;margin-top:1.2rem}#ww-site-terms button{font:inherit;font-weight:600;line-height:1.3;min-height:44px;padding:.65rem 1.1rem;border:1px solid #29415a;border-radius:999px;cursor:pointer;background:#29415a;color:white}#ww-site-terms [data-decline]{background:white;color:#29415a}#ww-site-terms button:focus-visible,#ww-site-terms a:focus-visible{outline:3px solid #397cc1;outline-offset:3px}.ww-copy-legal{padding:.8rem 1rem;text-align:center;font-size:.9rem}.ww-copy-legal a{color:inherit;text-decoration:underline;margin:0 .35rem}iframe[data-ww-map-src][hidden]{display:none!important}.ww-map-load{min-height:44px;padding:.65rem 1rem;border:1px solid currentColor;border-radius:.5rem;background:#fff;color:#243e59;cursor:pointer;font:inherit}";
  document.head.append(css);
  var footer = document.querySelector("footer");
  if (footer) {
    var legal = document.createElement("div");
    legal.className = "ww-copy-legal";
    legal.innerHTML = '<a href="' + base + '/site-terms.html">Website Terms of Use</a> · <a href="' + base + '/site-privacy.html">Privacy Notice</a>';
    footer.append(legal);
  }
  // Optional third-party map requests require a separate action.
  document.querySelectorAll("iframe[data-ww-map-src]").forEach(function(frame) {
    var button = document.createElement("button");
    button.type = "button"; button.className = "ww-map-load"; button.textContent = "Load Google Maps";
    frame.hidden = true; frame.before(button);
    button.addEventListener("click", function() { frame.src = frame.getAttribute("data-ww-map-src"); frame.hidden = false; button.remove(); });
  });
  if (accepted) return;
  var dialog = document.createElement("dialog");
  dialog.id = "ww-site-terms"; dialog.setAttribute("aria-labelledby","ww-site-terms-title");
  dialog.innerHTML = '<h2 id="ww-site-terms-title">Welcome to ' + site + '</h2><p>Before continuing, review the <a href="' + base + '/site-terms.html" target="_blank" rel="noopener">Terms of Use</a> and <a href="' + base + '/site-privacy.html" target="_blank" rel="noopener">Privacy Notice</a> for this hosted website copy.</p><p>This copy is operated by Wholewren; its contact form sends enquiries to Wholewren, not directly to the original business. Acceptance does not opt you into optional tracking or marketing.</p><div class="ww-terms-actions"><button type="button" data-accept>Accept terms &amp; continue</button><button type="button" data-decline>Decline &amp; leave</button></div>';
  document.body.append(dialog);
  dialog.addEventListener("cancel",function(event){ if (!accepted) event.preventDefault(); });
  function block(event) { if (!accepted) { event.preventDefault(); event.stopImmediatePropagation(); } }
  document.addEventListener("submit",block,true);
  dialog.querySelector("[data-accept]").addEventListener("click",function(){
    accepted = true;
    var entry = JSON.stringify({version: version, accepted:true, acceptedAt:new Date().toISOString()});
    try { localStorage.setItem(key,entry); } catch(e) { try { sessionStorage.setItem(key,entry); } catch(e2) {} }
    if (typeof dialog.close === "function") dialog.close(); else document.body.children && Array.prototype.forEach.call(document.body.children,function(child){ if(child!==dialog)child.inert=false; });
    dialog.remove(); document.removeEventListener("submit",block,true);
  });
  dialog.querySelector("[data-decline]").addEventListener("click",function(){ window.location.assign(source); });
  if (typeof dialog.showModal === "function") dialog.showModal();
  else { dialog.setAttribute("open",""); dialog.setAttribute("aria-modal","true"); dialog.style.position="fixed"; dialog.style.top="12vh"; dialog.style.zIndex="2147483647"; Array.prototype.forEach.call(document.body.children,function(child){ if(child!==dialog)child.inert=true; }); dialog.querySelector("[data-accept]").focus(); }
})();

/* TransContinental — site behaviour. Plain JavaScript, no outside calls. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var BASE = document.documentElement.getAttribute("data-base") || "";
  var EMAIL = document.documentElement.getAttribute("data-email") || "";

  // ---------------------------------------------------------------- desktop menus
  var openBtn = null;
  function closeMenus() {
    $$(".nav-link[aria-expanded]").forEach(function (b) { b.setAttribute("aria-expanded", "false"); });
    $$(".menu.open").forEach(function (m) { m.classList.remove("open"); });
    openBtn = null;
  }
  $$(".nav-link[aria-controls]").forEach(function (btn) {
    var menu = document.getElementById(btn.getAttribute("aria-controls"));
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var was = btn === openBtn;
      closeMenus();
      if (!was) { btn.setAttribute("aria-expanded", "true"); menu.classList.add("open"); openBtn = btn; }
    });
    menu.addEventListener("click", function (e) { e.stopPropagation(); });
  });
  document.addEventListener("click", closeMenus);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (openBtn) { var b = openBtn; closeMenus(); b.focus(); } closeDrawer(); }
  });

  // ---------------------------------------------------------------- mobile drawer
  var drawer = $(".drawer"), toggle = $(".menu-toggle");
  function closeDrawer() { if (drawer && drawer.classList.contains("open")) { drawer.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; toggle.focus(); } }
  if (toggle) toggle.addEventListener("click", function () {
    drawer.classList.add("open"); toggle.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden";
    var c = $(".drawer-close", drawer); if (c) c.focus();
  });
  $$(".drawer-close, .drawer-bg").forEach(function (el) { el.addEventListener("click", closeDrawer); });

  // ---------------------------------------------------------------- search
  var dlg = $("#search"), input = dlg && $("input", dlg), list = dlg && $(".search-results", dlg), index = null;
  function loadIndex(cb) {
    if (index) return cb();
    fetch(BASE + "/search-index.json?v=20261223-combined-leadership").then(function (r) { return r.json(); }).then(function (d) { index = d; cb(); }).catch(function () { index = []; cb(); });
  }
  function render(q) {
    q = (q || "").trim().toLowerCase();
    var words = q.split(/\s+/).filter(Boolean);
    var hits = (index || []).map(function (p) {
      var hay = (p.t + " " + p.d + " " + p.k).toLowerCase(), s = 0;
      for (var i = 0; i < words.length; i++) { if (hay.indexOf(words[i]) < 0) return null; s += p.t.toLowerCase().indexOf(words[i]) >= 0 ? 3 : 1; }
      return { p: p, s: s };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12);
    if (!words.length) hits = (index || []).filter(function (p) { return p.f; }).map(function (p) { return { p: p }; });
    list.innerHTML = hits.length ? hits.map(function (h) {
      return '<li><a href="' + BASE + h.p.u + '"><b>' + esc(h.p.t) + "</b><span>" + esc(h.p.d) + "</span></a></li>";
    }).join("") : '<li class="search-empty">No pages match “' + esc(q) + '”.</li>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function openSearch() { if (!dlg) return; dlg.showModal(); input.value = ""; loadIndex(function () { render(""); }); input.focus(); }
  $$("[data-search]").forEach(function (b) { b.addEventListener("click", function () { closeDrawer(); openSearch(); }); });
  if (dlg) {
    input.addEventListener("input", function () { render(input.value); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    input.addEventListener("keydown", function (e) { if (e.key === "ArrowDown") { var a = $("a", list); if (a) { e.preventDefault(); a.focus(); } } });
    list.addEventListener("keydown", function (e) {
      var links = $$("a", list), i = links.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && i < links.length - 1) { e.preventDefault(); links[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
  });

  // ---------------------------------------------------------------- reveal on scroll
  var rv = $$(".rv");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  // ---------------------------------------------------------------- forms → visitor's email program
  function mailto(subject, lines) {
    var body = lines.filter(function (l) { return l[1]; }).map(function (l) { return l[0] + ": " + l[1]; }).join("\n");
    window.location.href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  function val(f, n) { var el = f.elements[n]; return el ? el.value.trim() : ""; }

  var contact = $("#contact-form");
  if (contact) contact.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!contact.reportValidity()) return;
    // Every named field goes into the email, labelled by its <label>. With no address set, nothing is sent.
    var lines = Array.prototype.map.call(contact.querySelectorAll("[name]"), function (el) {
      var lab = el.id && contact.querySelector('label[for="' + el.id + '"]');
      return [lab ? lab.textContent.replace("*", "").trim() : el.name, el.value.trim()];
    });
    if (EMAIL) mailto(val(contact, "subject") || "Website enquiry", lines);
    contact.closest(".form-card").classList.add("sent");
  });

  var quote = $("#quote-form");
  if (quote) {
    var steps = $$(".step", quote), dots = $$(".steps li"), title = $("[data-step-title]");
    var show = function (n) {
      steps.forEach(function (s, i) { s.hidden = i !== n - 1; });
      dots.forEach(function (d, i) { d.classList.toggle("on", i < n); });
      if (title) title.textContent = "Step " + n + " of 3";
      var first = $("input, select, textarea", steps[n - 1]); if (first) first.focus();
    };
    $$("[data-go]", quote).forEach(function (b) {
      b.addEventListener("click", function () {
        var to = +b.getAttribute("data-go"), cur = steps.filter(function (s) { return !s.hidden; })[0];
        if (to > steps.indexOf(cur) + 1) { var bad = $$("input, select, textarea", cur).filter(function (el) { return !el.checkValidity(); })[0]; if (bad) { bad.reportValidity(); return; } }
        show(to);
      });
    });
    quote.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!quote.reportValidity()) return;
      mailto("Quote request: " + (val(quote, "service") || "freight"), [
        ["First name", val(quote, "first")], ["Last name", val(quote, "last")], ["Company", val(quote, "company")], ["Phone", val(quote, "phone")], ["Email", val(quote, "email")],
        ["Service", val(quote, "service")], ["Origin", val(quote, "origin")], ["Destination", val(quote, "destination")], ["Cargo", val(quote, "cargo")],
        ["Weight (kg)", val(quote, "weight")], ["Dimensions (cm)", val(quote, "dims")], ["Notes", val(quote, "notes")]]);
      quote.closest(".form-card").classList.add("sent");
      if (title) title.textContent = "Quote request ready";
    });
    $$("[data-again]").forEach(function (b) { b.addEventListener("click", function () { quote.reset(); quote.closest(".form-card").classList.remove("sent"); show(1); }); });
  }

  var track = $("#track-form");
  if (track) track.addEventListener("submit", function (e) { e.preventDefault(); if (!track.reportValidity()) return; $("#track-result").hidden = false; });

  // ---------------------------------------------------------------- testimonial filter
  var filt = $(".filters");
  if (filt) filt.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $$("button", filt).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    var f = b.getAttribute("data-filter");
    $$(".tcard").forEach(function (c) { c.hidden = f !== "all" && c.getAttribute("data-service") !== f; });
  });

  // ---------------------------------------------------------------- accessibility panel
  var KEY = "site_a11y", root = document.documentElement, st = {};
  try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { st = {}; }
  function apply() {
    root.style.setProperty("--scale", { s: 0.9, m: 1, l: 1.15, xl: 1.3 }[st.size || "m"]);
    ["contrast", "links", "spacing", "motion"].forEach(function (k) { root.classList.toggle("a11y-" + k, !!st[k]); });
    $$(".a11y-panel [data-size]").forEach(function (b) { b.setAttribute("aria-pressed", String((st.size || "m") === b.getAttribute("data-size"))); });
    $$(".a11y-panel [data-opt]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!st[b.getAttribute("data-opt")])); });
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  apply();
  var ab = $(".a11y-btn"), ap = $(".a11y-panel");
  if (ab) {
    ab.addEventListener("click", function () { var o = ap.hidden; ap.hidden = !o; ab.setAttribute("aria-expanded", String(o)); if (o) $("button", ap).focus(); });
    $$("[data-a11y-open]").forEach(function (b) { b.addEventListener("click", function () { ap.hidden = false; ab.setAttribute("aria-expanded", "true"); $("button", ap).focus(); }); });
    $$("[data-size]", ap).forEach(function (b) { b.addEventListener("click", function () { st.size = b.getAttribute("data-size"); apply(); }); });
    $$("[data-opt]", ap).forEach(function (b) { b.addEventListener("click", function () { var k = b.getAttribute("data-opt"); st[k] = !st[k]; apply(); }); });
    $(".reset", ap).addEventListener("click", function () { st = {}; apply(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !ap.hidden) { ap.hidden = true; ab.setAttribute("aria-expanded", "false"); ab.focus(); } });
  }

  // ---------------------------------------------------------------- footer year
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

