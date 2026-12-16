// RAIN LTD site behaviour: entrance, nav state, mobile menu,
// scroll reveal, work filters, contact form.
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero entrance (once, on load)
  requestAnimationFrame(function () {
    document.body.classList.add("loaded");
  });

  // Header background after scrolling past the fold top
  var header = document.querySelector("header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var burger = document.querySelector(".burger");
  var links = document.querySelector(".nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.classList.toggle("open", open);
      burger.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        burger.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Mark the current page in the nav
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  // Scroll reveal with a gentle stagger inside each group
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Animated counters in the hero app frame
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var prefix = el.getAttribute("data-prefix") || "";
    if (reduced) { el.textContent = prefix + target.toLocaleString("en-NG"); return; }
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 1400, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased).toLocaleString("en-NG");
      if (p < 1) requestAnimationFrame(tick);
    }
    setTimeout(function () { requestAnimationFrame(tick); }, 500);
  });

  // Work page filters
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".work-card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      var want = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var show = want === "all" || card.getAttribute("data-kind") === want;
        card.classList.toggle("hide", !show);
        if (show) card.classList.add("in");
      });
    });
  });

  // Contact form: validate, then hand over to the visitor's mail app
  var form = document.getElementById("project-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll("[required]").forEach(function (input) {
        var field = input.closest(".field");
        var valid = input.value.trim().length > 1;
        if (input.type === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        if (field) field.classList.toggle("bad", !valid);
        if (!valid) ok = false;
      });
      if (!ok) {
        var firstBad = form.querySelector(".field.bad input, .field.bad textarea");
        if (firstBad) firstBad.focus();
        return;
      }
      var name = document.getElementById("f-name").value.trim();
      var business = document.getElementById("f-business").value.trim();
      var type = document.getElementById("f-type").value;
      var budget = document.getElementById("f-budget").value;
      var message = document.getElementById("f-message").value.trim();
      var subject = "New project enquiry from " + business;
      var body = "Name: " + name + "\nBusiness: " + business +
        "\nWhat we need: " + type + "\nBudget: " + budget + "\n\n" + message;
      location.href = "mailto:kevin.carter@gragra.com.ng?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      var note = document.getElementById("form-note");
      if (note) note.textContent = "Your mail app should open with the message ready to send. If it does not, write to kevin.carter@gragra.com.ng directly.";
    });
  }

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
