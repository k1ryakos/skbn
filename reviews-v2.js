(() => {
  const root = document.getElementById('reviews');
  if (!root || !root.classList.contains('skb-reviews') || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const cards = [...root.querySelectorAll('.skb-review-card')];
  const dialog = root.querySelector('.skb-review-dialog');
  const dialogTitle = dialog.querySelector('h3');
  const dialogRole = dialog.querySelector('.skb-review-dialog-header p');
  const dialogText = dialog.querySelector('.skb-review-dialog-text');
  let opener = null;
  for (const button of root.querySelectorAll('.skb-review-read')) {
    button.addEventListener('click',() => {
      const index = Number(button.dataset.review);
      const template = root.querySelector(`#skb-review-full-${index}`);
      const person = cards[index].querySelector('figcaption');
      if (!template || !person) return;
      opener=button;
      dialogTitle.textContent=person.querySelector('h3').textContent;
      dialogRole.textContent=person.querySelector('p').textContent;
      dialogText.replaceChildren(template.content.cloneNode(true));
      dialog.showModal();
    });
  }
  dialog.querySelector('.skb-review-dialog-close').addEventListener('click',() => dialog.close());
  dialog.addEventListener('click',event => { if (event.target===dialog) dialog.close(); });
  dialog.addEventListener('close',() => { if (opener) opener.focus(); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-review-visible');
        observer.unobserve(entry.target);
      }
    },{threshold:.18});
    cards.forEach(card => observer.observe(card));
  }
})();
