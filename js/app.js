/* 心情衣橱 —— 路由、转场、交互与天气粒子 */
window.MWApp = (function () {
  "use strict";
  const M = window.MW, F = window.MWFigure, R = window.MWRooms, I = window.MWIcons;
  const state = M.state, el = M.el;
  const ROUTES = M.ROUTES, MOODS = M.MOODS, WEATHERS = M.WEATHERS, CLOTHES = M.CLOTHES, CAT_LABELS = M.CAT_LABELS;

  let currentRoute = null, roomTick = 0, bubbleTimer = null, diaryPage = 0, confirmCb = null;
  const diagnostics = { particles: 0, layers: 15 };

  /* ---------------- 粒子系统（代码生成，无图片） ---------------- */
  let particles = [], bursts = [], fx = null, fxCtx = null, fxW = 0, fxH = 0;
  function initFx() {
    fx = el("fxCanvas");
    if (!fx) return;
    fxCtx = fx.getContext("2d");
    resizeFx();
    window.addEventListener("resize", resizeFx);
    rebuildParticles();
  }
  function resizeFx() {
    if (!fx || !el("stage")) return;
    const r = el("stage").getBoundingClientRect();
    fxW = Math.max(1, Math.floor(r.width)); fxH = Math.max(1, Math.floor(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = Math.floor(fxW * dpr); fx.height = Math.floor(fxH * dpr);
    fx.style.width = fxW + "px"; fx.style.height = fxH + "px";
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function rebuildParticles() {
    const type = WEATHERS[state.weather].particle;
    const count = type === "rainy" ? 58 : type === "snowy" ? 46 : type === "cloudy" ? 5 : type === "foggy" ? 4 : 16;
    particles = [];
    for (let i = 0; i < count; i++) particles.push(makeP(type, true));
    diagnostics.particles = particles.length;
  }
  function makeP(type, randomY) {
    const p = { type: type, x: Math.random() * fxW, y: randomY ? Math.random() * fxH : -24,
      r: 2 + Math.random() * 3, phase: Math.random() * 6.28,
      color: ["#F7E5B0", "#F7E5B0", "#F8DCE5", "#F8DCE5"][Math.floor(Math.random() * 4)] };
    if (type === "sunny" || type === "sunset") { p.vy = -(8 + Math.random() * 12); p.vx = (Math.random() - .5) * 10; p.shape = "dot"; }
    else if (type === "cloudy") { p.vx = 5 + Math.random() * 6; p.vy = 0; p.s = .5 + Math.random() * .5; }
    else if (type === "rainy") { p.vx = -32; p.vy = 320 + Math.random() * 140; p.len = 12 + Math.random() * 10; }
    else if (type === "foggy") { p.vx = 10 + Math.random() * 8; p.vy = 0; p.s = .9 + Math.random() * .9; }
    else if (type === "snowy") { p.vy = 28 + Math.random() * 26; p.vx = (Math.random() - .5) * 14; p.shape = "dot"; }
    return p;
  }
  function star(cx, cy, o, i, n) {
    fxCtx.beginPath();
    for (let k = 0; k < n * 2; k++) {
      const r = k % 2 === 0 ? o : i, a = k * Math.PI / n - Math.PI / 2;
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (k === 0) fxCtx.moveTo(x, y); else fxCtx.lineTo(x, y);
    }
    fxCtx.closePath();
  }
  function heart(cx, cy, s) {
    fxCtx.beginPath();
    fxCtx.moveTo(cx, cy + s * .7);
    fxCtx.bezierCurveTo(cx - s * 1.2, cy - s * .1, cx - s * .55, cy - s * 1.05, cx, cy - s * .3);
    fxCtx.bezierCurveTo(cx + s * .55, cy - s * 1.05, cx + s * 1.2, cy - s * .1, cx, cy + s * .7);
    fxCtx.closePath();
  }
  function drawParticles(dt, t, alpha) {
    if (!fxCtx) return;
    fxCtx.clearRect(0, 0, fxW, fxH);
    fxCtx.save(); fxCtx.globalAlpha = alpha;
    particles.forEach(function (p) {
      if (p.type === "sunny" || p.type === "sunset") {
        p.y += p.vy * dt; p.x += p.vx * dt + Math.sin(t * 1.5 + p.phase) * 6 * dt; if (p.y < -26) { p.y = fxH + 20; p.x = Math.random() * fxW; }
        fxCtx.save(); fxCtx.globalAlpha *= .55;
        fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r * 1.1, 0, 6.28); fxCtx.fillStyle = p.color; fxCtx.fill();
        fxCtx.restore();
      } else if (p.type === "cloudy") {
        p.x += p.vx * dt; if (p.x - 90 > fxW) p.x = -90;
        fxCtx.save(); fxCtx.globalAlpha *= .32; fxCtx.translate(p.x, p.y); fxCtx.scale(p.s, p.s);
        fxCtx.beginPath(); fxCtx.arc(-20, 4, 14, 0, 6.28); fxCtx.arc(0, -4, 20, 0, 6.28); fxCtx.arc(20, 4, 15, 0, 6.28);
        fxCtx.fillStyle = "#FFFFFF"; fxCtx.fill(); fxCtx.restore();
      } else if (p.type === "rainy") {
        p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > fxH + 20) { p.y = -20; p.x = Math.random() * (fxW + 80); }
        fxCtx.strokeStyle = "rgba(90,140,220,.6)"; fxCtx.lineWidth = 2.2; fxCtx.lineCap = "round";
        fxCtx.beginPath(); fxCtx.moveTo(p.x, p.y); fxCtx.lineTo(p.x + p.vx * .03, p.y + p.len); fxCtx.stroke();
      } else if (p.type === "foggy") {
        p.x += p.vx * dt; if (p.x - 160 > fxW) p.x = -160;
        fxCtx.fillStyle = "rgba(255,255,255,.32)";
        fxCtx.beginPath(); fxCtx.ellipse(p.x, p.y, 110 * p.s, 18 * p.s, 0, 0, 6.28); fxCtx.fill();
      } else if (p.type === "snowy") {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(t * 2 + p.phase) * 12) * dt; if (p.y > fxH + 10) { p.y = -10; p.x = Math.random() * fxW; }
        fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r * .9, 0, 6.28); fxCtx.fillStyle = "#FFFFFF"; fxCtx.fill();
      }
    });
    // 庆祝粒子
    bursts = bursts.filter(function (b) { return b.life > 0; });
    bursts.forEach(function (b) {
      b.life -= dt * 1.25; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 160 * dt; b.rot += dt * 5;
      fxCtx.save(); fxCtx.globalAlpha = Math.max(0, b.life); fxCtx.translate(b.x, b.y); fxCtx.rotate(b.rot);
      star(0, 0, b.r, b.r * .5, 4); fxCtx.fillStyle = b.c; fxCtx.fill();
      fxCtx.lineWidth = 1.2; fxCtx.strokeStyle = M.INK; fxCtx.stroke(); fxCtx.restore();
    });
    fxCtx.restore();
    diagnostics.particles = particles.length + bursts.length;
  }
  function sparkleBurst() { /* 不喷彩色星形杂讯，保持画面干净 */ }
  let lastFrame = 0, running = true;
  function loop(now) {
    if (!running) return;
    const dt = Math.min((now - (lastFrame || now)) / 1000, .05); lastFrame = now;
    const pAlpha = state.route === "#/心情天气" ? .9 : 0;
    drawParticles(dt, now / 1000, pAlpha);
    requestAnimationFrame(loop);
  }
  document.addEventListener("visibilitychange", function () {
    running = document.visibilityState !== "hidden";
    if (running) { lastFrame = performance.now(); requestAnimationFrame(loop); }
  });

  /* ---------------- 路由与转场 ---------------- */
  function applyRoute(route, animate) {
    if (!ROUTES[route]) route = M.DEFAULT_ROUTE;
    const cfg = ROUTES[route], prev = currentRoute;
    state.route = route;
    M.saveState();
    document.querySelectorAll(".page").forEach(function (p) {
      const active = p.id === cfg.id;
      p.classList.toggle("active", active);
      p.classList.remove("enter-slide", "enter-push", "enter-fade", "enter-flip", "leaving");
      if (active && animate && prev) {
        void p.offsetWidth;
        p.classList.add("enter-" + cfg.enter);
      }
    });
    if (prev && prev !== route && animate) {
      const old = document.getElementById(ROUTES[prev].id);
      if (old) old.classList.add("leaving");
    }
    currentRoute = route;
    // 顶栏状态
    el("backBtn").style.visibility = route === M.DEFAULT_ROUTE ? "hidden" : "visible";
    document.getElementById("mainNav").querySelectorAll(".nav-chip").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-go") === route);
    });
    // 渲染当前页面
    renderRoute(route);
    updateDiagnostics();
  }
  function normalizeHash() {
    let h = location.hash || M.DEFAULT_ROUTE;
    try { h = decodeURIComponent(h); } catch (e) {}
    return ROUTES[h] ? h : M.DEFAULT_ROUTE;
  }
  function go(route) {
    if (!ROUTES[route]) return;
    if (normalizeHash() === route) { applyRoute(route, false); return; }
    location.hash = route;
  }
  function renderRoute(route) {
    if (route === "#/首页") { renderMain(); }
    else if (route === "#/换装间") { renderWardrobe(); }
    else if (route === "#/心情天气") { renderMoodPage(); }
    else if (route === "#/日记本") { renderDiary(); }
    else if (route === "#/小目标") { renderGoals(); }
  }

  /* ---------------- 首页 & 房间场景 ---------------- */
  function renderMain() {
    R.render("mainScene", state.mood, state.weather, state.outfit, roomTick / 1000);
    const m = MOODS[state.mood], w = WEATHERS[state.weather];
    el("mainMoodLabel").textContent = m.label + " · " + w.label;
    el("mainGreet").textContent = m.phrase;
    el("mainOutfitLabel").textContent = "去换装间";
  }

  /* ---------------- 换装间 ---------------- */
  function renderPoseTabs() {
    const host = el("poseTabs"); if (!host) return;
    host.innerHTML = "";
    F.POSES.forEach(function (p) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "pose-tab" + (state.pose === p ? " on" : "");
      b.innerHTML = '<span data-ic="pose"></span>' + F.POSE_LABEL[p];
      b.addEventListener("click", function () {
        state.pose = p; M.saveState();
        F.setPose(el("wardrobeFigure"), state.outfit, state.mood, p);
        renderPoseTabs();
        F.bounce(el("wardrobeFigure"), el("fittingStage"), false);
      });
      host.appendChild(b);
    });
    I.hydrate(host);
  }
  function renderWardrobe() {
    F.mount(el("wardrobeFigure"), state.outfit, state.mood, state.pose);
    renderPoseTabs();
    const tabs = el("catTabs"), grid = el("itemGrid");
    tabs.innerHTML = "";
    Object.keys(CAT_LABELS).forEach(function (cat) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "cat-tab" + (state.wardrobeCategory === cat ? " on" : "");
      b.setAttribute("data-cat", cat);
      b.textContent = CAT_LABELS[cat];
      b.addEventListener("click", function () { state.wardrobeCategory = cat; M.saveState(); renderWardrobe(); });
      tabs.appendChild(b);
    });
    const cat = state.wardrobeCategory, list = CLOTHES[cat];
    grid.innerHTML = "";
    list.forEach(function (item) {
      const isLocked = !!item.locked && !M.isUnlocked(item);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "item-card" + (state.outfit[cat] === item.id ? " on" : "") + (isLocked ? " locked" : "");
      card.innerHTML = '<div class="item-swatch">' + F.smallPreview(cat, item) + '</div>' +
        '<div class="iname">' + item.name + '</div>' +
        (isLocked
          ? '<span class="item-lock"><span class="il-badge">' + I.svg("lock", "ic") + '</span>' +
            '<span class="il-cost">' + I.svg("goal", "ic") + '×' + M.STAR_COST + '</span></span>'
          : (state.outfit[cat] === item.id ? '<span class="item-check">' + I.svg("check", "ic") + '</span>' : ''));
      card.addEventListener("click", function () { if (isLocked) tapLocked(card, cat, item); else wear(cat, item); });
      grid.appendChild(card);
    });
    renderStarBar();
    el("fitSub").textContent = M.MOODS[state.mood].phrase;
  }
  function renderStarBar() {
    const bar = el("closetStarBar");
    if (bar) bar.textContent = "可用星光 " + state.availableStars + " ｜ 已点亮 " + state.totalLitStars;
  }
  /* 点击锁定卡片：轻抖并弹出提示（不足/确认两种模式） */
  function tapLocked(card, cat, item) {
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    setTimeout(function () { card.classList.remove("shake"); }, 460);
    const rect = card.getBoundingClientRect();
    if (state.availableStars < M.STAR_COST) {
      const need = M.STAR_COST - state.availableStars;
      openUnlock("还差 " + need + " 颗星光，去完成小目标点亮星星吧", [
        { label: "再逛逛", cls: "act-mint", fn: closeUnlock },
        { label: "去小目标", cls: "act-pink", fn: function () { closeUnlock(); go("#/小目标"); } }
      ]);
    } else {
      openUnlock("消耗 " + M.STAR_COST + " 颗星光解锁【" + item.name + "】？", [
        { label: "取消", cls: "act-mint", fn: closeUnlock },
        { label: "确认解锁", cls: "act-pink", fn: function () {
          const res = M.unlockItem(item.id);
          closeUnlock();
          if (!res.ok) return;
          starBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
          state.outfit[cat] = item.id; M.saveState();
          F.mount(el("wardrobeFigure"), state.outfit, state.mood, state.pose);
          F.bounce(el("wardrobeFigure"), el("fittingStage"), true);
          F.setBubble(el("wardrobeFigure"), "解锁" + item.name + "啦", 160, 34);
          clearTimeout(bubbleTimer);
          bubbleTimer = setTimeout(function () { F.setBubble(el("wardrobeFigure"), ""); }, 1700);
          renderWardrobe();
          const fresh = el("itemGrid").querySelectorAll(".item-card")[CLOTHES[cat].indexOf(item)];
          if (fresh) { fresh.classList.add("just-unlocked"); setTimeout(function () { fresh.classList.remove("just-unlocked"); }, 760); }
          M.toast("已解锁并穿上" + item.name + "！");
        } }
      ]);
    }
  }
  function openUnlock(text, btns) {
    el("unlockText").textContent = text;
    const host = el("unlockBtns"); host.innerHTML = "";
    btns.forEach(function (b) {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "act-btn " + b.cls; btn.textContent = b.label;
      btn.addEventListener("click", b.fn);
      host.appendChild(btn);
    });
    el("unlockMask").classList.add("show");
    el("unlockMask").setAttribute("aria-hidden", "false");
  }
  function closeUnlock() {
    el("unlockMask").classList.remove("show");
    el("unlockMask").setAttribute("aria-hidden", "true");
  }
  /* 解锁星光爆裂：柔和星光四散，短暂即逝 */
  function starBurst(cx, cy) {
    const glyphs = ["✦", "✧", "★"], colors = ["#E887A1", "#F7E5B0", "#A8DFD2", "#C8BEF0"];
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + (Math.random() - .5) * .4;
      const dist = 42 + Math.random() * 58;
      const s = document.createElement("span");
      s.className = "star-pop-particle";
      s.textContent = glyphs[i % glyphs.length];
      s.style.left = cx + "px"; s.style.top = cy + "px";
      s.style.color = colors[i % colors.length];
      s.style.fontSize = (11 + Math.random() * 8) + "px";
      s.style.setProperty("--dx", (Math.cos(a) * dist).toFixed(1) + "px");
      s.style.setProperty("--dy", (Math.sin(a) * dist).toFixed(1) + "px");
      document.body.appendChild(s);
      setTimeout(function () { s.remove(); }, 820);
    }
  }
  function wear(cat, item) {
    state.outfit[cat] = item.id; M.saveState();
    F.mount(el("wardrobeFigure"), state.outfit, state.mood, state.pose);
    F.bounce(el("wardrobeFigure"), el("fittingStage"), true);
    F.setBubble(el("wardrobeFigure"), "换上" + item.name + "啦", 160, 34);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { F.setBubble(el("wardrobeFigure"), ""); }, 1700);
    renderWardrobe();
    if (currentRoute === "#/首页") renderMain();
  }

  /* ---------------- 心情天气页 ---------------- */
  function renderMoodPage() {
    const m = MOODS[state.mood], w = WEATHERS[state.weather];
    el("weatherSky").innerHTML = R.weatherScene(state.weather, state.mood, roomTick / 1000);
    el("weatherEmblem").innerHTML = I.svg(w.particle, "ic");
    el("roMood").textContent = m.label;
    el("roWeather").textContent = w.label;
    el("roPhrase").textContent = m.phrase;
    F.mount(el("moodFigure"), state.outfit, state.mood, "wave");
    const grid = el("moodGrid"); grid.innerHTML = "";
    Object.keys(MOODS).forEach(function (k) {
      const mm = MOODS[k], ww = WEATHERS[M.MOOD_WEATHER_MAP[k]];
      const b = document.createElement("button");
      b.type = "button"; b.className = "mood-card" + (state.mood === k ? " on" : "");
      b.innerHTML = '<span class="mc-ic">' + I.svg(ww.particle, "ic") + '</span>' +
        '<span class="mc-label">' + mm.label + '</span><span class="mc-weather">' + ww.label + '</span>';
      b.addEventListener("click", function () { setMood(k); });
      grid.appendChild(b);
    });
  }
  function setMood(k) {
    if (!MOODS[k]) return;
    state.mood = k; state.weather = M.MOOD_WEATHER_MAP[k];
    state.history.unshift({ mood: k, weather: state.weather, ts: Date.now() });
    state.history = state.history.slice(0, M.MAX_HISTORY);
    M.saveState(); rebuildParticles();
    F.mount(el("moodFigure"), state.outfit, state.mood, "wave");
    F.bounce(el("moodFigure"), el("weatherStage"), true);
    F.setBubble(el("moodFigure"), MOODS[k].phrase, 160, 34);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { F.setBubble(el("moodFigure"), ""); }, 1900);
    addDiary("今天的心情：" + MOODS[k].label + " · " + WEATHERS[state.weather].label);
    renderMoodPage();
    sparkleBurst(el("weatherStage"));
    M.toast("天空变成" + WEATHERS[state.weather].label + "啦");
  }

  /* ---------------- 日记本：4 种完全不同的手账版式 ---------------- */
  const DIARY_PAGES = ["今日心情开页", "今日穿搭画报", "小目标打勾页", "七天心情足迹"];
  function todayStr() {
    const d = new Date();
    const wk = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
    return (d.getMonth() + 1) + "月" + d.getDate() + "日 · " + wk;
  }
  function dateOf(d) {
    const wk = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()];
    return { md: (d.getMonth() + 1) + "/" + d.getDate(), wk: wk, day: d.getDate(), month: d.getMonth() + 1 };
  }
  /* 第 1 页：手账封面 / 单页内页 —— 大日期贴纸 + 天气心情大字 + 手写句 + 今日碎碎念 */
  function diaryCover() {
    const m = MOODS[state.mood], w = WEATHERS[state.weather], d = dateOf(new Date());
    return '<div class="dp-cover-sheet">' +
      '<span class="dp-tape dp-tape-l"></span><span class="dp-tape dp-tape-r"></span>' +
      '<div class="dp-date-sticker"><span class="dp-date-hole"></span><b>' + d.day + '</b><span class="dp-date-side">' + d.month + '月 · ' + d.wk + '</span></div>' +
      '<div class="dp-cover-hero">' +
        '<span class="dp-cover-weather">' + I.svg(w.particle, "ic") + '</span>' +
        '<span class="dp-cover-word">' + m.label + '</span>' +
        '<span class="dp-cover-wtag">' + w.label + '</span>' +
      '</div>' +
      '<div class="dp-cover-quote">“ ' + m.phrase + ' ”</div>' +
      '<div class="dp-note-box"><div class="dp-note-label">' + I.svg("note", "ic") + '今日碎碎念</div>' +
        '<textarea id="diaryNote" class="dp-note-input" maxlength="200" placeholder="把今天的小心情写下来吧"></textarea></div>' +
      '</div>';
  }
  /* 第 2 页：拍立得 + 挂衣吊牌 —— 角色全身相框居中偏左，右侧吊牌列当前穿搭与配色 */
  function diaryLook() {
    const d = dateOf(new Date()), cats = Object.keys(CAT_LABELS);
    const tagColors = ["#E887A1", "#B3D6F5", "#A8DFD2", "#C8BEF0", "#F5B9AA"];
    return '<div class="dp-look">' +
      '<div class="dp-polaroid"><div class="dp-pic">' + F.fullPreview(state.outfit, state.mood, state.pose) + '</div>' +
        '<div class="dp-pic-cap">今日份穿搭 · ' + d.md + '</div></div>' +
      '<div class="dp-tags-side"><div class="dp-tags-head"><span class="tag-sticker tag-pink">穿搭吊牌</span>' +
        '<span class="pane-sub">' + todayStr() + '</span></div>' +
        '<div class="dp-tag-list">' + cats.map(function (c, i) {
          const it = M.findCloth(c, state.outfit[c]);
          return '<div class="dp-hang-tag" style="--tc:' + tagColors[i] + '"><span class="dp-tag-hole"></span>' +
            '<span class="dp-tag-cat">' + CAT_LABELS[c] + '</span>' +
            '<b class="dp-tag-name">' + it.name + '</b>' +
            '<span class="dp-tag-dot" style="background:' + it.color + '"></span></div>';
        }).join("") + '</div>' +
        '<div class="dp-palette"><span>今日配色</span>' + cats.map(function (c) {
          return '<i style="background:' + M.findCloth(c, state.outfit[c]).color + '"></i>';
        }).join("") + '</div>' +
      '</div></div>';
  }
  /* 第 3 页：便签 / 待办 —— 大进度条 + 已完成印章 + 未完成便签 + 星星奖励 */
  function diaryGoals() {
    const total = state.goals.length, done = state.goals.filter(function (g) { return g.done; }).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    const doneList = state.goals.filter(function (g) { return g.done; });
    const todoList = state.goals.filter(function (g) { return !g.done; });
    const stars = [0, 1, 2, 3, 4].map(function (i) {
      return '<span class="dp-star' + (i < done ? " lit" : "") + '">' + I.svg("goal", "ic") + '</span>';
    }).join("");
    return '<div class="dp-goals-page">' +
      '<div class="dp-goals-title"><span class="tag-sticker tag-lemon">小目标打勾页</span>' +
        '<span class="pane-sub">一点点完成，也很了不起</span></div>' +
      '<div class="dp-goals-meter"><div class="dp-gm-top"><b>完成进度 ' + done + ' / ' + total + '</b><span>' + pct + '%</span></div>' +
        '<div class="dp-gm-track"><div class="dp-gm-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="dp-gm-stars">' + stars + '</div></div>' +
      '<div class="dp-goals-cols">' +
        '<div class="dp-gcol dp-gcol-done"><div class="dp-gcol-head">已完成</div>' +
          (doneList.length ? doneList.map(function (g, i) {
            return '<div class="dp-todo-stamp tilt-' + (i % 4) + '"><span>' + g.text + '</span><em>完成</em></div>';
          }).join("") : '<div class="dp-gcol-empty"><span class="dp-empty-ic">' + I.svg("goal", "ic") + '</span><span>还没有完成的目标，慢慢来呀</span></div>') + '</div>' +
        '<div class="dp-gcol dp-gcol-todo"><div class="dp-gcol-head">待办便签</div>' +
          (todoList.length ? todoList.map(function (g, i) {
            return '<button type="button" class="dp-todo-note tilt-' + (i % 4) + '" data-goal-toggle="' + g.id + '">' +
              '<span class="dp-todo-box">' + I.svg("plus", "ic") + '</span><span>' + g.text + '</span></button>';
          }).join("") : '<div class="dp-gcol-empty"><span class="dp-empty-ic">' + I.svg("note", "ic") + '</span><span>' + (total ? '全部完成啦，好棒！' : '去「小目标」贴一面愿望墙吧') + '</span></div>') + '</div>' +
      '</div></div>';
  }
  /* 第 4 页：7 天心情足迹 —— 只显示 localStorage 真实记录，缺失日期用轻量占位，绝不虚构 */
  function dateKey(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function diaryWeek() {
    const now = new Date();
    // 按真实历史时间戳归到具体日期；同一天取最新一条（history 最新的在前）
    const byDate = {};
    state.history.forEach(function (h) {
      if (!h || !h.mood || !MOODS[h.mood] || !h.ts) return;
      const k = dateKey(new Date(h.ts));
      if (!byDate[k]) byDate[k] = { mood: h.mood, weather: WEATHERS[h.weather] ? h.weather : M.MOOD_WEATHER_MAP[h.mood] };
    });
    const cells = [], realMoods = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i)), dd = dateOf(d);
      const isToday = i === 6, k = dateKey(d);
      let rec = byDate[k];
      // 今天若暂无历史记录，用当前真实心情/天气（不是虚构过去六天）
      if (isToday && !rec) rec = { mood: state.mood, weather: state.weather };
      if (rec) {
        const mm = MOODS[rec.mood], ww = WEATHERS[rec.weather] || WEATHERS[M.MOOD_WEATHER_MAP[rec.mood]];
        realMoods.push(rec.mood);
        cells.push('<div class="dp-week-cell' + (isToday ? " today" : "") + '" style="--ac:' + mm.sky[0] + '">' +
          '<div class="dp-wc-date">' + dd.md + '<em>' + dd.wk + '</em></div>' +
          '<div class="dp-wc-mood">' + mm.label + '</div>' +
          '<div class="dp-wc-ic">' + I.svg(ww.particle, "ic") + '</div>' +
          '<div class="dp-wc-w">' + ww.label + '</div></div>');
      } else {
        cells.push('<div class="dp-week-cell dp-week-empty">' +
          '<div class="dp-wc-date">' + dd.md + '<em>' + dd.wk + '</em></div>' +
          '<div class="dp-wc-empty-ic">' + I.svg("cloud", "ic") + '</div>' +
          '<div class="dp-wc-empty-t">未记录</div></div>');
      }
    }
    const counts = {};
    Object.keys(MOODS).forEach(function (k) { counts[k] = 0; });
    realMoods.forEach(function (m) { if (counts[m] != null) counts[m]++; });
    const atlas = Object.keys(MOODS).map(function (k) {
      const ww = WEATHERS[M.MOOD_WEATHER_MAP[k]];
      return '<span class="dp-atlas-chip' + (state.mood === k ? " on" : "") + '" data-go="#/心情天气" style="--ac:' + MOODS[k].sky[0] + '">' +
        I.svg(ww.particle, "ic") + '<em>' + MOODS[k].label + '</em><b>' + counts[k] + '次</b></span>';
    }).join("");
    return '<div class="dp-week-page">' +
      '<div class="dp-week-title"><span class="pane-sub">共记下 <b>' + realMoods.length + '</b> 次心情</span></div>' +
      '<div class="dp-week-track">' + cells.join("") + '</div>' +
      '<div class="dp-atlas-title">' + I.svg("spark", "ic") + '心情天气图鉴</div>' +
      '<div class="dp-atlas">' + atlas + '</div>' +
      '</div>';
  }
  function renderDiary() {
    el("diaryPageTag").textContent = DIARY_PAGES[diaryPage];
    el("diaryPageNum").textContent = (diaryPage + 1) + " / " + DIARY_PAGES.length;
    const spread = el("diarySpread");
    spread.className = "book-spread dp-page-" + diaryPage;
    spread.innerHTML = diaryPage === 0 ? diaryCover()
      : diaryPage === 1 ? diaryLook()
      : diaryPage === 2 ? diaryGoals() : diaryWeek();
    const note = el("diaryNote");
    if (note) {
      note.value = state.diaryNote || "";
      note.addEventListener("input", function () { state.diaryNote = note.value; M.saveState(); });
    }
    spread.querySelectorAll("[data-goal-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-goal-toggle");
        state.goals.forEach(function (g) { if (g.id === id) g.done = true; });
        M.syncStars(); M.saveState(); renderStarBar(); sparkleBurst(spread); renderDiary(); M.toast("完成啦，奖励一颗小星星");
      });
    });
    const dots = el("diaryDots"); dots.innerHTML = "";
    DIARY_PAGES.forEach(function (t, i) {
      const d = document.createElement("button");
      d.type = "button"; d.className = "book-dot" + (i === diaryPage ? " on" : "");
      d.title = t; d.setAttribute("aria-label", t);
      d.addEventListener("click", function () { turnDiary(i); });
      dots.appendChild(d);
    });
    el("diaryPrev").disabled = diaryPage === 0;
    el("diaryNext").disabled = diaryPage === DIARY_PAGES.length - 1;
  }
  function turnDiary(target) {
    if (target < 0 || target >= DIARY_PAGES.length || target === diaryPage) return;
    const forward = target > diaryPage;
    diaryPage = target;
    renderDiary();
    const spread = el("diarySpread");
    void spread.offsetWidth;
    spread.classList.add(forward ? "flip-next" : "flip-prev");
    setTimeout(function () { spread.classList.remove("flip-next", "flip-prev"); }, 360);
  }

  /* ---------------- 小目标 ---------------- */
  const SAMPLE_GOALS = ["喝够八杯水", "整理书桌", "早点睡觉"];
  const GOAL_COLORS = ["g-pink", "g-blue", "g-mint", "g-lilac"];
  const STAR_SLOT_MAX = 8;
  let prevDoneCount = 0;
  function addGoalBySample(text, i) {
    state.goals.unshift({ id: String(Date.now() + i), text: text, done: false });
    M.syncStars(); M.saveState(); renderGoals(); renderStarBar(); M.toast("贴好啦，加油");
  }
  function renderGoals() {
    const done = state.goals.filter(function (g) { return g.done; }).length;
    const total = state.goals.length;
    el("goalProgress").textContent = done + " / " + total;
    const pct = total ? Math.round(done / total * 100) : 0;
    el("goalFill").style.width = pct + "%";
    // 左侧统计小贴纸
    el("goalStats").innerHTML =
      '<div class="g-stat s-all"><b>' + total + '</b><span>已贴</span></div>' +
      '<div class="g-stat s-done"><b>' + done + '</b><span>完成</span></div>' +
      '<div class="g-stat s-left"><b>' + (total - done) + '</b><span>待办</span></div>';
    const wall = el("goalWall"); wall.innerHTML = "";
    // 星光简化：单个星标 + 剩余可用星光数字，配简洁文字统计（不再排开一整排星）
    M.syncStars();
    const litTotal = state.totalLitStars, avail = state.availableStars;
    const slot = document.createElement("div");
    slot.className = "star-slot";
    slot.innerHTML = '<span class="star-slot-main"><span class="slot-star-one">' + I.svg("goal", "ic") + '</span>' +
      '<span class="star-slot-label">可用星光：<b>' + avail + '</b></span></span>' +
      '<span class="star-slot-meta">已点亮 ' + litTotal + ' · 已兑换 ' + state.unlockedItems.length + '</span>';
    wall.appendChild(slot);
    prevDoneCount = litTotal;
    // 示例贴纸常驻，可点击直接添加为正式目标
    const samples = document.createElement("div");
    samples.className = "goal-samples-row";
    SAMPLE_GOALS.forEach(function (text, i) {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "goal-sample " + GOAL_COLORS[(i + 1) % 4] + " tilt-" + ((i + 1) % 4);
      s.innerHTML = '<span class="gs-plus" data-ic="plus"></span><span class="gs-text">' + text + '</span>';
      s.addEventListener("click", function () { addGoalBySample(text, i); });
      samples.appendChild(s);
      I.hydrate(s);
    });
    wall.appendChild(samples);
    // 正式目标贴纸
    state.goals.forEach(function (g, idx) {
      const card = document.createElement("div");
      card.className = "goal-note " + GOAL_COLORS[idx % 4] + (g.done ? " done" : "") + " tilt-" + (idx % 4);
      const cb = document.createElement("button");
      cb.type = "button"; cb.className = "gn-check"; cb.setAttribute("aria-label", "完成标记");
      cb.innerHTML = I.svg(g.done ? "check" : "plus", "ic");
      cb.addEventListener("click", function () {
        if (g.done && !M.canRevokeDone()) {
          M.toast("这颗星已用于兑换衣橱，再完成1个目标补足后才能取消");
          return;
        }
        g.done = !g.done;
        M.syncStars();
        if (g.done) { addDiary("完成小目标：" + g.text); M.toast("好棒！点亮一颗小星光"); }
        M.saveState(); renderGoals(); renderStarBar();
      });
      const tx = document.createElement("span"); tx.className = "gn-text"; tx.textContent = g.text;
      const del = document.createElement("button"); del.type = "button"; del.className = "gn-del";
      del.innerHTML = I.svg("trash", "ic"); del.setAttribute("aria-label", "删除");
      del.addEventListener("click", function () {
        askConfirm("要撕掉「" + g.text + "」这张贴纸吗？", function () {
          if (g.done && !M.canRevokeDone()) {
            M.toast("这颗星已用于兑换衣橱，再完成1个目标补足后才能取消");
            return;
          }
          state.goals = state.goals.filter(function (x) { return x.id !== g.id; });
          M.syncStars(); M.saveState(); renderGoals(); renderStarBar(); M.toast("贴纸已收好");
        });
      });
      card.appendChild(cb); card.appendChild(tx); card.appendChild(del);
      wall.appendChild(card);
    });
    if (!total) {
      const deco = document.createElement("div");
      deco.className = "goal-wall-deco";
      deco.innerHTML = '<span class="gwd-fig" data-ic="goal"></span><b>把今天的小愿望贴上来</b>' +
        '<span>点上面的示例贴纸，或在左侧写下一个小目标；完成一张就点亮一颗小星光</span>';
      wall.appendChild(deco);
      I.hydrate(deco);
    }
  }
  function addGoal() {
    const inp = el("goalInput"), text = inp.value.trim();
    if (!text) { M.toast("先写点什么吧"); return; }
    state.goals.unshift({ id: String(Date.now()), text: text, done: false });
    inp.value = ""; M.syncStars(); M.saveState(); renderGoals(); renderStarBar(); sparkleBurst(el("goalWall"));
  }
  function askConfirm(text, cb) {
    el("confirmText").textContent = text;
    confirmCb = cb;
    el("confirmMask").classList.add("show");
    el("confirmMask").setAttribute("aria-hidden", "false");
  }
  function closeConfirm() {
    el("confirmMask").classList.remove("show");
    el("confirmMask").setAttribute("aria-hidden", "true");
    confirmCb = null;
  }
  function addDiary(text) {
    const d = new Date();
    state.diaries.unshift({ text: text, date: (d.getMonth() + 1) + "月" + d.getDate() + "日" });
    state.diaries = state.diaries.slice(0, M.MAX_DIARY);
    M.saveState();
    if (currentRoute === "#/日记本") renderDiary();
  }

  /* ---------------- 小屋近况 ---------------- */
  const AMBIENCE = { sunny: "暖洋洋", cloudy: "微风轻", rainy: "滴滴答", foggy: "雾蒙蒙", sunset: "红彤彤", snowy: "静悄悄" };
  function updateDiagnostics() {
    el("dWeather").textContent = WEATHERS[state.weather].label;
    el("dParticles").textContent = AMBIENCE[state.weather] || "暖洋洋";
    el("dLayers").textContent = Object.keys(CAT_LABELS).map(function (c) { return M.findCloth(c, state.outfit[c]).name; }).slice(0, 2).join(" · ");
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEvents() {
    window.addEventListener("hashchange", function () {
      applyRoute(normalizeHash(), true);
    });
    el("backBtn").addEventListener("click", function () { go(M.DEFAULT_ROUTE); });
    document.addEventListener("click", function (e) {
      const goEl = e.target.closest("[data-go]");
      if (goEl) { go(goEl.getAttribute("data-go")); return; }
      const actEl = e.target.closest("[data-act]");
      if (actEl) {
        const a = actEl.getAttribute("data-act");
        if (a === "chat") { M.toast(["伸个懒腰", "今天也很棒呀", "要不要吃点心？", "抱抱你"][Math.floor(Math.random() * 4)]); sparkleBurst(actEl); }
        return;
      }
      // 点击人物弹气泡
      const fig = e.target.closest("#wardrobeFigure, #moodFigure");
      if (fig) {
        const text = ["嘿嘿", "今天好看吗？", "陪我玩一会儿吧", "心情很不错哦"][Math.floor(Math.random() * 4)];
        F.setBubble(fig, text, 160, 34);
        clearTimeout(bubbleTimer);
        bubbleTimer = setTimeout(function () { F.setBubble(fig, ""); }, 1500);
      }
    });
    // 小屋设置
    function closeSettings() {
      el("diagPanel").classList.remove("show");
      el("diagPanel").setAttribute("aria-hidden", "true");
    }
    el("diagBtn").addEventListener("click", function () {
      const p = el("diagPanel"), on = p.classList.toggle("show");
      p.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) updateDiagnostics();
    });
    el("diagClose").addEventListener("click", function () {
      el("diagPanel").classList.remove("show"); el("diagPanel").setAttribute("aria-hidden", "true");
    });
    el("clearDataBtn").addEventListener("click", function () {
      askConfirm("要清空小屋的所有记录吗？星光、穿搭与日记都会回到初始状态。", function () {
        try {
          localStorage.removeItem(M.STORAGE_KEY);
          ["mood-wardrobe-state-v3", "mood-wardrobe-state-v2", "mood-wardrobe-state-v1"].forEach(function (k) { localStorage.removeItem(k); });
        } catch (e) {}
        location.hash = M.DEFAULT_ROUTE;
        location.reload();
      });
    });
    // 换装操作
    el("randomBtn").addEventListener("click", function () {
      Object.keys(CLOTHES).forEach(function (cat) {
        const a = CLOTHES[cat].filter(M.isUnlocked);
        state.outfit[cat] = a[Math.floor(Math.random() * a.length)].id;
      });
      M.saveState(); renderWardrobe();
      F.mount(el("wardrobeFigure"), state.outfit, state.mood, state.pose);
      F.bounce(el("wardrobeFigure"), el("fittingStage"), true);
      F.setBubble(el("wardrobeFigure"), "叮！全新搭配", 160, 34);
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { F.setBubble(el("wardrobeFigure"), ""); }, 1700);
      sparkleBurst(el("fittingStage"));
    });
    el("resetBtn").addEventListener("click", function () {
      state.outfit = Object.assign({}, M.DEFAULT_OUTFIT); M.saveState(); renderWardrobe();
      F.mount(el("wardrobeFigure"), state.outfit, state.mood, state.pose);
      F.bounce(el("wardrobeFigure"), el("fittingStage"), true);
      F.setBubble(el("wardrobeFigure"), "回到初始搭配", 160, 34);
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(function () { F.setBubble(el("wardrobeFigure"), ""); }, 1700);
    });
    el("recordBtn").addEventListener("click", function () {
      const names = Object.keys(CAT_LABELS).map(function (c) { return M.findCloth(c, state.outfit[c]).name; }).join(" + ");
      addDiary("今日穿搭：" + names);
      sparkleBurst(el("fittingStage"));
      M.toast("穿搭记进日记啦");
    });
    // 日记翻页
    el("diaryPrev").addEventListener("click", function () { turnDiary(diaryPage - 1); });
    el("diaryNext").addEventListener("click", function () { turnDiary(diaryPage + 1); });
    // 小目标
    el("goalAdd").addEventListener("click", addGoal);
    el("goalInput").addEventListener("keydown", function (e) { if (e.key === "Enter") addGoal(); });
    el("confirmNo").addEventListener("click", closeConfirm);
    el("confirmYes").addEventListener("click", function () { if (confirmCb) confirmCb(); closeConfirm(); });
    el("confirmMask").addEventListener("click", function (e) { if (e.target === el("confirmMask")) closeConfirm(); });
    el("unlockMask").addEventListener("click", function (e) { if (e.target === el("unlockMask")) closeUnlock(); });
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    M.loadState();
    prevDoneCount = state.totalLitStars;
    I.hydrate(document);
    bindEvents();
    renderStarBar();
    initFx();
    const decor = el("fittingDecor");
    if (decor) decor.innerHTML = R.fittingRoom(0);
    const start = normalizeHash();
    applyRoute(start, false);
    requestAnimationFrame(loop);
    setInterval(function () {
      roomTick += 100;
      if (currentRoute === "#/首页") {
        R.render("mainScene", state.mood, state.weather, state.outfit, roomTick / 1000, state.pose);
      }
    }, 600);
    // 待机随机小动作：每隔几秒切换一次自然姿态，附带轻微弹跳
    setInterval(function () {
      const host = currentRoute === "#/换装间" ? el("wardrobeFigure")
        : currentRoute === "#/心情天气" ? el("moodFigure") : null;
      if (!host) return;
      const next = F.POSES[Math.floor(Math.random() * F.POSES.length)];
      if (currentRoute === "#/换装间") state.pose = next;
      F.setPose(host, state.outfit, state.mood, currentRoute === "#/心情天气" ? "wave" : next);
      if (currentRoute === "#/换装间") renderPoseTabs();
    }, 5200);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
  return { sparkleBurst: sparkleBurst, go: go };
})();
