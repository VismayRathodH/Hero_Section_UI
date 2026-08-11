import './style.css'
import './app.css'

document.addEventListener('DOMContentLoaded', () => {
  // --- Smooth navigation scroll ---
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#') {
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          targetElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    });
  });

  // --- Interactive cart counter badge ---
  const cartBtn = document.querySelector('.square-icon-btn');
  let cartCount = 0;
  if (cartBtn) {
    const badge = document.createElement('span');
    badge.className = 'cart-badge';
    badge.style.cssText = `
      position: absolute;
      top: -4px;
      right: -4px;
      background: #c89d5c;
      color: #000;
      font-size: 0.65rem;
      font-weight: bold;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s, transform 0.3s;
    `;
    cartBtn.style.position = 'relative';
    cartBtn.appendChild(badge);

    cartBtn.addEventListener('click', () => {
      cartCount++;
      badge.textContent = cartCount;
      badge.style.opacity = '1';
      badge.style.transform = 'scale(1.2)';
      setTimeout(() => {
        badge.style.transform = 'scale(1)';
      }, 200);
    });
  }

  // --- Interactive Buy Button ---
  const buyBtn = document.querySelector('.pill-btn');
  if (buyBtn) {
    buyBtn.addEventListener('click', () => {
      buyBtn.textContent = 'ADDED TO CART';
      buyBtn.style.backgroundColor = 'var(--accent-gold)';
      buyBtn.style.color = '#000';
      buyBtn.style.borderColor = 'var(--accent-gold)';
      setTimeout(() => {
        buyBtn.textContent = 'BUY COLLECTIONS';
        buyBtn.style.backgroundColor = 'transparent';
        buyBtn.style.color = 'var(--text-main)';
        buyBtn.style.borderColor = '#4a4552';
      }, 2000);
    });
  }

  // --- Smooth Scroll Reveal Animations ---
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.hero-stage, .collections-grid, .details-grid').forEach(el => {
    el.classList.add('reveal-on-scroll');
    observer.observe(el);
  });

  // --- PARALLAX SCROLL EFFECT FOR PERFUME BOTTLES ---
  const parallaxBottles = [
    { selector: '.img-1', speed: -0.15 },
    { selector: '.img-3', speed: -0.25 },
    { selector: '.img-2', speed: -0.12 },
    { selector: '.img-4', speed: -0.18 },
    { selector: '.img-5', speed: -0.22 }
  ];

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY || window.pageYOffset;
    const windowHeight = window.innerHeight;

    parallaxBottles.forEach(({ selector, speed }) => {
      const element = document.querySelector(selector);
      if (element) {
        const rect = element.getBoundingClientRect();
        const elementCenter = rect.top + rect.height / 2;
        const relativePosition = elementCenter - windowHeight / 2;
        
        // Calculate smooth vertical translate offset
        const translateY = relativePosition * speed;
        element.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
        element.style.willChange = 'transform';
        element.style.transition = 'transform 0.1s ease-out';
      }
    });

    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  // Initial update
  updateParallax();
});
