const filters = document.querySelector('.blog-filters');
const cards = [...document.querySelectorAll('.blog-card')];
const buttons = [...filters.querySelectorAll('button')];
const nextButton = document.querySelector('.blog-more');
const status = document.querySelector('.blog-status');
const pageSize = 9;
let category = 'all';
let limit = pageSize;

function render() {
  const matches = cards.filter(card => category === 'all' || card.dataset.category === category);
  const visible = new Set(matches.slice(0, limit));

  for (const card of cards) card.hidden = !visible.has(card);
  nextButton.hidden = matches.length <= limit;
  return matches;
}

filters.addEventListener('click', event => {
  const selected = event.target.closest('button[data-category]');
  if (!selected || selected.getAttribute('aria-pressed') === 'true') return;

  for (const button of buttons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }

  category = selected.dataset.category;
  limit = pageSize;
  const matches = render();
  status.textContent = `Показано ${Math.min(matches.length, limit)} из ${matches.length}`;
});

nextButton.addEventListener('click', () => {
  const firstNew = limit;
  limit += pageSize;
  const matches = render();
  matches[firstNew]?.querySelector('a').focus();
  status.textContent = `Показано ${Math.min(matches.length, limit)} из ${matches.length}`;
});

render();
filters.hidden = false;

const header = document.querySelector('.blog-header');
for (const label of header.querySelectorAll('nav .action-motion__label, .action-motion--quiet .action-motion__label')) {
  const { source, visual } = actionRoll.makeRollingLabel(label);
  actionRoll.showRollingText(visual, source.textContent);
}

const footer = document.querySelector('.site-footer');

function updateHeaderTheme() {
  const bounds = footer.getBoundingClientRect();
  const sample = header.offsetHeight - 8;
  header.classList.toggle('is-dark', bounds.top <= sample && bounds.bottom > sample);
}

addEventListener('scroll', updateHeaderTheme, { passive: true });
addEventListener('resize', updateHeaderTheme);
updateHeaderTheme();
