/* Static ink-wash dividers. Each SVG owns its definitions and random seed. */
(() => {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const shapes = {
    deer: [
      'M-.85-5.8C-2.2-5.1-3.85-2.4-4.1.9C-4.35 3.5-3.45 5.55-2 5.3C-.65 5.05-.55 3.45-.65 1.65C-.8-.7-.35-3.9-.85-5.8ZM.9-5.35C.4-3.35.8-.45.75 1.8C.7 3.8 1.15 5.6 2.5 5.25C4.1 4.85 4.15 2.85 3.8.65C3.45-2.25 2.15-4.8.9-5.35Z',
      'M-1.05-5.65C-2.65-4.65-3.7-1.55-3.9.85C-4.15 3.15-3.3 5.45-1.95 5.1C-.75 4.9-.5 3.15-.7 1.2C-.9-.65-.45-3.9-1.05-5.65ZM1.15-5.9C.6-3.95.8-1.7.65.65C.5 2.65.85 5.2 2.2 5.45C3.65 5.6 4.35 3.25 4.05 1.1C3.7-1.7 2.6-4.65 1.15-5.9Z',
      'M-.75-5.5C-2.25-4.75-3.55-2.15-3.95.3C-4.3 2.65-3.75 5.1-2.35 5.4C-.95 5.65-.55 3.45-.65 1.4C-.8-.9-.25-3.65-.75-5.5ZM1-5.7C.55-3.9.9-1.85.8.2C.65 2.7.8 4.9 2.15 5.1C3.6 5.3 4.05 3.35 3.85 1.1C3.55-1.7 2.35-4.55 1-5.7Z'
    ],
    cat: [
      'M-2.5.2C-3.1 1-4.15 2.35-3.8 3.8C-3.55 5.15-2.2 5.45-.95 4.95C-.25 4.65.2 5.35 1.15 5.2C2.3 5.05 3.8 5.15 3.95 3.65C4.05 2.3 2.85 1.35 2.1.45C1.05-.85-1.35-1-2.5.2ZM-5.35-2.55C-6.15-1.95-5.6.1-4.6.5C-3.55.75-3.3-.45-3.7-1.65C-4-2.6-4.7-3-5.35-2.55ZM-2.6-5.15C-3.55-4.75-3.35-2.5-2.35-2.1C-1.3-1.8-.9-3.05-1.2-4.2C-1.4-5.15-2-5.5-2.6-5.15ZM.65-5.5C-.4-5.2-.45-3.1.4-2.5C1.4-1.95 2.15-3.05 1.95-4.35C1.85-5.2 1.3-5.7.65-5.5ZM4-3.3C3-3.55 2.3-2.1 2.65-.9C3 .2 4.05-.05 4.75-1C5.45-2.05 5-3.05 4-3.3Z',
      'M-2.1.15C-2.85 1-4.1 2.2-3.75 3.75C-3.45 5.2-2.05 5.1-1 4.85C-.2 4.6.3 5.45 1.35 5.3C2.65 5.1 3.65 4.8 3.7 3.6C3.75 2.35 2.75 1.4 1.8.3C.85-.8-1.15-1-2.1.15ZM-5.2-2.3C-6-1.55-5.35.25-4.3.45C-3.25.65-3.3-.9-3.7-1.65C-4.1-2.55-4.6-2.8-5.2-2.3ZM-2.5-5.35C-3.45-5.15-3.55-3.15-2.7-2.45C-1.65-1.8-1-2.85-1.2-4.1C-1.3-5-1.85-5.55-2.5-5.35ZM.85-5.45C-.15-5.25-.35-3.35.35-2.55C1.1-1.8 2.15-2.9 2.1-4.15C2.05-5.1 1.45-5.6.85-5.45ZM4.2-3.15C3.2-3.55 2.65-2.25 2.75-1.15C2.9.05 3.95.25 4.75-.8C5.4-1.7 5.1-2.75 4.2-3.15Z',
      'M-2.35.55C-3.2 1.5-4 2.6-3.55 3.85C-3.2 4.95-2 5.35-.85 4.95C-.05 4.7.55 5.25 1.35 5.1C2.65 4.95 3.85 4.9 3.9 3.45C3.85 2.15 2.55 1.4 1.75.25C.85-.95-1.35-.65-2.35.55ZM-5.1-2.7C-6-2.1-5.65-.3-4.65.15C-3.65.6-3.2-.5-3.6-1.65C-3.95-2.55-4.55-3-5.1-2.7ZM-2.35-5.4C-3.4-5.05-3.3-3.15-2.6-2.45C-1.6-1.8-.85-3-.95-4.15C-1.1-5.2-1.8-5.65-2.35-5.4ZM1.1-5.2C.1-5.1-.35-3.25.45-2.5C1.25-1.8 2.25-2.85 2.2-4.05C2.1-4.85 1.75-5.35 1.1-5.2ZM4.1-3C3.15-3.25 2.45-1.65 2.85-.6C3.3.45 4.4-.1 4.95-1.1C5.45-2.1 4.95-2.8 4.1-3Z'
    ]
  };
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function element(tag, attributes = {}) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    return node;
  }
  document.querySelectorAll('svg[data-footprint-trail]').forEach((svg, index) => {
    const species = svg.dataset.footprintTrail;
    if (!shapes[species]) return;
    const id = `woodland-${species}-${index}`;
    const seed = species === 'deer' ? 4619 : 8209;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.style.pointerEvents = 'none';
    const defs = element('defs');
    // Off-centre washes leave a few darker absorbed edges without an outline.
    const palettes = [
      ['#D5C1A3', '#AC8966', '#79543A'],
      ['#C2A586', '#987052', '#79543A'],
      ['#D5C1A3', '#C2A586', '#987052']
    ];
    palettes.forEach((colors, i) => {
      const gradient = element('radialGradient', {
        id: `${id}-wash-${i}`, cx: `${36 + i * 10}%`, cy: `${32 + i * 9}%`,
        r: '74%', fx: `${29 + i * 8}%`, fy: '29%'
      });
      colors.forEach((color, j) => gradient.append(element('stop', {
        offset: ['0%', '67%', '100%'][j], 'stop-color': color
      })));
      defs.append(gradient);
    });
    const filter = element('filter', {
      id: `${id}-paper`, x: '-15%', y: '-15%', width: '130%', height: '130%',
      'color-interpolation-filters': 'sRGB'
    });
    filter.innerHTML = `
      <feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="2" seed="${seed}" result="grain"/>
      <feDisplacementMap in="SourceGraphic" in2="grain" scale=".22" xChannelSelector="R" yChannelSelector="G" result="edge"/>
      <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .12 .12 .12 0 .64" result="density"/>
      <feComposite in="edge" in2="density" operator="in"/>
      <feGaussianBlur stdDeviation=".075"/>`;
    defs.append(filter);
    shapes[species].forEach((path, i) => {
      const symbol = element('symbol', {id: `${id}-print-${i}`, viewBox: '-6 -6 12 12', overflow: 'visible'});
      symbol.append(element('path', {d: path}));
      defs.append(symbol);
    });
    const trail = element('g');
    svg.replaceChildren(defs, trail);
    let lastWidth = -1;
    function render() {
      const width = svg.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;
      svg.setAttribute('viewBox', `0 0 ${width} 32`);
      const rand = random(seed);
      const prints = document.createDocumentFragment();
      let x = 16 + rand() * 12;
      let step = 0;
      while (x < width - 12) {
        const side = step % 2 ? -1 : 1;
        const y = 16 + side * (1.8 + rand() * .8) + Math.sin(x / 137) * .9 + (rand() - .5) * .8;
        const rotation = 90 + (rand() - .5) * 24;
        const scale = .85 + rand() * .3;
        const size = (species === 'deer' ? 11 : 12.5) * scale;
        const edge = Math.min(1, x / 80, (width - x) / 80);
        const opacity = (.24 + rand() * .19) * (.58 + edge * .42);
        const variant = Math.floor(rand() * 3);
        const wash = Math.floor(rand() * 3);
        const mark = element('g', {
          transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rotation.toFixed(2)}) scale(${(size / 12).toFixed(3)})`,
          opacity: opacity.toFixed(3), filter: `url(#${id}-paper)`
        });
        mark.append(element('use', {
          href: `#${id}-print-${variant}`, x: -6, y: -6, width: 12, height: 12,
          transform: `scale(${side} 1)`, fill: `url(#${id}-wash-${wash})`
        }));
        prints.append(mark);
        const rhythm = rand();
        x += rhythm < .14 ? 74 + rand() * 14 : rhythm > .8 ? 29 + rand() * 9 : 42 + rand() * 24;
        step++;
      }
      trail.replaceChildren(prints);
    }
    render();
    // Container observation also catches layout/language changes, without polling.
    if ('ResizeObserver' in window) new ResizeObserver(render).observe(svg);
    else window.addEventListener('resize', render, {passive: true});
  });
})();
