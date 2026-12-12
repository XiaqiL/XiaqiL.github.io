(() => {
  const plate = document.querySelector('.botanical-plate');
  const garden = plate.querySelector('.garden');
  const mushroom = garden.querySelector('#mushrooms');
  const image = mushroom.querySelector('img');
  // Positions are fractions of the uncropped plate. The hit ellipses sit inside each cap.
  const entries = [
    {id: 'morel', x: .274, y: .347, rx: .041, ry: .12, tipX: .239, tipY: .34},
    {id: 'fly-agaric', x: .61, y: .155, rx: .135, ry: .068, tipX: .764, tipY: .184}
  ];
  for (const entry of entries) {
    entry.note = plate.querySelector(`[data-specimen="${entry.id}"]`);
    entry.label = entry.note.querySelector('button');
    entry.panel = entry.note.querySelector('.specimen-panel');
    entry.leader = plate.querySelector(`[data-leader="${entry.id}"]`);
  }

  let active = null, closeTimer, pointerType = '';
  let art = {left: 0, top: 0, width: 0, height: 0};

  function reserveCaption() {
    // At narrow widths the open caption has its own space above the visitor's name.
    const height = active && plate.hasAttribute('data-compact') ? active.panel.offsetHeight + 4 : 0;
    plate.style.setProperty('--caption-space', height + 'px');
  }
  function show(entry) {
    clearTimeout(closeTimer);
    closeTimer = null;
    if (entry === active) return;
    active = entry;
    for (const item of entries) {
      const open = item === active;
      item.note.toggleAttribute('data-open', open);
      item.label.setAttribute('aria-expanded', String(open));
      item.panel.inert = !open;
    }
    reserveCaption();
  }

  function layout() {
    const w = garden.clientWidth, h = garden.clientHeight;
    if (!w || !h) return;
    const ratio = image.naturalWidth ? image.naturalWidth / image.naturalHeight : 1.5;
    const width = Math.min(w, h * ratio), height = width / ratio;
    // On medium screens the caption may use the page gutter outside the plate.
    const compact = document.documentElement.clientWidth - width < 432;
    plate.toggleAttribute('data-compact', compact);
    plate.style.setProperty('--art-half', width / 2 + 'px');
    // Both the garden and its object-fit:contain image are centred in the plate.
    art = {width, height, left: (plate.clientWidth - width) / 2, top: (h - height) / 2};
    const box = plate.getBoundingClientRect();
    for (const entry of entries) {
      const left = entry === entries[0];
      entry.note.style.setProperty('--label-y', art.top + height * (left ? .42 : .115) + 'px');
      const label = entry.label.getBoundingClientRect();
      const endX = art.left + width * entry.tipX, endY = art.top + height * entry.tipY;
      let d;
      if (compact) {
        const x = (left ? label.left + 8 : label.right - 8) - box.left;
        const y = label.top - box.top;
        const rim = left ? art.left + 1 : art.left + width - 1;
        const turn = left ? 5 : -5;
        d = `M${x} ${y} C${rim-turn} ${y-15} ${rim} ${endY+height*.32} ${rim} ${endY+height*.18} S${endX-turn*5} ${endY+3} ${endX} ${endY}`;
      } else {
        const x = (left ? label.right + 5 : label.left - 5) - box.left;
        const y = (label.top + label.bottom) / 2 - box.top;
        const elbow = x + (endX - x) * .32;
        d = `M${x} ${y} Q${elbow} ${y} ${(elbow+endX)/2} ${(y+endY)/2} T${endX} ${endY}`;
      }
      for (const path of entry.leader.children) path.setAttribute('d', d);
    }
    reserveCaption();
    plate.setAttribute('data-ready', '');
  }

  function entryAt(event) {
    const group = event.target.closest('[data-specimen], [data-leader]');
    if (group && event.target.closest('.specimen-name, .specimen-panel, .trace')) return entries.find(e => e.id === (group.dataset.specimen || group.dataset.leader));
    if (!mushroom.contains(event.target) || !art.width) return null;
    const box = plate.getBoundingClientRect();
    const x = (event.clientX - box.left - art.left) / art.width;
    const y = (event.clientY - box.top - art.top) / art.height;
    return entries.find(e => ((x-e.x)/e.rx)**2 + ((y-e.y)/e.ry)**2 <= 1) || null;
  }

  function leave() {
    if (!active || active.note.contains(document.activeElement) || closeTimer) return;
    closeTimer = setTimeout(() => { closeTimer = null; show(null); }, 220);
  }
  function hover(event) {
    if (event.pointerType === 'touch') return;
    const next = entryAt(event);
    if (next) show(next);
    else leave();
  }
  plate.addEventListener('pointerover', hover);
  plate.addEventListener('pointermove', hover);
  plate.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') leave(); });

  document.addEventListener('pointerdown', event => {
    pointerType = event.pointerType;
    if (!plate.contains(event.target) || !entryAt(event)) show(null);
  }, {passive: true});

  plate.addEventListener('click', event => {
    const entry = entryAt(event);
    if (!entry || entry.panel.contains(event.target)) return;
    const onLabel = entry.label.contains(event.target);
    if (onLabel || pointerType === 'touch' && event.detail > 0) {
      // Only a tap on the identified caps is reserved. The rest of the plate keeps its nudge.
      if (mushroom.contains(event.target)) event.stopPropagation();
      show(active === entry ? null : entry);
    }
  }, true);
  plate.addEventListener('focusout', event => {
    if (active && active.note.contains(event.target) && !active.note.contains(event.relatedTarget)) show(null);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active) return;
    if (active.panel.contains(document.activeElement)) active.label.focus();
    show(null);
  });
  const observer = new ResizeObserver(layout);
  observer.observe(garden);
  observer.observe(plate);
  for (const entry of entries) observer.observe(entry.panel);
  window.addEventListener('resize', layout, {passive: true});
  image.addEventListener('load', layout);
  document.fonts.ready.then(layout);
  layout();
})();
