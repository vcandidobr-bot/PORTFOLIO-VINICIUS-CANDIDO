/* =========================================================
   PORTFÓLIO — Galeria estática + lightbox
   - Lista embutida de arquivos em fotos/
   - Não há upload; imagens são carregadas como src estático
   - Lightbox fullscreen com Escape/fechar por clique
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  /* ---------------- CURSOR CUSTOMIZADO ---------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');

  if (cursorDot && cursorRing && window.matchMedia('(hover: hover)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const interactiveEls = document.querySelectorAll('a, button, input, textarea, .work-card');
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
    });
  }

  /* ---------------- HEADER / MENU ---------------- */
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (header) {
    window.addEventListener('scroll', () => header.classList.toggle('is-scrolled', window.scrollY > 20));
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    navMenu.querySelectorAll('.nav__link').forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------- SCROLL SUAVE ---------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

  /* ---------------- SCROLL REVEAL ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------------- GALERIA (arquivos em fotos/) ---------------- */
  const gallery = document.getElementById('gallery');
  const galleryEmpty = document.getElementById('galleryEmpty');

  // Nomes de arquivos detectados na pasta fotos/ (apenas imagens)
  const FILE_NAMES = [
    'Aurora Editora.png',
    'AUTODISPLAY.jpg',
    'FREELA 1.jpg',
    'FREELA.jpg',
    'image_691b0c0d.png',
    'Mockup livro.png',
    'SITE AUTODISPLAY.jpg',
    'sme.jpg'
  ];

  const VALID_EXT = /\.(jpe?g|png|gif|webp|svg)$/i;

  function prettifyName(filename) {
    const name = filename.replace(/\.[^/.]+$/, '');
    const cleaned = name.replace(/^image[_-]?/i, '').replace(/^mockup[_-]?/i, '');
    const words = cleaned.replace(/[_\.]+/g, ' ').replace(/\s+/g, ' ').trim();
    return words.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  function loadWorksFromFiles() {
    const FEATURED = ['Aurora Editora.png', 'Mockup livro.png'];

    const works = FILE_NAMES
      .filter((n) => VALID_EXT.test(n))
      .map((name, idx) => ({
        id: `work-${idx}`,
        image: encodeURI(`fotos/${name}`),
        service: prettifyName(name),
        filename: name
      }));

    // Ordena colocando os featured no início, na ordem definida em FEATURED
    works.sort((a, b) => {
      const ai = FEATURED.indexOf(a.filename);
      const bi = FEATURED.indexOf(b.filename);
      if (ai === -1 && bi === -1) return 0;
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });

    return works;
  }

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function createWorkCard(work) {
    const card = document.createElement('article');
    card.className = 'work-card';
    card.dataset.id = work.id;

    card.innerHTML = `
      <span class="work-card__badge">${escapeHTML(work.service)}</span>
      <div class="work-card__media">
        <img src="${work.image}" alt="Trabalho de ${escapeHTML(work.service)}">
      </div>
      <div class="work-card__info">
        <span class="work-card__service">${escapeHTML(work.service)}</span>
      </div>
    `;

    const imgEl = card.querySelector('img');
    if (imgEl) {
      imgEl.style.cursor = 'zoom-in';
      imgEl.addEventListener('click', () => openLightbox(work.image, work.service));
      // Se for um arquivo "featured", aplica classe para preservar formato original
      if (work.filename && ['Aurora Editora.png', 'Mockup livro.png'].includes(work.filename)) {
        card.classList.add('work-card--featured');
        imgEl.classList.add('work-card__img--featured');
      }
    }

    return card;
  }

  function renderGallery() {
    if (!gallery) return;
    const works = loadWorksFromFiles();
    gallery.innerHTML = '';

    if (!works || works.length === 0) {
      if (galleryEmpty) galleryEmpty.hidden = false;
      return;
    }

    if (galleryEmpty) galleryEmpty.hidden = true;
    works.forEach((w) => gallery.appendChild(createWorkCard(w)));
  }

  renderGallery();

  // Tenta obter a lista de imagens do servidor (/api/files).
  // Se disponível, substitui FILE_NAMES e re-renderiza; também escuta SSE (/events) para atualizações.
  (async function initDynamicFiles() {
    try {
      const res = await fetch('/api/files');
      if (!res.ok) return;
      const list = await res.json();
      if (Array.isArray(list) && list.length) {
        // Substitui o array FILE_NAMES in-place para manter referências
        if (typeof FILE_NAMES !== 'undefined') {
          FILE_NAMES.length = 0;
          list.forEach((n) => FILE_NAMES.push(n));
        }
        renderGallery();
      }

      if (window.EventSource) {
        try {
          const es = new EventSource('/events');
          es.onmessage = async (e) => {
            if (e.data === 'update') {
              const r = await fetch('/api/files');
              if (!r.ok) return;
              const updated = await r.json();
              if (Array.isArray(updated)) {
                if (typeof FILE_NAMES !== 'undefined') {
                  FILE_NAMES.length = 0;
                  updated.forEach((n) => FILE_NAMES.push(n));
                }
                renderGallery();
              }
            }
          };
          es.onerror = () => es.close();
        } catch (err) {
          // ignore SSE errors
        }
      }
    } catch (err) {
      // servidor não disponível — usa fallback embutido
    }
  })();

  /* ---------------- LIGHTBOX ---------------- */
  const { openLightbox } = (function createLightbox() {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML = `
      <div class="lightbox__inner" role="dialog" aria-modal="true">
        <button class="lightbox__close" aria-label="Fechar">✕</button>
        <img class="lightbox__img" alt="">
        <div class="lightbox__caption"></div>
      </div>
    `;
    document.body.appendChild(lb);

    const closeBtn = lb.querySelector('.lightbox__close');
    const img = lb.querySelector('.lightbox__img');
    const caption = lb.querySelector('.lightbox__caption');

    function open(src, text) {
      img.src = src;
      img.alt = text || '';
      caption.textContent = text || '';
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    }

    function close() {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
      img.src = '';
    }

    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });

    return { openLightbox: open };
  })();

  /* ---------------- CONTACT (se existir) ---------------- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    const formStatus = document.getElementById('formStatus');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = contactForm.name.value.trim();
      const email = contactForm.email.value.trim();
      const message = contactForm.message.value.trim();
      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = 'Preencha todos os campos antes de enviar.';
        return;
      }
      if (formStatus) formStatus.textContent = `Valeu, ${name}! Sua mensagem foi registrada por aqui — em breve retorno pelo e-mail informado.`;
      contactForm.reset();
    });
  }

});
