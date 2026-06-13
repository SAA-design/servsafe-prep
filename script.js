/* ============================================================
   ServSafe Prep — Marketing Site Scripts (vanilla JS)
   ============================================================ */
(function () {
  "use strict";

  /* ----------  Theme (dark mode) with localStorage  ---------- */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("servsafe-theme"); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  var theme = stored || (prefersDark ? "dark" : "light");
  root.setAttribute("data-theme", theme);

  function toggleTheme() {
    theme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("servsafe-theme", theme); } catch (e) {}
  }

  /* ----------  DOM ready  ---------- */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    /* Theme toggle buttons */
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.addEventListener("click", toggleTheme);
    });

    /* Header background on scroll */
    var header = document.querySelector(".header");
    function onScroll() {
      if (!header) return;
      header.classList.toggle("scrolled", window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* Mobile drawer */
    var drawer = document.querySelector(".drawer");
    var overlay = document.querySelector(".overlay");
    function openDrawer() { if (drawer) drawer.classList.add("open"); if (overlay) overlay.classList.add("open"); document.body.style.overflow = "hidden"; }
    function closeDrawer() { if (drawer) drawer.classList.remove("open"); if (overlay) overlay.classList.remove("open"); document.body.style.overflow = ""; }
    var burger = document.querySelector(".hamburger");
    if (burger) burger.addEventListener("click", openDrawer);
    var dclose = document.querySelector(".drawer-close");
    if (dclose) dclose.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);
    if (drawer) drawer.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", closeDrawer); });

    /* IntersectionObserver reveal animations */
    var reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && reveals.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }

    /* Animate progress bars when visible */
    var bars = document.querySelectorAll(".bar-fill[data-w]");
    if ("IntersectionObserver" in window && bars.length) {
      var bo = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.style.width = en.target.getAttribute("data-w");
            bo.unobserve(en.target);
          }
        });
      }, { threshold: 0.5 });
      bars.forEach(function (b) { bo.observe(b); });
    }

    /* FAQ accordion */
    document.querySelectorAll(".faq-item").forEach(function (item) {
      var q = item.querySelector(".faq-q");
      var a = item.querySelector(".faq-a");
      if (!q || !a) return;
      q.addEventListener("click", function () {
        var isOpen = item.classList.contains("open");
        // close siblings within same .faq
        var group = item.closest(".faq");
        if (group) {
          group.querySelectorAll(".faq-item.open").forEach(function (other) {
            if (other !== item) {
              other.classList.remove("open");
              var oa = other.querySelector(".faq-a");
              if (oa) oa.style.maxHeight = null;
            }
          });
        }
        if (isOpen) {
          item.classList.remove("open");
          a.style.maxHeight = null;
        } else {
          item.classList.add("open");
          a.style.maxHeight = a.scrollHeight + "px";
        }
      });
    });

    /* Active TOC highlight (doc pages) */
    var tocLinks = document.querySelectorAll(".toc a");
    var docSections = document.querySelectorAll(".doc-body section[id]");
    if ("IntersectionObserver" in window && tocLinks.length && docSections.length) {
      var to = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            var id = en.target.getAttribute("id");
            tocLinks.forEach(function (l) {
              l.classList.toggle("active", l.getAttribute("href") === "#" + id);
            });
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      docSections.forEach(function (s) { to.observe(s); });
    }

    /* Contact form validation + mailto + success state */
    var form = document.querySelector("#contact-form");
    if (form) {
      var success = document.querySelector(".form-success");
      function setInvalid(field, bad) {
        if (field) field.classList.toggle("invalid", bad);
      }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var nameF = form.querySelector('[name="name"]');
        var emailF = form.querySelector('[name="email"]');
        var subjF = form.querySelector('[name="subject"]');
        var msgF = form.querySelector('[name="message"]');
        var ok = true;
        var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        var nameBad = !nameF.value.trim(); setInvalid(nameF.closest(".field"), nameBad); ok = ok && !nameBad;
        var emailBad = !emailRe.test(emailF.value.trim()); setInvalid(emailF.closest(".field"), emailBad); ok = ok && !emailBad;
        var subjBad = !subjF.value.trim(); setInvalid(subjF.closest(".field"), subjBad); ok = ok && !subjBad;
        var msgBad = msgF.value.trim().length < 10; setInvalid(msgF.closest(".field"), msgBad); ok = ok && !msgBad;

        if (!ok) return;

        var body = encodeURIComponent(
          "Name: " + nameF.value.trim() + "\n" +
          "Email: " + emailF.value.trim() + "\n\n" +
          msgF.value.trim()
        );
        var subject = encodeURIComponent(subjF.value.trim());
        window.location.href = "mailto:aslansyt1@gmail.com?subject=" + subject + "&body=" + body;

        form.style.display = "none";
        if (success) success.classList.add("show");
      });

      // clear invalid state on input
      form.querySelectorAll("input, textarea").forEach(function (el) {
        el.addEventListener("input", function () {
          var f = el.closest(".field");
          if (f) f.classList.remove("invalid");
        });
      });
    }

    /* Render Lucide icons if available */
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }

    /* Footer year */
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  });
})();
