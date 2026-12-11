(() => {
  'use strict';
  const scroller = document.querySelector('.timeline-scroll');
  const ridge = scroller.querySelector('.ridge');
  const scene = scroller.querySelector('.skier-scene');
  const pose = scene.querySelector('.skier-pose');
  const rider = scene.querySelector('.skier-rider');
  const scarf = scene.querySelector('.skier-scarf');
  const flakes = [...scene.querySelector('.skier-spray').children];
  const gaps = scroller.querySelector('.skier-year-gaps');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glide = 7600, rest = 3000, runOut = 80;
  const degrees = 180 / Math.PI;
  let length = 0, left = 0, right = 0;
  let elapsed = 0, started = null, frame = 0, timer = 0;
  let onScreen = false;

  // The ridge runs left-to-right. Locate a scroller edge by arc length once per scroll.
  function distanceAtX(x) {
    if (x <= ridge.getPointAtLength(0).x) return 0;
    if (x >= ridge.getPointAtLength(length).x) return length;
    let low = 0, high = length;
    while (high - low > .15) {
      const mid = (low + high) / 2;
      if (ridge.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }
  function fitWindow() {
    if (!length) return;
    left = distanceAtX(scroller.scrollLeft);
    right = distanceAtX(scroller.scrollLeft + scroller.clientWidth);
  }
  function measure() {
    length = ridge.getTotalLength();
    fitWindow();
    // Keep a paper margin around the year numerals even when the skier passes behind.
    gaps.replaceChildren(...[...scroller.querySelectorAll('.years text')].map(year => {
      const box = year.getBBox();
      const cutout = document.createElementNS(ridge.namespaceURI, 'rect');
      cutout.setAttribute('x', box.x - 1);
      cutout.setAttribute('y', box.y - 1);
      cutout.setAttribute('width', box.width + 2);
      cutout.setAttribute('height', box.height + 2);
      return cutout;
    }));
    syncPlayback();
  }

  function paint(progress, direction, time) {
    const travel = (right - left + 2 * runOut) * progress - runOut;
    const distance = direction === 1 ? left + travel : right - travel;
    const at = Math.max(0, Math.min(length, distance));
    const point = ridge.getPointAtLength(at);
    const before = ridge.getPointAtLength(Math.max(0, at - 4));
    const after = ridge.getPointAtLength(Math.min(length, at + 4));
    const angle = Math.atan2(after.y - before.y, after.x - before.x);
    // Continue on the endpoint tangent outside the ink. The little hop settles at entry.
    const extra = distance - at;
    const landing = Math.max(0, Math.min(1, (travel + 16) / 53));
    const x = point.x + extra * Math.cos(angle);
    const y = point.y + extra * Math.sin(angle) - 7 * Math.sin(Math.PI * landing) ** 2;
    pose.setAttribute('transform', `translate(${x} ${y}) rotate(${angle * degrees}) scale(${direction} 1)`);
    rider.setAttribute('transform', `rotate(${-angle * degrees * direction * .32} 0 -1)`);
    scarf.setAttribute('transform', `rotate(${4 * Math.sin(time / 155)} 1 -22)`);

    const downhill = Math.max(0, direction * Math.sin(angle));
    const bend = Math.abs(after.y + before.y - 2 * point.y);
    const lift = Math.min(1, downhill + bend / 2);
    flakes.forEach((flake, i) => {
      const age = (time / 540 + i / flakes.length) % 1;
      const arc = Math.sin(Math.PI * age);
      flake.setAttribute('cx', -7 - age * (8 + 5 * lift + i));
      flake.setAttribute('cy', -.8 - arc * (2 + 3 * lift + i / 2));
      flake.setAttribute('opacity', arc * (.2 + .55 * lift));
    });
  }

  function tick(now) {
    const time = elapsed + Math.max(0, now - started);
    const pass = Math.floor(time / (glide + rest));
    const phase = time - pass * (glide + rest);
    if (phase >= glide) {
      scene.setAttribute('visibility', 'hidden');
      timer = setTimeout(() => { frame = requestAnimationFrame(tick); }, glide + rest - phase);
      return;
    }
    paint(phase / glide, pass % 2 === 0 ? 1 : -1, phase);
    scene.setAttribute('visibility', 'visible');
    frame = requestAnimationFrame(tick);
  }
  function syncPlayback() {
    const play = onScreen && !document.hidden && !reduced.matches && length > 0;
    if (play === (started !== null)) return;
    if (play) {
      started = performance.now();
      frame = requestAnimationFrame(tick);
    } else {
      elapsed += performance.now() - started;
      started = null;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      scene.setAttribute('visibility', 'hidden');
    }
  }

  new MutationObserver(measure).observe(ridge, {attributes: true, attributeFilter: ['d']});
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    syncPlayback();
  }).observe(scroller);
  scroller.addEventListener('scroll', fitWindow, {passive: true});
  reduced.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  measure();
})();
