const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('nav-open', !open);
    document.body.classList.toggle('menu-open', !open);
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    menuButton.setAttribute('aria-expanded', 'false');
    nav.classList.remove('nav-open');
    document.body.classList.remove('menu-open');
  }));
}
document.querySelectorAll('#year').forEach(el => el.textContent = new Date().getFullYear());
const serviceSelect = document.querySelector('#service');
if (serviceSelect) {
  const requested = new URLSearchParams(location.search).get('service');
  if (requested) {
    const normalized = requested.toLowerCase();
    const match = [...serviceSelect.options].find(option => option.text.toLowerCase().includes(normalized) || normalized.includes(option.text.toLowerCase()));
    if (match) serviceSelect.value = match.value;
    else if (normalized.includes('site')) serviceSelect.value = 'Création de site web';
    else if (normalized.includes('graph')) serviceSelect.value = 'Design graphique';
    else if (normalized.includes('mobile')) serviceSelect.value = 'Application mobile';
    else if (normalized.includes('web')) serviceSelect.value = 'Application web';
  }
}
const form = document.querySelector('#contactForm');
if (form) {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const subject = encodeURIComponent('Demande de projet CDS — ' + data.get('service'));
    const body = encodeURIComponent(
      'Bonjour CDS,\n\nJe souhaite discuter de mon projet.\n\nNom : ' + data.get('name') +
      '\nE-mail : ' + data.get('email') + '\nTéléphone : ' + (data.get('phone') || 'Non renseigné') +
      '\nService : ' + data.get('service') + '\n\nMon projet :\n' + data.get('message') + '\n\nMerci.'
    );
    const status = document.querySelector('#formStatus');
    status.textContent = "Votre application e-mail va s'ouvrir avec votre message prérempli.";
    // Adresse de contact à renseigner avant la mise en production.
    window.location.href = 'mailto:?subject=' + subject + '&body=' + body;
  });
}
const revealTargets = document.querySelectorAll('.service-row, .process-step, .value-card, .work-card');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach(target => { target.classList.add('reveal'); observer.observe(target); });
}