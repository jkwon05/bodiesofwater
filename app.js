/* ============================================================
   Manmade Bodies of Water — interactions
   ============================================================ */

(function () {

  // ----- Inject vector outlines into their wrappers -----
  function renderVectors() {
    const wraps = document.querySelectorAll('[data-vector]');
    wraps.forEach((wrap) => {
      const key = wrap.dataset.vector;
      const v = (window.WATER_VECTORS || {})[key];
      if (!v) return;
      const fillVar = wrap.dataset.fill === 'ink' ? 'var(--ink)' : 'var(--ink)';
      wrap.innerHTML =
        '<svg viewBox="' + v.viewBox + '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">' +
          '<path class="fill" d="' + v.path + '" fill="' + fillVar + '" stroke="' + fillVar + '" stroke-width="2" stroke-linejoin="round" />' +
        '</svg>';
    });
  }

  // ============================================================
  //  Depth Profile chart  (interactive draggable indicator)
  // ============================================================
  window.drawDepthProfile = function (svgId, opts) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    const W = 800, H = 380;
    const padL = 50, padR = 30, padT = 24, padB = 38;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const pts = opts.points;
    const transectMeters = opts.transectMeters;
    const maxDepth = opts.maxDepth;

    // map functions
    const xAt = (p) => padL + p * innerW;
    const yAt = (d) => padT + d * innerH; // d in 0..1 (deeper = larger)

    // background ticks
    const ns = 'http://www.w3.org/2000/svg';
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // ---- vertical hatching to give a paper-like substrate impression
    const defs = document.createElementNS(ns, 'defs');
    defs.innerHTML =
      '<pattern id="hatch" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(0)">' +
        '<line x1="0" y1="0" x2="0" y2="6" stroke="rgba(45,40,44,0.10)" stroke-width="1"/>' +
      '</pattern>';
    svg.appendChild(defs);

    // ---- grid + axis ticks (depth)
    const tickGroup = document.createElementNS(ns, 'g');
    const depthTicks = 5; // 0..max
    for (let i = 0; i <= depthTicks; i++) {
      const frac = i / depthTicks;
      const y = padT + frac * innerH;
      const ln = document.createElementNS(ns, 'line');
      ln.setAttribute('x1', padL); ln.setAttribute('x2', W - padR);
      ln.setAttribute('y1', y); ln.setAttribute('y2', y);
      ln.setAttribute('stroke', 'rgba(45,40,44,0.10)');
      ln.setAttribute('stroke-width', '1');
      tickGroup.appendChild(ln);

      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', padL - 8);
      t.setAttribute('y', y + 4);
      t.setAttribute('text-anchor', 'end');
      t.setAttribute('font-family', 'Archivo, sans-serif');
      t.setAttribute('font-size', '10');
      t.setAttribute('font-weight', '500');
      t.setAttribute('letter-spacing', '0.1em');
      t.setAttribute('fill', 'rgba(45,40,44,0.7)');
      t.textContent = (frac * maxDepth).toFixed(1);
      tickGroup.appendChild(t);
    }
    // axis labels
    const yLab = document.createElementNS(ns, 'text');
    yLab.setAttribute('x', 8); yLab.setAttribute('y', padT - 6);
    yLab.setAttribute('font-family', 'Archivo, sans-serif');
    yLab.setAttribute('font-size', '9');
    yLab.setAttribute('font-weight', '600');
    yLab.setAttribute('letter-spacing', '0.22em');
    yLab.setAttribute('fill', 'rgba(45,40,44,0.7)');
    yLab.textContent = 'DEPTH (m)';
    tickGroup.appendChild(yLab);

    // position ticks
    const xTickN = 6;
    for (let i = 0; i <= xTickN; i++) {
      const frac = i / xTickN;
      const x = padL + frac * innerW;
      const ln = document.createElementNS(ns, 'line');
      ln.setAttribute('x1', x); ln.setAttribute('x2', x);
      ln.setAttribute('y1', padT + innerH); ln.setAttribute('y2', padT + innerH + 5);
      ln.setAttribute('stroke', 'rgba(45,40,44,0.4)');
      ln.setAttribute('stroke-width', '1');
      tickGroup.appendChild(ln);

      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x);
      t.setAttribute('y', padT + innerH + 20);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('font-family', 'Archivo, sans-serif');
      t.setAttribute('font-size', '10');
      t.setAttribute('font-weight', '500');
      t.setAttribute('letter-spacing', '0.08em');
      t.setAttribute('fill', 'rgba(45,40,44,0.7)');
      t.textContent = Math.round(frac * transectMeters);
      tickGroup.appendChild(t);
    }
    const xLab = document.createElementNS(ns, 'text');
    xLab.setAttribute('x', W - padR);
    xLab.setAttribute('y', padT + innerH + 36);
    xLab.setAttribute('text-anchor', 'end');
    xLab.setAttribute('font-family', 'Archivo, sans-serif');
    xLab.setAttribute('font-size', '9');
    xLab.setAttribute('font-weight', '600');
    xLab.setAttribute('letter-spacing', '0.22em');
    xLab.setAttribute('fill', 'rgba(45,40,44,0.7)');
    xLab.textContent = 'TRANSECT (m)';
    tickGroup.appendChild(xLab);

    svg.appendChild(tickGroup);

    // ---- water surface line (top)
    const surface = document.createElementNS(ns, 'line');
    surface.setAttribute('x1', padL); surface.setAttribute('x2', W - padR);
    surface.setAttribute('y1', padT); surface.setAttribute('y2', padT);
    surface.setAttribute('stroke', '#282f53');
    surface.setAttribute('stroke-width', '1.5');
    svg.appendChild(surface);
    const surfLab = document.createElementNS(ns, 'text');
    surfLab.setAttribute('x', W - padR);
    surfLab.setAttribute('y', padT - 8);
    surfLab.setAttribute('text-anchor', 'end');
    surfLab.setAttribute('font-family', 'Archivo, sans-serif');
    surfLab.setAttribute('font-size', '9');
    surfLab.setAttribute('font-weight', '600');
    surfLab.setAttribute('letter-spacing', '0.22em');
    surfLab.setAttribute('fill', '#282f53');
    surfLab.textContent = 'MSL · 0.00 m';
    svg.appendChild(surfLab);

    // ---- depth area path
    let pathD = '';
    pathD += 'M ' + xAt(pts[0][0]) + ' ' + padT + ' ';
    pts.forEach((p) => {
      pathD += 'L ' + xAt(p[0]) + ' ' + yAt(p[1]) + ' ';
    });
    pathD += 'L ' + xAt(pts[pts.length - 1][0]) + ' ' + padT + ' Z';

    const area = document.createElementNS(ns, 'path');
    area.setAttribute('d', pathD);
    area.setAttribute('fill', 'rgba(40,47,83,0.14)');
    area.setAttribute('stroke', 'none');
    svg.appendChild(area);

    // bathymetric contour lines inside
    for (let lv = 0.2; lv < 1.0; lv += 0.2) {
      // intersect horizontal y=yAt(lv) with the area
      const yL = yAt(lv);
      // build a line clipped to where the floor is below this level
      let segs = [];
      let inSeg = false; let segStart = null;
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i], p2 = pts[i+1];
        // does this segment cross lv?
        if ((p1[1] - lv) * (p2[1] - lv) <= 0 && (p1[1] !== p2[1])) {
          const t = (lv - p1[1]) / (p2[1] - p1[1]);
          const xCross = p1[0] + t * (p2[0] - p1[0]);
          if (!inSeg) { segStart = xCross; inSeg = true; }
          else { segs.push([segStart, xCross]); inSeg = false; }
        }
      }
      segs.forEach(([a,b]) => {
        const ln = document.createElementNS(ns, 'line');
        ln.setAttribute('x1', xAt(a)); ln.setAttribute('x2', xAt(b));
        ln.setAttribute('y1', yL); ln.setAttribute('y2', yL);
        ln.setAttribute('stroke', 'rgba(40,47,83,0.30)');
        ln.setAttribute('stroke-width', '0.7');
        ln.setAttribute('stroke-dasharray', '2 3');
        svg.appendChild(ln);
      });
    }

    // ---- floor line on top
    let floorD = 'M ' + xAt(pts[0][0]) + ' ' + yAt(pts[0][1]) + ' ';
    pts.forEach((p, i) => { if (i>0) floorD += 'L ' + xAt(p[0]) + ' ' + yAt(p[1]) + ' '; });
    const floor = document.createElementNS(ns, 'path');
    floor.setAttribute('d', floorD);
    floor.setAttribute('fill', 'none');
    floor.setAttribute('stroke', '#282f53');
    floor.setAttribute('stroke-width', '1.8');
    floor.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(floor);

    // ---- interactive indicator
    const indicator = document.createElementNS(ns, 'g');
    indicator.setAttribute('id', svgId + '-indicator');

    const vline = document.createElementNS(ns, 'line');
    vline.setAttribute('y1', padT); vline.setAttribute('y2', padT + innerH);
    vline.setAttribute('stroke', '#2d282c');
    vline.setAttribute('stroke-width', '1');
    indicator.appendChild(vline);

    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('r', '5');
    dot.setAttribute('fill', '#282f53');
    dot.setAttribute('stroke', '#f4f2ea');
    dot.setAttribute('stroke-width', '2');
    indicator.appendChild(dot);

    const tagBg = document.createElementNS(ns, 'rect');
    tagBg.setAttribute('width', '70'); tagBg.setAttribute('height', '20');
    tagBg.setAttribute('fill', '#282f53');
    indicator.appendChild(tagBg);

    const tagText = document.createElementNS(ns, 'text');
    tagText.setAttribute('font-family', 'Archivo, sans-serif');
    tagText.setAttribute('font-size', '10');
    tagText.setAttribute('font-weight', '600');
    tagText.setAttribute('letter-spacing', '0.1em');
    tagText.setAttribute('fill', '#f4f2ea');
    tagText.setAttribute('text-anchor', 'middle');
    indicator.appendChild(tagText);

    svg.appendChild(indicator);

    function depthAtFrac(frac) {
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i], p2 = pts[i + 1];
        if (frac >= p1[0] && frac <= p2[0]) {
          const t = (frac - p1[0]) / (p2[0] - p1[0]);
          return p1[1] + t * (p2[1] - p1[1]);
        }
      }
      return pts[pts.length - 1][1];
    }

    function setIndicator(frac) {
      frac = Math.max(0, Math.min(1, frac));
      const d = depthAtFrac(frac);
      const x = xAt(frac);
      const y = yAt(d);
      vline.setAttribute('x1', x); vline.setAttribute('x2', x);
      dot.setAttribute('cx', x); dot.setAttribute('cy', y);

      const tagX = Math.max(padL + 35, Math.min(W - padR - 35, x));
      tagBg.setAttribute('x', tagX - 35); tagBg.setAttribute('y', padT - 28);
      tagText.setAttribute('x', tagX); tagText.setAttribute('y', padT - 14);
      tagText.textContent = (d * maxDepth).toFixed(2) + ' m';

      if (opts.onMove) opts.onMove(frac, d * maxDepth);
    }

    setIndicator(0.5);

    // mouse/touch
    let dragging = false;
    function onMove(clientX) {
      const rect = svg.getBoundingClientRect();
      const xInSvg = ((clientX - rect.left) / rect.width) * W;
      const frac = (xInSvg - padL) / innerW;
      setIndicator(frac);
    }
    svg.style.cursor = 'crosshair';
    svg.addEventListener('mousedown', (e) => { dragging = true; onMove(e.clientX); });
    window.addEventListener('mousemove', (e) => { if (dragging) onMove(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });
    svg.addEventListener('mousemove', (e) => { if (!dragging) onMove(e.clientX); });
    svg.addEventListener('touchstart', (e) => { if (e.touches[0]) onMove(e.touches[0].clientX); }, {passive: true});
    svg.addEventListener('touchmove', (e) => { if (e.touches[0]) onMove(e.touches[0].clientX); }, {passive: true});
  };

  // ============================================================
  //  Stage strip — click to highlight, with subtle animation
  // ============================================================
  window.initStages = function (id) {
    const root = document.getElementById(id);
    if (!root) return;
    const stages = root.querySelectorAll('.stage');
    stages.forEach((s) => {
      s.addEventListener('click', () => {
        stages.forEach((x) => x.classList.remove('is-active'));
        s.classList.add('is-active');
      });
    });
  };

  // ============================================================
  //  Exchange diagram
  //   - "closed" mode: Lake 6 — basin in center, single inflow loop
  //   - "open"   mode: Northern Channel — through-flow with two gates
  // ============================================================
  window.drawExchangeDiagram = function (svgId, mode) {
    const svg = document.getElementById(svgId);
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    // background grid
    const grid = document.createElementNS(ns, 'g');
    grid.setAttribute('stroke', 'rgba(45,40,44,0.08)');
    grid.setAttribute('stroke-width', '0.5');
    for (let i = 0; i <= 8; i++) {
      const l1 = document.createElementNS(ns, 'line');
      l1.setAttribute('x1', i * 50); l1.setAttribute('x2', i * 50);
      l1.setAttribute('y1', 0); l1.setAttribute('y2', 400);
      grid.appendChild(l1);
      const l2 = document.createElementNS(ns, 'line');
      l2.setAttribute('y1', i * 50); l2.setAttribute('y2', i * 50);
      l2.setAttribute('x1', 0); l2.setAttribute('x2', 400);
      grid.appendChild(l2);
    }
    svg.appendChild(grid);

    // axis frame
    const frame = document.createElementNS(ns, 'rect');
    frame.setAttribute('x', 0); frame.setAttribute('y', 0);
    frame.setAttribute('width', 400); frame.setAttribute('height', 400);
    frame.setAttribute('fill', 'none');
    frame.setAttribute('stroke', 'rgba(45,40,44,0.4)');
    frame.setAttribute('stroke-width', '1');
    svg.appendChild(frame);

    // arrow marker defs
    const defs = document.createElementNS(ns, 'defs');
    defs.innerHTML =
      '<marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">' +
        '<path d="M0,0 L10,5 L0,10 Z" fill="#282f53"/>' +
      '</marker>';
    svg.appendChild(defs);

    function label(x, y, text, size, anchor) {
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', x); t.setAttribute('y', y);
      t.setAttribute('font-family', 'Archivo, sans-serif');
      t.setAttribute('font-size', size || 9);
      t.setAttribute('font-weight', '600');
      t.setAttribute('letter-spacing', '0.18em');
      t.setAttribute('fill', '#2d282c');
      if (anchor) t.setAttribute('text-anchor', anchor);
      t.textContent = text;
      svg.appendChild(t);
      return t;
    }

    if (mode === 'closed') {
      // ---- Lake 6: closed basin, with single channel intake loop ----

      // central basin (oval representing lake)
      const basin = document.createElementNS(ns, 'ellipse');
      basin.setAttribute('cx', 200); basin.setAttribute('cy', 220);
      basin.setAttribute('rx', 110); basin.setAttribute('ry', 70);
      basin.setAttribute('fill', 'rgba(40,47,83,0.18)');
      basin.setAttribute('stroke', '#282f53');
      basin.setAttribute('stroke-width', '1.5');
      svg.appendChild(basin);

      // Channel inflow box (top right corner)
      const ch = document.createElementNS(ns, 'rect');
      ch.setAttribute('x', 320); ch.setAttribute('y', 70);
      ch.setAttribute('width', 65); ch.setAttribute('height', 28);
      ch.setAttribute('fill', 'none');
      ch.setAttribute('stroke', '#2d282c');
      ch.setAttribute('stroke-width', '1');
      svg.appendChild(ch);
      label(352.5, 88, 'CHANNEL', 9, 'middle');

      // Harbor box (further out)
      const hb = document.createElementNS(ns, 'rect');
      hb.setAttribute('x', 320); hb.setAttribute('y', 30);
      hb.setAttribute('width', 65); hb.setAttribute('height', 22);
      hb.setAttribute('fill', 'rgba(45,40,44,0.06)');
      hb.setAttribute('stroke', '#2d282c');
      hb.setAttribute('stroke-width', '0.6');
      hb.setAttribute('stroke-dasharray', '3 3');
      svg.appendChild(hb);
      label(352.5, 45, 'HARBOR', 8, 'middle');

      // Tidal gate symbol
      const gate = document.createElementNS(ns, 'circle');
      gate.setAttribute('cx', 352.5); gate.setAttribute('cy', 60);
      gate.setAttribute('r', 4);
      gate.setAttribute('fill', '#f4f2ea');
      gate.setAttribute('stroke', '#282f53');
      gate.setAttribute('stroke-width', '1');
      svg.appendChild(gate);

      // intake arrow: channel → lake
      const ar1 = document.createElementNS(ns, 'path');
      ar1.setAttribute('d', 'M 320 92 C 270 100, 240 120, 220 158');
      ar1.setAttribute('fill', 'none');
      ar1.setAttribute('stroke', '#282f53');
      ar1.setAttribute('stroke-width', '1.8');
      ar1.setAttribute('marker-end', 'url(#arr)');
      svg.appendChild(ar1);
      label(286, 116, 'IN  48 200 m³', 9, 'middle');

      // outflow / overflow weir
      const ar2 = document.createElementNS(ns, 'path');
      ar2.setAttribute('d', 'M 240 285 C 280 320, 320 320, 360 305');
      ar2.setAttribute('fill', 'none');
      ar2.setAttribute('stroke', '#282f53');
      ar2.setAttribute('stroke-width', '1.2');
      ar2.setAttribute('stroke-dasharray', '4 3');
      ar2.setAttribute('marker-end', 'url(#arr)');
      svg.appendChild(ar2);
      label(330, 340, 'OVERFLOW', 9, 'middle');

      // basin label
      const t1 = document.createElementNS(ns, 'text');
      t1.setAttribute('x', 200); t1.setAttribute('y', 218);
      t1.setAttribute('font-family', 'Archivo, sans-serif');
      t1.setAttribute('font-size', '22');
      t1.setAttribute('font-weight', '300');
      t1.setAttribute('font-style', 'italic');
      t1.setAttribute('letter-spacing', '-0.01em');
      t1.setAttribute('fill', '#282f53');
      t1.setAttribute('text-anchor', 'middle');
      t1.textContent = 'Lake 6';
      svg.appendChild(t1);
      const t2 = document.createElementNS(ns, 'text');
      t2.setAttribute('x', 200); t2.setAttribute('y', 240);
      t2.setAttribute('font-family', 'Archivo, sans-serif');
      t2.setAttribute('font-size', '9');
      t2.setAttribute('font-weight', '600');
      t2.setAttribute('letter-spacing', '0.22em');
      t2.setAttribute('fill', '#2d282c');
      t2.setAttribute('text-anchor', 'middle');
      t2.textContent = '816 000 m³';
      svg.appendChild(t2);

      // scale tag
      label(20, 22, 'N ↑', 9);
      label(20, 388, 'SCALE  1 : SCHEMATIC', 9);

    } else {
      // ---- Northern Channel: through-flow ----

      // Harbor block (top)
      const hb = document.createElementNS(ns, 'rect');
      hb.setAttribute('x', 40); hb.setAttribute('y', 40);
      hb.setAttribute('width', 320); hb.setAttribute('height', 50);
      hb.setAttribute('fill', 'rgba(45,40,44,0.08)');
      hb.setAttribute('stroke', '#2d282c');
      hb.setAttribute('stroke-width', '0.6');
      hb.setAttribute('stroke-dasharray', '3 3');
      svg.appendChild(hb);
      label(200, 70, 'INCHEON  HARBOR', 11, 'middle');

      // Channel body (rounded rect)
      const ch = document.createElementNS(ns, 'rect');
      ch.setAttribute('x', 60); ch.setAttribute('y', 160);
      ch.setAttribute('width', 280); ch.setAttribute('height', 60);
      ch.setAttribute('rx', 8); ch.setAttribute('ry', 8);
      ch.setAttribute('fill', 'rgba(40,47,83,0.18)');
      ch.setAttribute('stroke', '#282f53');
      ch.setAttribute('stroke-width', '1.5');
      svg.appendChild(ch);

      // channel label
      const t1 = document.createElementNS(ns, 'text');
      t1.setAttribute('x', 200); t1.setAttribute('y', 196);
      t1.setAttribute('font-family', 'Archivo, sans-serif');
      t1.setAttribute('font-size', '20');
      t1.setAttribute('font-weight', '300');
      t1.setAttribute('font-style', 'italic');
      t1.setAttribute('letter-spacing', '-0.01em');
      t1.setAttribute('fill', '#282f53');
      t1.setAttribute('text-anchor', 'middle');
      t1.textContent = 'Northern Channel';
      svg.appendChild(t1);
      label(200, 214, '452 000 m³', 9, 'middle');

      // Inland basin (Lake 6 etc) — bottom
      const ib = document.createElementNS(ns, 'rect');
      ib.setAttribute('x', 80); ib.setAttribute('y', 300);
      ib.setAttribute('width', 240); ib.setAttribute('height', 60);
      ib.setAttribute('fill', 'none');
      ib.setAttribute('stroke', '#2d282c');
      ib.setAttribute('stroke-width', '1');
      svg.appendChild(ib);
      label(200, 335, 'INLAND  BASINS', 11, 'middle');

      // Gates
      function gate(cx, cy) {
        const g = document.createElementNS(ns, 'circle');
        g.setAttribute('cx', cx); g.setAttribute('cy', cy);
        g.setAttribute('r', 6);
        g.setAttribute('fill', '#f4f2ea');
        g.setAttribute('stroke', '#282f53');
        g.setAttribute('stroke-width', '1.5');
        svg.appendChild(g);
        const x = document.createElementNS(ns, 'line');
        x.setAttribute('x1', cx-4); x.setAttribute('x2', cx+4);
        x.setAttribute('y1', cy); x.setAttribute('y2', cy);
        x.setAttribute('stroke', '#282f53'); x.setAttribute('stroke-width', '1');
        svg.appendChild(x);
      }
      gate(100, 125);
      gate(300, 125);
      label(100, 145, 'GATE  A', 8, 'middle');
      label(300, 145, 'GATE  B', 8, 'middle');

      // Flood arrow (intake)
      const a1 = document.createElementNS(ns, 'path');
      a1.setAttribute('d', 'M 100 96 L 100 155');
      a1.setAttribute('fill', 'none');
      a1.setAttribute('stroke', '#282f53');
      a1.setAttribute('stroke-width', '1.8');
      a1.setAttribute('marker-end', 'url(#arr)');
      svg.appendChild(a1);

      const a1b = document.createElementNS(ns, 'path');
      a1b.setAttribute('d', 'M 100 165 L 100 220');
      a1b.setAttribute('fill', 'none');
      a1b.setAttribute('stroke', '#282f53');
      a1b.setAttribute('stroke-width', '1.4');
      a1b.setAttribute('marker-end', 'url(#arr)');
      a1b.setAttribute('opacity', '0.7');
      svg.appendChild(a1b);

      // Ebb (outflow)
      const a2 = document.createElementNS(ns, 'path');
      a2.setAttribute('d', 'M 300 155 L 300 96');
      a2.setAttribute('fill', 'none');
      a2.setAttribute('stroke', '#282f53');
      a2.setAttribute('stroke-width', '1.8');
      a2.setAttribute('marker-end', 'url(#arr)');
      a2.setAttribute('stroke-dasharray', '4 3');
      svg.appendChild(a2);

      // Connection to inland
      const a3 = document.createElementNS(ns, 'path');
      a3.setAttribute('d', 'M 200 222 L 200 297');
      a3.setAttribute('fill', 'none');
      a3.setAttribute('stroke', '#282f53');
      a3.setAttribute('stroke-width', '1.2');
      a3.setAttribute('stroke-dasharray', '3 3');
      a3.setAttribute('marker-end', 'url(#arr)');
      svg.appendChild(a3);
      label(212, 265, 'FEED', 9);

      label(135, 125, 'FLOOD', 9);
      label(265, 125, 'EBB', 9);
      label(75, 110, '312 000 m³', 9);

      label(20, 22, 'N ↑', 9);
      label(20, 388, 'SCALE  1 : SCHEMATIC', 9);
    }
  };

  // run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderVectors);
  } else {
    renderVectors();
  }

})();
