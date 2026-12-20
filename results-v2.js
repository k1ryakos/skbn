(() => {
  const root = document.getElementById('skb-results');
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = 'true';
  const grid = root.querySelector('.skb-results-grid');
  const islands = [...grid.querySelectorAll('.skb-r-island')];
  const route = grid.querySelector('.skb-r-route');
  const lines = [...route.querySelectorAll('i')];
  const mobile = matchMedia('(max-width:680px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  let frame = 0;
  const clamp = value => Math.max(0, Math.min(1, value));

  function straight(from, to) {
    return { type: 'line', from, to, length: Math.hypot(to.x-from.x,to.y-from.y) };
  }
  function bend(type, center, radius, angle, direction = 1) {
    return { type, center, radius, angle, direction, length: radius * Math.PI / 2 };
  }
  function pacedDistance(progress, checkpoints, total) {
    const holds = checkpoints.map(({island}) => island.dataset.industry === 'banks' ? .22 : .105);
    const movement = 1 - holds.reduce((sum, hold) => sum + hold, 0);
    let elapsed = 0;
    for (let i = 0; i < checkpoints.length; i++) {
      const stop = checkpoints[i].distance;
      if (progress <= elapsed + holds[i]) return stop;
      elapsed += holds[i];
      if (i === checkpoints.length - 1) return total;
      const next = checkpoints[i+1].distance;
      const duration = movement * (next-stop) / total;
      if (progress <= elapsed+duration) {
        const t = clamp((progress-elapsed)/duration);
        return stop+(next-stop)*t*t*(3-2*t);
      }
      elapsed += duration;
    }
    return total;
  }

  function updateRoute() {
    frame = 0;
    if (!grid.offsetWidth || islands.length !== 4) return;
    const vertical = mobile.matches;
    const points = islands.map(island => ({
      x: vertical ? island.offsetLeft - 20 : island.offsetLeft + island.offsetWidth / 2,
      y: vertical ? island.offsetTop + 28 : island.offsetTop - 48,
      island
    }));
    const [a,b,c,d] = points;
    const side = grid.offsetWidth-8;
    const outsideRadius = Math.max(0,Math.min(36,(d.y-b.y)/2,side-Math.max(b.x,d.x)));
    const endRadius = vertical ? 18 : 27;
    // Rounded endpoints and turns follow the same quarter-circle geometry as the visible dashed borders.
    const segments = vertical ? [
      bend('top-left',{x:a.x+endRadius,y:a.y+endRadius},endRadius,-Math.PI/2,-1),
      straight({x:a.x,y:a.y+endRadius},{x:d.x,y:d.y-endRadius}),
      bend('bottom-left',{x:d.x+endRadius,y:d.y-endRadius},endRadius,Math.PI,-1)
    ] : [
      bend('top-left',{x:a.x+endRadius,y:a.y+endRadius},endRadius,Math.PI),
      straight({x:a.x+endRadius,y:a.y},{x:side-outsideRadius,y:b.y}),
      bend('top',{x:side-outsideRadius,y:b.y+outsideRadius},outsideRadius,-Math.PI/2),
      straight({x:side,y:b.y+outsideRadius},{x:side,y:d.y-outsideRadius}),
      bend('bottom',{x:side-outsideRadius,y:d.y-outsideRadius},outsideRadius,0),
      straight({x:side-outsideRadius,y:d.y},{x:c.x+endRadius,y:c.y}),
      bend('top-left',{x:c.x+endRadius,y:c.y+endRadius},endRadius,-Math.PI/2,-1)
    ];
    let total = 0;
    for (const segment of segments) {
      segment.start = total;
      total += segment.length;
    }
    if (!total) return;
    const firstBend = segments[0].length;
    const lastBend = segments[segments.length-1].length;
    const checkpoints = vertical ? [
      {island:a.island,distance:0},
      {island:b.island,distance:firstBend+b.y-a.y-endRadius},
      {island:c.island,distance:firstBend+c.y-a.y-endRadius},
      {island:d.island,distance:total}
    ] : [
      {island:a.island,distance:0},
      {island:b.island,distance:firstBend+b.x-a.x-endRadius},
      {island:d.island,distance:total-lastBend-(d.x-c.x-endRadius)},
      {island:c.island,distance:total}
    ];
    lines.forEach((line,i) => {
      const segment = segments[i];
      line.hidden = !segment;
      if (!segment) return;
      for (const type of ['top','bottom','top-left','bottom-left']) line.classList.toggle(`skb-r-bend-${type}`,segment.type===type);
      if (segment.type==='line') {
        const {from,to,length}=segment;
        line.style.left=`${from.x}px`;
        line.style.top=`${from.y}px`;
        line.style.width=`${length}px`;
        line.style.height='0px';
        line.style.transform=`rotate(${Math.atan2(to.y-from.y,to.x-from.x)}rad)`;
      } else {
        const {center,radius,type}=segment;
        line.style.left=`${type.endsWith('-left')?center.x-radius:center.x}px`;
        line.style.top=`${type.startsWith('top')?center.y-radius:center.y}px`;
        line.style.width=`${radius}px`;
        line.style.height=`${radius}px`;
        line.style.transform='none';
      }
    });
    const bounds = grid.getBoundingClientRect();
    const viewport = window.innerHeight;
    const progress = vertical
      ? clamp((viewport*.68-bounds.top-a.y)/Math.max(1,d.y-a.y))
      : clamp((viewport*.80-bounds.top)/Math.max(1,bounds.height+viewport*.05));
    const distance = reduced.matches ? 0 : pacedDistance(progress,checkpoints,total);
    const segment = segments.find(item => distance <= item.start+item.length) || segments[segments.length-1];
    const t = segment.length ? clamp((distance-segment.start)/segment.length) : 0;
    let x,y;
    if (segment.type==='line') {
      x=segment.from.x+(segment.to.x-segment.from.x)*t;
      y=segment.from.y+(segment.to.y-segment.from.y)*t;
    } else {
      const angle=segment.angle+segment.direction*t*Math.PI/2;
      x=segment.center.x+Math.cos(angle)*segment.radius;
      y=segment.center.y+Math.sin(angle)*segment.radius;
    }
    let nearest=checkpoints[0];
    for (const checkpoint of checkpoints) {
      if (Math.abs(checkpoint.distance-distance)<Math.abs(nearest.distance-distance)) nearest=checkpoint;
      checkpoint.island.classList.toggle('is-route-passed',reduced.matches || checkpoint.distance<=distance+7);
    }
    islands.forEach(island => island.classList.toggle('is-route-current',!reduced.matches && island===nearest.island));
    route.style.setProperty('--route-x',`${x}px`);
    route.style.setProperty('--route-y',`${y}px`);
    grid.classList.add('is-route-ready');
  }
  function scheduleRoute() {
    if (!frame) frame = requestAnimationFrame(updateRoute);
  }
  addEventListener('scroll',scheduleRoute,{passive:true});
  addEventListener('resize',scheduleRoute,{passive:true});
  reduced.addEventListener('change',scheduleRoute);
  if ('ResizeObserver' in window) new ResizeObserver(scheduleRoute).observe(grid);
  scheduleRoute();
})();
