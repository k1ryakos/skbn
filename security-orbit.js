(() => {
  const orbit = document.getElementById('skb-security-orbits');
  if (!orbit || orbit.dataset.initialized) return;
  orbit.dataset.initialized = 'true';
  const buttons = [...orbit.querySelectorAll('.skb-orbit-button')];
  const rings = [...orbit.querySelectorAll('.skb-orbit-ring')];
  let selected = -1;
  function select(index) {
    if (index === selected) return;
    selected = index;
    const ringIndex = Number(buttons[index].dataset.ring);
    buttons.forEach((button,i) => {
      const active = i === index;
      button.setAttribute('aria-expanded',String(active));
      button.querySelector('.skb-orbit-description').hidden = !active;
      button.closest('.skb-orbit-item').classList.toggle('is-open',active);
    });
    rings.forEach((ring,i) => ring.classList.toggle('is-selected',i===ringIndex));
  }
  buttons.forEach((button,index) => button.addEventListener('click',() => select(index)));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => orbit.classList.toggle('is-orbit-in-view',entry.isIntersecting),{threshold:.18});
    observer.observe(orbit);
  } else {
    orbit.classList.add('is-orbit-in-view');
  }
  select(Math.max(0,buttons.findIndex(button => button.getAttribute('aria-expanded') === 'true')));
})();
