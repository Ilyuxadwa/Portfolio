(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     Hero: nickname typewriter
  --------------------------------------------------------- */
  function typeNickname() {
    var el = document.getElementById("heroNick");
    if (!el) return;
    var text = "@yournickname"; // <-- change this to your nickname
    if (reduceMotion) {
      el.textContent = text;
      return;
    }
    var i = 0;
    function step() {
      el.textContent = text.slice(0, i);
      i++;
      if (i <= text.length) {
        setTimeout(step, 55);
      }
    }
    step();
  }

  /* ---------------------------------------------------------
     Scroll progress bar
  --------------------------------------------------------- */
  var progressBar = document.getElementById("scrollProgress");
  function updateProgress() {
    var h = document.documentElement;
    var scrolled = h.scrollTop;
    var height = h.scrollHeight - h.clientHeight;
    var pct = height > 0 ? (scrolled / height) * 100 : 0;
    if (progressBar) progressBar.style.width = pct + "%";
  }

  /* ---------------------------------------------------------
     Navbar scrolled state + scroll-spy
  --------------------------------------------------------- */
  var navbar = document.getElementById("navbar");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("data-section");
      return document.getElementById(id);
    })
    .filter(Boolean);

  function updateNavbarState() {
    if (window.scrollY > 24) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  function updateScrollSpy() {
    var scrollPos = window.scrollY + window.innerHeight * 0.35;
    var currentId = sections[0] ? sections[0].id : null;

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("data-section") === currentId);
    });
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateProgress();
        updateNavbarState();
        updateScrollSpy();
        toggleBackToTop();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------------------------------------------------
     Mobile nav toggle
  --------------------------------------------------------- */
  var navToggle = document.getElementById("navToggle");
  var navLinksWrap = document.getElementById("navLinks");

  if (navToggle && navLinksWrap) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinksWrap.classList.toggle("open");
      navToggle.classList.toggle("open", isOpen);
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    navLinksWrap.querySelectorAll(".nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinksWrap.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------------------------------------------------
     Scroll reveal (IntersectionObserver)
  --------------------------------------------------------- */
  var revealEls = document.querySelectorAll(".reveal");

  if (reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  } else if ("IntersectionObserver" in window) {
    var groups = {};
    revealEls.forEach(function (el) {
      var parentKey = el.closest("section") ? el.closest("section").id : "root";
      groups[parentKey] = groups[parentKey] || [];
      groups[parentKey].push(el);
    });

    Object.keys(groups).forEach(function (key) {
      groups[key].forEach(function (el, idx) {
        el.style.transitionDelay = Math.min(idx * 70, 350) + "ms";
      });
    });

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------------------------------------------------------
     Project card spotlight glow (follows cursor)
  --------------------------------------------------------- */
  if (!reduceMotion) {
    document.querySelectorAll(".project-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var x = ((e.clientX - rect.left) / rect.width) * 100;
        var y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", x + "%");
        card.style.setProperty("--my", y + "%");
      });
    });
  }

  /* ---------------------------------------------------------
     Discord — click to copy
  --------------------------------------------------------- */
  var discordBtn = document.getElementById("discordCopy");
  if (discordBtn) {
    discordBtn.addEventListener("click", function () {
      var handle = discordBtn.getAttribute("data-discord") || "";
      var hint = document.getElementById("copyHint");

      function showCopied() {
        if (!hint) return;
        var original = hint.textContent;
        hint.textContent = "copied!";
        hint.classList.add("copied");
        setTimeout(function () {
          hint.textContent = original;
          hint.classList.remove("copied");
        }, 1500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(handle).then(showCopied).catch(function () {});
      } else {
        // Fallback for older browsers
        var temp = document.createElement("textarea");
        temp.value = handle;
        document.body.appendChild(temp);
        temp.select();
        try { document.execCommand("copy"); showCopied(); } catch (e) {}
        document.body.removeChild(temp);
      }
    });
  }

  /* ---------------------------------------------------------
     Back to top button
  --------------------------------------------------------- */
  var backToTop = document.getElementById("backToTop");
  function toggleBackToTop() {
    if (!backToTop) return;
    backToTop.style.opacity = window.scrollY > 500 ? "1" : "0.35";
  }
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------------------------------------------------------
     Init
  --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    typeNickname();
    updateProgress();
    updateNavbarState();
    updateScrollSpy();
    toggleBackToTop();
  });
})();
