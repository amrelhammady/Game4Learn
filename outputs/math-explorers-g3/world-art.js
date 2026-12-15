/* =========================================================================
   Math Explorers World — art layer
   Isometric terrain, hand-drawn decorations and a layered paper-doll avatar.
   All art is procedural canvas drawing (no external images).
   ========================================================================= */
(function () {
  'use strict';
  const W = (window.W = window.W || {});
  const TW = W.TW, TH = W.TH;

  function rr(ctx, x, y, w, h, r) {
    const k = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + k, y);
    ctx.arcTo(x + w, y, x + w, y + h, k);
    ctx.arcTo(x + w, y + h, x, y + h, k);
    ctx.arcTo(x, y + h, x, y, k);
    ctx.arcTo(x, y, x + w, y, k);
    ctx.closePath();
  }
  function shade(hex, amt) {
    let c = String(hex || '#000').replace('#', '');
    if (c.length === 3) c = c.split('').map((x) => x + x).join('');
    const n = parseInt(c, 16) || 0;
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
  }
  W.shade = shade;

  /* ------------------------------- terrain ------------------------------- */
  W.drawTerrain = function (ctx, sx, sy, type, x, y, t) {
    const hw = TW / 2, hh = TH / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - hh);
    ctx.lineTo(sx + hw, sy);
    ctx.lineTo(sx, sy + hh);
    ctx.lineTo(sx - hw, sy);
    ctx.closePath();

    let base = '#e8cd99', edge = '#d9bb83';
    if (type === 'grass') { base = '#83c46b'; edge = '#6fae58'; }
    if (type === 'plaza') { base = '#dcc7a1'; edge = '#c9b187'; }
    if (type === 'plaza2') { base = '#d5c09a'; edge = '#c3aa80'; }
    if (type === 'road') { base = '#c9b184'; edge = '#b69d71'; }
    if (type === 'field') { base = '#9cbf62'; edge = '#86a94f'; }
    if (type === 'water') { base = '#3f9fc4'; edge = '#2f86ab'; }
    if (type === 'bridge') { base = '#a97a4b'; edge = '#8c6138'; }

    const g = ctx.createLinearGradient(sx - hw, sy, sx + hw, sy);
    g.addColorStop(0, base);
    g.addColorStop(1, shade(base, -0.06));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // A soft top-light bevel and small, deterministic terrain flecks give the
    // isometric ground the warm, tactile finish of the atlas illustrations.
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255,250,225,.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - hw + 4, sy);
    ctx.lineTo(sx, sy - hh + 3);
    ctx.lineTo(sx + hw - 4, sy);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy - hh); ctx.lineTo(sx + hw, sy); ctx.lineTo(sx, sy + hh); ctx.lineTo(sx - hw, sy); ctx.closePath();
    ctx.clip();
    if (type !== 'water' && type !== 'field' && type !== 'road' && type !== 'bridge') {
      for (let i = 0; i < 3; i++) {
        const seed = W.hash(x * 5 + i * 17, y * 7 + i * 11);
        const px = sx + (seed - .5) * hw * 1.45;
        const py = sy + (W.hash(x * 13 + i * 19, y * 3 + i * 7) - .5) * hh * 1.15;
        if (type === 'grass' && i === 0) {
          ctx.strokeStyle = 'rgba(255,236,143,.72)';
          ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(px, py + 3); ctx.quadraticCurveTo(px - 2, py, px - 2, py - 2); ctx.moveTo(px, py + 3); ctx.quadraticCurveTo(px + 2, py, px + 2, py - 2); ctx.stroke();
        } else {
          ctx.fillStyle = type === 'grass' ? 'rgba(255,237,161,.48)' : 'rgba(170,117,48,.15)';
          ctx.beginPath(); ctx.ellipse(px, py, 1.3 + seed, .7 + seed * .35, seed * 2, 0, 6.3); ctx.fill();
        }
      }
    }
    ctx.restore();

    // per-tile texture
    if (type === 'water') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(sx, sy - hh); ctx.lineTo(sx + hw, sy); ctx.lineTo(sx, sy + hh); ctx.lineTo(sx - hw, sy);
      ctx.closePath();
      ctx.clip();
      for (let i = 0; i < 2; i++) {
        const yy = sy - 6 + i * 10 + Math.sin(t * 1.6 + x * 0.7 + y * 0.9 + i) * 2;
        ctx.strokeStyle = `rgba(220,250,255,${0.22 + i * 0.1})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 16, yy);
        ctx.quadraticCurveTo(sx, yy - 4, sx + 16, yy);
        ctx.stroke();
      }
      ctx.restore();
    } else if (type === 'field') {
      ctx.strokeStyle = 'rgba(96,128,52,.45)';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(sx - hw + Math.abs(i) * 8, sy + i * 5);
        ctx.lineTo(sx + hw - Math.abs(i) * 8, sy + i * 5);
        ctx.stroke();
      }
    } else if (type === 'road') {
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(sx - hw / 2, sy + hh / 2);
      ctx.lineTo(sx + hw / 2, sy - hh / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (type === 'bridge') {
      ctx.strokeStyle = 'rgba(80,50,24,.4)';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(sx - hw + Math.abs(i) * 6, sy + i * 5);
        ctx.lineTo(sx + hw - Math.abs(i) * 6, sy + i * 5);
        ctx.stroke();
      }
    } else if (type === 'plaza' || type === 'plaza2') {
      ctx.strokeStyle = 'rgba(150,120,80,.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx - hw / 2, sy);
      ctx.lineTo(sx, sy - hh / 2);
      ctx.lineTo(sx + hw / 2, sy);
      ctx.lineTo(sx, sy + hh / 2);
      ctx.closePath();
      ctx.stroke();
    }
  };

  /* ------------------------------- objects -------------------------------
     Every routine draws with its origin at the tile's bottom centre, using
     local coordinates where negative Y is up.
     ---------------------------------------------------------------------- */
  const ART = {};

  ART.palm = function (ctx, s) {
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 9 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4 * s, -38 * s, 3 * s, -74 * s);
    ctx.stroke();
    ctx.strokeStyle = '#a97545';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(-1 * s, -4 * s);
    ctx.quadraticCurveTo(-4 * s, -38 * s, 3 * s, -72 * s);
    ctx.stroke();
    const cx = 3 * s, cy = -76 * s;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.96 + (i / 6) * Math.PI * 0.92;
      const len = (34 + (i % 3) * 7) * s;
      const ex = cx + Math.cos(a) * len;
      const ey = cy + Math.sin(a) * len * 0.62 + 8 * s;
      const mx = cx + Math.cos(a) * len * 0.55;
      const my = cy + Math.sin(a) * len * 0.4 - 12 * s;
      ctx.strokeStyle = i % 2 ? '#3f8f46' : '#4fa552';
      ctx.lineWidth = 7 * s;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(150,220,120,.5)';
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(mx, my - 3 * s, ex, ey - 2 * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a4a25';
    for (const p of [[-7, -70], [4, -66], [12, -72]]) {
      ctx.beginPath();
      ctx.arc(p[0] * s + 3 * s, p[1] * s, 3.4 * s, 0, 6.3);
      ctx.fill();
    }
  };
  ART.palm2 = function (ctx, s) {
    ctx.save();
    ctx.scale(0.72, 0.72);
    ART.palm(ctx, s);
    ctx.restore();
  };
  ART.bush = function (ctx, s) {
    ctx.fillStyle = '#3f8f46';
    [[-16, -10, 14], [0, -16, 17], [16, -9, 13], [7, -4, 12], [-8, -3, 11]].forEach((b) => {
      ctx.beginPath();
      ctx.arc(b[0] * s, b[1] * s, b[2] * s, 0, 6.3);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(160,225,120,.45)';
    ctx.beginPath(); ctx.arc(-5 * s, -20 * s, 7 * s, 0, 6.3); ctx.fill();
  };
  ART.flowers = function (ctx, s) {
    const cols = ['#ef6a7a', '#ffd166', '#f78fb3', '#a06cd5', '#ff9f5a'];
    for (let i = 0; i < 6; i++) {
      const px = (i - 2.5) * 9 * s, py = -6 * s - (i % 2) * 5 * s;
      ctx.strokeStyle = '#4e9a4e';
      ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = cols[i % cols.length];
      for (let p = 0; p < 4; p++) {
        const a = (p / 4) * 6.283;
        ctx.beginPath();
        ctx.arc(px + Math.cos(a) * 3.4 * s, py + Math.sin(a) * 3.4 * s, 2.7 * s, 0, 6.3);
        ctx.fill();
      }
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(px, py, 2 * s, 0, 6.3); ctx.fill();
    }
  };
  ART.cactus = function (ctx, s) {
    ctx.fillStyle = '#4d8f57';
    rr(ctx, -7 * s, -40 * s, 14 * s, 40 * s, 7 * s); ctx.fill();
    rr(ctx, -18 * s, -30 * s, 10 * s, 18 * s, 5 * s); ctx.fill();
    rr(ctx, 8 * s, -24 * s, 10 * s, 14 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(210,240,190,.55)';
    ctx.lineWidth = 1.6 * s;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-4 * s, (-6 - i * 7) * s);
      ctx.lineTo(-1 * s, (-9 - i * 7) * s);
      ctx.stroke();
    }
  };
  ART.rock = function (ctx, s) {
    ctx.fillStyle = '#a58b6b';
    ctx.beginPath();
    ctx.moveTo(-14 * s, 0); ctx.lineTo(-10 * s, -12 * s); ctx.lineTo(0, -17 * s);
    ctx.lineTo(11 * s, -11 * s); ctx.lineTo(15 * s, 0);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.moveTo(-6 * s, -13 * s); ctx.lineTo(1 * s, -16 * s); ctx.lineTo(4 * s, -9 * s); ctx.closePath(); ctx.fill();
  };

  function stone(ctx, s, w, h, top, side) {
    ctx.fillStyle = side;
    ctx.beginPath();
    ctx.moveTo(-w / 2 * s, 0); ctx.lineTo(-w / 2 * s, -h * s);
    ctx.lineTo(0, -h * s - w * 0.16 * s); ctx.lineTo(0, -w * 0.16 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = top;
    ctx.beginPath();
    ctx.moveTo(0, -h * s - w * 0.16 * s); ctx.lineTo(w / 2 * s, -h * s);
    ctx.lineTo(w / 2 * s, 0); ctx.lineTo(0, -w * 0.16 * s);
    ctx.closePath(); ctx.fill();
  }

  ART.pyramid = function (ctx, s, opt) {
    const gold = opt && opt.gold;
    const A = { x: -56, y: 0 }, B = { x: 56, y: 0 }, T = { x: 4, y: -108 };
    ctx.fillStyle = gold ? '#d8a73c' : '#d9c08a';
    ctx.beginPath(); ctx.moveTo(A.x * s, A.y * s); ctx.lineTo(B.x * s, B.y * s); ctx.lineTo(T.x * s, T.y * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = gold ? '#b37f22' : '#bda16d';
    ctx.beginPath(); ctx.moveTo(4 * s, 0); ctx.lineTo(B.x * s, B.y * s); ctx.lineTo(T.x * s, T.y * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,40,.3)';
    ctx.lineWidth = 1.2 * s;
    for (let i = 1; i < 8; i++) {
      const p = i / 8;
      ctx.beginPath();
      ctx.moveTo(W.lerp(A.x, T.x, p) * s, W.lerp(A.y, T.y, p) * s);
      ctx.lineTo(W.lerp(4, T.x, p) * s, W.lerp(0, T.y, p) * s);
      ctx.stroke();
    }
    ctx.fillStyle = gold ? '#ffe08a' : '#f3d67e';
    ctx.beginPath();
    ctx.moveTo(5 * s, -86 * s); ctx.lineTo(16 * s, -107 * s); ctx.lineTo(-8 * s, -94 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,.5)';
    ctx.beginPath(); ctx.moveTo(A.x * s, A.y * s); ctx.lineTo(T.x * s, T.y * s); ctx.lineTo(-20 * s, 0); ctx.closePath(); ctx.fill();
  };
  ART.obelisk = function (ctx, s, opt) {
    ctx.fillStyle = '#c9b08a';
    rr(ctx, -18 * s, -8 * s, 36 * s, 8 * s, 2 * s); ctx.fill();
    const g = ctx.createLinearGradient(-12 * s, 0, 12 * s, 0);
    g.addColorStop(0, '#e0cfa8'); g.addColorStop(1, '#b59a70');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-10 * s, -8 * s); ctx.lineTo(-7 * s, -88 * s);
    ctx.lineTo(0, -100 * s); ctx.lineTo(7 * s, -88 * s); ctx.lineTo(10 * s, -8 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = opt && opt.gold ? '#ffd35e' : '#f0dfae';
    ctx.beginPath();
    ctx.moveTo(0, -100 * s); ctx.lineTo(7 * s, -88 * s); ctx.lineTo(-7 * s, -88 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(110,80,40,.5)';
    ctx.lineWidth = 1.3 * s;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-4 * s, (-18 - i * 12) * s);
      ctx.lineTo(4 * s, (-22 - i * 12) * s);
      ctx.stroke();
    }
  };
  ART.sphinx = function (ctx, s) {
    ctx.fillStyle = '#c9ad7c';
    rr(ctx, -24 * s, -8 * s, 58 * s, 8 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#d7bd8c';
    rr(ctx, -18 * s, -32 * s, 46 * s, 26 * s, 10 * s); ctx.fill();
    ctx.strokeStyle = '#b59a6c';
    ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(16 * s, -30 * s); ctx.lineTo(30 * s, -34 * s); ctx.lineTo(34 * s, -42 * s); ctx.stroke();
    ctx.fillStyle = '#dcc394';
    rr(ctx, -30 * s, -58 * s, 30 * s, 34 * s, 8 * s); ctx.fill();
    ctx.fillStyle = '#c5a878';
    rr(ctx, -26 * s, -64 * s, 22 * s, 14 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#4a3a2a';
    ctx.beginPath(); ctx.arc(-20 * s, -54 * s, 2.2 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(-11 * s, -54 * s, 2.2 * s, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#8a6e44';
    ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-22 * s, -60 * s); ctx.lineTo(-16 * s, -62 * s); ctx.stroke();
  };
  ART.temple = function (ctx, s) {
    ctx.fillStyle = '#cfb282';
    rr(ctx, -40 * s, -10 * s, 80 * s, 10 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#e3cda2';
    rr(ctx, -38 * s, -46 * s, 76 * s, 8 * s, 2 * s); ctx.fill();
    for (let i = 0; i < 5; i++) {
      const x = (-30 + i * 15) * s;
      ctx.fillStyle = i % 2 ? '#d8bf91' : '#e6d1a8';
      rr(ctx, x - 4 * s, -46 * s, 8 * s, 36 * s, 2 * s); ctx.fill();
      ctx.fillStyle = 'rgba(140,105,55,.35)';
      ctx.fillRect(x + 2 * s, -44 * s, 2 * s, 32 * s);
    }
    ctx.fillStyle = '#b89a6b';
    ctx.beginPath();
    ctx.moveTo(-42 * s, -46 * s); ctx.lineTo(0, -64 * s); ctx.lineTo(42 * s, -46 * s);
    ctx.lineTo(38 * s, -52 * s); ctx.lineTo(0, -68 * s); ctx.lineTo(-38 * s, -52 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#57a8b7';
    ctx.fillRect(-4 * s, -44 * s, 8 * s, 34 * s);
    ctx.fillStyle = '#ffd76a';
    ctx.fillRect(-50 * s, -34 * s, 5 * s, 12 * s);
    ctx.fillRect(45 * s, -34 * s, 5 * s, 12 * s);
  };
  ART.lighthouse = function (ctx, s) {
    ctx.fillStyle = '#9a8465';
    ctx.beginPath(); ctx.ellipse(0, -4 * s, 30 * s, 10 * s, 0, 0, 6.3); ctx.fill();
    const g = ctx.createLinearGradient(-20 * s, 0, 20 * s, 0);
    g.addColorStop(0, '#fff8e6'); g.addColorStop(1, '#d9cdb2');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-17 * s, -10 * s); ctx.lineTo(-11 * s, -86 * s);
    ctx.lineTo(11 * s, -86 * s); ctx.lineTo(17 * s, -10 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2694f';
    for (let i = 0; i < 3; i++) {
      const y = (-22 - i * 20) * s, h = 8 * s;
      const t = 1 - (i * 20 + 22) / 100;
      ctx.fillRect(-15 * t * s, y, 30 * t * s, h);
    }
    ctx.fillStyle = '#f6e2b0';
    rr(ctx, -13 * s, -100 * s, 26 * s, 14 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    rr(ctx, -7 * s, -97 * s, 14 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#b8452f';
    ctx.beginPath(); ctx.moveTo(-16 * s, -100 * s); ctx.lineTo(0, -112 * s); ctx.lineTo(16 * s, -100 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,216,120,.22)';
    ctx.beginPath(); ctx.moveTo(0, -96 * s); ctx.lineTo(52 * s, -112 * s); ctx.lineTo(52 * s, -80 * s); ctx.closePath(); ctx.fill();
  };
  ART.mountain = function (ctx, s) {
    const peaks = [[-38, 0, -10, -74, 16, 0], [-8, 0, 16, -96, 44, 0], [-54, 0, -30, -50, -4, 0]];
    peaks.forEach((p, i) => {
      ctx.fillStyle = ['#a98462', '#c19a72', '#97765a'][i];
      ctx.beginPath();
      ctx.moveTo(p[0] * s, p[1] * s); ctx.lineTo(p[2] * s, p[3] * s); ctx.lineTo(p[4] * s, p[5] * s);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,215,.35)';
      ctx.beginPath();
      ctx.moveTo(p[2] * s, p[3] * s);
      ctx.lineTo(16 * s, -30 * s);
      ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
    });
  };
  ART.tower = function (ctx, s) {
    ctx.fillStyle = '#cfc3ab';
    rr(ctx, -26 * s, -8 * s, 52 * s, 8 * s, 2 * s); ctx.fill();
    ctx.strokeStyle = '#b9a98d'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(-16 * s, 0); ctx.lineTo(-8 * s, -92 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16 * s, 0); ctx.lineTo(8 * s, -92 * s); ctx.stroke();
    ctx.strokeStyle = '#d8ccb6'; ctx.lineWidth = 2 * s;
    for (let i = 1; i < 9; i++) {
      const y = -i * 10 * s, w = (16 - i * 0.9) * 2 * s;
      ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y + 10 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(w / 2, y); ctx.lineTo(-w / 2, y + 10 * s); ctx.stroke();
    }
    ctx.fillStyle = '#e2b34c';
    rr(ctx, -14 * s, -101 * s, 28 * s, 10 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#f0d071';
    rr(ctx, -7 * s, -117 * s, 14 * s, 16 * s, 6 * s); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(0, -124 * s, 3.4 * s, 0, 6.3); ctx.fill();
  };

  ART.house = function (ctx, s, opt) {
    const wall = (opt && opt.wall) || '#e8d3a9';
    const roof = (opt && opt.roof) || '#b3743f';
    stone(ctx, s, 62, 40, shade(wall, 0.06), shade(wall, -0.1));
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(-35 * s, -40 * s); ctx.lineTo(-32 * s, -66 * s); ctx.lineTo(0, -78 * s);
    ctx.lineTo(32 * s, -66 * s); ctx.lineTo(35 * s, -40 * s); ctx.lineTo(0, -50 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(roof, -0.16);
    ctx.beginPath(); ctx.moveTo(0, -50 * s); ctx.lineTo(35 * s, -40 * s); ctx.lineTo(32 * s, -66 * s); ctx.lineTo(0, -78 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a5230';
    rr(ctx, -8 * s, -26 * s, 15 * s, 26 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#79c6d8';
    rr(ctx, 9 * s, -32 * s, 12 * s, 11 * s, 2 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.fillRect(10 * s, -31 * s, 4 * s, 9 * s);
    ctx.fillStyle = '#6fa55e';
    ctx.beginPath(); ctx.arc(-22 * s, -44 * s, 5 * s, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-22 * s, -44 * s); ctx.lineTo(-22 * s, -34 * s); ctx.stroke();
  };
  ART.house2 = function (ctx, s) {
    stone(ctx, s, 52, 38, '#5a9fc4', '#47829f');
    ctx.fillStyle = '#e9f3f7';
    ctx.beginPath();
    ctx.moveTo(-31 * s, -38 * s); ctx.lineTo(-28 * s, -58 * s); ctx.lineTo(0, -68 * s);
    ctx.lineTo(28 * s, -58 * s); ctx.lineTo(31 * s, -38 * s); ctx.lineTo(0, -47 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f1d27a';
    rr(ctx, -16 * s, -26 * s, 12 * s, 26 * s, 5 * s); ctx.fill();
    ctx.fillStyle = '#2f4b6e';
    rr(ctx, 8 * s, -30 * s, 10 * s, 10 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#c9e6ef';
    rr(ctx, -12 * s, -54 * s, 9 * s, 8 * s, 2 * s); ctx.fill();
  };
  ART.fieldhut = function (ctx, s) {
    stone(ctx, s, 46, 30, '#d8bd8c', '#c2a575');
    ctx.fillStyle = '#c99a52';
    ctx.beginPath();
    ctx.moveTo(-28 * s, -30 * s); ctx.lineTo(0, -52 * s); ctx.lineTo(28 * s, -30 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a87a3a'; ctx.lineWidth = 2 * s;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-24 * s + i * 5 * s, -31 * s);
      ctx.lineTo(-4 * s + i * 4 * s, -50 * s);
      ctx.stroke();
    }
    ctx.fillStyle = '#6e4a2a';
    rr(ctx, -6 * s, -18 * s, 11 * s, 18 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#8fae5a';
    ctx.fillRect(-18 * s, -22 * s, 8 * s, 6 * s);
  };
  ART.tent = function (ctx, s) {
    ctx.fillStyle = '#c96f4f';
    ctx.beginPath();
    ctx.moveTo(-34 * s, 0); ctx.lineTo(-6 * s, -56 * s); ctx.lineTo(24 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#efe1c2';
    ctx.beginPath();
    ctx.moveTo(-18 * s, 0); ctx.lineTo(-6 * s, -56 * s); ctx.lineTo(6 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9523a';
    ctx.beginPath();
    ctx.moveTo(24 * s, 0); ctx.lineTo(-6 * s, -56 * s); ctx.lineTo(0, -56 * s); ctx.lineTo(30 * s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a3f2c';
    ctx.beginPath();
    ctx.moveTo(-6 * s, 0); ctx.lineTo(-2 * s, -22 * s); ctx.lineTo(10 * s, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-6 * s, -58 * s); ctx.lineTo(-6 * s, -64 * s); ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.moveTo(-6 * s, -64 * s); ctx.lineTo(4 * s, -61 * s); ctx.lineTo(-6 * s, -58 * s); ctx.closePath(); ctx.fill();
  };

  ART.stall = function (ctx, s, opt) {
    const c1 = (opt && opt.c1) || '#e56d55', c2 = '#fff6e0';
    ctx.fillStyle = '#9a6b3c';
    rr(ctx, -30 * s, -20 * s, 60 * s, 7 * s, 2 * s); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(-26 * s, -20 * s); ctx.lineTo(-26 * s, -56 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(26 * s, -20 * s); ctx.lineTo(26 * s, -56 * s); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? c2 : c1;
      ctx.beginPath();
      const x0 = -34 * s + i * 11 * s;
      ctx.moveTo(x0, -56 * s); ctx.quadraticCurveTo(x0 + 5.5 * s, -66 * s, x0 + 11 * s, -56 * s);
      ctx.lineTo(x0 + 11 * s, -50 * s); ctx.lineTo(x0, -50 * s);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#d8b56a';
    rr(ctx, -28 * s, -27 * s, 18 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#e2694f';
    rr(ctx, 6 * s, -27 * s, 16 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#8fbf5a';
    ctx.beginPath(); ctx.arc(-20 * s, -24 * s, 3.4 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(-14 * s, -25 * s, 3 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(14 * s, -24 * s, 3 * s, 0, 6.3); ctx.fill();
  };
  ART.stall2 = function (ctx, s) {
    ART.stall(ctx, s, { c1: '#4fa86e' });
    const cols = ['#e2694f', '#f2c14e', '#a06cd5', '#ef6a7a'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.arc((-14 + i * 8) * s, -30 * s, 3.4 * s, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.arc((-14 + i * 8) * s, -30 * s, 1.2 * s, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill();
      ctx.fillStyle = cols[i];
    }
  };
  ART.sack = function (ctx, s) {
    ctx.fillStyle = '#d8bb86';
    ctx.beginPath();
    ctx.moveTo(-10 * s, 0); ctx.quadraticCurveTo(-15 * s, -18 * s, -7 * s, -24 * s);
    ctx.lineTo(7 * s, -24 * s); ctx.quadraticCurveTo(15 * s, -18 * s, 10 * s, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#a98555'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(-7 * s, -20 * s); ctx.lineTo(7 * s, -20 * s); ctx.stroke();
    ctx.fillStyle = '#b58d58';
    rr(ctx, -6 * s, -33 * s, 12 * s, 10 * s, 3 * s); ctx.fill();
  };
  ART.crate = function (ctx, s) {
    ctx.fillStyle = '#b98a52';
    ctx.fillRect(-14 * s, -24 * s, 28 * s, 24 * s);
    ctx.fillStyle = '#d3a468';
    ctx.fillRect(-14 * s, -24 * s, 28 * s, 5 * s);
    ctx.strokeStyle = '#8a5f32'; ctx.lineWidth = 2 * s;
    ctx.strokeRect(-14 * s, -24 * s, 28 * s, 24 * s);
    ctx.beginPath(); ctx.moveTo(-14 * s, -24 * s); ctx.lineTo(14 * s, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14 * s, -24 * s); ctx.lineTo(-14 * s, 0); ctx.stroke();
  };

  ART.boat = function (ctx, s, opt) {
    const flip = opt && opt.rot;
    ctx.save();
    if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.moveTo(-34 * s, -8 * s); ctx.quadraticCurveTo(0, 2 * s, 34 * s, -8 * s);
    ctx.quadraticCurveTo(0, 8 * s, -34 * s, -8 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c99a52';
    ctx.beginPath(); ctx.moveTo(-26 * s, -8 * s); ctx.lineTo(26 * s, -8 * s); ctx.lineTo(22 * s, -2 * s); ctx.lineTo(-22 * s, -2 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2.4 * s;
    ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(0, -72 * s); ctx.stroke();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath();
    ctx.moveTo(2 * s, -70 * s); ctx.quadraticCurveTo(30 * s, -50 * s, 4 * s, -20 * s);
    ctx.quadraticCurveTo(14 * s, -46 * s, 2 * s, -70 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2694f';
    ctx.beginPath();
    ctx.moveTo(-1 * s, -64 * s); ctx.quadraticCurveTo(-20 * s, -44 * s, -2 * s, -22 * s);
    ctx.quadraticCurveTo(-8 * s, -46 * s, -1 * s, -64 * s);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  ART.camel = function (ctx, s) {
    ctx.fillStyle = '#c99a52';
    ctx.beginPath();
    ctx.ellipse(-2 * s, -26 * s, 20 * s, 11 * s, 0, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(6 * s, -38 * s, 8 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#b5863f';
    ctx.beginPath(); ctx.ellipse(-4 * s, -35 * s, 10 * s, 7 * s, 0, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#b5863f'; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(14 * s, -36 * s); ctx.quadraticCurveTo(20 * s, -48 * s, 18 * s, -56 * s); ctx.stroke();
    ctx.fillStyle = '#c99a52';
    ctx.beginPath(); ctx.ellipse(19 * s, -56 * s, 7 * s, 4 * s, -0.4, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#a97a3c'; ctx.lineWidth = 4 * s;
    [[-14, -18], [-8, -12], [10, -18], [16, -12]].forEach((p) => {
      ctx.beginPath(); ctx.moveTo(p[0] * s, p[1] * s); ctx.lineTo(p[0] * s, 0); ctx.stroke();
    });
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.arc(21 * s, -57 * s, 1.4 * s, 0, 6.3); ctx.fill();
  };
  ART.campfire = function (ctx, s, opt, t) {
    ctx.strokeStyle = '#7a4a25'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-12 * s, -2 * s); ctx.lineTo(12 * s, -10 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12 * s, -2 * s); ctx.lineTo(-12 * s, -10 * s); ctx.stroke();
    const f = Math.sin((t || 0) * 7) * 3;
    ctx.fillStyle = '#ff8c3a';
    ctx.beginPath();
    ctx.moveTo(-9 * s, -8 * s); ctx.quadraticCurveTo(-6 * s, (-26 - f) * s, 0, (-34 - f) * s);
    ctx.quadraticCurveTo(7 * s, (-24 + f) * s, 9 * s, -8 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.moveTo(-4 * s, -8 * s); ctx.quadraticCurveTo(-2 * s, (-18 + f) * s, 0, (-22 - f) * s);
    ctx.quadraticCurveTo(4 * s, (-16 - f) * s, 4 * s, -8 * s);
    ctx.closePath(); ctx.fill();
  };
  ART.throne = function (ctx, s) {
    ctx.fillStyle = '#d8a73c';
    rr(ctx, -18 * s, -6 * s, 36 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#b8452f';
    rr(ctx, -14 * s, -46 * s, 28 * s, 30 * s, 4 * s); ctx.fill();
    ctx.fillStyle = '#ffd35e';
    rr(ctx, -17 * s, -14 * s, 34 * s, 8 * s, 3 * s); ctx.fill();
    ctx.beginPath(); ctx.arc(-18 * s, -42 * s, 4 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(18 * s, -42 * s, 4 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-14 * s, -48 * s); ctx.lineTo(0, -60 * s); ctx.lineTo(14 * s, -48 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4c44e';
    ctx.beginPath(); ctx.arc(0, -58 * s, 3 * s, 0, 6.3); ctx.fill();
  };
  ART.well = function (ctx, s) {
    ctx.fillStyle = '#a58b6b';
    ctx.beginPath(); ctx.ellipse(0, -6 * s, 17 * s, 8 * s, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#8d7355';
    ctx.beginPath(); ctx.ellipse(0, -10 * s, 13 * s, 6 * s, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#2f6d8a';
    ctx.beginPath(); ctx.ellipse(0, -9 * s, 9 * s, 4 * s, 0, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(-12 * s, -10 * s); ctx.lineTo(-12 * s, -44 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12 * s, -10 * s); ctx.lineTo(12 * s, -44 * s); ctx.stroke();
    ctx.fillStyle = '#c96f4f';
    ctx.beginPath(); ctx.moveTo(-18 * s, -44 * s); ctx.lineTo(0, -56 * s); ctx.lineTo(18 * s, -44 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9b089'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(0, -44 * s); ctx.lineTo(0, -22 * s); ctx.stroke();
    ctx.fillStyle = '#b98a52';
    rr(ctx, -4 * s, -24 * s, 8 * s, 7 * s, 2 * s); ctx.fill();
  };
  ART.fountain = function (ctx, s, opt, t) {
    ctx.fillStyle = '#cfc3ab';
    ctx.beginPath(); ctx.ellipse(0, 0, 30 * s, 12 * s, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#5fb8d1';
    ctx.beginPath(); ctx.ellipse(0, -2 * s, 24 * s, 8 * s, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#e0d5bf';
    rr(ctx, -5 * s, -34 * s, 10 * s, 32 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#cfc3ab';
    ctx.beginPath(); ctx.ellipse(0, -34 * s, 13 * s, 5 * s, 0, 0, 6.3); ctx.fill();
    ctx.strokeStyle = 'rgba(220,250,255,.85)'; ctx.lineWidth = 2 * s;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * 6.283 + (t || 0);
      ctx.beginPath();
      ctx.moveTo(0, -36 * s);
      ctx.quadraticCurveTo(Math.cos(a) * 16 * s, -48 * s, Math.cos(a) * 22 * s, -8 * s);
      ctx.stroke();
    }
  };
  ART.lamp = function (ctx, s, opt, t) {
    ctx.strokeStyle = '#6b5a45'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58 * s); ctx.stroke();
    ctx.fillStyle = '#4a3a2a';
    ctx.beginPath(); ctx.ellipse(0, -58 * s, 9 * s, 4 * s, 0, 0, 6.3); ctx.fill();
    const glow = 0.55 + Math.sin((t || 0) * 2) * 0.12;
    ctx.fillStyle = `rgba(255,214,106,${glow * 0.25})`;
    ctx.beginPath(); ctx.arc(0, -66 * s, 20 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    rr(ctx, -6 * s, -72 * s, 12 * s, 14 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#fff3c4';
    rr(ctx, -3 * s, -69 * s, 6 * s, 8 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#6b5a45';
    ctx.beginPath(); ctx.moveTo(-9 * s, -72 * s); ctx.lineTo(0, -80 * s); ctx.lineTo(9 * s, -72 * s); ctx.closePath(); ctx.fill();
  };
  ART.rug = function (ctx, s) {
    ctx.fillStyle = '#b8452f';
    ctx.beginPath();
    ctx.moveTo(0, -20 * s); ctx.lineTo(26 * s, -10 * s); ctx.lineTo(0, 0); ctx.lineTo(-26 * s, -10 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(0, -16 * s); ctx.lineTo(20 * s, -9 * s); ctx.lineTo(0, -2 * s); ctx.lineTo(-20 * s, -9 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2f4b6e'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(0, -13 * s); ctx.lineTo(13 * s, -8 * s); ctx.lineTo(0, -4 * s); ctx.lineTo(-13 * s, -8 * s);
    ctx.closePath(); ctx.stroke();
  };
  ART.statue = function (ctx, s, opt) {
    const gold = opt && opt.gold;
    const body = gold ? '#e2b34c' : '#6d6a63';
    const hi = gold ? '#ffe08a' : '#8a877e';
    ctx.fillStyle = '#b5a485';
    rr(ctx, -22 * s, -10 * s, 44 * s, 10 * s, 2 * s); ctx.fill();
    ctx.fillStyle = body;
    rr(ctx, -9 * s, -50 * s, 18 * s, 42 * s, 6 * s); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -58 * s, 9 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = hi;
    ctx.beginPath(); ctx.arc(-3 * s, -60 * s, 3 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(3 * s, -60 * s, 3 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = body;
    ctx.fillRect(-16 * s, -46 * s, 7 * s, 24 * s);
    ctx.fillRect(9 * s, -46 * s, 7 * s, 24 * s);
    ctx.fillStyle = gold ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.18)';
    ctx.fillRect(-6 * s, -46 * s, 4 * s, 32 * s);
  };
  ART.goldstatue = function (ctx, s, opt, t) {
    ctx.fillStyle = 'rgba(255,214,106,.18)';
    ctx.beginPath(); ctx.arc(0, -50 * s, 34 * s, 0, 6.3); ctx.fill();
    ART.statue(ctx, s, { gold: true });
  };
  ART.flag = function (ctx, s, opt, t) {
    ctx.strokeStyle = '#8a6b45'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -62 * s); ctx.stroke();
    ctx.fillStyle = '#c9b089';
    ctx.beginPath(); ctx.arc(0, -64 * s, 3 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#e2694f';
    ctx.beginPath();
    ctx.moveTo(1 * s, -60 * s);
    const wob = Math.sin((t || 0) * 3) * 4;
    ctx.quadraticCurveTo(18 * s, -58 * s + wob, 32 * s, -52 * s);
    ctx.lineTo(1 * s, -42 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(12 * s, -52 * s, 3 * s, 0, 6.3); ctx.fill();
  };
  ART.arch = function (ctx, s) {
    ctx.fillStyle = '#c9b089';
    rr(ctx, -26 * s, -6 * s, 52 * s, 6 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#dcc79a';
    rr(ctx, -22 * s, -58 * s, 9 * s, 52 * s, 2 * s); ctx.fill();
    rr(ctx, 13 * s, -58 * s, 9 * s, 52 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#c9b089';
    rr(ctx, -28 * s, -64 * s, 56 * s, 9 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#4fa8bd';
    ctx.beginPath(); ctx.moveTo(-13 * s, -64 * s); ctx.quadraticCurveTo(0, -76 * s, 13 * s, -64 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(0, -68 * s, 3 * s, 0, 6.3); ctx.fill();
  };

  W.drawObject = function (ctx, type, sx, sy, s, opt, t) {
    const fn = ART[type];
    ctx.save();
    ctx.translate(sx, sy);
    // soft ground shadow
    if (type !== 'rug') {
      ctx.fillStyle = 'rgba(40,60,50,.16)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 24 * s, 9 * s, 0, 0, 6.3);
      ctx.fill();
    }
    if (fn) fn(ctx, s, opt || {}, t || 0);
    else {
      ctx.fillStyle = '#c9b089';
      rr(ctx, -14 * s, -24 * s, 28 * s, 24 * s, 4 * s); ctx.fill();
    }
    ctx.restore();
  };

  /* -------------------------------- avatar -------------------------------
     A chibi paper doll: oversized head, big friendly eyes, tiny body and
     layered, editable clothing. All coordinates are in avatar-local pixels
     with the feet at (0, 0).
     ---------------------------------------------------------------------- */
  function eye(ctx, x, y, s, girl) {
    // white
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(x, y, 5.3 * s, 6.3 * s, 0, 0, 6.3);
    ctx.fill();
    // iris
    const ig = ctx.createLinearGradient(x, y - 4 * s, x, y + 5 * s);
    ig.addColorStop(0, '#5a3a24');
    ig.addColorStop(1, '#2c1a10');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.arc(x, y + 0.5 * s, 4.1 * s, 0, 6.3);
    ctx.fill();
    // pupil
    ctx.fillStyle = '#17100b';
    ctx.beginPath();
    ctx.arc(x, y + 1 * s, 1.9 * s, 0, 6.3);
    ctx.fill();
    // sparkles
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x - 1.6 * s, y - 2 * s, 1.6 * s, 0, 6.3);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 1.5 * s, y + 2.2 * s, 0.8 * s, 0, 6.3);
    ctx.fill();
    // upper lash line
    ctx.strokeStyle = '#3b2417';
    ctx.lineWidth = 1.3 * s;
    ctx.beginPath();
    ctx.arc(x, y - 0.4 * s, 5.2 * s, Math.PI * 1.07, Math.PI * 1.93);
    ctx.stroke();
    if (girl) {
      ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.moveTo(x - 5 * s, y - 3.4 * s); ctx.lineTo(x - 7 * s, y - 5 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 6.2 * s, y - 0.8 * s); ctx.lineTo(x - 8.4 * s, y - 1.6 * s); ctx.stroke();
    }
  }

  W.drawAvatar = function (ctx, sx, sy, av, s, o) {
    o = o || {};
    const t = o.t || 0;
    const walk = o.walk || 0;
    const face = o.face || 1;
    const girl = av.gender === 'girl';
    const ph = t * 9;
    const bob = walk > 0.05 ? Math.abs(Math.sin(ph)) * 2.4 : Math.sin(t * 1.7) * 0.7;
    const swing = walk > 0.05 ? Math.sin(ph) : 0;

    const skin = av.skin || '#eec39e';
    const shirt = av.shirt || '#27b9a6';
    const pants = av.pants || '#2f4b6e';
    const shoes = av.shoes || '#3b2b22';
    const hair = av.hairColor || '#2b1d16';
    const hat = av.hat || 'none';
    const extra = av.extra || 'none';
    const top = av.top || 'tee';
    const bottom = av.bottom || 'pants';
    const scarfCol = av.scarf || '#7fb6c8';
    const bare = (bottom === 'skirt' || top === 'dress' || top === 'galabeya');

    ctx.save();
    ctx.translate(sx, sy);
    // ground shadow
    ctx.fillStyle = 'rgba(25,45,35,.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19 * s, 6.5 * s, 0, 0, 6.3);
    ctx.fill();
    ctx.scale(face, 1);
    ctx.translate(0, -bob);

    /* --------------------------- behind the body --------------------------- */
    if (extra === 'wings') {
      ctx.fillStyle = 'rgba(198,228,255,.9)';
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 1.4 * s;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(10 * s, -58 * s);
        ctx.bezierCurveTo(24 * s, -84 * s, 40 * s, -74 * s, 30 * s, -50 * s);
        ctx.bezierCurveTo(25 * s, -38 * s, 15 * s, -40 * s, 10 * s, -50 * s);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
    if (extra === 'backpack') {
      ctx.fillStyle = '#c97a3f';
      rr(ctx, -17 * s, -64 * s, 34 * s, 30 * s, 9 * s);
      ctx.fill();
      ctx.fillStyle = '#a85f2c';
      rr(ctx, -12 * s, -57 * s, 24 * s, 16 * s, 5 * s);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.arc(0, -48 * s, 2.6 * s, 0, 6.3);
      ctx.fill();
    }
    if (extra === 'balloon') {
      const by = -112 * s + Math.sin(t * 2) * 5 * s;
      const bx = -27 * s;
      ctx.strokeStyle = 'rgba(140,120,100,.7)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath();
      ctx.moveTo(-14 * s, -54 * s);
      ctx.quadraticCurveTo(bx + 5 * s, -82 * s, bx, by + 9 * s);
      ctx.stroke();
      const bg = ctx.createRadialGradient(bx - 3 * s, by - 4 * s, 1, bx, by, 13 * s);
      bg.addColorStop(0, '#ffb3c0');
      bg.addColorStop(1, '#e2694f');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.ellipse(bx, by, 10 * s, 12 * s, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.6)';
      ctx.beginPath();
      ctx.ellipse(bx - 3 * s, by - 5 * s, 2.6 * s, 3.4 * s, -0.5, 0, 6.3);
      ctx.fill();
    }

    /* ---------------------------- hair (back) ------------------------------ */
    if (hat === 'hijab') {
      ctx.fillStyle = scarfCol;
      ctx.beginPath();
      ctx.ellipse(0, -88 * s, 33 * s, 35 * s, 0, 0, 6.3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-24 * s, -62 * s);
      ctx.quadraticCurveTo(0, -46 * s, 24 * s, -62 * s);
      ctx.lineTo(29 * s, -36 * s);
      ctx.quadraticCurveTo(0, -20 * s, -29 * s, -36 * s);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = hair;
      if (av.hairStyle === 'long') {
        rr(ctx, -27 * s, -108 * s, 54 * s, 52 * s, 20 * s);
        ctx.fill();
      } else if (av.hairStyle === 'bob') {
        rr(ctx, -28 * s, -108 * s, 56 * s, 42 * s, 16 * s);
        ctx.fill();
      } else if (av.hairStyle === 'ponytail') {
        ctx.beginPath();
        ctx.ellipse(24 * s, -94 * s, 9 * s, 16 * s, 0.4, 0, 6.3);
        ctx.fill();
      } else if (av.hairStyle === 'afro') {
        [[-20, -104], [0, -114], [20, -104], [-25, -88], [25, -88]].forEach((c) => {
          ctx.beginPath();
          ctx.arc(c[0] * s, c[1] * s, 11 * s, 0, 6.3);
          ctx.fill();
        });
      }
    }

    /* -------------------------------- legs -------------------------------- */
    const legSwing = swing * 3.4;
    ctx.strokeStyle = bare ? skin : pants;
    ctx.lineWidth = 8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5 * s, -30 * s);
    ctx.lineTo(-6 * s - legSwing * s, -13 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(5 * s, -30 * s);
    ctx.lineTo(6 * s + legSwing * s, -13 * s);
    ctx.stroke();
    if (bottom === 'shorts' && !bare) {
      ctx.strokeStyle = pants;
      ctx.lineWidth = 9 * s;
      ctx.beginPath(); ctx.moveTo(-5 * s, -31 * s); ctx.lineTo(-6 * s, -24 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5 * s, -31 * s); ctx.lineTo(6 * s, -24 * s); ctx.stroke();
    }
    // shoes
    ctx.fillStyle = shoes;
    rr(ctx, -11 * s - legSwing * s, -13 * s, 11 * s, 7 * s, 3 * s);
    ctx.fill();
    rr(ctx, 0 + legSwing * s, -13 * s, 11 * s, 7 * s, 3 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    rr(ctx, -9.5 * s - legSwing * s, -12 * s, 4 * s, 2 * s, 1 * s);
    ctx.fill();
    rr(ctx, 1.5 * s + legSwing * s, -12 * s, 4 * s, 2 * s, 1 * s);
    ctx.fill();

    /* --------------------------- skirt / dress ---------------------------- */
    if (top === 'dress') {
      const dg = ctx.createLinearGradient(0, -46 * s, 0, -16 * s);
      dg.addColorStop(0, shade(shirt, 0.05));
      dg.addColorStop(1, shade(shirt, -0.14));
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(-12 * s, -46 * s);
      ctx.quadraticCurveTo(-24 * s, -28 * s, -23 * s, -18 * s);
      ctx.quadraticCurveTo(0, -11 * s, 23 * s, -18 * s);
      ctx.quadraticCurveTo(24 * s, -28 * s, 12 * s, -46 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(-20 * s, -19 * s);
      ctx.quadraticCurveTo(0, -13 * s, 20 * s, -19 * s);
      ctx.stroke();
    } else if (bottom === 'skirt') {
      ctx.fillStyle = pants;
      ctx.beginPath();
      ctx.moveTo(-11 * s, -42 * s);
      ctx.quadraticCurveTo(-22 * s, -30 * s, -21 * s, -23 * s);
      ctx.quadraticCurveTo(0, -16 * s, 21 * s, -23 * s);
      ctx.quadraticCurveTo(22 * s, -30 * s, 11 * s, -42 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.moveTo(-18 * s, -24 * s);
      ctx.quadraticCurveTo(0, -18 * s, 18 * s, -24 * s);
      ctx.stroke();
    }

    /* -------------------------------- torso -------------------------------- */
    const shoulder = girl ? 11.5 : 12.5;
    const waist = girl ? 12 : 13;
    const sg = ctx.createLinearGradient(-14 * s, -64 * s, 14 * s, -26 * s);
    sg.addColorStop(0, shade(shirt, 0.18));
    sg.addColorStop(1, shade(shirt, -0.16));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(-shoulder * s, -62 * s);
    ctx.quadraticCurveTo(-waist * s - 3 * s, -48 * s, -13 * s, -31 * s);
    ctx.quadraticCurveTo(0, -26 * s, 13 * s, -31 * s);
    ctx.quadraticCurveTo(waist * s + 3 * s, -48 * s, shoulder * s, -62 * s);
    ctx.quadraticCurveTo(0, -67 * s, -shoulder * s, -62 * s);
    ctx.closePath();
    ctx.fill();

    // outfit details
    if (top === 'galabeya') {
      ctx.fillStyle = shade(shirt, -0.06);
      ctx.beginPath();
      ctx.moveTo(-13 * s, -34 * s);
      ctx.quadraticCurveTo(-18 * s, -22 * s, -17 * s, -16 * s);
      ctx.quadraticCurveTo(0, -10 * s, 17 * s, -16 * s);
      ctx.quadraticCurveTo(18 * s, -22 * s, 13 * s, -34 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.4)';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath(); ctx.moveTo(-15 * s, -18 * s); ctx.quadraticCurveTo(0, -12 * s, 15 * s, -18 * s); ctx.stroke();
    }
    if (top === 'hoodie') {
      ctx.fillStyle = shade(shirt, -0.16);
      ctx.beginPath();
      ctx.ellipse(0, -63 * s, 16 * s, 9 * s, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = shade(shirt, -0.06);
      ctx.beginPath();
      ctx.ellipse(0, -40 * s, 11 * s, 8 * s, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#f4efe4';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.moveTo(-4 * s, -60 * s); ctx.lineTo(-5 * s, -50 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4 * s, -60 * s); ctx.lineTo(5 * s, -50 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.arc(-5 * s, -49 * s, 1.2 * s, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(5 * s, -49 * s, 1.2 * s, 0, 6.3); ctx.fill();
    }
    if (top === 'overalls') {
      ctx.fillStyle = pants;
      rr(ctx, -9 * s, -58 * s, 18 * s, 22 * s, 3 * s);
      ctx.fill();
      ctx.lineWidth = 4 * s;
      ctx.strokeStyle = pants;
      ctx.beginPath(); ctx.moveTo(-9 * s, -56 * s); ctx.lineTo(-12 * s, -64 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(9 * s, -56 * s); ctx.lineTo(12 * s, -64 * s); ctx.stroke();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(-7 * s, -56 * s, 1.7 * s, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(7 * s, -56 * s, 1.7 * s, 0, 6.3); ctx.fill();
    }
    if (top === 'vest') {
      ctx.fillStyle = shade('#c9a25f', -0.02);
      rr(ctx, -14 * s, -60 * s, 9 * s, 28 * s, 3 * s);
      ctx.fill();
      rr(ctx, 5 * s, -60 * s, 9 * s, 28 * s, 3 * s);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,30,.5)';
      ctx.lineWidth = 1 * s;
      ctx.strokeRect(-12 * s, -50 * s, 5 * s, 5 * s);
      ctx.strokeRect(7 * s, -50 * s, 5 * s, 5 * s);
    }
    // collar
    ctx.strokeStyle = 'rgba(255,255,255,.6)';
    ctx.lineWidth = 2 * s;
    if (top === 'galabeya' || top === 'dress') {
      ctx.beginPath();
      ctx.moveTo(-5 * s, -62 * s);
      ctx.quadraticCurveTo(0, -58 * s, 5 * s, -62 * s);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-5 * s, -63 * s);
      ctx.lineTo(0, -58 * s);
      ctx.lineTo(5 * s, -63 * s);
      ctx.stroke();
    }

    /* ------------------------------ arms ---------------------------------- */
    const armSwing = swing * 4;
    ctx.strokeStyle = skin;
    ctx.lineWidth = 5.6 * s;
    ctx.beginPath();
    ctx.moveTo(-12 * s, -58 * s);
    ctx.lineTo(-17 * s, -40 * s + armSwing * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12 * s, -58 * s);
    ctx.lineTo(17 * s, -40 * s - armSwing * s);
    ctx.stroke();
    // sleeve caps
    ctx.fillStyle = shade(shirt, -0.05);
    ctx.beginPath(); ctx.arc(-12.5 * s, -58 * s, 4.6 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(12.5 * s, -58 * s, 4.6 * s, 0, 6.3); ctx.fill();
    // hands
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(-17 * s, -38 * s + armSwing * s, 3.2 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(17 * s, -38 * s - armSwing * s, 3.2 * s, 0, 6.3); ctx.fill();

    /* -------------------------------- head -------------------------------- */
    ctx.fillStyle = shade(skin, -0.1);
    rr(ctx, -4 * s, -70 * s, 8 * s, 7 * s, 2 * s);
    ctx.fill();
    const hg = ctx.createRadialGradient(-6 * s, -98 * s, 4 * s, 0, -88 * s, 30 * s);
    hg.addColorStop(0, shade(skin, 0.12));
    hg.addColorStop(1, skin);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.ellipse(0, -88 * s, 26 * s, 25 * s, 0, 0, 6.3);
    ctx.fill();
    // ears
    ctx.fillStyle = shade(skin, -0.06);
    ctx.beginPath(); ctx.arc(-25.5 * s, -86 * s, 5 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(25.5 * s, -86 * s, 5 * s, 0, 6.3); ctx.fill();
    ctx.fillStyle = shade(skin, -0.2);
    ctx.beginPath(); ctx.arc(-25.5 * s, -86 * s, 2.2 * s, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.arc(25.5 * s, -86 * s, 2.2 * s, 0, 6.3); ctx.fill();

    // cheek shading
    ctx.fillStyle = 'rgba(0,0,0,.05)';
    ctx.beginPath();
    ctx.ellipse(0, -80 * s, 18 * s, 8 * s, 0, 0, 6.3);
    ctx.fill();

    /* ------------------------------ hair (front) --------------------------- */
    if (hat !== 'hijab') {
      ctx.fillStyle = hair;
      const st = av.hairStyle;
      if (st === 'short') {
        ctx.beginPath();
        ctx.arc(0, -93 * s, 27.5 * s, Math.PI * 1.02, Math.PI * 1.98);
        ctx.quadraticCurveTo(20 * s, -101 * s, 13 * s, -103 * s);
        ctx.quadraticCurveTo(2 * s, -97 * s, -12 * s, -102 * s);
        ctx.quadraticCurveTo(-22 * s, -99 * s, -27.5 * s, -93 * s);
        ctx.closePath();
        ctx.fill();
      } else if (st === 'wavy') {
        ctx.beginPath();
        ctx.arc(0, -92 * s, 28 * s, Math.PI, 0);
        ctx.quadraticCurveTo(23 * s, -92 * s, 20 * s, -100 * s);
        ctx.quadraticCurveTo(12 * s, -92 * s, 6 * s, -99 * s);
        ctx.quadraticCurveTo(-1 * s, -91 * s, -8 * s, -99 * s);
        ctx.quadraticCurveTo(-16 * s, -92 * s, -21 * s, -100 * s);
        ctx.quadraticCurveTo(-28 * s, -92 * s, -28 * s, -92 * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.16)';
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.arc(-2 * s, -96 * s, 20 * s, Math.PI * 1.1, Math.PI * 1.5);
        ctx.stroke();
      } else if (st === 'curly') {
        [[-19, -100, 10], [-7, -107, 10], [7, -107, 10], [19, -100, 10], [-25, -90, 8], [25, -90, 8]].forEach((c) => {
          ctx.beginPath();
          ctx.arc(c[0] * s, c[1] * s, c[2] * s, 0, 6.3);
          ctx.fill();
        });
      } else if (st === 'bob') {
        ctx.beginPath();
        ctx.moveTo(-28 * s, -98 * s);
        ctx.quadraticCurveTo(-28 * s, -116 * s, 0, -114 * s);
        ctx.quadraticCurveTo(28 * s, -116 * s, 28 * s, -98 * s);
        ctx.lineTo(26 * s, -76 * s);
        ctx.quadraticCurveTo(21 * s, -78 * s, 20 * s, -86 * s);
        ctx.quadraticCurveTo(13 * s, -98 * s, 0, -97 * s);
        ctx.quadraticCurveTo(-13 * s, -98 * s, -20 * s, -86 * s);
        ctx.quadraticCurveTo(-21 * s, -78 * s, -26 * s, -76 * s);
        ctx.closePath();
        ctx.fill();
      } else if (st === 'bun') {
        ctx.beginPath();
        ctx.arc(0, -93 * s, 27 * s, Math.PI * 1.03, Math.PI * 1.97);
        ctx.quadraticCurveTo(10 * s, -102 * s, 0, -98 * s);
        ctx.quadraticCurveTo(-10 * s, -102 * s, -27 * s, -93 * s);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -117 * s, 9 * s, 0, 6.3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.2)';
        ctx.lineWidth = 1.6 * s;
        ctx.beginPath();
        ctx.arc(0, -118 * s, 5 * s, Math.PI, 0);
        ctx.stroke();
      } else if (st === 'ponytail') {
        ctx.beginPath();
        ctx.arc(0, -93 * s, 27 * s, Math.PI * 1.02, Math.PI * 1.98);
        ctx.quadraticCurveTo(16 * s, -104 * s, 9 * s, -99 * s);
        ctx.quadraticCurveTo(0, -105 * s, -9 * s, -99 * s);
        ctx.quadraticCurveTo(-20 * s, -102 * s, -27 * s, -93 * s);
        ctx.closePath();
        ctx.fill();
        // hair tie
        ctx.fillStyle = '#e2694f';
        ctx.beginPath(); ctx.ellipse(22 * s, -101 * s, 3 * s, 4.4 * s, 0.4, 0, 6.3); ctx.fill();
      } else if (st === 'long') {
        ctx.beginPath();
        ctx.moveTo(-28 * s, -86 * s);
        ctx.quadraticCurveTo(-30 * s, -112 * s, 0, -114 * s);
        ctx.quadraticCurveTo(30 * s, -112 * s, 28 * s, -86 * s);
        ctx.quadraticCurveTo(24 * s, -96 * s, 17 * s, -100 * s);
        ctx.quadraticCurveTo(6 * s, -90 * s, 0, -96 * s);
        ctx.quadraticCurveTo(-6 * s, -90 * s, -17 * s, -100 * s);
        ctx.quadraticCurveTo(-24 * s, -96 * s, -28 * s, -86 * s);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.14)';
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.moveTo(-18 * s, -100 * s);
        ctx.quadraticCurveTo(-22 * s, -78 * s, -23 * s, -60 * s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(18 * s, -100 * s);
        ctx.quadraticCurveTo(22 * s, -78 * s, 23 * s, -60 * s);
        ctx.stroke();
      } else if (st === 'afro') {
        ctx.beginPath();
        ctx.arc(0, -92 * s, 28 * s, Math.PI, 0);
        ctx.quadraticCurveTo(22 * s, -88 * s, 20 * s, -98 * s);
        ctx.quadraticCurveTo(8 * s, -88 * s, 0, -96 * s);
        ctx.quadraticCurveTo(-10 * s, -88 * s, -20 * s, -98 * s);
        ctx.quadraticCurveTo(-23 * s, -88 * s, -28 * s, -92 * s);
        ctx.closePath();
        ctx.fill();
      }
    }

    /* -------------------------------- face -------------------------------- */
    // brows
    ctx.strokeStyle = shade(hair, 0.12);
    ctx.lineWidth = 1.7 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13 * s, -99 * s);
    ctx.quadraticCurveTo(-9.5 * s, -101 * s, -6 * s, -99.5 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13 * s, -99 * s);
    ctx.quadraticCurveTo(9.5 * s, -101 * s, 6 * s, -99.5 * s);
    ctx.stroke();
    eye(ctx, -9.5 * s, -88 * s, s, girl);
    eye(ctx, 9.5 * s, -88 * s, s, girl);
    // nose
    ctx.fillStyle = shade(skin, -0.22);
    ctx.beginPath();
    ctx.ellipse(0, -81 * s, 1.3 * s, 1 * s, 0, 0, 6.3);
    ctx.fill();
    // mouth
    ctx.strokeStyle = '#a34a45';
    ctx.lineWidth = 1.9 * s;
    ctx.beginPath();
    if (girl) {
      ctx.arc(0, -76 * s, 3.4 * s, 0.15, Math.PI - 0.15);
    } else {
      ctx.arc(0, -77 * s, 4 * s, 0.1, Math.PI - 0.1);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.arc(-1 * s, -74.4 * s, 1.4 * s, 0, Math.PI);
    ctx.fill();
    // blush
    ctx.fillStyle = 'rgba(240,120,110,.22)';
    ctx.beginPath(); ctx.ellipse(-16 * s, -80 * s, 4.4 * s, 3 * s, 0, 0, 6.3); ctx.fill();
    ctx.beginPath(); ctx.ellipse(16 * s, -80 * s, 4.4 * s, 3 * s, 0, 0, 6.3); ctx.fill();

    /* ------------------------------- extras -------------------------------- */
    if (extra === 'glasses') {
      ctx.strokeStyle = 'rgba(45,55,75,.9)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath(); ctx.ellipse(-9.5 * s, -88 * s, 7.4 * s, 7 * s, 0, 0, 6.3); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(9.5 * s, -88 * s, 7.4 * s, 7 * s, 0, 0, 6.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2 * s, -88 * s); ctx.lineTo(2 * s, -88 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-17 * s, -89 * s); ctx.lineTo(-23 * s, -90 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17 * s, -89 * s); ctx.lineTo(23 * s, -90 * s); ctx.stroke();
      ctx.strokeStyle = 'rgba(180,230,255,.55)';
      ctx.lineWidth = 1.2 * s;
      ctx.beginPath(); ctx.moveTo(-13 * s, -91 * s); ctx.lineTo(-10 * s, -91 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6 * s, -91 * s); ctx.lineTo(9 * s, -91 * s); ctx.stroke();
    } else if (extra === 'sunglasses') {
      ctx.fillStyle = '#26323c';
      rr(ctx, -17 * s, -93 * s, 14 * s, 10 * s, 4 * s); ctx.fill();
      rr(ctx, 3 * s, -93 * s, 14 * s, 10 * s, 4 * s); ctx.fill();
      ctx.strokeStyle = '#26323c';
      ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(-3 * s, -90 * s); ctx.lineTo(3 * s, -90 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-17 * s, -91 * s); ctx.lineTo(-23 * s, -92 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17 * s, -91 * s); ctx.lineTo(23 * s, -92 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(150,220,255,.45)';
      ctx.beginPath(); ctx.moveTo(-14 * s, -92 * s); ctx.lineTo(-8 * s, -92 * s); ctx.lineTo(-12 * s, -86 * s); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(6 * s, -92 * s); ctx.lineTo(12 * s, -92 * s); ctx.lineTo(8 * s, -86 * s); ctx.closePath(); ctx.fill();
    } else if (extra === 'necklace') {
      ctx.strokeStyle = '#f2c14e';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(0, -62 * s, 8 * s, 0.15, Math.PI - 0.15);
      ctx.stroke();
      ctx.fillStyle = '#4fa8bd';
      ctx.beginPath(); ctx.arc(0, -53.2 * s, 2.6 * s, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.arc(-0.8 * s, -54 * s, 0.9 * s, 0, 6.3); ctx.fill();
    }

    /* ----------------------------- headwear -------------------------------- */
    if (hat === 'ankh') {
      ctx.strokeStyle = '#8f561d'; ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(-27 * s, -101 * s); ctx.quadraticCurveTo(0, -113 * s, 27 * s, -101 * s); ctx.stroke();
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 4.8 * s; ctx.stroke();
      ctx.strokeStyle = '#1783cd'; ctx.lineWidth = 2 * s;
      ctx.beginPath(); ctx.moveTo(-21 * s, -103 * s); ctx.quadraticCurveTo(0, -110 * s, 21 * s, -103 * s); ctx.stroke();
      ctx.fillStyle = '#1975c2'; ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 1.5 * s;
      ctx.beginPath(); ctx.ellipse(0, -112 * s, 4.2 * s, 5.3 * s, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ffd45f'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -107 * s); ctx.lineTo(0, -99 * s); ctx.moveTo(-3.4 * s, -104 * s); ctx.lineTo(3.4 * s, -104 * s); ctx.stroke();
    } else if (hat === 'cap') {
      ctx.fillStyle = '#e2694f';
      ctx.beginPath();
      ctx.arc(0, -102 * s, 26.5 * s, Math.PI * 1.04, Math.PI * 1.96);
      ctx.quadraticCurveTo(0, -96 * s, -26 * s, -101 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b8452f';
      ctx.beginPath();
      ctx.ellipse(16 * s, -103 * s, 14 * s, 4.6 * s, 0.08, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath(); ctx.arc(0, -126 * s, 2.6 * s, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(8 * s, -114 * s, 3 * s, 0, 6.3); ctx.fill();
    } else if (hat === 'hat') {
      ctx.fillStyle = '#c9a25f';
      ctx.beginPath();
      ctx.ellipse(0, -106 * s, 33 * s, 7 * s, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = '#b98a52';
      ctx.beginPath();
      ctx.ellipse(0, -110 * s, 19 * s, 13 * s, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#8a5a33';
      ctx.fillRect(-19 * s, -110 * s, 38 * s, 5 * s);
      ctx.fillStyle = '#f2c14e';
      ctx.fillRect(-6 * s, -112 * s, 12 * s, 4 * s);
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.arc(-4 * s, -113 * s, 12 * s, Math.PI * 1.1, Math.PI * 1.6); ctx.stroke();
    } else if (hat === 'crown') {
      ctx.fillStyle = '#f2c14e';
      ctx.beginPath();
      ctx.moveTo(-15 * s, -108 * s);
      ctx.lineTo(-15 * s, -123 * s); ctx.lineTo(-7 * s, -115 * s);
      ctx.lineTo(0, -126 * s); ctx.lineTo(7 * s, -115 * s);
      ctx.lineTo(15 * s, -123 * s); ctx.lineTo(15 * s, -108 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();
      ctx.fillStyle = '#e2694f';
      ctx.beginPath(); ctx.arc(0, -111 * s, 2.6 * s, 0, 6.3); ctx.fill();
      ctx.fillStyle = '#4fa8bd';
      ctx.beginPath(); ctx.arc(-9 * s, -111 * s, 1.8 * s, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(9 * s, -111 * s, 1.8 * s, 0, 6.3); ctx.fill();
    } else if (hat === 'scarf') {
      ctx.fillStyle = scarfCol;
      ctx.beginPath();
      ctx.ellipse(0, -108 * s, 26 * s, 8 * s, 0, 0, 6.3);
      ctx.fill();
      ctx.fillStyle = shade(scarfCol, -0.12);
      rr(ctx, 18 * s, -108 * s, 9 * s, 26 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = shade(scarfCol, 0.12);
      ctx.beginPath();
      ctx.ellipse(0, -108 * s, 26 * s, 3.4 * s, 0, 0, 6.3);
      ctx.fill();
    } else if (hat === 'hijab') {
      ctx.fillStyle = scarfCol;
      ctx.beginPath();
      ctx.ellipse(0, -88 * s, 33 * s, 35 * s, 0, 0, 6.3);
      ctx.ellipse(0, -87 * s, 22.5 * s, 24 * s, 0, 0, 6.3);
      ctx.fill('evenodd');
      ctx.fillStyle = shade(scarfCol, -0.1);
      ctx.beginPath();
      ctx.moveTo(-22 * s, -63 * s);
      ctx.quadraticCurveTo(0, -50 * s, 22 * s, -63 * s);
      ctx.lineTo(27 * s, -40 * s);
      ctx.quadraticCurveTo(0, -26 * s, -27 * s, -40 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.3)';
      ctx.lineWidth = 1.6 * s;
      ctx.beginPath();
      ctx.arc(0, -88 * s, 29.5 * s, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else if (hat === 'flower') {
      ctx.fillStyle = '#ef6a7a';
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * 6.283;
        ctx.beginPath();
        ctx.arc(18 * s + Math.cos(a) * 4.4 * s, -105 * s + Math.sin(a) * 4.4 * s, 3.4 * s, 0, 6.3);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.arc(18 * s, -105 * s, 2.4 * s, 0, 6.3); ctx.fill();
    } else if (hat === 'headphones') {
      ctx.strokeStyle = '#3e4a5c';
      ctx.lineWidth = 4 * s;
      ctx.beginPath();
      ctx.arc(0, -100 * s, 27 * s, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
      ctx.fillStyle = '#e2694f';
      rr(ctx, -33 * s, -98 * s, 10 * s, 16 * s, 5 * s);
      ctx.fill();
      rr(ctx, 23 * s, -98 * s, 10 * s, 16 * s, 5 * s);
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      ctx.beginPath(); ctx.arc(-28 * s, -90 * s, 2.4 * s, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.arc(28 * s, -90 * s, 2.4 * s, 0, 6.3); ctx.fill();
    } else if (hat === 'party') {
      ctx.fillStyle = '#8e72db';
      ctx.beginPath();
      ctx.moveTo(-13 * s, -110 * s);
      ctx.lineTo(0, -138 * s);
      ctx.lineTo(13 * s, -110 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd76a';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc((-6 + i * 6) * s, (-118 - (i % 2) * 5) * s, 2 * s, 0, 6.3);
        ctx.fill();
      }
      ctx.fillStyle = '#e2694f';
      ctx.beginPath(); ctx.arc(0, -138 * s, 5 * s, 0, 6.3); ctx.fill();
    }

    /* -------------------------------- pet ---------------------------------- */
    if (av.pet && av.pet !== 'none') {
      const pet = W.PETS.find((p) => p.id === av.pet);
      if (pet) {
        ctx.font = `${22 * s}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(pet.emoji, 25 * s, -8 * s + Math.sin(t * 2) * 2 * s);
      }
    }

    ctx.restore();
  };

  /* -------------------------- building ghost pass ------------------------ */
  W.drawGhost = function (ctx, type, sx, sy, s, ok) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    W.drawObject(ctx, type, sx, sy, s, {}, 0);
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = ok ? '#7dffb0' : '#ff8f7a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy - TH / 2); ctx.lineTo(sx + TW / 2, sy);
    ctx.lineTo(sx, sy + TH / 2); ctx.lineTo(sx - TW / 2, sy);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
  };
})();
