(function () {
  function init() {
    var nav = document.getElementById('nav');
    var menuButton = document.querySelector('.menu');
    var year = document.getElementById('y');

    if (year) year.textContent = new Date().getFullYear();

    // Le bouton est piloté par son onclick HTML : ne pas ajouter un second
    // toggle ici, sinon un tap ouvre puis referme immédiatement le menu.
    function closeMenu() {
      if (!nav || !menuButton) return;
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Ouvrir le menu');
      menuButton.textContent = 'Menu';
    }

    if (nav && menuButton) {
      nav.addEventListener('click', function (event) {
        if (event.target.closest('a')) closeMenu();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeMenu();
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 900) closeMenu();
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
        }, { threshold: 0.06, rootMargin: '0px 0px 60px 0px' });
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
      }, 2800);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();