(function () {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var Lenis = window.Lenis;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var select = function (selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  };

  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scrolling, synced to GSAP's ticker. */
  var lenis = new Lenis({
    duration: 1.15,
    easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }
  });
  window.__lenis = lenis;
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* Smooth-scroll section links while leaving the booking modal links alone. */
  select('a[href^="#"]').forEach(function (link) {
    var id = link.getAttribute("href");
    if (!id || id.length < 2 || id === "#bookingModal") return;
    var target = document.querySelector(id);
    if (!target) return;
    link.addEventListener("click", function (event) {
      if (event.defaultPrevented) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -72, duration: 1.35 });
    });
  });

  /* Hide the navigation while moving down and bring it back while moving up. */
  var nav = document.getElementById("nav");
  if (nav) {
    lenis.on("scroll", function (state) {
      nav.classList.toggle("is-hidden", state.direction === 1 && state.scroll > 420 && !nav.classList.contains("is-open"));
    });
  }

  /* Hero copy settles in while the existing three-second photo slider stays in control. */
  var hero = document.getElementById("home");
  if (hero) {
    var intro = gsap.timeline({ delay: 0.15, defaults: { ease: "power3.out" } });
    intro.fromTo(hero.querySelector(".hero__content .eyebrow"),
      { autoAlpha: 0, x: -22 }, { autoAlpha: 1, x: 0, duration: 0.75 });
    intro.fromTo(hero.querySelector(".hero__title"),
      { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 1.05 }, "-=0.35");
    intro.fromTo(hero.querySelector(".hero__sub"),
      { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "-=0.45");
    intro.fromTo(hero.querySelectorAll(".hero__actions .btn"),
      { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.1 }, "-=0.35");
    /* Desktop only: on phones the hero text stays fully visible while scrolling. */
    if (!window.matchMedia("(max-width: 860px)").matches) {
      gsap.to(hero.querySelector(".hero__media"), {
        yPercent: 8,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
      });
      gsap.to(hero.querySelector(".hero__content"), {
        y: -45,
        autoAlpha: 0.18,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "70% top", scrub: true }
      });
    }
  }

  /* Editorial heading reveals. */
  select(".intro h2, .services__head h2, .about h2, .gallery > .section__head h2, .wedding-contact__intro h2, .wedding-contact__questions h2, .footer__invitation h2").forEach(function (heading) {
    gsap.fromTo(heading, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1,
      y: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: heading, start: "top 86%", once: true }
    });
  });

  /* Wedding service rows and FAQ photographs rise into place. */
  select(".service-card").forEach(function (card, index) {
    gsap.fromTo(card, { autoAlpha: 0, y: 42 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.9,
      delay: (index % 2) * 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: card, start: "top 88%", once: true }
    });
  });
  select(".wedding-contact__features article, .wedding-contact__photo").forEach(function (item, index) {
    gsap.fromTo(item, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1,
      y: 0,
      duration: 0.85,
      delay: (index % 3) * 0.09,
      ease: "power3.out",
      scrollTrigger: { trigger: item, start: "top 90%", once: true }
    });
  });

  /* Subtle parallax inside the wedding service frames. */
  select(".service-card__visual").forEach(function (frame) {
    var image = frame.querySelector("img");
    if (!image) return;
    gsap.fromTo(image, { yPercent: -4, scale: 1.04 }, {
      yPercent: 4,
      scale: 1.04,
      ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true }
    });
  });

  /* Gentle magnetic response for pointer users; touch controls remain unchanged. */
  if (finePointer) {
    select(".btn--red, .btn--ghost, .wedding-contact__pill").forEach(function (button) {
      button.addEventListener("mousemove", function (event) {
        var rect = button.getBoundingClientRect();
        gsap.to(button, {
          x: (event.clientX - rect.left - rect.width / 2) * 0.12,
          y: (event.clientY - rect.top - rect.height / 2) * 0.14,
          duration: 0.35,
          ease: "power2.out"
        });
      });
      button.addEventListener("mouseleave", function () {
        gsap.to(button, { x: 0, y: 0, duration: 0.55, ease: "elastic.out(1,.45)" });
      });
    });
  }

  var galleryMore = document.getElementById("galleryMoreBtn");
  if (galleryMore) galleryMore.addEventListener("click", function () { setTimeout(function () { ScrollTrigger.refresh(); }, 100); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();