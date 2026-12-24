/* 分层 SVG 房间场景：单个固定卧室主房间（横屏 1280×580），含热点与窗外天气 */
window.MWRooms = (function () {
  "use strict";
  let INK = "#5D4652"; /* 统一暖梅子棕细线 */
  const OLD_INK = "#4A2533"; /* 天气场景保持原描边不变 */
  let SCENE_MODE = false;
  const W = 1280, H = 580, FY = 418;

  function autoInk(fill) {
    if (!fill || fill[0] !== "#") return INK;
    const m = /^#([0-9a-f]{6})$/i.exec(fill);
    if (!m) return INK;
    const n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (r * .299 + g * .587 + b * .114 > 234) return "#D8C4CC";
    const k = 0.8;
    return "#" + [Math.round(r * k), Math.round(g * k), Math.round(b * k)].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
  }
  function edge(fill) { return SCENE_MODE ? OLD_INK : autoInk(fill); }
  function swOf(sw) { return sw == null ? (SCENE_MODE ? 2.4 : 1.3) : sw; }
  function strokeAttr(fill, sw, extra) {
    if (extra && /\bstroke=/.test(extra)) return "";
    return sw === 0 ? 'stroke="none"' : 'stroke="' + edge(fill) + '" stroke-width="' + swOf(sw) + '"';
  }
  function rect(x, y, w, h, r, fill, sw, extra) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 0) +
      '" fill="' + fill + '" ' + strokeAttr(fill, sw, extra) + ' stroke-linejoin="round"' + (extra || "") + '/>';
  }
  function path(d, fill, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || "none") + '" ' + strokeAttr(fill, sw, extra) +
      ' stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + '/>';
  }
  function ell(cx, cy, rx, ry, fill, sw, extra) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
      '" fill="' + (fill || "none") + '" ' + strokeAttr(fill, sw, extra) + (extra || "") + '/>';
  }
  function line(x1, y1, x2, y2, c, sw, extra) {
    return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" fill="none" stroke="' + (c || (SCENE_MODE ? OLD_INK : INK)) +
      '" stroke-width="' + (sw || (SCENE_MODE ? 2 : 1.8)) + '" stroke-linecap="round"' + (extra || "") + '/>';
  }
  function txt(x, y, s, size, fill, extra) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (size || 16) +
      '" font-weight="800" fill="' + (fill || INK) + '" font-family="ZCOOL KuaiLe,ZCOOLKuaiLe,YouYuan,幼圆,STHupo,Comic Sans MS,cursive,sans-serif"' + (extra || "") + '>' + s + '</text>';
  }
  function shadow(cx, cy, rx, ry, a) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="rgba(93,70,82,' + (a || .14) + ')" stroke="none"/>';
  }
  // 小图标路径（24×24，统一手绘圆润风，不用裸 emoji）
  const HOT_PATHS = {
    weather:  '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7"/>',
    wardrobe: '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M12 3.5v17"/><path d="M9.5 11v2M14.5 11v2"/>',
    diary:    '<path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5Z"/><path d="M9 8.5h6M9 11h4"/>',
    goal:     '<path d="M12 3.5 14.4 8.5l5.5.8-4 3.9.9 5.5-4.8-2.5-4.8 2.5.9-5.5-4-3.9 5.5-.8L12 3.5Z"/>',
    house:    '<path d="M3 11.2 12 4l9 7.2"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    spark:    '<path d="M12 3 14 9.5 20.5 12 14 14.5 12 21 10 14.5 3.5 12 10 9.5 12 3Z"/>'
  };
  const HOT_ICON = { "看天气": "weather", "换装": "wardrobe", "写日记": "diary", "小目标": "goal" };
  // 可点击热点：家具本身可点 + 轻微呼吸光晕 + 角落小图标纸签 + hover 小提示气泡
  // noPin=true 时不渲染悬浮小纸签与气泡（用于顶部已有标题的白板，避免重复标签）
  function hot(x, y, w, h, label, go, tagX, tagY, noPin) {
    const icon = HOT_ICON[label] || "spark";
    const px = tagX == null ? x + w - 36 : tagX;
    const py = tagY == null ? y + 10 : tagY;
    const pw = 30, ph = 30;
    const bw = label.length * 13 + 22, bh = 26;
    const bx = Math.min(Math.max(px + pw / 2 - bw / 2, 6), W - bw - 6);
    const by = Math.max(py - bh - 10, 4);
    const pin = noPin ? "" :
      '<g class="hot-pin" pointer-events="none">' +
        '<rect class="hot-pin-bg" x="' + px + '" y="' + py + '" width="' + pw + '" height="' + ph + '" rx="10"/>' +
        '<g transform="translate(' + (px + 5) + ',' + (py + 5) + ') scale(.83)" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + HOT_PATHS[icon] + '</g>' +
      '</g>';
    const bubble = noPin ? "" :
      '<g class="hot-bubble" pointer-events="none">' +
        '<rect x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="13"/>' +
        '<path class="hot-bubble-tail" d="M' + (px + pw / 2) + ' ' + (by + bh) + ' l-5 6 10 0 Z"/>' +
        txt(bx + bw / 2, by + 17.5, label, 12.5, INK) +
      '</g>';
    return '<g class="hotspot" data-label="' + label + '"' + (go ? ' data-go="' + go + '"' : '') + '>' +
      '<rect class="hot-hit" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16"/>' +
      '<rect class="hot-glow" x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="14"/>' +
      pin + bubble + '</g>';
  }

  /* ---------------- 通用组件 ---------------- */
  function wallPaper(wall, stripe) {
    let s = rect(0, 0, W, H, 0, wall, 0);
    for (let x = 0; x < W; x += 72) s += rect(x, 0, 16, FY - 10, 0, stripe, 0);
    s += rect(0, FY - 12, W, 12, 0, "#FDF0F4", 0);
    s += line(0, FY - 12, W, FY - 12, INK, 1.6, 'opacity=".25"');
    return s;
  }
  function floor(c) {
    let s = rect(0, FY, W, H - FY, 0, c, 0);
    s += line(0, FY, W, FY, INK, 2, 'opacity=".32"');
    for (let x = -50; x < W + 70; x += 120) s += line(x, FY, x - 50, H, INK, 1.4, 'opacity=".14"');
    return s;
  }
  function skyWindow(x, y, w, h, mood, weather, opts) {
    const sky = window.MW.MOODS[mood].sky;
    let s = '<defs><linearGradient id="mwSky-' + opts.id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + sky[0] + '"/><stop offset="1" stop-color="' + sky[1] + '"/></linearGradient>' +
      '<clipPath id="mwClip-' + opts.id + '"><rect x="' + (x + 12) + '" y="' + (y + 12) + '" width="' + (w - 24) + '" height="' + (h - 24) + '" rx="10"/></clipPath></defs>';
    s += rect(x, y, w, h, 16, "#FFF9F5", 0, 'stroke="#E6C9B8" stroke-width="1.6"');
    s += '<g clip-path="url(#mwClip-' + opts.id + ')">';
    s += rect(x + 12, y + 12, w - 24, h - 24, 10, "url(#mwSky-" + opts.id + ")", 0);
    if (weather === "sunny" || weather === "sunset") {
      s += ell(x + w * 0.72, y + h * 0.3, Math.min(w, h) * 0.12, Math.min(w, h) * 0.12, "#F7E5B0", 2);
      if (weather === "sunset") s += ell(x + w * 0.72, y + h * 0.35, Math.min(w, h) * 0.16, Math.min(w, h) * 0.06, "#F5B9AA", 0, 'opacity=".45"');
    }
    if (weather !== "rainy" && weather !== "foggy") {
      s += '<g opacity=".85">' + ell(x + w * 0.3 - 16, y + h * 0.3, 15, 13, "#FFFFFF", 0) +
        ell(x + w * 0.3, y + h * 0.28, 21, 16, "#FFFFFF", 0) +
        ell(x + w * 0.3 + 18, y + h * 0.3, 15, 13, "#FFFFFF", 0) + '</g>';
    }
    if (weather === "rainy") {
      for (let i = 0; i < 14; i++) {
        const rx = x + 24 + ((i * 47) % (w - 48)), ry = y + 30 + ((i * 61) % (h - 60));
        s += line(rx, ry, rx - 6, ry + 16, "#628BB0", 2.4, 'opacity=".75"');
      }
    } else if (weather === "snowy") {
      for (let i = 0; i < 16; i++) s += ell(x + 24 + ((i * 53) % (w - 48)), y + 26 + ((i * 67) % (h - 52)), 3.8, 3.8, "#FFFFFF", 0);
    } else if (weather === "foggy") {
      s += rect(x + 12, y + 12, w - 24, h - 24, 0, "rgba(255,255,255,.2)", 0);
      for (let i = 0; i < 3; i++) s += ell(x + w * 0.5, y + h * (0.35 + i * 0.2), w * 0.5, 10, "rgba(255,255,255,.45)", 0);
    }
    s += '</g>';
    s += rect(x + 12, y + 12, w - 24, h - 24, 10, "none", 0, 'stroke="#E6C9B8" stroke-width="1.4"');
    return s;
  }
  function rug(cx, cy, rx, ry, c) {
    return ell(cx, cy, rx, ry, c, 1.3) + ell(cx, cy, rx * 0.72, ry * 0.68, "none", 0, 'stroke="#B8D9D0" stroke-width="1.1" opacity=".55"');
  }
  function plant(x, y, s, t) {
    let o = path('M' + (x - 16 * s) + ' ' + y + ' L' + (x + 16 * s) + ' ' + y + ' L' + (x + 11 * s) + ' ' + (y + 26 * s) + ' L' + (x - 11 * s) + ' ' + (y + 26 * s) + ' Z', "#F5B9AA", 1.3);
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.3 + Math.sin((t || 0) * 1.4) * 0.03;
      o += '<g transform="translate(' + x + ',' + y + ') rotate(' + (a * 180 / Math.PI) + ')">' +
        path('M0 0 C' + (-12 * s) + ' ' + (-26 * s) + ' 0 ' + (-52 * s) + ' 0 ' + (-52 * s) + ' C' + (12 * s) + ' ' + (-26 * s) + ' 0 0 0 0 Z', i % 2 === 0 ? "#5F9E91" : "#A8DFD2", 1.2) + '</g>';
    }
    return o;
  }
  function starShape(cx, cy, r) {
    return 'M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * .22) + ' ' + (cy - r * .22) + ' ' + (cx + r) + ' ' + cy +
      ' Q' + (cx + r * .22) + ' ' + (cy + r * .22) + ' ' + cx + ' ' + (cy + r) +
      ' Q' + (cx - r * .22) + ' ' + (cy + r * .22) + ' ' + (cx - r) + ' ' + cy +
      ' Q' + (cx - r * .22) + ' ' + (cy - r * .22) + ' ' + cx + ' ' + (cy - r) + ' Z';
  }
  function starLights(x1, y1, x2, y2, n, t) {
    let s = path('M' + x1 + ' ' + y1 + ' Q' + ((x1 + x2) / 2) + ' ' + ((y1 + y2) / 2 + 46) + ' ' + x2 + ' ' + y2, "none", 1.6, 'opacity=".4"');
    for (let i = 1; i < n; i++) {
      const p = i / n, x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p + Math.sin(p * Math.PI) * 34;
      const glow = 0.72 + 0.28 * Math.sin((t || 0) * 2 + i);
      s += '<g opacity="' + glow.toFixed(2) + '">' + path(starShape(x, y, 9), i % 2 ? "#F7E5B0" : "#E887A1", 1.5) + '</g>';
    }
    return s;
  }
  /* 墙面挂画：奶油底 + 淡蓝天空 + 白云 + 奶黄小太阳 + 浅薄荷/丁香小山 + 浅粉小花 */
  function wallFrame(x, y, w, h) {
    let s = rect(x, y, w, h, 8, "#FFF9F5", 1.6) + rect(x + 8, y + 8, w - 16, h - 16, 5, "#E6F2FC", 0);
    const sx = x + w * 0.74, sy = y + h * 0.3;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      s += line(sx + Math.cos(a) * 16, sy + Math.sin(a) * 16, sx + Math.cos(a) * 21, sy + Math.sin(a) * 21, "#BBA167", 1.2);
    }
    s += ell(sx, sy, 12, 12, "#F7E5B0", 1.2);
    s += ell(x + w * 0.3, y + h * 0.34, 11, 9, "#FFFFFF", 0) +
         ell(x + w * 0.3 + 12, y + h * 0.3, 14, 11, "#FFFFFF", 0) +
         ell(x + w * 0.3 + 25, y + h * 0.34, 10, 9, "#FFFFFF", 0);
    s += path('M' + (x + 8) + ' ' + (y + h - 8) + ' Q' + (x + w * 0.34) + ' ' + (y + h * 0.56) + ' ' + (x + w * 0.64) + ' ' + (y + h - 8) + ' Z', "#A8DFD2", 1.2);
    s += path('M' + (x + w * 0.44) + ' ' + (y + h - 8) + ' Q' + (x + w * 0.72) + ' ' + (y + h * 0.64) + ' ' + (x + w - 8) + ' ' + (y + h - 8) + ' Z', "#C8BEF0", 1.2);
    const fx = x + w * 0.24, fy = y + h * 0.8;
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; s += ell(fx + Math.cos(a) * 4.5, fy + Math.sin(a) * 4.5, 3, 3, "#E887A1", 0); }
    s += ell(fx, fy, 2.4, 2.4, "#F7E5B0", 0);
    return s;
  }
  function figureInRoom(outfit, mood, x, y, scale, pose) {
    const F = window.MWFigure;
    // 人物层位于所有背景/家具/热点虚线之上；pointer-events=none 让点击穿透到下方热点，保证热区仍可正常进入
    return '<g class="mw-room-figure" pointer-events="none" transform="translate(' + x + ',' + y + ') scale(' + scale + ')">' +
      '<ellipse class="mw-ground-shadow" cx="160" cy="' + (F.SHOE_BOTTOM_Y + F.SHADOW_DY) +
        '" rx="' + F.SHADOW_RX + '" ry="' + F.SHADOW_RY + '" fill="url(#mwRoomSh)"/>' +
      F.innerMarkup(outfit, mood, pose) + '</g>';
  }
  function weatherTint(weather) {
    return rect(0, 0, W, H, 0, window.MW.WEATHERS[weather].tint, 0, 'pointer-events="none"');
  }
  // 人物站姿：viewBox 320×460，中心 x=160；脚底约 y=420
  const FIG = { scale: 0.92, x: 496, y: 142 }; // 脚底 142+420*0.92≈528，头顶约 170

  /* ---------------- 首页：房间全景入口（透视 + 前后遮挡 + 投影 + 贴纸热点） ---------------- */
  function mainScene(mood, weather, outfit, t, pose) {
    let s = wallPaper("#F8DCE5", "rgba(255,255,255,.34)") + floor("#F2D9C6");
    // 墙面柔和立体渐变与踢脚线投影
    s += '<defs><linearGradient id="mwWallShade" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity=".26"/><stop offset="1" stop-color="#E887A1" stop-opacity=".14"/></linearGradient></defs>';
    s += rect(0, 0, W, FY - 12, 0, "url(#mwWallShade)", 0);
    s += rect(0, FY - 12, W, 10, 0, "rgba(93,70,82,.08)", 0);
    s += starLights(50, 28, 1230, 38, 9, t);

    // 大窗（→ 心情天气）+ 窗台与窗影
    s += rect(74, 86, 282, 218, 18, "#F8DCE5", 0, 'opacity=".5"');
    s += skyWindow(90, 92, 250, 200, mood, weather, { id: "main" });
    s += rect(84, 290, 262, 16, 6, "#FDF0F4", 1.4);
    s += shadow(215, 316, 140, 12, .14);
    // 窗帘：窗框外侧的布料，顶部窗帘杆 + 挂环，左右两片向外拉开带波浪褶皱
    s += line(54, 74, 376, 74, "#E6C9B8", 6);
    s += line(54, 72, 376, 72, "rgba(255,255,255,.55)", 1.6);
    s += ell(54, 74, 7, 7, "#F7E5B0", 1.2) + ell(376, 74, 7, 7, "#F7E5B0", 1.2);
    // 左片（向外拉开 + 波浪下摆 + 竖向褶皱）
    s += path('M62 78 L110 78 C108 140 102 210 88 292 Q78 300 72 290 Q64 300 56 290 C58 210 58 140 62 78 Z', "#E887A1", 1.4);
    s += path('M74 82 C72 150 70 220 66 286 M92 82 C90 150 84 220 78 286', "#F8DCE5", 1.4, 'opacity=".8"');
    // 右片（对称向外拉开）
    s += path('M368 78 L320 78 C322 140 328 210 342 292 Q352 300 358 290 Q366 300 374 290 C372 210 372 140 368 78 Z', "#E887A1", 1.4);
    s += path('M356 82 C358 150 360 220 364 286 M338 82 C340 150 346 220 352 286', "#F8DCE5", 1.4, 'opacity=".8"');
    // 挂环（压在布料顶边，浅木柔线）
    [64, 78, 92, 106, 324, 338, 352, 366].forEach(function (rx) {
      s += ell(rx, 74, 4.5, 5.5, "none", 0, 'stroke="#E6C9B8" stroke-width="1.3"');
    });

    // 挂画（带投影）
    s += shadow(476, 246, 82, 9, .12);
    s += wallFrame(400, 116, 152, 126);

    // 目标墙（→ 小目标）软木板 + 顶部小挂旗标签 + 柔和统一小贴纸
    // 上移并略微缩小、右移，减少被人物头遮挡的面积；顶部小挂旗为唯一标题入口
    s += shadow(766, 236, 82, 9, .12);
    s += rect(686, 96, 160, 138, 12, "#F8DCE5", 1.5);
    s += rect(694, 104, 144, 122, 8, "#FFF9F5", 1.3);
    // 顶部小挂旗（抬高到板顶上方，暖梅子棕小字，人物站前面不遮挡）
    s += line(712, 78, 820, 78, "#E6C9B8", 1.6);
    s += path('M724 80 L808 80 L808 104 L766 112 L724 104 Z', "#FFF9F5", 1.3);
    s += path('M724 80 L732 80 L732 102 L724 104 Z', "#F8DCE5", 0);
    s += path('M800 80 L808 80 L808 104 L800 102 Z', "#E4F5F1", 0);
    s += txt(766, 98, "小目标", 14, "#5D4652");
    [[732, 160, "#F8DCE5"], [800, 160, "#E4F5F1"],
     [732, 200, "#FFF9F5"], [800, 200, "#F8DCE5"]].forEach(function (c) {
      s += rect(c[0] - 22, c[1] - 13, 44, 26, 6, c[2], 1.3);
      s += path('M' + (c[0] - 8) + ' ' + c[1] + ' l4 4 8 -9', "none", 0, 'stroke="#B65F78" stroke-width="1.8"');
    });

    // 衣柜（→ 换装间）奶油白/浅粉柜体 + 同色系柔线 + 落地投影 + 中缝对称把手/镜子/挂衣
    s += shadow(1075, 412, 132, 16, .16);
    s += path('M960 76 L984 56 L1214 56 L1190 76 Z', "#F8DCE5", 1.4);
    s += path('M1190 76 L1214 56 L1214 386 L1190 406 Z', "#F8DCE5", 1.4);
    s += rect(960, 76, 230, 330, 12, "#FFF9F5", 1.5);
    s += rect(978, 94, 94, 294, 10, "#FDF0F4", 1.3) + rect(1078, 94, 94, 294, 10, "#FDF0F4", 1.3);
    s += ell(1025, 190, 30, 52, "#EAF6FF", 1.3);
    s += path('M1008 214 L1038 164', "rgba(255,255,255,.75)", 5, 'opacity=".7"');
    s += line(1090, 144, 1160, 144, "#E6C9B8", 1.6);
    s += path('M1098 146 L1118 146 L1122 196 Q1108 202 1094 196 Z', "#E887A1", 1.2);
    s += path('M1130 146 L1150 146 L1154 196 Q1140 202 1126 196 Z', "#B3D6F5", 1.2);
    s += rect(1056, 224, 6, 30, 3, "#E887A1", 1.2) + rect(1088, 224, 6, 30, 3, "#E887A1", 1.2);
    s += path('M966 76 Q1075 46 1184 76', "#F8DCE5", 1.3);

    // 书桌（→ 日记本）桌面透视 + 桌腿投影 + 本子与台灯
    s += shadow(490, 444, 112, 12, .16);
    s += path('M390 356 L406 344 L606 344 L590 356 Z', "#FFF9F5", 1.3);
    s += rect(390, 356, 200, 18, 6, "#FDF0F4", 1.4);
    s += rect(408, 374, 12, 66, 3, "#E6C9B8", 1.3) + rect(560, 374, 12, 66, 3, "#E6C9B8", 1.3);
    s += '<g transform="translate(480,348)">' + path('M-36 0 L0 -6 L36 0 L32 16 L0 12 L-32 16 Z', "#FFFFFF", 1.3) + line(0, -6, 0, 12, "#E6C9B8", 1) + '</g>';
    s += rect(546, 312, 10, 44, 2, "#B3D6F5", 1.3) + path('M528 314 Q551 288 574 314 Z', "#E887A1", 1.3);

    // 家具热点（含虚线呼吸光晕与纸签）必须画在人物图层下方，禁止虚线穿过人物头发/额头
    // 「小目标」白板顶部已有小挂旗标题，noPin=true 去掉右侧重复悬浮小标签，只保留一个入口
    s += hot(90, 92, 250, 200, "看天气", "#/心情天气", 302, 100);
    s += hot(960, 76, 230, 330, "换装", "#/换装间", 1154, 86);
    s += hot(390, 336, 200, 110, "写日记", "#/日记本", 398, 412);
    s += hot(686, 96, 160, 138, "小目标", "#/小目标", null, null, true);

    // 地毯（前景）+ 落地阴影 + 人物（最上层，盖住白板与所有虚线）+ 盆栽
    s += shadow(640, 566, 226, 18, .1);
    s += rug(640, 522, 230, 42, "#E4F5F1");
    s += figureInRoom(outfit, mood, FIG.x, FIG.y, FIG.scale, pose || statePose());
    s += plant(1190, 418, 1.15, t);
    s += stickerDefs();
    return { svg: s };
  }
  function statePose() { return (window.MW && window.MW.state && window.MW.state.pose) || "tilt"; }

  /* ---------------- 换装间试衣间布景（镜、衣架、帘、地毯、挂灯、换装台） ---------------- */
  function fittingRoom(t) {
    const fw = 700, fh = 660;
    let s = '<svg class="fit-room-svg" viewBox="0 0 ' + fw + ' ' + fh + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    s += '<defs>' +
      '<linearGradient id="mwFitWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDF0F4"/><stop offset="1" stop-color="#F8DCE5"/></linearGradient>' +
      '<linearGradient id="mwMirror" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#E6F2FC"/><stop offset="1" stop-color="#FDF0F4"/></linearGradient>' +
      '<linearGradient id="mwMirrorSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".45" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset=".55" stop-color="#FFFFFF" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="mwMirrorClip"><rect x="64" y="160" width="124" height="302" rx="62"/></clipPath>' +
      '</defs>';
    // 墙纸 + 地板
    s += rect(0, 0, fw, fh, 0, "url(#mwFitWall)", 0);
    for (let x = 0; x < fw; x += 64) s += rect(x, 0, 12, 470, 0, "rgba(255,255,255,.34)", 0);
    s += rect(0, 470, fw, fh - 470, 0, "#F4DFD0", 0);
    s += line(0, 470, fw, 470, INK, 2, 'opacity=".3"');
    for (let x = -60; x < fw + 80; x += 105) s += line(x, 470, x - 50, fh, INK, 1.3, 'opacity=".13"');
    // 挂灯（顶灯串 + 偏左吊灯，避开人物头顶）
    s += starLights(40, 26, fw - 40, 32, 7, t);
    s += line(148, 0, 148, 44, INK, 2.2);
    s += path('M110 76 Q148 34 186 76 Z', "#C8BEF0", 2.4);
    s += ell(148, 78, 38, 9, "#FDF0F4", 2.2);
    s += '<circle cx="148" cy="82" r="6" fill="#F7E5B0" stroke="' + INK + '" stroke-width="1.6"/>';
    // 左侧：试衣镜（木框 + 柔和反光条 + 底座落地阴影）
    s += shadow(126, 490, 78, 12, .16);
    s += rect(52, 148, 148, 326, 74, "#F8DCE5", 2.6);
    s += rect(64, 160, 124, 302, 62, "url(#mwMirror)", 2);
    s += '<g clip-path="url(#mwMirrorClip)">' +
      '<path d="M56 300 L176 160 L206 160 L86 340 Z" fill="url(#mwMirrorSheen)" opacity=".7"/>' +
      line(78, 250, 124, 190, "rgba(255,255,255,.5)", 5, 'opacity=".6"') +
      line(72, 296, 146, 206, "rgba(255,255,255,.38)", 3, 'opacity=".55"') +
      '</g>';
    s += rect(52, 474, 148, 14, 6, "#B65F78", 2.2);
    // 右侧：正常落地衣架（底座 + 双立柱 + 挂衣横杆 + 挂钩 + 彩色小衣服/裙子）
    s += shadow(592, 492, 96, 13, .16);
    s += line(516, 484, 668, 484, INK, 4);
    s += path('M520 484 L520 492 M664 484 L664 492', INK, 3);
    s += ell(520, 494, 6, 4, "#F7E5B0", 1.8) + ell(664, 494, 6, 4, "#F7E5B0", 1.8);
    s += rect(528, 148, 7, 336, 3.5, "#E6C9B8", 2.2);
    s += rect(649, 148, 7, 336, 3.5, "#E6C9B8", 2.2);
    s += line(522, 148, 662, 148, INK, 3);
    s += ell(522, 148, 4.5, 4.5, "#F7E5B0", 1.8) + ell(662, 148, 4.5, 4.5, "#F7E5B0", 1.8);
    // 挂钩与四件简化彩色小衣服/裙子
    [
      { x: 550, c: "#E887A1", dress: true },
      { x: 580, c: "#B3D6F5", dress: false },
      { x: 610, c: "#5F9E91", dress: true },
      { x: 640, c: "#C8BEF0", dress: false }
    ].forEach(function (g) {
      const hx = g.x;
      s += path('M' + hx + ' 148 L' + hx + ' 155', INK, 1.8);
      s += path('M' + (hx - 11) + ' 165 L' + hx + ' 155 L' + (hx + 11) + ' 165 Z', "none", 1.6);
      if (g.dress) {
        s += path('M' + (hx - 11) + ' 166 L' + (hx + 11) + ' 166 L' + (hx + 7) + ' 186 L' + (hx + 18) + ' 240 Q' + hx + ' 249 ' + (hx - 18) + ' 240 L' + (hx - 7) + ' 186 Z', g.c, 1.8);
        s += line(hx - 9, 186, hx + 9, 186, "rgba(255,255,255,.65)", 1.5);
      } else {
        s += path('M' + (hx - 11) + ' 166 L' + (hx + 11) + ' 166 L' + (hx + 17) + ' 172 L' + (hx + 13) + ' 184 L' + (hx + 10) + ' 180 L' + (hx + 10) + ' 232 Q' + hx + ' 238 ' + (hx - 10) + ' 232 L' + (hx - 10) + ' 180 L' + (hx - 13) + ' 184 L' + (hx - 17) + ' 172 Z', g.c, 1.8);
      }
    });
    // 帘子在右侧垂下
    s += path('M672 92 C654 220 660 360 670 470 L700 470 L700 92 Z', "#E887A1", 2.2);
    s += path('M682 106 C668 220 672 360 680 458', "#F8DCE5", 1.8, 'opacity=".8"');
    // 换装台（矮凳）+ 地毯（带落地阴影）
    s += shadow(350, 576, 226, 20, .12);
    s += ell(350, 566, 250, 52, "#E4F5F1", 2.2) + ell(350, 566, 180, 36, "none", 1.6, 'opacity=".35"');
    s += shadow(108, 584, 48, 9, .16);
    s += ell(108, 540, 46, 14, "#FDF0F4", 2.2) + rect(74, 540, 68, 34, 8, "#C8BEF0", 2.2);
    s += rect(80, 566, 10, 22, 3, "#E6C9B8", 1.8) + rect(126, 566, 10, 22, 3, "#E6C9B8", 1.8);
    // 小盆栽（带落地阴影）
    s += shadow(640, 476, 34, 8, .14);
    s += plant(640, 470, 1.05, t);
    s += '</svg>';
    return s;
  }
  function stickerDefs() {
    return '<defs><radialGradient id="mwRoomSh" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#B65F78" stop-opacity=".24"/>' +
        '<stop offset=".58" stop-color="#B65F78" stop-opacity=".12"/>' +
        '<stop offset="1" stop-color="#B65F78" stop-opacity="0"/>' +
      '</radialGradient></defs>';
  }

  /* ---------------- 心情天气页：6 种完整天气场景（纯 SVG 绘制，无图片） ---------------- */
  const SW = 1280, SH = 540, SGY = 418;
  function wCloud(cx, cy, s, c, sw) {
    const d = 'M' + (cx - 64 * s) + ' ' + (cy + 22 * s) +
      ' C' + (cx - 78 * s) + ' ' + (cy + 2 * s) + ' ' + (cx - 58 * s) + ' ' + (cy - 24 * s) + ' ' + (cx - 36 * s) + ' ' + (cy - 18 * s) +
      ' C' + (cx - 28 * s) + ' ' + (cy - 48 * s) + ' ' + (cx + 14 * s) + ' ' + (cy - 52 * s) + ' ' + (cx + 24 * s) + ' ' + (cy - 20 * s) +
      ' C' + (cx + 50 * s) + ' ' + (cy - 30 * s) + ' ' + (cx + 72 * s) + ' ' + (cy - 4 * s) + ' ' + (cx + 60 * s) + ' ' + (cy + 22 * s) + ' Z';
    return path(d, c, sw == null ? 2.2 : sw);
  }
  function wTree(x, y, s, c, sway) {
    return rect(x - 6 * s, y - 46 * s, 12 * s, 46 * s, 4 * s, "#B57A52", 1.8) +
      ell(x + (sway || 0), y - 62 * s, 36 * s, 30 * s, c, 2);
  }
  function wPine(x, y, s, c, snow) {
    let o = rect(x - 5 * s, y - 6 * s, 10 * s, 28 * s, 3 * s, "#B57A52", 1.8);
    o += path('M' + x + ' ' + (y - 104 * s) + ' L' + (x + 36 * s) + ' ' + (y - 34 * s) + ' L' + (x - 36 * s) + ' ' + (y - 34 * s) + ' Z', c, 1.8);
    o += path('M' + x + ' ' + (y - 74 * s) + ' L' + (x + 46 * s) + ' ' + (y - 4 * s) + ' L' + (x - 46 * s) + ' ' + (y - 4 * s) + ' Z', c, 1.8);
    if (snow) {
      o += path('M' + (x - 26 * s) + ' ' + (y - 50 * s) + ' Q' + x + ' ' + (y - 40 * s) + ' ' + (x + 26 * s) + ' ' + (y - 50 * s) +
        ' L' + (x + 34 * s) + ' ' + (y - 30 * s) + ' Q' + x + ' ' + (y - 20 * s) + ' ' + (x - 34 * s) + ' ' + (y - 30 * s) + ' Z', "#FFFFFF", 0, 'opacity=".9"');
    }
    return o;
  }
  function wGrass(x, y, s, c, tilt) {
    const dx = tilt || 0;
    return path('M' + x + ' ' + y + ' Q' + (x - 8 * s + dx) + ' ' + (y - 18 * s) + ' ' + (x - 12 * s + dx * 1.4) + ' ' + (y - 24 * s) +
      ' M' + x + ' ' + y + ' Q' + (x + dx) + ' ' + (y - 22 * s) + ' ' + (x + 2 * s + dx) + ' ' + (y - 30 * s) +
      ' M' + x + ' ' + y + ' Q' + (x + 8 * s + dx) + ' ' + (y - 18 * s) + ' ' + (x + 14 * s + dx * 1.4) + ' ' + (y - 22 * s), c, 2);
  }
  function wFlower(x, y, c) {
    let o = line(x, y, x, y - 16, "#2E9E6B", 2);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      o += ell(x + Math.cos(a) * 6, y - 18 + Math.sin(a) * 6, 4.5, 4.5, c, 1);
    }
    return o + ell(x, y - 18, 3, 3, "#FFE66D", 1);
  }
  function weatherScene(weather, mood, t) {
    SCENE_MODE = true;
    const SK = {
      sunny:  ["#7ECBFF", "#DFF6FF"],
      cloudy: ["#BDD1E6", "#E9F0F7"],
      rainy:  ["#7E92B0", "#B4C4D9"],
      foggy:  ["#E4DCE8", "#F6F0F5"],
      sunset: ["#FF4FA3", "#FFA06B", "#C86BC9"],
      snowy:  ["#CBE4F7", "#F3FAFF"]
    }[weather] || ["#7ECBFF", "#DFF6FF"];
    let defs = '<defs><linearGradient id="wsSky" x1="0" y1="0" x2="0" y2="1">';
    if (weather === "sunset") {
      defs += '<stop offset="0" stop-color="' + SK[0] + '"/><stop offset=".52" stop-color="' + SK[1] + '"/><stop offset="1" stop-color="' + SK[2] + '"/>';
    } else {
      defs += '<stop offset="0" stop-color="' + SK[0] + '"/><stop offset="1" stop-color="' + SK[1] + '"/>';
    }
    defs += '</linearGradient><radialGradient id="wsSun"><stop offset="0" stop-color="#FFF4B8" stop-opacity=".95"/><stop offset="1" stop-color="#FFE66D" stop-opacity="0"/></radialGradient></defs>';
    let s = '<svg class="weather-scene-svg" viewBox="0 0 ' + SW + ' ' + SH + '" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + defs;
    s += rect(0, 0, SW, SH, 0, "url(#wsSky)", 0);
    const G = SGY;

    if (weather === "sunny") {
      // 太阳 + 光晕 + 光芒
      s += ell(1010, 112, 120, 120, "url(#wsSun)", 0);
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, r1 = 62, r2 = 84;
        s += line(1010 + Math.cos(a) * r1, 112 + Math.sin(a) * r1, 1010 + Math.cos(a) * r2, 112 + Math.sin(a) * r2, "#FFE066", 4, 'opacity=".9"');
      }
      s += ell(1010, 112, 48, 48, "#FFE66D", 2.4);
      s += ell(998, 100, 16, 12, "#FFF7C4", 0, 'opacity=".8"');
      // 远山 + 胖云
      s += path('M0 ' + (G + 12) + ' Q180 ' + (G - 96) + ' 380 ' + (G + 4) + ' Q560 ' + (G - 70) + ' 760 ' + (G + 10) + ' Q980 ' + (G - 84) + ' ' + SW + ' ' + (G + 6) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#BDEBC8", 1.6);
      s += wCloud(210, 130, 1.15, "#FFFFFF", 2) + wCloud(560, 88, .85, "#FFFFFF", 2) + wCloud(760, 178, .7, "#FFFFFF", 2);
      // 阳光草地
      s += path('M0 ' + (G + 34) + ' Q320 ' + (G + 8) + ' 640 ' + (G + 34) + ' T' + SW + ' ' + (G + 24) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#8EDB9C", 2.2);
      for (let i = 0; i < 6; i++) s += ell(90 + i * 210, 486 + (i % 2) * 18, 44, 12, "rgba(255,246,180,.55)", 0);
      s += wTree(150, G + 30, 1.3, "#5CC48A") + wTree(1140, G + 26, 1.05, "#6FD09B");
      for (let i = 0; i < 14; i++) s += wGrass(30 + i * 92, 500 + (i % 3) * 12, .9, "#4FB87A");
      [[340, 508, "#FF8FAB"], [620, 522, "#FFE066"], [900, 506, "#B79AE8"], [1080, 520, "#FF8F6B"]].forEach(function (f) { s += wFlower(f[0], f[1], f[2]); });
    } else if (weather === "cloudy") {
      // 浅蓝灰天空 + 大朵胖云
      s += path('M0 ' + (G + 8) + ' Q240 ' + (G - 66) + ' 520 ' + (G + 8) + ' Q820 ' + (G - 54) + ' ' + SW + ' ' + (G + 6) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#C4D5C6", 1.6);
      s += wCloud(200, 110, 1.8, "#FFFFFF", 2.2) + wCloud(620, 92, 1.5, "#F7FAFF", 2.2) + wCloud(1040, 140, 1.7, "#FFFFFF", 2.2) + wCloud(420, 200, 1.1, "#EEF4FB", 1.8);
      s += path('M0 ' + (G + 30) + ' Q320 ' + (G + 10) + ' 640 ' + (G + 34) + ' T' + SW + ' ' + (G + 22) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#A8CF9C", 2.2);
      s += wTree(160, G + 30, 1.2, "#6FB68B", 10) + wTree(1120, G + 28, 1.0, "#7CC29B", 12);
      for (let i = 0; i < 15; i++) s += wGrass(26 + i * 88, 496 + (i % 3) * 14, .9, "#6DAF80", 10);
    } else if (weather === "rainy") {
      // 乌云 + 雨帘 + 屋檐 + 水洼涟漪
      s += path('M0 ' + (G + 10) + ' Q300 ' + (G - 40) + ' 640 ' + (G + 8) + ' T' + SW + ' ' + (G + 4) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#9DB0C4", 1.6);
      s += wCloud(240, 92, 1.9, "#6F829E", 2.2) + wCloud(660, 74, 1.7, "#7D90AA", 2.2) + wCloud(1060, 108, 1.8, "#6F829E", 2.2);
      s += path('M0 ' + (G + 30) + ' Q320 ' + (G + 12) + ' 640 ' + (G + 32) + ' T' + SW + ' ' + (G + 24) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#94B2AC", 2.2);
      // 左侧屋檐 + 落水
      s += path('M0 150 L250 186 L250 210 L0 176 Z', "#FF8FAB", 2.4);
      s += line(0, 176, 250, 210, "#E86A92", 2);
      for (let i = 0; i < 3; i++) s += line(60 + i * 78, 192 + i * 9, 60 + i * 78, 214 + i * 9, "#8FC4F0", 2, 'opacity=".7"');
      // 水洼涟漪（避开人物正脚下 x≈1030）
      [[220, 492, 66], [520, 514, 48], [760, 502, 62]].forEach(function (p) {
        s += ell(p[0], p[1], p[2], p[2] * .24, "rgba(150,198,235,.72)", 1.8);
        s += ell(p[0], p[1], p[2] * .6, p[2] * .14, "none", 1.4, 'opacity=".65"');
      });
      // 斜雨帘
      for (let i = 0; i < 46; i++) {
        const rx = (i * 83 + 17) % (SW + 60) - 20, ry = 150 + ((i * 137) % 330);
        s += line(rx, ry, rx - 12, ry + 26, "rgba(232,244,255,.72)", 2.2);
      }
    } else if (weather === "foggy") {
      // 层叠柔雾 + 朦胧树影 + 路灯
      s += path('M0 ' + (G + 8) + ' Q320 ' + (G - 28) + ' 640 ' + (G + 8) + ' T' + SW + ' ' + (G + 4) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#DAD2DD", 1.6);
      s += '<g opacity=".35">' + wTree(170, G + 14, 1.3, "#AFA3BC") + wTree(430, G + 10, 1.0, "#AFA3BC") + wTree(1100, G + 12, 1.2, "#AFA3BC") + '</g>';
      s += path('M0 ' + (G + 26) + ' Q320 ' + (G + 10) + ' 640 ' + (G + 28) + ' T' + SW + ' ' + (G + 20) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#CDC2CF", 2);
      // 路灯 + 暖光
      s += rect(1140, 226, 8, 224, 4, "#8A6880", 2);
      s += path('M1144 228 Q1144 204 1116 204 L1104 204', "none", 3);
      s += ell(1100, 214, 18, 10, "#FFE66D", 2) + ell(1100, 226, 54, 46, "rgba(255,230,109,.34)", 0);
      // 层叠柔雾
      for (let i = 0; i < 6; i++) {
        s += ell(160 + i * 220, 220 + (i % 3) * 76, 260, 32, "rgba(255,255,255," + (0.32 + (i % 2) * .12) + ")", 0);
      }
      s += rect(0, 360, SW, 120, 0, "rgba(255,255,255,.22)", 0);
    } else if (weather === "sunset") {
      // 落日剪影 + 云霞光带 + 山影
      s += ell(620, 396, 160, 160, "rgba(255,224,120,.42)", 0);
      s += path('M540 418 A80 80 0 0 1 700 418 Z', "#FFE066", 2.2);
      for (let i = 0; i < 5; i++) s += rect(120 + (i % 2) * 90, 150 + i * 44, 900 - i * 80, 12, 8, "rgba(255,214,150," + (.22 + i * .05) + ")", 0);
      s += wCloud(260, 120, 1.3, "rgba(255,196,196,.72)", 1.6) + wCloud(980, 150, 1.1, "rgba(255,170,190,.65)", 1.6);
      s += path('M0 ' + (G + 6) + ' Q220 ' + (G - 70) + ' 460 ' + (G + 8) + ' Q760 ' + (G - 56) + ' 1020 ' + (G + 6) + ' Q1160 ' + (G - 30) + ' ' + SW + ' ' + (G + 4) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#7E4B8C", 2);
      s += path('M0 ' + (G + 32) + ' Q320 ' + (G + 12) + ' 640 ' + (G + 34) + ' T' + SW + ' ' + (G + 24) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#5E356B", 2);
      [[300, 124, 12], [340, 140, 9], [900, 112, 11]].forEach(function (b) { s += path('M' + (b[0] - b[2]) + ' ' + b[1] + ' Q' + b[0] + ' ' + (b[1] - b[2] * .6) + ' ' + (b[0] + b[2]) + ' ' + b[1], "none", 2); });
    } else { /* snowy */
      // 雪地 + 雪松 + 小屋暖光 + 雪堆
      s += path('M0 ' + (G + 4) + ' Q240 ' + (G - 54) + ' 520 ' + (G + 8) + ' Q820 ' + (G - 46) + ' ' + SW + ' ' + (G + 6) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#E4F0FB", 1.6);
      s += wCloud(200, 110, 1.3, "#FFFFFF", 1.8) + wCloud(900, 92, 1.1, "#FFFFFF", 1.8);
      s += wPine(150, G + 30, 1.15, "#4EA88B", true) + wPine(300, G + 20, .85, "#5CB89B", true) + wPine(1160, G + 26, 1.1, "#4EA88B", true);
      // 小屋
      s += shadow(1040, G + 30, 70, 12, .12);
      s += rect(990, G - 46, 100, 76, 6, "#FFF3E6", 2.2);
      s += path('M976 ' + (G - 46) + ' L1040 ' + (G - 96) + ' L1104 ' + (G - 46) + ' Z', "#FF8FAB", 2.2);
      s += path('M976 ' + (G - 46) + ' Q1010 ' + (G - 56) + ' 1040 ' + (G - 96) + ' Q1074 ' + (G - 56) + ' 1104 ' + (G - 46) + ' Q1040 ' + (G - 40) + ' 976 ' + (G - 46) + ' Z', "#FFFFFF", 1.8);
      s += rect(1024, G - 14, 30, 30, 4, "#FFE066", 2) + line(1039, G - 14, 1039, G + 16, INK, 1.4);
      // 雪地前景 + 雪堆
      s += path('M0 ' + (G + 32) + ' Q320 ' + (G + 10) + ' 640 ' + (G + 34) + ' T' + SW + ' ' + (G + 22) + ' L' + SW + ' ' + SH + ' L0 ' + SH + ' Z', "#FFFFFF", 2);
      [[160, 506, 62], [560, 518, 50], [780, 510, 56]].forEach(function (p) { s += ell(p[0], p[1], p[2], p[2] * .28, "#F0F8FF", 1.6); });
      for (let i = 0; i < 20; i++) s += ell(30 + ((i * 149) % 1220), 40 + ((i * 97) % 440), 3.5, 3.5, "#FFFFFF", 0, 'opacity=".9"');
    }
    s += '</svg>';
    SCENE_MODE = false;
    return s;
  }
  function build(key, mood, weather, outfit, t) {
    return mainScene(mood, weather, outfit, t);
  }
  function render(key, mood, weather, outfit, t) {
    const r = build(key, mood, weather, outfit, t);
    const host = window.MW.el(key + "Svg");
    if (host) host.innerHTML = '<svg class="room-svg" viewBox="0 0 ' + W + ' ' + H +
      '" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + r.svg + '</svg>';
  }
  return { build: build, render: render, fittingRoom: fittingRoom, weatherScene: weatherScene };
})();
