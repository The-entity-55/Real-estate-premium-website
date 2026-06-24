// ============================================================
//  Homy — landing page interactivity
// ============================================================

// --- Mobile nav toggle ---
const nav = document.querySelector('.nav');
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });

  // Close menu after clicking a link (mobile)
  navMenu.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    })
  );
}

// --- FAQ accordion: keep only one open at a time ---
const faqItems = document.querySelectorAll('.accordion__item');
faqItems.forEach((item) => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

// --- Booking form (placeholder handler) ---
const form = document.getElementById('bookingForm');
const note = document.getElementById('bookingNote');

if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    note.textContent = 'Placeholder confirmation — appointment request received.';
    form.reset();
  });
}

// --- Hero clouds: billow up to cover the hero on scroll, revealing what's below ---
const clouds = document.getElementById('heroClouds');
const cloudPuffs = clouds ? Array.from(clouds.querySelectorAll('.cloud')) : [];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (clouds && !reduceMotion) {
  let ticking = false;

  const update = () => {
    ticking = false;
    const hero = clouds.closest('.hero');
    const heroH = hero ? hero.offsetHeight : window.innerHeight;
    // 0 at top of page -> 1 once the hero has fully scrolled past
    const progress = Math.min(Math.max(window.scrollY / (heroH * 0.85), 0), 1);

    // The whole bank rises faster than the page and swells UP to engulf the hero.
    // Scale only vertically — horizontal scaling would push the bank past the
    // viewport edges and create a horizontal scrollbar on wide-but-short screens.
    clouds.style.transform =
      `translate3d(0, ${-progress * 220}px, 0) scaleY(${1 + progress * 1.15})`;

    // Individual puffs drift at slightly different rates for depth.
    cloudPuffs.forEach((puff, i) => {
      const depth = 0.5 + (i % 3) * 0.45;
      puff.style.transform = `translate3d(0, ${-progress * 90 * depth}px, 0)`;
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', update, { passive: true });
  update();
}

// --- GSAP scroll reveals: images pop in and slide from right to left ---
if (window.gsap && window.ScrollTrigger && !reduceMotion) {
  gsap.registerPlugin(ScrollTrigger);

  // Reveal the items inside `triggerEl` together: each starts off to the right,
  // hidden and shrunk, then pops into place with a right-to-left stagger.
  // Using gsap.from (vs ScrollTrigger.batch) keeps it correct when the page is
  // loaded already-scrolled or jumped to via an anchor — the tween self-resolves
  // to its end (visible) state on refresh instead of staying stuck hidden.
  const revealGroup = (triggerSelector, itemSelector) => {
    const trigger = document.querySelector(triggerSelector);
    if (!trigger) return;
    const items = trigger.querySelectorAll(itemSelector);
    if (!items.length) return;

    gsap.from(items, {
      x: 100,
      autoAlpha: 0,
      scale: 0.92,
      duration: 0.9,
      ease: 'back.out(1.4)',
      stagger: 0.12,
      scrollTrigger: {
        trigger,
        start: 'top 85%',
        toggleActions: 'play none none reverse',
      },
    });
  };

  revealGroup('.stats__grid', '.stats__media');
  revealGroup('.homes__list', '.home-card');
  revealGroup('.process__grid', '.step--feature');
  revealGroup('.lifestyle__thumbs', '.ph--thumb');
  revealGroup('.lifestyle__feature', '.price-card');
  revealGroup('.testimonials__grid', '.quote, .testimonials__media');

  // Re-measure once images/fonts have settled so triggers fire at the right spot.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

// --- Footer year ---
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
