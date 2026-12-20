const actionRoll = (() => {
  function makeRollingLabel(label) {
    const source = document.createElement('span');
    const visual = document.createElement('span');
    source.className = 'action-roll__source';
    source.append(...label.childNodes);
    visual.className = 'action-roll__visual';
    visual.setAttribute('aria-hidden', 'true');
    label.classList.add('action-roll');
    label.append(source, visual);
    return { source, visual };
  }

  function showRollingText(visual, text) {
    const letters = Array.from(text, (character, index) => {
      const pair = document.createElement('span');
      pair.className = 'action-roll__letter';
      pair.style.setProperty('--roll-delay', `${Math.min(index, 12) * 13}ms`);
      const front = document.createElement('span');
      const next = document.createElement('span');
      front.textContent = next.textContent = character;
      pair.append(front, next);
      return pair;
    });
    visual.replaceChildren(...letters);
  }

  return { makeRollingLabel, showRollingText };
})();
