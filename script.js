(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touchDevice = matchMedia('(hover: none), (pointer: coarse)').matches;
  const header = $('.header');
  const preloader = $('.preloader');
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  const menuButton = $('.menu-toggle');
  menuButton?.addEventListener('click', () => {
    const isOpen = header.classList.toggle('menu-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  $$('.header nav a').forEach(link => link.addEventListener('click', () => {
    header.classList.remove('menu-open');
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
  }));

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || reduceMotion) {
    preloader?.classList.add('is-done');
    if (gsap && ScrollTrigger) ScrollTrigger.register?.(gsap);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add('motion-ready');

  const count = { value: 0 };
  gsap.to(count, { value: 100, duration: 1.15, ease: 'power2.inOut', onUpdate: () => {
    const number = Math.round(count.value);
    const label = $('#load-count');
    const bar = $('#load-bar');
    if (label) label.textContent = String(number).padStart(2, '0');
    if (bar) bar.style.transform = 'scaleX(' + number / 100 + ')';
  }, onComplete: () => {
    gsap.to(preloader, { autoAlpha: 0, duration: .65, ease: 'power2.inOut', onComplete: () => preloader?.remove() });
    const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
    intro.fromTo('.hero-eyebrow', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .6 }, .08)
      .fromTo('.hero-line > span', { yPercent: 115, rotate: 1 }, { yPercent: 0, rotate: 0, duration: .95, stagger: .12 }, .12)
      .fromTo('.hero-foot > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: .65, stagger: .12 }, .55)
      .fromTo('.hero-coord,.hero-note,.scroll-cue', { opacity: 0 }, { opacity: 1, duration: .6, stagger: .08 }, .8);
  }});

  let lenis;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: .9, anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.to('.scroll-progress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .15 } });
  const headerState = { last: 0 };
  const syncHeader = ({ scroll, direction }) => {
    if (scroll < 30) header.classList.remove('is-hidden');
    else if (direction === 1 && scroll > headerState.last + 3) header.classList.add('is-hidden');
    else if (direction === -1) header.classList.remove('is-hidden');
    headerState.last = scroll;
  };
  if (lenis) lenis.on('scroll', syncHeader);
  else window.addEventListener('scroll', () => {
    const current = window.scrollY;
    header.classList.toggle('is-hidden', current > 110 && current > headerState.last);
    if (current < 30 || current < headerState.last) header.classList.remove('is-hidden');
    headerState.last = current;
  }, { passive: true });

  gsap.utils.toArray('.reveal:not(.service-card):not(.timeline-item)').forEach((element, index) => {
    gsap.fromTo(element, { y: 34, opacity: 0 }, {
      y: 0, opacity: 1, duration: .8, ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true }, delay: (index % 3) * .04
    });
  });
  gsap.utils.toArray('.service-card').forEach((card, i) => gsap.fromTo(card, { y: 28, opacity: 0 }, {
    y: 0, opacity: 1, duration: .7, delay: (i % 3) * .09, ease: 'power3.out',
    scrollTrigger: { trigger: card, start: 'top 90%', once: true }
  }));
  gsap.utils.toArray('.skill-track b').forEach(bar => gsap.to(bar, {
    scaleX: 1, duration: 1.15, ease: 'power2.out', scrollTrigger: { trigger: bar, start: 'top 92%', once: true }
  }));
  gsap.fromTo('.timeline-rule b', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: {
    trigger: '.timeline', start: 'top 72%', end: 'bottom 72%', scrub: .6
  }});
  gsap.utils.toArray('.timeline-item').forEach((item, i) => gsap.fromTo(item, { x: -24, opacity: 0 }, {
    x: 0, opacity: 1, duration: .75, delay: i * .04, ease: 'power3.out',
    scrollTrigger: { trigger: item, start: 'top 82%', once: true, onEnter: () => item.classList.add('is-seen') }
  }));

  const media = gsap.matchMedia();
  media.add('(min-width: 761px)', () => {
    const viewport = $('.project-viewport');
    const track = $('.project-track');
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + window.innerWidth * .12);
    const travel = gsap.to(track, { x: () => -distance(), ease: 'none', scrollTrigger: {
      trigger: viewport, pin: viewport, start: 'top 18%', end: () => '+=' + (distance() + window.innerHeight * .35), scrub: .7, invalidateOnRefresh: true,
      onUpdate: self => { const progress = $('.projects-foot i b'); if (progress) progress.style.transform = 'scaleX(' + self.progress + ')'; }
    }});
    return () => travel.scrollTrigger?.kill();
  });

  gsap.to('.hero-orb', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
  gsap.utils.toArray('.project-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (touchDevice) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      gsap.to($('.project-art', card), { x: x * 7, y: y * 7, duration: .35, overwrite: true });
    });
    card.addEventListener('pointerleave', () => gsap.to($('.project-art', card), { x: 0, y: 0, duration: .4, overwrite: true }));
  });

  if (!touchDevice) {
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    const moveX = gsap.quickTo(ring, 'x', { duration: .22, ease: 'power3' });
    const moveY = gsap.quickTo(ring, 'y', { duration: .22, ease: 'power3' });
    const dotX = gsap.quickTo(dot, 'x', { duration: .08 });
    const dotY = gsap.quickTo(dot, 'y', { duration: .08 });
    window.addEventListener('pointermove', event => { ring.classList.add('is-visible'); dot.classList.add('is-visible'); moveX(event.clientX); moveY(event.clientY); dotX(event.clientX); dotY(event.clientY); }, { passive: true });
    $$('a,button,.project-card').forEach(el => {
      el.addEventListener('pointerenter', () => ring.classList.add('is-hover'));
      el.addEventListener('pointerleave', () => ring.classList.remove('is-hover'));
    });
    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', event => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (event.clientX - r.left - r.width / 2) * .09, y: (event.clientY - r.top - r.height / 2) * .12, duration: .3, overwrite: true });
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { x: 0, y: 0, duration: .45, ease: 'elastic.out(1,.5)' }));
    });
  }
  ScrollTrigger.refresh();
  requestAnimationFrame(() => ScrollTrigger.refresh());
  if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
})();
