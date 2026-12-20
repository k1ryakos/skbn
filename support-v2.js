(() => {
  const chat = document.querySelector('.skb-support-chat');
  if (!chat || chat.dataset.initialized) return;
  chat.dataset.initialized = 'true';

  const dialogues = [...chat.querySelectorAll('.skb-support-dialogue')];
  const messages = dialogues.map(dialogue => [...dialogue.querySelectorAll('.skb-support-message')]);
  const team = chat.closest('.skb-support');
  const portraits = [...team.querySelectorAll('.skb-support-avatar')];
  const chatMark = chat.querySelector('.skb-support-chat-mark');
  const typing = chat.querySelector('.skb-support-typing');
  const counter = chat.querySelector('.skb-support-chat-index');
  const dots = [...chat.querySelectorAll('.skb-support-dots i')];
  const toggle = chat.querySelector('.skb-support-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let revealed = messages[0].length;
  let timer;
  let visible = false;
  let playing = !reducedMotion.matches;
  let started = false;

  function clearTimer() {
    clearTimeout(timer);
    typing.hidden = true;
  }

  function canPlay() {
    return visible && playing && !reducedMotion.matches && !document.hidden;
  }

  function schedule(delay) {
    if (canPlay()) timer = setTimeout(advance, delay);
  }

  function renderSpecialist() {
    const specialist = portraits[current % portraits.length];
    if (!specialist) return;
    portraits.forEach(portrait => portrait.classList.toggle('is-active', portrait === specialist));
    const photo = specialist.querySelector('img');
    if (!photo) return;
    const headerPhoto = chatMark.querySelector('img');
    headerPhoto.src = photo.src;
    chatMark.classList.add('is-specialist');
    messages[current].forEach(message => {
      if (message.classList.contains('is-client')) return;
      const avatar = message.querySelector('.skb-support-message-avatar');
      avatar.replaceChildren(photo.cloneNode());
    });
  }

  function showDialogue(index, animate) {
    clearTimer();
    current = (index + dialogues.length) % dialogues.length;
    renderSpecialist();
    dialogues.forEach((dialogue, position) => {
      dialogue.hidden = position !== current;
    });
    messages[current].forEach(message => { message.hidden = animate; });
    revealed = animate ? 0 : messages[current].length;
    counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(dialogues.length).padStart(2, '0')}`;
    dots.forEach((dot, position) => dot.classList.toggle('on', position === current));
    schedule(180);
  }

  function advance() {
    if (!canPlay()) return;
    if (revealed === messages[current].length) {
      showDialogue(current + 1, true);
      return;
    }
    const message = messages[current][revealed];
    typing.hidden = false;
    typing.classList.toggle('is-client', message.classList.contains('is-client'));
    timer = setTimeout(() => {
      typing.hidden = true;
      if (!canPlay()) return;
      message.hidden = false;
      revealed += 1;
      const readingTime = Math.min(6500, Math.max(3000, message.textContent.length * 38));
      schedule(revealed === messages[current].length ? readingTime : 400);
    }, Math.min(950, 380 + message.textContent.length * 5));
  }

  function sync() {
    clearTimer();
    if (!canPlay()) return;
    if (!started) {
      started = true;
      showDialogue(current, true);
    } else {
      schedule(revealed === messages[current].length ? 3000 : 200);
    }
  }

  function setPlayback(value) {
    playing = value && !reducedMotion.matches;
    toggle.textContent = playing ? 'Пауза' : 'Продолжить';
    toggle.setAttribute('aria-label', playing ? 'Пауза анимации' : 'Продолжить анимацию');
    toggle.disabled = reducedMotion.matches;
    if (playing) {
      sync();
    } else {
      clearTimer();
      messages[current].forEach(message => { message.hidden = false; });
      revealed = messages[current].length;
    }
  }

  function navigate(offset) {
    started = true;
    showDialogue(current + offset, canPlay());
  }

  chat.querySelector('.skb-support-prev').addEventListener('click', () => navigate(-1));
  chat.querySelector('.skb-support-next').addEventListener('click', () => navigate(1));
  toggle.addEventListener('click', () => setPlayback(!playing));
  reducedMotion.addEventListener('change', () => setPlayback(!reducedMotion.matches));
  document.addEventListener('visibilitychange', sync);
  showDialogue(0, false);
  setPlayback(playing);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.25 });
    observer.observe(chat);
  } else {
    visible = true;
    sync();
  }
})();
