/* A little marginal illustration, measured against the article from its heading
   to its last line. All distances in the rail are in the drawing's own units. */
(() => {
  'use strict';
  const article = document.querySelector('[data-reading-article]');
  if (!article) return;

  const wool = `<g stroke="#784e3e" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
    <path fill="#c69477" d="M-.7-15.5C8.5-16.2 15.1-9 15.4-.8c.7 8.8-6.1 16.4-14.4 16.5-9.2.3-16.1-5.8-16.6-14.2C-16.7-7.3-10.4-14.9-.7-15.5Z"/>
    <g fill="none">
      <path d="M-13.8-6.1C-5.2-6 2.7-9.6 6.7-13.5M-15-2.7C-6.4-2.1 4.1-6.3 9.6-11.6M-14.3 1.2C-6 1.8 6.4-3 11.9-9"/>
      <path d="M-11.9 7.8C-5.1 5.2 2.4 7.4 8.1 12.5M-9.8 11C-5.8 9.4-.2 10.1 4.7 14.5M-5.9 14.2c2.6-.7 5.3-.3 7.3 1"/>
      <path d="M-3.1 1.3C.6 6.4 6.9 9 12.1 8.6M.6-.4C4.8 4.4 9.8 6 14.1 5.4M4.6-2.5c2.5 3.2 6.1 4.8 10.1 4.5M8.2-4.9c2.1 2.4 4.2 3.4 6.8 3.4"/>
    </g></g>`;
  const cat = `<g data-cat fill="#f3ead9" stroke="#674f40" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">
    <g data-tail><path d="M69 62c13 3 19-4 17-11-1.6-6.5-6-10.7-3.9-16.5.8-2.2 3.4-2.7 4.4-1.1.7 1.1-.1 2.6.1 4.1.6 4.6 6 9.6 6.4 16 .8 10.5-9.2 18.1-25.3 14.1"/></g>
    <path d="M49 32c5 .4 12.1 2.9 16.5 8.3 7.4 9.2 2.9 14 9.7 21.9 3.2 3.8 1.4 8-2.6 9.3-6.6 2.4-14.8 1.4-21.4.4-4.6 1.3-10.2.6-11.9-.9-1.6-1.8 1-3.9 5-4.8-2.1-6.7-3.1-11.1-4.8-15.2-2.4-5.1-2.5-12.5.3-16.4Z"/>
    <path fill="none" d="M61.6 55.8c-5.8-1.6-11 3.6-9.9 9.7.6 3.1 2.1 4.9 4.2 6M43.4 70.7l1.8-1.1m2.8 2.1 1-1.2M59.5 44.3l3.2 1.7m-1.5 1.2 3.2 1.7" opacity=".7"/>
    <g data-head>
      <path d="M31.8 25.2c.2-3.6.9-7.3 2.2-10.1l-.5-9.3c0-1.4.8-1.6 1.8-.9l8 6.2c2.4-.8 4.9-.8 7.3-.2l6.9-6.1c1-.7 1.8-.4 1.7 1l-.9 11c2.4 3.2 3.3 7.3 2.5 10.9-1.1 5.2-6.5 9.9-13.7 10.1-6.9.4-12.4-2.3-14.2-6l-3.5-1.6 2.4-2.2Z"/>
      <path d="m35.8 10.2 2.6 3.7m16.6-.4 2-4.1" fill="none" stroke="#af9279" stroke-width="1.3"/>
      <g data-eyes fill="none" stroke-width="1.5"><path d="M33.6 23.1q1.6 1.4 3.3.2M41 23.1q2.2 1.7 4.4-.1"/></g>
      <path fill="#775343" stroke="none" d="m33 26.4 3.4.2-1.9 2Z"/>
      <path fill="none" stroke-width=".92" d="m34.6 28.7.1 1.1q1.2 1.4 2.7.2m-5.4-2.1-6-1.5m6.3 3.8-6.2 1.3m13-3.6 6.1-1.2m-5.6 3.3 5.3.9"/>
    </g>
    <g data-paw><path d="M45 51c-.5 3.9-3.7 7-7.7 8.7-3.3.2-6 1.8-5.5 4.1.6 1.7 4.9 2.1 8 .7 3.3-1.6 7.8-4.3 10.6-8.3"/><path fill="none" stroke-width=".8" d="m34.4 63.8 1.2-1.1m1.3 1.7 1.2-1.2"/></g>
  </g>`;
  const rail = document.createElement('aside');
  rail.className = 'thread-rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true" preserveAspectRatio="none">
    <path data-thread fill="none" stroke="#a77c63" stroke-width="1.25" stroke-linecap="round"/>
    <g data-ball>${wool}</g>${cat}</svg>`;
  const flight = document.createElement('div');
  flight.className = 'yarn-flight';
  flight.setAttribute('aria-hidden', 'true');
  flight.hidden = true;
  flight.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" focusable="false" aria-hidden="true" viewBox="-18 -18 36 36">${wool}</svg>`;
  document.body.append(rail, flight);
  const scene = rail.firstElementChild, rollingBall = flight.firstElementChild;
  const part = name => scene.querySelector('[data-' + name + ']');
  const thread = part('thread'), ball = part('ball'), kitten = part('cat');
  const head = part('head'), eyes = part('eyes'), paw = part('paw'), tail = part('tail');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = value => Math.max(0, Math.min(1, value));
  const contact = 770, duration = 3650;
  let state = 'reading', elapsed = 0, last = null, frame = 0, needsMeasure = true;
  let start, end, bounds, unit, height;

  function measure() {
    const rect = article.getBoundingClientRect();
    start = window.scrollY + rect.top;
    end = window.scrollY + rect.bottom;
    bounds = rail.getBoundingClientRect();
    unit = bounds.width / 100;
    height = bounds.height / unit;
    scene.setAttribute('viewBox', '0 0 100 ' + height);
    needsMeasure = false;
  }
  function readingProgress() {
    const viewport = window.visualViewport;
    const top = window.scrollY + (viewport?.offsetTop || 0);
    const visible = viewport?.height || document.documentElement.clientHeight;
    if (top + visible >= end - .75) return 1;
    return clamp((top - start) / Math.max(1, end - start - visible));
  }
  function draw(p) {
    const radius = 8 + 8 * p, centreY = height - radius - 1;
    const anchorX = 18 + .87 * radius, anchorY = centreY - .49 * radius;
    const catY = 3 + (anchorY - 64 - 3) * p;
    const fromY = catY + 64, length = anchorY - fromY;
    const wiggle = Math.min(4, Math.max(0, length) / 18);
    kitten.setAttribute('transform', 'translate(0 ' + catY + ')');
    ball.setAttribute('transform', `translate(18 ${centreY}) scale(${radius / 16})`);
    thread.setAttribute('d', `M32 ${fromY} C${32+wiggle} ${fromY+length*.28} ${anchorX-wiggle} ${fromY+length*.68} ${anchorX} ${anchorY}`);
    thread.style.visibility = p === 1 ? 'hidden' : 'visible';

    let pawAngle = 0, drawBack = 0, headAngle = 0, tailAngle = 0, eyeHeight = 1;
    if (!motion.matches) {
      if (state === 'reading') {
        const phase = p * Math.PI * 24;
        pawAngle = 4 * Math.sin(phase);
        tailAngle = 5 * Math.sin(phase * .5);
        headAngle = 2 * Math.sin(phase * .25);
        eyeHeight = 1 - .8 * Math.pow(Math.max(0,Math.sin(phase * .27)), 65);
      } else {
        const lift = Math.sin(Math.PI * clamp((elapsed - 240) / (contact - 240)));
        const follow = Math.sin(Math.PI * clamp((elapsed - contact) / 400));
        drawBack = 10 * lift;
        pawAngle = 30 * lift + 12 * follow;
        headAngle = -7 * clamp(elapsed / 300) + 10 * clamp((elapsed - contact) / 750);
        tailAngle = 6 * Math.sin(Math.PI * clamp(elapsed / 1450));
      }
    }
    head.setAttribute('transform', `rotate(${headAngle} 49 34)`);
    paw.setAttribute('transform', `translate(${drawBack} 0) rotate(${pawAngle} 46 53)`);
    tail.setAttribute('transform', `rotate(${tailAngle} 72 64)`);
    eyes.setAttribute('transform', `translate(0 23) scale(1 ${eyeHeight}) translate(0 -23)`);

    const departed = state === 'rolling' || state === 'complete';
    ball.style.visibility = departed ? 'hidden' : 'visible';
    flight.hidden = state !== 'rolling';
    if (state === 'rolling') {
      const t = clamp((elapsed - contact) / (duration - contact));
      const x = bounds.left + 18 * unit, y = bounds.top + centreY * unit;
      const travel = (x + 20 * unit + 2) * (1 - Math.pow(1 - t, 1.46));
      const size = 36 * unit, angle = -travel / (16 * unit);
      rollingBall.style.width = rollingBall.style.height = size + 'px';
      rollingBall.style.transform = `translate(${x-size/2-travel}px,${y-size/2}px) rotate(${angle}rad)`;
    }
  }
  function render(now) {
    frame = 0;
    if (document.hidden) return;
    if (needsMeasure) measure();
    const p = readingProgress();
    if (p < .95 || motion.matches) {
      state = 'reading'; elapsed = 0; last = null;
    } else if (p === 1 && state === 'reading') {
      state = 'arrived'; elapsed = 0; last = now;
    }
    if (state !== 'reading' && state !== 'complete') {
      elapsed += last === null ? 0 : now - last;
      last = now;
      state = elapsed >= duration ? 'complete' : elapsed >= contact ? 'rolling' : elapsed >= 240 ? 'swipe' : 'arrived';
    }
    rail.dataset.state = state;
    draw(state === 'reading' ? p : 1);
    if (state !== 'reading' && state !== 'complete') schedule();
  }
  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function remeasure() { needsMeasure = true; schedule(); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', remeasure);
  window.addEventListener('pageshow', remeasure);
  window.visualViewport?.addEventListener('resize', remeasure);
  window.visualViewport?.addEventListener('scroll', schedule);
  motion.addEventListener('change', schedule);
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(remeasure);
    observer.observe(article);
    observer.observe(rail);
  }
  document.addEventListener('visibilitychange', () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; last = null;
    if (!document.hidden) remeasure();
  });
  schedule();
})();

// An article built with the shared reader also gets one pageview if its head omits the standard tag.
if (!document.querySelector('script[data-goatcounter]')) {
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://gc.zgo.at/count.js';
  script.dataset.goatcounter = 'https://xiaqi.goatcounter.com/count';
  script.dataset.goatcounterSettings = '{"no_events":true}';
  document.head.appendChild(script);
}
