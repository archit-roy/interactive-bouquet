// Main Studio Controller — Bouquet Studio Redesign
(function () {
  const F = window.BouquetFlowers;
  const V = window.BouquetVessels;
  const S = window.BouquetScenes;

  const LOGICAL_W = 700;
  const LOGICAL_H = 800;

  const state = {
    theme: 'dark',
    items: [], // { id, type, x, y, size, rotation, petalCount, petalColor, stemColor }
    selectedId: null,
    brush: {
      type: 'rose',
      size: 54,
      rotation: 0,
      petalCount: 7,
      petalColor: '#e25b76',
      stemColor: '#2e6338'
    },
    vesselMode: 'wrap', // 'pot' | 'wrap' | 'none'
    potShape: 'pot',
    potDesign: 'botanical',
    potColor: '#c46c49',
    wrapStyle: 'brown-kraft',
    ribbonStyle: 'classic-bow',
    ribbonColor: '#a62639',
    vesselScale: 1.0,
    scene: 'dark-forest',
    frame: 'gold-line',
    showGuide: true,
    card: {
      to: '',
      from: '',
      message: '',
      date: '',
      font: 'cormorant',
      seal: 'heart',
      x: 436,
      y: 42,
      visible: true
    }
  };

  let history = [];
  let redoStack = [];
  let nextId = 1;

  // Interaction state
  let dragMode = null; // 'flower' | 'rotate' | 'card'
  let dragOffset = { x: 0, y: 0 };
  let dragMoved = false;

  // DOM References
  const canvas = document.getElementById('bouquetCanvas');
  const ctx = canvas.getContext('2d');
  const sidebar = document.getElementById('sidebar');

  const PRESETS = [
    {
      id: 'kraft-roses',
      name: 'Signature Kraft Roses',
      tag: 'Brown Paper',
      desc: 'Classic hand-tied brown kraft wrap with crimson bow, velvet roses, baby\'s breath & eucalyptus.',
      apply: () => ({
        vesselMode: 'wrap',
        wrapStyle: 'brown-kraft',
        ribbonStyle: 'classic-bow',
        ribbonColor: '#a62639',
        vesselScale: 1.02,
        scene: 'blush-silk',
        frame: 'gold-line',
        items: [
          { type: 'eucalyptus', x: 255, y: 390, size: 64, rotation: -32, petalCount: 8, petalColor: '#769a7b', stemColor: '#4b7a53' },
          { type: 'eucalyptus', x: 445, y: 388, size: 64, rotation: 30, petalCount: 8, petalColor: '#769a7b', stemColor: '#4b7a53' },
          { type: 'babysbreath', x: 295, y: 332, size: 54, rotation: -14, petalCount: 11, petalColor: '#ffffff', stemColor: '#5b9662' },
          { type: 'babysbreath', x: 412, y: 336, size: 54, rotation: 16, petalCount: 11, petalColor: '#ffffff', stemColor: '#5b9662' },
          { type: 'rose', x: 350, y: 312, size: 62, rotation: 0, petalCount: 7, petalColor: '#b6243f', stemColor: '#2e6338' },
          { type: 'rose', x: 290, y: 395, size: 58, rotation: -12, petalCount: 7, petalColor: '#e25b76', stemColor: '#2e6338' },
          { type: 'rose', x: 408, y: 398, size: 58, rotation: 10, petalCount: 7, petalColor: '#e25b76', stemColor: '#2e6338' },
          { type: 'peony', x: 350, y: 418, size: 64, rotation: 6, petalCount: 10, petalColor: '#f7b2cc', stemColor: '#3f7e49' }
        ]
      })
    },
    {
      id: 'white-peonies',
      name: 'White Paper Peonies',
      tag: 'White Paper',
      desc: 'Crisp florist white wrap with champagne satin ribbon, blush peonies, sakura & olive branches.',
      apply: () => ({
        vesselMode: 'wrap',
        wrapStyle: 'white-linen',
        ribbonStyle: 'trailing-silk',
        ribbonColor: '#cfa953',
        vesselScale: 1.0,
        scene: 'sunlit-window',
        frame: 'double',
        items: [
          { type: 'olive', x: 252, y: 376, size: 66, rotation: -34, petalCount: 8, petalColor: '#769a7b', stemColor: '#4f6d2e' },
          { type: 'olive', x: 448, y: 376, size: 66, rotation: 34, petalCount: 8, petalColor: '#769a7b', stemColor: '#4f6d2e' },
          { type: 'cherry', x: 304, y: 320, size: 50, rotation: -18, petalCount: 5, petalColor: '#f7b2cc', stemColor: '#6f4e2e' },
          { type: 'cherry', x: 402, y: 325, size: 48, rotation: 22, petalCount: 5, petalColor: '#fff5dc', stemColor: '#6f4e2e' },
          { type: 'peony', x: 352, y: 345, size: 66, rotation: 0, petalCount: 10, petalColor: '#f7b2cc', stemColor: '#3f7e49' },
          { type: 'peony', x: 294, y: 410, size: 58, rotation: -10, petalCount: 9, petalColor: '#fff5dc', stemColor: '#3f7e49' },
          { type: 'peony', x: 408, y: 412, size: 58, rotation: 12, petalCount: 9, petalColor: '#f48982', stemColor: '#3f7e49' },
          { type: 'babysbreath', x: 352, y: 446, size: 50, rotation: 0, petalCount: 10, petalColor: '#ffffff', stemColor: '#5b9662' }
        ]
      })
    },
    {
      id: 'terracotta-meadow',
      name: 'Sunlit Meadow Pot',
      tag: 'Etched Pot',
      desc: 'Botanical-etched terracotta flower pot brimming with sunflowers, daisies, lavender & fern.',
      apply: () => ({
        vesselMode: 'pot',
        potShape: 'pot',
        potDesign: 'botanical',
        potColor: '#c46c49',
        vesselScale: 1.0,
        scene: 'golden-hour',
        frame: 'ornate',
        items: [
          { type: 'fern', x: 256, y: 396, size: 66, rotation: -30, petalCount: 10, petalColor: '#4b7a53', stemColor: '#2e6338' },
          { type: 'fern', x: 444, y: 396, size: 66, rotation: 30, petalCount: 10, petalColor: '#4b7a53', stemColor: '#2e6338' },
          { type: 'lavender', x: 292, y: 332, size: 62, rotation: -16, petalCount: 9, petalColor: '#9478d6', stemColor: '#5b9662' },
          { type: 'lavender', x: 412, y: 334, size: 62, rotation: 15, petalCount: 9, petalColor: '#9478d6', stemColor: '#5b9662' },
          { type: 'sunflower', x: 352, y: 352, size: 68, rotation: 4, petalCount: 14, petalColor: '#f6d258', stemColor: '#2e6338' },
          { type: 'daisy', x: 288, y: 432, size: 52, rotation: -8, petalCount: 12, petalColor: '#ffffff', stemColor: '#3f7e49' },
          { type: 'daisy', x: 416, y: 434, size: 52, rotation: 10, petalCount: 12, petalColor: '#fff5dc', stemColor: '#3f7e49' }
        ]
      })
    },
    {
      id: 'starlit-urn',
      name: 'Starlit Velvet Urn',
      tag: 'Heart Crest',
      desc: 'Midnight slate garden urn with heart crest, deep crimson roses, ivory lilies & eucalyptus.',
      apply: () => ({
        vesselMode: 'pot',
        potShape: 'urn',
        potDesign: 'heart',
        potColor: '#28364a',
        vesselScale: 1.0,
        scene: 'starlit-garden',
        frame: 'ornate',
        items: [
          { type: 'eucalyptus', x: 245, y: 405, size: 66, rotation: -35, petalCount: 8, petalColor: '#769a7b', stemColor: '#26452d' },
          { type: 'eucalyptus', x: 455, y: 405, size: 66, rotation: 35, petalCount: 8, petalColor: '#769a7b', stemColor: '#26452d' },
          { type: 'lily', x: 304, y: 338, size: 60, rotation: -18, petalCount: 6, petalColor: '#fff5dc', stemColor: '#2e6338' },
          { type: 'lily', x: 402, y: 342, size: 60, rotation: 16, petalCount: 6, petalColor: '#fff5dc', stemColor: '#2e6338' },
          { type: 'rose', x: 350, y: 392, size: 64, rotation: 0, petalCount: 8, petalColor: '#b6243f', stemColor: '#26452d' },
          { type: 'rose', x: 292, y: 444, size: 54, rotation: -12, petalCount: 7, petalColor: '#e25b76', stemColor: '#26452d' },
          { type: 'rose', x: 412, y: 444, size: 54, rotation: 14, petalCount: 7, petalColor: '#e25b76', stemColor: '#26452d' }
        ]
      })
    }
  ];

  // ================= HISTORY =================
  function cloneSnapshot() {
    return JSON.stringify({
      items: state.items,
      vesselMode: state.vesselMode,
      potShape: state.potShape,
      potDesign: state.potDesign,
      potColor: state.potColor,
      wrapStyle: state.wrapStyle,
      ribbonStyle: state.ribbonStyle,
      ribbonColor: state.ribbonColor,
      vesselScale: state.vesselScale,
      scene: state.scene,
      frame: state.frame
    });
  }

  function pushHistory() {
    history.push(cloneSnapshot());
    if (history.length > 40) history.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function restoreSnapshot(json) {
    const snap = JSON.parse(json);
    Object.assign(state, snap);
    state.selectedId = null;
    syncAllUI();
    render();
  }

  function undo() {
    if (!history.length) return;
    redoStack.push(cloneSnapshot());
    const prev = history.pop();
    restoreSnapshot(prev);
    updateHistoryButtons();
    showToast('Undone');
  }

  function redo() {
    if (!redoStack.length) return;
    history.push(cloneSnapshot());
    const next = redoStack.pop();
    restoreSnapshot(next);
    updateHistoryButtons();
    showToast('Redone');
  }

  function updateHistoryButtons() {
    document.getElementById('btnUndo').disabled = history.length === 0;
    document.getElementById('btnRedo').disabled = redoStack.length === 0;
  }

  // ================= RENDERING =================
  function setupCanvasDPI(targetCanvas, forceScale) {
    const dpr = forceScale || Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
    const w = LOGICAL_W * dpr;
    const h = LOGICAL_H * dpr;
    if (targetCanvas.width !== w || targetCanvas.height !== h) {
      targetCanvas.width = w;
      targetCanvas.height = h;
    }
    const c = targetCanvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return c;
  }

  function renderSceneTo(targetCanvas, options = {}) {
    const { isExport = false, hideSelection = false, forceScale = null } = options;
    const c = setupCanvasDPI(targetCanvas, forceScale);
    const W = LOGICAL_W;
    const H = LOGICAL_H;

    c.clearRect(0, 0, W, H);
    S.drawBackground(c, W, H, state.scene);

    const anchor = V.getAnchor(W, H, state);

    // Optional placement guide arc (never in export)
    if (!isExport && state.showGuide) {
      const sc = S.getScene(state.scene);
      c.save();
      c.setLineDash([5, 6]);
      c.strokeStyle = sc.isDark ? 'rgba(229, 203, 124, 0.25)' : 'rgba(130, 96, 30, 0.26)';
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(anchor.cx, anchor.mouthY - 22, 168, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
      c.restore();
    }

    // 1. Vessel Back (interior pot mouth or back paper sheet)
    V.drawBack(c, W, H, state);

    // 2. Stems (tucked smoothly into vessel opening)
    state.items.forEach((item, idx) => {
      const spreadX = (item.x - anchor.cx) * 0.14;
      F.drawStem(c, item, anchor.cx + spreadX, anchor.stemTargetY + (idx % 3) * 4);
    });

    // 3. Vessel Front (pot body or folded kraft/white paper + tied ribbon)
    V.drawFront(c, W, H, state);

    // 4. Blooms & Greenery on top
    state.items.forEach(item => {
      F.drawBloom(c, item);
    });

    // 5. Selection Gizmo & Rotation Handle
    if (!isExport && !hideSelection && state.selectedId !== null) {
      const sel = state.items.find(it => it.id === state.selectedId);
      if (sel) {
        drawSelectionGizmo(c, sel);
      }
    }

    // 6. Keepsake Frame
    S.drawFrame(c, W, H, state.frame, state.scene, state.card);

    // 7. Gift Note Card
    S.drawCardOnCanvas(c, state.card, isExport);
  }

  function drawSelectionGizmo(c, sel) {
    const r = sel.size + 10;
    c.save();
    c.strokeStyle = 'rgba(229, 203, 124, 0.9)';
    c.lineWidth = 1.6;
    c.setLineDash([4, 4]);
    c.beginPath();
    c.arc(sel.x, sel.y, r, 0, Math.PI * 2);
    c.stroke();
    c.setLineDash([]);

    // Top rotation handle
    const hx = sel.x;
    const hy = sel.y - r - 18;
    c.beginPath();
    c.moveTo(sel.x, sel.y - r);
    c.lineTo(hx, hy);
    c.strokeStyle = 'rgba(229, 203, 124, 0.75)';
    c.stroke();

    c.fillStyle = '#141c14';
    c.strokeStyle = '#e5cb7c';
    c.lineWidth = 1.8;
    c.beginPath();
    c.arc(hx, hy, 10, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    c.fillStyle = '#e5cb7c';
    c.font = '12px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('↻', hx, hy + 0.5);
    c.restore();
  }

  function render() {
    renderSceneTo(canvas, { isExport: false });
    updateStatusAndFloriography();
  }

  // ================= HIT TESTING & POINTERS =================
  function getCanvasCoords(evt) {
    const rect = canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * LOGICAL_W,
      y: ((clientY - rect.top) / rect.height) * LOGICAL_H
    };
  }

  function hitTestFlower(px, py) {
    for (let i = state.items.length - 1; i >= 0; i--) {
      const it = state.items[i];
      const dx = px - it.x;
      const dy = py - it.y;
      const hitR = Math.max(26, it.size * 0.95);
      if (dx * dx + dy * dy <= hitR * hitR) return it;
    }
    return null;
  }

  function hitTestRotateHandle(px, py) {
    if (state.selectedId === null) return false;
    const sel = state.items.find(it => it.id === state.selectedId);
    if (!sel) return false;
    const hx = sel.x;
    const hy = sel.y - (sel.size + 10) - 18;
    return Math.hypot(px - hx, py - hy) <= 16;
  }

  function hitTestCard(px, py) {
    if (!state.card.visible) return false;
    if (!state.card.to && !state.card.from && !state.card.message && !state.card.date) return false;
    const b = S.getCardBounds(ctx, state.card);
    return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h;
  }

  function onPointerDown(evt) {
    if (evt.button === 2) return; // handled by contextmenu
    const { x, y } = getCanvasCoords(evt);
    dragMoved = false;

    if (hitTestRotateHandle(x, y)) {
      pushHistory();
      dragMode = 'rotate';
      return;
    }

    if (hitTestCard(x, y)) {
      const b = S.getCardBounds(ctx, state.card);
      dragMode = 'card';
      dragOffset = { x: x - b.x, y: y - b.y };
      return;
    }

    const hit = hitTestFlower(x, y);
    if (hit) {
      pushHistory();
      state.selectedId = hit.id;
      dragMode = 'flower';
      dragOffset = { x: x - hit.x, y: y - hit.y };
      syncBloomControls();
      render();
      return;
    }

    // Clicked empty space: close mobile drawer if open, or place bloom
    if (sidebar.classList.contains('mob-open')) {
      sidebar.classList.remove('mob-open');
      return;
    }

    // If currently editing, clicking empty space returns to Place Mode cleanly OR places new?
    // Returning to Place Mode when clicking empty space while editing prevents accidental clutter,
    // while clicking empty space in Place Mode places a new bloom immediately!
    if (state.selectedId !== null) {
      state.selectedId = null;
      syncBloomControls();
      render();
      return;
    }

    placeFlowerAt(x, y);
  }

  function onPointerMove(evt) {
    if (!dragMode) {
      const { x, y } = getCanvasCoords(evt);
      if (hitTestRotateHandle(x, y)) canvas.style.cursor = 'grab';
      else if (hitTestCard(x, y) || hitTestFlower(x, y)) canvas.style.cursor = 'move';
      else canvas.style.cursor = state.selectedId ? 'default' : 'crosshair';
      return;
    }
    evt.preventDefault();
    const { x, y } = getCanvasCoords(evt);
    dragMoved = true;

    if (dragMode === 'card') {
      const b = S.getCardBounds(ctx, state.card);
      state.card.x = Math.max(12, Math.min(LOGICAL_W - b.w - 12, x - dragOffset.x));
      state.card.y = Math.max(12, Math.min(LOGICAL_H - b.h - 12, y - dragOffset.y));
      render();
      return;
    }

    const sel = state.items.find(it => it.id === state.selectedId);
    if (!sel) return;

    if (dragMode === 'flower') {
      sel.x = Math.max(36, Math.min(LOGICAL_W - 36, x - dragOffset.x));
      sel.y = Math.max(36, Math.min(LOGICAL_H - 90, y - dragOffset.y));
      render();
    } else if (dragMode === 'rotate') {
      const ang = Math.atan2(y - sel.y, x - sel.x) * (180 / Math.PI) + 90;
      let norm = Math.round(ang);
      while (norm > 180) norm -= 360;
      while (norm < -180) norm += 360;
      sel.rotation = norm;
      syncBloomControls();
      render();
    }
  }

  function onPointerUp() {
    if (dragMode === 'flower' || dragMode === 'rotate') {
      if (!dragMoved && history.length) {
        // No actual move happened; discard redundant history snapshot
        history.pop();
        updateHistoryButtons();
      }
    }
    dragMode = null;
  }

  function onWheel(evt) {
    const { x, y } = getCanvasCoords(evt);
    const hit = hitTestFlower(x, y) || state.items.find(it => it.id === state.selectedId);
    if (!hit) return;
    evt.preventDefault();
    const delta = evt.deltaY < 0 ? 4 : -4;
    hit.size = Math.max(24, Math.min(110, hit.size + delta));
    if (state.selectedId === hit.id) syncBloomControls();
    render();
  }

  function onContextMenu(evt) {
    evt.preventDefault();
    const { x, y } = getCanvasCoords(evt);
    const hit = hitTestFlower(x, y);
    if (!hit) return;
    pushHistory();
    state.items = state.items.filter(it => it.id !== hit.id);
    if (state.selectedId === hit.id) state.selectedId = null;
    syncBloomControls();
    render();
    showToast('Bloom removed');
  }

  function placeFlowerAt(x, y) {
    pushHistory();
    const clampedY = Math.min(y, LOGICAL_H - 130);
    const newItem = {
      id: nextId++,
      type: state.brush.type,
      x,
      y: clampedY,
      size: state.brush.size,
      rotation: state.brush.rotation,
      petalCount: state.brush.petalCount,
      petalColor: state.brush.petalColor,
      stemColor: state.brush.stemColor
    };
    state.items.push(newItem);
    // Stay in Place Mode so user can keep placing effortlessly!
    render();
  }

  function quickAddBloom() {
    const anchor = V.getAnchor(LOGICAL_W, LOGICAL_H, state);
    const count = state.items.length;
    const angle = ((count % 7) - 3) * 0.24 + (Math.random() - 0.5) * 0.14;
    const dist = 145 + (count % 3) * 42 + Math.random() * 24;
    const x = anchor.cx + Math.sin(angle) * dist;
    const y = anchor.mouthY - 24 - Math.cos(angle) * dist * 0.88;
    placeFlowerAt(x, y);
  }

  // ================= RANDOMISE & PRESETS =================
  function randomiseBouquet() {
    pushHistory();
    const useWrap = Math.random() > 0.35;
    if (useWrap) {
      state.vesselMode = 'wrap';
      state.wrapStyle = Math.random() > 0.45 ? 'brown-kraft' : (Math.random() > 0.45 ? 'white-linen' : 'brown-white');
      state.ribbonStyle = ['classic-bow', 'trailing-silk', 'twine-tag'][Math.floor(Math.random() * 3)];
      state.ribbonColor = F.PETAL_SWATCHES[Math.floor(Math.random() * 6)].hex;
    } else {
      state.vesselMode = 'pot';
      state.potShape = V.POT_SHAPES[Math.floor(Math.random() * V.POT_SHAPES.length)].id;
      state.potDesign = V.POT_DESIGNS[Math.floor(Math.random() * V.POT_DESIGNS.length)].id;
      state.potColor = V.POT_COLORS[Math.floor(Math.random() * V.POT_COLORS.length)].hex;
    }

    const palette = [
      ['#b6243f', '#e25b76', '#f7b2cc', '#fff5dc'],
      ['#f48982', '#f7b28b', '#f6d258', '#ffffff'],
      ['#9478d6', '#d49ce8', '#f7b2cc', '#fff5dc']
    ][Math.floor(Math.random() * 3)];

    const anchor = V.getAnchor(LOGICAL_W, LOGICAL_H, state);
    const blooms = F.FLOWER_CATALOG.filter(f => f.category === 'bloom');
    const greens = F.FLOWER_CATALOG.filter(f => f.category === 'greenery');

    const items = [];
    // Back greenery
    for (let i = 0; i < 4; i++) {
      const g = greens[Math.floor(Math.random() * greens.length)];
      const ang = -0.75 + (i / 3) * 1.5;
      const dist = 175 + Math.random() * 35;
      items.push({
        id: nextId++,
        type: g.id,
        x: anchor.cx + Math.sin(ang) * dist,
        y: anchor.mouthY - 25 - Math.cos(ang) * dist * 0.86,
        size: 54 + Math.round(Math.random() * 14),
        rotation: Math.round(ang * 42),
        petalCount: g.defaultPetals,
        petalColor: g.id === 'babysbreath' ? '#ffffff' : '#6f9c74',
        stemColor: '#3f7e49'
      });
    }
    // Focal blooms
    for (let i = 0; i < 8; i++) {
      const b = blooms[Math.floor(Math.random() * blooms.length)];
      const ang = -0.65 + (i / 7) * 1.3 + (Math.random() - 0.5) * 0.14;
      const dist = 105 + (i % 3) * 44;
      items.push({
        id: nextId++,
        type: b.id,
        x: anchor.cx + Math.sin(ang) * dist,
        y: anchor.mouthY - 22 - Math.cos(ang) * dist * 0.88,
        size: 46 + Math.round(Math.random() * 18),
        rotation: Math.round(ang * 25),
        petalCount: b.defaultPetals,
        petalColor: palette[i % palette.length],
        stemColor: '#2e6338'
      });
    }

    state.items = items;
    state.selectedId = null;
    syncAllUI();
    render();
    showToast('Bouquet randomised ✦');
  }

  function applyPreset(preset) {
    pushHistory();
    const data = preset.apply();
    state.vesselMode = data.vesselMode;
    if (data.wrapStyle) state.wrapStyle = data.wrapStyle;
    if (data.ribbonStyle) state.ribbonStyle = data.ribbonStyle;
    if (data.ribbonColor) state.ribbonColor = data.ribbonColor;
    if (data.potShape) state.potShape = data.potShape;
    if (data.potDesign) state.potDesign = data.potDesign;
    if (data.potColor) state.potColor = data.potColor;
    state.vesselScale = data.vesselScale || 1.0;
    state.scene = data.scene;
    state.frame = data.frame;
    state.items = data.items.map(it => ({ ...it, id: nextId++ }));
    state.selectedId = null;
    syncAllUI();
    render();
    closeModals();
    showToast(`Applied "${preset.name}"`);
  }

  // ================= SHARING & GIFT UNWRAP =================
  function encodeGiftPayload() {
    const payload = {
      v: 2,
      items: state.items.map(({ type, x, y, size, rotation, petalCount, petalColor, stemColor }) => ({
        t: type, x: Math.round(x), y: Math.round(y), s: Math.round(size), r: Math.round(rotation),
        p: petalCount, pc: petalColor, sc: stemColor
      })),
      vm: state.vesselMode,
      ps: state.potShape,
      pd: state.potDesign,
      pc: state.potColor,
      ws: state.wrapStyle,
      rs: state.ribbonStyle,
      rc: state.ribbonColor,
      vs: state.vesselScale,
      sc: state.scene,
      fr: state.frame,
      cd: state.card
    };
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeGiftPayload(hashStr) {
    try {
      const b64 = hashStr.replace(/-/g, '+').replace(/_/g, '/');
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const json = new TextDecoder().decode(bytes);
      const p = JSON.parse(json);
      if (!p || !Array.isArray(p.items)) return null;
      return {
        items: p.items.map(it => ({
          id: nextId++,
          type: it.t, x: it.x, y: it.y, size: it.s, rotation: it.r,
          petalCount: it.p, petalColor: it.pc, stemColor: it.sc
        })),
        vesselMode: p.vm || 'wrap',
        potShape: p.ps || 'pot',
        potDesign: p.pd || 'botanical',
        potColor: p.pc || '#c46c49',
        wrapStyle: p.ws || 'brown-kraft',
        ribbonStyle: p.rs || 'classic-bow',
        ribbonColor: p.rc || '#a62639',
        vesselScale: p.vs || 1.0,
        scene: p.sc || 'dark-forest',
        frame: p.fr || 'gold-line',
        card: p.cd || state.card
      };
    } catch {
      return null;
    }
  }

  function openShareModal() {
    const encoded = encodeGiftPayload();
    const url = `${window.location.origin}${window.location.pathname}#gift=${encoded}`;
    document.getElementById('shareLinkInput').value = url;
    document.getElementById('shareModal').classList.remove('hidden');
  }

  function launchGiftReveal() {
    closeModals();
    const overlay = document.getElementById('giftRevealOverlay');
    const envStage = document.getElementById('envelopeStage');
    const unStage = document.getElementById('unwrappedStage');

    overlay.classList.remove('hidden');
    envStage.classList.remove('hidden');
    unStage.classList.add('hidden');

    const toName = state.card.to ? `For ${state.card.to}` : 'For Someone Special';
    const fromName = state.card.from ? `Sent with love by ${state.card.from}` : 'Hand-arranged just for you';
    document.getElementById('envRecipient').textContent = toName;
    document.getElementById('envSender').textContent = fromName;
    const sealGlyph = state.card.seal === 'flora' ? '✿' : (state.card.seal === 'star' ? '✦' : '♥');
    document.getElementById('envSealIcon').textContent = sealGlyph;

    spawnPetalRain();
  }

  function spawnPetalRain() {
    const layer = document.getElementById('petalRainLayer');
    layer.innerHTML = '';
    const cols = ['#f4b6c2', '#e25b76', '#fff2dc', '#f7c59f', '#d9a7eb'];
    for (let i = 0; i < 22; i++) {
      const el = document.createElement('span');
      el.className = 'falling-petal';
      el.style.left = `${(i * 4.7) % 100}%`;
      el.style.background = cols[i % cols.length];
      el.style.animationDuration = `${6 + (i % 5) * 1.4}s`;
      el.style.animationDelay = `${(i % 7) * -1.1}s`;
      layer.appendChild(el);
    }
  }

  function unwrapEnvelope() {
    document.getElementById('envelopeStage').classList.add('hidden');
    document.getElementById('unwrappedStage').classList.remove('hidden');

    document.getElementById('unwrapHeading').textContent = state.card.to
      ? `A Bouquet for ${state.card.to}`
      : 'Your Bespoke Bouquet';
    document.getElementById('unwrapTo').textContent = state.card.to ? `To: ${state.card.to}` : 'To: You';
    document.getElementById('unwrapMsg').textContent = state.card.message || 'Every bloom in this arrangement was chosen just for you.';
    document.getElementById('unwrapDate').textContent = state.card.date || '';
    document.getElementById('unwrapFrom').textContent = state.card.from ? `— ${state.card.from}` : '— With Love';

    const list = document.getElementById('unwrapMeaningsList');
    const uniqueTypes = [...new Set(state.items.map(i => i.type))];
    if (uniqueTypes.length === 0) {
      list.innerHTML = '<div class="flori-item">A blank botanical canvas waiting for its first stem.</div>';
    } else {
      list.innerHTML = uniqueTypes.map(t => {
        const meta = F.FLOWER_CATALOG.find(f => f.id === t);
        return meta ? `<div class="flori-item"><strong>${meta.name}</strong> — ${meta.meaning}</div>` : '';
      }).join('');
    }

    const giftCanvas = document.getElementById('giftCanvas');
    renderSceneTo(giftCanvas, { isExport: true, forceScale: 3 });
  }

  let currentExportUrl = null;
  let currentExportBlob = null;

  function renderExportBlob() {
    return new Promise(resolve => {
      const off = document.createElement('canvas');
      renderSceneTo(off, { isExport: true, forceScale: 3 }); // Crisp 2100x2400 HD PNG
      off.toBlob(blob => {
        if (blob) {
          resolve(blob);
          return;
        }
        // Fallback if toBlob returns null
        const dataUrl = off.toDataURL('image/png');
        const bin = atob(dataUrl.split(',')[1]);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        resolve(new Blob([arr], { type: 'image/png' }));
      }, 'image/png');
    });
  }

  function triggerBlobDownload(blob) {
    if (currentExportUrl) URL.revokeObjectURL(currentExportUrl);
    currentExportBlob = blob;
    currentExportUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'bouquet-studio-hd.png';
    link.href = currentExportUrl;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function isTouchMobile() {
    return window.matchMedia('(pointer: coarse)').matches ||
      /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }

  function openImageSaveModal(blob) {
    closeModals();
    if (currentExportUrl) URL.revokeObjectURL(currentExportUrl);
    currentExportBlob = blob;
    currentExportUrl = URL.createObjectURL(blob);
    const img = document.getElementById('savedBouquetImg');
    img.src = currentExportUrl;
    document.getElementById('imageSaveModal').classList.remove('hidden');
  }

  async function shareBouquetImage() {
    const blob = await renderExportBlob();
    const file = new File([blob], 'bouquet-studio-hd.png', { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Bouquet Studio',
          text: state.card.to ? `A bespoke bouquet for ${state.card.to}` : 'A bespoke bouquet for you'
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // Fallback when browser doesn't support native file sharing
    openImageSaveModal(blob);
    showToast('Tap Download or press & hold image');
  }

  async function exportPNG() {
    const blob = await renderExportBlob();
    if (isTouchMobile()) {
      // Mobile Safari / in-app browsers frequently block silent <a download>;
      // show the HD image modal with native Share / Save to Photos + Download!
      openImageSaveModal(blob);
      triggerBlobDownload(blob);
      showToast('HD image ready — Save or Share');
    } else {
      triggerBlobDownload(blob);
      showToast('Downloaded 2100×2400 HD PNG ✓');
    }
  }

  // ================= UI BUILDING & SYNC =================
  function buildUI() {
    // 1. Blooms & Greenery grids
    const flowerGrid = document.getElementById('flowerGrid');
    const greeneryGrid = document.getElementById('greeneryGrid');
    F.FLOWER_CATALOG.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.type = item.id;
      const c = document.createElement('canvas');
      c.width = 48;
      c.height = 48;
      F.drawThumbnail(c, item.id, state.brush.petalColor);
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = item.name;
      btn.appendChild(c);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => selectBloomType(item.id));
      (item.category === 'bloom' ? flowerGrid : greeneryGrid).appendChild(btn);
    });

    // 2. Petal & Stem Swatches
    const petalSwatches = document.getElementById('petalSwatches');
    F.PETAL_SWATCHES.forEach(sw => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch-btn';
      b.style.background = sw.hex;
      b.title = sw.name;
      b.dataset.hex = sw.hex;
      b.addEventListener('click', () => selectPetalColor(sw.hex, sw.name));
      petalSwatches.appendChild(b);
    });

    const stemSwatches = document.getElementById('stemSwatches');
    F.STEM_SWATCHES.forEach(sw => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch-btn';
      b.style.background = sw.hex;
      b.title = sw.name;
      b.dataset.hex = sw.hex;
      b.addEventListener('click', () => selectStemColor(sw.hex, sw.name));
      stemSwatches.appendChild(b);
    });

    // 3. Pot Shapes & Surface Designs
    const potShapeGrid = document.getElementById('potShapeGrid');
    V.POT_SHAPES.forEach(sh => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.shape = sh.id;
      const c = document.createElement('canvas');
      c.width = 50;
      c.height = 50;
      btn.appendChild(c);
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = sh.name;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.potShape = sh.id;
        syncVesselControls();
        render();
      });
      potShapeGrid.appendChild(btn);
    });

    const potDesignGrid = document.getElementById('potDesignGrid');
    V.POT_DESIGNS.forEach(ds => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.design = ds.id;
      const c = document.createElement('canvas');
      c.width = 50;
      c.height = 50;
      btn.appendChild(c);
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = ds.name;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.potDesign = ds.id;
        syncVesselControls();
        render();
      });
      potDesignGrid.appendChild(btn);
    });

    const potSwatches = document.getElementById('potSwatches');
    V.POT_COLORS.forEach(sw => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch-btn';
      b.style.background = sw.hex;
      b.title = sw.name;
      b.dataset.hex = sw.hex;
      b.addEventListener('click', () => {
        pushHistory();
        state.potColor = sw.hex;
        syncVesselControls();
        render();
      });
      potSwatches.appendChild(b);
    });

    // 4. Paper Wraps & Ribbons
    const wrapGrid = document.getElementById('wrapGrid');
    V.WRAP_STYLES.forEach(wr => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.wrap = wr.id;
      const c = document.createElement('canvas');
      c.width = 60;
      c.height = 60;
      btn.appendChild(c);
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = wr.name;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.wrapStyle = wr.id;
        syncVesselControls();
        render();
      });
      wrapGrid.appendChild(btn);
    });

    const ribbonStyleGrid = document.getElementById('ribbonStyleGrid');
    V.RIBBON_STYLES.forEach(rs => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.ribbon = rs.id;
      btn.style.padding = '10px 6px';
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = rs.name;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.ribbonStyle = rs.id;
        syncVesselControls();
        render();
      });
      ribbonStyleGrid.appendChild(btn);
    });

    const ribbonSwatches = document.getElementById('ribbonSwatches');
    V.RIBBON_COLORS.forEach(sw => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch-btn';
      b.style.background = sw.hex;
      b.title = sw.name;
      b.dataset.hex = sw.hex;
      b.addEventListener('click', () => {
        pushHistory();
        state.ribbonColor = sw.hex;
        syncVesselControls();
        render();
      });
      ribbonSwatches.appendChild(b);
    });

    // 5. Scenes & Frames
    const sceneGrid = document.getElementById('sceneGrid');
    S.SCENES.forEach(sc => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scene-card';
      btn.dataset.scene = sc.id;
      const th = document.createElement('span');
      th.className = 'scene-thumb';
      th.style.background = sc.thumb;
      const lbl = document.createElement('span');
      lbl.className = 'scene-label';
      lbl.textContent = sc.name;
      btn.appendChild(th);
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.scene = sc.id;
        syncSceneControls();
        render();
      });
      sceneGrid.appendChild(btn);
    });

    const frameGrid = document.getElementById('frameGrid');
    S.FRAMES.forEach(fr => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card';
      btn.dataset.frame = fr.id;
      btn.style.padding = '10px 4px';
      const lbl = document.createElement('span');
      lbl.className = 'card-name';
      lbl.textContent = fr.name;
      btn.appendChild(lbl);
      btn.addEventListener('click', () => {
        pushHistory();
        state.frame = fr.id;
        syncSceneControls();
        render();
      });
      frameGrid.appendChild(btn);
    });

    // 6. Presets Modal Grid
    const presetsGrid = document.getElementById('presetsGrid');
    PRESETS.forEach(pr => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-item';
      btn.innerHTML = `
        <div class="preset-top">
          <span class="preset-name">${pr.name}</span>
          <span class="preset-tag">${pr.tag}</span>
        </div>
        <div class="preset-desc">${pr.desc}</div>
      `;
      btn.addEventListener('click', () => applyPreset(pr));
      presetsGrid.appendChild(btn);
    });
  }

  function getActiveTarget() {
    if (state.selectedId !== null) {
      return state.items.find(it => it.id === state.selectedId) || state.brush;
    }
    return state.brush;
  }

  function selectBloomType(typeId) {
    const meta = F.FLOWER_CATALOG.find(f => f.id === typeId);
    const target = getActiveTarget();
    if (state.selectedId !== null) pushHistory();
    target.type = typeId;
    if (meta) target.petalCount = meta.defaultPetals;
    if (meta && meta.category === 'greenery' && typeId !== 'babysbreath' && state.selectedId === null) {
      target.petalColor = '#65986d';
    }
    syncBloomControls();
    if (state.selectedId !== null) render();
  }

  function selectPetalColor(hex) {
    const target = getActiveTarget();
    if (state.selectedId !== null) pushHistory();
    target.petalColor = hex;
    syncBloomControls();
    if (state.selectedId !== null) render();
  }

  function selectStemColor(hex) {
    const target = getActiveTarget();
    if (state.selectedId !== null) pushHistory();
    target.stemColor = hex;
    syncBloomControls();
    if (state.selectedId !== null) render();
  }

  function syncBloomControls() {
    const editing = state.selectedId !== null;
    const sel = editing ? state.items.find(it => it.id === state.selectedId) : null;
    const target = sel || state.brush;

    const editBanner = document.getElementById('editBanner');
    const floatBar = document.getElementById('floatingToolbar');

    if (sel) {
      const meta = F.FLOWER_CATALOG.find(f => f.id === sel.type);
      const label = meta ? meta.name : 'Bloom';
      editBanner.classList.remove('hidden');
      floatBar.classList.remove('hidden');
      document.getElementById('editTargetName').textContent = `Editing ${label}`;
      document.getElementById('floatSelLabel').textContent = label;
    } else {
      editBanner.classList.add('hidden');
      floatBar.classList.add('hidden');
    }

    document.querySelectorAll('#flowerGrid .choice-card, #greeneryGrid .choice-card').forEach(card => {
      card.classList.toggle('active', card.dataset.type === target.type);
    });

    document.querySelectorAll('#petalSwatches .swatch-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.hex.toLowerCase() === target.petalColor.toLowerCase());
    });
    const pSw = F.PETAL_SWATCHES.find(s => s.hex.toLowerCase() === target.petalColor.toLowerCase());
    document.getElementById('petalColorName').textContent = pSw ? pSw.name : target.petalColor;

    document.querySelectorAll('#stemSwatches .swatch-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.hex.toLowerCase() === target.stemColor.toLowerCase());
    });
    const sSw = F.STEM_SWATCHES.find(s => s.hex.toLowerCase() === target.stemColor.toLowerCase());
    document.getElementById('stemColorName').textContent = sSw ? sSw.name : target.stemColor;

    document.getElementById('rangeSize').value = target.size;
    document.getElementById('valSize').textContent = target.size;
    document.getElementById('rangeRotation').value = target.rotation;
    document.getElementById('valRotation').textContent = `${target.rotation}°`;
    document.getElementById('rangePetals').value = target.petalCount;
    document.getElementById('valPetals').textContent = target.petalCount;
  }

  function syncVesselControls() {
    document.querySelectorAll('#vesselModeSwitch .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.vmode === state.vesselMode);
    });

    document.getElementById('potControls').classList.toggle('hidden', state.vesselMode !== 'pot');
    document.getElementById('wrapControls').classList.toggle('hidden', state.vesselMode !== 'wrap');
    document.getElementById('vesselScaleGroup').classList.toggle('hidden', state.vesselMode === 'none');

    // Refresh pot shape & design thumbnails with current pot color & design
    document.querySelectorAll('#potShapeGrid .choice-card').forEach(c => {
      c.classList.toggle('active', c.dataset.shape === state.potShape);
      V.drawPotThumbnail(c.querySelector('canvas'), c.dataset.shape, state.potDesign, state.potColor);
    });

    document.querySelectorAll('#potDesignGrid .choice-card').forEach(c => {
      c.classList.toggle('active', c.dataset.design === state.potDesign);
      V.drawPotThumbnail(c.querySelector('canvas'), state.potShape, c.dataset.design, state.potColor);
    });

    document.querySelectorAll('#potSwatches .swatch-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.hex.toLowerCase() === state.potColor.toLowerCase());
    });
    const pd = V.POT_DESIGNS.find(d => d.id === state.potDesign);
    document.getElementById('potDesignName').textContent = pd ? pd.name : '';
    const pc = V.POT_COLORS.find(c => c.hex.toLowerCase() === state.potColor.toLowerCase());
    document.getElementById('potColorName').textContent = pc ? pc.name : '';

    // Paper wraps & ribbons
    document.querySelectorAll('#wrapGrid .choice-card').forEach(c => {
      c.classList.toggle('active', c.dataset.wrap === state.wrapStyle);
      V.drawWrapThumbnail(c.querySelector('canvas'), c.dataset.wrap, state.ribbonColor);
    });
    const ws = V.WRAP_STYLES.find(w => w.id === state.wrapStyle);
    document.getElementById('wrapStyleName').textContent = ws ? ws.name : '';

    document.querySelectorAll('#ribbonStyleGrid .choice-card').forEach(c => {
      c.classList.toggle('active', c.dataset.ribbon === state.ribbonStyle);
    });

    document.querySelectorAll('#ribbonSwatches .swatch-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.hex.toLowerCase() === state.ribbonColor.toLowerCase());
    });
    const rc = V.RIBBON_COLORS.find(r => r.hex.toLowerCase() === state.ribbonColor.toLowerCase());
    document.getElementById('ribbonColorName').textContent = rc ? rc.name : '';

    document.getElementById('rangeVesselScale').value = state.vesselScale;
    document.getElementById('valVesselScale').textContent = `${state.vesselScale.toFixed(2)}×`;
  }

  function syncSceneControls() {
    document.querySelectorAll('#sceneGrid .scene-card').forEach(c => {
      c.classList.toggle('active', c.dataset.scene === state.scene);
    });
    document.getElementById('sceneNameLabel').textContent = S.getScene(state.scene).name;

    document.querySelectorAll('#frameGrid .choice-card').forEach(c => {
      c.classList.toggle('active', c.dataset.frame === state.frame);
    });

    document.getElementById('toggleGuide').checked = state.showGuide;
  }

  function syncCardControls() {
    document.getElementById('cardTo').value = state.card.to || '';
    document.getElementById('cardFrom').value = state.card.from || '';
    document.getElementById('cardMsg').value = state.card.message || '';
    document.getElementById('cardDate').value = state.card.date || '';

    document.querySelectorAll('#cardFontRow .font-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.font === state.card.font);
    });
    document.querySelectorAll('#waxSealRow .seal-opt').forEach(b => {
      b.classList.toggle('active', b.dataset.seal === state.card.seal);
    });
    document.getElementById('btnToggleCardVis').textContent = state.card.visible ? '👁 Hide on Canvas' : '👁 Show on Canvas';
  }

  function syncAllUI() {
    syncBloomControls();
    syncVesselControls();
    syncSceneControls();
    syncCardControls();
  }

  function updateStatusAndFloriography() {
    document.getElementById('statusCount').textContent = `Stems: ${state.items.length}`;

    let vesselLabel = 'No Vessel';
    if (state.vesselMode === 'wrap') {
      const ws = V.WRAP_STYLES.find(w => w.id === state.wrapStyle);
      const rc = V.RIBBON_COLORS.find(r => r.hex.toLowerCase() === state.ribbonColor.toLowerCase());
      vesselLabel = state.ribbonStyle === 'none'
        ? (ws ? ws.name : 'Paper Wrap')
        : `${ws ? ws.name : 'Wrap'} · ${rc ? rc.name : 'Ribbon'}`;
    } else if (state.vesselMode === 'pot') {
      const ps = V.POT_SHAPES.find(p => p.id === state.potShape);
      const pd = V.POT_DESIGNS.find(d => d.id === state.potDesign);
      vesselLabel = `${ps ? ps.name : 'Pot'} · ${pd ? pd.name : ''}`;
    }
    document.getElementById('statusVessel').textContent = vesselLabel;

    const sel = state.selectedId !== null ? state.items.find(it => it.id === state.selectedId) : null;
    const meta = sel ? F.FLOWER_CATALOG.find(f => f.id === sel.type) : null;
    document.getElementById('statusContext').textContent = meta
      ? `Editing ${meta.name} · Drag to move or use toolbar`
      : 'Click canvas to place · Click bloom to edit';

    const floriBox = document.getElementById('floriographyBox');
    const uniqueTypes = [...new Set(state.items.map(i => i.type))];
    if (!uniqueTypes.length) {
      floriBox.textContent = 'Add blooms to see the hidden floral meaning of your bouquet.';
    } else {
      floriBox.innerHTML = uniqueTypes.map(t => {
        const m = F.FLOWER_CATALOG.find(f => f.id === t);
        return m ? `<div class="flori-item"><strong>${m.name}:</strong> ${m.meaning}</div>` : '';
      }).join('');
    }
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    // Tabs (Desktop & Mobile)
    function switchTab(tabId, fromMobile) {
      document.querySelectorAll('.tab-btn').forEach(b => {
        const active = b.dataset.tab === tabId;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      document.querySelectorAll('.mob-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabId);
      });
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.classList.toggle('active', p.id === `tab-${tabId}`);
      });
      if (fromMobile) {
        sidebar.classList.add('mob-open');
      }
    }

    document.querySelectorAll('.tab-btn').forEach(b => {
      b.addEventListener('click', () => switchTab(b.dataset.tab, false));
    });
    document.querySelectorAll('.mob-tab-btn').forEach(b => {
      b.addEventListener('click', () => {
        const alreadyOpen = sidebar.classList.contains('mob-open') && b.classList.contains('active');
        if (alreadyOpen) sidebar.classList.remove('mob-open');
        else switchTab(b.dataset.tab, true);
      });
    });

    document.getElementById('drawerClose').addEventListener('click', () => {
      sidebar.classList.remove('mob-open');
    });

    // Theme Toggle
    document.getElementById('themeToggle').addEventListener('click', () => {
      const isDark = document.body.classList.contains('dark');
      document.body.classList.toggle('dark', !isDark);
      document.body.classList.toggle('light', isDark);
      state.theme = isDark ? 'light' : 'dark';
      document.getElementById('themeIcon').textContent = isDark ? '☾' : '☀';
    });

    // Quick Add
    document.getElementById('btnQuickAdd').addEventListener('click', quickAddBloom);

    // Sliders (Size, Rotation, Petal Count)
    function bindBloomSlider(id, prop, fmt, displayId) {
      const el = document.getElementById(id);
      let pushedForDrag = false;
      el.addEventListener('pointerdown', () => { pushedForDrag = false; });
      el.addEventListener('input', () => {
        const target = getActiveTarget();
        if (state.selectedId !== null && !pushedForDrag) {
          pushHistory();
          pushedForDrag = true;
        }
        target[prop] = Number(el.value);
        document.getElementById(displayId).textContent = fmt(target[prop]);
        if (state.selectedId !== null) render();
      });
    }
    bindBloomSlider('rangeSize', 'size', v => `${v}`, 'valSize');
    bindBloomSlider('rangeRotation', 'rotation', v => `${v}°`, 'valRotation');
    bindBloomSlider('rangePetals', 'petalCount', v => `${v}`, 'valPetals');

    // Edit Actions (Sidebar Banner & Floating Canvas Toolbar)
    function doneEditing() {
      state.selectedId = null;
      syncBloomControls();
      render();
    }
    function deleteSelected() {
      if (state.selectedId === null) return;
      pushHistory();
      state.items = state.items.filter(it => it.id !== state.selectedId);
      state.selectedId = null;
      syncBloomControls();
      render();
      showToast('Bloom deleted');
    }
    function duplicateSelected() {
      const sel = state.items.find(it => it.id === state.selectedId);
      if (!sel) return;
      pushHistory();
      const copy = { ...sel, id: nextId++, x: Math.min(LOGICAL_W - 40, sel.x + 28), y: Math.max(40, sel.y - 18) };
      state.items.push(copy);
      state.selectedId = copy.id;
      syncBloomControls();
      render();
    }
    function moveLayer(dir) {
      const idx = state.items.findIndex(it => it.id === state.selectedId);
      if (idx === -1) return;
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= state.items.length) return;
      pushHistory();
      const [item] = state.items.splice(idx, 1);
      state.items.splice(newIdx, 0, item);
      render();
    }

    document.getElementById('btnDoneEdit').addEventListener('click', doneEditing);
    document.getElementById('floatDone').addEventListener('click', doneEditing);
    document.getElementById('btnDelete').addEventListener('click', deleteSelected);
    document.getElementById('floatDel').addEventListener('click', deleteSelected);
    document.getElementById('btnDuplicate').addEventListener('click', duplicateSelected);
    document.getElementById('floatDup').addEventListener('click', duplicateSelected);
    document.getElementById('btnLayerBack').addEventListener('click', () => moveLayer(-1));
    document.getElementById('floatBack').addEventListener('click', () => moveLayer(-1));
    document.getElementById('btnLayerFront').addEventListener('click', () => moveLayer(1));
    document.getElementById('floatFront').addEventListener('click', () => moveLayer(1));

    // Vessel Mode Segmented Control
    document.querySelectorAll('#vesselModeSwitch .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        pushHistory();
        state.vesselMode = btn.dataset.vmode;
        syncVesselControls();
        render();
      });
    });

    const scaleSlider = document.getElementById('rangeVesselScale');
    let pushedScale = false;
    scaleSlider.addEventListener('pointerdown', () => { pushedScale = false; });
    scaleSlider.addEventListener('input', () => {
      if (!pushedScale) { pushHistory(); pushedScale = true; }
      state.vesselScale = parseFloat(scaleSlider.value);
      document.getElementById('valVesselScale').textContent = `${state.vesselScale.toFixed(2)}×`;
      render();
    });

    // Guide Toggle
    document.getElementById('toggleGuide').addEventListener('change', e => {
      state.showGuide = e.target.checked;
      render();
    });

    // Card Inputs
    [
      ['cardTo', 'to'],
      ['cardFrom', 'from'],
      ['cardMsg', 'message'],
      ['cardDate', 'date']
    ].forEach(([id, prop]) => {
      document.getElementById(id).addEventListener('input', e => {
        state.card[prop] = e.target.value;
        render();
      });
    });

    document.querySelectorAll('#cardFontRow .font-opt').forEach(b => {
      b.addEventListener('click', () => {
        state.card.font = b.dataset.font;
        syncCardControls();
        render();
      });
    });

    document.querySelectorAll('#waxSealRow .seal-opt').forEach(b => {
      b.addEventListener('click', () => {
        state.card.seal = b.dataset.seal;
        syncCardControls();
        render();
      });
    });

    document.getElementById('btnResetCardPos').addEventListener('click', () => {
      state.card.x = 436;
      state.card.y = 42;
      state.card.visible = true;
      syncCardControls();
      render();
      showToast('Card position reset');
    });

    document.getElementById('btnToggleCardVis').addEventListener('click', () => {
      state.card.visible = !state.card.visible;
      syncCardControls();
      render();
    });

    // Header Actions
    document.getElementById('btnUndo').addEventListener('click', undo);
    document.getElementById('btnRedo').addEventListener('click', redo);
    document.getElementById('btnClear').addEventListener('click', () => {
      if (!state.items.length) return;
      pushHistory();
      state.items = [];
      state.selectedId = null;
      syncBloomControls();
      render();
      showToast('Canvas cleared');
    });

    document.getElementById('btnRandom').addEventListener('click', randomiseBouquet);
    document.getElementById('btnRandomMob').addEventListener('click', randomiseBouquet);
    document.getElementById('btnPresets').addEventListener('click', () => document.getElementById('presetsModal').classList.remove('hidden'));
    document.getElementById('btnPresetsMob').addEventListener('click', () => document.getElementById('presetsModal').classList.remove('hidden'));
    document.getElementById('closePresetsModal').addEventListener('click', closeModals);

    document.getElementById('btnShare').addEventListener('click', openShareModal);
    document.getElementById('closeShareModal').addEventListener('click', closeModals);
    document.getElementById('closeImageSaveModal').addEventListener('click', closeModals);
    document.getElementById('btnShareImageModal').addEventListener('click', shareBouquetImage);
    document.getElementById('btnNativeShareImg').addEventListener('click', shareBouquetImage);
    document.getElementById('btnDirectDownloadImg').addEventListener('click', () => {
      if (currentExportBlob) {
        triggerBlobDownload(currentExportBlob);
        showToast('Download started ✓');
      }
    });
    document.getElementById('btnCopyLink').addEventListener('click', () => {
      const inp = document.getElementById('shareLinkInput');
      inp.select();
      navigator.clipboard?.writeText(inp.value).then(() => showToast('Gift link copied ✉'))
        .catch(() => { document.execCommand('copy'); showToast('Gift link copied ✉'); });
    });
    document.getElementById('btnPreviewReveal').addEventListener('click', launchGiftReveal);
    document.getElementById('btnExportFromShare').addEventListener('click', exportPNG);
    document.getElementById('btnSave').addEventListener('click', exportPNG);

    // Gift Reveal Overlay Actions
    document.getElementById('btnUnwrapBouquet').addEventListener('click', unwrapEnvelope);
    document.getElementById('btnReplayEnvelope').addEventListener('click', launchGiftReveal);
    document.getElementById('btnShareGiftImg').addEventListener('click', shareBouquetImage);
    document.getElementById('btnSaveGiftPng').addEventListener('click', exportPNG);
    document.getElementById('btnEditGift').addEventListener('click', () => {
      document.getElementById('giftRevealOverlay').classList.add('hidden');
      if (window.location.hash.startsWith('#gift=')) {
        historyReplaceCleanHash();
      }
      syncAllUI();
      render();
    });

    // Backdrop click to close modals
    document.querySelectorAll('.modal-backdrop').forEach(m => {
      m.addEventListener('click', e => {
        if (e.target === m) closeModals();
      });
    });

    // Canvas Pointers
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);

    // Keyboard Shortcuts
    window.addEventListener('keydown', e => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (e.key === 'Escape') {
        closeModals();
        if (state.selectedId !== null) doneEditing();
        return;
      }
      if (state.selectedId !== null) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          deleteSelected();
        } else if (e.key === '[') {
          moveLayer(-1);
        } else if (e.key === ']') {
          moveLayer(1);
        } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
          e.preventDefault();
          const sel = state.items.find(it => it.id === state.selectedId);
          if (!sel) return;
          const step = e.shiftKey ? 14 : 4;
          if (e.key === 'ArrowLeft') sel.x -= step;
          if (e.key === 'ArrowRight') sel.x += step;
          if (e.key === 'ArrowUp') sel.y -= step;
          if (e.key === 'ArrowDown') sel.y += step;
          render();
        }
      }
    });
  }

  function historyReplaceCleanHash() {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }

  function closeModals() {
    document.querySelectorAll('.modal-backdrop').forEach(m => m.classList.add('hidden'));
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  // ================= INIT =================
  function init() {
    if (isTouchMobile()) {
      const hint = document.getElementById('canvasHint');
      if (hint) hint.textContent = 'Tap to place · Tap bloom to edit · Drag to move';
    }
    buildUI();
    bindEvents();

    // Check if opened via #gift=... link
    if (window.location.hash.startsWith('#gift=')) {
      const decoded = decodeGiftPayload(window.location.hash.slice(6));
      if (decoded) {
        Object.assign(state, decoded);
        syncAllUI();
        render();
        launchGiftReveal();
        return;
      }
    }

    // Default starter: Signature Kraft Roses so user immediately sees paper wrap + ribbon + blooms
    const starter = PRESETS[0].apply();
    state.vesselMode = starter.vesselMode;
    state.wrapStyle = starter.wrapStyle;
    state.ribbonStyle = starter.ribbonStyle;
    state.ribbonColor = starter.ribbonColor;
    state.vesselScale = starter.vesselScale;
    state.scene = starter.scene;
    state.frame = starter.frame;
    state.items = starter.items.map(it => ({ ...it, id: nextId++ }));

    syncAllUI();
    updateHistoryButtons();
    render();
  }

  init();
})();
