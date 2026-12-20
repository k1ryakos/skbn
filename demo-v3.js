(() => {
  const root = document.getElementById('skb-demo');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const wrap = root.querySelector('.skb-demo-wrap');
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => root.querySelector(`#${tab.getAttribute('aria-controls')}`));
  const desktop = matchMedia('(min-width:901px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let selected = Math.max(0, tabs.findIndex(tab => tab.getAttribute('aria-selected') === 'true'));
  let linked = false;
  let stacked = false;
  let stickyTop = 90;
  let step = 0;
  let paddingTop = 0;
  let frame = 0;

  function stop(panel) {
    panel.querySelector('video').pause();
    const embed = panel.querySelector('.skb-demo-embed');
    if (!embed.hidden) {
      embed.replaceChildren();
      embed.hidden = true;
      panel.querySelector('.skb-demo-preview').hidden = false;
    }
  }
  function select(index, focus = false) {
    if (index === selected && !panels[index].hidden) {
      if (focus) tabs[index].focus();
      return;
    }
    selected = index;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
      panels[i].classList.remove('is-entering');
      if (!active) stop(panels[i]);
    });
    requestAnimationFrame(() => { if (!panels[index].hidden) panels[index].classList.add('is-entering'); });
    if (focus) tabs[index].focus();
  }
  function updateScroll() {
    frame = 0;
    if (!linked || !step) return;
    const passed = stickyTop - root.getBoundingClientRect().top - paddingTop;
    const index = Math.max(0, Math.min(tabs.length-1, Math.floor(passed/step)));
    if (selected !== index) select(index);
  }
  function scheduleScroll() {
    if (!frame) frame = requestAnimationFrame(updateScroll);
  }
  function navigate(index, focus = false) {
    if (stacked) {
      panels[index].scrollIntoView({block:'start'});
      return;
    }
    if (linked) {
      // A selected tab remains selected at the corresponding point of the native scroll range.
      const start = window.scrollY + root.getBoundingClientRect().top + paddingTop - stickyTop;
      window.scrollTo({top:Math.max(0,start + step * (index+.32)),behavior:'instant'});
    }
    select(index,focus);
  }
  function measure() {
    root.classList.remove('is-scroll-linked','is-demo-stacked');
    panels.forEach((panel,index) => {panel.hidden=index!==selected;});
    const header = document.querySelector('.site-header');
    stickyTop = Math.max(16,(header?.offsetHeight || 0)+14);
    paddingTop = parseFloat(getComputedStyle(root).paddingTop) || 0;
    // Leave small viewports and reduced-motion users with a natural stacked presentation.
    linked = desktop.matches && !reduced.matches && wrap.offsetHeight <= window.innerHeight-stickyTop-16;
    stacked = !linked;
    root.classList.toggle('is-scroll-linked',linked);
    root.classList.toggle('is-demo-stacked',stacked);
    if (linked) {
      step = Math.max(320,Math.min(600,window.innerHeight*.60));
      root.style.setProperty('--demo-sticky-top',`${stickyTop}px`);
      root.style.setProperty('--demo-travel',`${step*panels.length}px`);
      scheduleScroll();
    } else {
      step = 0;
      panels.forEach(panel => {panel.hidden=false;});
      root.style.removeProperty('--demo-travel');
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => navigate(i));
    tab.addEventListener('keydown', event => {
      const target = { ArrowDown:(i+1)%tabs.length, ArrowRight:(i+1)%tabs.length, ArrowUp:(i-1+tabs.length)%tabs.length, ArrowLeft:(i-1+tabs.length)%tabs.length, Home:0, End:tabs.length-1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      navigate(target, true);
    });
  });

  for (const panel of panels) {
    const video = panel.querySelector('video');
    const embed = panel.querySelector('.skb-demo-embed');
    const preview = panel.querySelector('.skb-demo-preview');
    const play = panel.querySelector('.skb-demo-play');
    const label = panel.querySelector('.skb-demo-preview-label');
    const { videoSrc, embedSrc, posterSrc } = panel.dataset;
    if (posterSrc) {
      preview.classList.add('has-poster');
      preview.style.backgroundImage = `url(${JSON.stringify(posterSrc)})`;
      video.poster = posterSrc;
    }
    if (!videoSrc && !embedSrc) continue;
    play.disabled = false;
    label.textContent = 'Смотреть видео';
    play.addEventListener('click', () => {
      preview.hidden = true;
      if (embedSrc) {
        const iframe = document.createElement('iframe');
        iframe.src = embedSrc;
        iframe.title = panel.querySelector('h3').textContent;
        iframe.allow = 'autoplay; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        embed.replaceChildren(iframe);
        embed.hidden = false;
      } else {
        video.hidden = false;
        if (!video.getAttribute('src')) video.src = videoSrc;
        video.play().catch(() => { /* The native player remains available for manual playback. */ });
      }
    });
    video.addEventListener('error', () => {
      video.hidden = true;
      preview.hidden = false;
      video.removeAttribute('src');
      label.textContent = 'Не удалось загрузить видео. Повторить';
    });
  }
  addEventListener('scroll',scheduleScroll,{passive:true});
  addEventListener('resize',measure,{passive:true});
  reduced.addEventListener('change',measure);
  measure();
  if (document.fonts) document.fonts.ready.then(measure);
})();
