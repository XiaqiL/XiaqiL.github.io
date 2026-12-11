(() => {
  'use strict';
  const scale = { start: '2022-10', breakpoint: '2025-01', earlyShare: 0.40 };
  const page = document.querySelector('.chronology');
  const scroller = page.querySelector('.timeline-scroll');
  const plot = page.querySelector('.plot');
  const svg = plot.querySelector('.landscape');
  const ridge = svg.querySelector('.ridge');
  const years = svg.querySelector('.years');
  const connections = svg.querySelector('.connections');
  const tip = document.querySelector('.annotation');
  const yearNote = document.querySelector('.scale-note');
  const start = monthStart(scale.start);
  const split = monthStart(scale.breakpoint);
  const entries = Array.from(plot.querySelectorAll('li'), item => ({
    item, button: item.querySelector('button'), detail: item.querySelector('.detail'),
    start: monthStart(item.querySelector('time').dateTime),
    upper: Boolean(item.closest('.education'))
  }));
  function monthStart(isoMonth) { return Date.parse(isoMonth + '-01T00:00:00Z'); }
  function position(date, end) {
    return date <= split
      ? scale.earlyShare * (date - start) / (split - start)
      : scale.earlyShare + (1 - scale.earlyShare) * (date - split) / (end - split);
  }
  function wave(x) { return Math.sin(2 * Math.PI * (6 * x - 2 * x * x)); }
  function clamp(n, low, high) { return Math.max(low, Math.min(high, n)); }
  function element(tag, attributes) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }
  let active = null;
  let pinned = false;
  let dismissTimer;
  function close() {
    clearTimeout(dismissTimer);
    if (!active) return;
    active.button.removeAttribute('data-open');
    active.button.setAttribute('aria-expanded', 'false');
    active.node.removeAttribute('data-open');
    active = null;
    pinned = false;
    tip.removeAttribute('data-open');
  }
  function placeTip() {
    if (!active) return;
    const label = active.button.getBoundingClientRect();
    const region = scroller.getBoundingClientRect();
    const target = active.node.getBoundingClientRect();
    if ((label.right < region.left && target.right < region.left) ||
        (label.left > region.right && target.left > region.right) ||
        region.bottom < 0 || region.top > innerHeight) { close(); return; }
    const width = tip.offsetWidth, height = tip.offsetHeight;
    const above = label.top - height - 8;
    const below = label.bottom + 8;
    const preferAbove = active.upper ? above >= 8 : below + height > innerHeight - 8;
    tip.style.top = clamp(preferAbove ? above : below, 8, innerHeight - height - 8) + 'px';
    tip.style.left = clamp(label.left + (label.width - width) / 2, 8, innerWidth - width - 8) + 'px';
  }
  function reveal(entry) {
    clearTimeout(dismissTimer);
    if (active !== entry) close();
    active = entry;
    entry.button.setAttribute('data-open', '');
    entry.button.setAttribute('aria-expanded', 'true');
    entry.node.setAttribute('data-open', '');
    tip.textContent = entry.detail.textContent;
    tip.lang = entry.detail.lang;
    tip.setAttribute('data-open', '');
    placeTip();
  }
  function later() {
    clearTimeout(dismissTimer);
    if (!pinned) dismissTimer = setTimeout(close, 150);
  }
  function bindTarget(target, entry) {
    target.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') reveal(entry);
    });
    target.addEventListener('pointerleave', later);
    target.addEventListener('click', () => {
      if (active === entry && pinned) { close(); return; }
      reveal(entry);
      pinned = true;
    });
  }
  for (const entry of entries) {
    const leader = element('path', { class: 'leader' });
    const node = element('g', { class: 'node-target' });
    node.append(element('circle', { r: 12, fill: 'transparent' }),
      element('circle', { r: 4.7, class: entry.upper ? 'dot' : 'dot experience-dot' }));
    connections.append(leader, node);
    Object.assign(entry, { leader, node });
    entry.button.disabled = false;
    entry.button.setAttribute('aria-expanded', 'false');
    bindTarget(entry.button, entry);
    bindTarget(node, entry);
    entry.button.addEventListener('focus', () => reveal(entry));
    entry.button.addEventListener('blur', () => { if (entry === active) close(); });
  }
  tip.addEventListener('pointerenter', () => clearTimeout(dismissTimer));
  tip.addEventListener('pointerleave', later);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('.plot button, .node-target, .annotation')) close();
  });
  document.addEventListener('scroll', placeTip, { capture: true, passive: true });

  // Preserve chronological ordering within each lane. Only labels move to make room.
  function layOutLane(lane, width, inset, gap, baseline, amplitude) {
    let edge = inset;
    for (const e of lane) {
      e.left = Math.max(edge, e.x - e.width / 2);
      edge = e.left + e.width + gap;
    }
    edge = width - inset;
    for (const e of [...lane].reverse()) {
      e.left = Math.min(e.left, edge - e.width);
      edge = e.left - gap;
      e.item.style.left = e.left + 'px';
      const attach = clamp(e.x, e.left + 10, e.left + e.width - 10);
      const direction = e.upper ? -1 : 1;
      const bend = baseline + direction * (amplitude + 12);
      const labelEdge = e.upper ? e.item.offsetTop + e.item.offsetHeight + 5 : e.item.offsetTop - 5;
      e.leader.setAttribute('d', 'M' + e.x + ' ' + e.y + ' V' + bend +
        ' L' + attach + ' ' + (labelEdge - direction * 10) + ' V' + labelEdge);
    }
  }
  const lanes = [true, false].map(upper => entries.filter(e => e.upper === upper).sort((a,b) => a.start-b.start));
  function draw() {
    const inset = 19, gap = 22;
    entries.forEach(e => { e.width = Math.ceil(e.button.getBoundingClientRect().width); });
    const laneWidths = lanes.map(lane => lane.reduce((sum,e) => sum + e.width, 0) + (lane.length - 1) * gap);
    plot.style.setProperty('--labels-width', (2 * inset + Math.max(...laneWidths)) + 'px');
    const width = plot.clientWidth, span = width - 2 * inset;
    const baseline = 199, amplitude = innerWidth <= 660 ? 18 : 24;
    const end = Math.max(Date.now(), split + 1, ...entries.map(e => e.start));
    const xAt = t => inset + position(t, end) * span;
    const yAt = x => baseline - amplitude * wave((x - inset) / span);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + plot.clientHeight);
    const samples = new Set([inset, width - inset]);
    for (let x = inset; x < width - inset; x += 2) samples.add(x);
    for (const e of entries) {
      e.x = xAt(e.start);
      e.y = yAt(e.x);
      samples.add(e.x);
      e.node.setAttribute('transform', 'translate(' + e.x + ' ' + e.y + ')');
    }
    ridge.setAttribute('d', Array.from(samples).sort((a,b) => a-b).map((x,i) =>
      (i === 0 ? 'M' : 'L') + x.toFixed(3) + ' ' + yAt(x).toFixed(3)).join(' '));
    lanes.forEach(lane => layOutLane(lane, width, inset, gap, baseline, amplitude));

    years.replaceChildren();
    const firstYear = new Date(start).getUTCFullYear(), lastYear = new Date(end).getUTCFullYear();
    for (let year = firstYear; year <= lastYear; year++) {
      const first = year === firstYear;
      const x = xAt(first ? start : Date.UTC(year, 0, 1));
      // Put each year on the opposite side of nearby education/experience stems.
      const below = entries.some(e => e.upper && Math.abs(e.x - x) < 38);
      const samples = [-16, -8, 0, 8, 16].map(dx => yAt(clamp(x + dx, inset, width - inset)));
      const y = below ? Math.max(...samples) + 17 : Math.min(...samples) - 9;
      const label = element('text', { x, y, 'text-anchor': first ? 'start' : 'middle' });
      label.textContent = year;
      years.append(label);
    }
    placeTip();
  }
  const languageGroup = document.querySelector('.languages');
  const labels = [...document.querySelectorAll('[data-fr]')];
  labels.forEach(label => { label.dataset.en = label.textContent; });
  const dates = [...plot.querySelectorAll('time')];
  dates.forEach(date => { date.dataset.en = date.textContent; });
  const frenchDate = new Intl.DateTimeFormat('fr', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  function setLanguage(code) {
    const fr = code === 'fr';
    document.documentElement.lang = fr ? 'fr' : 'en';
    labels.forEach(label => { label.textContent = fr ? label.dataset.fr : label.dataset.en; });
    dates.forEach(date => { date.textContent = fr ? frenchDate.format(monthStart(date.dateTime)) : date.dataset.en; });
    const year = scale.breakpoint.slice(0, 4);
    yearNote.textContent = fr ? 'Position horizontale normalisée · Échelle temporelle élargie à partir de ' + year + '.'
      : 'Normalised horizontal position · Time axis expanded from ' + year + '.';
    document.querySelector('.masthead nav').setAttribute('aria-label', fr ? 'Navigation principale' : 'Main navigation');
    scroller.setAttribute('aria-label', fr ? 'Chronologie de formation et d’expérience' : 'Education and experience timeline');
    for (const button of languageGroup.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang));
    }
    close();
    draw();
  }
  languageGroup.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    setLanguage(button.lang);
    try { localStorage.setItem('woodland-language', button.lang); } catch {}
  });
  page.classList.add('ready');
  languageGroup.hidden = false;
  let language = 'en';
  try { language = localStorage.getItem('woodland-language'); } catch {}
  setLanguage(language);
  document.fonts.ready.then(draw);
  window.addEventListener('resize', draw, { passive: true });
})();
