/* 心情衣橱 —— 数据、路由与状态 */
window.MW = (function () {
  "use strict";

  /* ---------------- 中文 Hash 路由表 ---------------- */
  const ROUTES = {
    "#/首页":     { id: "pageMain",     title: "我的小屋",   enter: "slide" },
    "#/换装间":   { id: "pageWardrobe", title: "换装间",     enter: "push"  },
    "#/心情天气": { id: "pageMood",     title: "心情天气",   enter: "fade"  },
    "#/日记本":   { id: "pageDiary",    title: "日记本",     enter: "flip"  },
    "#/小目标":   { id: "pageGoals",    title: "小目标",     enter: "slide" }
  };
  const DEFAULT_ROUTE = "#/首页";

  /* ---------------- 心情 → 天气 ---------------- */
  const MOOD_WEATHER_MAP = {
    happy: "sunny", calm: "cloudy", sad: "rainy",
    anxious: "foggy", excited: "sunset", tired: "snowy"
  };
  const MOODS = {
    happy:   { label: "开心", phrase: "今天的风都是甜的",   sky: ["#E887A1", "#F7E5B0"], face: "happy" },
    calm:    { label: "平静", phrase: "慢慢来，也很好。",     sky: ["#F8DCE5", "#CFE9FF"], face: "calm" },
    sad:     { label: "难过", phrase: "下会儿雨，会放晴的。", sky: ["#C8BEF0", "#B3D6F5"], face: "sad" },
    anxious: { label: "焦虑", phrase: "深呼吸，一切都会好。", sky: ["#F8DCE5", "#E4F5F1"], face: "anxious" },
    excited: { label: "兴奋", phrase: "哇！今天是发光的日子！", sky: ["#E887A1", "#F5B9AA"], face: "excited" },
    tired:   { label: "疲惫", phrase: "早点休息，抱抱你。",   sky: ["#F8DCE5", "#E4F5F1"], face: "tired" }
  };
  const WEATHERS = {
    sunny:  { label: "晴天", particle: "sunny",  tint: "rgba(255,230,109,.18)" },
    cloudy: { label: "多云", particle: "cloudy", tint: "rgba(210,225,255,.16)" },
    rainy:  { label: "雨天", particle: "rainy",  tint: "rgba(96,140,220,.24)" },
    foggy:  { label: "雾天", particle: "foggy",  tint: "rgba(228,236,245,.34)" },
    sunset: { label: "晚霞", particle: "sunset", tint: "rgba(255,110,120,.24)" },
    snowy:  { label: "雪天", particle: "snowy",  tint: "rgba(220,242,255,.26)" }
  };

  /* ---------------- 服装数据：5 类 × 8 件，驱动真实 SVG 部件 ---------------- */
  const CLOTHES = {
    hair: [
      { id: "hair_01", name: "齐刘波波头", color: "#6E544A", sub: "#8A5A42", style: "bob" },
      { id: "hair_02", name: "甜心双马尾", color: "#B0896A", sub: "#E887A1", style: "twin" },
      { id: "hair_03", name: "元气高马尾", color: "#4A3934", sub: "#F7E5B0", style: "ponytail" },
      { id: "hair_04", name: "蜂蜜长卷发", color: "#C9A27A", sub: "#DEC49A", style: "longwave" },
      { id: "hair_05", name: "丸子头",     color: "#5A443C", sub: "#E887A1", style: "bun" },
      { id: "hair_06", name: "樱花粉短发", color: "#E887A1", sub: "#F8DCE5", style: "short" },
      { id: "hair_07", name: "双丸子",     color: "#7A6FAE", sub: "#F7E5B0", style: "twinbun" },
      { id: "hair_08", name: "齐肩内扣",   color: "#6B5044", sub: "#5F9E91", style: "shoulder" },
      { id: "hair_09", name: "雾蓝长发",   color: "#628BB0", sub: "#E6F2FC", style: "longwave", locked: true },
      { id: "hair_10", name: "薄荷双髻",   color: "#5F9E91", sub: "#E4F5F1", style: "twinbun",  locked: true },
      { id: "hair_11", name: "奶咖卷发",   color: "#B0896A", sub: "#F7E5B0", style: "shoulder", locked: true }
    ],
    top: [
      { id: "top_01", name: "奶油白上衣", color: "#FFF9F5", sub: "#EFE6E9", style: "knit",    pattern: "" },
      { id: "top_02", name: "芭比粉卫衣", color: "#E887A1", sub: "#F7E5B0", style: "hoodie",  pattern: "pocket" },
      { id: "top_03", name: "柠檬黄衬衫", color: "#F7E5B0", sub: "#FFF9F5", style: "shirt",   pattern: "button" },
      { id: "top_04", name: "薄荷条纹T",  color: "#A8DFD2", sub: "#FFFFFF", style: "tee",     pattern: "stripe" },
      { id: "top_05", name: "丁香紫开衫", color: "#C8BEF0", sub: "#FDF0F4", style: "cardigan",pattern: "button" },
      { id: "top_06", name: "珊瑚毛衣",   color: "#F5B9AA", sub: "#F8DCE5", style: "knit",    pattern: "dot" },
      { id: "top_07", name: "草莓背心",   color: "#E887A1", sub: "#FDF0F4", style: "vest",    pattern: "heart" },
      { id: "top_08", name: "青柠波点衫", color: "#A8DFD2", sub: "#FFFFFF", style: "tee",     pattern: "dot" },
      { id: "top_09", name: "云朵卫衣",   color: "#E6F2FC", sub: "#B3D6F5", style: "hoodie",  pattern: "pocket", locked: true },
      { id: "top_10", name: "丁香针织",   color: "#C8BEF0", sub: "#EFEBFA", style: "knit",    pattern: "stripe", locked: true },
      { id: "top_11", name: "蜜桃开衫",   color: "#F5B9AA", sub: "#FFF9F5", style: "cardigan",pattern: "button", locked: true }
    ],
    bottom: [
      { id: "bottom_01", name: "浅蓝牛仔裤", color: "#B3D6F5", sub: "#628BB0", style: "jeans" },
      { id: "bottom_02", name: "粉色百褶裙", color: "#E887A1", sub: "#B65F78", style: "pleat" },
      { id: "bottom_03", name: "卡其阔腿裤", color: "#DEC5A8", sub: "#BBA167", style: "wide" },
      { id: "bottom_04", name: "丁香短裙",   color: "#C8BEF0", sub: "#7A6FAE", style: "pleat" },
      { id: "bottom_05", name: "薄荷短裤",   color: "#A8DFD2", sub: "#5F9E91", style: "shorts" },
      { id: "bottom_06", name: "奶油格纹裙", color: "#F7E5B0", sub: "#F5B9AA", style: "plaid" },
      { id: "bottom_07", name: "背带牛仔裤", color: "#7FA8D8", sub: "#628BB0", style: "overall" },
      { id: "bottom_08", name: "珊瑚半身裙", color: "#F5B9AA", sub: "#B87465", style: "pleat" },
      { id: "bottom_09", name: "雾霾蓝阔腿裤", color: "#9CB9D6", sub: "#628BB0", style: "wide",   locked: true },
      { id: "bottom_10", name: "薄荷百褶裙",   color: "#A8DFD2", sub: "#5F9E91", style: "pleat",  locked: true },
      { id: "bottom_11", name: "丁香格纹裙",   color: "#C8BEF0", sub: "#7A6FAE", style: "plaid",  locked: true }
    ],
    shoes: [
      { id: "shoes_01", name: "小白鞋",     color: "#FFF9F5", sub: "#E887A1", style: "sneaker" },
      { id: "shoes_02", name: "粉玛丽珍",   color: "#E887A1", sub: "#FDF0F4", style: "maryjane" },
      { id: "shoes_03", name: "柠檬雨靴",   color: "#F7E5B0", sub: "#FFFFFF", style: "boot" },
      { id: "shoes_04", name: "薄荷运动鞋", color: "#5F9E91", sub: "#FFFFFF", style: "sneaker" },
      { id: "shoes_05", name: "焦糖短靴",   color: "#B87465", sub: "#F0D6B8", style: "boot" },
      { id: "shoes_06", name: "丁香帆布鞋", color: "#C8BEF0", sub: "#FFFFFF", style: "canvas" },
      { id: "shoes_07", name: "珊瑚小凉鞋", color: "#F5B9AA", sub: "#F8DCE5", style: "sandal" },
      { id: "shoes_08", name: "青柠板鞋",   color: "#A8DFD2", sub: "#FFFFFF", style: "skate" },
      { id: "shoes_09", name: "雾蓝短靴",   color: "#8FB0D0", sub: "#E6F2FC", style: "boot",     locked: true },
      { id: "shoes_10", name: "丁香玛丽珍", color: "#C8BEF0", sub: "#EFEBFA", style: "maryjane", locked: true }
    ],
    accessory: [
      { id: "accessory_01", name: "贝雷帽",   color: "#E887A1", sub: "#FDF0F4", style: "beret" },
      { id: "accessory_02", name: "蝴蝶结",   color: "#E887A1", sub: "#FDF0F4", style: "bow" },
      { id: "accessory_03", name: "圆框眼镜", color: "#5D4652", sub: "#FFFFFF", style: "glasses" },
      { id: "accessory_04", name: "格纹围巾", color: "#F5B9AA", sub: "#F7E5B0", style: "scarf" },
      { id: "accessory_05", name: "珍珠发箍", color: "#FFF9F5", sub: "#F8DCE5", style: "headband" },
      { id: "accessory_06", name: "斜挎小包", color: "#E887A1", sub: "#F7E5B0", style: "bag" },
      { id: "accessory_07", name: "毛线帽",   color: "#5F9E91", sub: "#FDF0F4", style: "beanie" },
      { id: "accessory_08", name: "小花发饰", color: "#C8BEF0", sub: "#F7E5B0", style: "flower" },
      { id: "accessory_09", name: "猫耳发箍", color: "#E887A1", sub: "#F8DCE5", style: "catear" },
      { id: "accessory_10", name: "星星墨镜", color: "#5D4652", sub: "#F7E5B0", style: "sunglasses" },
      { id: "accessory_11", name: "爱心项链", color: "#E887A1", sub: "#FDF0F4", style: "necklace" },
      { id: "accessory_12", name: "小挎包",   color: "#C8BEF0", sub: "#F7E5B0", style: "satchel" },
      { id: "accessory_13", name: "云朵贝雷帽", color: "#B3D6F5", sub: "#FFF9F5", style: "beret",   locked: true },
      { id: "accessory_14", name: "薄荷蝴蝶结", color: "#A8DFD2", sub: "#FFF9F5", style: "bow",     locked: true },
      { id: "accessory_15", name: "星愿发箍",   color: "#C8BEF0", sub: "#F7E5B0", style: "headband",locked: true }
    ]
  };
  const CAT_LABELS = { hair: "发型", top: "上衣", bottom: "下装", shoes: "鞋子", accessory: "配饰" };
  const DEFAULT_OUTFIT = { hair: "hair_01", top: "top_01", bottom: "bottom_01", shoes: "shoes_01", accessory: "accessory_02" };
  function findCloth(cat, id) {
    const a = CLOTHES[cat] || [];
    for (let i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    return a[0];
  }

  /* ---------------- 持久化：v4 优先，兼容 v3 / v2 / v1 ---------------- */
  const STORAGE_KEY = "mood-wardrobe-state-v4";
  const LEGACY_KEYS = ["mood-wardrobe-state-v3", "mood-wardrobe-state-v2", "mood-wardrobe-state-v1"];
  const MAX_HISTORY = 7, MAX_DIARY = 30;
  const INK = "#5D4652", CREAM = "#FFF9F5";
  const STAR_COST = 5; /* 每 5 颗星光解锁 1 件锁定单品 */

  const state = {
    route: DEFAULT_ROUTE,
    mood: "happy",
    weather: "sunny",
    outfit: Object.assign({}, DEFAULT_OUTFIT),
    wardrobeCategory: "hair",
    pose: "tilt",
    diaryNote: "",
    history: [],
    goals: [],
    diaries: [],
    totalLitStars: 0,
    availableStars: 0,
    spentStars: 0,
    unlockedItems: []
  };
  /* 星光账本守恒：availableStars = totalLitStars - spentStars，spentStars 恒为 5 的倍数 */
  function syncStars() {
    const done = state.goals.filter(function (g) { return g.done; }).length;
    state.spentStars = state.unlockedItems.length * STAR_COST;
    state.totalLitStars = Math.max(done, state.spentStars);
    state.availableStars = state.totalLitStars - state.spentStars;
  }
  /* 取消完成 / 删除已完成目标前校验：扣 1 颗后不得使 availableStars < 0 */
  function canRevokeDone() { return state.totalLitStars - 1 >= state.spentStars; }
  function isUnlocked(item) { return !item.locked || state.unlockedItems.indexOf(item.id) >= 0; }
  function unlockItem(id) {
    if (state.unlockedItems.indexOf(id) >= 0) return { ok: false, reason: "owned" };
    if (state.availableStars < STAR_COST) return { ok: false, reason: "short", need: STAR_COST - state.availableStars };
    state.unlockedItems.push(id);
    syncStars(); saveState();
    return { ok: true };
  }

  function loadState() {
    let saved = null, usedKey = null;
    try { const r = localStorage.getItem(STORAGE_KEY); if (r) { saved = JSON.parse(r); usedKey = STORAGE_KEY; } } catch (e) {}
    if (!saved) {
      for (let i = 0; i < LEGACY_KEYS.length && !saved; i++) {
        try { const r = localStorage.getItem(LEGACY_KEYS[i]); if (r) { saved = JSON.parse(r); usedKey = LEGACY_KEYS[i]; } } catch (e) {}
      }
    }
    if (!saved || typeof saved !== "object") return;
    if (MOODS[saved.mood]) { state.mood = saved.mood; state.weather = MOOD_WEATHER_MAP[saved.mood]; }
    if (ROUTES[saved.route]) state.route = saved.route;
    if (Array.isArray(saved.unlockedItems)) {
      const validIds = {};
      Object.keys(CLOTHES).forEach(function (cat) {
        CLOTHES[cat].forEach(function (it) { if (it.locked) validIds[it.id] = true; });
      });
      state.unlockedItems = saved.unlockedItems.filter(function (id) { return validIds[id]; })
        .filter(function (id, i, arr) { return arr.indexOf(id) === i; });
    }
    if (saved.outfit && typeof saved.outfit === "object") {
      Object.keys(DEFAULT_OUTFIT).forEach(function (cat) {
        const v = saved.outfit[cat];
        if (v && findCloth(cat, v).id === v && isUnlocked(findCloth(cat, v))) state.outfit[cat] = v;
      });
    }
    if (Array.isArray(saved.history)) state.history = saved.history.filter(function (h) { return h && MOODS[h.mood]; }).slice(0, MAX_HISTORY);
    if (Array.isArray(saved.goals)) state.goals = saved.goals.filter(function (g) { return g && typeof g.text === "string"; }).map(function (g) { return { id: String(g.id), text: g.text, done: !!g.done }; });
    if (Array.isArray(saved.diaries)) state.diaries = saved.diaries.filter(function (d) { return d && typeof d.text === "string"; }).slice(0, MAX_DIARY);
    if (saved.wardrobeCategory && CLOTHES[saved.wardrobeCategory]) state.wardrobeCategory = saved.wardrobeCategory;
    if (["tilt", "wave", "hip", "back"].indexOf(saved.pose) >= 0) state.pose = saved.pose;
    if (typeof saved.diaryNote === "string") state.diaryNote = saved.diaryNote.slice(0, 200);
    syncStars();
    if (usedKey !== STORAGE_KEY) saveState();
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function el(id) { return document.getElementById(id); }
  let toastTimer = null;
  function toast(msg) {
    const t = el("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1700);
  }

  return {
    ROUTES: ROUTES, DEFAULT_ROUTE: DEFAULT_ROUTE,
    MOOD_WEATHER_MAP: MOOD_WEATHER_MAP, MOODS: MOODS, WEATHERS: WEATHERS,
    CLOTHES: CLOTHES, CAT_LABELS: CAT_LABELS, DEFAULT_OUTFIT: DEFAULT_OUTFIT, findCloth: findCloth,
    STORAGE_KEY: STORAGE_KEY, INK: INK, CREAM: CREAM, STAR_COST: STAR_COST,
    MAX_HISTORY: MAX_HISTORY, MAX_DIARY: MAX_DIARY,
    syncStars: syncStars, canRevokeDone: canRevokeDone, isUnlocked: isUnlocked, unlockItem: unlockItem,
    state: state, loadState: loadState, saveState: saveState, el: el, toast: toast
  };
})();
