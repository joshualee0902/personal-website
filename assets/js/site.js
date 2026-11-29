// L1 motion: scroll reveal, nav border on scroll, active-section dot, hero photo/video toggle. Spec: DESIGN.md §7.
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        el.classList.add('in-view');
        io.unobserve(el);
        // drop the stagger delay after the entrance so hover effects respond instantly
        setTimeout(function () { el.style.transitionDelay = '0s'; }, 900);
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in-view'); });
  }

  // Nav border once the page has scrolled
  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Highlight the nav link for the section in view
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) {
          if (a.hash === '#' + e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  // Hero media: photo (4s) -> Muse video (plays once) -> photo ...
  var media = document.querySelector('.hero-media');
  if (media) {
    var slides = media.querySelectorAll('.slide');
    var caps = media.querySelectorAll('.cap');
    var dots = media.querySelectorAll('.toggle-opt');
    var toggle = media.querySelector('.hero-toggle');
    var video = media.querySelector('video');
    var auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var PHOTO_MS = 4000;
    var timer = null;

    var show = function (i) {
      clearTimeout(timer);
      for (var k = 0; k < slides.length; k++) {
        var on = k === i;
        slides[k].classList.toggle('is-active', on);
        caps[k].classList.toggle('is-active', on);
        caps[k].setAttribute('aria-hidden', on ? 'false' : 'true');
        dots[k].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      toggle.setAttribute('data-i', String(i));
      if (i === 1) {
        video.currentTime = 0;
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
        // fallback in case 'ended' never fires (e.g. autoplay blocked)
        var ms = ((video.duration && isFinite(video.duration)) ? video.duration : 8) * 1000 + 600;
        if (auto) timer = setTimeout(function () { show(0); }, ms);
      } else {
        video.pause();
        if (auto) timer = setTimeout(function () { show(1); }, PHOTO_MS);
      }
    };

    video.addEventListener('ended', function () { if (auto) show(0); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); }); });
    show(0);
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
