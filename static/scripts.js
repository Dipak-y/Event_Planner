(function () {
  "use strict";

  /* ---------- loader ---------- */
  window.addEventListener("load", function () {
    setTimeout(function () {
      var l = document.getElementById("loader");
      if (l) l.classList.add("is-done");
    }, 500);
  });

  /* ---------- nav: sticky, burger, progress, active link ---------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("burger");
  var navLinks = document.getElementById("navLinks");
  var progress = document.getElementById("progress");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", function () {
    setMenu(!nav.classList.contains("is-open"));
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest(".nav__link")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 860 && nav.classList.contains("is-open")) setMenu(false);
  });

  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("is-stuck", y > 40);
    var h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* active section highlight */
  var sections = ["home", "gallery", "services", "about", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  var navObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach(function (s) { navObserver.observe(s); });

  /* ---------- reveal on scroll ---------- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en, i) {
      if (en.isIntersecting) {
        en.target.style.transitionDelay = Math.min(i * 70, 350) + "ms";
        en.target.classList.add("is-in");
        revealObserver.unobserve(en.target);
      }
    });
  }, { threshold: 0.14 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });

  /* ---------- counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var start = performance.now();
      (function tick(now) {
        var p = Math.min((now - start) / 1400, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + (p === 1 ? "+" : "");
        if (p < 1) requestAnimationFrame(tick);
      })(start);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(function (c) { countObserver.observe(c); });

  /* ---------- gallery filter ---------- */
  var chips = document.querySelectorAll(".chip");
  var cards = Array.prototype.slice.call(document.querySelectorAll("#grid .card"));
  var moreBtn = document.getElementById("galleryMoreBtn");
  var showAll = false;
  var INITIAL_COUNT = 4;

  function updateGallery() {
    /* FIX: no .chip elements in the HTML -> default to "all" instead of crashing */
    var activeChip = document.querySelector(".chip.is-active");
    var f = activeChip ? activeChip.getAttribute("data-filter") : "all";
    var visible = cards.filter(function (c) { return f === "all" || c.getAttribute("data-cat") === f; });

    cards.forEach(function (card) {
      var match = f === "all" || card.getAttribute("data-cat") === f;
      var pos = visible.indexOf(card);
      var show = match && (showAll || pos < INITIAL_COUNT);

      card.classList.toggle("is-hidden", !show);
      if (show) {
        card.classList.remove("is-in");
        requestAnimationFrame(function () { card.classList.add("is-in"); });
      }
    });

    if (moreBtn) {
      moreBtn.style.display = visible.length > INITIAL_COUNT ? "inline-block" : "none";
      moreBtn.textContent = showAll ? "Show Less" : "Explore More";
    }
  }

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("is-active"); });
      chip.classList.add("is-active");
      showAll = false;
      updateGallery();
    });
  });
  if (moreBtn) {
    moreBtn.addEventListener("click", function () {
      showAll = !showAll;
      var activeChip = document.querySelector(".chip.is-active");
      var filter = activeChip ? activeChip.getAttribute("data-filter") : "all";
      var visibleCards = cards.filter(function (card) {
        return filter === "all" || card.getAttribute("data-cat") === filter;
      });

      cards.forEach(function (card) {
        var matches = filter === "all" || card.getAttribute("data-cat") === filter;
        var position = visibleCards.indexOf(card);
        var shouldShow = matches && (showAll || position < INITIAL_COUNT);
        card.hidden = !shouldShow;
        card.classList.toggle("is-hidden", !shouldShow);
        if (shouldShow) card.classList.add("is-in");
      });
      moreBtn.textContent = showAll ? "Show Less" : "Explore More";

      /* Show Less: the grid collapses and the page jumps down to another section,
         so scroll back to the top of the gallery */
      if (!showAll) {
        var galleryEl = document.getElementById("gallery");
        var navEl = document.getElementById("nav");
        if (galleryEl) {
          var top = galleryEl.getBoundingClientRect().top + window.pageYOffset - (navEl ? navEl.offsetHeight : 0);
          window.scrollTo({ top: Math.max(top, 0), behavior: "smooth" });
        }
      }
    });
  }

  updateGallery();
  window.addEventListener("resize", function () {
    var count = 4;
    if (count === INITIAL_COUNT) return;
    INITIAL_COUNT = count;
    updateGallery();
  }, { passive: true });

  /* ---------- lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  function openLightbox(src) {
    lightboxImg.src = src;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  cards.forEach(function (card) {
    card.addEventListener("click", function () { openLightbox(card.getAttribute("data-img")); });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(card.getAttribute("data-img")); }
    });
  });
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLightbox(); });

  /* ---------- cursor glow (pointer devices only) ---------- */
  if (window.matchMedia("(pointer:fine)").matches) {
    document.body.classList.add("has-pointer");
    var glow = document.getElementById("cursorGlow");
    var gx = 0, gy = 0, cx = 0, cy = 0;
    window.addEventListener("mousemove", function (e) { gx = e.clientX; gy = e.clientY; });
    (function loop() {
      cx += (gx - cx) * 0.12;
      cy += (gy - cy) * 0.12;
      glow.style.transform = "translate(" + cx + "px," + cy + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- three second hero photo rotation ---------- */
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll("#heroSlides .hero__slide"));
  var heroCount = document.getElementById("heroCount");
  var heroBarFill = document.getElementById("heroBarFill");
  var heroPrev = document.getElementById("heroPrev");
  var heroNext = document.getElementById("heroNext");
  var heroSection = document.getElementById("home");
  var heroSlideIndex = 0;
  function showHeroSlide(nextIndex) {
    if (heroSlides.length < 2) return;
    nextIndex = (nextIndex + heroSlides.length) % heroSlides.length;
    if (nextIndex === heroSlideIndex) return;
    heroSlides.forEach(function (slide) { slide.classList.remove("is-leaving"); });
    heroSlides[heroSlideIndex].classList.remove("is-active");
    heroSlides[heroSlideIndex].classList.add("is-leaving");
    heroSlideIndex = nextIndex;
    heroSlides[heroSlideIndex].classList.add("is-active");
    if (heroSection) {
      heroSection.classList.add("is-changing");
      window.setTimeout(function () { heroSection.classList.remove("is-changing"); }, 420);
    }
    if (heroCount) heroCount.textContent = String(heroSlideIndex + 1).padStart(2, "0");
    if (heroBarFill) heroBarFill.style.width = ((heroSlideIndex + 1) / heroSlides.length * 100) + "%";
  }
  if (heroPrev) heroPrev.addEventListener("click", function () { showHeroSlide(heroSlideIndex - 1); });
  if (heroNext) heroNext.addEventListener("click", function () { showHeroSlide(heroSlideIndex + 1); });
  if (heroSlides.length > 1 && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
    window.setInterval(function () {
      if (document.visibilityState !== "hidden") showHeroSlide(heroSlideIndex + 1);
    }, 3000);
  }

  /* ---------- parallax hero ---------- */
  var heroMedia = document.querySelector(".hero__media img");
  if (heroMedia && !window.matchMedia("(prefers-reduced-motion:reduce)").matches) {
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (y < window.innerHeight * 1.2) heroMedia.style.translate = "0 " + y * 0.15 + "px";
    }, { passive: true });
  }


  /* ---------- contact form ---------- */

  var form = document.getElementById("form");
  var note = document.getElementById("formNote");

  /* Prevent past event dates */

  var today = new Date();
  var year = today.getFullYear();
  var month = String(today.getMonth() + 1).padStart(2, "0");
  var day = String(today.getDate()).padStart(2, "0");
  var todayDate = year + "-" + month + "-" + day;

  var eventDate = document.getElementById("eventDate");

  if (eventDate) {
    eventDate.setAttribute("min", todayDate);
  }

  /* ---------- EmailJS enquiry delivery ---------- */
  var EMAILJS = {
    serviceId: "service_5lophjf",
    publicKey: "OWYN_oXM6TeZTPDf-",
    contactTemplate: "template_udnu8km"
  };

  /* hidden honeypot field: real people never fill it, bots do */
  function addHoneypot(f) {
    if (!f || f.elements["website"]) return;
    var hp = document.createElement("input");
    hp.type = "text";
    hp.name = "website";
    hp.tabIndex = -1;
    hp.autocomplete = "off";
    hp.setAttribute("aria-hidden", "true");
    hp.style.cssText = "position:absolute;left:-9999px;opacity:0;height:0;width:0;";
    f.appendChild(hp);
  }
  addHoneypot(document.getElementById("form"));

  /* keep a copy in the Django admin too (best effort, never blocks the email) */
  function saveToDjango(f) {
    try {
      if (!f.getAttribute("action")) return; /* no backend endpoint on this form */
      var csrf = f.querySelector("[name=csrfmiddlewaretoken]");
      fetch(f.action, {
        method: "POST",
        body: new FormData(f),
        credentials: "same-origin",
        headers: {
          "X-Requested-With": "XMLHttpRequest",
          "X-CSRFToken": csrf ? csrf.value : ""
        }
      }).catch(function () {});
    } catch (err) {}
  }

  /* load the EmailJS library on demand if the <script> tag is missing */
  function loadEmailJS(cb, fail) {
    if (typeof emailjs !== "undefined") { cb(); return; }
    var sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js";
    sc.onload = cb;
    sc.onerror = fail;
    document.head.appendChild(sc);
  }

  /* send a form with EmailJS (no page reload), show message, reset on success */
  function sendForm(f, noteEl, templateId, successMsg, onSuccess) {
    var btn = f.querySelector('button[type="submit"]');
    var label = btn ? btn.textContent : "";

    if (f.elements["website"] && f.elements["website"].value) return; /* bot */

    noteEl.className = "form__note";
    noteEl.textContent = "";
    if (btn) { btn.disabled = true; btn.textContent = "Sending..."; }

    function done() {
      if (btn) { btn.disabled = false; btn.textContent = label; }
    }
    function fail(err) {
      console.error("EmailJS error:", err);
      noteEl.classList.add("is-error");
      noteEl.textContent = "Could not send. Please try again.";
      done();
    }

    loadEmailJS(function () {
      emailjs.sendForm(EMAILJS.serviceId, templateId, f, { publicKey: EMAILJS.publicKey })
        .then(function () {
          saveToDjango(f);
          f.reset();
          Array.prototype.forEach.call(f.querySelectorAll(".is-error"), function (el) { el.classList.remove("is-error"); });
          noteEl.classList.add("is-success");
          noteEl.textContent = successMsg;
          if (onSuccess) onSuccess();
          done();
        })
        .catch(fail);
    }, fail);
  }

  /* message counter (max 60) */
  var msgBox = document.getElementById("message");
  var msgCount = document.getElementById("messageCount");
  function updateCount() {
    if (!msgBox || !msgCount) return;
    var n = msgBox.value.length;
    msgCount.textContent = n + "/60";
    msgCount.classList.toggle("is-limit", n >= 60);
  }
  if (msgBox) {
    msgBox.addEventListener("input", updateCount);
    if (form) form.addEventListener("reset", function () { setTimeout(updateCount, 0); });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;

      ["name", "email", "contact", "event", "eventDate", "message"].forEach(function (id) {
        /* search inside the form: id="contact" is also used by the <section> */
        var input = form.querySelector("#" + id);
        if (!input) return;

        var valid = input.value.trim() !== "" &&
          (id !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) && (id !== "contact" || /^[0-9]{10}$/.test(input.value.trim())) &&
          (id !== "message" || input.value.trim().length <= 60);

        input.parentElement.classList.toggle("is-error", !valid);

        if (!valid) ok = false;
      });

      e.preventDefault();
      if (!ok) {
        note.className = "form__note is-error";
        note.textContent = "Please fill in all fields: valid email, 10-digit contact number, message up to 60 characters.";
        return;
      }
      sendForm(form, note, EMAILJS.contactTemplate,
        "Thank you! Your enquiry has been sent successfully.",
        function () {
          setTimeout(function () { note.className = "form__note"; note.textContent = ""; }, 8000);
        });
    });
  }

  /* ---------- services slider ---------- */
  var serviceWrap = document.querySelector(".services__row-wrap");
  var serviceRow = document.querySelector(".services__row");
  var serviceCards = Array.prototype.slice.call(document.querySelectorAll(".services__row .service-card"));
  var servicesPrev = document.getElementById("servicesPrev");
  var servicesNext = document.getElementById("servicesNext");

  if (serviceWrap && serviceRow && serviceCards.length) {
    var AUTOSCROLL_INTERVAL = 3500;
    var current = Math.max(0, serviceCards.indexOf(serviceRow.querySelector('[data-default="true"]')));
    var autoTimer = null, hovering = false, inView = true, userTouched = false, settleTimer = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

    function setActive(i, scroll) {
      current = (i + serviceCards.length) % serviceCards.length;
      serviceCards.forEach(function (c, idx) { c.classList.toggle("is-active", idx === current); });
      if (scroll) {
        userTouched = false;
        serviceRow.scrollTo({ left: serviceCards[current].offsetLeft, behavior: "smooth" });
      }
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion) return;
      autoTimer = setInterval(function () {
        if (hovering || !inView || document.hidden) return;
        setActive(current + 1, true);
      }, AUTOSCROLL_INTERVAL);
    }
    function stopAuto() { if (autoTimer) { clearInterval(autoTimer); autoTimer = null; } }

    /* hover (mouse) + tap/click */
    var hoverTimer = null;
    serviceCards.forEach(function (card, idx) {
      card.addEventListener("mouseenter", function () {
        hovering = true;
        clearTimeout(hoverTimer);
        /* small delay = ignore the cursor just sweeping past cards */
        hoverTimer = setTimeout(function () { if (idx !== current) setActive(idx, false); }, 90);
      });
      card.addEventListener("mouseleave", function () { clearTimeout(hoverTimer); });
      card.addEventListener("click", function () { if (idx !== current) setActive(idx, false); });
    });
    serviceWrap.addEventListener("mouseleave", function () { hovering = false; });

    /* arrows */
    if (servicesPrev) servicesPrev.addEventListener("click", function () { setActive(current - 1, true); startAuto(); });
    if (servicesNext) servicesNext.addEventListener("click", function () { setActive(current + 1, true); startAuto(); });

    /* touch swipe: pause, then activate the card that settles at the left edge */
    serviceRow.addEventListener("touchstart", function () { userTouched = true; stopAuto(); }, { passive: true });
    serviceRow.addEventListener("touchend", function () { setTimeout(startAuto, 4000); }, { passive: true });
    serviceRow.addEventListener("scroll", function () {
      if (!userTouched) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {
        var max = serviceRow.scrollWidth - serviceRow.clientWidth;
        var left = serviceRow.scrollLeft, best = 0, bestDist = Infinity;
        if (left >= max - 2) { best = serviceCards.length - 1; }
        else {
          serviceCards.forEach(function (c, i) {
            var d = Math.abs(c.offsetLeft - left);
            if (d < bestDist) { bestDist = d; best = i; }
          });
        }
        setActive(best, false);
      }, 120);
    }, { passive: true });

    /* only autoscroll while section is visible */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.25 }).observe(serviceWrap);
    }

    setActive(current, false);
    startAuto();
  }


  /* ---------- booking links scroll to the single enquiry form ---------- */
  var navBookBtn = document.getElementById("navBookBtn");
  var navBookBtnMenu = document.getElementById("navBookBtnMenu");
  var aboutBookBtn = document.getElementById("aboutBookBtn");
  var backToTop = document.getElementById("backToTop");

  function openBooking(eventType) {
    var eventSelect = document.getElementById("event");
    var formSection = document.getElementById("enquiryForm");
    if (eventType && eventSelect) eventSelect.value = eventType;
    if (formSection && window.__lenis) {
      window.__lenis.scrollTo(formSection, { offset: -72, duration: 1.2 });
    } else if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.1 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (navBookBtn) navBookBtn.addEventListener("click", function (event) {
    event.preventDefault();
    openBooking();
  });

  if (navBookBtnMenu) navBookBtnMenu.addEventListener("click", function (event) {
    event.preventDefault();
    setMenu(false);
    openBooking();
  });

  if (aboutBookBtn) aboutBookBtn.addEventListener("click", function () { openBooking(); });

  document.querySelectorAll(".service-card__book").forEach(function (button) {
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      openBooking(button.getAttribute("data-event"));
    });
  });

})();
