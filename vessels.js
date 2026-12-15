// Designer Flower Pots, Vases, Brown/White Paper Wraps & Ribbons
window.BouquetVessels = (function () {
  const { shadeColor, rgba } = window.BouquetFlowers;

  const POT_SHAPES = [
    { id: 'pot', name: 'Flower Pot' },
    { id: 'classic', name: 'Amphora' },
    { id: 'bulb', name: 'Bulb Vase' },
    { id: 'cylinder', name: 'Cylinder' },
    { id: 'urn', name: 'Garden Urn' },
    { id: 'jar', name: 'Glass Jar' }
  ];

  const POT_DESIGNS = [
    { id: 'solid', name: 'Matte Glaze' },
    { id: 'fluted', name: 'Fluted Ribs' },
    { id: 'stripes', name: 'Painted Bands' },
    { id: 'botanical', name: 'Botanical Etch' },
    { id: 'speckled', name: 'Speckled Clay' },
    { id: 'heart', name: 'Heart Crest' }
  ];

  const POT_COLORS = [
    { hex: '#c46c49', name: 'Terracotta' },
    { hex: '#7a987e', name: 'Sage Ceramic' },
    { hex: '#ebe3d3', name: 'Ivory Stoneware' },
    { hex: '#28364a', name: 'Midnight Slate' },
    { hex: '#c98891', name: 'Dusty Rose' },
    { hex: '#2f5c43', name: 'Forest Emerald' },
    { hex: '#5f2b36', name: 'Burgundy Glaze' },
    { hex: '#b8944a', name: 'Antique Brass' },
    { hex: '#383834', name: 'Charcoal Matte' },
    { hex: '#90a6b8', name: 'Mist Glass' },
    { hex: '#d7b999', name: 'Sandstone' },
    { hex: '#506478', name: 'Delft Blue' }
  ];

  const WRAP_STYLES = [
    { id: 'brown-kraft', name: 'Brown Kraft Paper', outer: '#c59966', inner: '#a97d4d', tissue: null },
    { id: 'white-linen', name: 'Crisp White Paper', outer: '#faf7f1', inner: '#e5dfd2', tissue: null },
    { id: 'brown-white', name: 'Brown + White Tissue', outer: '#c39562', inner: '#a57948', tissue: '#fbf8f2' },
    { id: 'blush-wrap', name: 'Blush Florist Paper', outer: '#eac6cb', inner: '#d3a8ae', tissue: '#fff9fa' }
  ];

  const RIBBON_STYLES = [
    { id: 'classic-bow', name: 'Classic Bow' },
    { id: 'trailing-silk', name: 'Trailing Silk' },
    { id: 'twine-tag', name: 'Twine & Tag' },
    { id: 'none', name: 'No Ribbon' }
  ];

  const RIBBON_COLORS = [
    { hex: '#a62639', name: 'Crimson Velvet' },
    { hex: '#cfa953', name: 'Champagne Gold' },
    { hex: '#d48292', name: 'Dusty Rose' },
    { hex: '#5d8666', name: 'Sage Satin' },
    { hex: '#f4efe4', name: 'Ivory Silk' },
    { hex: '#23324c', name: 'Midnight Navy' },
    { hex: '#6c2432', name: 'Burgundy Wine' },
    { hex: '#b86443', name: 'Terracotta Silk' },
    { hex: '#8c78b8', name: 'French Lavender' },
    { hex: '#262423', name: 'Obsidian Ribbon' },
    { hex: '#e0a96d', name: 'Warm Caramel' },
    { hex: '#7aa0b8', name: 'Slate Blue' }
  ];

  function getAnchor(W, H, state) {
    const s = state.vesselScale || 1;
    if (state.vesselMode === 'wrap') {
      return {
        cx: W / 2,
        mouthY: H * 0.635,
        stemTargetY: H * 0.725,
        baseY: H * 0.90,
        scale: s
      };
    }
    if (state.vesselMode === 'none') {
      return {
        cx: W / 2,
        mouthY: H * 0.66,
        stemTargetY: H * 0.78,
        baseY: H * 0.86,
        scale: s
      };
    }
    return {
      cx: W / 2,
      mouthY: H * 0.675,
      stemTargetY: H * 0.725,
      baseY: H * 0.905,
      scale: s
    };
  }

  // Path builder for each pot silhouette centered horizontally at 0, bottom at 0, height ~h
  function tracePotBody(ctx, shape, s) {
    const h = 182 * s;
    ctx.beginPath();
    if (shape === 'pot') {
      const topW = 74 * s;
      const botW = 48 * s;
      ctx.moveTo(-topW, -h + 22 * s);
      ctx.lineTo(topW, -h + 22 * s);
      ctx.lineTo(botW, -8 * s);
      ctx.quadraticCurveTo(0, 4 * s, -botW, -8 * s);
      ctx.closePath();
    } else if (shape === 'classic') {
      ctx.moveTo(-48 * s, -h);
      ctx.bezierCurveTo(-24 * s, -h * 0.72, -74 * s, -h * 0.48, -62 * s, -h * 0.14);
      ctx.quadraticCurveTo(-50 * s, 0, -40 * s, 0);
      ctx.lineTo(40 * s, 0);
      ctx.quadraticCurveTo(50 * s, 0, 62 * s, -h * 0.14);
      ctx.bezierCurveTo(74 * s, -h * 0.48, 24 * s, -h * 0.72, 48 * s, -h);
      ctx.closePath();
    } else if (shape === 'bulb') {
      ctx.moveTo(-30 * s, -h);
      ctx.lineTo(-28 * s, -h * 0.74);
      ctx.bezierCurveTo(-86 * s, -h * 0.62, -88 * s, -h * 0.08, -42 * s, 0);
      ctx.lineTo(42 * s, 0);
      ctx.bezierCurveTo(88 * s, -h * 0.08, 86 * s, -h * 0.62, 28 * s, -h * 0.74);
      ctx.lineTo(30 * s, -h);
      ctx.closePath();
    } else if (shape === 'cylinder') {
      const w = 54 * s;
      ctx.moveTo(-w, -h);
      ctx.lineTo(w, -h);
      ctx.lineTo(w, -8 * s);
      ctx.quadraticCurveTo(0, 4 * s, -w, -8 * s);
      ctx.closePath();
    } else if (shape === 'urn') {
      ctx.moveTo(-84 * s, -h);
      ctx.bezierCurveTo(-78 * s, -h * 0.56, -42 * s, -h * 0.36, -20 * s, -h * 0.28);
      ctx.lineTo(-22 * s, -h * 0.1);
      ctx.lineTo(-46 * s, 0);
      ctx.lineTo(46 * s, 0);
      ctx.lineTo(22 * s, -h * 0.1);
      ctx.lineTo(20 * s, -h * 0.28);
      ctx.bezierCurveTo(42 * s, -h * 0.36, 78 * s, -h * 0.56, 84 * s, -h);
      ctx.closePath();
    } else if (shape === 'jar') {
      ctx.moveTo(-38 * s, -h);
      ctx.lineTo(-38 * s, -h * 0.84);
      ctx.quadraticCurveTo(-60 * s, -h * 0.78, -60 * s, -h * 0.62);
      ctx.lineTo(-60 * s, -14 * s);
      ctx.quadraticCurveTo(-60 * s, 0, -44 * s, 0);
      ctx.lineTo(44 * s, 0);
      ctx.quadraticCurveTo(60 * s, 0, 60 * s, -14 * s);
      ctx.lineTo(60 * s, -h * 0.62);
      ctx.quadraticCurveTo(60 * s, -h * 0.78, 38 * s, -h * 0.84);
      ctx.lineTo(38 * s, -h);
      ctx.closePath();
    }
  }

  function getMouthRadius(shape, s) {
    switch (shape) {
      case 'pot': return 76 * s;
      case 'classic': return 50 * s;
      case 'bulb': return 32 * s;
      case 'cylinder': return 54 * s;
      case 'urn': return 84 * s;
      case 'jar': return 40 * s;
      default: return 54 * s;
    }
  }

  // Draws back layer behind stems/flowers
  function drawBack(ctx, W, H, state) {
    if (state.vesselMode === 'none') return;
    const { cx, baseY, scale: s } = getAnchor(W, H, state);

    if (state.vesselMode === 'wrap') {
      drawWrapBack(ctx, cx, baseY, s, state);
      return;
    }

    const h = 182 * s;
    const rx = getMouthRadius(state.potShape, s);
    ctx.save();
    ctx.translate(cx, baseY);

    // Ground drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, rx * 0.85, 11 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dark interior rim cavity so stems tuck cleanly inside
    if (state.potShape !== 'jar') {
      ctx.fillStyle = shadeColor(state.potColor, -65);
      ctx.beginPath();
      ctx.ellipse(0, -h + (state.potShape === 'pot' ? 4 * s : 0), rx, 13 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Translucent glass jar back fill
      ctx.save();
      tracePotBody(ctx, 'jar', s);
      ctx.fillStyle = rgba(state.potColor, 0.22);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  // Draws front layer in front of stem bottoms
  function drawFront(ctx, W, H, state) {
    if (state.vesselMode === 'none') return;
    const { cx, baseY, scale: s } = getAnchor(W, H, state);

    if (state.vesselMode === 'wrap') {
      drawWrapFront(ctx, cx, baseY, s, state);
      return;
    }

    const shape = state.potShape;
    const color = state.potColor;
    const design = state.potDesign;
    const h = 182 * s;
    const rx = getMouthRadius(shape, s);
    const isGlass = shape === 'jar';

    ctx.save();
    ctx.translate(cx, baseY);

    // Clip to body for surface designs
    ctx.save();
    tracePotBody(ctx, shape, s);

    if (isGlass) {
      const gg = ctx.createLinearGradient(-70 * s, 0, 70 * s, 0);
      gg.addColorStop(0, rgba(color, 0.42));
      gg.addColorStop(0.25, rgba('#ffffff', 0.28));
      gg.addColorStop(0.55, rgba(color, 0.16));
      gg.addColorStop(0.88, rgba(color, 0.44));
      gg.addColorStop(1, rgba('#ffffff', 0.24));
      ctx.fillStyle = gg;
      ctx.fill();
    } else {
      const bg = ctx.createLinearGradient(-82 * s, 0, 82 * s, 0);
      bg.addColorStop(0, shadeColor(color, -40));
      bg.addColorStop(0.28, shadeColor(color, 26));
      bg.addColorStop(0.58, color);
      bg.addColorStop(1, shadeColor(color, -46));
      ctx.fillStyle = bg;
      ctx.fill();
    }

    ctx.clip();
    drawPotPattern(ctx, design, color, s, h, isGlass);
    ctx.restore();

    // Rim / Collar details
    if (shape === 'pot') {
      const rimG = ctx.createLinearGradient(-82 * s, 0, 82 * s, 0);
      rimG.addColorStop(0, shadeColor(color, -32));
      rimG.addColorStop(0.3, shadeColor(color, 34));
      rimG.addColorStop(1, shadeColor(color, -38));
      ctx.fillStyle = rimG;
      ctx.beginPath();
      ctx.roundRect(-80 * s, -h, 160 * s, 26 * s, 6 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-76 * s, -h + 26 * s);
      ctx.lineTo(76 * s, -h + 26 * s);
      ctx.stroke();
    } else {
      // Subtle rim lip highlight
      ctx.strokeStyle = isGlass ? 'rgba(255,255,255,0.55)' : shadeColor(color, 38);
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.ellipse(0, -h, rx, 9 * s, 0, 0, Math.PI);
      ctx.stroke();
    }

    // Glass jar rim & twine neck
    if (isGlass) {
      tracePotBody(ctx, 'jar', s);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Water line inside glass jar
      ctx.fillStyle = 'rgba(190, 228, 240, 0.18)';
      ctx.fillRect(-58 * s, -h * 0.45, 116 * s, h * 0.42);
    }

    // Specular highlight bar
    ctx.fillStyle = isGlass ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.13)';
    ctx.beginPath();
    ctx.roundRect(-rx * 0.48, -h * 0.78, 8 * s, h * 0.56, 4 * s);
    ctx.fill();

    ctx.restore();
  }

  function drawPotPattern(ctx, design, color, s, h, isGlass) {
    const accentLight = isGlass ? 'rgba(255,255,255,0.45)' : shadeColor(color, 55);
    const accentDark = isGlass ? 'rgba(255,255,255,0.22)' : shadeColor(color, -52);

    if (design === 'fluted') {
      for (let x = -72 * s; x <= 72 * s; x += 14 * s) {
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(x, -h, 5 * s, h);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x + 5 * s, -h, 3 * s, h);
      }
    } else if (design === 'stripes') {
      ctx.fillStyle = accentLight;
      ctx.fillRect(-95 * s, -h * 0.62, 190 * s, 10 * s);
      ctx.fillRect(-95 * s, -h * 0.48, 190 * s, 5 * s);
      ctx.fillStyle = accentDark;
      ctx.fillRect(-95 * s, -h * 0.25, 190 * s, 8 * s);
    } else if (design === 'botanical') {
      ctx.strokeStyle = accentLight;
      ctx.fillStyle = accentLight;
      ctx.lineWidth = 1.6 * s;
      // Graceful botanical vine across center
      ctx.beginPath();
      ctx.moveTo(-60 * s, -h * 0.32);
      ctx.bezierCurveTo(-20 * s, -h * 0.6, 20 * s, -h * 0.25, 60 * s, -h * 0.56);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        const lx = i * 22 * s;
        const ly = -h * 0.44 + Math.sin(i) * 10 * s;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(i % 2 === 0 ? -0.6 : 0.6);
        ctx.beginPath();
        ctx.ellipse(0, -8 * s, 4 * s, 10 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (design === 'speckled') {
      for (let i = 0; i < 65; i++) {
        const px = (((i * 73) % 160) - 80) * s;
        const py = -(((i * 47) % 165) + 8) * s;
        ctx.fillStyle = i % 3 === 0 ? accentLight : accentDark;
        ctx.beginPath();
        ctx.arc(px, py, (1.2 + (i % 3) * 0.7) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (design === 'heart') {
      const cy = -h * 0.44;
      ctx.strokeStyle = accentLight;
      ctx.lineWidth = 1.5 * s;
      ctx.beginPath();
      ctx.arc(0, cy, 24 * s, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = accentLight;
      ctx.beginPath();
      ctx.moveTo(0, cy + 10 * s);
      ctx.bezierCurveTo(-15 * s, cy, -14 * s, cy - 12 * s, 0, cy - 5 * s);
      ctx.bezierCurveTo(14 * s, cy - 12 * s, 15 * s, cy, 0, cy + 10 * s);
      ctx.fill();
    }
  }

  // ================= PAPER WRAPS & RIBBONS =================
  function getWrapDef(id) {
    return WRAP_STYLES.find(w => w.id === id) || WRAP_STYLES[0];
  }

  function drawWrapBack(ctx, cx, baseY, s, state) {
    const def = getWrapDef(state.wrapStyle);
    ctx.save();
    ctx.translate(cx, baseY);

    // Subtle ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 6 * s, 52 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Back fanned paper sheet behind flowers
    const backGrad = ctx.createLinearGradient(0, -255 * s, 0, -60 * s);
    backGrad.addColorStop(0, shadeColor(def.outer, 10));
    backGrad.addColorStop(1, def.inner);
    ctx.fillStyle = backGrad;
    ctx.beginPath();
    ctx.moveTo(-26 * s, -82 * s);
    ctx.lineTo(-114 * s, -228 * s);
    ctx.quadraticCurveTo(-55 * s, -256 * s, 0, -244 * s);
    ctx.quadraticCurveTo(55 * s, -256 * s, 114 * s, -228 * s);
    ctx.lineTo(26 * s, -82 * s);
    ctx.closePath();
    ctx.fill();

    // Subtle fold crease on back sheet
    ctx.strokeStyle = 'rgba(0,0,0,0.09)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -244 * s);
    ctx.lineTo(0, -90 * s);
    ctx.stroke();

    // Optional soft white tissue layer peeking out
    if (def.tissue) {
      ctx.fillStyle = def.tissue;
      ctx.beginPath();
      ctx.moveTo(-24 * s, -95 * s);
      ctx.lineTo(-96 * s, -214 * s);
      ctx.quadraticCurveTo(-60 * s, -236 * s, -28 * s, -222 * s);
      ctx.quadraticCurveTo(0, -242 * s, 28 * s, -222 * s);
      ctx.quadraticCurveTo(60 * s, -236 * s, 96 * s, -214 * s);
      ctx.lineTo(24 * s, -95 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawWrapFront(ctx, cx, baseY, s, state) {
    const def = getWrapDef(state.wrapStyle);
    const isWhite = def.id === 'white-linen';
    ctx.save();
    ctx.translate(cx, baseY);

    // Lower stem bundle skirt (flared bottom of paper cone)
    const skirtGrad = ctx.createLinearGradient(-46 * s, 0, 46 * s, 0);
    skirtGrad.addColorStop(0, shadeColor(def.outer, -20));
    skirtGrad.addColorStop(0.5, def.outer);
    skirtGrad.addColorStop(1, shadeColor(def.outer, -24));
    ctx.fillStyle = skirtGrad;
    ctx.beginPath();
    ctx.moveTo(-24 * s, -104 * s);
    ctx.lineTo(24 * s, -104 * s);
    ctx.lineTo(44 * s, -6 * s);
    ctx.quadraticCurveTo(0, 6 * s, -44 * s, -6 * s);
    ctx.closePath();
    ctx.fill();

    // Left front overlapping diagonal florist fold
    const leftG = ctx.createLinearGradient(-96 * s, -172 * s, 32 * s, -94 * s);
    leftG.addColorStop(0, shadeColor(def.outer, 8));
    leftG.addColorStop(1, shadeColor(def.outer, -10));
    ctx.fillStyle = leftG;
    ctx.beginPath();
    ctx.moveTo(-98 * s, -168 * s);
    ctx.quadraticCurveTo(-48 * s, -152 * s, 32 * s, -102 * s);
    ctx.lineTo(22 * s, -86 * s);
    ctx.lineTo(-26 * s, -88 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = isWhite ? 'rgba(130, 118, 96, 0.25)' : 'rgba(60, 38, 16, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Right front overlapping diagonal florist fold
    const rightG = ctx.createLinearGradient(96 * s, -172 * s, -32 * s, -94 * s);
    rightG.addColorStop(0, shadeColor(def.outer, 14));
    rightG.addColorStop(1, shadeColor(def.outer, -6));
    ctx.fillStyle = rightG;
    ctx.beginPath();
    ctx.moveTo(98 * s, -168 * s);
    ctx.quadraticCurveTo(46 * s, -148 * s, -28 * s, -98 * s);
    ctx.lineTo(-22 * s, -84 * s);
    ctx.lineTo(26 * s, -86 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kraft paper subtle fiber specks
    if (def.id.includes('brown')) {
      ctx.fillStyle = 'rgba(70, 42, 16, 0.14)';
      for (let i = 0; i < 36; i++) {
        const fx = (((i * 41) % 120) - 60) * s;
        const fy = -(((i * 29) % 140) + 12) * s;
        ctx.fillRect(fx, fy, 1.5 * s, 1.5 * s);
      }
    }

    // Ribbon & Bow at waist (y = -92 * s)
    drawRibbon(ctx, s, state.ribbonStyle, state.ribbonColor);

    ctx.restore();
  }

  function drawRibbon(ctx, s, style, color) {
    if (style === 'none') return;
    const wy = -92 * s;
    const isTwine = style === 'twine-tag';
    const col = isTwine ? '#b48a5a' : color;
    const dark = shadeColor(col, -36);
    const light = shadeColor(col, 32);

    ctx.save();

    // Wrapped waist band
    const bandG = ctx.createLinearGradient(-30 * s, wy, 30 * s, wy);
    bandG.addColorStop(0, dark);
    bandG.addColorStop(0.4, light);
    bandG.addColorStop(1, dark);
    ctx.fillStyle = bandG;
    ctx.beginPath();
    ctx.roundRect(-27 * s, wy - 8 * s, 54 * s, 16 * s, 5 * s);
    ctx.fill();

    if (isTwine) {
      // Twine wrap lines
      ctx.strokeStyle = '#75532e';
      ctx.lineWidth = 1.4 * s;
      [-4, 0, 4].forEach(off => {
        ctx.beginPath();
        ctx.moveTo(-27 * s, wy + off * s);
        ctx.lineTo(27 * s, wy + off * s);
        ctx.stroke();
      });

      // Small hanging gift tag
      ctx.save();
      ctx.translate(16 * s, wy + 8 * s);
      ctx.rotate(-0.22);
      ctx.fillStyle = '#faf5e8';
      ctx.strokeStyle = '#c5b48e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10 * s, 4 * s);
      ctx.lineTo(10 * s, 4 * s);
      ctx.lineTo(12 * s, 34 * s);
      ctx.lineTo(-12 * s, 34 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tiny heart on tag
      ctx.fillStyle = '#b93b52';
      ctx.beginPath();
      ctx.arc(-2.2 * s, 18 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.arc(2.2 * s, 18 * s, 2.5 * s, 0, Math.PI * 2);
      ctx.moveTo(-4.5 * s, 19 * s);
      ctx.lineTo(0, 25 * s);
      ctx.lineTo(4.5 * s, 19 * s);
      ctx.fill();
      ctx.restore();
      ctx.restore();
      return;
    }

    // Trailing ribbon tails
    const tailLen = style === 'trailing-silk' ? 82 * s : 52 * s;
    [-1, 1].forEach(side => {
      ctx.fillStyle = shadeColor(col, side < 0 ? -10 : 10);
      ctx.beginPath();
      ctx.moveTo(side * 4 * s, wy + 4 * s);
      ctx.quadraticCurveTo(side * 24 * s, wy + tailLen * 0.45, side * (style === 'trailing-silk' ? 38 : 26) * s, wy + tailLen);
      ctx.lineTo(side * (style === 'trailing-silk' ? 28 : 16) * s, wy + tailLen - 7 * s);
      ctx.lineTo(side * (style === 'trailing-silk' ? 18 : 10) * s, wy + tailLen + 2 * s);
      ctx.quadraticCurveTo(side * 12 * s, wy + tailLen * 0.4, 0, wy + 4 * s);
      ctx.closePath();
      ctx.fill();
    });

    // Bow loops
    [-1, 1].forEach(side => {
      const lg = ctx.createLinearGradient(0, wy - 18 * s, side * 38 * s, wy + 10 * s);
      lg.addColorStop(0, dark);
      lg.addColorStop(0.55, col);
      lg.addColorStop(1, light);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(0, wy);
      ctx.bezierCurveTo(side * 24 * s, wy - 24 * s, side * 44 * s, wy - 14 * s, side * 36 * s, wy + 4 * s);
      ctx.bezierCurveTo(side * 28 * s, wy + 16 * s, side * 10 * s, wy + 6 * s, 0, wy);
      ctx.fill();
    });

    // Center knot
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.roundRect(-8 * s, wy - 8 * s, 16 * s, 16 * s, 5 * s);
    ctx.fill();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }

  function drawPotThumbnail(canvas, shape, design, color) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    const { cx, baseY } = { cx: w / 2, baseY: h * 0.88 };
    const s = 0.24;
    ctx.translate(cx, baseY);
    tracePotBody(ctx, shape, s);
    const bg = ctx.createLinearGradient(-20, 0, 20, 0);
    bg.addColorStop(0, shadeColor(color, -32));
    bg.addColorStop(0.4, shadeColor(color, 20));
    bg.addColorStop(1, shadeColor(color, -36));
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.save();
    ctx.clip();
    drawPotPattern(ctx, design, color, s, 182 * s, shape === 'jar');
    ctx.restore();
    if (shape === 'pot') {
      ctx.fillStyle = shadeColor(color, 18);
      ctx.fillRect(-80 * s, -182 * s, 160 * s, 26 * s);
    }
    ctx.restore();
  }

  function drawWrapThumbnail(canvas, wrapId, ribbonColor) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const fakeState = {
      vesselMode: 'wrap',
      wrapStyle: wrapId,
      ribbonStyle: 'classic-bow',
      ribbonColor: ribbonColor,
      vesselScale: 0.23
    };
    drawWrapBack(ctx, w / 2, h * 0.92, 0.23, fakeState);
    drawWrapFront(ctx, w / 2, h * 0.92, 0.23, fakeState);
  }

  return {
    POT_SHAPES,
    POT_DESIGNS,
    POT_COLORS,
    WRAP_STYLES,
    RIBBON_STYLES,
    RIBBON_COLORS,
    getAnchor,
    drawBack,
    drawFront,
    drawPotThumbnail,
    drawWrapThumbnail
  };
})();