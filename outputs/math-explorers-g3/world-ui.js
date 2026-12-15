/* =========================================================================
   Math Explorers World — interface layer
   Modals, mission board, build catalog, avatar editor, i18n and toasts.
   ========================================================================= */
(function () {
  'use strict';
  const W = window.W;
  const App = W.App;
  const UI = (W.UI = {});
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  let trayCat = 'nature';
  let avTab = 'skin';
  let avLoop = 0;
  let missionsFocus = null;

  /* -------------------------------- helpers ------------------------------ */
  function setText(el, txt) { if (el) el.textContent = txt; }
  function game() { return App.S.game || W.readGame(); }
  function isOpen(el) { return el && !el.hidden; }

  const WORLD_ICONS = ['🐪', '🌊', '🌴', '🏛️', '🗿', '🕌', '⛰️'];

  /* ------------------------------- i18n ---------------------------------- */
  function applyLang() {
    document.documentElement.lang = W.lang;
    document.documentElement.dir = W.lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = W.t(key);
      if (val && val !== key) el.textContent = val;
    });
    const lg = $('#langLabel');
    if (lg) lg.textContent = W.lang === 'ar' ? 'EN' : 'ع';
    const hint = $('.build-hint');
    if (hint) hint.textContent = W.t('buildHint');
    const tip = $('#tip');
    if (tip) tip.textContent = App.S.build ? W.t('buildTip') : W.t('worldTip');
    // rebuild dynamic parts
    renderTrayTabs();
    renderTray();
    UI.showSelection();
    renderHelp();
    if (UI.renderAtlas && !$('#egyptAtlas')?.hidden) UI.renderAtlas();
    if (UI.syncAtlasControl) UI.syncAtlasControl();
    if (isOpen($('#modalMissions'))) renderMissions(missionsFocus);
    if (isOpen($('#modalAvatar'))) renderAvatar();
    if (App.S.build) {
      const dockBtn = $('.build-toggle [data-i18n]');
      if (dockBtn) dockBtn.textContent = W.t('buildOff');
    }
    const names = [['سلمى', 'Salma'], ['كريم', 'Karim'], ['مريم', 'Mariam']];
    App.S.npcs.forEach((n, i) => { if (names[i]) n.name = names[i][W.lang === 'ar' ? 0 : 1]; });
    App.syncHud();
  }

  /* ------------------------------- modals -------------------------------- */
  function openModal(sel) {
    const m = $(sel);
    if (!m) return;
    m.hidden = false;
    const first = m.querySelector('button, input');
    if (first && first.focus) setTimeout(() => first.focus(), 30);
  }
  function closeModal(m) {
    if (m) {
      m.hidden = true;
      if (m.id === 'modalAvatar') {
        cancelAnimationFrame(avLoop);
        avLoop = 0;
      }
    }
  }
  UI.closeAll = function () {
    $$('.modal').forEach(closeModal);
    if (App.S.build) {
      // keep build mode but drop transient tool on escape
      App.S.tool = null;
      renderTray();
    }
  };

  /* ------------------------------ missions ------------------------------- */
  function progressFor(i) {
    const g = game();
    const cleared = g.cleared.includes(i);
    const stars = cleared ? Math.max(1, Math.round(g.stars / Math.max(1, g.cleared.length))) : 0;
    return { cleared, stars };
  }

  UI.openMissions = function (focus) {
    missionsFocus = typeof focus === 'number' ? focus : null;
    renderMissions(missionsFocus);
    openModal('#modalMissions');
    App.sfx('click');
  };

  UI.goWorld = function (i) {
    try { localStorage.setItem('mathExplorersWorldPending', String(i)); } catch (e) {}
    location.href = 'index.html?world=' + i;
  };

  const ATLAS_ART = ['giza.png', 'alexandria.png', 'oasis.png', 'luxor.png', 'aswan.png', 'alexandria.png', 'sinai.png'];
  const ATLAS_POINTS = [[39, 29], [55, 32], [11, 44], [58, 49], [70, 76], [20, 28], [86, 30]];
  UI.renderAtlas = function () {
    const box = $('#atlasPins');
    if (!box) return;
    box.innerHTML = ATLAS_POINTS.map((point, i) => {
      const p = progressFor(i);
      return `<button class="atlas-pin ${p.cleared ? 'done' : ''}" style="left:${point[0]}%;top:${point[1]}%" data-atlas-world="${i}" aria-label="${W.worldName(i)} · ${W.worldTopic(i)}">
        <span class="atlas-pin-art"><img src="assets/${ATLAS_ART[i]}" alt=""></span>
        <span class="atlas-pin-label">${W.worldName(i)}</span>
        <span class="atlas-pin-stars">${p.cleared ? '⭐ ' + p.stars : '✦ ✦ ✦'}</span>
      </button>`;
    }).join('');
    const gameSave = game();
    const avatar = String(gameSave.avatar || '');
    const portrait = gameSave.avatarPortrait || (avatar.includes('👩') ? 'nour' : avatar.includes('👧') ? 'laila' : avatar.includes('👦') ? 'youssef' : 'omar');
    const img = $('#atlasPlayerPortrait');
    if (img) img.src = `assets/avatar-${portrait === 'omar' ? 'hero' : portrait}.png`;
    const name = $('#atlasPlayerName');
    if (name) name.textContent = App.S.avatar.name || gameSave.name || (W.lang === 'ar' ? 'مستكشف' : 'Explorer');
    const player = $('#atlasPlayer');
    if (player) {
      player.style.left = `${Math.max(5, Math.min(95, 6 + App.S.avatar.x / W.COLS * 88))}%`;
      player.style.top = `${Math.max(19, Math.min(89, 11 + App.S.avatar.y / W.ROWS * 73))}%`;
      player.style.bottom = 'auto';
    }
  };
  UI.syncAtlasControl = function () {
    const map = $('#egyptAtlas');
    const label = $('#atlasLabel');
    const button = $('#atlasToggle');
    if (!map || !label || !button) return;
    label.textContent = W.t(map.hidden ? 'atlasView' : 'townView');
    button.setAttribute('aria-pressed', String(!map.hidden));
    button.title = label.textContent;
  };
  UI.toggleAtlas = function () {
    const map = $('#egyptAtlas');
    const canvas = $('#stage');
    if (!map || !canvas) return;
    map.hidden = !map.hidden;
    canvas.hidden = !map.hidden;
    if (!map.hidden) UI.renderAtlas();
    else App.recenter();
    UI.syncAtlasControl();
    App.sfx('click');
  };

  function renderMissions(focus) {
    const box = $('#missionList');
    const sub = $('#modalMissions .sheet-sub');
    if (!box) return;
    if (sub) sub.textContent = W.t('missionsSub');
    const g = game();
    if (focus != null) {
      const p = progressFor(focus);
      box.innerHTML = `<div class="focus-world">
        <div class="fw-top"><span class="fw-ico">${WORLD_ICONS[focus]}</span>
          <div><h3>${W.worldName(focus)}</h3><small>${W.worldTopic(focus)}</small></div>
          <span class="fw-state ${p.cleared ? 'done' : ''}">${p.cleared ? '⭐ ' + W.t('cleared') : W.t('notCleared')}</span>
        </div>
        <div class="fw-bar"><i style="width:${p.cleared ? 100 : 8}%"></i></div>
        <p class="fw-copy">${W.t('worldDesc') || ''} ${W.lang === 'ar' ? 'هذه المنطقة تعلّمك ' + W.worldTopic(focus) + '.' : 'This region teaches ' + W.worldTopic(focus) + '.'}</p>
        <div class="fw-actions">
          <button class="mini primary" data-start-world="${focus}">▶ ${W.t('startMission')}</button>
          <button class="mini" data-all-worlds="1">🗺️ ${W.lang === 'ar' ? 'كل المناطق' : 'All regions'}</button>
        </div>
        <div class="fw-stats"><span>⭐ ${W.t('worldStars')}: <b>${g.stars}</b></span><span>🪙 ${W.t('worldCoins')}: <b>${g.coins}</b></span></div>
      </div>`;
      return;
    }
    box.innerHTML = `<div class="mission-list">` + WORLD_ICONS.map((ico, i) => {
      const p = progressFor(i);
      return `<button class="mission-card" data-world="${i}">
        <span class="mc-ico">${ico}</span>
        <span class="mc-text"><b>${W.worldName(i)}</b><small>${W.worldTopic(i)}</small></span>
        <span class="mc-go">${p.cleared ? '⭐ ' + W.t('cleared') : W.t('missions')}</span>
      </button>`;
    }).join('') + `</div>`;
  }

  /* ------------------------------ build tray ----------------------------- */
  function renderTrayTabs() {
    const box = $('#catTabs');
    if (!box) return;
    box.innerHTML = W.CATEGORIES.map((c) => `<button data-cat="${c.id}" class="${c.id === trayCat ? 'on' : ''}">${W.pickLang(c)}</button>`).join('');
  }

  function iconFor(type) {
    return null; // icons are painted on canvases below
  }

  function renderTray() {
    const box = $('#catItems');
    if (!box) return;
    const g = game();
    box.innerHTML = W.CATALOG.filter((c) => c.cat === trayCat).map((c) => {
      const locked = (c.cost || 0) > g.coins;
      return `<button class="item ${App.S.tool === c.type ? 'on' : ''} ${locked ? 'locked' : ''}" data-item="${c.type}" title="${W.pickLang(c)}">
        <span class="em"><canvas width="64" height="64" data-icon="${c.type}"></canvas></span>
        <span>${W.pickLang(c)}</span>
        ${c.cost ? `<small>${locked ? '🔒 ' : ''}${c.cost} 🪙</small>` : '<small>&nbsp;</small>'}
      </button>`;
    }).join('');
    // paint item miniatures
    box.querySelectorAll('canvas[data-icon]').forEach((cv) => {
      const ctx = cv.getContext('2d');
      const type = cv.getAttribute('data-icon');
      ctx.clearRect(0, 0, 64, 64);
      W.drawObject(ctx, type, 32, 58, 0.5, {}, 0);
    });
    if (App.S.tool) {
      const cat = W.catalogItem(App.S.tool);
      const tip = $('.build-hint');
      if (tip && cat) tip.textContent = W.lang === 'ar'
        ? `تم اختيار ${W.pickLang(cat)} — اضغط على الأرض لوضعه.`
        : `${W.pickLang(cat)} selected — tap the ground to place it.`;
    }
  }
  UI.refreshTray = renderTray;

  UI.showSelection = function () {
    const bar = $('#selBar');
    const name = $('#selName');
    if (!bar) return;
    const it = App.S.items.find((i) => i.id === App.S.sel);
    if (!it || !App.S.build) { bar.hidden = true; return; }
    bar.hidden = false;
    const cat = W.catalogItem(it.type);
    if (name) name.textContent = cat ? W.pickLang(cat) : it.type;
  };

  UI.onBuildChange = function (on) {
    const tray = $('#buildTray');
    if (tray) tray.hidden = !on;
    const tip = $('#tip');
    if (tip) {
      tip.textContent = on ? W.t('buildTip') : W.t('worldTip');
      tip.classList.toggle('gone', on);
    }
    if (on) {
      renderTrayTabs();
      renderTray();
    }
    UI.showSelection();
    const dockBtn = $('.build-toggle [data-i18n]');
    if (dockBtn) dockBtn.textContent = on ? W.t('buildOff') : W.t('editWorld');
  };

  /* ------------------------------ avatar --------------------------------- */
  function swatchRow(colors, key, selected) {
    return `<div class="opt-row">` + colors.map((c) => `<button class="sw ${c === selected ? 'on' : ''}" style="background:${c}" data-av="${key}" data-val="${c}" aria-label="${c}"></button>`).join('') + `</div>`;
  }
  function cardRow(list, key, selected, emojiMap) {
    return `<div class="opt-row cards">` + list.map((o) => {
      const id = typeof o === 'string' ? o : o.id;
      const label = typeof o === 'string' ? o : W.pickLang(o);
      const em = emojiMap[id] || '';
      return `<button class="card ${id === selected ? 'on' : ''}" data-av="${key}" data-val="${id}"><span class="em">${em}</span><span>${label}</span></button>`;
    }).join('') + `</div>`;
  }

  function renderAvatar() {
    const look = App.S.avatar.look;
    const tabs = $('#avTabs');
    const opts = $('#avOpts');
    if (!tabs || !opts) return;
    tabs.innerHTML = W.AVATAR_TABS.map((t) => `<button data-avtab="${t.id}" class="${t.id === avTab ? 'on' : ''}">${W.pickLang(t)}</button>`).join('');
    let html = '';
    if (avTab === 'gender') {
      html = cardRow([{ id: 'boy', ar: 'ولد', en: 'Boy' }, { id: 'girl', ar: 'بنت', en: 'Girl' }], 'gender', look.gender, { boy: '👦', girl: '👧' });
      html += `<p class="opt-label">${W.lang === 'ar' ? 'شخصيات جاهزة' : 'Ready-made characters'}</p>`;
      html += `<div class="opt-row presets">` + W.PRESETS.map((p) =>
        `<button class="preset" data-preset="${p.id}"><span class="em">${p.emoji}</span><span>${W.pickLang(p)}</span></button>`
      ).join('') + `</div>`;
    } else if (avTab === 'skin') {
      html = swatchRow(W.SKINS, 'skin', look.skin);
    } else if (avTab === 'hair') {
      html = cardRow(W.HAIR_STYLES, 'hairStyle', look.hairStyle, { short: '✂️', wavy: '🌊', curly: '🦱', bob: '💇', bun: '🎀', ponytail: '🎠', long: '💇‍♀️', afro: '🌀' });
      html += `<p class="opt-label">${W.lang === 'ar' ? 'لون الشعر' : 'Hair colour'}</p>` + swatchRow(W.HAIRS, 'hairColor', look.hairColor);
    } else if (avTab === 'outfit') {
      html = `<p class="opt-label">${W.lang === 'ar' ? 'نوع الملابس' : 'Outfit style'}</p>` + cardRow(W.TOPS, 'top', look.top, { tee: '👕', hoodie: '🧥', galabeya: '🥋', dress: '👗', overalls: '👖', vest: '🦺' });
      html += `<p class="opt-label">${W.lang === 'ar' ? 'لون القميص' : 'Top colour'}</p>` + swatchRow(W.SHIRTS, 'shirt', look.shirt);
      html += `<p class="opt-label">${W.lang === 'ar' ? 'تحت الملابس' : 'Bottoms'}</p>` + cardRow(W.BOTTOMS, 'bottom', look.bottom, { pants: '👖', shorts: '🩳', skirt: '👚' });
      html += `<p class="opt-label">${W.lang === 'ar' ? 'لون البنطلون' : 'Bottom colour'}</p>` + swatchRow(W.PANTS, 'pants', look.pants);
      html += `<p class="opt-label">${W.lang === 'ar' ? 'الحذاء' : 'Shoes'}</p>` + swatchRow(W.SHOES, 'shoes', look.shoes);
    } else if (avTab === 'hat') {
      html = cardRow(W.HATS, 'hat', look.hat, { none: '🚫', ankh: '☥', cap: '🧢', hat: '🎩', crown: '👑', scarf: '🧣', hijab: '🧕', flower: '🌸', headphones: '🎧', party: '🥳' });
      html += `<p class="opt-label">${W.lang === 'ar' ? 'لون الوشاح / الحجاب' : 'Scarf colour'}</p>` + swatchRow(W.SCARVES, 'scarf', look.scarf);
    } else if (avTab === 'extra') {
      html = cardRow(W.EXTRAS, 'extra', look.extra, { none: '🚫', glasses: '👓', sunglasses: '🕶️', necklace: '📿', backpack: '🎒', wings: '🦋', balloon: '🎈' });
    } else {
      html = cardRow(W.PETS, 'pet', look.pet, W.PETS.reduce((m, p) => { m[p.id] = p.emoji || '🚫'; return m; }, {}));
    }
    opts.innerHTML = html;
    const art = $('#avPreviewArt');
    if (art) {
      const savedPortrait = (App.S.game && App.S.game.avatarPortrait) || (look.gender === 'girl' ? 'nour' : 'hero');
      art.src = `assets/avatar-${savedPortrait}.png`;
    }
    const inp = $('#nameInput');
    if (inp && document.activeElement !== inp) inp.value = App.S.avatar.name || '';
    drawPreview();
    if (!avLoop) avLoop = requestAnimationFrame(avTick);
  }

  function drawPreview() {
    const cv = $('#avPreview');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    const look = App.S.avatar.look;
    // soft stage
    const g = ctx.createRadialGradient(150, 300, 20, 150, 300, 140);
    g.addColorStop(0, 'rgba(255,235,170,.35)');
    g.addColorStop(1, 'rgba(255,235,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 180, 300, 200);
    W.drawAvatar(ctx, 150, 332, look, 2.05, { t: performance.now() / 1000, walk: 0, face: 1 });
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath();
    ctx.ellipse(150, 336, 70, 14, 0, 0, 6.3);
    ctx.fill();
  }
  function avTick() {
    avLoop = 0;
    if (!isOpen($('#modalAvatar'))) return;
    drawPreview();
    avLoop = requestAnimationFrame(avTick);
  }

  function openAvatar() {
    renderAvatar();
    openModal('#modalAvatar');
    App.sfx('click');
  }

  function saveAvatar() {
    const nameEl = $('#nameInput');
    const name = (nameEl && nameEl.value.trim()) || App.S.avatar.name || '';
    App.S.avatar.name = name;
    App.save(true);
    // mirror the look into the math game save when a profile exists
    const raw = W.readJSON(W.GAME_KEY);
    if (raw && typeof raw === 'object' && Object.keys(raw).length) {
      raw.name = name || raw.name;
      const hs = { short: 'short', wavy: 'classic', curly: 'curly', bob: 'fringe', bun: 'curly', ponytail: 'classic', long: 'classic', afro: 'curly' };
      const acc = App.S.avatar.look.extra === 'glasses' || App.S.avatar.look.extra === 'sunglasses' ? 'glasses' : (['hat', 'ankh', 'crown'].includes(App.S.avatar.look.hat) ? (App.S.avatar.look.hat === 'crown' ? 'crown' : 'hat') : 'none');
      raw.avatarLook = Object.assign({}, raw.avatarLook, {
        skin: App.S.avatar.look.skin,
        hair: hs[App.S.avatar.look.hairStyle] || 'classic',
        outfit: App.S.avatar.look.shirt,
        accessory: acc
      });
      raw.avatar = App.S.avatar.look.gender === 'girl' ? '👧🏻' : '🧒🏻';
      raw.avatarPortrait = raw.avatarPortrait || (App.S.avatar.look.gender === 'girl' ? 'nour' : 'omar');
      W.writeJSON(W.GAME_KEY, raw);
      App.S.game = W.readGame();
    }
    App.syncHud();
    window.dispatchEvent(new CustomEvent('math-explorers:avatar-updated'));
    closeModal($('#modalAvatar'));
    App.toast(W.t('saved'));
    App.sfx('chime');
  }

  function randomAvatar() {
    const r = (a) => a[Math.floor(Math.random() * a.length)];
    const look = App.S.avatar.look;
    look.skin = r(W.SKINS);
    look.gender = r(['boy', 'girl']);
    look.hairStyle = r(W.HAIR_STYLES).id;
    look.hairColor = r(W.HAIRS);
    look.top = r(W.TOPS).id;
    look.bottom = r(W.BOTTOMS).id;
    look.shirt = r(W.SHIRTS);
    look.pants = r(W.PANTS);
    look.shoes = r(W.SHOES);
    look.scarf = r(W.SCARVES);
    look.hat = r(W.HATS).id;
    look.extra = r(W.EXTRAS).id;
    look.pet = r(W.PETS).id;
    renderAvatar();
    App.sfx('emote');
  }

  function pickAvatarOption(key, val) {
    App.S.avatar.look[key] = val;
    renderAvatar();
    App.sfx('click');
  }

  function applyPreset(id) {
    const p = W.PRESETS.find((x) => x.id === id);
    if (!p) return;
    Object.assign(App.S.avatar.look, p.look);
    renderAvatar();
    App.sfx('chime');
  }

  /* -------------------------------- help --------------------------------- */
  function renderHelp() {
    const box = $('#helpGrid');
    if (!box) return;
    const cards = W.lang === 'ar' ? [
      ['🚶', 'المشي', 'اضغط على الأرض ليمشي مستكشفك، أو اسحب بإصبعك لتحريك الكاميرا.'],
      ['📜', 'المهام', 'اضغط على أي معلم (هرم، معبد، برج) لتبدأ مهمة رياضيات.'],
      ['🔨', 'عدّل العالم', 'اضغط «عدّل العالم» لتفتح مكتبة العناصر. اختر عنصرًا ثم اضغط الأرض لوضعه.'],
      ['🖐️', 'ترتيب', 'في وضع التعديل اسحب أي عنصر لتحريكه، واضغط عليه لتدويره أو حذفه.'],
      ['🧑‍🎨', 'شخصيتك', 'اضغط على اسمك أعلى الشاشة لتفتح محرر الشخصية والملابس.'],
      ['🪙', 'العملات', 'اجمع النجوم والعملات من مهام الرياضيات لتفتح عناصر مميزة.']
    ] : [
      ['🚶', 'Walk', 'Tap the ground to walk. Drag to pan the camera.'],
      ['📜', 'Missions', 'Tap any landmark — pyramid, temple, tower — to start a math mission.'],
      ['🔨', 'Edit world', 'Tap “Edit world” to open the item catalog. Pick an item, then tap the ground.'],
      ['🖐️', 'Arrange', 'In edit mode, drag items to move them. Tap one to rotate or delete it.'],
      ['🧑‍🎨', 'Your avatar', 'Tap your name at the top to open the avatar editor.'],
      ['🪙', 'Coins', 'Earn stars and coins in math missions to unlock special items.']
    ];
    box.innerHTML = cards.map((c) => `<div class="help-card"><b>${c[0]} ${c[1]}</b><span>${c[2]}</span></div>`).join('');
  }

  /* -------------------------------- events ------------------------------- */
  UI.init = function () {
    // apply saved language before first paint of labels
    applyLang();
    UI.renderAtlas();

    // generic action buttons
    document.addEventListener('click', (e) => {
      const actEl = e.target.closest('[data-act]');
      if (actEl) {
        const act = actEl.getAttribute('data-act');
        if (act === 'study') location.href = 'index.html?hub=study';
        else if (act === 'classroom') location.href = 'index.html?hub=class';
        else if (act === 'atlas') UI.toggleAtlas();
        else if (act === 'avatar') openAvatar();
        else if (act === 'missions') UI.openMissions();
        else if (act === 'build') App.toggleBuild();
        else if (act === 'night') App.night();
        else if (act === 'sound') App.sound();
        else if (act === 'home') location.href = 'index.html';
        else if (act === 'undo') App.undo();
        else if (act === 'resetWorld') {
          if (window.confirm(W.t('resetAsk'))) App.resetWorld();
        } else if (act === 'rotate') App.rotateSel();
        else if (act === 'delete') App.deleteSel();
        else if (act === 'deselect') { App.S.sel = null; UI.showSelection(); }
        else if (act === 'zoomIn') App.zoomBy(1.14);
        else if (act === 'zoomOut') App.zoomBy(0.88);
        else if (act === 'recenter') App.recenter();
        else if (act === 'lang') {
          W.lang = W.lang === 'ar' ? 'en' : 'ar';
          App.save(true);
          applyLang();
          App.syncHud();
          App.sfx('click');
        }
        return;
      }

      const close = e.target.closest('[data-close]');
      if (close) {
        closeModal(close.closest('.modal'));
        return;
      }
      const modal = e.target.closest('.modal');
      if (modal && e.target === modal) { closeModal(modal); return; }

      const cat = e.target.closest('[data-cat]');
      if (cat) {
        trayCat = cat.getAttribute('data-cat');
        renderTrayTabs();
        renderTray();
        App.sfx('click');
        return;
      }
      const item = e.target.closest('[data-item]');
      if (item) {
        const type = item.getAttribute('data-item');
        const c = W.catalogItem(type);
        const g = game();
        if (c && (c.cost || 0) > g.coins) {
          App.toast(W.t('noCoins'));
          App.sfx('error');
          return;
        }
        App.S.tool = App.S.tool === type ? null : type;
        App.S.sel = null;
        UI.showSelection();
        renderTray();
        App.sfx('click');
        return;
      }
      const world = e.target.closest('[data-world]');
      if (world) {
        UI.openMissions(+world.getAttribute('data-world'));
        return;
      }
      const startW = e.target.closest('[data-start-world]');
      if (startW) { UI.goWorld(+startW.getAttribute('data-start-world')); return; }
      const allW = e.target.closest('[data-all-worlds]');
      if (allW) { renderMissions(null); missionsFocus = null; return; }
      const atlasWorld = e.target.closest('[data-atlas-world]');
      if (atlasWorld) { UI.openMissions(+atlasWorld.getAttribute('data-atlas-world')); return; }

      const tab = e.target.closest('[data-avtab]');
      if (tab) { avTab = tab.getAttribute('data-avtab'); renderAvatar(); App.sfx('click'); return; }
      const opt = e.target.closest('[data-av]');
      if (opt) { pickAvatarOption(opt.getAttribute('data-av'), opt.getAttribute('data-val')); return; }
      const preset = e.target.closest('[data-preset]');
      if (preset) { applyPreset(preset.getAttribute('data-preset')); return; }

      const emote = e.target.closest('[data-emote]');
      if (emote) { App.emote(emote.getAttribute('data-emote')); return; }

      if (e.target.closest('#avRandom')) { randomAvatar(); return; }
      if (e.target.closest('#avSave')) { saveAvatar(); return; }
      const tipEl = e.target.closest('#tip');
      if (tipEl) tipEl.classList.add('gone');
    });

    // tab clicks inside build tray (rendered dynamically, delegated above)
    // text input for avatar name
    const nameEl = $('#nameInput');
    if (nameEl) nameEl.addEventListener('input', () => { App.S.avatar.name = nameEl.value; });

    // hide the intro tip after a while
    setTimeout(() => {
      const tip = $('#tip');
      if (tip && !App.S.build) tip.classList.add('gone');
    }, 9000);

    UI.onBuildChange(false);
    renderHelp();
    App.syncHud();
    App.syncQuest();
  };

  UI.renderAvatar = renderAvatar;
  UI.renderHelp = renderHelp;
  UI.applyLang = applyLang;
})();
