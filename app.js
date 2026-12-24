/* ==========================================================================
   Bonavita Construcciones — Multi-page Interactions
   Handles mobile nav, home preview, portfolio folders + videos, lightbox & quote form
   ========================================================================== */

const WHATSAPP_NUMBER = '59891364886';
const PROJECTS = window.BONAVITA_PROJECTS || [];

function countMedia(project) {
  const images = project.media.filter((item) => item.type === 'image').length;
  return `${images} fotos`;
}

/* ==========================================================================
   1. Shared Mobile Navigation Drawer
   ========================================================================== */

const menuToggle = document.querySelector('.menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');

if (menuToggle && mobileDrawer) {
  const siteHeader = menuToggle.closest('.site-header');
  mobileDrawer.removeAttribute('hidden');
  mobileDrawer.setAttribute('aria-hidden', 'true');
  mobileDrawer.inert = true;

  const setMenuOpen = (open, returnFocus = false) => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.inert = !open;
    if (!open && returnFocus) {
      menuToggle.focus();
    }
  };

  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    if (
      menuToggle.getAttribute('aria-expanded') === 'true' &&
      siteHeader &&
      !siteHeader.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

/* ==========================================================================
   2. Home Page: Obras en carpeta preview + Cotizador WhatsApp
   ========================================================================== */

const homeProjectsGrid = document.getElementById('home-projects-grid');

if (homeProjectsGrid && PROJECTS.length > 0) {
  const featuredProjects = PROJECTS.filter(
    (project) => project.id === 'casa-pc' || project.id === 'galpon-industrial'
  );

  homeProjectsGrid.innerHTML = featuredProjects.map((project, index) => {
    const href = `portafolio.html?obra=${encodeURIComponent(project.id)}`;
    const reverseClass = index % 2 === 1 ? 'is-reversed' : '';

    return `
      <article class="home-folio-lead ${reverseClass}">
        <a class="home-folio-media" href="${href}" aria-label="Abrir carpeta de ${project.locationTitle}">
          <img src="${project.cover}" alt="${project.coverAlt}" loading="lazy">
        </a>
        <div class="home-folio-info">
          <h3 class="home-folio-title">
            <a href="${href}">${project.locationTitle}</a>
          </h3>
          <p class="home-folio-summary">${project.summary}</p>
          <div class="home-folio-bottom">
            <span class="home-folio-spec">${project.specTag}</span>
            <a class="home-folio-link" href="${href}">Abrir carpeta</a>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

const quoteForm = document.getElementById('quote-form');
const formFeedback = document.getElementById('form-feedback');

if (quoteForm && formFeedback) {
  const tipoParam = new URLSearchParams(window.location.search).get('tipo');
  if (tipoParam && quoteForm.elements.tipo) {
    const matchOption = Array.from(quoteForm.elements.tipo.options).find(
      (opt) => opt.value === tipoParam
    );
    if (matchOption) {
      quoteForm.elements.tipo.value = tipoParam;
    }
  }

  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const nombreInput = quoteForm.elements.nombre;
    const apellidoInput = quoteForm.elements.apellido;
    const rolInput = quoteForm.elements.rol;
    const tipoInput = quoteForm.elements.tipo;
    const metrosInput = quoteForm.elements.metros;
    const ubicacionInput = quoteForm.elements.ubicacion;
    const mensajeInput = quoteForm.elements.mensaje;

    const missingNombre = !nombreInput.value.trim();
    const missingMensaje = !mensajeInput.value.trim();
    const setFieldInvalid = (field, isInvalid) => {
      if (!field) return;
      field.classList.toggle('is-invalid', isInvalid);
      if (isInvalid) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    };
    setFieldInvalid(nombreInput, missingNombre);
    setFieldInvalid(mensajeInput, missingMensaje);

    const metrosRaw = metrosInput?.value.trim() || '';
    let invalidMetros = false;
    if (metrosRaw) {
      const metrosVal = Number(metrosRaw);
      invalidMetros = !Number.isFinite(metrosVal) || metrosVal < 10 || metrosVal > 20000;
    }
    setFieldInvalid(metrosInput, invalidMetros);

    if (missingNombre || missingMensaje || invalidMetros) {
      let errorMsg = 'Completá tu nombre y contanos sobre tu proyecto para enviar la consulta.';
      let firstInvalid = nombreInput;

      if (missingNombre && missingMensaje) {
        errorMsg = 'Completá tu nombre y contanos sobre tu proyecto para enviar la consulta.';
        firstInvalid = nombreInput;
      } else if (missingNombre) {
        errorMsg = 'Ingresá tu nombre para enviar la consulta.';
        firstInvalid = nombreInput;
      } else if (invalidMetros) {
        errorMsg = 'Ingresá una superficie estimada válida entre 10 y 20.000 m².';
        firstInvalid = metrosInput;
      } else if (missingMensaje) {
        errorMsg = 'Contanos brevemente sobre tu proyecto para enviar la consulta.';
        firstInvalid = mensajeInput;
      }

      formFeedback.textContent = errorMsg;
      formFeedback.className = 'form-feedback is-error';
      firstInvalid?.focus();
      return;
    }

    const fullName = [nombreInput.value.trim(), apellidoInput?.value.trim()].filter(Boolean).join(' ');

    const lines = [
      'Hola Felipe, te escribo desde la web de Bonavita Construcciones:',
      `- Nombre: ${fullName}`,
      `- Perfil: ${rolInput?.value || 'Propietario'}`,
      `- Tipo de proyecto: ${tipoInput?.value || 'Vivienda residencial'}`
    ];

    if (metrosInput?.value.trim()) {
      lines.push(`- Superficie estimada: ${metrosInput.value.trim()} m²`);
    }
    if (ubicacionInput?.value.trim()) {
      lines.push(`- Ubicación: ${ubicacionInput.value.trim()}`);
    }
    lines.push(`- Proyecto: ${mensajeInput.value.trim()}`);

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    formFeedback.textContent = '';
    formFeedback.className = 'form-feedback';
    const openedWindow = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!openedWindow) {
      window.location.href = whatsappUrl;
    }
  });

  quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
      field.removeAttribute('aria-invalid');
      if (formFeedback.classList.contains('is-error')) {
        formFeedback.textContent = '';
        formFeedback.className = 'form-feedback';
      }
    });
  });
}

/* ==========================================================================
   3. Portafolio Page: Índice de carpetas + Carpeta abierta (Fotos & Videos)
   ========================================================================== */

const portfolioIndexView = document.getElementById('portfolio-index-view');
const folderDetailView = document.getElementById('folder-detail-view');
const foldersGrid = document.getElementById('folders-grid');

if (portfolioIndexView && folderDetailView && foldersGrid) {
  const categoryFilterButtons = portfolioIndexView.querySelectorAll('[data-filter]');
  const backToFoldersBtn = document.getElementById('back-to-folders');

  const portfolioPageTitleEl = document.getElementById('portfolio-page-title');
  const folderTitleEl = document.getElementById('folder-title');
  const folderDescriptionEl = document.getElementById('folder-description');
  const folderSpecsEl = document.getElementById('folder-specs');
  const folderMediaGrid = document.getElementById('folder-media-grid');
  const folderCtaLink = document.getElementById('folder-cta-link');
  const folderCtaText = document.getElementById('folder-cta-text');

  const lightbox = document.getElementById('photo-lightbox');
  const lightboxTrack = document.getElementById('lightbox-track');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentImages = [];
  let lightboxSlides = [];
  let lightboxIndex = 0;
  let lastFocusedEl = null;
  let lastFolderTriggerEl = null;

  function renderFolders(category = 'all') {
    const visible = category === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === category);

    foldersGrid.innerHTML = visible
      .map(
        (project) => `
          <article class="folder-card">
            <button
              class="folder-cover-trigger"
              type="button"
              data-open-folder="${project.id}"
              aria-label="Abrir carpeta de ${project.locationTitle}"
            >
              <img src="${project.cover}" alt="${project.coverAlt}" loading="lazy">
            </button>
            <div class="folder-card-body">
              <div class="folder-meta">
                <span>${project.categoryLabel}</span>
                <span>${project.projectName}</span>
              </div>
              <h2 class="folder-location-title">
              <button class="folder-title-btn" type="button" data-open-folder="${project.id}">
                ${project.locationTitle}
              </button>
            </h2>
              <p class="folder-summary">${project.summary}</p>
              <div class="folder-card-footer">
                <span class="folder-project-subtitle">${project.specTag}</span>
                <button class="folder-open-action" type="button" data-open-folder="${project.id}">
                  Abrir carpeta
                </button>
              </div>
            </div>
          </article>
        `
      )
      .join('');

    foldersGrid.querySelectorAll('[data-open-folder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openFolder(btn.dataset.openFolder, true);
      });
    });
  }

  function renderFolderMedia(project) {
    currentImages = project.media.filter((item) => item.type === 'image');

    if (currentImages.length === 0) {
      folderMediaGrid.innerHTML = '<p class="section-intro">No hay fotos disponibles en esta carpeta.</p>';
      return;
    }

    folderMediaGrid.innerHTML = currentImages
      .map(
        (item, imgIdx) => `
          <figure class="media-tile media-tile-photo">
            <button
              class="media-tile-image-btn"
              type="button"
              data-open-lightbox="${imgIdx}"
              aria-label="Ampliar foto: ${item.label}"
            >
              <img src="${item.src}" alt="${item.label}" loading="lazy">
              <span class="media-tile-overlay" aria-hidden="true">
                <span class="media-tile-overlay-text">${item.label}</span>
              </span>
            </button>
          </figure>
        `
      )
      .join('');

    folderMediaGrid.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(Number(btn.dataset.openLightbox));
      });
    });
  }

  function openFolder(projectId, updateUrl = false) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('obra')) {
        url.searchParams.delete('obra');
        window.history.replaceState({}, '', url);
      }
      return;
    }

    lastFolderTriggerEl = document.activeElement;

    folderTitleEl.textContent = project.locationTitle;
    folderDescriptionEl.textContent = project.description;
    folderSpecsEl.innerHTML = project.specs
      .map((spec) => `<div><dt>${spec.label}</dt><dd>${spec.value}</dd></div>`)
      .join('');

    const quoteTypeByCategory = {
      residencial: 'Vivienda residencial',
      industrial: 'Galpón industrial',
      otros: 'Pérgola / Carpintería exterior'
    };
    const mappedType = quoteTypeByCategory[project.category] || 'Vivienda residencial';
    if (folderCtaLink) {
      folderCtaLink.href = `index.html?tipo=${encodeURIComponent(mappedType)}#quote-form`;
    }
    if (folderCtaText) {
      folderCtaText.textContent = `Contanos sobre tu proyecto de ${mappedType.toLowerCase()} y coordinamos un presupuesto directo con Felipe Bonavita.`;
    }

    renderFolderMedia(project);

    portfolioIndexView.hidden = true;
    folderDetailView.hidden = false;

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('obra', project.id);
      window.history.pushState({ obra: project.id }, '', url);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    folderTitleEl.focus({ preventScroll: true });
  }

  function closeFolder(updateUrl = false) {
    folderDetailView.hidden = true;
    portfolioIndexView.hidden = false;

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.delete('obra');
      window.history.pushState({}, '', url);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    if (lastFolderTriggerEl && portfolioIndexView.contains(lastFolderTriggerEl)) {
      lastFolderTriggerEl.focus({ preventScroll: true });
    } else if (portfolioPageTitleEl) {
      portfolioPageTitleEl.focus({ preventScroll: true });
    }
  }

  function applyLightboxClasses(index) {
    lightboxIndex = (index + currentImages.length) % currentImages.length;
    const item = currentImages[lightboxIndex];
    lightboxCaption.textContent = item.label;
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${currentImages.length}`;

    lightboxSlides.forEach((slide, idx) => {
      slide.classList.remove('is-active', 'is-prev', 'is-next');
      if (idx === lightboxIndex) slide.classList.add('is-active');
      if (idx === lightboxIndex - 1) slide.classList.add('is-prev');
      if (idx === lightboxIndex + 1) slide.classList.add('is-next');
    });
  }

  let lbProgrammaticScroll = false;
  let lbProgrammaticTimer = null;

  function updateLightbox(index, behavior = 'smooth') {
    if (!currentImages.length) return;
    applyLightboxClasses(index);
    const target = lightboxSlides[lightboxIndex];
    if (target && lightboxTrack) {
      lbProgrammaticScroll = true;
      window.clearTimeout(lbProgrammaticTimer);
      lbProgrammaticTimer = window.setTimeout(() => {
        lbProgrammaticScroll = false;
      }, behavior === 'instant' ? 80 : 450);

      const left = target.offsetLeft - (lightboxTrack.clientWidth - target.clientWidth) / 2;
      lightboxTrack.scrollTo({ left, behavior });
    }
  }

  function openLightbox(index) {
    lastFocusedEl = document.activeElement;

    lightboxTrack.innerHTML = currentImages
      .map(
        (img, idx) => `
          <div class="lightbox-slide" data-lightbox-slide="${idx}">
            <img src="${img.src}" alt="${img.label}" loading="lazy">
          </div>
        `
      )
      .join('');

    lightboxSlides = Array.from(lightboxTrack.querySelectorAll('.lightbox-slide'));
    lightboxSlides.forEach((slide, idx) => {
      slide.addEventListener('click', () => {
        if (idx !== lightboxIndex) updateLightbox(idx, 'smooth');
      });
    });

    lightbox.hidden = false;
    document.body.classList.add('modal-open');

    window.requestAnimationFrame(() => {
      updateLightbox(index, 'instant');
    });
    lightboxClose.focus();
  }

  let lbScrollTimer = null;
  if (lightboxTrack) {
    lightboxTrack.addEventListener('scroll', () => {
      if (lightbox.hidden || !lightboxSlides.length || lbProgrammaticScroll) return;
      window.clearTimeout(lbScrollTimer);
      lbScrollTimer = window.setTimeout(() => {
        if (lbProgrammaticScroll) return;
        const trackCenter = lightboxTrack.scrollLeft + lightboxTrack.clientWidth / 2;
        let closestIdx = lightboxIndex;
        let closestDist = Infinity;
        lightboxSlides.forEach((slide, idx) => {
          const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
          const dist = Math.abs(slideCenter - trackCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });
        if (closestIdx !== lightboxIndex) {
          applyLightboxClasses(closestIdx);
        }
      }, 90);
    }, { passive: true });
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  categoryFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      categoryFilterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderFolders(button.dataset.filter);
    });
  });

  backToFoldersBtn.addEventListener('click', () => closeFolder(true));
  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.querySelectorAll('[data-close-lightbox]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });
  lightboxPrev.addEventListener('click', () => updateLightbox(lightboxIndex - 1));
  lightboxNext.addEventListener('click', () => updateLightbox(lightboxIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') {
      closeLightbox();
    } else if (event.key === 'ArrowLeft') {
      updateLightbox(lightboxIndex - 1);
    } else if (event.key === 'ArrowRight') {
      updateLightbox(lightboxIndex + 1);
    } else if (event.key === 'Tab') {
      const focusables = Array.from(
        lightbox.querySelectorAll('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !lightbox.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !lightbox.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('popstate', () => {
    const params = new URLSearchParams(window.location.search);
    const obraId = params.get('obra');
    if (obraId) {
      openFolder(obraId, false);
    } else {
      closeFolder(false);
    }
  });

  renderFolders('all');

  // If user navigated to portafolio.html?obra=casa-pc, open that folder directly
  const initialObra = new URLSearchParams(window.location.search).get('obra');
  if (initialObra) {
    openFolder(initialObra, false);
  }
}

/* ==========================================================================
   5. Subtle Scroll Reveal (Gentle fade + lift as you scroll)
   ========================================================================== */

(function initScrollReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  const selectors = [
    '.identity-header',
    '.identity-side',
    '.identity-pillar',
    '.services-header',
    '.service-row',
    '.section-header',
    '.home-folio-info',
    '.social-strip-inner',
    '.get-started-grid > div',
    '.about-hero-copy',
    '.builder-copy',
    '.value-card',
    '.portfolio-hero-copy'
  ];

  const targets = Array.from(document.querySelectorAll(selectors.join(', ')));
  if (!targets.length) return;

  document.documentElement.classList.add('reveal-ready');

  targets.forEach((el) => {
    el.classList.add('reveal-item');
    const parent = el.parentElement;
    if (parent && (el.classList.contains('identity-pillar') || el.classList.contains('service-row') || el.classList.contains('value-card'))) {
      const siblings = Array.from(parent.children).filter((child) => child.matches(el.tagName));
      const idx = siblings.indexOf(el);
      if (idx > 0) {
        el.style.transitionDelay = `${Math.min(idx * 75, 240)}ms`;
      }
    }
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.04,
      rootMargin: '0px 0px -3.5% 0px'
    }
  );

  targets.forEach((el) => observer.observe(el));
})();
