(function () {
  function init() {
    var menuButton = document.querySelector('.menu');
    var nav = document.getElementById('nav');
    var year = document.getElementById('y');

    if (year) year.textContent = new Date().getFullYear();

    if (menuButton && nav) {
      menuButton.addEventListener('click', function () {
        var isOpen = nav.classList.toggle('open');
        menuButton.setAttribute('aria-expanded', String(isOpen));
        menuButton.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
      });
      nav.addEventListener('click', function (event) {
        if (event.target.closest('a')) {
          nav.classList.remove('open');
          menuButton.setAttribute('aria-expanded', 'false');
          menuButton.setAttribute('aria-label', 'Ouvrir le menu');
        }
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          nav.classList.remove('open');
          menuButton.setAttribute('aria-expanded', 'false');
          menuButton.setAttribute('aria-label', 'Ouvrir le menu');
        }
      });
    }

    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      try {
        var observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08, rootMargin: '0px 0px 40px 0px' });
        document.body.classList.add('has-reveal');
        document.querySelectorAll('.rv, .tl').forEach(function (element) {
          observer.observe(element);
        });
      } catch (error) {
        document.body.classList.remove('has-reveal');
      }
    }

    var rotator = document.getElementById('rot');
    if (rotator && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var words = ['activité', 'marque', 'entreprise', 'projet'];
      var index = 0;
      window.setInterval(function () {
        rotator.classList.add('out');
        window.setTimeout(function () {
          index = (index + 1) % words.length;
          rotator.textContent = words[index];
          rotator.classList.remove('out');
        }, 350);
      }, 2600);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();