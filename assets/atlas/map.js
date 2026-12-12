(() => {
  const map = document.querySelector('.travel-map');
  const geography = map.querySelector('.geography');
  const markers = [...map.querySelectorAll('.destination')].map(link => {
    const [x, y] = link.dataset.point.split(' ').map(Number);
    return {link, x, y, text: link.querySelector('text'), hit: link.querySelector('rect'),
      leader: link.querySelector('path'), dot: link.querySelector('.ink-dot'), pointHit: link.querySelector('.point-hit'),
      wide: link.dataset.label.split(' '), compact: link.dataset.compact.split(' ')};
  });
  for (const m of markers) {
    m.nearest = Math.min(...markers.filter(other => other !== m).map(other => Math.hypot(m.x - other.x, m.y - other.y)));
  }
  const markersByLabel = [...markers].sort((a, b) => Number(a.compact[1]) - Number(b.compact[1]));
  const adjustments = [0, -32, 32, -66, 66].flatMap(x =>
    [0, -12, 12, -24, 24, -38, 38, -58, 58, -88, 88].map(y => [x, y])
  ).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  const pointers = new Map();
  const camera = {x: 640, y: 310, zoom: 1};
  let width, height, unit, compact, frame, gesture, dragged = false, lastDrag = -Infinity;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const scale = () => unit * camera.zoom;
  const homeX = () => compact ? 660 : 640;
  const homeY = () => compact ? 280 : 319;

  function reset() {
    Object.assign(camera, {x: homeX(), y: homeY(), zoom: 1});
    schedule();
  }

  function viewport() {
    width = map.clientWidth;
    height = map.clientHeight;
    compact = width < 680;
    unit = compact
      ? Math.max((width - 72) / 760, height / 1391)
      : Math.min(Math.max(width / 1280, height / 750), (width - 116) / 760);
    map.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    for (const m of markers) m.textWidth = m.text.getComputedTextLength();
    reset();
  }

  function keepOnSheet() {
    // Keep the viewport on the physical sheet, including while dragging at overview.
    const halfW = width / (2 * scale()), halfH = height / (2 * scale());
    camera.x = clamp(camera.x, -120 + halfW, 1400 - halfW);
    camera.y = clamp(camera.y, -345 + halfH, 1050 - halfH);
  }

  function overlaps(a, b) {
    return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
      Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  }

  function placeLabel(m, used, dots) {
    const [dx, dy, align] = compact ? m.compact : m.wide;
    const w = Math.max(40, m.textWidth + 14);
    const h = compact ? 36 : 28;
    const shrink = Math.max(.52, 1 / Math.sqrt(camera.zoom));
    const gap = 4;
    let x = m.sx + Number(dx) * shrink - (align === 'end' ? w - 7 : 7);
    let y = m.sy + Number(dy) * shrink - h / 2;
    const inside = m.sx >= 0 && m.sx <= width && m.sy >= 0 && m.sy <= height;
    if (inside) {
      x = clamp(x, gap, width - gap - w);
      y = clamp(y, gap, height - gap - h);
    }
    let chosen = {x, y, w, h};
    if (inside) {
      let best = Infinity;
      for (const [shiftX, shiftY] of adjustments) {
        const candidate = {x: clamp(x + shiftX, gap, width - gap - w), y: clamp(y + shiftY, gap, height - gap - h), w, h};
        const area = used.reduce((sum, r) => sum + overlaps(candidate, r), 0);
        const ink = dots.reduce((sum, r) => sum + overlaps(candidate, r), 0);
        const score = area * 24 + ink * 6 + Math.hypot(shiftX, shiftY);
        if (score < best) { best = score; chosen = candidate; }
        if (score === 0) break;
      }
      used.push(chosen);
    }
    const lx = chosen.x - m.sx, ly = chosen.y - m.sy;
    m.text.setAttribute('x', lx + (align === 'end' ? w - 7 : 7));
    m.text.setAttribute('y', ly + h / 2);
    m.text.setAttribute('text-anchor', align);
    m.hit.setAttribute('x', lx);
    m.hit.setAttribute('y', ly);
    m.hit.setAttribute('width', w);
    m.hit.setAttribute('height', h);
    const endX = clamp(0, lx + 5, lx + w - 5);
    const endY = clamp(0, ly + h / 2 - 7, ly + h / 2 + 7);
    m.leader.setAttribute('d', 'M0 0 L' + endX + ' ' + endY);
  }

  function paint() {
    frame = 0;
    keepOnSheet();
    const k = scale(), left = width / 2 - k * camera.x, top = height / 2 - k * camera.y;
    geography.setAttribute('transform', 'translate(' + left + ' ' + top + ') scale(' + k + ')');
    const dots = markers.map(m => {
      m.sx = left + k * m.x;
      m.sy = top + k * m.y;
      m.link.setAttribute('transform', 'translate(' + m.sx + ' ' + m.sy + ')');
      m.pointHit.setAttribute('r', Math.min(7, m.nearest * k * .49));
      m.dot.setAttribute('r', Math.min(compact ? 2.65 : 3.3, m.nearest * k * .48));
      return {x: m.sx - 4, y: m.sy - 4, w: 8, h: 8};
    });
    const used = [];
    for (const m of markersByLabel) placeLabel(m, used, dots);
  }

  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }

  function local(event) {
    const rect = map.getBoundingClientRect();
    return {x: event.clientX - rect.left - map.clientLeft, y: event.clientY - rect.top - map.clientTop};
  }

  function worldAt(p) {
    return {x: camera.x + (p.x - width / 2) / scale(), y: camera.y + (p.y - height / 2) / scale()};
  }

  function anchorAt(world, screen, zoom) {
    camera.zoom = clamp(zoom, 1, 4);
    camera.x = world.x - (screen.x - width / 2) / scale();
    camera.y = world.y - (screen.y - height / 2) / scale();
    keepOnSheet();
    schedule();
  }

  function pinch() {
    const [a, b = a] = pointers.values();
    return {x: (a.x + b.x)/2, y: (a.y + b.y)/2, distance: Math.hypot(a.x - b.x, a.y - b.y)};
  }

  function beginGesture() {
    const p = pinch();
    gesture = {start: p, world: worldAt(p), zoom: camera.zoom};
  }

  map.addEventListener('dragstart', e => e.preventDefault());
  map.addEventListener('pointerdown', e => {
    if (e.button !== 0 || pointers.size >= 2) return;
    if (!pointers.size) dragged = false;
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 2) dragged = true;
    beginGesture();
  });

  // Capture only after movement, so a plain tap retains the native SVG link target.
  window.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, local(e));
    const p = pinch(), start = gesture.start;
    if (!dragged && Math.hypot(p.x - start.x, p.y - start.y) < 5) return;
    dragged = true;
    map.setPointerCapture(e.pointerId);
    map.classList.add('dragging');
    anchorAt(gesture.world, p, start.distance ? gesture.zoom * p.distance / start.distance : gesture.zoom);
  });
  function release(e) {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) beginGesture();
    else {
      map.classList.remove('dragging');
      if (dragged) lastDrag = performance.now();
    }
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  map.addEventListener('click', e => {
    if (e.detail && performance.now() - lastDrag < 320 && dragged) e.preventDefault();
  }, true);
  map.addEventListener('wheel', e => {
    if (e.metaKey || e.altKey || e.shiftKey) return;
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    if (!delta || (camera.zoom === 1 && delta > 0) || (camera.zoom === 4 && delta < 0)) return;
    e.preventDefault();
    const p = local(e);
    anchorAt(worldAt(p), p, camera.zoom * Math.exp(-clamp(delta, -220, 220) * .002));
  }, {passive: false});

  map.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const focused = markers.find(m => m.link === e.target);
    const pivot = focused ? {x: focused.sx, y: focused.sy} : {x: width/2, y: height/2};
    switch (e.key) {
      case '+': case '=': anchorAt(worldAt(pivot), pivot, camera.zoom * 1.3); break;
      case '-': case '_': anchorAt(worldAt(pivot), pivot, camera.zoom / 1.3); break;
      case 'ArrowLeft': camera.x -= 70 / scale(); break;
      case 'ArrowRight': camera.x += 70 / scale(); break;
      case 'ArrowUp': camera.y -= 70 / scale(); break;
      case 'ArrowDown': camera.y += 70 / scale(); break;
      case 'Home': reset(); break;
      default: return;
    }
    e.preventDefault();
    schedule();
  });
  map.addEventListener('focusin', e => {
    const m = markers.find(m => m.link === e.target);
    if (m && (m.sx < 12 || m.sx > width-12 || m.sy < 12 || m.sy > height-12)) {
      camera.x = m.x; camera.y = m.y; schedule();
    }
  });
  new MutationObserver(() => {
    for (const m of markers) m.textWidth = m.text.getComputedTextLength();
    schedule();
  }).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
  new ResizeObserver(viewport).observe(map);
  map.classList.add('interactive');
  viewport();
})();
