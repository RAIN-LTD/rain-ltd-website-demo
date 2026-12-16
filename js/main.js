// RAIN LTD site behaviour: nav, reveal, counters, filters, enquiry form.
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Header state on scroll
  var header = document.querySelector("header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Active nav link
  var page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach(function (a) {
    if (a.getAttribute("href") === page && !a.classList.contains("btn")) a.classList.add("active");
  });

  // Mobile menu
  var burger = document.querySelector(".burger");
  var links = document.getElementById("nav-links");
  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scroll reveal + bars
  var revealEls = document.querySelectorAll(".reveal");
  function show(el) {
    el.classList.add("in");
    el.querySelectorAll(".bar i[data-w]").forEach(function (b) {
      b.style.width = b.getAttribute("data-w") + "%";
    });
  }
  document.querySelectorAll(".bar i[data-w]").forEach(function (b) { b.style.width = "0%"; });
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Animated counters
  function count(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var prefix = el.getAttribute("data-prefix") || "";
    if (reduced) { el.textContent = prefix + target.toLocaleString("en-US"); return; }
    var start = null, dur = 1400;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased).toLocaleString("en-US");
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && !reduced) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { count(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(count);
  }

  // Example filters
  var chips = document.querySelectorAll(".chip[data-filter]");
  var cards = document.querySelectorAll(".card[data-cat]");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("on"); });
      chip.classList.add("on");
      var f = chip.getAttribute("data-filter");
      cards.forEach(function (card) {
        var showCard = f === "all" || card.getAttribute("data-cat").split(" ").indexOf(f) !== -1;
        card.classList.toggle("hide", !showCard);
        if (showCard) show(card);
      });
    });
  });

  // Enquiry form -> mailto
  var form = document.getElementById("enquiry");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var name = (d.get("name") || "").trim();
      var email = (d.get("email") || "").trim();
      var business = (d.get("business") || "").trim();
      var message = (d.get("message") || "").trim();
      var err = document.getElementById("form-err");
      var ok = name && business && message && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!ok) { if (err) err.style.display = "block"; return; }
      if (err) err.style.display = "none";
      var subject = "Project enquiry - " + business;
      var body = [
        "Name: " + name,
        "Email: " + email,
        "Business: " + business,
        "Need: " + d.get("need"),
        "Budget: " + d.get("budget"),
        "",
        message
      ].join("\n");
      location.href = "mailto:kevin.carter@gragra.com.ng?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();
