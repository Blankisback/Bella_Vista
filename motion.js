(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width: 700px)');
  const header = document.querySelector('.topbar');
  const bar = document.querySelector('.reading-progress span');
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const navLinks = Array.from(document.querySelectorAll('#navigation a[href^="#"]'));
  const layers = Array.from(document.querySelectorAll('[data-parallax]'));
  let queued = false;
  function update() {
    queued = false;
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 12);
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0) + ')';
    const threshold = Math.min(window.innerHeight * .35, 260);
    let current = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= threshold) current = section; });
    navLinks.forEach(a => { if(a.hash === '#' + current.id) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); });
    layers.forEach(layer => {
      if (reduce.matches || mobile.matches) { layer.style.removeProperty('--parallax-y'); return; }
      const rect = layer.parentElement.getBoundingClientRect();
      const margin = (layer.offsetHeight - rect.height) / 2;
      if (rect.bottom < 0 || rect.top > window.innerHeight || margin <= 0) return;
      const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * Number(layer.dataset.parallax);
      layer.style.setProperty('--parallax-y', Math.max(-margin, Math.min(margin, offset)) + 'px');
    });
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue, {passive:true});
  reduce.addEventListener?.('change', queue);
  mobile.addEventListener?.('change', queue);
  if (!reduce.matches && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('motion-enabled');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('reveal-visible');
        observer.unobserve(entry.target);
      });
    }, {rootMargin:'0px 0px -12px 0px',threshold:.08});
    const targets = Array.from(document.querySelectorAll('.section-intro,.filters,.menu-card,.menu-note,.editorial-photo,.editorial-copy,.rating-card,.review-themes article,.visit-card,.map-frame'));
    targets.forEach((node,index) => {
      if (node.getBoundingClientRect().top > window.innerHeight * .9) {
        node.style.setProperty('--reveal-delay', (index%3)*55 + 'ms');
        node.classList.add('reveal-pending');
        observer.observe(node);
      }
    });
    document.querySelectorAll('.filter').forEach(button => button.addEventListener('click',() => {
      document.querySelectorAll('.menu-card:not([hidden])').forEach(card => {
        card.classList.remove('reveal-pending','filter-in');
        requestAnimationFrame(() => card.classList.add('filter-in'));
      });
    }));
  }
  queue();
})();
