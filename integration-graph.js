(() => {
  const root = document.getElementById('integrations');
  if (!root || !root.classList.contains('skb-integration') || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const graph = root.querySelector('.skb-integration-graph');
  const sources = [...root.querySelectorAll('.skb-integr-source')];
  const target = root.querySelector('.skb-integr-target');
  const api = root.querySelector('.skb-integr-api');
  const svg = root.querySelector('.skb-integr-flow');
  const paths = [...svg.querySelectorAll('[data-source]')];
  const trunk = [...svg.querySelectorAll('[data-trunk]')];
  // Use local layout coordinates, unaffected by the parent section's scroll transforms.
  function localPosition(element) {
    let x = 0;
    let y = 0;
    let node = element;
    while (node && node !== graph) {
      x += node.offsetLeft;
      y += node.offsetTop;
      node = node.offsetParent;
    }
    return { x, y };
  }
  function measure() {
    const width = graph.clientWidth;
    const height = graph.clientHeight;
    if (!width || !height) return;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    // The hub has translate(-50%,-50%), so its untransformed offset is its center.
    const hub = localPosition(api);
    const targetPosition = localPosition(target);
    const end = { x: targetPosition.x, y: targetPosition.y + target.offsetHeight / 2 };
    const starts = sources.map(source => {
      const position = localPosition(source);
      return { x: position.x + source.offsetWidth + 1, y: position.y + source.offsetHeight / 2 };
    });
    for (const path of paths) {
      const from = starts[Number(path.dataset.source)];
      const offset = Number(path.dataset.offset || 0);
      const span = hub.x - from.x;
      path.setAttribute('d', `M ${from.x} ${from.y} C ${from.x + span*.50} ${from.y+offset}, ${hub.x - span*.41} ${hub.y+offset*.38}, ${hub.x} ${hub.y}`);
    }
    const d = `M ${hub.x} ${hub.y} L ${end.x} ${end.y}`;
    trunk.forEach(path => path.setAttribute('d', d));
  }
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(graph);
  else addEventListener('resize',measure);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => root.classList.toggle('is-flow-visible',entry.isIntersecting),{threshold:.12}).observe(root);
  } else {
    root.classList.add('is-flow-visible');
  }
  measure();
  if (document.fonts) document.fonts.ready.then(measure);
})();
