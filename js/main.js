/* ================================================
   ANGELES CABRERA - JAVASCRIPT PRINCIPAL
   ================================================ */

document.addEventListener('DOMContentLoaded', function() {
  // Inicializar todas las funcionalidades
  initNavigation();
  initScrollEffects();
  initFadeInAnimations();
  initContactForm();
});

/* ================================================
   NAVEGACIÓN MÓVIL
   ================================================ */
function initNavigation() {
  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav a');

  // Toggle del menú móvil
  if (menuToggle) {
    menuToggle.addEventListener('click', function() {
      this.classList.toggle('active');
      if (navMenu) {
        navMenu.classList.toggle('active');
      }

      // Prevenir scroll cuando el menú está abierto
      document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
    });
  }

  // Cerrar menú al hacer clic en un enlace
  navLinks.forEach(link => {
    link.addEventListener('click', function() {
      if (menuToggle && menuToggle.classList.contains('active')) {
        menuToggle.classList.remove('active');
        if (navMenu) {
          navMenu.classList.remove('active');
        }
        document.body.style.overflow = '';
      }
    });
  });

  // Cerrar menú al hacer clic fuera
  document.addEventListener('click', function(event) {
    const nav = document.querySelector('nav');
    const isClickInsideNav = nav && nav.contains(event.target);
    const isClickOnToggle = menuToggle && menuToggle.contains(event.target);

    if (!isClickInsideNav && !isClickOnToggle && navMenu && navMenu.classList.contains('active')) {
      menuToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    }
  });
}

/* ================================================
   EFECTOS DE SCROLL
   ================================================ */
function initScrollEffects() {
  const header = document.getElementById('header');
  let lastScroll = 0;

  // Header que cambia al hacer scroll
  window.addEventListener('scroll', function() {
    const currentScroll = window.pageYOffset;

    if (header) {
      // Añadir clase 'scrolled' cuando se hace scroll
      if (currentScroll > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    lastScroll = currentScroll;
  });
}

/* ================================================
   ANIMACIONES FADE-IN AL SCROLL
   ================================================ */
function initFadeInAnimations() {
  const fadeElements = document.querySelectorAll('.fade-in');

  // Observer para animar elementos al aparecer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Observar todos los elementos con clase 'fade-in'
  fadeElements.forEach(el => {
    observer.observe(el);
  });
}

/* ================================================
   FORMULARIO DE CONTACTO
   ================================================ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (!form) return;

  // Validar email
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar teléfono (formato español básico)
  function isValidPhone(phone) {
    if (!phone) return true; // Es opcional
    const phoneRegex = /^[+]?[\d\s\-()]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 9;
  }

  // Mostrar error
  function showError(inputId, show) {
    const errorEl = document.getElementById(inputId + 'Error');
    if (errorEl) {
      if (show) {
        errorEl.classList.add('visible');
      } else {
        errorEl.classList.remove('visible');
      }
    }
  }

  // Validar un campo
  function validateField(input) {
    const value = input.value.trim();
    const id = input.id;

    switch(id) {
      case 'name':
        showError('name', value.length < 2);
        return value.length >= 2;

      case 'email':
        showError('email', !isValidEmail(value));
        return isValidEmail(value);

      case 'phone':
        if (value) {
          showError('phone', !isValidPhone(value));
          return isValidPhone(value);
        }
        return true; // Es opcional

      case 'subject':
        showError('subject', value === '');
        return value !== '';

      case 'message':
        showError('message', value.length < 10);
        return value.length >= 10;

      default:
        return true;
    }
  }

  // Añadir validación en tiempo real
  const formInputs = form.querySelectorAll('input, select, textarea');
  formInputs.forEach(input => {
    input.addEventListener('blur', function() {
      validateField(this);
    });

    input.addEventListener('input', function() {
      // Ocultar error mientras el usuario escribe
      const errorEl = document.getElementById(this.id + 'Error');
      if (errorEl) {
        errorEl.classList.remove('visible');
      }
    });
  });

  // Manejar envío del formulario
  form.addEventListener('submit', function(e) {
    e.preventDefault();

    let isValid = true;

    // Validar todos los campos requeridos
    formInputs.forEach(input => {
      if (input.hasAttribute('required') || input.value.trim() !== '') {
        if (!validateField(input)) {
          isValid = false;
        }
      }
    });

    // Validar checkbox de privacidad
    const privacyCheckbox = form.querySelector('input[name="privacy"]');
    if (privacyCheckbox && !privacyCheckbox.checked) {
      showError('privacy', true);
      isValid = false;
    } else {
      showError('privacy', false);
    }

    if (isValid) {
      // Simular envío del formulario
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;

      submitBtn.textContent = 'Enviando...';
      submitBtn.disabled = true;

      // Simular petición al servidor
      setTimeout(function() {
        form.reset();
        if (formSuccess) {
          formSuccess.classList.add('visible');
        }

        // Ocultar mensaje de éxito después de 5 segundos
        setTimeout(function() {
          if (formSuccess) {
            formSuccess.classList.remove('visible');
          }
        }, 5000);

        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 1500);
    } else {
      // Scroll al primer error
      const firstError = document.querySelector('.form-error.visible');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  });
}

/* ================================================
   SMOOTH SCROLL PARA ENLACES ANCLA
   ================================================ */
document.addEventListener('click', function(e) {
  // Verificar si es un enlace ancla
  if (e.target.tagName === 'A' && e.target.getAttribute('href').startsWith('#')) {
    const targetId = e.target.getAttribute('href').substring(1);
    const targetElement = document.getElementById(targetId);

    if (targetElement) {
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  }
});

/* ================================================
   UTILIDAD: Animación suave de números (para estadísticas si se añaden)
   ================================================ */
function animateNumber(element, target, duration = 2000) {
  const start = 0;
  const increment = target / (duration / 16);
  let current = start;

  const timer = setInterval(function() {
    current += increment;
    if (current >= target) {
      element.textContent = target;
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current);
    }
  }, 16);
}

/* ================================================
   ACCESSIBILITY: Manejo de foco para navegación por teclado
   ================================================ */
document.addEventListener('keydown', function(e) {
  // Escape cierra el menú móvil si está abierto
  if (e.key === 'Escape') {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');

    if (navMenu && navMenu.classList.contains('active')) {
      menuToggle.classList.remove('active');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
      menuToggle.focus();
    }

    // Escape cierra el lightbox si está abierto
    const lightbox = document.getElementById('lightbox');
    if (lightbox && lightbox.classList.contains('active')) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
});

/* ================================================
   PERFORMANCE: Debounce para eventos frecuentes
   ================================================ */
function debounce(func, wait = 20) {
  let timeout;
  return function executedFunction(...args) {
    const later = function() {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Aplicar debounce al scroll
const handleScroll = debounce(function() {
  // Cualquier lógica de scroll que necesite debounce
}, 10);

window.addEventListener('scroll', handleScroll);

/* ================================================
   CONSOLE: Mensaje de bienvenida
   ================================================ */
console.log('%c¡Bienvenido/a a la web de Angeles Cabrera! 🌹',
  'color: #E8A598; font-size: 16px; font-weight: bold;');
console.log('%cSi te apasiona el flamenco, ¡contáctame para una masterclass!',
  'color: #8B6B6B; font-size: 12px;');
