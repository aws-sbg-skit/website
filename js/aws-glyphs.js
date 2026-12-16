/**
 * AWS Brand Refresh — Kinetic Glyph Mosaic & Bento Flip Tiles
 * Uses all 12 official Brand Refresh geometric glyphs with strict
 * neighbor-uniqueness (no two adjacent/diagonal glyphs are ever identical).
 */
(function (window, document) {
  'use strict';

  const PALETTE = [
    '#ff6200', // Signal Orange
    '#6ee750', // Electric Lime
    '#0578ff', // Azure Blue
    '#b052ff', // Vivid Violet
    '#ff4d8b'  // Neon Magenta
  ];

  // 5x5 Brand Refresh Logo Grid Colors
  const LOGO_5X5 = [
    ['#a6360d', '#6ee750', '#013357', '#b052ff', '#8f0a3e'],
    ['#ff6200', '#3b4400', '#0578ff', '#580e98', '#ff4d8b'],
    ['#a6360d', '#6ee750', '#013357', '#b052ff', '#8f0a3e'],
    ['#ff6200', '#3b4400', '#0578ff', '#580e98', '#ff4d8b'],
    ['#a6360d', '#6ee750', '#013357', '#b052ff', '#8f0a3e']
  ];

  // All 12 glyphs extracted from the AWS Brand Refresh glyph sheets
  const GLYPH_NAMES = [
    'quarterArc',
    'starBrackets',
    'twinArcs',
    'fourPetals',
    'dumbbell',
    'halfD',
    'figure8',
    'triad',
    'dot',
    'fiveDots',
    'opposingD',
    'clover'
  ];

  function createGlyphSvg(glyphName, bgColor) {
    let shape = '';
    switch (glyphName) {
      case 'quarterArc':
        shape = `<path d="M24,76 A52,52 0 0,1 76,24 L76,47 A29,29 0 0,0 47,76 Z" fill="#000"/>`;
        break;
      case 'starBrackets':
        shape = `
          <circle cx="50" cy="50" r="35" fill="#000"/>
          <path d="M50,18 Q54,46 82,50 Q54,54 50,82 Q46,54 18,50 Q46,46 50,18 Z" fill="${bgColor}"/>
          <rect x="46.5" y="10" width="7" height="80" fill="${bgColor}"/>
          <rect x="10" y="46.5" width="80" height="7" fill="${bgColor}"/>
        `;
        break;
      case 'twinArcs':
        shape = `
          <path d="M16,53 A37,37 0 0,0 53,16 L35,16 A19,19 0 0,1 16,35 Z" fill="#000"/>
          <path d="M84,47 A37,37 0 0,0 47,84 L65,84 A19,19 0 0,1 84,65 Z" fill="#000"/>
        `;
        break;
      case 'fourPetals':
        shape = `
          <circle cx="50" cy="50" r="34" fill="#000"/>
          <polygon points="50,24 76,50 50,76 24,50" fill="${bgColor}"/>
          <rect x="46" y="12" width="8" height="76" fill="${bgColor}"/>
          <rect x="12" y="46" width="76" height="8" fill="${bgColor}"/>
        `;
        break;
      case 'dumbbell':
        shape = `
          <g transform="rotate(42 50 50)">
            <circle cx="29" cy="50" r="15.5" fill="#000"/>
            <circle cx="71" cy="50" r="15.5" fill="#000"/>
            <path d="M35,41 Q50,45 65,41 L65,59 Q50,55 35,59 Z" fill="#000"/>
          </g>
        `;
        break;
      case 'halfD':
        shape = `<path d="M58,20 A29,29 0 0,0 58,80 Z" fill="#000"/>`;
        break;
      case 'figure8':
        shape = `
          <g>
            <circle cx="33" cy="34" r="14.5" fill="#000"/>
            <circle cx="67" cy="34" r="14.5" fill="#000"/>
            <path d="M38,25 Q50,29 62,25 L62,43 Q50,39 38,43 Z" fill="#000"/>
            <circle cx="33" cy="66" r="14.5" fill="#000"/>
            <circle cx="67" cy="66" r="14.5" fill="#000"/>
            <path d="M38,57 Q50,61 62,57 L62,75 Q50,71 38,75 Z" fill="#000"/>
          </g>
        `;
        break;
      case 'triad':
        shape = `
          <circle cx="50" cy="31" r="14" fill="#000"/>
          <circle cx="31" cy="64" r="14" fill="#000"/>
          <circle cx="69" cy="64" r="14" fill="#000"/>
        `;
        break;
      case 'fiveDots':
        shape = `
          <circle cx="50" cy="50" r="14" fill="#000"/>
          <circle cx="24" cy="24" r="9.5" fill="#000"/>
          <circle cx="76" cy="24" r="9.5" fill="#000"/>
          <circle cx="24" cy="76" r="9.5" fill="#000"/>
          <circle cx="76" cy="76" r="9.5" fill="#000"/>
        `;
        break;
      case 'opposingD':
        shape = `
          <path d="M18,21 A28,28 0 0,1 18,79 Z" fill="#000"/>
          <path d="M82,21 A28,28 0 0,0 82,79 Z" fill="#000"/>
        `;
        break;
      case 'clover':
        shape = `
          <rect x="33" y="33" width="34" height="34" fill="#000"/>
          <circle cx="34" cy="34" r="19" fill="#000"/>
          <circle cx="66" cy="34" r="19" fill="#000"/>
          <circle cx="34" cy="66" r="19" fill="#000"/>
          <circle cx="66" cy="66" r="19" fill="#000"/>
          <circle cx="50" cy="50" r="13.5" fill="${bgColor}"/>
        `;
        break;
      case 'dot':
      default:
        shape = `<circle cx="50" cy="50" r="18" fill="#000"/>`;
        break;
    }

    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="100" height="100" fill="${bgColor}"/>
      ${shape}
    </svg>`;
  }

  function createAwsWordmarkSvg() {
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="AWS Logo">
      <rect width="100" height="100" fill="#000000"/>
      <text x="50" y="54" text-anchor="middle" font-family="'Space Grotesk','Inter',sans-serif" font-weight="800" font-size="34" letter-spacing="-1.5" fill="#ffffff">aws</text>
      <path d="M22,64 Q50,82 78,63" fill="none" stroke="#ff9900" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M71,61 L80,62 L76,71" fill="none" stroke="#ff9900" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function create5x5LogoSvg() {
    let rects = '<rect width="100" height="100" fill="#000000"/>';
    const cell = 20;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell + 0.3}" height="${cell + 0.3}" fill="${LOGO_5X5[r][c]}"/>`;
      }
    }
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-label="AWS Brand Refresh Grid">${rects}</svg>`;
  }

  // Organic stepped silhouette masks anchored at top-right (0,4)=AWS, (0,5)=GRID
  // 1 = active random glyph tile, 0 = black space
  const SILHOUETTE_MASKS = [
    [
      [0, 1, 1, 1, 'A', 'G'],
      [0, 0, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1],
      [0, 0, 1, 0, 1, 1]
    ],
    [
      [0, 1, 1, 1, 'A', 'G'],
      [0, 0, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1],
      [0, 0, 1, 1, 1, 1],
      [0, 0, 0, 1, 1, 1]
    ],
    [
      [0, 0, 1, 1, 'A', 'G'],
      [0, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1],
      [0, 0, 1, 1, 1, 1],
      [0, 0, 0, 1, 1, 1]
    ]
  ];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickUniqueGlyphAndColor(stateGrid, r, c, currentGlyph = null) {
    // Collect ALL 8 neighboring glyphs (orthogonal + diagonal) so no 2 close glyphs are identical
    const forbiddenGlyphs = new Set();
    if (currentGlyph) forbiddenGlyphs.add(currentGlyph);

    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < 6 && nc >= 0 && nc < 6) {
          const neighbor = stateGrid[nr][nc];
          if (neighbor && neighbor.g) {
            forbiddenGlyphs.add(neighbor.g);
          }
        }
      }
    }

    // Collect 4 orthogonal neighbor colors so adjacent blocks contrast sharply
    const forbiddenColors = new Set();
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < 6 && nc >= 0 && nc < 6) {
        const neighbor = stateGrid[nr][nc];
        if (neighbor && typeof neighbor.c === 'number') {
          forbiddenColors.add(neighbor.c);
        }
      }
    });

    const glyphCandidates = shuffleArray(GLYPH_NAMES).filter(g => !forbiddenGlyphs.has(g));
    const chosenGlyph = glyphCandidates.length > 0
      ? glyphCandidates[0]
      : GLYPH_NAMES[Math.floor(Math.random() * GLYPH_NAMES.length)];

    const colorIndices = [0, 1, 2, 3, 4];
    const colorCandidates = shuffleArray(colorIndices).filter(ci => !forbiddenColors.has(ci));
    const chosenColor = colorCandidates.length > 0
      ? colorCandidates[0]
      : Math.floor(Math.random() * PALETTE.length);

    return { g: chosenGlyph, c: chosenColor };
  }

  function buildRandomLayout(maskIdx) {
    const mask = SILHOUETTE_MASKS[maskIdx % SILHOUETTE_MASKS.length];
    const state = Array.from({ length: 6 }, () => Array(6).fill(null));

    state[0][4] = 'AWS';
    state[0][5] = 'GRID';

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        if (mask[r][c] === 1) {
          state[r][c] = pickUniqueGlyphAndColor(state, r, c);
        }
      }
    }
    return state;
  }

  function initMosaic() {
    const grid = document.getElementById('awsGlyphGrid');
    const stage = document.getElementById('awsGlyphStage');
    if (!grid) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const cells = [];
    grid.innerHTML = '';

    for (let r = 0; r < 6; r++) {
      cells[r] = [];
      for (let c = 0; c < 6; c++) {
        const cell = document.createElement('div');
        cell.className = 'aws-m-cell';
        cell.dataset.row = r;
        cell.dataset.col = c;
        grid.appendChild(cell);
        cells[r][c] = cell;
      }
    }

    let layoutIndex = 0;
    let activeState = buildRandomLayout(0);
    let timers = [];
    let microTimer = null;
    let cycleTimer = null;
    let isInViewport = true;

    function clearAllTimers() {
      timers.forEach(id => clearTimeout(id));
      timers = [];
      if (microTimer) { clearInterval(microTimer); microTimer = null; }
      if (cycleTimer) { clearTimeout(cycleTimer); cycleTimer = null; }
    }

    function placeTile(r, c, spec, enterClass = '') {
      const cell = cells[r][c];
      if (!cell) return;

      activeState[r][c] = spec;
      const oldTiles = Array.from(cell.querySelectorAll('.aws-m-tile'));

      if (!spec) {
        oldTiles.forEach(t => {
          t.classList.add('is-leaving');
          setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 360);
        });
        return;
      }

      const tile = document.createElement('div');
      tile.className = 'aws-m-tile';
      tile.style.zIndex = '2';
      oldTiles.forEach(t => { t.style.zIndex = '1'; });
      if (enterClass && !reduceMotion) tile.classList.add(enterClass);

      if (spec === 'AWS') {
        tile.classList.add('is-anchor-aws');
        tile.innerHTML = createAwsWordmarkSvg();
      } else if (spec === 'GRID') {
        tile.classList.add('is-anchor-grid');
        tile.innerHTML = create5x5LogoSvg();
      } else {
        const bg = PALETTE[spec.c % PALETTE.length];
        tile.innerHTML = createGlyphSvg(spec.g, bg);
      }

      cell.appendChild(tile);

      if (enterClass && !reduceMotion) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            tile.classList.remove(enterClass);
          });
        });
      }

      if (oldTiles.length) {
        setTimeout(() => {
          oldTiles.forEach(t => { if (t.parentNode) t.parentNode.removeChild(t); });
        }, 520);
      }
    }

    function runCascadeSequence(idx) {
      clearAllTimers();
      const layout = buildRandomLayout(idx);

      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          if (r === 0 && (c === 4 || c === 5)) continue;
          placeTile(r, c, null);
        }
      }

      placeTile(0, 4, 'AWS', reduceMotion ? '' : 'enter-left');
      placeTile(0, 5, 'GRID', reduceMotion ? '' : 'enter-down');

      if (reduceMotion) {
        for (let r = 0; r < 6; r++) {
          for (let c = 0; c < 6; c++) {
            if (r === 0 && (c === 4 || c === 5)) continue;
            if (layout[r][c]) placeTile(r, c, layout[r][c], '');
          }
        }
        return;
      }

      // Phase 1: Rightmost spine (col 5, rows 1..5) slides downward
      for (let r = 1; r < 6; r++) {
        const spec = layout[r][5];
        if (spec) {
          timers.push(setTimeout(() => {
            placeTile(r, 5, spec, 'enter-down');
          }, 160 + (r - 1) * 95));
        }
      }

      // Phase 2: Columns 4 down to 0 cascade outward to the left
      for (let col = 4; col >= 0; col--) {
        const colDelay = 520 + (4 - col) * 180;
        for (let row = 0; row < 6; row++) {
          if (row === 0 && (col === 4 || col === 5)) continue;
          const spec = layout[row][col];
          if (spec) {
            timers.push(setTimeout(() => {
              placeTile(row, col, spec, 'enter-left');
            }, colDelay + row * 55));
          }
        }
      }

      // Phase 3: Living random micro-wipes respecting 8-neighbor glyph uniqueness
      timers.push(setTimeout(() => {
        microTimer = setInterval(() => {
          if (!isInViewport) return;
          const activeCoords = [];
          for (let r = 0; r < 6; r++) {
            for (let c = 0; c < 6; c++) {
              if (r === 0 && (c === 4 || c === 5)) continue;
              if (activeState[r][c] && typeof activeState[r][c] === 'object') {
                activeCoords.push([r, c]);
              }
            }
          }
          if (!activeCoords.length) return;
          const [rr, cc] = activeCoords[Math.floor(Math.random() * activeCoords.length)];
          const dirs = ['enter-left', 'enter-right', 'enter-down', 'enter-up'];
          const dir = dirs[Math.floor(Math.random() * dirs.length)];
          const nextSpec = pickUniqueGlyphAndColor(activeState, rr, cc, activeState[rr][cc].g);
          placeTile(rr, cc, nextSpec, dir);
        }, 700);
      }, 2100));

      // Phase 4: Cascade to a fresh random silhouette
      cycleTimer = setTimeout(() => {
        if (!isInViewport) {
          cycleTimer = setTimeout(() => runCascadeSequence(layoutIndex + 1), 1500);
          return;
        }
        layoutIndex = (layoutIndex + 1) % SILHOUETTE_MASKS.length;
        runCascadeSequence(layoutIndex);
      }, 8800);
    }

    // Clicking any tile morphs it uniquely relative to neighbors; clicking anchor replays full random cascade
    grid.addEventListener('click', (e) => {
      const cell = e.target.closest('.aws-m-cell');
      if (!cell) return;
      const r = parseInt(cell.dataset.row, 10);
      const c = parseInt(cell.dataset.col, 10);
      if (r === 0 && (c === 4 || c === 5)) {
        layoutIndex = (layoutIndex + 1) % SILHOUETTE_MASKS.length;
        runCascadeSequence(layoutIndex);
        return;
      }
      const curG = activeState[r][c] && activeState[r][c].g ? activeState[r][c].g : null;
      const nextSpec = pickUniqueGlyphAndColor(activeState, r, c, curG);
      placeTile(r, c, nextSpec, 'enter-left');
    });

    if ('IntersectionObserver' in window && stage) {
      const obs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          isInViewport = entry.isIntersecting;
        });
      }, { threshold: 0.1 });
      obs.observe(stage);
    }

    runCascadeSequence(0);
  }

  function initAboutGlyphFlipCards() {
    const flipSlots = document.querySelectorAll('.glyph-flip-tile[data-glyph]');
    if (!flipSlots.length) return;
    flipSlots.forEach(slot => {
      const g = slot.dataset.glyph || 'clover';
      const c = slot.dataset.color || '#ff6200';
      const label = slot.dataset.label || '';
      slot.innerHTML = createGlyphSvg(g, c) + (label ? `<span class="glyph-flip-label">${label}</span>` : '');
    });
  }

  function initFloatingScrollGlyphs() {
    const floatingShapes = document.querySelectorAll('.story-shape[data-glyph]');
    floatingShapes.forEach(el => {
      const g = el.dataset.glyph || 'starBrackets';
      const c = el.dataset.color || '#ff6200';
      el.innerHTML = createGlyphSvg(g, c);
    });
  }

  function initAll() {
    initFloatingScrollGlyphs();
    initAboutGlyphFlipCards();
    initMosaic();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})(window, document);
