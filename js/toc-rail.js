/* Floating section rail: small numbered circles on the side of the page,
   built from the collapsible sections ([data-acc-item]). Optional short name: data-nav-label. */
(function () {
  function init() {
    const sections = [...document.querySelectorAll('main [data-acc-item][id]')];
    if (!sections.length || document.querySelector('.toc-rail')) return;

    const rail = document.createElement('nav');
    rail.className = 'toc-rail';
    rail.setAttribute('aria-label', 'On this page');

    const links = sections.map(function (sec, i) {
      const numEl = sec.querySelector('.section__num');
      const labelEl = sec.querySelector('.section__label');
      const num = numEl ? numEl.textContent.trim() : String(i + 1).padStart(2, '0');
      const label = sec.dataset.navLabel || (labelEl ? labelEl.textContent.trim() : '');

      const a = document.createElement('a');
      a.href = '#' + sec.id;
      a.setAttribute('aria-label', num + ' ' + label);
      a.innerHTML = '<span class="toc-rail__num"></span><span class="toc-rail__label"></span>';
      a.firstChild.textContent = num;
      a.lastChild.textContent = label;
      rail.appendChild(a);
      return a;
    });
    document.body.appendChild(rail);

    // highlight the section currently being read
    function update() {
      const line = window.innerHeight * 0.4;
      let current = -1;
      sections.forEach(function (s, i) { if (s.getBoundingClientRect().top <= line) current = i; });
      links.forEach(function (a, i) {
        if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { update(); ticking = false; });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('click', function () { setTimeout(update, 50); });
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
