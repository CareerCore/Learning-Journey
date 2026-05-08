/* ==========================================
   NEXUSLAB — MAIN SCRIPT
   ========================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ========== CUSTOM CURSOR ========== */
  const cursor = document.getElementById('cursor');
  const follower = document.getElementById('cursorFollower');
  let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.transform = `translate(${mouseX - 5}px, ${mouseY - 5}px)`;
  });

  // Smooth follower animation
  function animateFollower() {
    followerX += (mouseX - followerX - 16) * 0.12;
    followerY += (mouseY - followerY - 16) * 0.12;
    follower.style.transform = `translate(${followerX}px, ${followerY}px)`;
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effect on interactive elements
  document.querySelectorAll('a, button, .filter-btn, .team-card, .service-card, .port-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform += ' scale(1.8)';
      follower.style.width = '48px';
      follower.style.height = '48px';
    });
    el.addEventListener('mouseleave', () => {
      follower.style.width = '32px';
      follower.style.height = '32px';
    });
  });


  /* ========== NAVBAR ========== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Scroll state
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    updateActiveNav();
    backTopBtn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });


  /* ========== ACTIVE NAV HIGHLIGHT ========== */
  const sections = document.querySelectorAll('section[id]');
  function updateActiveNav() {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = document.querySelector(`.nav-link[href="#${id}"]`);
      if (link) {
        link.classList.toggle('active', scrollY >= top && scrollY < top + height);
      }
    });
  }


  /* ========== SMOOTH SCROLL ========== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });


  /* ========== SCROLL REVEAL ========== */
  const revealElements = document.querySelectorAll(
    '.feat-item, .service-card, .port-card, .team-card, .testi-card, .mv-card, .contact-item, .about-layout, .hero-stats .stat'
  );

  revealElements.forEach((el, i) => {
    el.classList.add('reveal');
    // Stagger children in grids
    const parent = el.parentElement;
    if (parent) {
      const siblings = [...parent.children];
      const idx = siblings.indexOf(el) % 4;
      if (idx > 0) el.classList.add(`reveal-delay-${idx}`);
    }
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));


  /* ========== PORTFOLIO FILTER ========== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const portCards = document.querySelectorAll('.port-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;

      portCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.style.display = match ? '' : 'none';
        if (match) {
          card.style.animation = 'fadeUp .4s ease both';
        }
      });
    });
  });


  /* ========== TESTIMONIALS SLIDER ========== */
  const track = document.getElementById('testimonialsTrack');
  const dotsContainer = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');
  const cards = track.querySelectorAll('.testi-card');

  let currentSlide = 0;
  let slidesPerView = getSlidesPerView();
  let totalSlides = Math.ceil(cards.length / slidesPerView);
  let autoSlide;

  function getSlidesPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
  }

  function buildDots() {
    dotsContainer.innerHTML = '';
    slidesPerView = getSlidesPerView();
    totalSlides = Math.ceil(cards.length / slidesPerView);
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.classList.add('testi-dot');
      if (i === currentSlide) dot.classList.add('active');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function goToSlide(n) {
    currentSlide = (n + totalSlides) % totalSlides;
    const cardWidth = cards[0].offsetWidth + 24; // gap
    track.style.transform = `translateX(-${currentSlide * slidesPerView * cardWidth}px)`;
    dotsContainer.querySelectorAll('.testi-dot').forEach((d, i) => {
      d.classList.toggle('active', i === currentSlide);
    });
  }

  prevBtn.addEventListener('click', () => { goToSlide(currentSlide - 1); resetAuto(); });
  nextBtn.addEventListener('click', () => { goToSlide(currentSlide + 1); resetAuto(); });

  function startAuto() {
    autoSlide = setInterval(() => goToSlide(currentSlide + 1), 4500);
  }
  function resetAuto() {
    clearInterval(autoSlide);
    startAuto();
  }

  buildDots();
  startAuto();

  window.addEventListener('resize', () => {
    buildDots();
    goToSlide(0);
  });


  /* ========== CONTACT FORM ========== */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    let valid = true;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const msgInput = document.getElementById('message');
    const nameErr = document.getElementById('nameError');
    const emailErr = document.getElementById('emailError');
    const msgErr = document.getElementById('messageError');

    // Reset
    [nameErr, emailErr, msgErr].forEach(el => el.textContent = '');
    [nameInput, emailInput, msgInput].forEach(el => el.style.borderColor = '');

    // Validate name
    if (nameInput.value.trim().length < 2) {
      nameErr.textContent = 'Please enter your full name.';
      nameInput.style.borderColor = '#ff5f56';
      valid = false;
    }

    // Validate email
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(emailInput.value.trim())) {
      emailErr.textContent = 'Please enter a valid email address.';
      emailInput.style.borderColor = '#ff5f56';
      valid = false;
    }

    // Validate message
    if (msgInput.value.trim().length < 10) {
      msgErr.textContent = 'Please describe your project (min 10 characters).';
      msgInput.style.borderColor = '#ff5f56';
      valid = false;
    }

    if (!valid) return;

    // Simulate sending
    const btnText = form.querySelector('.btn-text');
    const btnLoading = form.querySelector('.btn-loading');
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';

    setTimeout(() => {
      btnText.style.display = '';
      btnLoading.style.display = 'none';
      formSuccess.style.display = 'flex';
      form.reset();
      setTimeout(() => {
        formSuccess.style.display = 'none';
      }, 5000);
    }, 1800);
  });

  // Real-time validation clear
  ['name', 'email', 'message'].forEach(id => {
    const input = document.getElementById(id);
    const error = document.getElementById(id + 'Error');
    if (input && error) {
      input.addEventListener('input', () => {
        error.textContent = '';
        input.style.borderColor = '';
      });
    }
  });


  /* ========== BACK TO TOP ========== */
  const backTopBtn = document.getElementById('backTop');
  backTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ========== STAT COUNTER ANIMATION ========== */
  const statNums = document.querySelectorAll('.stat-num');
  const statsObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.textContent;
        const num = parseInt(text.replace(/\D/g, ''));
        const suffix = text.replace(/[\d]/g, '');
        let current = 0;
        const duration = 1600;
        const step = Math.ceil(num / (duration / 16));
        const timer = setInterval(() => {
          current += step;
          if (current >= num) {
            current = num;
            clearInterval(timer);
          }
          el.textContent = current + suffix;
        }, 16);
        statsObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => statsObserver.observe(el));


  /* ========== HERO SECTION PARALLAX ========== */
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const orb1 = document.querySelector('.orb-1');
    const orb2 = document.querySelector('.orb-2');
    if (orb1) orb1.style.transform = `translateY(${scrolled * 0.15}px)`;
    if (orb2) orb2.style.transform = `translateY(${scrolled * -0.1}px)`;
  }, { passive: true });


  /* ========== INPUT FOCUS EFFECTS ========== */
  document.querySelectorAll('.form-group input, .form-group textarea, .form-group select').forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.querySelector('label').style.color = 'var(--accent)';
    });
    input.addEventListener('blur', () => {
      input.parentElement.querySelector('label').style.color = '';
    });
  });

  /* ========== INITIAL NAV STATE ========== */
  updateActiveNav();

}); // end DOMContentLoaded