const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuButton && nav) {
  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    nav.classList.remove('nav-open');
    document.body.classList.remove('menu-open');
    nav.removeAttribute('style');
    nav.querySelectorAll('a').forEach(link => link.removeAttribute('style'));
  };
  const openMenu = () => {
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Fermer le menu');
    document.body.classList.add('menu-open');
    nav.classList.add('nav-open');
    /* Inline fallback avoids mobile browser cascade conflicts. */
    Object.assign(nav.style, {
      display: 'flex', position: 'fixed', top: '107px', left: '0', right: '0',
      bottom: '0', zIndex: '9999', flexDirection: 'column', alignItems: 'stretch',
      justifyContent: 'flex-start', overflowY: 'auto', visibility: 'visible',
      opacity: '1', padding: '30px 7% 36px',
      background: 'radial-gradient(ellipse at 90% 5%, #1a4e9b 0%, transparent 38%), linear-gradient(155deg,#07152f 0%,#0a2257 54%,#071536 100%)'
    });
    nav.querySelectorAll('a').forEach((link, i) => {
      Object.assign(link.style, {
        display: 'flex', visibility: 'visible', opacity: '1', flex: '0 0 auto',
        color: link.classList.contains('nav-cta') ? '#ffffff' : '#f4f8ff',
        minHeight: link.classList.contains('nav-cta') ? '58px' : '68px',
        alignItems: 'center', position: 'relative'
      });
      if (!link.classList.contains('nav-cta')) {
        link.style.fontFamily = "'Manrope', sans-serif";
        link.style.fontSize = 'clamp(21px, 5.8vw, 27px)';
        link.style.fontWeight = '800';
        link.style.padding = '14px 0 14px 43px';
        link.style.borderBottom = '1px solid #ffffff2b';
      } else {
        link.style.marginTop = '24px';
        link.style.padding = '18px 20px';
        link.style.borderRadius = '13px';
        link.style.background = 'linear-gradient(100deg,#1978d0,#17469d)';
      }
    });
  };
  menuButton.addEventListener('click', () => {
    if (menuButton.getAttribute('aria-expanded') === 'true') closeMenu();
    else openMenu();
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeMenu();
  });
}

document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());

const serviceSelect = document.querySelector('#service');
if (serviceSelect) {
  const requested = new URLSearchParams(location.search).get('service');
  if (requested) {
    const normalized = requested.toLowerCase();
    const aliases = [
      ['site', 'Création de site web'],
      ['graph', 'Design graphique'],
      ['mobile', 'Application mobile'],
      ['web', 'Application web']
    ];
    const match = [...serviceSelect.options].find(option =>
      option.text.toLowerCase().includes(normalized) ||
      normalized.includes(option.text.toLowerCase())
    );
    if (match) serviceSelect.value = match.value;
    else {
      const alias = aliases.find(([key]) => normalized.includes(key));
      if (alias) serviceSelect.value = alias[1];
    }
  }
}

const form = document.querySelector('#contactForm');
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const subject = encodeURIComponent('Demande de projet CDS — ' + data.get('service'));
    const body = encodeURIComponent(
      'Bonjour CDS,\n\nJe souhaite discuter de mon projet.\n\nNom : ' + data.get('name') +
      '\nE-mail : ' + data.get('email') + '\nTéléphone : ' + (data.get('phone') || 'Non renseigné') +
      '\nService : ' + data.get('service') + '\n\nMon projet :\n' + data.get('message') + '\n\nMerci.'
    );
    const status = document.querySelector('#formStatus');
    const recipient = document.body.dataset.contactEmail || '';

    if (!recipient || !recipient.includes('@')) {
      status.textContent = 'Le formulaire est prêt. L’adresse e-mail officielle de CDS doit encore être configurée pour recevoir les demandes.';
      return;
    }

    status.textContent = 'Ouverture de votre application e-mail…';
    window.location.href = 'mailto:' + encodeURIComponent(recipient) + '?subject=' + subject + '&body=' + body;
  });
}

const revealTargets = document.querySelectorAll('.service-row, .process-step, .value-card, .work-card');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(target => {
    target.classList.add('reveal');
    observer.observe(target);
  });
}


