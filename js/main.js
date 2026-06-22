/* ============================================================
   AXIS design — main.js
   ============================================================ */

(function () {
  'use strict';

  /* ---- Sections order (for scroll snapping) ---- */
  const SECTIONS = ['home', 'service', 'works', 'about', 'news', 'contact'];
  let currentIndex = 0;
  let isScrolling = false;
  const SCROLL_COOLDOWN = 900;

  /* ========================================================
     LOADER
     ======================================================== */
  const loader = document.getElementById('loader');

  function hideLoader() {
    loader.classList.add('hidden');
    document.body.style.overflow = '';
    document.getElementById('main').style.overflow = '';
    triggerReveal();
  }

  /* SVG text total-length trick: set dasharray after font loads */
  function initLoaderSVG() {
    const textEl = document.getElementById('loader-text');
    // Wait for font to be ready so getBBox is accurate
    document.fonts.ready.then(() => {
      const len = textEl.getComputedTextLength ? textEl.getComputedTextLength() : 1600;
      textEl.style.strokeDasharray = len;
      textEl.style.strokeDashoffset = len;
      // Re-trigger animation by removing and re-adding
      textEl.style.animation = 'none';
      // Force reflow
      void textEl.offsetWidth;
      textEl.style.animation = `drawStroke 2s cubic-bezier(0.25,0.46,0.45,0.94) 0.2s forwards,
                                 fillText 0.6s ease 2s forwards`;
    });
  }

  // Hide loader after animation completes (~2.8s)
  setTimeout(hideLoader, 2900);
  initLoaderSVG();

  /* ========================================================
     CUSTOM CURSOR
     ======================================================== */
  const cursor = document.getElementById('cursor');
  const cursorDot = document.getElementById('cursor-dot');
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorDot.style.left = mouseX + 'px';
    cursorDot.style.top = mouseY + 'px';
    document.body.classList.add('cursor-ready');
  });

  function animateCursor() {
    cursorX += (mouseX - cursorX) * 0.12;
    cursorY += (mouseY - cursorY) * 0.12;
    cursor.style.left = cursorX + 'px';
    cursor.style.top = cursorY + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, .service-card, .news-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.width = '56px';
      cursor.style.height = '56px';
      cursor.style.borderColor = 'rgba(0,212,255,0.5)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.width = '36px';
      cursor.style.height = '36px';
      cursor.style.borderColor = 'var(--accent)';
    });
  });

  /* ========================================================
     FULL-PAGE SCROLL
     ======================================================== */
  const mainEl = document.getElementById('main');

  function goToSection(index) {
    if (index < 0 || index >= SECTIONS.length) return;
    const target = document.getElementById(SECTIONS[index]);
    if (!target) return;
    currentIndex = index;
    isScrolling = true;
    target.scrollIntoView({ behavior: 'smooth' });
    updateNav(SECTIONS[index]);
    updateSideDots(SECTIONS[index]);
    setTimeout(() => { isScrolling = false; }, SCROLL_COOLDOWN);
  }

  /* Wheel */
  mainEl.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (isScrolling) return;

    // In contact section, let contact-body scroll internally first
    if (SECTIONS[currentIndex] === 'contact') {
      const cb = document.querySelector('.contact-body');
      if (cb) {
        const atBottom = cb.scrollTop + cb.clientHeight >= cb.scrollHeight - 2;
        const atTop = cb.scrollTop <= 0;
        if (e.deltaY > 0 && !atBottom) { cb.scrollTop += e.deltaY; return; }
        if (e.deltaY < 0 && !atTop)    { cb.scrollTop += e.deltaY; return; }
      }
    }

    if (e.deltaY > 0) {
      goToSection(currentIndex + 1);
    } else if (e.deltaY < 0) {
      goToSection(currentIndex - 1);
    }
  }, { passive: false });

  /* Touch */
  let touchStartY = 0;
  mainEl.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  mainEl.addEventListener('touchend', (e) => {
    if (isScrolling) return;
    const delta = touchStartY - e.changedTouches[0].clientY;
    if (Math.abs(delta) < 30) return;
    if (delta > 0) {
      goToSection(currentIndex + 1);
    } else {
      goToSection(currentIndex - 1);
    }
  }, { passive: true });

  /* Keyboard */
  document.addEventListener('keydown', (e) => {
    if (isScrolling) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
      e.preventDefault(); goToSection(currentIndex + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); goToSection(currentIndex - 1);
    }
  });

  /* ========================================================
     HEADER
     ======================================================== */
  const header = document.getElementById('header');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  mainEl.addEventListener('scroll', () => {
    if (mainEl.scrollTop > 10) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
    hamburger.setAttribute('aria-label',
      nav.classList.contains('open') ? 'メニューを閉じる' : 'メニューを開く');
  });

  function updateNav(activeId) {
    document.querySelectorAll('#nav a').forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-nav') === activeId);
    });
  }

  /* Nav click */
  document.querySelectorAll('#nav a, .logo').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const target = a.getAttribute('href');
      if (!target || !target.startsWith('#')) return;
      const id = target.slice(1);
      const idx = SECTIONS.indexOf(id);
      if (idx !== -1) goToSection(idx);
      nav.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });

  /* ========================================================
     SIDE DOTS
     ======================================================== */
  function updateSideDots(activeId) {
    document.querySelectorAll('.dot').forEach(dot => {
      dot.classList.toggle('active', dot.getAttribute('data-target') === activeId);
    });
  }

  document.querySelectorAll('.dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const id = dot.getAttribute('data-target');
      const idx = SECTIONS.indexOf(id);
      if (idx !== -1) goToSection(idx);
    });
  });

  /* ========================================================
     INTERSECTION OBSERVER — reveal animations
     ======================================================== */
  function triggerReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, root: mainEl });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  /* Section observer for nav/dots sync */
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0.4) {
        const id = entry.target.id;
        const idx = SECTIONS.indexOf(id);
        if (idx !== -1) {
          currentIndex = idx;
          updateNav(id);
          updateSideDots(id);
        }
      }
    });
  }, { threshold: 0.4, root: mainEl });

  SECTIONS.forEach(id => {
    const el = document.getElementById(id);
    if (el) sectionObserver.observe(el);
  });

  /* ========================================================
     WORKS SLIDER
     ======================================================== */
  const slider = document.getElementById('worksSlider');
  const slides = slider ? slider.querySelectorAll('.works-slide') : [];
  const dotsContainer = document.getElementById('worksDots');
  let currentSlide = 0;

  function buildDots() {
    slides.forEach((_, i) => {
      const btn = document.createElement('button');
      btn.className = 'works-dot-item' + (i === 0 ? ' active' : '');
      btn.setAttribute('aria-label', `スライド ${i + 1}`);
      btn.addEventListener('click', () => showSlide(i));
      dotsContainer.appendChild(btn);
    });
  }

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    const slideWidth = slider.parentElement.offsetWidth;
    slider.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
    dotsContainer.querySelectorAll('.works-dot-item').forEach((d, i) => {
      d.classList.toggle('active', i === currentSlide);
    });
  }

  if (slider && slides.length) {
    slider.style.transition = 'transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
    buildDots();

    /* Auto-advance — works セクションが見えているときだけ動かす */
    let autoTimer = null;
    let manualStop = false;

    function startAuto() {
      if (manualStop || autoTimer) return;
      autoTimer = setInterval(() => showSlide(currentSlide + 1), 5000);
    }
    function stopAuto() {
      clearInterval(autoTimer);
      autoTimer = null;
    }

    const worksSection = document.getElementById('works');
    const worksVisObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { startAuto(); }
        else { stopAuto(); }
      });
    }, { threshold: 0.5, root: mainEl });
    if (worksSection) worksVisObserver.observe(worksSection);

    /* ボタン操作時は自動送りを止める */
    document.getElementById('worksPrev').addEventListener('click', () => {
      showSlide(currentSlide - 1);
      manualStop = true; stopAuto();
    });
    document.getElementById('worksNext').addEventListener('click', () => {
      showSlide(currentSlide + 1);
      manualStop = true; stopAuto();
    });

    /* Touch swipe on slider */
    let sliderTouchX = 0;
    slider.addEventListener('touchstart', e => { sliderTouchX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      const delta = sliderTouchX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 40) {
        showSlide(delta > 0 ? currentSlide + 1 : currentSlide - 1);
        manualStop = true; stopAuto();
      }
    }, { passive: true });

    /* Recalculate position on resize */
    window.addEventListener('resize', () => showSlide(currentSlide));
  }

  /* ========================================================
     STATS COUNTER ANIMATION
     ======================================================== */
  function animateCounter(el) {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800;
    const start = performance.now();
    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.stat-num').forEach(animateCounter);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5, root: mainEl });

  const aboutSection = document.getElementById('about');
  if (aboutSection) statsObserver.observe(aboutSection);

  /* ========================================================
     CONTACT FORM
     ======================================================== */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  function validateField(input) {
    const id = input.id;
    const errorEl = document.getElementById(id + 'Error');
    let msg = '';

    if (input.required && !input.value.trim()) {
      msg = 'この項目は必須です。';
    } else if (id === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
      msg = '有効なメールアドレスを入力してください。';
    }

    if (errorEl) errorEl.textContent = msg;
    input.classList.toggle('error', !!msg);
    return !msg;
  }

  if (form) {
    form.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('blur', () => validateField(input));
      input.addEventListener('input', () => {
        if (input.classList.contains('error')) validateField(input);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const requiredFields = form.querySelectorAll('[required]');
      let valid = true;
      requiredFields.forEach(f => { if (!validateField(f)) valid = false; });

      if (valid) {
        form.hidden = true;
        formSuccess.hidden = false;
        formSuccess.classList.add('visible');
        // Scroll success into view
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ========================================================
     FOOTER NAV LINKS
     ======================================================== */
  document.querySelectorAll('.footer-nav a').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      const idx = SECTIONS.indexOf(id);
      if (idx !== -1) goToSection(idx);
    });
  });

})();
