/* ================================================
   ANGELES CABRERA - JAVASCRIPT GALERÍA
   Lightbox y filtros de galería
   ================================================ */

document.addEventListener('DOMContentLoaded', function() {
  initGalleryFilters();
  initLightbox();
});

/* ================================================
   FILTROS DE GALERÍA
   ================================================ */
function initGalleryFilters() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterButtons.length === 0 || galleryItems.length === 0) return;

  filterButtons.forEach(button => {
    button.addEventListener('click', function() {
      // Actualizar botón activo
      filterButtons.forEach(btn => btn.classList.remove('active'));
      this.classList.add('active');

      const filter = this.getAttribute('data-filter');

      // Filtrar elementos
      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');

        if (filter === 'all' || category === filter) {
          item.style.display = 'block';

          // Pequeño delay para la animación
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';

          setTimeout(() => {
            item.style.display = 'none';
          }, 300);
        }
      });
    });
  });
}

/* ================================================
   LIGHTBOX
   ================================================ */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (!lightbox || !lightboxImage) return;

  let currentIndex = 0;
  let visibleItems = [];

  // Actualizar lista de elementos visibles
  function updateVisibleItems() {
    visibleItems = Array.from(galleryItems).filter(item => {
      return item.style.display !== 'none';
    });
  }

  // Abrir lightbox
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', function() {
      updateVisibleItems();
      currentIndex = visibleItems.indexOf(item);
      openLightbox(this);
    });
  });

  function openLightbox(item) {
    const img = item.querySelector('img');
    if (img) {
      lightboxImage.src = img.src;
      lightboxImage.alt = img.alt;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => {
      lightboxImage.src = '';
    }, 300);
  }

  // Cerrar con botón
  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  // Cerrar al hacer clic fuera de la imagen
  lightbox.addEventListener('click', function(e) {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  // Navegación
  function showNextImage() {
    updateVisibleItems();
    currentIndex = (currentIndex + 1) % visibleItems.length;
    const nextItem = visibleItems[currentIndex];
    if (nextItem) {
      const img = nextItem.querySelector('img');
      if (img) {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
          lightboxImage.src = img.src;
          lightboxImage.alt = img.alt;
          lightboxImage.style.opacity = '1';
        }, 200);
      }
    }
  }

  function showPrevImage() {
    updateVisibleItems();
    currentIndex = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
    const prevItem = visibleItems[currentIndex];
    if (prevItem) {
      const img = prevItem.querySelector('img');
      if (img) {
        lightboxImage.style.opacity = '0';
        setTimeout(() => {
          lightboxImage.src = img.src;
          lightboxImage.alt = img.alt;
          lightboxImage.style.opacity = '1';
        }, 200);
      }
    }
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', function(e) {
      e.stopPropagation();
      showNextImage();
    });
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', function(e) {
      e.stopPropagation();
      showPrevImage();
    });
  }

  // Navegación con teclado
  document.addEventListener('keydown', function(e) {
    if (!lightbox.classList.contains('active')) return;

    switch(e.key) {
      case 'ArrowRight':
        showNextImage();
        break;
      case 'ArrowLeft':
        showPrevImage();
        break;
      case 'Escape':
        closeLightbox();
        break;
    }
  });

  // Navegación con gestos táctiles
  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
  }, false);

  lightbox.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, false);

  function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;

    if (Math.abs(diff) > swipeThreshold) {
      if (diff > 0) {
        // Swipe left - siguiente
        showNextImage();
      } else {
        // Swipe right - anterior
        showPrevImage();
      }
    }
  }
}

/* ================================================
   LAZY LOADING PARA IMÁGENES (opcional, para producción)
   ================================================ */
function initLazyLoading() {
  if ('loading' in HTMLImageElement.prototype) {
    // El navegador soporta lazy loading nativo
    const images = document.querySelectorAll('img[data-src]');
    images.forEach(img => {
      img.src = img.dataset.src;
    });
  } else {
    // Fallback para navegadores antiguos
    const images = document.querySelectorAll('img[data-src]');

    const imageObserver = new IntersectionObserver(function(entries) {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    images.forEach(img => {
      imageObserver.observe(img);
    });
  }
}

/* ================================================
   ZOOM EN IMÁGENES (con rueda del ratón)
   ================================================ */
function initImageZoom() {
  const lightboxImage = document.getElementById('lightboxImage');
  if (!lightboxImage) return;

  let scale = 1;

  lightboxImage.addEventListener('wheel', function(e) {
    e.preventDefault();

    const delta = e.deltaY * -0.001;
    scale = Math.min(Math.max(1, scale + delta), 3);

    lightboxImage.style.transform = `scale(${scale})`;
  });

  // Reset zoom al cambiar de imagen
  const lightbox = document.getElementById('lightbox');
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      if (mutation.type === 'attributes' && mutation.attributeName === 'src') {
        scale = 1;
        lightboxImage.style.transform = 'scale(1)';
      }
    });
  });

  observer.observe(lightboxImage, { attributes: true });
}

// Inicializar zoom en imágenes
initImageZoom();

/* ================================================
   SHARE BUTTON (para compartir imágenes en redes sociales)
   ================================================ */
function shareImage(imageUrl, title) {
  if (navigator.share) {
    navigator.share({
      title: title,
      url: imageUrl
    }).catch(console.error);
  } else {
    // Fallback: copiar al portapapeles
    navigator.clipboard.writeText(imageUrl).then(function() {
      alert('Enlace copiado al portapapeles');
    }).catch(console.error);
  }
}

/* ================================================
   DESCARGAR IMAGEN
   ================================================ */
function downloadImage(imgUrl, filename) {
  const link = document.createElement('a');
  link.href = imgUrl;
  link.download = filename || 'imagen-flamenco.jpg';
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
