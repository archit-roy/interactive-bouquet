// Expanded Background Scenes, Keepsake Frames & Canvas Gift Card Renderer
window.BouquetScenes = (function () {
  const SCENES = [
    { id: 'dark-forest', name: 'Dark Forest', isDark: true, c1: '#182418', c2: '#090e09', thumb: 'radial-gradient(circle at 50% 42%, #223522, #090e09)' },
    { id: 'ivory-linen', name: 'Ivory Linen', isDark: false, c1: '#fbf8f0', c2: '#eadfc9', thumb: 'radial-gradient(circle at 50% 40%, #fdfaf3, #e6dac2)' },
    { id: 'blush-silk', name: 'Blush Silk', isDark: false, c1: '#ffe9ef', c2: '#f3c3cf', thumb: 'radial-gradient(circle at 50% 35%, #fff0f4, #f0bbc8)' },
    { id: 'golden-hour', name: 'Golden Hour', isDark: false, c1: '#ffe7c4', c2: '#df9467', thumb: 'linear-gradient(155deg, #fff0cf 0%, #f5b982 55%, #cf7b56 100%)' },
    { id: 'sunlit-window', name: 'Sunlit Window', isDark: false, c1: '#f9f2e4', c2: '#dfd1b8', thumb: 'linear-gradient(128deg, #fffaf0 28%, #e4d5bc 60%, #cbb899 100%)' },
    { id: 'sage-conservatory', name: 'Conservatory', isDark: false, c1: '#e6f0e6', c2: '#b8ccb9', thumb: 'radial-gradient(circle at 50% 30%, #f2f8f1, #b3cab4)' },
    { id: 'parisian-dusk', name: 'Parisian Dusk', isDark: true, c1: '#503d5e', c2: '#23192b', thumb: 'linear-gradient(165deg, #684f78 0%, #372843 60%, #1d1424 100%)' },
    { id: 'midnight-velvet', name: 'Midnight Velvet', isDark: true, c1: '#1b2742', c2: '#0b101d', thumb: 'radial-gradient(circle at 50% 38%, #26385e, #0a0f1c)' },
    { id: 'starlit-garden', name: 'Starlit Garden', isDark: true, c1: '#153437', c2: '#08181b', thumb: 'radial-gradient(circle at 50% 35%, #1d4a4d, #071618)' },
    { id: 'cherry-mist', name: 'Cherry Mist', isDark: false, c1: '#fdeef2', c2: '#f2cad7', thumb: 'radial-gradient(circle at 50% 35%, #fff5f8, #eec3d1)' },
    { id: 'carrara-marble', name: 'Carrara Marble', isDark: false, c1: '#f7f7f5', c2: '#e2e0db', thumb: 'linear-gradient(135deg, #ffffff 0%, #e9e7e2 60%, #d8d5ce 100%)' },
    { id: 'terracotta-clay', name: 'Warm Plaster', isDark: false, c1: '#f0cbb5', c2: '#c98160', thumb: 'radial-gradient(circle at 45% 32%, #f6d8c6, #c67d5c)' }
  ];

  const FRAMES = [
    { id: 'none', name: 'No Frame' },
    { id: 'gold-line', name: 'Gold Line' },
    { id: 'double', name: 'Double Mat' },
    { id: 'ornate', name: 'Ornate Corner' },
    { id: 'polaroid', name: 'Polaroid' }
  ];

  function getScene(id) {
    return SCENES.find(s => s.id === id) || SCENES[0];
  }

  function drawBackground(ctx, W, H, sceneId) {
    const sc = getScene(sceneId);
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.4, W * 0.08, W * 0.5, H * 0.52, W * 0.85);
    rg.addColorStop(0, sc.c1);
    rg.addColorStop(1, sc.c2);
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (sceneId === 'sunlit-window') {
      // Soft diagonal sunlight beams
      ctx.fillStyle = 'rgba(255, 250, 232, 0.34)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        const x0 = W * (0.08 + i * 0.28);
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + W * 0.16, 0);
        ctx.lineTo(x0 + W * 0.58, H);
        ctx.lineTo(x0 + W * 0.42, H);
        ctx.closePath();
        ctx.fill();
      }
    } else if (sceneId === 'starlit-garden' || sceneId === 'midnight-velvet') {
      // Fairy-light bokeh & tiny stars
      for (let i = 0; i < 26; i++) {
        const bx = ((i * 157 + 40) % (W - 60)) + 30;
        const by = ((i * 113 + 30) % (H * 0.78)) + 20;
        const br = 4 + (i % 5) * 4.5;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
        g.addColorStop(0, sceneId === 'starlit-garden' ? 'rgba(255, 232, 168, 0.42)' : 'rgba(218, 228, 255, 0.34)');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sceneId === 'cherry-mist') {
      // Floating soft petal bokeh
      for (let i = 0; i < 16; i++) {
        const px = ((i * 149 + 50) % (W - 60)) + 30;
        const py = ((i * 97 + 40) % (H * 0.72)) + 25;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(i * 0.7);
        ctx.fillStyle = 'rgba(244, 152, 182, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (sceneId === 'sage-conservatory') {
      // Faint botanical greenhouse arch silhouette
      ctx.strokeStyle = 'rgba(72, 108, 76, 0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.38, W * 0.38, Math.PI, 0);
      ctx.lineTo(W * 0.88, H * 0.92);
      ctx.moveTo(W * 0.12, H * 0.38);
      ctx.lineTo(W * 0.12, H * 0.92);
      ctx.stroke();
    } else if (sceneId === 'carrara-marble') {
      // Delicate marble veins
      ctx.strokeStyle = 'rgba(130, 128, 120, 0.14)';
      ctx.lineWidth = 1.4;
      for (let v = 0; v < 4; v++) {
        ctx.beginPath();
        ctx.moveTo(0, H * (0.18 + v * 0.22));
        ctx.bezierCurveTo(W * 0.3, H * (0.1 + v * 0.2), W * 0.65, H * (0.35 + v * 0.15), W, H * (0.24 + v * 0.2));
        ctx.stroke();
      }
    } else if (sceneId === 'ivory-linen') {
      // Subtle linen weave
      ctx.strokeStyle = 'rgba(140, 120, 85, 0.045)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    }

    // Ground table horizon surface for pots/wraps
    const floorGrad = ctx.createLinearGradient(0, H * 0.85, 0, H);
    floorGrad.addColorStop(0, sc.isDark ? 'rgba(0,0,0,0)' : 'rgba(65, 50, 30, 0)');
    floorGrad.addColorStop(1, sc.isDark ? 'rgba(0,0,0,0.34)' : 'rgba(65, 50, 30, 0.12)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, H * 0.85, W, H * 0.15);
    ctx.restore();
  }

  function drawFrame(ctx, W, H, frameId, sceneId, card) {
    if (frameId === 'none') return;
    const sc = getScene(sceneId);
    const ink = sc.isDark ? 'rgba(218, 186, 102, 0.72)' : 'rgba(142, 102, 34, 0.65)';
    ctx.save();

    if (frameId === 'gold-line') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, W - 40, H - 40);
    } else if (frameId === 'double') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, W - 36, H - 36);
      ctx.lineWidth = 1;
      ctx.strokeRect(26, 26, W - 52, H - 52);
    } else if (frameId === 'ornate') {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, 22, W - 44, H - 44);
      const len = 26;
      [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]].forEach(([x, y, sx, sy]) => {
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(x, y + sy * len);
        ctx.lineTo(x, y);
        ctx.lineTo(x + sx * len, y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x + sx * 8, y + sy * 8, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = ink;
        ctx.fill();
      });
    } else if (frameId === 'polaroid') {
      ctx.fillStyle = '#fcf9f1';
      // Top, Left, Right, Bottom mat
      ctx.fillRect(0, 0, W, 24);
      ctx.fillRect(0, 0, 24, H);
      ctx.fillRect(W - 24, 0, 24, H);
      ctx.fillRect(0, H - 72, W, 72);
      ctx.strokeStyle = 'rgba(130, 114, 86, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(24, 24, W - 48, H - 96);

      const caption = card.date
        ? card.date
        : (card.to ? `For ${card.to}` : 'Bespoke Bouquet');
      ctx.fillStyle = '#4e4332';
      ctx.font = 'italic 20px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(caption, W / 2, H - 30);
    }

    ctx.restore();
  }

  function getCardFont(fontKey, size) {
    if (fontKey === 'playfair') return `${size}px "Playfair Display", Georgia, serif`;
    if (fontKey === 'script') return `${Math.round(size * 1.32)}px "Great Vibes", cursive`;
    return `italic ${size}px "Cormorant Garamond", Georgia, serif`;
  }

  function wrapLines(ctx, text, maxW) {
    const words = (text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function getCardBounds(ctx, card) {
    const w = 224;
    ctx.save();
    ctx.font = getCardFont(card.font, 17);
    const lines = wrapLines(ctx, card.message || 'Thinking of you always.', w - 34);
    ctx.restore();
    const h = Math.max(108, 68 + lines.length * 22);
    return { x: card.x, y: card.y, w, h, lines };
  }

  function drawCardOnCanvas(ctx, card, isExport) {
    if (!card.visible) return;
    if (!card.to && !card.from && !card.message && !card.date) return;

    const { x, y, w, h, lines } = getCardBounds(ctx, card);
    ctx.save();

    // Paper card drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#fcf8ef';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 5);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Inner stationery border
    ctx.strokeStyle = '#d4c39e';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);

    // Drag dots handle (only in editor, not PNG export)
    if (!isExport) {
      ctx.fillStyle = '#b9aa8a';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(x + w / 2 + i * 6, y + 12, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // To line
    ctx.fillStyle = '#7b6c4f';
    ctx.font = 'italic 14px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'left';
    if (card.to) {
      ctx.fillText(`To: ${card.to}`, x + 16, y + 28);
    }

    // Message lines
    ctx.fillStyle = '#241e14';
    ctx.font = getCardFont(card.font, 17);
    const startY = card.to ? y + 52 : y + 38;
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, x + 16, startY + idx * 22);
    });

    // Footer From / Date
    ctx.fillStyle = '#6c5c40';
    ctx.font = '13px "Cormorant Garamond", Georgia, serif';
    if (card.date) {
      ctx.textAlign = 'left';
      ctx.fillText(card.date, x + 16, y + h - 14);
    }
    if (card.from) {
      ctx.textAlign = 'right';
      ctx.fillText(`— ${card.from}`, x + w - 16, y + h - 14);
    }

    // Optional Wax Seal badge on top-right corner
    if (card.seal && card.seal !== 'none') {
      const sx = x + w - 18;
      const sy = y + 16;
      const wg = ctx.createRadialGradient(sx - 3, sy - 3, 2, sx, sy, 14);
      wg.addColorStop(0, '#c84b5d');
      wg.addColorStop(1, '#7a1f2d');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(sx, sy, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#601620';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#fde6ea';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const glyph = card.seal === 'heart' ? '♥' : (card.seal === 'flora' ? '✿' : '✦');
      ctx.fillText(glyph, sx, sy + 0.5);
    }

    ctx.restore();
  }

  return {
    SCENES,
    FRAMES,
    getScene,
    drawBackground,
    drawFrame,
    getCardBounds,
    drawCardOnCanvas
  };
})();