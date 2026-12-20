(() => {
  const cases = document.getElementById('cases');
  if (!cases || !cases.classList.contains('skb-cases')) return;
  // When the editorial team publishes an article, its URL replaces the in-page preview.
  for (const card of cases.querySelectorAll('[data-article-url]')) {
    const url = card.dataset.articleUrl.trim();
    if (!url) continue;
    const details = card.querySelector('.skb-case-details');
    const link = document.createElement('a');
    link.className = 'skb-case-article-link';
    link.href = url;
    link.textContent = 'Читать кейс →';
    details.replaceWith(link);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      cases.classList.add('is-case-visible');
      observer.disconnect();
    },{threshold:.18});
    observer.observe(cases);
  } else {
    cases.classList.add('is-case-visible');
  }
})();
