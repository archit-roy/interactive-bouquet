// Botanical Blooms, Greenery & Stem Rendering
window.BouquetFlowers = (function () {
  const FLOWER_CATALOG = [
    { id: 'rose', name: 'Rose', category: 'bloom', defaultPetals: 7, meaning: 'Deep devotion & timeless love' },
    { id: 'peony', name: 'Peony', category: 'bloom', defaultPetals: 10, meaning: 'Romance & happy days together' },
    { id: 'tulip', name: 'Tulip', category: 'bloom', defaultPetals: 5, meaning: 'Warm affection & true care' },
    { id: 'daisy', name: 'Daisy', category: 'bloom', defaultPetals: 12, meaning: 'Gentle joy & sunlit mornings' },
    { id: 'lily', name: 'Lily', category: 'bloom', defaultPetals: 6, meaning: 'Grace & quiet admiration' },
    { id: 'sunflower', name: 'Sunflower', category: 'bloom', defaultPetals: 14, meaning: 'Warmth, loyalty & brightness' },
    { id: 'lavender', name: 'Lavender', category: 'bloom', defaultPetals: 9, meaning: 'Calm, tenderness & serenity' },
    { id: 'cherry', name: 'Sakura', category: 'bloom', defaultPetals: 5, meaning: 'Sweet spring & cherished moments' },

    { id: 'eucalyptus', name: 'Eucalyptus', category: 'greenery', defaultPetals: 8, meaning: 'Calm & gentle protection' },
    { id: 'fern', name: 'Fern', category: 'greenery', defaultPetals: 10, meaning: 'Sincerity & natural grace' },
    { id: 'babysbreath', name: "Baby's Breath", category: 'greenery', defaultPetals: 11, meaning: 'Pure & everlasting affection' },
    { id: 'olive', name: 'Olive Leaf', category: 'greenery', defaultPetals: 8, meaning: 'Peace & steady harmony' }
  ];

  const PETAL_SWATCHES = [
    { hex: '#e25b76', name: 'Rose Blush' },
    { hex: '#b6243f', name: 'Crimson Velvet' },
    { hex: '#f48982', name: 'Coral Peony' },
    { hex: '#f7b28b', name: 'Apricot Glow' },
    { hex: '#f6d258', name: 'Buttercup Gold' },
    { hex: '#fff5dc', name: 'Champagne Cream' },
    { hex: '#ffffff', name: 'Pure Ivory' },
    { hex: '#f7b2cc', name: 'Sakura Pink' },
    { hex: '#d49ce8', name: 'Lilac Mist' },
    { hex: '#9478d6', name: 'French Lavender' },
    { hex: '#77a8e8', name: 'Periwinkle Sky' },
    { hex: '#65986d', name: 'Botanical Sage' }
  ];

  const STEM_SWATCHES = [
    { hex: '#2e6338', name: 'Forest Stem' },
    { hex: '#3f7e49', name: 'Meadow Green' },
    { hex: '#5b9662', name: 'Sage Twig' },
    { hex: '#4f6d2e', name: 'Olive Branch' },
    { hex: '#6f4e2e', name: 'Warm Bark' },
    { hex: '#26452d', name: 'Deep Moss' }
  ];

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean;
    const n = parseInt(full, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shadeColor(hex, amount) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
    return `rgb(${clamp(r + amount)}, ${clamp(g + amount)}, ${clamp(b + amount)})`;
  }

  function rgba(hex, a) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function drawStem(ctx, item, targetX, targetY) {
    const { x, y, size, stemColor, type } = item;
    ctx.save();
    const dx = targetX - x;
    const curveOffset = Math.max(-42, Math.min(42, -dx * 0.22));
    const ctrlX = (x + targetX) / 2 + curveOffset;
    const ctrlY = y + (targetY - y) * 0.48;

    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.14);
    ctx.quadraticCurveTo(ctrlX, ctrlY, targetX, targetY);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2.2, size * (type === 'babysbreath' ? 0.045 : 0.072));

    const grad = ctx.createLinearGradient(x, y, targetX, targetY);
    grad.addColorStop(0, shadeColor(stemColor, 18));
    grad.addColorStop(1, shadeColor(stemColor, -26));
    ctx.strokeStyle = grad;
    ctx.stroke();

    // Small stem leaves on focal flowers
    const meta = FLOWER_CATALOG.find(f => f.id === type);
    if (!meta || meta.category === 'bloom') {
      const t = 0.42;
      const lx = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * ctrlX + t * t * targetX;
      const ly = (1 - t) * (1 - t) * (y + size * 0.14) + 2 * (1 - t) * t * ctrlY + t * t * targetY;
      const leafLen = size * 0.34;
      const side = dx >= 0 ? -1 : 1;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * 0.65);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(leafLen * 0.5, -leafLen * 0.35, leafLen, 0);
      ctx.quadraticCurveTo(leafLen * 0.5, leafLen * 0.35, 0, 0);
      ctx.fillStyle = shadeColor(stemColor, 8);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBloom(ctx, item) {
    const { x, y, size, rotation, petalCount, petalColor, stemColor, type } = item;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rotation * Math.PI) / 180);

    switch (type) {
      case 'rose':
        drawRose(ctx, size, petalColor, petalCount);
        break;
      case 'peony':
        drawPeony(ctx, size, petalColor, petalCount);
        break;
      case 'tulip':
        drawTulip(ctx, size, petalColor, stemColor);
        break;
      case 'daisy':
        drawDaisy(ctx, size, petalColor, petalCount);
        break;
      case 'lily':
        drawLily(ctx, size, petalColor, petalCount);
        break;
      case 'sunflower':
        drawSunflower(ctx, size, petalColor, petalCount);
        break;
      case 'lavender':
        drawLavender(ctx, size, petalColor, stemColor, petalCount);
        break;
      case 'cherry':
        drawCherry(ctx, size, petalColor);
        break;
      case 'eucalyptus':
        drawEucalyptus(ctx, size, petalColor, stemColor, petalCount);
        break;
      case 'fern':
        drawFern(ctx, size, petalColor, stemColor, petalCount);
        break;
      case 'babysbreath':
        drawBabysBreath(ctx, size, petalColor, stemColor, petalCount);
        break;
      case 'olive':
        drawOlive(ctx, size, petalColor, stemColor, petalCount);
        break;
      default:
        drawRose(ctx, size, petalColor, petalCount);
    }

    ctx.restore();
  }

  function drawRose(ctx, r, color, count) {
    const outer = Math.max(5, Math.min(9, count));
    const dark = shadeColor(color, -45);
    const light = shadeColor(color, 36);

    // Soft outer halo
    for (let ring = 0; ring < 3; ring++) {
      const ringCount = outer - ring;
      const rad = r * (0.64 - ring * 0.16);
      const dist = r * (0.34 - ring * 0.11);
      for (let i = 0; i < ringCount; i++) {
        const angle = (i / ringCount) * Math.PI * 2 + ring * 0.55;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(0, -dist);
        const g = ctx.createRadialGradient(0, -rad * 0.2, rad * 0.1, 0, 0, rad);
        g.addColorStop(0, ring === 0 ? light : shadeColor(color, 18 - ring * 18));
        g.addColorStop(0.7, color);
        g.addColorStop(1, dark);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(0, 0, rad * 0.86, rad * 0.68, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = rgba('#ffffff', 0.18);
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Inner spiral bud
    const budGrad = ctx.createRadialGradient(-r * 0.06, -r * 0.06, 2, 0, 0, r * 0.28);
    budGrad.addColorStop(0, dark);
    budGrad.addColorStop(0.75, shadeColor(color, -18));
    budGrad.addColorStop(1, light);
    ctx.fillStyle = budGrad;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Spiral line
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 3.2; a += 0.25) {
      const sr = (a / (Math.PI * 3.2)) * r * 0.2;
      const sx = Math.cos(a) * sr;
      const sy = Math.sin(a) * sr;
      if (a === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = rgba('#ffffff', 0.28);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  function drawPeony(ctx, r, color, count) {
    const outer = Math.max(7, count);
    const light = shadeColor(color, 44);
    const dark = shadeColor(color, -34);

    for (let layer = 0; layer < 3; layer++) {
      const n = Math.max(5, outer - layer * 2);
      const pr = r * (0.58 - layer * 0.14);
      const offset = r * (0.4 - layer * 0.12);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + layer * 0.42;
        ctx.save();
        ctx.rotate(a);
        ctx.translate(0, -offset);
        const g = ctx.createLinearGradient(0, -pr, 0, pr);
        g.addColorStop(0, light);
        g.addColorStop(0.65, color);
        g.addColorStop(1, dark);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, pr * 0.55);
        ctx.bezierCurveTo(-pr * 0.9, pr * 0.2, -pr * 0.85, -pr * 0.75, -pr * 0.22, -pr * 0.85);
        ctx.quadraticCurveTo(0, -pr * 0.65, pr * 0.22, -pr * 0.85);
        ctx.bezierCurveTo(pr * 0.85, -pr * 0.75, pr * 0.9, pr * 0.2, 0, pr * 0.55);
        ctx.fill();
        ctx.restore();
      }
    }

    // Golden stamen heart
    ctx.fillStyle = '#f3c65f';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.13, Math.sin(a) * r * 0.13, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d9982c';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTulip(ctx, r, color, stemColor) {
    const dark = shadeColor(color, -36);
    const light = shadeColor(color, 38);

    // Back center petal
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.24, r * 0.36, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left & right sculpted petals
    [-1, 1].forEach(side => {
      ctx.save();
      ctx.rotate(side * 0.24);
      const g = ctx.createLinearGradient(0, -r * 0.85, 0, r * 0.35);
      g.addColorStop(0, light);
      g.addColorStop(0.6, color);
      g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.32);
      ctx.bezierCurveTo(side * r * 0.72, r * 0.22, side * r * 0.66, -r * 0.58, side * r * 0.1, -r * 0.82);
      ctx.quadraticCurveTo(-side * r * 0.18, -r * 0.38, 0, r * 0.32);
      ctx.fill();
      ctx.restore();
    });

    // Front center cup
    const fg = ctx.createLinearGradient(0, -r * 0.75, 0, r * 0.35);
    fg.addColorStop(0, light);
    fg.addColorStop(0.55, color);
    fg.addColorStop(1, shadeColor(color, -18));
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.34);
    ctx.bezierCurveTo(-r * 0.48, r * 0.15, -r * 0.38, -r * 0.62, 0, -r * 0.74);
    ctx.bezierCurveTo(r * 0.38, -r * 0.62, r * 0.48, r * 0.15, 0, r * 0.34);
    ctx.fill();

    // Subtle green calyx base
    ctx.fillStyle = shadeColor(stemColor, 10);
    ctx.beginPath();
    ctx.ellipse(0, r * 0.34, r * 0.14, r * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawDaisy(ctx, r, color, count) {
    const n = Math.max(8, count);
    const light = shadeColor(color, 26);
    const dark = shadeColor(color, -20);

    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, -r * 0.95, 0, -r * 0.15);
      g.addColorStop(0, light);
      g.addColorStop(0.85, color);
      g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.56, r * 0.16, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = rgba('#000000', 0.08);
      ctx.lineWidth = 0.6;
      ctx.stroke();
      ctx.restore();
    }

    const cg = ctx.createRadialGradient(-r * 0.06, -r * 0.06, 2, 0, 0, r * 0.27);
    cg.addColorStop(0, '#ffe477');
    cg.addColorStop(0.7, '#ebb028');
    cg.addColorStop(1, '#b87612');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLily(ctx, r, color, count) {
    const n = Math.max(5, Math.min(7, count));
    const light = shadeColor(color, 36);
    const dark = shadeColor(color, -32);

    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, 0, 0, -r);
      g.addColorStop(0, shadeColor(color, -18));
      g.addColorStop(0.5, color);
      g.addColorStop(1, light);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-r * 0.34, -r * 0.28, -r * 0.24, -r * 0.78, 0, -r);
      ctx.bezierCurveTo(r * 0.24, -r * 0.78, r * 0.34, -r * 0.28, 0, 0);
      ctx.fill();

      // Midrib & speckles
      ctx.strokeStyle = rgba('#ffffff', 0.4);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.1);
      ctx.lineTo(0, -r * 0.82);
      ctx.stroke();

      ctx.fillStyle = dark;
      [[-0.07, -0.36], [0.06, -0.44], [-0.04, -0.52]].forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(r * sx, r * sy, r * 0.024, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // Long stamens
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.2;
      ctx.save();
      ctx.rotate(a);
      ctx.strokeStyle = '#d9e3a8';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r * 0.36);
      ctx.stroke();
      ctx.fillStyle = '#c86428';
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.38, r * 0.045, r * 0.025, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSunflower(ctx, r, color, count) {
    const n = Math.max(12, count);
    const petalBase = color === '#e25b76' ? '#f5c236' : color;
    const tip = shadeColor(petalBase, 34);
    const base = shadeColor(petalBase, -28);

    // Back & front petal rings
    for (let ring = 0; ring < 2; ring++) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * (Math.PI / n);
        ctx.save();
        ctx.rotate(a);
        const g = ctx.createLinearGradient(0, -r * 0.25, 0, -r);
        g.addColorStop(0, base);
        g.addColorStop(0.55, petalBase);
        g.addColorStop(1, tip);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.22);
        ctx.quadraticCurveTo(-r * 0.14, -r * 0.65, 0, -r * (ring === 0 ? 1 : 0.92));
        ctx.quadraticCurveTo(r * 0.14, -r * 0.65, 0, -r * 0.22);
        ctx.fill();
        ctx.restore();
      }
    }

    // Seed disk
    const dg = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 2, 0, 0, r * 0.36);
    dg.addColorStop(0, '#6c421d');
    dg.addColorStop(0.75, '#42260d');
    dg.addColorStop(1, '#2a1707');
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fill();

    // Seed dots
    ctx.fillStyle = rgba('#d4a359', 0.45);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39996;
      const sr = Math.sqrt(i / 16) * r * 0.27;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * sr, Math.sin(a) * sr, r * 0.022, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawLavender(ctx, r, color, stemColor, count) {
    const pairs = Math.max(5, Math.min(10, Math.round(count * 0.8)));
    const light = shadeColor(color, 34);
    const dark = shadeColor(color, -28);

    ctx.strokeStyle = stemColor;
    ctx.lineWidth = Math.max(1.8, r * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.lineTo(0, -r * 0.95);
    ctx.stroke();

    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1 || 1);
      const y = r * 0.2 - t * r * 1.1;
      const spread = (1 - t * 0.65) * r * 0.16;
      const budR = (1 - t * 0.35) * r * 0.12;
      [-1, 0, 1].forEach(side => {
        ctx.fillStyle = side === 0 ? light : (side < 0 ? color : dark);
        ctx.beginPath();
        ctx.ellipse(side * spread, y, budR * 0.72, budR, side * 0.35, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  function drawCherry(ctx, r, color) {
    const light = shadeColor(color, 38);
    const dark = shadeColor(color, -24);

    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0, -r * 0.1, 0, -r * 0.95);
      g.addColorStop(0, dark);
      g.addColorStop(0.5, color);
      g.addColorStop(1, light);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.08);
      ctx.bezierCurveTo(-r * 0.42, -r * 0.3, -r * 0.44, -r * 0.85, -r * 0.1, -r * 0.94);
      ctx.lineTo(0, -r * 0.8);
      ctx.lineTo(r * 0.1, -r * 0.94);
      ctx.bezierCurveTo(r * 0.44, -r * 0.85, r * 0.42, -r * 0.3, 0, -r * 0.08);
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#9e2646';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.strokeStyle = rgba('#fff0c2', 0.8);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25);
      ctx.stroke();
      ctx.fillStyle = '#ffd56b';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26, r * 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawEucalyptus(ctx, r, color, stemColor, count) {
    const leafBase = color;
    const n = Math.max(6, Math.min(10, count));

    ctx.strokeStyle = stemColor;
    ctx.lineWidth = Math.max(1.8, r * 0.055);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.5);
    ctx.quadraticCurveTo(r * 0.12, -r * 0.2, -r * 0.05, -r * 1.0);
    ctx.stroke();

    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1);
      const y = r * 0.32 - t * r * 1.25;
      const x = Math.sin(t * Math.PI) * r * 0.06;
      const side = i % 2 === 0 ? -1 : 1;
      const lr = r * (0.24 - t * 0.09);

      ctx.save();
      ctx.translate(x + side * lr * 0.85, y);
      ctx.rotate(side * 0.45);
      const g = ctx.createRadialGradient(-lr * 0.2, -lr * 0.2, 2, 0, 0, lr);
      g.addColorStop(0, shadeColor(leafBase, 26));
      g.addColorStop(1, shadeColor(leafBase, -22));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, lr * 0.92, lr * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFern(ctx, r, color, stemColor, count) {
    const pairs = Math.max(6, Math.min(12, count));
    ctx.strokeStyle = stemColor;
    ctx.lineWidth = Math.max(1.6, r * 0.045);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.15, -r * 0.2, r * 0.08, -r * 1.05);
    ctx.stroke();

    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1 || 1);
      const y = r * 0.35 - t * r * 1.3;
      const cx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * (-r * 0.15) + t * t * (r * 0.08);
      const len = r * 0.52 * (1 - t * 0.72);
      [-1, 1].forEach(side => {
        ctx.save();
        ctx.translate(cx, y);
        ctx.rotate(side * (0.95 - t * 0.25));
        ctx.fillStyle = side < 0 ? shadeColor(color, 12) : shadeColor(color, -12);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.5, -len * 0.24, len, 0);
        ctx.quadraticCurveTo(len * 0.5, len * 0.22, 0, 0);
        ctx.fill();
        ctx.restore();
      });
    }
  }

  function drawBabysBreath(ctx, r, color, stemColor, count) {
    const sprays = Math.max(7, count);
    const blossom = color;
    for (let i = 0; i < sprays; i++) {
      const a = ((i / sprays) - 0.5) * 2.1;
      const dist = r * (0.45 + ((i * 37) % 10) * 0.055);
      const bx = Math.sin(a) * dist;
      const by = -Math.cos(a) * dist * 0.95 + r * 0.1;

      ctx.strokeStyle = shadeColor(stemColor, 18);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, r * 0.35);
      ctx.quadraticCurveTo(bx * 0.4, by * 0.4, bx, by);
      ctx.stroke();

      // Tiny multi-petal cloud dot
      const br = r * 0.11;
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        ctx.fillStyle = rgba(blossom, 0.92);
        ctx.beginPath();
        ctx.arc(bx + Math.cos(pa) * br * 0.48, by + Math.sin(pa) * br * 0.48, br * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8e69a';
      ctx.beginPath();
      ctx.arc(bx, by, br * 0.26, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawOlive(ctx, r, color, stemColor, count) {
    const n = Math.max(6, Math.min(10, count));
    ctx.strokeStyle = stemColor;
    ctx.lineWidth = Math.max(1.8, r * 0.05);
    ctx.beginPath();
    ctx.moveTo(0, r * 0.5);
    ctx.quadraticCurveTo(r * 0.08, -r * 0.25, -r * 0.04, -r * 1.0);
    ctx.stroke();

    for (let i = 0; i < n; i++) {
      const t = i / (n - 1 || 1);
      const y = r * 0.3 - t * r * 1.22;
      const side = i % 2 === 0 ? -1 : 1;
      const len = r * (0.42 - t * 0.14);
      ctx.save();
      ctx.translate(0, y);
      ctx.rotate(side * 0.65);
      ctx.fillStyle = side < 0 ? shadeColor(color, 16) : shadeColor(color, -14);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len * 0.5, -len * 0.24, len, 0);
      ctx.quadraticCurveTo(len * 0.5, len * 0.24, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawThumbnail(canvas, type, color) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const meta = FLOWER_CATALOG.find(f => f.id === type);
    const col = meta && meta.category === 'greenery'
      ? (type === 'babysbreath' ? '#ffffff' : '#65986d')
      : color;
    drawBloom(ctx, {
      x: w / 2,
      y: h * 0.54,
      size: w * 0.34,
      rotation: 0,
      petalCount: meta ? meta.defaultPetals : 7,
      petalColor: col,
      stemColor: '#3f7e49',
      type
    });
  }

  return {
    FLOWER_CATALOG,
    PETAL_SWATCHES,
    STEM_SWATCHES,
    drawStem,
    drawBloom,
    drawThumbnail,
    shadeColor,
    rgba
  };
})();