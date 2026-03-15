/* ============================================================
   DEFYN – PENRITH WEB DEVELOPMENT LANDING PAGE
   JavaScript
============================================================ */

/* ---- Custom Cursor ---------------------------------------- */
const cursor = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursorFollower');
let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursor.style.left = mouseX + 'px';
  cursor.style.top  = mouseY + 'px';
});

function animateCursor() {
  followerX += (mouseX - followerX) * 0.12;
  followerY += (mouseY - followerY) * 0.12;
  cursorFollower.style.left = followerX + 'px';
  cursorFollower.style.top  = followerY + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

/* Cursor scale on interactive elements */
const interactiveEls = document.querySelectorAll('a, button, input, textarea, select, label');
interactiveEls.forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(0.5)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'translate(-50%,-50%) scale(1)';
  });
});

/* ---- Nav scroll behaviour --------------------------------- */
const nav = document.getElementById('nav');
let lastScrollY = 0;

window.addEventListener('scroll', () => {
  const sy = window.scrollY;
  nav.classList.toggle('scrolled', sy > 60);
  lastScrollY = sy;
}, { passive: true });

/* ---- Mobile Nav ------------------------------------------ */
const burger   = document.getElementById('navBurger');
const mobileNav = document.getElementById('mobileNav');
const mobileLinks = mobileNav.querySelectorAll('.mobile-nav__link');

burger.addEventListener('click', () => {
  const isOpen = burger.classList.toggle('active');
  mobileNav.classList.toggle('open', isOpen);
  document.body.style.overflow = isOpen ? 'hidden' : '';
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('active');
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ---- Hero Canvas – Particle Grid -------------------------- */
const canvas = document.getElementById('heroCanvas');
const ctx    = canvas.getContext('2d');
let particles = [];
let animFrame;

function resizeCanvas() {
  canvas.width  = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  initParticles();
}

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x  = Math.random() * canvas.width;
    this.y  = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.r  = Math.random() * 1.5 + 0.3;
    this.a  = Math.random() * 0.4 + 0.1;
    this.life = 0;
    this.maxLife = 200 + Math.random() * 200;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life++;
    if (this.life > this.maxLife || this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
      this.reset();
    }
  }
  draw() {
    const progress = this.life / this.maxLife;
    const fade = progress < 0.1 ? progress / 0.1 : progress > 0.9 ? (1 - progress) / 0.1 : 1;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(203, 252, 196, ${this.a * fade})`;
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.floor((canvas.width * canvas.height) / 10000);
  for (let i = 0; i < count; i++) {
    particles.push(new Particle());
  }
}

function drawConnections() {
  const maxDist = 120;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < maxDist) {
        const alpha = (1 - dist / maxDist) * 0.12;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(203, 252, 196, ${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateCanvas() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawConnections();
  particles.forEach(p => { p.update(); p.draw(); });
  animFrame = requestAnimationFrame(animateCanvas);
}

resizeCanvas();
animateCanvas();

const ro = new ResizeObserver(() => {
  cancelAnimationFrame(animFrame);
  resizeCanvas();
  animateCanvas();
});
ro.observe(canvas.parentElement);

/* ---- Intersection Observer (reveal animations) ----------- */
const revealEls = document.querySelectorAll(
  '.reveal-up, .reveal-card, .reveal-step, .reveal-float'
);

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      /* Stagger cards by data-index */
      const el = entry.target;
      const idx = parseInt(el.dataset.index || '0', 10);
      const baseDelay = parseFloat(getComputedStyle(el).getPropertyValue('--d') || '0');
      const stagger = el.classList.contains('reveal-card') ? idx * 0.1 : 0;

      setTimeout(() => {
        el.classList.add('visible');
      }, (baseDelay + stagger) * 1000);

      observer.unobserve(el);
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => observer.observe(el));

/* ---- Counter Animations ----------------------------------- */
const counters = document.querySelectorAll('.counter');

function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const start = performance.now();

  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // cubic ease-out
    el.textContent = Math.floor(eased * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  }
  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.6 });

counters.forEach(c => counterObserver.observe(c));

/* ---- Smooth scroll for anchor links ---------------------- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ---- Form Validation & Submission ------------------------ */
const form        = document.getElementById('leadForm');
const submitBtn   = document.getElementById('submitBtn');
const btnText     = submitBtn.querySelector('.btn-text');
const btnLoading  = submitBtn.querySelector('.btn-loading');
const btnArrow    = submitBtn.querySelector('.btn-arrow');
const formSuccess = document.getElementById('formSuccess');

function validateField(input) {
  const group = input.closest('.form-group');
  if (!group) return true;
  const isRequired = input.hasAttribute('required');
  let valid = true;

  if (isRequired && !input.value.trim()) {
    valid = false;
  } else if (input.type === 'email' && input.value) {
    valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value);
  }

  group.classList.toggle('has-error', !valid);
  return valid;
}

/* Live validation */
form.querySelectorAll('input, textarea, select').forEach(el => {
  el.addEventListener('blur', () => validateField(el));
  el.addEventListener('input', () => {
    if (el.closest('.form-group')?.classList.contains('has-error')) {
      validateField(el);
    }
  });
});

form.addEventListener('submit', async e => {
  e.preventDefault();

  /* Validate all required fields */
  const fields = form.querySelectorAll('input[required], textarea[required], select[required]');
  let allValid = true;
  fields.forEach(f => { if (!validateField(f)) allValid = false; });
  if (!allValid) return;

  /* Show loading state */
  btnText.hidden  = true;
  btnArrow.hidden = true;
  btnLoading.hidden = false;
  submitBtn.disabled = true;

  /* Simulate form submission (replace with real endpoint) */
  await new Promise(resolve => setTimeout(resolve, 1800));

  /* Show success */
  form.hidden = true;
  formSuccess.hidden = false;
  formSuccess.style.display = 'flex';
});

/* ---- Magnetic buttons ------------------------------------ */
document.querySelectorAll('.btn--primary, .btn--ghost').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top  - rect.height / 2;
    btn.style.transform = `translate(${x * 0.18}px, ${y * 0.18}px) translateY(-2px)`;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.transform = '';
  });
});

/* ---- Service cards tilt ---------------------------------- */
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `translateY(-6px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg)`;
    card.style.transformOrigin = 'center center';
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ---- Prevent scrolling while mobile nav is open ---------- */
mobileNav.addEventListener('wheel', e => e.preventDefault(), { passive: false });