// Floating WhatsApp shortcut on every page
const whatsapp = document.createElement('a');
whatsapp.className = 'whatsapp-float';
whatsapp.href = 'https://wa.me/2290146101786';
whatsapp.target = '_blank';
whatsapp.rel = 'noopener noreferrer';
whatsapp.setAttribute('aria-label', 'Contacter CDS sur WhatsApp');
whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 .8A15.1 15.1 0 0 0 3.1 23.8L1 31l7.4-1.9A15.1 15.1 0 1 0 16 .8Zm0 27.5a12.3 12.3 0 0 1-6.3-1.7l-.5-.3-4.4 1.1 1.2-4.3-.3-.5A12.4 12.4 0 1 1 16 28.3Zm6.8-9.3c-.4-.2-2.2-1.1-2.6-1.2-.3-.1-.6-.2-.8.2-.2.4-1 1.2-1.2 1.4-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7c.2-.2.2-.4.3-.6.1-.2 0-.5 0-.7-.1-.2-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.5 1.5 3.7c.2.2 2.6 4 6.3 5.6.9.4 1.6.6 2.1.7.9.3 1.7.2 2.3.1.7-.1 2.2-.9 2.5-1.8.3-.9.3-1.6.2-1.8-.1-.2-.3-.3-.7-.5Z"/></svg><span class="wa-label">Discuter sur WhatsApp</span>';
document.body.appendChild(whatsapp);

// Reveal more content progressively as it enters the viewport
const motionTargets = document.querySelectorAll('.intro-main, .manifesto-content, .services-head, .work-heading, .audience-layout, .cta-content, .form-shell');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const motionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); motionObserver.unobserve(entry.target); }
  }), { threshold: 0.14 });
  motionTargets.forEach(target => { target.classList.add('reveal'); motionObserver.observe(target); });
}

/* Gentle scroll depth on image-led sections; disabled for reduced motion/touch */
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && matchMedia('(min-width: 900px)').matches) {
  const depthSections = document.querySelectorAll('.intro-section, .manifesto-section, .services-section, .work-section, .cta-section');
  let ticking = false;
  const updateDepth = () => {
    const vh = window.innerHeight;
    depthSections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < vh) {
        const progress = (vh - rect.top) / (vh + rect.height);
        section.style.backgroundPosition = 'center ' + Math.round(38 + progress * 24) + '%';
      }
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(updateDepth); ticking = true; }
  }, {passive:true});
  updateDepth();
}

/* Header depth and scroll progress indicator */
const siteHeader = document.querySelector('.header');
const scrollProgress = document.createElement('div');
scrollProgress.className = 'scroll-progress';
scrollProgress.setAttribute('aria-hidden','true');
document.body.appendChild(scrollProgress);
let scrollFrame = false;
const updateSiteScroll = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  scrollProgress.style.transform = 'scaleX(' + ratio + ')';
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', window.scrollY > 18);
  scrollFrame = false;
};
window.addEventListener('scroll', () => {
  if (!scrollFrame) { requestAnimationFrame(updateSiteScroll); scrollFrame = true; }
}, {passive:true});
updateSiteScroll();

/* Reveal image-led cards and editorial figures on scroll */
const visualTargets = document.querySelectorAll('.inner-hero-visual, .portfolio-hero-visual, .contact-editorial-visual, .portfolio-card-photo');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const visualObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visual-in'); visualObserver.unobserve(entry.target); }
  }), {threshold:0.12});
  visualTargets.forEach(target => visualObserver.observe(target));
}

/* Texte animé : police Manrope native, rythme plus lent et régulier */
const typingTarget = document.querySelector('#heroTypingWord');
if (typingTarget && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const words = ['extraordinaire','inoubliable','audacieuse','unique'];
  let wordIndex = 0;
  let letterIndex = words[0].length;
  let deleting = true;
  let pauseUntilNext = false;
  const typeNext = () => {
    if (pauseUntilNext) {
      pauseUntilNext = false;
      deleting = true;
      window.setTimeout(typeNext, 2100);
      return;
    }
    if (deleting) {
      letterIndex = Math.max(0, letterIndex - 1);
      typingTarget.textContent = words[wordIndex].slice(0, letterIndex);
      if (letterIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        window.setTimeout(typeNext, 500);
        return;
      }
      window.setTimeout(typeNext, 105);
    } else {
      const word = words[wordIndex];
      letterIndex = Math.min(word.length, letterIndex + 1);
      typingTarget.textContent = word.slice(0, letterIndex);
      if (letterIndex === word.length) {
        pauseUntilNext = true;
        window.setTimeout(typeNext, 2400);
        return;
      }
      window.setTimeout(typeNext, 185);
    }
  };
  window.setTimeout(typeNext, 2800);
}
