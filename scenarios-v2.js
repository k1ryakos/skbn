(() => {
  const root = document.getElementById('skb-scenario');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => root.querySelector(`#${tab.getAttribute('aria-controls')}`));
  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
      panels[i].classList.remove('is-entering');
    });
    requestAnimationFrame(() => { if (!panels[index].hidden) panels[index].classList.add('is-entering'); });
    if (focus) tabs[index].focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', event => {
      const target = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      select(target, true);
    });
  });
  const checkHash = () => {
    const index = tabs.findIndex(tab => `#${tab.id}` === location.hash);
    if (index >= 0) select(index);
  };
  addEventListener('hashchange', checkHash);
  checkHash();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      root.classList.add('is-chart-visible');
      observer.disconnect();
    }, { threshold: .22 });
    observer.observe(root);
  } else {
    root.classList.add('is-chart-visible');
  }
})();
