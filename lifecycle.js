(() => {
  const map = document.querySelector('.lifecycle-map');
  if (!map) return;
  const nodes = [...map.querySelectorAll('.lifecycle-node')];
  const progress = [...map.querySelectorAll('.life-progress i')];
  const next = map.querySelector('.life-next');
  const stages = [
    { key: 'keys', label: 'Приёмка', value: 'Замечания устранены', detail: 'Покупатель записался на осмотр. Замечания переданы подрядчику, работы завершены. Можно передавать квартиру.' },
    { key: 'geo', label: 'Мониторинг недвижимости', value: 'Обременение снято', detail: 'ГеоГраф отслеживает изменения в ЕГРН и помогает узнать, когда залог снят. Статус объекта обновлён.' },
    { key: 'sup', label: 'Подписание документов', value: 'Документы подписаны', detail: 'Участники подписали документы удалённо с помощью электронной подписи. Документы готовы для дальнейшей работы.' },
    { key: 'rega', label: 'Электронная регистрация', value: 'Право зарегистрировано', detail: 'Переход права собственности.\nБыло: ООО «Северный»\nСтало: Анна Смирнова' }
  ];
  const detailStack = map.querySelector('.life-detail-stack');
  for (const stage of stages) {
    const sizingText = document.createElement('p');
    sizingText.className = 'life-detail life-detail-sizing';
    sizingText.setAttribute('aria-hidden', 'true');
    sizingText.textContent = stage.detail;
    detailStack.append(sizingText);
  }
  let selected = 0;
  function select(index) {
    selected = index;
    const stage = stages[index];
    map.dataset.active = stage.key;
    nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
    progress.forEach((segment, i) => segment.classList.toggle('on', i <= index));
    map.querySelector('#life-status-icon').src = `./images/platform/${stage.key}.svg`;
    map.querySelector('#life-status-label').textContent = stage.label;
    map.querySelector('#life-status-value').textContent = stage.value;
    map.querySelector('#life-detail').textContent = stage.detail;
    map.querySelector('#life-count').textContent = `Этап ${index + 1} из ${stages.length}`;
    next.textContent = index === stages.length - 1 ? 'Сначала ↺' : 'Далее →';
    map.classList.remove('is-changing');
    requestAnimationFrame(() => map.classList.add('is-changing'));
  }
  nodes.forEach((node, index) => node.addEventListener('click', () => select(index)));
  next.addEventListener('click', () => select((selected + 1) % stages.length));
})();
