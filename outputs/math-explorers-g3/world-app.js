/* =========================================================================
   Math Explorers World — engine
   Camera, terrain pre-render, sprite sorting, walking, input, audio, save.
   ========================================================================= */
(function () {
  'use strict';
  const W = window.W;
  const App = (W.App = {});
  const TW = W.TW, TH = W.TH;

  let canvas, ctx, vw = 0, vh = 0, dpr = 1, terrain = null;
  let tctx = null;

  const AppState = (App.S = {
    ready: false,
    avatar: null,
    items: [],
    cam: { x: 0, y: 0, zoom: 1 },
    follow: true,
    target: null,
    face: 1,
    walk: 0,
    build: false,
    tool: null,
    sel: null,
    night: false,
    sound: true,
    t: 0,
    npcs: [],
    remotePlayers: {},
    quest: { date: '', count: 0 },
    undo: [],
    game: null,
    hover: null,
    dragging: null,
    panning: null,
    pinch: null
  });

  /* -------------------------------- utils -------------------------------- */
  const iso = (x, y) => ({ x: (x - y) * TW / 2, y: (x + y) * TH / 2 });
  App.iso = iso;

  const MAP_MIN_X = -(W.ROWS - 1) * TW / 2;
  const MAP_MAX_X = (W.COLS - 1) * TW / 2;
  const MAP_MIN_Y = 0;
  const MAP_MAX_Y = (W.COLS + W.ROWS - 2) * TH / 2;

  function todayKey() { return new Date().toISOString().slice(0, 10); }

  function itemScale(type) {
    if (type === 'pyramid') return 1.4;
    if (type === 'temple') return 1.18;
    if (type === 'mountain') return 1.35;
    if (type === 'lighthouse' || type === 'tower') return 1.1;
    if (type === 'sphinx' || type === 'obelisk') return 1.05;
    if (type === 'palm' || type === 'palm2' || type === 'house2' || type === 'fieldhut') return 0.92;
    return 1;
  }
  App.itemScale = itemScale;

  /* ------------------------------ persistence ---------------------------- */
  App.save = function (immediate) {
    const S = AppState;
    const data = {
      v: W.VERSION,
      items: S.items,
      avatar: { x: S.avatar.x, y: S.avatar.y, look: S.avatar.look, name: S.avatar.name },
      night: S.night,
      sound: S.sound,
      zoom: S.cam.zoom,
      quest: S.quest,
      lang: W.lang
    };
    clearTimeout(App._saveT);
    if (immediate) { W.writeJSON(W.SAVE_KEY, data); return; }
    App._saveT = setTimeout(() => W.writeJSON(W.SAVE_KEY, data), 350);
  };

  App.load = function () {
    const S = AppState;
    S.game = W.readGame();
    const saved = W.readJSON(W.SAVE_KEY) || {};
    if (saved.lang === 'ar' || saved.lang === 'en') W.lang = saved.lang;
    else if (S.game.lang) W.lang = S.game.lang;
    const look = Object.assign(W.defaultAvatar(), saved.avatar && saved.avatar.look);
    // migrate looks saved by older builds
    const hsOld = { fringe: 'bob', wavy: 'wavy', classic: 'wavy' };
    if (!W.HAIR_STYLES.some((h) => h.id === look.hairStyle)) {
      look.hairStyle = hsOld[look.hairStyle] || 'short';
    }
    if (!W.TOPS.some((h) => h.id === look.top)) look.top = look.gender === 'girl' ? 'dress' : 'tee';
    if (!W.BOTTOMS.some((h) => h.id === look.bottom)) look.bottom = 'pants';
    if (S.game.avatar) {
      if (S.game.avatar.skin) look.skin = S.game.avatar.skin;
      if (S.game.avatar.outfit) look.shirt = S.game.avatar.outfit;
      const hs = { classic: 'wavy', curly: 'curly', fringe: 'bob', short: 'short' };
      if (S.game.avatar.hair) look.hairStyle = hs[S.game.avatar.hair] || look.hairStyle;
      if (S.game.avatar.accessory === 'crown') look.hat = 'crown';
      else if (S.game.avatar.accessory === 'hat') look.hat = 'ankh';
      else if (S.game.avatar.accessory === 'glasses') { look.hat = 'none'; look.extra = 'glasses'; }
      else if (S.game.avatar.accessory === 'none') look.hat = 'none';
      if (S.game.avatarEmoji && /👧|👩/.test(S.game.avatarEmoji)) look.gender = 'girl';
    }
    S.avatar = {
      x: saved.avatar && saved.avatar.x != null ? saved.avatar.x : 12.4,
      y: saved.avatar && saved.avatar.y != null ? saved.avatar.y : 8.4,
      look,
      name: (saved.avatar && saved.avatar.name) || S.game.name || '',
      emote: null,
      emoteT: 0
    };
    S.items = Array.isArray(saved.items) && saved.items.length ? saved.items : W.DEFAULT_ITEMS();
    // make sure mission landmarks always exist
    W.LANDMARKS.forEach((l) => {
      if (!S.items.some((i) => i.fixed && i.world === l.world)) {
        S.items.push({ id: 'lm' + l.world, type: l.type, x: l.x, y: l.y, rot: 0, fixed: true, world: l.world });
      }
    });
    S.night = !!saved.night;
    S.sound = saved.sound !== false;
    S.cam.zoom = W.clamp(saved.zoom || 1, 0.55, 1.8);
    S.quest = saved.quest && saved.quest.date === todayKey() ? saved.quest : { date: todayKey(), count: 0 };

    const start = iso(S.avatar.x, S.avatar.y);
    S.cam.x = start.x;
    S.cam.y = start.y;

    S.npcs = [
      { id: 'n1', name: W.lang === 'ar' ? 'سلمى' : 'Salma', x: 15.6, y: 7.9, tx: 15.6, ty: 7.9, face: -1, walk: 0, look: Object.assign(W.defaultAvatar(), { gender: 'girl', skin: W.SKINS[2], hairStyle: 'ponytail', hairColor: W.HAIRS[1], top: 'dress', shirt: W.SHIRTS[7], hat: 'flower', bottom: 'skirt' }), bubble: 'fact3' },
      { id: 'n2', name: W.lang === 'ar' ? 'كريم' : 'Karim', x: 18.2, y: 5.6, tx: 18.2, ty: 5.6, face: 1, walk: 0, look: Object.assign(W.defaultAvatar(), { skin: W.SKINS[3], hairStyle: 'short', top: 'hoodie', shirt: W.SHIRTS[4], hat: 'cap', extra: 'backpack' }), bubble: 'fact1' },
      { id: 'n3', name: W.lang === 'ar' ? 'مريم' : 'Mariam', x: 6.2, y: 16.2, tx: 6.2, ty: 16.2, face: 1, walk: 0, look: Object.assign(W.defaultAvatar(), { gender: 'girl', skin: W.SKINS[0], hairStyle: 'bun', top: 'galabeya', shirt: W.SHIRTS[3], hat: 'hijab', scarf: W.SCARVES[1] }), bubble: 'fact2' }
    ];
  };

  function saveSoon() { App.save(false); }

  /* --------------------------------- audio ------------------------------- */
  let ac = null;
  function audio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  App.sfx = function (kind) {
    if (!AppState.sound) return;
    const a = audio();
    if (!a) return;
    const now = a.currentTime;
    const gain = a.createGain();
    gain.connect(a.destination);
    const notes = { click: [520, 0.06], place: [420, 0.12], delete: [200, 0.16], emote: [660, 0.1], chime: [780, 0.28], error: [150, 0.2], step: [120, 0.03] };
    const n = notes[kind] || notes.click;
    const osc = a.createOscillator();
    osc.type = kind === 'step' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(n[0], now);
    if (kind === 'chime') osc.frequency.exponentialRampToValueAtTime(n[0] * 1.5, now + n[1]);
    if (kind === 'delete' || kind === 'error') osc.frequency.exponentialRampToValueAtTime(70, now + n[1]);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === 'step' ? 0.02 : 0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n[1]);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + n[1] + 0.02);
  };

  /* ------------------------------- terrain ------------------------------- */
  function buildTerrain() {
    const pad = 40;
    const w = (W.COLS + W.ROWS) * TW / 2 + pad * 2;
    const h = (W.COLS + W.ROWS) * TH / 2 + pad * 2;
    terrain = document.createElement('canvas');
    terrain.width = w;
    terrain.height = h;
    tctx = terrain.getContext('2d');
    const ox = W.ROWS * TW / 2 + pad;
    const oy = TH / 2 + pad;
    for (let y = 0; y < W.ROWS; y++) {
      for (let x = 0; x < W.COLS; x++) {
        const p = iso(x, y);
        W.drawTerrain(tctx, p.x + ox, p.y + oy, W.terrainAt(x, y), x, y, 0);
      }
    }
    // riverbank rims for depth
    tctx.strokeStyle = 'rgba(90,120,60,.45)';
    tctx.lineWidth = 2;
    for (let x = 0; x < W.COLS; x++) {
      [W.NILE_FROM - 1, W.NILE_TO + 1].forEach((y) => {
        const p = iso(x, y);
        tctx.beginPath();
        tctx.moveTo(p.x - TW / 2 + ox, p.y + oy);
        tctx.lineTo(p.x + ox, p.y + TH / 2 + oy);
        tctx.stroke();
      });
    }
    App._terrain = { canvas: terrain, ox, oy, w, h };
  }

  /* -------------------------------- render ------------------------------- */
  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
  }

  function clampCam() {
    const S = AppState;
    const hw = vw / (2 * S.cam.zoom);
    const hh = vh / (2 * S.cam.zoom);
    const mx = 120, my = 100;
    const minX = MAP_MIN_X - mx, maxX = MAP_MAX_X + mx;
    const minY = MAP_MIN_Y - my, maxY = MAP_MAX_Y + my;
    S.cam.x = maxX - minX > hw * 2 ? W.clamp(S.cam.x, minX + hw, maxX - hw) : (minX + maxX) / 2;
    S.cam.y = maxY - minY > hh * 2 ? W.clamp(S.cam.y, minY + hh, maxY - hh) : (minY + maxY) / 2;
  }

  App.screenOf = function (x, y) {
    const S = AppState;
    const p = iso(x, y);
    return { x: (p.x - S.cam.x) * S.cam.zoom + vw / 2, y: (p.y - S.cam.y) * S.cam.zoom + vh / 2 };
  };

  App.worldOf = function (px, py) {
    const S = AppState;
    const wx = (px - vw / 2) / S.cam.zoom + S.cam.x;
    const wy = (py - vh / 2) / S.cam.zoom + S.cam.y;
    return { wx, wy, x: wy / TH + wx / TW, y: wy / TH - wx / TW };
  };

  function drawSky() {
    const S = AppState;
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    if (S.night) {
      g.addColorStop(0, '#081a33');
      g.addColorStop(0.55, '#123252');
      g.addColorStop(1, '#1d4a63');
    } else {
      g.addColorStop(0, '#9fd8e8');
      g.addColorStop(0.5, '#c9e9e2');
      g.addColorStop(1, '#f3e2b8');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, vh);
    if (S.night) {
      for (let i = 0; i < 60; i++) {
        const sx = (W.hash(i, 7) * vw + S.t * 4) % vw;
        const sy = W.hash(i, 13) * vh * 0.55;
        const a = 0.35 + Math.sin(S.t * 2 + i) * 0.25;
        ctx.fillStyle = `rgba(255,245,210,${a})`;
        ctx.fillRect(sx, sy, 2, 2);
      }
    } else {
      // soft sun glow
      const sg = ctx.createRadialGradient(vw * 0.82, vh * 0.1, 10, vw * 0.82, vh * 0.1, 180);
      sg.addColorStop(0, 'rgba(255,246,200,.85)');
      sg.addColorStop(1, 'rgba(255,246,200,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(vw * 0.6, 0, vw * 0.45, vh * 0.4);
    }
  }

  function drawWorld() {
    const S = AppState;
    const T = App._terrain;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    drawSky();

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(S.cam.zoom, S.cam.zoom);
    ctx.translate(-S.cam.x, -S.cam.y);
    ctx.drawImage(T.canvas, -T.ox, -T.oy);

    // animated water sparkle (sparse)
    for (let i = 0; i < 46; i++) {
      const x = W.hash(i, 91) * (W.COLS + W.ROWS), y = W.hash(i, 57) * (W.COLS + W.ROWS);
      const sx = (x - y) * 22, sy = (x + y) * 11;
      if (((sx / TW) + (sy / TH)) % 2 > 1) continue;
      ctx.fillStyle = `rgba(235,255,255,${0.18 + 0.16 * Math.sin(S.t * 2 + i)})`;
      ctx.fillRect(sx, sy, 8, 2);
    }

    const list = [];
    for (const it of S.items) list.push({ d: it.x + it.y, kind: 'item', it });
    list.push({ d: S.avatar.x + S.avatar.y, kind: 'avatar' });
    for (const n of S.npcs) list.push({ d: n.x + n.y, kind: 'npc', n });
    for (const r of Object.values(S.remotePlayers || {})) list.push({ d: r.x + r.y, kind: 'remote', r });
    list.sort((a, b) => a.d - b.d);

    for (const e of list) {
      if (e.kind === 'item') {
        const it = e.it;
        const p = iso(it.x, it.y);
        const sc = itemScale(it.type);
        W.drawObject(ctx, it.type, p.x, p.y, sc, { rot: it.rot, gold: it.type === 'goldstatue' }, S.t);
        if (S.sel === it.id) {
          ctx.save();
          ctx.strokeStyle = '#ffd76a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - TH / 2); ctx.lineTo(p.x + TW / 2, p.y);
          ctx.lineTo(p.x, p.y + TH / 2); ctx.lineTo(p.x - TW / 2, p.y);
          ctx.closePath(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,215,106,.16)';
          ctx.fill();
          ctx.restore();
        }
      } else if (e.kind === 'avatar') {
        const p = iso(S.avatar.x, S.avatar.y);
        W.drawAvatar(ctx, p.x, p.y, S.avatar.look, 1, { t: S.t, walk: S.walk, face: S.face });
      } else if (e.kind === 'remote') {
        const r = e.r; const p = iso(r.x, r.y);
        W.drawAvatar(ctx, p.x, p.y, r.look || W.defaultAvatar(), 0.96, { t: S.t + 1.3, walk: r.walk || 0, face: r.face || 1 });
        ctx.save(); ctx.font = 'bold 12px Cairo, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.fillStyle = '#17304f';
        ctx.strokeText(String(r.name || 'Explorer').slice(0,16), p.x, p.y - 91); ctx.fillText(String(r.name || 'Explorer').slice(0,16), p.x, p.y - 91);
        if (r.emote && r.emoteUntil > Date.now()) { ctx.font = '24px sans-serif'; ctx.fillText(r.emote, p.x, p.y - 111); } ctx.restore();
      } else {
        const n = e.n;
        const p = iso(n.x, n.y);
        W.drawAvatar(ctx, p.x, p.y, n.look, 0.94, { t: S.t + 2, walk: n.walk, face: n.face });
      }
    }

    if (S.build && S.tool && S.hover) {
      const p = iso(S.hover.x, S.hover.y);
      W.drawGhost(ctx, S.tool, p.x, p.y, itemScale(S.tool), W.isBuildable(S.hover.x, S.hover.y));
    }
    ctx.restore();
  }

  function drawOverlay() {
    const S = AppState;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (S.night) {
      const last = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = 'rgba(40,64,128,.55)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalCompositeOperation = last;
      // warm glows
      ctx.globalCompositeOperation = 'lighter';
      for (const it of S.items) {
        if (it.type !== 'lamp' && it.type !== 'campfire' && it.type !== 'fountain') continue;
        const p = App.screenOf(it.x, it.y);
        const g = ctx.createRadialGradient(p.x, p.y - 55 * S.cam.zoom, 2, p.x, p.y - 55 * S.cam.zoom, 74 * S.cam.zoom);
        g.addColorStop(0, 'rgba(255,196,92,.5)');
        g.addColorStop(1, 'rgba(255,196,92,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 55 * S.cam.zoom, 74 * S.cam.zoom, 0, 6.3);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // landmark mission flags
    if (S.cam.zoom > 0.62) {
      for (const it of S.items) {
        if (!it.fixed || it.world == null) continue;
        const p = App.screenOf(it.x, it.y);
        if (p.x < -80 || p.x > vw + 80 || p.y < -80 || p.y > vh + 80) continue;
        const clean = S.game.cleared.includes(it.world);
        const y = p.y - (it.type === 'mountain' ? 138 : it.type === 'pyramid' ? 156 : 118) * S.cam.zoom;
        const pulse = 1 + Math.sin(S.t * 3 + it.world) * 0.06;
        ctx.save();
        ctx.translate(p.x, y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = clean ? 'rgba(68,180,112,.95)' : 'rgba(18,44,74,.92)';
        ctx.strokeStyle = clean ? '#c9ffd9' : '#ffd76a';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 17 * Math.max(0.8, S.cam.zoom), 0, 6.3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.font = `${17 * Math.max(0.8, S.cam.zoom)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(['🐪', '🌊', '🌴', '🏛️', '🗿', '🕌', '⛰️'][it.world], 0, 1);
        ctx.restore();

        if (S.cam.zoom > 0.78) {
          ctx.font = `800 ${12}px Cairo, system-ui, sans-serif`;
          const label = W.worldName(it.world);
          const w = ctx.measureText(label).width + 18;
          const ly = y + 24;
          ctx.fillStyle = 'rgba(9,30,52,.86)';
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(p.x - w / 2, ly, w, 19, 9) : ctx.rect(p.x - w / 2, ly, w, 19);
          ctx.fill();
          ctx.fillStyle = clean ? '#b6ffd0' : '#ffe9b6';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, p.x, ly + 10);
        }
      }
    }

    // NPC name tags
    if (S.cam.zoom > 0.8) {
      ctx.font = '800 10px Cairo, system-ui, sans-serif';
      ctx.textAlign = 'center';
      for (const n of S.npcs) {
        const p = App.screenOf(n.x, n.y);
        if (p.x < -50 || p.x > vw + 50 || p.y < -50 || p.y > vh + 50) continue;
        const y = p.y - 128 * S.cam.zoom;
        const w = ctx.measureText(n.name).width + 14;
        ctx.fillStyle = 'rgba(9,30,52,.7)';
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(p.x - w / 2, y, w, 15, 7); else ctx.rect(p.x - w / 2, y, w, 15);
        ctx.fill();
        ctx.fillStyle = '#fff3cf';
        ctx.fillText(n.name, p.x, y + 8);
      }
    }

    // emote bubble
    if (S.avatar.emoteT > 0 && S.avatar.emote) {
      const p = App.screenOf(S.avatar.x, S.avatar.y);
      const y = p.y - 138 * S.cam.zoom - Math.min(10, S.avatar.emoteT * 4);
      ctx.save();
      ctx.globalAlpha = Math.min(1, S.avatar.emoteT * 2);
      ctx.fillStyle = 'rgba(255,253,245,.96)';
      ctx.strokeStyle = 'rgba(255,215,106,.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, y, 18 * Math.max(0.85, S.cam.zoom), 0, 6.3);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#22364a';
      ctx.font = `${20 * Math.max(0.85, S.cam.zoom)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(S.avatar.emote, p.x, y + 1);
      ctx.restore();
    }
  }

  let last = 0;
  function frame(now) {
    const S = AppState;
    if (!S.ready) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    S.t += dt;

    // camera follow
    if (S.follow) {
      const p = iso(S.avatar.x, S.avatar.y);
      S.cam.x = W.lerp(S.cam.x, p.x, 1 - Math.pow(0.001, dt));
      S.cam.y = W.lerp(S.cam.y, p.y - 30, 1 - Math.pow(0.001, dt));
    }
    clampCam();

    // avatar walking
    if (S.target) {
      const dx = S.target.x - S.avatar.x, dy = S.target.y - S.avatar.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.04) {
        S.target = null;
        S.walk = Math.max(0, S.walk - dt * 6);
      } else {
        const step = Math.min(d, dt * 2.6);
        S.avatar.x += (dx / d) * step;
        S.avatar.y += (dy / d) * step;
        S.walk = 1;
        const sdir = dx - dy;
        if (Math.abs(sdir) > 0.002) S.face = sdir > 0 ? 1 : -1;
        S.stepT = (S.stepT || 0) + dt;
        if (S.stepT > 0.34) { S.stepT = 0; App.sfx('step'); }
      }
    } else if (S.walk > 0) {
      S.walk = Math.max(0, S.walk - dt * 6);
    }

    // Smoothly interpolate remote explorers between network snapshots.
    for (const r of Object.values(S.remotePlayers || {})) {
      if (Number.isFinite(r.targetX) && Number.isFinite(r.targetY)) {
        const dx = r.targetX - r.x, dy = r.targetY - r.y;
        r.x += dx * Math.min(1, dt * 12); r.y += dy * Math.min(1, dt * 12);
        r.walk = Math.hypot(dx, dy) > 0.035 ? 1 : 0;
        if (Math.abs(dx - dy) > 0.002) r.face = dx - dy > 0 ? 1 : -1;
      }
    }

    // npc wander
    for (const n of S.npcs) {
      if (!n.tx) continue;
      const dx = n.tx - n.x, dy = n.ty - n.y;
      const d = Math.hypot(dx, dy);
      if (d < 0.05) {
        n.walk = Math.max(0, n.walk - dt * 5);
        if (Math.random() < dt * 0.35) {
          n.tx = n.x + (Math.random() - 0.5) * 3;
          n.ty = n.y + (Math.random() - 0.5) * 2;
        }
      } else {
        const step = Math.min(d, dt * 1.1);
        n.x += (dx / d) * step;
        n.y += (dy / d) * step;
        n.walk = 1;
        const sdir = dx - dy;
        if (Math.abs(sdir) > 0.002) n.face = sdir > 0 ? 1 : -1;
      }
    }

    // emote timer
    if (S.avatar.emoteT > 0) S.avatar.emoteT -= dt;

    drawWorld();
    drawOverlay();
    requestAnimationFrame(frame);
  }

  /* --------------------------------- input ------------------------------- */
  function pick(px, py) {
    const S = AppState;
    let best = null, bestD = Infinity;
    for (const it of S.items) {
      const p = App.screenOf(it.x, it.y);
      const sc = itemScale(it.type);
      const r = (it.fixed ? 56 : 30) * sc * S.cam.zoom;
      const cy = p.y - (it.fixed ? 30 : 14) * S.cam.zoom;
      const d = Math.hypot(px - p.x, py - cy);
      if (d < r && d < bestD) { best = { kind: 'item', it }; bestD = d; }
    }
    for (const n of S.npcs) {
      const p = App.screenOf(n.x, n.y);
      const d = Math.hypot(px - p.x, py - (p.y - 64 * S.cam.zoom));
      if (d < 42 * S.cam.zoom && d < bestD) { best = { kind: 'npc', n }; bestD = d; }
    }
    return best;
  }

  function tileOfEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left, py = e.clientY - rect.top;
    const w = App.worldOf(px, py);
    return { px, py, x: Math.floor(w.x), y: Math.floor(w.y), fx: w.x, fy: w.y };
  }

  function place(type, x, y) {
    const S = AppState;
    if (!W.isBuildable(x, y)) { App.toast(W.t('placeOnLand')); App.sfx('error'); return; }
    if (S.items.length >= 160) { App.toast(W.t('itemLimit')); App.sfx('error'); return; }
    if (S.items.some((i) => Math.abs(i.x - x) < 0.6 && Math.abs(i.y - y) < 0.6 && i.type !== 'rug')) {
      App.toast(W.lang === 'ar' ? 'المكان مشغول قليلًا — جرّب مكانًا آخر' : 'That spot is taken — try nearby');
      App.sfx('error');
      return;
    }
    const cat = W.catalogItem(type);
    const cost = cat ? cat.cost || 0 : 0;
    if (cost > 0) {
      const raw = W.readJSON(W.GAME_KEY) || {};
      const coins = Number(raw.coins) || 0;
      if (coins < cost) { App.toast(W.t('noCoins')); App.sfx('error'); return; }
      raw.coins = coins - cost;
      W.writeJSON(W.GAME_KEY, raw);
      S.game.coins = raw.coins;
      App.syncHud();
    }
    pushUndo();
    S.items.push({ id: 'p' + Date.now().toString(36), type, x: x + 0.5, y: y + 0.5, rot: 0 });
    S.quest.count = (S.quest.count || 0) + 1;
    if (S.quest.count === 3) {
      App.toast(W.t('questDone'));
      App.sfx('chime');
    }
    App.syncQuest();
    App.sfx('place');
    saveSoon();
    if (W.UI) W.UI.refreshTray();
  }

  function pushUndo() {
    const S = AppState;
    try {
      S.undo.push(JSON.stringify(S.items.map((i) => ({ ...i, fixed: i.fixed }))));
      if (S.undo.length > 25) S.undo.shift();
    } catch (e) {}
  }
  App.pushUndo = pushUndo;

  App.undo = function () {
    const S = AppState;
    const snap = S.undo.pop();
    if (!snap) { App.sfx('error'); return; }
    try {
      const arr = JSON.parse(snap);
      if (Array.isArray(arr)) S.items = arr;
      S.sel = null;
      saveSoon();
      if (W.UI) W.UI.refreshTray();
      App.sfx('click');
    } catch (e) {}
  };

  App.deleteSel = function () {
    const S = AppState;
    if (!S.sel) return;
    const it = S.items.find((i) => i.id === S.sel);
    if (!it || it.fixed) { App.sfx('error'); return; }
    pushUndo();
    S.items = S.items.filter((i) => i.id !== S.sel);
    S.sel = null;
    if (W.UI) W.UI.showSelection();
    saveSoon();
    App.sfx('delete');
  };

  App.rotateSel = function () {
    const S = AppState;
    const it = S.items.find((i) => i.id === S.sel);
    if (!it) return;
    pushUndo();
    it.rot = ((it.rot || 0) + 1) % 4;
    saveSoon();
    App.sfx('click');
  };

  App.select = function (id) {
    AppState.sel = id;
    if (W.UI) W.UI.showSelection();
  };

  App.toggleBuild = function (force) {
    const S = AppState;
    S.build = typeof force === 'boolean' ? force : !S.build;
    S.sel = null;
    if (!S.build) S.tool = null;
    document.querySelectorAll('[data-act="build"]').forEach((b) => {
      b.classList.toggle('on', S.build);
      const label = b.querySelector('[data-i18n="editWorld"]');
      if (label) label.textContent = S.build ? W.t('buildOff') : W.t('editWorld');
    });
    if (W.UI) { W.UI.showSelection(); W.UI.onBuildChange(S.build); }
    canvas.classList.toggle('building', S.build);
    App.sfx('click');
  };

  App.night = function () {
    const S = AppState;
    S.night = !S.night;
    App.syncNight();
    saveSoon();
    App.sfx('click');
  };

  App.sound = function () {
    const S = AppState;
    S.sound = !S.sound;
    App.syncSound();
    saveSoon();
    if (S.sound) App.sfx('chime');
  };

  App.syncNight = function () {
    const S = AppState;
    const ico = document.getElementById('nightIco');
    if (ico) ico.textContent = S.night ? '☀️' : '🌙';
    const lab = document.querySelector('[data-act="night"] .ic-label');
    if (lab) lab.textContent = S.night ? W.t('day') : W.t('night');
  };
  App.syncSound = function () {
    const S = AppState;
    const ico = document.getElementById('soundIco');
    if (ico) ico.textContent = S.sound ? '🔊' : '🔇';
    const lab = document.querySelector('[data-act="sound"] .ic-label');
    if (lab) lab.textContent = W.t('sound');
  };

  App.emote = function (emoji) {
    const S = AppState;
    S.avatar.emote = emoji;
    S.avatar.emoteT = 2.4;
    App.sfx('emote');
  };

  /* --------------------------------- HUD --------------------------------- */
  App.syncHud = function () {
    const S = AppState;
    const g = S.game || W.readGame();
    const set = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    const name = S.avatar.name || g.name || (W.lang === 'ar' ? 'مستكشف' : 'Explorer');
    set('hudName', name);
    set('hudCoins', g.coins);
    set('hudStars', g.stars);
    const rank = g.stars >= 18 ? (W.lang === 'ar' ? 'أسطورة' : 'Legend') : g.stars >= 10 ? (W.lang === 'ar' ? 'خبير' : 'Expert') : g.stars >= 4 ? (W.lang === 'ar' ? 'متعلم' : 'Learner') : (W.lang === 'ar' ? 'مبتدئ' : 'Rookie');
    set('hudRank', rank);
    const savedAvatar = String(g.avatar || '');
    const portrait = g.avatarPortrait || (savedAvatar.includes('👩') ? 'nour' : savedAvatar.includes('👧') ? 'laila' : savedAvatar.includes('👦') ? 'youssef' : 'omar');
    const avatarChip = document.getElementById('avatarChip');
    if (avatarChip) avatarChip.innerHTML = `<img src="assets/avatar-${portrait === 'omar' ? 'hero' : portrait}.png" alt="">`;
    const lg = document.getElementById('langLabel');
    if (lg) lg.textContent = W.lang === 'ar' ? 'EN' : 'ع';
    App.syncNight();
    App.syncSound();
    App.syncQuest();
  };

  App.syncQuest = function () {
    const S = AppState;
    const chip = document.getElementById('questChip');
    if (chip) chip.hidden = false;
    const txt = document.getElementById('questText');
    const fill = document.getElementById('questFill');
    const c = Math.min(3, S.quest.count || 0);
    if (txt) txt.textContent = c >= 3 ? W.t('questDone') : W.t('questBuild');
    if (fill) fill.style.width = (c / 3 * 100) + '%';
  };

  App.toast = function (msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(App._toastT);
    App._toastT = setTimeout(() => el.classList.remove('show'), 2100);
  };

  /* --------------------------------- boot -------------------------------- */
  App.init = function () {
    canvas = document.getElementById('stage');
    ctx = canvas.getContext('2d');
    if (!canvas || !ctx) return;
    App.canvas = canvas;
    resize();
    buildTerrain();
    App.load();
    AppState.ready = true;
    App.syncHud();
    if (W.UI) W.UI.init();
    App.save(true);

    window.addEventListener('resize', () => { resize(); clampCam(); });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const S = AppState;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      const before = App.worldOf(px, py);
      const dir = e.deltaY > 0 ? -1 : 1;
      S.cam.zoom = W.clamp(S.cam.zoom * (dir > 0 ? 1.12 : 0.89), 0.55, 1.9);
      const after = App.worldOf(px, py);
      S.cam.x += before.wx - after.wx;
      S.cam.y += before.wy - after.wy;
      S.follow = false;
    }, { passive: false });

    let down = null;
    canvas.addEventListener('pointerdown', (e) => {
      const S = AppState;
      if (e.button === 2) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      const t = tileOfEvent(e);
      down = { px: t.px, py: t.py, x: t.x, y: t.y, sx: t.px, sy: t.py, moved: false, mode: 'click', id: null };
      S.hover = { x: t.x, y: t.y };
      if (S.build) {
        const hit = pick(t.px, t.py);
        if (hit && hit.kind === 'item' && !hit.it.fixed) {
          S.sel = hit.it.id;
          if (W.UI) W.UI.showSelection();
          down.mode = 'drag';
          down.id = hit.it.id;
          down.ox = hit.it.x; down.oy = hit.it.y;
          pushUndo();
        }
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const S = AppState;
      const t = tileOfEvent(e);
      S.hover = { x: t.x, y: t.y };
      if (!down) return;
      const dx = t.px - down.px, dy = t.py - down.py;
      if (!down.moved && Math.hypot(dx, dy) > 7) {
        down.moved = true;
        if (down.mode === 'drag') S.dragging = down.id;
        else { down.mode = 'pan'; S.follow = false; S.panning = { x: S.cam.x, y: S.cam.y }; }
      }
      if (down.mode === 'pan' && S.panning) {
        S.cam.x = S.panning.x - dx / S.cam.zoom;
        S.cam.y = S.panning.y - dy / S.cam.zoom;
      } else if (down.mode === 'drag' && S.dragging) {
        const it = S.items.find((i) => i.id === S.dragging);
        if (it && W.isBuildable(t.x, t.y)) { it.x = t.x + 0.5; it.y = t.y + 0.5; }
      }
    });

    function endPointer(e) {
      const S = AppState;
      if (!down) return;
      const t = tileOfEvent(e);
      const wasDown = down;
      down = null;
      if (wasDown.mode === 'pan') { S.panning = null; return; }
      if (wasDown.mode === 'drag') {
        S.dragging = null;
        S.sel = wasDown.id;
        saveSoon();
        if (W.UI) W.UI.showSelection();
        return;
      }
      // simple click
      if (S.build && S.tool) { place(S.tool, t.x, t.y); return; }
      const hit = pick(t.px, t.py);
      if (hit && hit.kind === 'item') {
        if (S.build && !hit.it.fixed) App.select(hit.it.id);
        else if (!S.build && hit.it.fixed && hit.it.world != null) {
          if (W.UI) W.UI.openMissions(hit.it.world);
        } else if (!S.build && hit.it.fixed) {
          App.toast(W.lang === 'ar' ? 'معلم قديم!' : 'An ancient landmark!');
        }
        return;
      }
      if (hit && hit.kind === 'npc') {
        App.toast(hit.n.name + ': ' + W.t(hit.n.bubble || 'fact1'));
        App.emote('💡');
        return;
      }
      if (S.build) {
        if (S.tool) place(S.tool, t.x, t.y);
        else App.select(null);
        return;
      }
      const tt = W.terrainAt(t.x, t.y);
      if (tt === 'water') { App.toast(W.lang === 'ar' ? 'النيل جميل… لكن امشِ على الأرض!' : 'The Nile is lovely — but walk on land!'); return; }
      if (tt === 'void') return;
      S.target = { x: W.clamp(t.fx, 0.2, W.COLS - 0.2), y: W.clamp(t.fy, 0.2, W.ROWS - 0.2) };
      S.follow = true;
      App.sfx('click');
    }
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', () => { down = null; AppState.panning = null; AppState.dragging = null; });

    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    document.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      const S = AppState;
      if (e.key === 'Escape') {
        if (W.UI) W.UI.closeAll();
        else if (S.build) App.toggleBuild(false);
      }
      if (e.key === 'b' || e.key === 'B') App.toggleBuild();
      if (e.key === 'n' || e.key === 'N') App.night();
      if (e.key === 'Delete' || e.key === 'Backspace') { if (S.build) App.deleteSel(); }
      if (e.key === 'r' || e.key === 'R') { if (S.build) App.rotateSel(); }
      if (e.key === '+' || e.key === '=') App.zoomBy(1.12);
      if (e.key === '-') App.zoomBy(0.89);
    });

    window.addEventListener('beforeunload', () => App.save(true));
    requestAnimationFrame(frame);
  };

  App.zoomBy = function (f) {
    const S = AppState;
    S.cam.zoom = W.clamp(S.cam.zoom * f, 0.55, 1.9);
    S.follow = false;
  };
  App.recenter = function () {
    const S = AppState;
    const p = iso(S.avatar.x, S.avatar.y);
    S.cam.x = p.x; S.cam.y = p.y - 30; S.follow = true;
    App.sfx('click');
  };
  App.resetWorld = function () {
    const S = AppState;
    pushUndo();
    S.items = W.DEFAULT_ITEMS();
    S.sel = null;
    S.tool = null;
    App.save(true);
    if (W.UI) { W.UI.showSelection(); W.UI.refreshTray(); }
    App.toast(W.t('resetDone'));
    App.sfx('delete');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', App.init);
  } else {
    App.init();
  }
})();
