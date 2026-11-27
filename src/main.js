const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    menuButton.setAttribute('aria-label', open ? 'Ouvrir le menu' : 'Fermer le menu');
    nav.classList.toggle('nav-open', !open);
    document.body.classList.toggle('menu-open', !open);
  });

  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    nav.classList.remove('nav-open');
    document.body.classList.remove('menu-open');
  }));

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Ouvrir le menu');
      nav.classList.remove('nav-open');
      document.body.classList.remove('menu-open');
    }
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
