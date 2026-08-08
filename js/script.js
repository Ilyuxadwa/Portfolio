(function () {
  "use strict";

  // Set to true if you'd rather honor visitors' OS-level "reduce motion"
  // accessibility setting (some people have it on for motion sensitivity).
  // false = animations always play, for everyone.
  var RESPECT_REDUCED_MOTION = false;

  var reduceMotion = RESPECT_REDUCED_MOTION && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pointerFine = window.matchMedia("(pointer: fine)").matches;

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
     Boot terminal — plays once per browser session on index.html,
     then hands off to the normal hero entrance animation.
  --------------------------------------------------------- */
  var bootScreen = document.getElementById("bootScreen");

  function finishBoot(instant) {
    document.body.classList.add("boot-done");
    document.documentElement.classList.remove("boot-locking");
    if (bootScreen) {
      if (instant) {
        bootScreen.style.display = "none";
      } else {
        bootScreen.classList.add("is-hidden");
        setTimeout(function () {
          bootScreen.style.display = "none";
        }, 650);
      }
    }
    typeNickname();
    try {
      sessionStorage.setItem("bootDone", "1");
    } catch (e) {}
  }

  function runBootSequence() {
    var bootBody = document.getElementById("bootBody");
    var skipBtn = document.getElementById("bootSkip");
    if (!bootBody) {
      finishBoot(true);
      return;
    }

    document.documentElement.classList.add("boot-locking");

    var lines = [
      { text: "visitor@portfolio:~$ login", type: "cmd" },
      { text: "username: yourusername", type: "out" },
      { text: "password: ********", type: "out" },
      { text: "access granted \u2713", type: "ok" },
      { text: "", type: "blank" },
      { text: "visitor@portfolio:~$ ./init.sh", type: "cmd" },
      { text: "[OK] mounting /home", type: "out" },
      { text: "[OK] mounting /about", type: "out" },
      { text: "[OK] mounting /projects", type: "out" },
      { text: "[OK] mounting /skills", type: "out" },
      { text: "[OK] mounting /achievements", type: "out" },
      { text: "[OK] mounting /contact", type: "out" },
      { text: "", type: "blank" },
      { text: "visitor@portfolio:~$ portfolio.init()", type: "cmd final" }
    ];

    var lineIndex = 0;
    var skipped = false;

    function typeLine() {
      if (skipped) return;

      if (lineIndex >= lines.length) {
        setTimeout(function () {
          if (!skipped) finishBoot(false);
        }, 500);
        return;
      }

      var lineData = lines[lineIndex];
      var lineEl = document.createElement("div");
      lineEl.className = "boot-line boot-line-" + lineData.type.split(" ")[0];
      if (lineData.type.indexOf("final") !== -1) lineEl.classList.add("boot-line-final");
      bootBody.appendChild(lineEl);
      bootBody.scrollTop = bootBody.scrollHeight;

      if (lineData.type === "blank") {
        lineIndex++;
        setTimeout(typeLine, 90);
        return;
      }

      var charIndex = 0;
      var speed = lineData.type.indexOf("cmd") !== -1 ? 30 : 9;

      function typeChar() {
        if (skipped) return;
        lineEl.textContent = lineData.text.slice(0, charIndex);
        charIndex++;
        bootBody.scrollTop = bootBody.scrollHeight;
        if (charIndex <= lineData.text.length) {
          setTimeout(typeChar, speed);
        } else {
          lineIndex++;
          setTimeout(typeLine, lineData.type.indexOf("cmd") !== -1 ? 240 : 60);
        }
      }
      typeChar();
    }

    typeLine();

    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        skipped = true;
        finishBoot(false);
      });
    }
  }

  function initBoot() {
    if (!reduceMotion) {
      runBootSequence();
    }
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

    positionNavIndicator();
  }

  /* ---------------------------------------------------------
     Sliding nav indicator (glides between active links)
  --------------------------------------------------------- */
  var navIndicator = document.getElementById("navIndicator");
  var navLinksWrap0 = document.getElementById("navLinks");

  function positionNavIndicator() {
    if (!navIndicator || !navLinksWrap0) return;
    var active = navLinksWrap0.querySelector(".nav-link.active");
    if (!active) {
      navIndicator.classList.remove("is-visible");
      return;
    }
    var linkRect = active.getBoundingClientRect();
    var wrapRect = navLinksWrap0.getBoundingClientRect();
    navIndicator.style.left = (linkRect.left - wrapRect.left + 14) + "px";
    navIndicator.style.width = Math.max(linkRect.width - 28, 0) + "px";
    navIndicator.classList.add("is-visible");
  }

  window.addEventListener("resize", function () {
    positionNavIndicator();
  });

  var achvList = document.querySelector(".achv-list");
  function updateAchvFill() {
    if (!achvList) return;
    var rect = achvList.getBoundingClientRect();
    var start = window.innerHeight * 0.85;
    var end = window.innerHeight * 0.35;
    var total = rect.height + (start - end);
    var traveled = start - rect.top;
    var pct = total > 0 ? traveled / total : 0;
    pct = Math.max(0, Math.min(1, pct));
    achvList.style.setProperty("--fill", pct.toFixed(3));
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateProgress();
        updateNavbarState();
        updateScrollSpy();
        toggleBackToTop();
        updateAchvFill();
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
     3D tilt — cards ease toward the cursor every frame (rAF-driven,
     not CSS-transitioned) so motion stays smooth no matter how
     often mousemove actually fires.
  --------------------------------------------------------- */
  function initTilt(el, opts) {
    opts = opts || {};
    var maxTilt = opts.maxTilt !== undefined ? opts.maxTilt : 12; // degrees
    var lift = opts.lift !== undefined ? opts.lift : 14; // px
    var scaleAmt = opts.scale !== undefined ? opts.scale : 1.025;
    var perspective = opts.perspective || 1000;
    var spotlight = !!opts.spotlight;
    var ease = opts.ease !== undefined ? opts.ease : 0.14; // lerp factor per frame

    var state = {
      tRX: 0, cRX: 0,
      tRY: 0, cRY: 0,
      tY: 0, cY: 0,
      tScale: 1, cScale: 1,
      tMX: 50, cMX: 50,
      tMY: 50, cMY: 50
    };
    var running = false;

    function tick() {
      state.cRX += (state.tRX - state.cRX) * ease;
      state.cRY += (state.tRY - state.cRY) * ease;
      state.cY += (state.tY - state.cY) * ease;
      state.cScale += (state.tScale - state.cScale) * ease;

      el.style.transform =
        "perspective(" + perspective + "px) " +
        "rotateX(" + state.cRX.toFixed(2) + "deg) " +
        "rotateY(" + state.cRY.toFixed(2) + "deg) " +
        "translateY(" + state.cY.toFixed(2) + "px) " +
        "scale(" + state.cScale.toFixed(4) + ")";

      if (spotlight) {
        state.cMX += (state.tMX - state.cMX) * ease;
        state.cMY += (state.tMY - state.cMY) * ease;
        el.style.setProperty("--mx", state.cMX.toFixed(1) + "%");
        el.style.setProperty("--my", state.cMY.toFixed(1) + "%");
      }

      // Keep easing toward rest for a few frames after leaving so the
      // spring-back is buttery, then stop the loop to save cycles.
      var settled =
        Math.abs(state.tRX - state.cRX) < 0.01 &&
        Math.abs(state.tRY - state.cRY) < 0.01 &&
        Math.abs(state.tY - state.cY) < 0.01 &&
        Math.abs(state.tScale - state.cScale) < 0.0005;

      if (!settled) {
        window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    }

    function ensureRunning() {
      if (!running) {
        running = true;
        window.requestAnimationFrame(tick);
      }
    }

    el.addEventListener("mousemove", function (e) {
      var rect = el.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;

      state.tRY = (px - 0.5) * maxTilt * 2;
      state.tRX = (0.5 - py) * maxTilt * 2;
      state.tY = -lift;
      state.tScale = scaleAmt;
      state.tMX = px * 100;
      state.tMY = py * 100;

      el.classList.add("is-tilting");
      ensureRunning();
    });

    el.addEventListener("mouseleave", function () {
      state.tRX = 0;
      state.tRY = 0;
      state.tY = 0;
      state.tScale = 1;
      el.classList.remove("is-tilting");
      ensureRunning();
    });
  }

  if (!reduceMotion && pointerFine) {
    document.querySelectorAll(".project-card").forEach(function (card) {
      initTilt(card, { maxTilt: 14, lift: 18, scale: 1.045, perspective: 1000, spotlight: true });
    });
    document.querySelectorAll(".skill-category").forEach(function (card) {
      initTilt(card, { maxTilt: 10, lift: 12, scale: 1.025, perspective: 1000, spotlight: true });
    });
    document.querySelectorAll(".experience-card").forEach(function (card) {
      initTilt(card, { maxTilt: 9, lift: 11, scale: 1.02, perspective: 1000, spotlight: true });
    });
    document.querySelectorAll(".achv-content").forEach(function (card) {
      initTilt(card, { maxTilt: 8, lift: 10, scale: 1.02, perspective: 1000, spotlight: true });
    });

    // Contact cards intentionally skip full 3D tilt — just the cursor
    // spotlight glow, with a plain smooth elevate handled in CSS.
    document.querySelectorAll(".contact-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var rect = card.getBoundingClientRect();
        var px = ((e.clientX - rect.left) / rect.width) * 100;
        var py = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", px + "%");
        card.style.setProperty("--my", py + "%");
      });
    });
  }

  /* ---------------------------------------------------------
     Wrap category title text in per-letter spans for a
     staggered "wave" hover effect (icons/svg left untouched).
  --------------------------------------------------------- */
  function wrapLetters(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    nodes.forEach(function (node) {
      if (node.nodeType === 3 && node.textContent.trim().length) {
        var text = node.textContent.trim();
        var wrap = document.createElement("span");
        wrap.className = "letters";
        for (var i = 0; i < text.length; i++) {
          var ch = text[i];
          var span = document.createElement("span");
          span.textContent = ch === " " ? "\u00A0" : ch;
          span.style.transitionDelay = (i * 0.022) + "s";
          wrap.appendChild(span);
        }
        el.replaceChild(wrap, node);
      }
    });
  }

  document.querySelectorAll(".skill-cat-title").forEach(wrapLetters);

  /* ---------------------------------------------------------
     Project screenshot gallery — click a thumbnail to swap the
     main image (or placeholder), with a quick fade.
  --------------------------------------------------------- */
  document.querySelectorAll(".project-gallery").forEach(function (gallery) {
    var mainEl = gallery.querySelector(".gallery-main");
    var thumbs = gallery.querySelectorAll(".gallery-thumb");
    if (!mainEl || !thumbs.length) return;

    function renderThumb(thumb, animate) {
      var src = thumb.getAttribute("data-src");
      var label = thumb.getAttribute("data-label") || "";
      var type = thumb.getAttribute("data-type") || "image"; // "image" or "video"
      var poster = thumb.getAttribute("data-poster") || "";
      var autoplay = thumb.getAttribute("data-autoplay") === "true";
      var safeLabel = label.replace(/"/g, "&quot;");

      function apply() {
        // Swapping innerHTML removes any previous <video> from the DOM,
        // which stops its playback automatically — no manual cleanup needed.
        if (src && type === "video") {
          var posterAttr = poster ? ' poster="' + poster + '"' : "";
          var autoplayAttrs = autoplay ? " autoplay muted loop" : " controls";
          mainEl.innerHTML =
            '<video src="' + src + '"' + posterAttr + autoplayAttrs +
            ' playsinline preload="metadata">' +
            "Your browser doesn't support embedded video. " +
            '<a href="' + src + '">Download the video</a> instead.' +
            "</video>";
        } else if (src) {
          mainEl.innerHTML = '<img src="' + src + '" alt="' + safeLabel + '">';
        } else {
          mainEl.innerHTML =
            '<div class="gallery-placeholder">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="m8 9-3 3 3 3"/><path d="m16 9 3 3-3 3"/><path d="m13 6-2 12"/></svg>' +
            "<span>" + label + "</span></div>";
        }
        mainEl.classList.remove("is-changing");
      }

      if (animate) {
        mainEl.classList.add("is-changing");
        setTimeout(apply, 200);
      } else {
        apply();
      }
    }

    // Render whichever thumbnail starts active (so a video can be the
    // default view too, not just something you switch to).
    var initialThumb = gallery.querySelector(".gallery-thumb.is-active") || thumbs[0];
    if (initialThumb && initialThumb.getAttribute("data-src")) {
      renderThumb(initialThumb, false);
    }

    thumbs.forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        if (thumb.classList.contains("is-active")) return;
        thumbs.forEach(function (t) { t.classList.remove("is-active"); });
        thumb.classList.add("is-active");
        renderThumb(thumb, true);
      });
    });
  });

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
     Cursor-follow ambient glow
  --------------------------------------------------------- */
  var cursorGlow = document.getElementById("cursorGlow");

  if (cursorGlow && !reduceMotion && pointerFine) {
    var glowTargetX = window.innerWidth / 2;
    var glowTargetY = window.innerHeight / 3;
    var glowX = glowTargetX;
    var glowY = glowTargetY;
    var glowStarted = false;

    window.addEventListener(
      "mousemove",
      function (e) {
        glowTargetX = e.clientX;
        glowTargetY = e.clientY;
        if (!glowStarted) {
          glowStarted = true;
          cursorGlow.classList.add("is-active");
        }
      },
      { passive: true }
    );

    (function animateGlow() {
      glowX += (glowTargetX - glowX) * 0.14;
      glowY += (glowTargetY - glowY) * 0.14;
      cursorGlow.style.transform = "translate3d(" + glowX + "px," + glowY + "px,0)";
      window.requestAnimationFrame(animateGlow);
    })();
  }

  /* ---------------------------------------------------------
     Buttons — smooth elevate only (handled entirely in CSS via
     .btn:hover). No cursor-tracking here by design.
  --------------------------------------------------------- */

  /* ---------------------------------------------------------
     Page transition — smooth fade between pages
  --------------------------------------------------------- */
  var pageTransition = document.getElementById("pageTransition");

  function revealPage() {
    if (!pageTransition) return;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        pageTransition.classList.add("is-hidden");
      });
    });
  }

  function isInternalPageLink(link) {
    if (!link || !link.href) return false;
    if (link.target && link.target !== "_self") return false;
    if (link.hasAttribute("download")) return false;
    var url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (err) {
      return false;
    }
    if (url.origin !== window.location.origin) return false;
    if (url.pathname === window.location.pathname) return false; // same-page anchor, let it scroll
    if (!/\.html$/i.test(url.pathname)) return false;
    return true;
  }

  if (pageTransition && !reduceMotion) {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest("a");
      if (!isInternalPageLink(link)) return;

      e.preventDefault();
      var destination = link.href;
      pageTransition.classList.remove("is-hidden");
      setTimeout(function () {
        window.location.href = destination;
      }, 380);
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
    updateProgress();
    updateNavbarState();
    updateScrollSpy();
    toggleBackToTop();
    updateAchvFill();
    revealPage();
    initBoot();
  });
})();
