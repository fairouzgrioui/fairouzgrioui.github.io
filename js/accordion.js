/* Accordion: inside each [data-accordion] container, only one
   [data-acc-item] is open at a time. Each item has a button with
   aria-controls pointing to its panel (.acc-panel).
   On wide screens (> 760px) the case-study sections (<main data-accordion>)
   start expanded and open/close independently.
   Without JavaScript, everything stays expanded. */
   (function () {
    const containers = document.querySelectorAll('[data-accordion]');
    if (!containers.length) return;
  
    const wide = window.matchMedia('(min-width: 761px)');
    function allOpenMode(container) { return wide.matches && container.matches('main'); }
  
    function parts(item) {
      const button = item.querySelector('[aria-controls]');
      return { button, panel: button && document.getElementById(button.getAttribute('aria-controls')) };
    }
  
    function setOpen(item, open) {
      const { button, panel } = parts(item);
      if (!button || !panel) return;
      button.setAttribute('aria-expanded', open);
      panel.hidden = !open;
      item.classList.toggle('is-open', open);
    }
  
    function openOnly(item) {
      const container = item.closest('[data-accordion]');
      if (allOpenMode(container)) { setOpen(item, true); return; }
      container.querySelectorAll(':scope [data-acc-item]').forEach(other => {
        if (other.closest('[data-accordion]') === container) setOpen(other, other === item);
      });
    }
  
    containers.forEach(container => {
      container.querySelectorAll('[data-acc-item]').forEach(item => {
        setOpen(item, allOpenMode(container));
        const { button } = parts(item);
        if (!button) return;
        button.addEventListener('click', () => {
          if (button.getAttribute('aria-expanded') === 'true') {
            setOpen(item, false);
          } else {
            openOnly(item);
            // keep the opened item's header in view after the others collapse
            const top = item.getBoundingClientRect().top;
            if (top < 0 || top > window.innerHeight * 0.6) item.scrollIntoView({ block: 'start' });
          }
        });
      });
    });
  
    // switching between wide and narrow (e.g. rotating a tablet) resets the sections
    wide.addEventListener('change', () => {
      containers.forEach(container => {
        if (!container.matches('main')) return;
        container.querySelectorAll('[data-acc-item]').forEach(item => setOpen(item, allOpenMode(container)));
      });
    });
  
    // Links to an element inside a closed item (e.g. the page's table of contents) open that item first
    function revealTarget(hash) {
      if (!hash || hash === '#') return null;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const item = target && target.closest('[data-acc-item]');
      if (item && !item.classList.contains('is-open')) openOnly(item);
      return target;
    }
  
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (link) revealTarget(link.getAttribute('href'));
    });
  
    window.addEventListener('hashchange', () => revealTarget(location.hash));
    const initial = revealTarget(location.hash);
    if (initial) initial.scrollIntoView({ block: 'start' });
  })();