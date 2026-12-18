/* ==========================================================================
   Bonavita Construcciones — Multi-page Interactions
   Handles mobile nav, home preview, portfolio folders + videos, lightbox & quote form
   ========================================================================== */

const WHATSAPP_NUMBER = '59891364886';
const PROJECTS = window.BONAVITA_PROJECTS || [];

function countMedia(project) {
  const images = project.media.filter((item) => item.type === 'image').length;
  const videos = project.media.filter((item) => item.type === 'video').length;
  const parts = [`${images} fotos`];
  if (videos === 1) parts.push('1 video');
  if (videos > 1) parts.push(`${videos} videos`);
  return parts.join(' / ');
}

/* ==========================================================================
   1. Shared Mobile Navigation Drawer
   ========================================================================== */

const menuToggle = document.querySelector('.menu-toggle');
const mobileDrawer = document.getElementById('mobile-drawer');

if (menuToggle && mobileDrawer) {
  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    mobileDrawer.hidden = isExpanded;
  });

  mobileDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileDrawer.hidden = true;
    });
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
    const number = String(index + 1).padStart(2, '0');
    const href = `portafolio.html?obra=${encodeURIComponent(project.id)}`;
    const mediaCount = countMedia(project);
    const reverseClass = index % 2 === 1 ? 'is-reversed' : '';

    return `
      <article class="home-folio-lead ${reverseClass}">
        <a class="home-folio-media" href="${href}" aria-label="Abrir carpeta de ${project.locationTitle}">
          <img src="${project.cover}" alt="${project.coverAlt}" loading="lazy">
          <span class="home-folio-blur-bar" aria-hidden="true">
            <span>${mediaCount}</span>
          </span>
        </a>
        <div class="home-folio-info">
          <div class="home-folio-top">
            <span class="home-folio-num">${number}</span>
            <span class="home-folio-cat">${project.categoryLabel} / ${project.projectName}</span>
          </div>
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
  quoteForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const nombreInput = quoteForm.elements.nombre;
    const apellidoInput = quoteForm.elements.apellido;
    const emailInput = quoteForm.elements.email;
    const telefonoInput = quoteForm.elements.telefono;
    const rolInput = quoteForm.elements.rol;
    const tipoInput = quoteForm.elements.tipo;
    const metrosInput = quoteForm.elements.metros;
    const ubicacionInput = quoteForm.elements.ubicacion;
    const mensajeInput = quoteForm.elements.mensaje;

    const requiredFields = [nombreInput, emailInput, telefonoInput, mensajeInput];
    let firstInvalid = null;

    requiredFields.forEach((field) => {
      const isEmpty = !field.value.trim();
      field.classList.toggle('is-invalid', isEmpty);
      if (isEmpty && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      formFeedback.textContent = 'Completá nombre, email, teléfono y detalles del proyecto para enviar tu consulta.';
      formFeedback.className = 'form-feedback is-error';
      firstInvalid.focus();
      return;
    }

    const fullName = [nombreInput.value.trim(), apellidoInput?.value.trim()].filter(Boolean).join(' ');

    const lines = [
      'Hola Felipe, te escribo desde la web de Bonavita Construcciones:',
      `- Nombre: ${fullName}`,
      `- Perfil: ${rolInput?.value || 'Propietario'}`,
      `- Tipo de proyecto: ${tipoInput?.value || 'Vivienda residencial'}`,
      `- Teléfono: ${telefonoInput.value.trim()}`,
      `- Email: ${emailInput.value.trim()}`
    ];

    if (metrosInput?.value.trim()) {
      lines.push(`- Superficie estimada: ${metrosInput.value.trim()} m²`);
    }
    if (ubicacionInput?.value.trim()) {
      lines.push(`- Ubicación: ${ubicacionInput.value.trim()}`);
    }
    lines.push(`- Proyecto: ${mensajeInput.value.trim()}`);

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    formFeedback.textContent = 'Consulta lista. Abriendo WhatsApp con Felipe Bonavita...';
    formFeedback.className = 'form-feedback is-success';
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  });

  quoteForm.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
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
  const mediaFilterButtons = folderDetailView.querySelectorAll('[data-media-filter]');
  const backToFoldersBtn = document.getElementById('back-to-folders');

  const folderCategoryEl = document.getElementById('folder-category');
  const folderTitleEl = document.getElementById('folder-title');
  const folderDescriptionEl = document.getElementById('folder-description');
  const folderSpecsEl = document.getElementById('folder-specs');
  const folderMediaGrid = document.getElementById('folder-media-grid');

  const lightbox = document.getElementById('photo-lightbox');
  const lightboxTrack = document.getElementById('lightbox-track');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentProject = null;
  let currentMediaFilter = 'all';
  let currentImages = [];
  let lightboxSlides = [];
  let lightboxIndex = 0;
  let lastFocusedEl = null;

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
              <span class="folder-media-badge">${countMedia(project)}</span>
            </button>
            <div class="folder-card-body">
              <div class="folder-meta">
                <span>${project.categoryLabel}</span>
                <span>${project.projectName}</span>
              </div>
              <h2 class="folder-location-title">${project.locationTitle}</h2>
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

  function renderFolderMedia(project, mediaType = 'all') {
    const items = mediaType === 'all'
      ? project.media
      : project.media.filter((item) => item.type === mediaType);

    currentImages = project.media.filter((item) => item.type === 'image');

    if (items.length === 0) {
      folderMediaGrid.innerHTML = '<p class="section-intro">No hay archivos de este tipo en esta carpeta.</p>';
      return;
    }

    folderMediaGrid.innerHTML = items
      .map((item) => {
        if (item.type === 'video') {
          return `
            <figure class="media-tile media-tile-video">
              <video controls playsinline preload="metadata" src="${item.src}">
                Tu navegador no soporta la reproducción directa de este video.
              </video>
              <figcaption>
                <span>${item.label}</span>
                <span class="video-badge">VIDEO</span>
              </figcaption>
            </figure>
          `;
        }

        const imgIdx = currentImages.findIndex((img) => img.src === item.src);
        return `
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
        `;
      })
      .join('');

    folderMediaGrid.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openLightbox(Number(btn.dataset.openLightbox));
      });
    });
  }

  function openFolder(projectId, updateUrl = false) {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    currentProject = project;
    currentMediaFilter = 'all';

    mediaFilterButtons.forEach((btn) => {
      const isAll = btn.dataset.mediaFilter === 'all';
      btn.classList.toggle('is-active', isAll);
      btn.setAttribute('aria-pressed', String(isAll));
    });

    const hasVideos = project.media.some((item) => item.type === 'video');
    mediaFilterButtons.forEach((btn) => {
      if (btn.dataset.mediaFilter === 'video') {
        btn.hidden = !hasVideos;
      }
    });

    folderCategoryEl.textContent = `${project.categoryLabel} / ${project.projectName}`;
    folderTitleEl.textContent = project.locationTitle;
    folderDescriptionEl.textContent = project.description;
    folderSpecsEl.innerHTML = project.specs
      .map((spec) => `<div><dt>${spec.label}</dt><dd>${spec.value}</dd></div>`)
      .join('');

    renderFolderMedia(project, 'all');

    portfolioIndexView.hidden = true;
    folderDetailView.hidden = false;

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set('obra', project.id);
      window.history.pushState({ obra: project.id }, '', url);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function closeFolder(updateUrl = false) {
    // Pause any playing videos when leaving folder
    folderMediaGrid.querySelectorAll('video').forEach((video) => video.pause());

    currentProject = null;
    folderDetailView.hidden = true;
    portfolioIndexView.hidden = false;

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.delete('obra');
      window.history.pushState({}, '', url);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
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

  function updateLightbox(index, behavior = 'smooth') {
    if (!currentImages.length) return;
    applyLightboxClasses(index);
    const target = lightboxSlides[lightboxIndex];
    if (target && lightboxTrack) {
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
      if (lightbox.hidden || !lightboxSlides.length) return;
      window.clearTimeout(lbScrollTimer);
      lbScrollTimer = window.setTimeout(() => {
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
      }, 60);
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

  mediaFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      if (!currentProject) return;
      currentMediaFilter = button.dataset.mediaFilter;
      mediaFilterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderFolderMedia(currentProject, currentMediaFilter);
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
