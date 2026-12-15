/* =========================================================================
   Math Explorers World — data layer
   Terrain, catalogs, avatar options, i18n and shared helpers.
   ========================================================================= */
(function () {
  'use strict';
  const W = (window.W = window.W || {});

  /* ------------------------------ constants ------------------------------ */
  W.TW = 72;            // isometric tile width  (px at zoom 1)
  W.TH = 36;            // isometric tile height
  W.COLS = 24;
  W.ROWS = 24;
  W.SAVE_KEY = 'mathExplorersWorld';
  W.GAME_KEY = 'mathExplorersDeluxe';
  W.VERSION = 1;

  W.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  W.lerp = (a, b, t) => a + (b - a) * t;
  W.RI = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  W.pick = (a) => a[Math.floor(Math.random() * a.length)];

  W.hash = function (x, y) {
    let h = (x | 0) * 374761393 + (y | 0) * 668265263;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };

  W.readJSON = function (k) {
    try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; }
  };
  W.writeJSON = function (k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  };

  /* ------------------------------- terrain --------------------------------
     The Nile runs vertically through the middle of the map. The east bank is
     a busy town plaza; the west bank holds farms and desert landmarks.
     ---------------------------------------------------------------------- */
  W.NILE_FROM = 10;
  W.NILE_TO = 12;

  W.terrainAt = function (x, y) {
    if (x < 0 || y < 0 || x >= W.COLS || y >= W.ROWS) return 'void';
    if (y >= W.NILE_FROM && y <= W.NILE_TO) {
      // two bridges connect the banks
      if (x === 4 || x === 5 || x === 18 || x === 19) return 'bridge';
      return 'water';
    }
    const h = W.hash(x, y);
    // riverside green belt
    if (y === W.NILE_FROM - 1 || y === W.NILE_TO + 1) {
      return h < 0.82 ? 'grass' : 'sand';
    }
    // town plaza on the east bank
    if (x >= 12 && x <= 21 && y >= 3 && y <= 9) {
      if ((x + y) % 2 === 0) return 'plaza';
      return 'plaza2';
    }
    // main avenue
    if (x === 11 && y >= 2 && y <= 9) return 'road';
    if (y === 8 && x >= 11 && x <= 21) return 'road';
    // farms on the west bank
    if (x >= 2 && x <= 8 && y >= 14 && y <= 19 && h < 0.75) return 'field';
    // scattered grass patches
    if (h > 0.9) return 'grass';
    return 'sand';
  };

  W.isBuildable = function (x, y) {
    const t = W.terrainAt(x, y);
    return t !== 'water' && t !== 'void' && t !== 'bridge';
  };

  W.tileTop = function (x, y) {
    return W.terrainAt(x, y) === 'water' ? W.TH * 0.62 : 0;
  };

  /* --------------------------- default world ----------------------------- */
  // Landmarks double as mission doors. `world` maps to the math game's world.
  W.LANDMARKS = [
    { type: 'pyramid',   x: 4.5,  y: 5.2,  world: 0, rot: 0 },
    { type: 'lighthouse',x: 21.2, y: 2.4,  world: 1, rot: 0 },
    { type: 'palm',      x: 7.0,  y: 16.5, world: 2, rot: 0, big: true },
    { type: 'temple',    x: 20.0, y: 12.6, world: 3, rot: 0 },
    { type: 'obelisk',   x: 3.6,  y: 20.4, world: 4, rot: 0 },
    { type: 'tower',     x: 13.4, y: 4.6,  world: 5, rot: 0 },
    { type: 'mountain',  x: 17.2, y: 21.0, world: 6, rot: 0 }
  ];

  W.DEFAULT_ITEMS = function () {
    const items = [];
    let n = 0;
    const add = (type, x, y, extra) => {
      items.push(Object.assign({ id: 'o' + (++n), type, x, y, rot: 0, fixed: false }, extra || {}));
    };
    // mission landmarks (locked in build mode)
    W.LANDMARKS.forEach((l) => add(l.type, l.x, l.y, { rot: l.rot || 0, fixed: true, world: l.world }));
    // starter palms along the Nile
    [[2.5,9.5],[6.5,9.6],[8.5,9.4],[14,9.4],[16,9.5],[20.5,9.4],[2.5,13.6],[8.5,13.4],[15.5,13.5],[21,13.4]]
      .forEach((p) => add('palm', p[0], p[1]));
    // homes & market
    add('house', 16.4, 6.6, { rot: 0 });
    add('house2', 19.2, 6.2, { rot: 0 });
    add('stall', 13.2, 7.2, { rot: 0 });
    add('stall2', 14.6, 7.5, { rot: 0 });
    add('well', 16.2, 8.4);
    add('fountain', 18.6, 8.1);
    add('lamp', 12.2, 5.6);
    add('lamp', 12.2, 8.8);
    add('lamp', 21.0, 6.0);
    // farm side
    add('fieldhut', 5.6, 15.6);
    add('palm', 3.0, 15.0);
    add('palm', 9.4, 15.4);
    add('sack', 6.4, 17.4);
    add('sack', 7.2, 17.1);
    add('camel', 10.2, 20.2);
    add('boat', 10.6, 11.0, { rot: 0 });
    add('boat', 19.4, 11.2, { rot: 1 });
    add('flowers', 20.4, 15.6);
    add('flowers', 15.4, 16.2);
    add('rug', 18.0, 8.7);
    add('statue', 14.2, 3.4);
    add('flag', 21.6, 8.2);
    return items;
  };

  /* --------------------------- build catalog ----------------------------- */
  W.CATEGORIES = [
    { id: 'nature', ar: 'طبيعة', en: 'Nature' },
    { id: 'landmark', ar: 'معالم', en: 'Landmarks' },
    { id: 'home', ar: 'بيوت', en: 'Homes' },
    { id: 'market', ar: 'سوق', en: 'Market' },
    { id: 'fun', ar: 'مرح', en: 'Fun' },
    { id: 'decor', ar: 'ديكور', en: 'Decor' }
  ];

  W.CATALOG = [
    { type: 'palm',     cat: 'nature', ar: 'نخلة', en: 'Palm', cost: 0 },
    { type: 'palm2',    cat: 'nature', ar: 'نخلة قصيرة', en: 'Short palm', cost: 0 },
    { type: 'bush',     cat: 'nature', ar: 'شجيرة', en: 'Bush', cost: 0 },
    { type: 'flowers',  cat: 'nature', ar: 'زهور', en: 'Flowers', cost: 0 },
    { type: 'cactus',   cat: 'nature', ar: 'صبار', en: 'Cactus', cost: 0 },
    { type: 'rock',     cat: 'nature', ar: 'صخرة', en: 'Rock', cost: 0 },
    { type: 'pyramid',  cat: 'landmark', ar: 'هرم', en: 'Pyramid', cost: 0 },
    { type: 'obelisk',  cat: 'landmark', ar: 'مسلة', en: 'Obelisk', cost: 0 },
    { type: 'sphinx',   cat: 'landmark', ar: 'أبو الهول', en: 'Sphinx', cost: 8 },
    { type: 'temple',   cat: 'landmark', ar: 'معبد', en: 'Temple', cost: 12 },
    { type: 'house',    cat: 'home', ar: 'بيت', en: 'House', cost: 0 },
    { type: 'house2',   cat: 'home', ar: 'بيت أزرق', en: 'Blue house', cost: 0 },
    { type: 'fieldhut', cat: 'home', ar: 'كوخ', en: 'Farm hut', cost: 0 },
    { type: 'tent',     cat: 'home', ar: 'خيمة', en: 'Tent', cost: 0 },
    { type: 'stall',    cat: 'market', ar: 'بسطة', en: 'Market stall', cost: 0 },
    { type: 'stall2',   cat: 'market', ar: 'بسطة فواكه', en: 'Fruit stall', cost: 0 },
    { type: 'sack',     cat: 'market', ar: 'أكياس', en: 'Sacks', cost: 0 },
    { type: 'crate',    cat: 'market', ar: 'صندوق', en: 'Crate', cost: 0 },
    { type: 'boat',     cat: 'fun', ar: 'مركب', en: 'Sail boat', cost: 0 },
    { type: 'camel',    cat: 'fun', ar: 'جمل', en: 'Camel', cost: 0 },
    { type: 'campfire', cat: 'fun', ar: 'نار المخيم', en: 'Campfire', cost: 0 },
    { type: 'throne',   cat: 'fun', ar: 'عرش', en: 'Throne', cost: 10 },
    { type: 'well',     cat: 'decor', ar: 'بئر', en: 'Well', cost: 0 },
    { type: 'fountain', cat: 'decor', ar: 'نافورة', en: 'Fountain', cost: 6 },
    { type: 'lamp',     cat: 'decor', ar: 'مصباح', en: 'Lantern', cost: 0 },
    { type: 'rug',      cat: 'decor', ar: 'سجادة', en: 'Rug', cost: 0 },
    { type: 'statue',   cat: 'decor', ar: 'تمثال', en: 'Statue', cost: 5 },
    { type: 'flag',     cat: 'decor', ar: 'علم', en: 'Flag', cost: 0 },
    { type: 'arch',     cat: 'decor', ar: 'بوابة', en: 'Arch', cost: 4 },
    { type: 'goldstatue', cat: 'decor', ar: 'تمثال ذهبي', en: 'Golden statue', cost: 15 }
  ];

  W.catalogItem = function (type) {
    return W.CATALOG.find((c) => c.type === type) || null;
  };

  /* --------------------------- avatar options ---------------------------- */
  W.SKINS = ['#f6d3b3', '#eec39e', '#d9a273', '#b97a4e', '#8d5735', '#6a3f27'];
  W.HAIRS = ['#2b1d16', '#4a2f21', '#7a4a2a', '#b5762f', '#d9b168', '#1d1714'];
  W.SHIRTS = ['#27b9a6', '#e56d55', '#7965d8', '#e2a62f', '#3d83c7', '#f2f0e8', '#2c3e50', '#e85d9e'];
  W.PANTS = ['#2f4b6e', '#4a3b2c', '#6b7c8e', '#8a5a3b', '#22262b', '#e9e2cf'];
  W.SHOES = ['#3b2b22', '#f0eee6', '#8a5a3b', '#22262b', '#d8b45c'];

  W.AVATAR_TABS = [
    { id: 'gender', ar: 'الشكل', en: 'Body' },
    { id: 'skin', ar: 'البشرة', en: 'Skin' },
    { id: 'hair', ar: 'الشعر', en: 'Hair' },
    { id: 'outfit', ar: 'الملابس', en: 'Outfit' },
    { id: 'hat', ar: 'غطاء الرأس', en: 'Headwear' },
    { id: 'extra', ar: 'إضافات', en: 'Extras' },
    { id: 'pet', ar: 'حيوان أليف', en: 'Pet' }
  ];

  W.HAIR_STYLES = [
    { id: 'short', ar: 'قصير', en: 'Short' },
    { id: 'wavy', ar: 'مموج', en: 'Waves' },
    { id: 'curly', ar: 'مجعد', en: 'Curly' },
    { id: 'bob', ar: 'بوي', en: 'Bob' },
    { id: 'bun', ar: 'كعكة', en: 'Bun' },
    { id: 'ponytail', ar: 'ذيل فرس', en: 'Ponytail' },
    { id: 'long', ar: 'طويل', en: 'Long' },
    { id: 'afro', ar: 'أفرو', en: 'Afro' }
  ];
  W.HATS = [
    { id: 'none', ar: 'بدون', en: 'None' },
    { id: 'cap', ar: 'كاب', en: 'Cap' },
    { id: 'ankh', ar: 'عصابة العنخ', en: 'Ankh headband' },
    { id: 'hat', ar: 'قبعة مستكشف', en: 'Explorer hat' },
    { id: 'crown', ar: 'تاج', en: 'Crown' },
    { id: 'scarf', ar: 'وشاح', en: 'Scarf' },
    { id: 'hijab', ar: 'حجاب', en: 'Hijab' },
    { id: 'flower', ar: 'زهرة', en: 'Flower' },
    { id: 'headphones', ar: 'سماعات', en: 'Headphones' },
    { id: 'party', ar: 'قبعة حفلة', en: 'Party hat' }
  ];
  W.EXTRAS = [
    { id: 'none', ar: 'بدون', en: 'None' },
    { id: 'glasses', ar: 'نظارة', en: 'Glasses' },
    { id: 'sunglasses', ar: 'نظارة شمس', en: 'Sunglasses' },
    { id: 'necklace', ar: 'قلادة', en: 'Necklace' },
    { id: 'backpack', ar: 'حقيبة ظهر', en: 'Backpack' },
    { id: 'wings', ar: 'أجنحة', en: 'Wings' },
    { id: 'balloon', ar: 'بالونة', en: 'Balloon' }
  ];

  /* ready-made characters: one tap gives a complete, coherent look */
  W.PRESETS = [
    {
      id: 'explorer', emoji: '🧭', ar: 'المستكشف', en: 'Explorer',
      look: { gender: 'boy', skin: '#d9a273', hairStyle: 'short', hairColor: '#2b1d16', top: 'vest', bottom: 'pants', shirt: '#e2a62f', pants: '#7a5a3a', shoes: '#4a352a', hat: 'hat', extra: 'backpack', pet: 'camel', scarf: '#7fb6c8' }
    },
    {
      id: 'nile', emoji: '🌊', ar: 'بنت النيل', en: 'Nile girl',
      look: { gender: 'girl', skin: '#eec39e', hairStyle: 'ponytail', hairColor: '#4a2f21', top: 'dress', bottom: 'skirt', shirt: '#3d83c7', pants: '#3d83c7', shoes: '#f0eee6', hat: 'flower', extra: 'none', pet: 'cat', scarf: '#7fb6c8' }
    },
    {
      id: 'nubian', emoji: '🏺', ar: 'نوبية', en: 'Nubian',
      look: { gender: 'girl', skin: '#8d5735', hairStyle: 'afro', hairColor: '#1d1714', top: 'galabeya', bottom: 'skirt', shirt: '#e56d55', pants: '#e56d55', shoes: '#d8b45c', hat: 'scarf', extra: 'necklace', pet: 'none', scarf: '#f2c14e' }
    },
    {
      id: 'pharaoh', emoji: '👑', ar: 'الفرعون الصغير', en: 'Little pharaoh',
      look: { gender: 'boy', skin: '#b97a4e', hairStyle: 'short', hairColor: '#1d1714', top: 'galabeya', bottom: 'pants', shirt: '#f2f0e8', pants: '#e9e2cf', shoes: '#d8b45c', hat: 'crown', extra: 'necklace', pet: 'none', scarf: '#d8b45c' }
    },
    {
      id: 'farmer', emoji: '🌾', ar: 'الفلاح', en: 'Farmer',
      look: { gender: 'boy', skin: '#8d5735', hairStyle: 'curly', hairColor: '#2b1d16', top: 'overalls', bottom: 'shorts', shirt: '#f2f0e8', pants: '#2f4b6e', shoes: '#4a352a', hat: 'hat', extra: 'none', pet: 'goat', scarf: '#7fb6c8' }
    },
    {
      id: 'scientist', emoji: '🔬', ar: 'العالمة', en: 'Scientist',
      look: { gender: 'girl', skin: '#f6d3b3', hairStyle: 'bun', hairColor: '#7a4a2a', top: 'tee', bottom: 'skirt', shirt: '#f2f0e8', pants: '#2f4b6e', shoes: '#22262b', hat: 'none', extra: 'glasses', pet: 'none', scarf: '#7fb6c8' }
    }
  ];
  W.TOPS = [
    { id: 'tee', ar: 'تي شيرت', en: 'T-shirt' },
    { id: 'hoodie', ar: 'هودي', en: 'Hoodie' },
    { id: 'galabeya', ar: 'جلابية', en: 'Galabeya' },
    { id: 'dress', ar: 'فستان', en: 'Dress' },
    { id: 'overalls', ar: 'أفرول', en: 'Overalls' },
    { id: 'vest', ar: 'فيست مستكشف', en: 'Explorer vest' }
  ];
  W.BOTTOMS = [
    { id: 'pants', ar: 'بنطلون', en: 'Trousers' },
    { id: 'shorts', ar: 'شورت', en: 'Shorts' },
    { id: 'skirt', ar: 'جيبة', en: 'Skirt' }
  ];
  W.SCARVES = ['#7fb6c8', '#e59ab0', '#c9a4e0', '#f2c14e', '#8fbf8a', '#f4efe4'];
  W.PETS = [
    { id: 'none', emoji: '', ar: 'بدون', en: 'None' },
    { id: 'cat', emoji: '🐈', ar: 'قطة', en: 'Cat' },
    { id: 'falcon', emoji: '🦅', ar: 'صقر', en: 'Falcon' },
    { id: 'turtle', emoji: '🐢', ar: 'سلحفاة', en: 'Turtle' },
    { id: 'monkey', emoji: '🐒', ar: 'قرد', en: 'Monkey' },
    { id: 'camel', emoji: '🐫', ar: 'جمل', en: 'Camel' },
    { id: 'goat', emoji: '🐐', ar: 'عنزة', en: 'Goat' },
    { id: 'flamingo', emoji: '🦩', ar: 'فلامنجو', en: 'Flamingo' },
    { id: 'scarab', emoji: '🪲', ar: 'جعران', en: 'Scarab' }
  ];

  W.defaultAvatar = function () {
    return {
      gender: 'boy',
      skin: W.SKINS[1],
      hairStyle: 'short',
      hairColor: W.HAIRS[0],
      top: 'tee',
      bottom: 'pants',
      shirt: W.SHIRTS[0],
      pants: W.PANTS[0],
      shoes: W.SHOES[0],
      scarf: W.SCARVES[0],
      hat: 'ankh',
      extra: 'none',
      pet: 'none'
    };
  };

  /* -------------------------------- i18n --------------------------------- */
  W.I18N = {
    ar: {
      missions: 'المهام',
      multiplayer: 'العب مع الأصدقاء', publicWorld: 'انضم إلى عالم مصر العام', groupChallenge: 'تحدي الرياضيات الجماعي', startChallenge: 'ابدأ تحدياً جماعياً', mpIntro: 'قابل مستكشفين آخرين في عالم مصر نفسه. أنشئ غرفة خاصة أو انضم باستخدام رمز.', createRoom: 'إنشاء غرفة خاصة', joinRoom: 'انضمام', roomCode: 'رمز الغرفة', copyCode: 'نسخ الرمز', explorersOnline: 'المستكشفون المتصلون', friendlyChat: 'دردشة آمنة', leaveRoom: 'مغادرة الغرفة', mpSafety: 'رسائل جاهزة وآمنة للأطفال فقط. لا توجد دردشة نصية مفتوحة أو مشاركة لبيانات الاتصال الشخصية.',
      editWorld: 'عدّل العالم',
      atlasView: 'خريطة مصر', townView: 'استكشف العالم', atlasTitle: 'خريطة مغامرة مصر', atlasHint: 'اختر معلمًا مضيئًا لمهامه الرياضية',
      night: 'الليل',
      day: 'النهار',
      sound: 'الصوت',
      home: 'الرئيسية',
      catalog: 'مكتبة العناصر',
      reset: 'استعادة',
      done: 'تم',
      rotate: 'تدوير',
      delete: 'حذف',
      editAvatar: 'محرر الشخصية',
      yourName: 'اسمك',
      surprise: 'فاجئني',
      save: 'حفظ',
      missionsSub: 'كل معلم في العالم يخفي مهمة رياضيات. اضغط عليه لتبدأ.',
      help: 'كيف ألعب؟',
      worldTip: 'اضغط على الأرض لتمشي، واضغط على معلم لتفتح مهمته.',
      buildTip: 'اختر عنصرًا من المكتبة ثم اضغط على الأرض لوضعه. اسحب العناصر لتحريكها.',
      buildHint: 'اختر عنصرًا ثم اضغط على الأرض لوضعه. اسحب أي عنصر لتحريكه، واضغط عليه لتحديده.',
      lockedStars: 'يحتاج {n} نجمة',
      lockedCoins: 'يحتاج {n} عملة',
      placeOnLand: 'ضع العناصر على الأرض فقط!',
      saved: 'تم حفظ عالمك ✨',
      resetAsk: 'هل تريد استعادة العالم الأصلي؟',
      resetDone: 'تمت استعادة العالم',
      noCoins: 'تحتاج عملات أكثر — العب مهمة رياضيات!',
      welcomeBack: 'أهلاً بعودتك',
      questBuild: 'ضع 3 عناصر جديدة',
      questDone: 'أكملت مهمة اليوم! 🎁',
      questReward: 'مكافأة: عنصر ذهبي',
      startMission: 'ابدأ مغامرة الرياضيات',
      worldStars: 'نجومك',
      worldCoins: 'عملاتك',
      worldDesc: 'منطقة مليئة بمهام الرياضيات والألعاب الممتعة.',
      cleared: 'مكتمل',
      notCleared: 'لم يُلعب بعد',
      talk: 'تحدث',
      hello: 'مرحبًا! جاهز لمغامرة رياضيات؟',
      fact1: 'هل تعلم؟ الهرم الأكبر بُني من أكثر من 2 مليون حجر!',
      fact2: 'نهر النيل أطول نهر في العالم — 6650 كم!',
      fact3: 'المصريون القدماء استخدموا الكسور في بناء المعابد.',
      fact4: 'عدد أضلاع الهرم 4، وكل ضلع مثلث!',
      zoomIn: 'تكبير',
      zoomOut: 'تصغير',
      recenter: 'تمركز',
      namePlaceholder: 'اكتب اسمك',
      buildOn: 'وضع التعديل',
      buildOff: 'إنهاء التعديل',
      yesterday: 'مهمة اليوم',
      itemLimit: 'المكتبة مليانة! احذف بعض العناصر.',
      noSaved: 'لم تحفظ تعديلاتك بعد',
      confirm: 'حسنًا',
      cancel: 'إلغاء',
      on: 'مفتوح',
      off: 'مغلق',
      langName: 'EN'
    },
    en: {
      missions: 'Missions',
      multiplayer: 'Play Together', publicWorld: 'Join Egypt public world', groupChallenge: 'Group math challenge', startChallenge: 'Start group challenge', mpIntro: 'Meet other explorers in the same Egypt world. Create a private room or join with a code.', createRoom: 'Create private room', joinRoom: 'Join', roomCode: 'ROOM CODE', copyCode: 'Copy code', explorersOnline: 'Explorers online', friendlyChat: 'Friendly chat', leaveRoom: 'Leave room', mpSafety: 'Child-safe preset messages only. No free-text chat or sharing of personal contact details.',
      editWorld: 'Edit world',
      atlasView: 'Egypt map', townView: 'Explore world', atlasTitle: 'Egypt Explorer Map', atlasHint: 'Choose a glowing landmark for its math quests',
      night: 'Night',
      day: 'Day',
      sound: 'Sound',
      home: 'Home',
      catalog: 'Item catalog',
      reset: 'Reset',
      done: 'Done',
      rotate: 'Rotate',
      delete: 'Delete',
      editAvatar: 'Avatar editor',
      yourName: 'Your name',
      surprise: 'Surprise me',
      save: 'Save',
      missionsSub: 'Every landmark hides a math mission. Tap one to start.',
      help: 'How do I play?',
      worldTip: 'Tap the ground to walk. Tap a landmark to open its mission.',
      buildTip: 'Pick an item from the catalog, then tap the ground to place it. Drag items to move them.',
      buildHint: 'Pick an item, tap the ground to place it. Drag any item to move it, tap to select.',
      lockedStars: 'Needs {n} stars',
      lockedCoins: 'Needs {n} coins',
      placeOnLand: 'Only place items on land!',
      saved: 'Your world is saved ✨',
      resetAsk: 'Restore the original world?',
      resetDone: 'World restored',
      noCoins: 'Not enough coins — play a math mission!',
      welcomeBack: 'Welcome back',
      questBuild: 'Place 3 new items',
      questDone: 'Daily quest complete! 🎁',
      questReward: 'Reward: golden item',
      startMission: 'Start the math adventure',
      worldStars: 'Your stars',
      worldCoins: 'Your coins',
      worldDesc: 'A region packed with math missions and playful challenges.',
      cleared: 'Cleared',
      notCleared: 'Not played yet',
      talk: 'Talk',
      hello: 'Hello! Ready for a math adventure?',
      fact1: 'Did you know? The Great Pyramid used over 2 million stone blocks!',
      fact2: 'The Nile is the longest river in the world — 6,650 km!',
      fact3: 'Ancient Egyptians used fractions when building temples.',
      fact4: 'A pyramid has 4 sides — and every side is a triangle!',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      recenter: 'Recenter',
      namePlaceholder: 'Type your name',
      buildOn: 'Edit mode',
      buildOff: 'Finish editing',
      yesterday: 'Daily quest',
      itemLimit: 'Your world is full! Delete a few items.',
      noSaved: 'Your changes are not saved yet',
      confirm: 'OK',
      cancel: 'Cancel',
      on: 'On',
      off: 'Off',
      langName: 'ع'
    }
  };

  W.lang = 'ar';
  W.t = function (key, vars) {
    let s = (W.I18N[W.lang] && W.I18N[W.lang][key]) || W.I18N.en[key] || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.replace('{' + k + '}', vars[k]); });
    return s;
  };
  W.pickLang = function (obj) {
    if (!obj) return '';
    return obj[W.lang] || obj.en || '';
  };

  /* ------------------------------ game save ------------------------------ */
  W.readGame = function () {
    const d = W.readJSON(W.GAME_KEY) || {};
    return {
      name: d.name || '',
      coins: Number(d.coins) || 0,
      stars: Number(d.stars) || 0,
      cleared: Array.isArray(d.cleared) ? d.cleared : [],
      avatar: d.avatarLook || null,
      avatarEmoji: d.avatar || '🧒',
      lang: d.lang === 'en' ? 'en' : 'ar'
    };
  };

  W.worldName = function (i) {
    const ar = ['الجيزة', 'الإسكندرية', 'الفيوم', 'الأقصر', 'أسوان', 'القاهرة', 'سيناء'];
    const en = ['Giza', 'Alexandria', 'Fayoum', 'Luxor', 'Aswan', 'Cairo', 'Sinai'];
    return W.lang === 'ar' ? ar[i] : en[i];
  };
  W.worldTopic = function (i) {
    const ar = ['الضرب والأنماط', 'الجمع والطرح', 'الوقت والقياس', 'القسمة والمجموعات', 'الطول والمحيط', 'الكسور والنقود', 'الأنماط والتقريب'];
    const en = ['Multiplication & patterns', 'Addition & subtraction', 'Time & measurement', 'Division & groups', 'Length & perimeter', 'Fractions & money', 'Patterns & rounding'];
    return W.lang === 'ar' ? ar[i] : en[i];
  };
})();
