/* 分层 SVG 精致人物：鸭风 Q 版圆脸、米加小镇式豆豆/弯月眼（随心情变化）、线条弧嘴、贴合头顶帽子、肩→肘→腕三段关节手臂、背手姿势 */
window.MWFigure = (function () {
  "use strict";
  const INK = "#5D4652", CREAM = "#FFF9F5", SKIN = "#FFE6D6", SKIN_S = "#F7CDBA";
  function irisColor() { return "#2E1D18"; }
  /* 同色系深一档：按对象颜色生成柔和细柔线，不统一黑线 */
  function toneInk(hex, f) {
    const m = /^#([0-9a-f]{6})$/i.exec(hex || "");
    if (!m) return INK;
    const n = parseInt(m[1], 16), k = f == null ? 0.82 : f;
    const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
    return "#" + [r, g, b].map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
  }
  function pickStroke(extra, fallback) {
    const m = extra && /stroke="([^"]+)"/.exec(extra);
    return m ? m[1] : fallback;
  }
  function cleanExtra(extra) { return (extra || "").replace(/\s*stroke="[^"]*"/g, ""); }
  /* 发色深一档柔和细线 */
  function hairInk(hex) { return toneInk(hex, 0.78); }
  /* 图层顺序（从底到顶）：后发 → 身体 → 腿 → 鞋子（在裤腿下方）→ 下装（裤脚盖住鞋口）→ 上臂 → 前臂 → 小手 → 上衣躯干 → 袖子 → 头与五官 → 前发 → 配饰 */
  const LAYERS = ["hairBack", "body", "legs", "shoes", "bottom", "upperArm", "foreArm", "hand", "top", "sleeves", "head", "face", "hairFront", "accessory", "bubble"];
  const POSES = ["tilt", "wave", "hip", "back"];
  const POSE_LABEL = { tilt: "歪头站", wave: "抬手", hip: "叉腰", back: "背手" };
  function headTilt(pose) { return pose === "tilt" ? -5 : pose === "wave" ? 4 : pose === "hip" ? -3 : 1; }
  function headGroup(inner, pose) {
    return '<g class="mw-head-tilt" transform="rotate(' + headTilt(pose || "tilt") + ' 160 190)">' + inner + '</g>';
  }

  function lw(sw) { /* 极细柔线约 1px，胶囊粗带(>3)保持不变 */ return sw == null ? 1.1 : (sw <= 3 ? 1.1 : sw); }
  function autoInk(fill) {
    if (!fill || fill[0] !== "#") return INK;
    if (fill.toUpperCase() === SKIN || fill.toUpperCase() === SKIN_S) return toneInk(SKIN, 0.9); /* 柔和肤色边界 */
    const m = /^#([0-9a-f]{6})$/i.exec(fill);
    if (!m) return INK;
    const n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (r * .299 + g * .587 + b * .114 > 234) return "#D8C4CC"; /* 奶油白/白色 → 极淡暖灰粉柔边 */
    return toneInk(fill, 0.82); /* 衣服/配饰各自颜色深一档同色系 */
  }
  function P(d, fill, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || "none") + '" stroke="' + (sw === 0 ? "none" : pickStroke(extra, autoInk(fill))) +
      '" stroke-width="' + lw(sw) + '" stroke-linecap="round" stroke-linejoin="round"' + cleanExtra(extra) + '/>';
  }
  function E(cx, cy, rx, ry, fill, sw, extra) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry +
      '" fill="' + (fill || "none") + '" stroke="' + (sw === 0 ? "none" : pickStroke(extra, autoInk(fill))) +
      '" stroke-width="' + lw(sw) + '"' + cleanExtra(extra) + '/>';
  }
  function C(cx, cy, r, fill, sw, extra) { return E(cx, cy, r, r, fill, sw, extra); }
  function ST(d, color, sw, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + (color || INK) + '" stroke-width="' + lw(sw) +
      '" stroke-linecap="round" stroke-linejoin="round"' + (extra || "") + '/>';
  }
  function L(x1, y1, x2, y2, color, sw, extra) {
    return ST('M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2, color || INK, sw == null ? 1.8 : sw, extra);
  }
  function HL(d, w, a) { return ST(d, "rgba(255,255,255," + (a == null ? .16 : a) + ")", w || 7); }
  function SH(d, w, a) { return ST(d, "rgba(93,70,82," + (a == null ? .08 : a) + ")", w || 7); }

  /* ---------------- 统一脚底锚点：鞋底 y=420，阴影中心 y=423（+3px） ---------------- */
  const SHOE_BOTTOM_Y = 420, SHADOW_DY = 3, SHADOW_RX = 50, SHADOW_RY = 7;
  function defs() {
    return '<defs>' +
      '<radialGradient id="mwGroundSh" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#B65F78" stop-opacity=".24"/>' +
        '<stop offset=".58" stop-color="#B65F78" stop-opacity=".12"/>' +
        '<stop offset="1" stop-color="#B65F78" stop-opacity="0"/>' +
      '</radialGradient></defs>';
  }
  function groundShadow() {
    return '<ellipse class="mw-ground-shadow" cx="160" cy="' + (SHOE_BOTTOM_Y + SHADOW_DY) +
      '" rx="' + SHADOW_RX + '" ry="' + SHADOW_RY + '" fill="url(#mwGroundSh)"/>';
  }

  /* ---------------- 1. 后发：包裹头部两侧，圆润短发/中长发轮廓，柔和暗调描边 ---------------- */
  const CAP = 'M74 134 C74 70 110 42 160 42 C210 42 246 70 246 134';
  function hairBack(item, pose) {
    const c = item.color, s = item.style, hk = hairInk(c), out = [];
    if (s === "longwave") {
      out.push(P(CAP + ' C250 196 242 258 252 318 C238 328 226 318 222 300 C212 316 200 316 192 302 C182 318 168 318 158 302 C148 318 134 318 124 302 C114 316 100 328 86 318 C96 258 70 196 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
    } else if (s === "twin" || s === "twinbun") {
      out.push(P(CAP + ' C248 176 232 198 206 204 L114 204 C88 198 72 176 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
      if (s === "twin") {
        out.push(P('M82 96 C48 92 34 130 44 180 C48 208 66 218 80 206 C68 176 68 132 88 112 Z', c, 1.6, 'stroke="' + hk + '"'));
        out.push(P('M238 96 C272 92 286 130 276 180 C272 208 254 218 240 206 C252 176 252 132 232 112 Z', c, 1.6, 'stroke="' + hk + '"'));
        out.push(E(84, 108, 8, 8, item.sub, 1.6));
        out.push(E(236, 108, 8, 8, item.sub, 1.6));
      } else {
        out.push(C(106, 50, 25, c, 1.6, 'stroke="' + hk + '"'));
        out.push(C(214, 50, 25, c, 1.6, 'stroke="' + hk + '"'));
      }
    } else if (s === "ponytail") {
      out.push(P(CAP + ' C248 176 232 198 206 202 L114 202 C88 198 72 176 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
      out.push(P('M214 58 C254 52 278 88 272 134 C268 164 254 184 240 190 C250 152 248 104 214 78 Z', c, 1.6, 'stroke="' + hk + '"'));
      out.push(E(216, 66, 9, 9, item.sub, 1.6));
    } else if (s === "bun") {
      out.push(P(CAP + ' C248 176 232 198 206 204 L114 204 C88 198 72 176 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
      out.push(C(160, 40, 28, c, 1.6, 'stroke="' + hk + '"'));
      out.push(E(160, 66, 11, 5, item.sub, 1.6));
    } else if (s === "short") {
      out.push(P(CAP + ' C248 176 238 198 214 206 C198 210 186 204 186 196 L134 196 C134 204 122 210 106 206 C82 198 72 176 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
    } else if (s === "shoulder") {
      out.push(P(CAP + ' C250 184 242 216 224 226 C210 232 198 224 198 210 L122 210 C122 224 110 232 96 226 C78 216 70 184 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
    } else { /* bob */
      out.push(P(CAP + ' C248 186 234 214 208 224 C196 228 186 220 186 206 L134 206 C134 220 124 228 112 224 C86 214 72 186 74 134 Z', c, 1.6, 'stroke="' + hk + '"'));
    }
    out.push(SH('M98 108 C92 146 94 178 100 198', 6, .06));
    out.push(SH('M222 108 C228 146 226 178 220 198', 6, .06));
    out.push(HL('M116 70 C136 58 154 56 172 56', 7, .14));
    return headGroup(out.join(""), pose);
  }

  /* ---------------- 2. 身体底图：肤色躯干只在领口/袖下/腰内打底，肩线低于上衣肩部不露肉 ---------------- */
  function body() {
    return P('M124 216 Q160 208 196 216 L202 278 Q160 286 118 278 Z', SKIN, 1.8) +
      P('M146 216 Q160 222 174 216', SKIN_S, 1.2, 'opacity=".4"');
  }
  /* ---------------- 3. 一体平滑短粗小鸭腿 ---------------- */
  function legs() {
    return P('M134 342 C130 358 131 378 134 396 Q146 402 158 396 C160 378 160 358 158 342 Z', SKIN, 2.1) +
      P('M162 342 C160 358 160 378 162 396 Q174 402 186 396 C189 378 190 358 186 342 Z', SKIN, 2.1);
  }
  /* ---------------- 4. 鞋 ---------------- */
  function oneShoe(cx, item) {
    const c = item.color, sub = item.sub, st = item.style, id = item.id;
    let out = "";
    if (st === "boot") {
      out += P('M' + (cx - 12) + ' 366 L' + (cx + 12) + ' 366 L' + (cx + 13) + ' 402 C' + (cx + 13) + ' 412 ' + (cx + 26) + ' 412 ' + (cx + 26) + ' 420 L' + (cx - 22) + ' 420 C' + (cx - 22) + ' 412 ' + (cx - 14) + ' 410 ' + (cx - 14) + ' 402 Z', c, 2.2);
      out += P('M' + (cx - 22) + ' 414 L' + (cx + 26) + ' 414', sub, 2);
      out += P('M' + (cx - 12) + ' 376 L' + (cx + 12) + ' 376', sub, 1.4);
    } else if (st === "maryjane") {
      out += P('M' + (cx - 13) + ' 396 C' + (cx - 14) + ' 410 ' + (cx - 24) + ' 412 ' + (cx - 24) + ' 420 L' + (cx + 20) + ' 420 C' + (cx + 24) + ' 414 ' + (cx + 16) + ' 406 ' + (cx + 12) + ' 396 Z', c, 2.2);
      out += P('M' + (cx - 10) + ' 404 Q' + cx + ' 410 ' + (cx + 11) + ' 404', sub, 2.2);
      out += C(cx, 406, 3, sub, 1.4);
      out += P('M' + (cx - 24) + ' 416 L' + (cx + 20) + ' 416', sub, 1.5);
    } else if (st === "sandal") {
      out += P('M' + (cx - 20) + ' 412 Q' + cx + ' 417 ' + (cx + 20) + ' 412 L' + (cx + 18) + ' 420 Q' + cx + ' 420 ' + (cx - 18) + ' 420 Z', c, 2.1);
      out += P('M' + (cx - 13) + ' 398 L' + (cx - 13) + ' 414 M' + (cx + 13) + ' 398 L' + (cx + 13) + ' 414', c, 2.1);
      out += P('M' + (cx - 13) + ' 402 L' + (cx + 10) + ' 412 M' + (cx + 13) + ' 402 L' + (cx - 10) + ' 412', sub, 2.1);
    } else {
      const thick = id === "shoes_08" ? 7 : 5;
      out += P('M' + (cx - 13) + ' 394 L' + (cx + 12) + ' 394 C' + (cx + 14) + ' 406 ' + (cx + 24) + ' 408 ' + (cx + 24) + ' ' + (420 - thick) + ' L' + (cx - 22) + ' ' + (420 - thick) + ' C' + (cx - 22) + ' 408 ' + (cx - 14) + ' 404 ' + (cx - 13) + ' 394 Z', c, 2.2);
      out += P('M' + (cx - 22) + ' ' + (420 - thick) + ' L' + (cx + 24) + ' ' + (420 - thick) + ' L' + (cx + 24) + ' 420 L' + (cx - 22) + ' 420 Z', sub, 1.9);
      out += ST('M' + (cx - 5) + ' 400 L' + (cx + 6) + ' 400 M' + (cx - 4) + ' 405 L' + (cx + 8) + ' 405', toneInk(c, 0.72), 1.1);
    }
    out += ST('M' + (cx - 20) + ' 419 L' + (cx + 20) + ' 419', "rgba(93,70,82,.32)", 1.4);
    return out;
  }
  function shoes(item) { return oneShoe(146, item) + oneShoe(174, item); }

  /* ---------------- 5. 下装：腰头顶 y=276，无缝接在上衣下摆(≈296)之下，绝不露肉色横带 ---------------- */
  function bottom(item) {
    const c = item.color, sub = item.sub, st = item.style, id = item.id, out = [];
    const ink = toneInk(c, 0.72);
    out.push(P('M116 276 Q160 284 204 276 L206 300 Q160 308 114 300 Z', c, 1.6));
    if (st === "jeans" || st === "wide" || st === "overall") {
      const w = st === "wide" ? 34 : 25, lx = 146, rx = 174;
      out.push(P('M114 296 L160 300 L156 392 Q146 398 ' + (lx - w) + ' 392 L' + (lx - w / 2 - 8) + ' 300 Z', c, 1.6));
      out.push(P('M160 300 L206 296 L' + (rx + w / 2 + 8) + ' 300 L' + (rx + w) + ' 392 Q174 398 164 392 Z', c, 1.6));
      out.push(P('M160 302 L160 332', ink, 1.2, 'opacity=".45"'));
      if (st === "jeans") out.push(P('M122 310 Q134 314 142 306 M178 306 Q186 314 198 310', sub, 1.3, 'opacity=".65"'));
    } else if (st === "shorts") {
      out.push(P('M114 296 L160 300 L156 344 Q146 350 130 344 L120 300 Z', c, 1.6));
      out.push(P('M160 300 L206 296 L200 300 L190 344 Q174 350 164 344 Z', c, 1.6));
      out.push(P('M124 306 Q134 310 140 304 M180 304 Q186 310 196 306', sub, 1.3, 'opacity=".65"'));
    } else {
      let hemY = 362, spread = 54, pleats = 6;
      if (id === "bottom_04") { hemY = 344; spread = 48; pleats = 5; }
      if (id === "bottom_08") { hemY = 368; spread = 52; pleats = 5; }
      out.push(P('M114 296 L206 296 L' + (160 + spread) + ' ' + hemY + ' Q160 ' + (hemY + 10) + ' ' + (160 - spread) + ' ' + hemY + ' Z', c, 1.6));
      for (let i = 1; i < pleats; i++) {
        const t = i / pleats, xTop = 114 + 92 * t, xBot = (160 - spread) + (spread * 2) * t;
        out.push(L(xTop, 300, xBot, hemY + 2, sub, 1.2, 'opacity=".6"'));
      }
      if (st === "plaid") {
        out.push(P('M126 322 L194 322 M120 344 L200 344', sub, 1.3, 'opacity=".55"'));
        out.push(P('M142 300 L134 ' + hemY + ' M178 300 L186 ' + hemY, sub, 1.3, 'opacity=".55"'));
      }
    }
    out.push(ST('M116 286 Q160 294 204 286', ink, 1.2));
    out.push(C(160, 291, 1.9, ink, 0.8));
    return out.join("");
  }

  /* ---------------- 6. 上衣躯干：下摆 y≈296 完整盖住裤腰；白上衣纯白无横条补丁透肉 ---------------- */
  function top(item, bottomItem) {
    const c = item.color, sub = item.sub, st = item.style, id = item.id, pat = item.pattern, out = [];
    const isWhite = id === "top_01";
    /* 白上衣用同色系浅暖灰细线，其余用自身颜色深一档；一律不用肉色描边 */
    const ink = isWhite ? "#D9CAD0" : toneInk(c, 0.78);
    /* 与其他上衣完全一致的正常窄身圆润肩宽，袖子贴合手臂，不鼓成垫肩 */
    const bodyPath = 'M120 212 Q140 204 160 212 Q180 204 200 212 L204 290 Q160 300 116 290 Z';
    if (st === "hoodie") {
      out.push(P('M134 206 Q160 186 186 206 Q160 222 134 206 Z', sub, 1.6));
      out.push(P('M150 214 L150 236 M170 214 L170 236', sub, 1.5));
      out.push(C(150, 238, 2, toneInk(sub, 0.8), 0.8));
      out.push(C(170, 238, 2, toneInk(sub, 0.8), 0.8));
    }
    out.push(P(bodyPath, c, 1.5));
    /* 领口只露正常脖子的小圆弧，不露肩膀肉色 */
    out.push(P('M149 207 Q160 219 171 207 Z', SKIN, 0));
    if (isWhite) {
      out.push(P('M142 208 Q160 222 178 208', sub, 1.4)); /* 干净小圆领滚边，浅暖灰 */
    } else if (st === "shirt" || st === "cardigan") {
      out.push(P('M142 208 L160 226 L178 208', sub, 1.5));
      if (st === "shirt") out.push(P('M142 208 L152 220 L140 222 Z M178 208 L168 220 L180 222 Z', sub, 1.2));
    } else if (st === "vest") {
      out.push(P('M138 208 Q160 232 182 208', ink, 1.4)); /* 背心领口：衣服同色系深描边，非肤色 */
    } else {
      out.push(P('M142 208 Q160 222 178 208', sub, 1.5));
      if (st === "knit") out.push(P('M145 212 Q160 223 175 212', ink, 1, 'opacity=".28"'));
    }
    if (!isWhite) {
      if (pat === "stripe") out.push(P('M118 244 Q160 252 202 244 M116 262 Q160 270 204 262', sub, 2.4, 'opacity=".8"'));
      else if (pat === "dot") {
        [[132, 240], [158, 248], [186, 240], [140, 268], [176, 268], [160, 228]].forEach(function (d) { out.push(C(d[0], d[1], 3, sub, 1)); });
      } else if (pat === "heart") {
        out.push(P('M160 258 C148 248 150 238 160 244 C170 238 172 248 160 258 Z', sub, 1.4));
        out.push(C(136, 266, 2.3, sub, 1) + C(184, 266, 2.3, sub, 1));
      } else if (pat === "button") {
        for (let y = 232; y <= 274; y += 14) out.push(C(160, y, 2.5, sub, 1.2));
      }
      if (pat === "pocket") out.push(P('M138 252 L182 252 L178 274 Q160 280 142 274 Z', sub, 1.5));
      if (st === "cardigan") {
        out.push(L(160, 224, 160, 294, ink, 1.2, 'opacity=".42"'));
        out.push(P('M126 260 L142 260 L140 274 L128 274 Z', sub, 1.2));
        out.push(P('M178 260 L194 260 L192 274 L180 274 Z', sub, 1.2));
      }
    }
    /* 背带牛仔裤：背带与胸袋画在上衣之上，低饱和天蓝 + 同色系深蓝细扣，无黄色圆扣 */
    if (bottomItem && bottomItem.style === "overall") {
      const oc = bottomItem.color, oink = toneInk(oc, 0.72);
      out.push(P('M130 216 L138 216 L142 290 L132 290 Z', oc, 1.3));
      out.push(P('M182 216 L190 216 L188 290 L178 290 Z', oc, 1.3));
      out.push(P('M143 258 L177 258 L175 284 Q160 288 145 284 Z', oc, 1.2));
      out.push(L(145, 263, 175, 263, oink, 1.1, 'opacity=".6"'));
      out.push(C(135, 224, 2, oink, 0.7) + C(185, 224, 2, oink, 0.7));
    }
    out.push(ST('M116 290 Q160 300 204 290', ink, 1.4)); /* 下摆滚边同色系，非肉色 */
    if (!isWhite) out.push(ST('M126 238 Q122 258 128 278 M194 238 Q198 258 192 278', "rgba(93,70,82,.12)", 1.2));
    return out.join("");
  }

  /* ---------------- 7~9. 肩→肘→腕三段关节：短粗圆润小鸭手臂 + 小掌 + 贴合袖子 ---------------- */
  const ARM_JOINTS = {
    tilt: { /* 双手自然垂在身体两侧，小手在袖口下方，不缩进腰里 */
      l: { sx: 116, sy: 222, a1: 104, l1: 34, a2: 106, l2: 32 },
      r: { sx: 204, sy: 222, a1: 76, l1: 34, a2: 74, l2: 32 },
      tl: 1, tr: -1
    },
    wave: { /* 右臂从肩斜向上弯曲，手掌在脸侧外挥手（不贴脸），左臂自然下垂 */
      l: { sx: 116, sy: 222, a1: 104, l1: 34, a2: 106, l2: 32 },
      r: { sx: 204, sy: 222, a1: -34, l1: 38, a2: -56, l2: 38 },
      tl: 1, tr: 1
    },
    hip: { /* 右肘向外弯，小手贴在腰侧，手臂不穿过身体 */
      l: { sx: 116, sy: 222, a1: 104, l1: 34, a2: 106, l2: 32 },
      r: { sx: 204, sy: 222, a1: 46, l1: 36, a2: 146, l2: 36 },
      tl: 1, tr: -1
    },
    back: { /* 背手：双臂从肩自然向身后收，被上衣躯干盖住，只露肩袖，不穿模 */
      l: { sx: 116, sy: 222, a1: 96, l1: 26, a2: 84, l2: 20 },
      r: { sx: 204, sy: 222, a1: 84, l1: 26, a2: 96, l2: 20 },
      tl: 1, tr: -1
    }
  };
  function jointPoints(j) {
    const r1 = j.a1 * Math.PI / 180, r2 = j.a2 * Math.PI / 180;
    const ex = j.sx + Math.cos(r1) * j.l1, ey = j.sy + Math.sin(r1) * j.l1;
    const wx = ex + Math.cos(r2) * j.l2, wy = ey + Math.sin(r2) * j.l2;
    return { sx: j.sx, sy: j.sy, ex: ex, ey: ey, wx: wx, wy: wy };
  }
  function seg(x1, y1, x2, y2) {
    return 'M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1);
  }
  const SKIN_INK = toneInk(SKIN, 0.9);
  function armSeg(pts, which) {
    if (which === "upper") {
      const d = seg(pts.sx, pts.sy, pts.ex, pts.ey);
      return ST(d, SKIN_INK, 20) + ST(d, SKIN, 15);
    }
    const d = seg(pts.ex, pts.ey, pts.wx, pts.wy);
    return ST(d, SKIN_INK, 20) + ST(d, SKIN, 15) + C(pts.ex, pts.ey, 7.5, SKIN, 0);
  }
  function palm(x, y, dir) {
    return E(x + dir * 5.2, y + 2.2, 3.8, 3.4, SKIN, 1.6, 'stroke="' + SKIN_INK + '"') +
      E(x, y, 8.4, 7.6, SKIN, 1.8, 'stroke="' + SKIN_INK + '"');
  }
  function upperArms(pose) {
    const a = ARM_JOINTS[pose] || ARM_JOINTS.tilt;
    return armSeg(jointPoints(a.l), "upper") + armSeg(jointPoints(a.r), "upper");
  }
  function foreArms(pose) {
    const a = ARM_JOINTS[pose] || ARM_JOINTS.tilt;
    return armSeg(jointPoints(a.l), "fore") + armSeg(jointPoints(a.r), "fore");
  }
  function hands(pose) {
    if (pose === "back") return ""; /* 背手完全不露手，杜绝穿模 */
    const a = ARM_JOINTS[pose] || ARM_JOINTS.tilt;
    const pl = jointPoints(a.l), pr = jointPoints(a.r);
    return palm(pl.wx, pl.wy, a.tl) + palm(pr.wx, pr.wy, a.tr);
  }
  function sleeves(item, pose) {
    if (item.style === "vest") return "";
    const a = ARM_JOINTS[pose] || ARM_JOINTS.tilt;
    const isWhite = item.id === "top_01";
    const sInk = isWhite ? "#D9CAD0" : toneInk(item.color);
    return [a.l, a.r].map(function (j) {
      const p = jointPoints(j);
      /* 与其他上衣一致的正常短袖比例，贴合手臂不鼓包，肩腋由袖根自然盖住 */
      const ratio = pose === "back" ? .62 : .45;
      const ex2 = p.sx + (p.ex - p.sx) * ratio, ey2 = p.sy + (p.ey - p.sy) * ratio;
      const d = seg(p.sx, p.sy, ex2, ey2);
      return ST(d, sInk, 24) + ST(d, item.color, 20) + (isWhite ? "" : ST(d, "rgba(255,255,255,.1)", 4));
    }).join("");
  }

  /* ---------------- 10. 头与脖子：短圆扁润包子脸，脸颊微鼓、下巴短圆 ---------------- */
  function head(mood, pose) {
    const out = [];
    out.push(P('M148 192 L148 216 Q160 224 172 216 L172 192 Z', SKIN, 2.1));
    out.push(P('M148 208 Q160 214 172 208', SKIN_S, 1.2, 'opacity=".4"'));
    out.push(E(86, 150, 8, 11, SKIN, 2.1));
    out.push(P('M84 146 Q88 150 85 155', SKIN_S, 1.2));
    out.push(E(234, 150, 8, 11, SKIN, 2.1));
    out.push(P('M236 146 Q232 150 235 155', SKIN_S, 1.2));
    out.push(P('M160 62 C112 62 84 92 84 138 C84 168 96 186 118 196 C136 204 184 204 202 196 C224 186 236 168 236 138 C236 92 208 62 160 62 Z', SKIN, 2.2));
    return headGroup(out.join(""), pose);
  }

  /* ---------------- 11. 五官：米加小镇式黑棕豆豆眼/弯月笑眼（几乎无眼白，6 种心情各异） ---------------- */
  const EYE_DARK = "#2E1D18";
  function beanEye(cx, cy, mood, side) {
    const out = [];
    if (mood === "happy" || mood === "excited") {
      /* 弯月笑眼 ^ ^，无眼白 */
      out.push(ST('M' + (cx - 11.5) + ' ' + (cy + 3) + ' Q' + cx + ' ' + (cy - 12) + ' ' + (cx + 11.5) + ' ' + (cy + 3), EYE_DARK, 3.4));
      if (mood === "excited") out.push(P(starD(cx + side * 17, cy - 10, 4.5), "#F7E5B0", 1)); /* 星星高光 */
    } else if (mood === "tired") {
      /* 半闭/横线困倦眼 */
      out.push(ST('M' + (cx - 11) + ' ' + (cy - 1) + ' Q' + cx + ' ' + (cy + 4) + ' ' + (cx + 11) + ' ' + (cy - 1), EYE_DARK, 3.2));
      out.push(ST('M' + (cx - 8) + ' ' + (cy + 7) + ' Q' + cx + ' ' + (cy + 9) + ' ' + (cx + 8) + ' ' + (cy + 7), EYE_DARK, 1, 'opacity=".3"'));
    } else if (mood === "anxious") {
      /* 小圆豆眼 + 微微颤动短线 */
      out.push(E(cx, cy + 1, 8.2, 9.2, EYE_DARK, 0));
      out.push(C(cx + 2.6, cy - 2.2, 2.3, "#FFFFFF", 0));
      out.push(C(cx - 2.4, cy + 3.2, 1.1, "#FFFFFF", 0, 'opacity=".8"'));
      out.push(ST('M' + (cx + side * 13) + ' ' + (cy - 9) + ' l' + (side * 3) + ' -3', EYE_DARK, 1.2, 'opacity=".4"'));
    } else if (mood === "sad") {
      /* 下垂豆豆眼：上眼睑压低，眼角微垂 */
      out.push(E(cx, cy + 2, 10.2, 9.4, EYE_DARK, 0));
      out.push(C(cx + 3, cy - 1, 2.4, "#FFFFFF", 0));
      out.push(ST('M' + (cx - 11) + ' ' + (cy - 4) + ' Q' + cx + ' ' + (cy + 2) + ' ' + (cx + 11) + ' ' + (cy - 4), EYE_DARK, 2.2));
    } else {
      /* calm 温和圆豆眼：深棕实心 + 1~2 白高光，无紫蓝反光 */
      out.push(E(cx, cy, 10.6, 11.4, EYE_DARK, 0));
      out.push(C(cx + 3.4, cy - 3.8, 3, "#FFFFFF", 0));
      out.push(C(cx - 3.2, cy + 3.6, 1.4, "#FFFFFF", 0, 'opacity=".8"'));
    }
    return out.join("");
  }
  /* 嘴巴：简单线条小弧/小ω，深暖棕描边、圆头线帽，随心情微调弧度，无粉色填充 */
  function lineMouth(mood) {
    const y = 182;
    if (mood === "excited") return ST('M151 ' + (y - 1) + ' Q160 ' + (y + 9) + ' 169 ' + (y - 1), INK, 2.4);
    if (mood === "sad") return ST('M153 ' + (y + 3) + ' Q160 ' + (y - 2) + ' 167 ' + (y + 3), INK, 2.2);
    if (mood === "anxious") return ST('M151 ' + y + ' Q155 ' + (y - 3) + ' 158 ' + y + ' Q161 ' + (y + 3) + ' 164 ' + y + ' Q166 ' + (y - 2) + ' 169 ' + y, INK, 2.1);
    if (mood === "tired") return ST('M154 ' + (y + 1) + ' Q160 ' + (y + 3) + ' 166 ' + (y + 1), INK, 2.2);
    return ST('M152 ' + (y - 1) + ' Q160 ' + (y + 7) + ' 168 ' + (y - 1), INK, 2.3); /* 开心/平静 ◡ */
  }
  function face(mood, pose) {
    const out = [];
    out.push(E(106, 174, 11, 8, "#E887A1", 0, 'opacity=".32"'));
    out.push(E(214, 174, 11, 8, "#E887A1", 0, 'opacity=".32"'));
    out.push(beanEye(130, 152, mood, -1));
    out.push(beanEye(190, 152, mood, 1));
    if (mood === "sad") {
      /* 极淡八字眉 + 眼角泪光 */
      out.push(ST('M140 136 L118 142', EYE_DARK, 1.5, 'opacity=".5"'));
      out.push(ST('M180 136 L202 142', EYE_DARK, 1.5, 'opacity=".5"'));
      out.push(P('M119 162 Q115 170 119 173 Q123 170 119 162 Z', "#B3D6F5", 1.1, 'opacity=".9"'));
    }
    out.push(lineMouth(mood));
    return headGroup('<g class="mw-blink">' + out.join("") + '</g>', pose);
  }

  /* ---------------- 12. 前发：连续平滑曲线包住头，刘海是柔和弧线，无额头横线/发际断线/头带线 ---------------- */
  function hairFront(item, pose) {
    const c = item.color, hk = hairInk(c);
    /* 整片前发一次成型：头顶→两侧鬓发→柔和波浪刘海下缘，仅外轮廓细柔和描边，刘海内缘不画深线 */
    const fill = 'M76 136 C76 70 110 42 160 42 C210 42 244 70 244 136 ' +
      'C244 156 240 174 232 188 C234 166 232 146 226 134 ' +
      'C216 118 202 116 190 126 C178 114 170 116 160 130 ' +
      'C150 116 142 114 130 126 C118 116 104 118 94 134 ' +
      'C88 146 86 166 88 188 C80 174 76 156 76 136 Z';
    const outer = 'M76 136 C76 70 110 42 160 42 C210 42 244 70 244 136 C244 156 240 174 232 188' +
      ' M76 136 C76 156 80 174 88 188';
    return headGroup(
      '<path d="' + fill + '" fill="' + c + '" stroke="none"/>' +
      ST(outer, hk, 1.6) +
      HL('M116 70 Q140 56 172 58', 8, .18) +
      HL('M188 64 Q208 70 218 88', 5, .12), pose);
  }

  /* ---------------- 13. 配饰：贴合头顶 1.1~1.2 倍头宽，无白球/青色条带，跟随头部锚点 ---------------- */
  function accessory(item, pose) {
    const c = item.color, sub = item.sub, st = item.style, out = [];
    if (st === "beret") {
      /* 贝雷帽：经典歪戴款——帽冠蓬松起伏、下沿紧贴头顶头发轮廓（略压入发际线），极细同色系贴边，顶部小帽蒂；无白色断层带、无顶部横线 */
      const bInk = toneInk(c, 0.82);
      out.push(P('M74 110 C48 88 54 44 88 28 C106 18 124 24 140 14 C160 2 188 8 204 20 C228 22 250 42 252 66 C255 78 250 94 246 106 Q160 62 74 110 Z', c, 2.2));
      out.push(ST('M74 110 Q160 62 246 106', toneInk(c, 0.74), 1.4)); /* 极细同色系贴边，紧贴头发，不切开 */
      out.push(ST('M168 20 Q170 13 174 11', bInk, 1.6) + C(175, 10, 4.2, c, 1.5));
    } else if (st === "bow") {
      out.push(P('M202 68 C186 52 172 62 182 76 L200 76 Z', c, 2.1));
      out.push(P('M206 68 C222 52 236 62 226 76 L208 76 Z', c, 2.1));
      out.push(C(204, 72, 5.5, sub, 1.8));
    } else if (st === "glasses") {
      out.push(C(130, 152, 22, "rgba(255,255,255,.22)", 2.2));
      out.push(C(190, 152, 22, "rgba(255,255,255,.22)", 2.2));
      out.push(P('M152 150 Q160 144 168 150', "none", 2));
      out.push(L(108, 148, 86, 140, toneInk(c, 0.78), 1.6) + L(212, 148, 234, 140, toneInk(c, 0.78), 1.6));
      out.push(P('M118 138 Q126 132 134 136', "rgba(255,255,255,.55)", 1.5));
    } else if (st === "scarf") {
      out.push(P('M132 202 Q160 218 188 202 L192 218 Q160 236 128 218 Z', c, 2.1));
      out.push(P('M174 220 L192 220 L188 268 L170 268 Z', c, 2.1));
      out.push(P('M132 210 Q160 226 188 210 M172 238 L190 238 M171 252 L189 252', sub, 1.9));
    } else if (st === "headband") {
      out.push(P('M80 118 C88 54 232 54 240 118', "none", 2.8));
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (0.12 + i * 0.127);
        out.push(C(160 - Math.cos(a) * 70, 120 - Math.sin(a) * 62, 3.2, "#F8DCE5", 1.2));
      }
    } else if (st === "bag") {
      out.push(P('M124 214 Q160 250 202 286', "none", 2.2));
      out.push(P('M190 276 L216 270 L222 298 L196 304 Z', c, 2.1));
      out.push(P('M190 276 Q204 262 216 270', sub, 1.8) + C(203, 288, 3, sub, 1.2));
    } else if (st === "beanie") {
      /* 毛线帽：贴合头围、顶部圆润蓬松，翻边贴合发际线，无白球、无青色条纹 */
      out.push(P('M70 96 C72 42 248 42 250 96 Z', c, 2.2));
      out.push(P('M66 92 Q160 104 254 92 L254 106 Q160 118 66 106 Z', sub, 2.2));
      out.push(P('M124 60 L122 92 M160 54 L160 94 M196 60 L198 92', "rgba(93,70,82,.14)", 1.4));
      out.push(HL('M106 70 Q140 54 174 58', 6, .18));
    } else if (st === "flower") {
      out.push(C(214, 74, 7, "#F7E5B0", 1.6));
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5;
        out.push(C(214 + Math.cos(a) * 12, 74 + Math.sin(a) * 12, 7.5, c, 1.4));
      }
      out.push(C(214, 74, 6, sub, 1.4));
    } else if (st === "catear") {
      /* 猫耳发箍：贴合头顶，两只圆润猫耳 + 细发箍 */
      out.push(P('M82 112 C92 54 228 54 238 112', "none", 3));
      out.push(P('M96 78 C90 42 112 28 126 62 Z', c, 2.1));
      out.push(P('M224 78 C230 42 208 28 194 62 Z', c, 2.1));
      out.push(P('M104 70 C102 52 114 46 120 64 Z', sub, 1.4));
      out.push(P('M216 70 C218 52 206 46 200 64 Z', sub, 1.4));
    } else if (st === "sunglasses") {
      /* 星星墨镜：圆润镜框 + 小星星点缀，不压眼 */
      out.push(P('M104 138 L156 138 L152 164 Q130 172 108 164 Z', c, 2.2));
      out.push(P('M164 138 L216 138 L212 164 Q190 172 168 164 Z', c, 2.2));
      out.push(L(156, 144, 164, 144, toneInk(c, 0.78), 1.8));
      out.push(L(104, 142, 84, 136, toneInk(c, 0.78), 1.6) + L(216, 142, 236, 136, toneInk(c, 0.78), 1.6));
      out.push(P(starD(128, 151, 7), sub, 1.2) + P(starD(190, 151, 7), sub, 1.2));
    } else if (st === "necklace") {
      /* 爱心项链：贴在领口下方 */
      out.push(ST('M138 214 Q160 238 182 214', toneInk(c, 0.78), 1.6));
      out.push(P('M160 238 C152 230 154 222 160 226 C166 222 168 230 160 238 Z', c, 1.7));
    } else { /* satchel 小挎包 */
      out.push(ST('M126 212 Q160 246 198 280', toneInk(c, 0.78), 1.8));
      out.push(P('M186 272 L218 264 L226 300 L194 308 Z', c, 2.1));
      out.push(P('M190 274 Q204 258 216 266', sub, 1.8) + C(205, 288, 3.4, sub, 1.2));
    }
    return headGroup(out.join(""), pose);
  }
  function starD(cx, cy, r) {
    return 'M' + cx + ' ' + (cy - r) + ' Q' + (cx + r * .22) + ' ' + (cy - r * .22) + ' ' + (cx + r) + ' ' + cy +
      ' Q' + (cx + r * .22) + ' ' + (cy + r * .22) + ' ' + cx + ' ' + (cy + r) +
      ' Q' + (cx - r * .22) + ' ' + (cy + r * .22) + ' ' + (cx - r) + ' ' + cy +
      ' Q' + (cx - r * .22) + ' ' + (cy - r * .22) + ' ' + cx + ' ' + (cy - r) + ' Z';
  }

  /* ---------------- 气泡层（HTML 渲染） ---------------- */
  function setBubble(host, text) {
    if (!host) return;
    let elB = host.querySelector(".mw-bubble-html");
    if (!text) { if (elB) elB.remove(); return; }
    if (!elB) { elB = document.createElement("div"); elB.className = "mw-bubble-html"; host.appendChild(elB); }
    elB.textContent = text.replace(/[<>&]/g, "");
  }

  /* ---------------- 可爱单品缩略图（120×120，无无头躯干/木偶手臂） ---------------- */
  function wrap(content) {
    return '<svg class="item-svg" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      C(60, 60, 46, "rgba(248,220,229,.28)", 0) + content + '</svg>';
  }
  function topThumb(item) {
    const c = item.color, sub = item.sub, st = item.style, pat = item.pattern, out = [];
    const ink = item.id === "top_01" ? "#D9CAD0" : toneInk(c, 0.78);
    out.push(ST('M60 26 C60 19 67 17 69 21 C71 24 67 27 60 27', "#C9B2BC", 1.5));
    out.push(ST('M60 27 L36 44 L84 44 Z', "#C9B2BC", 1.5));
    if (st === "hoodie") out.push(P('M48 45 Q60 31 72 45 Q60 54 48 45 Z', sub, 1.3));
    const isVest = st === "vest";
    const garment = isVest
      ? 'M46 44 Q53 40 60 44 Q67 40 74 44 L78 50 L74 56 L74 102 Q60 106 46 102 L46 56 L42 50 Z'
      : 'M44 44 Q52 40 60 44 Q68 40 76 44 L90 51 Q94 53 92 59 L85 71 Q82 74 78 71 L75 67 L75 102 Q60 106 45 102 L45 67 L42 71 Q38 74 35 71 L28 59 Q26 53 30 51 Z';
    out.push(P(garment, c, 1.5));
    if (st === "shirt" || st === "cardigan") {
      out.push(P('M50 44 L60 53 L70 44', sub, 1.4));
      if (st === "shirt") out.push(P('M50 44 L56 49 L48 50 Z M70 44 L64 49 L72 50 Z', sub, 1.1));
    } else if (st === "vest") {
      out.push(P('M48 44 Q60 62 72 44', ink, 1.4)); /* 背心领口：同色系深描边，非肤色 */
    } else {
      out.push(P('M49 44 Q60 55 71 44', sub, 1.4));
    }
    if (pat === "stripe") out.push(P('M46 72 Q60 76 74 72 M45 88 Q60 92 75 88', sub, 2.3, 'opacity=".85"'));
    else if (pat === "dot") [[53, 68], [67, 72], [55, 88], [68, 90], [60, 79]].forEach(function (d) { out.push(C(d[0], d[1], 2.6, sub, 1)); });
    else if (pat === "heart") out.push(P('M60 84 C52 77 53 69 60 74 C67 69 68 77 60 84 Z', sub, 1.3));
    else if (pat === "button") { for (let y = 60; y <= 92; y += 11) out.push(C(60, y, 2.2, sub, 1.1)); }
    if (pat === "pocket") out.push(P('M52 78 L68 78 L66 90 Q60 93 54 90 Z', sub, 1.3));
    if (st === "cardigan") out.push(L(60, 53, 60, 102, ink, 1.1, 'opacity=".4"'));
    if (st === "knit") out.push(P('M47 98 Q60 102 73 98', sub, 1.4));
    return wrap(out.join(""));
  }
  function bottomThumb(item) {
    const c = item.color, sub = item.sub, st = item.style, out = [];
    const ink = toneInk(c, 0.72);
    if (st === "jeans" || st === "wide" || st === "overall" || st === "shorts") {
      const short = st === "shorts", bot = short ? 80 : 104, legIn = short ? 62 : 60;
      if (st === "overall") {
        out.push(P('M48 22 L54 22 L56 36 L46 36 Z M66 22 L72 22 L74 36 L64 36 Z', c, 1.4));
        out.push(P('M46 34 L74 34 L74 48 L46 48 Z', c, 1.4) + C(60, 41, 2, ink, 0.8));
        out.push(P('M52 48 L68 48 L67 62 Q60 65 53 62 Z', c, 1.1) + L(53, 51, 67, 51, ink, 1, 'opacity=".55"'));
      }
      out.push(P('M38 32 L82 32 L86 ' + bot + ' L68 ' + bot + ' L60 ' + legIn + ' L52 ' + bot + ' L34 ' + bot + ' Z', c, 1.5));
      out.push(P('M38 32 L82 32 L83 40 L37 40 Z', sub, 1.2));
      out.push(L(60, 40, 60, legIn, ink, 1.1, 'opacity=".42"'));
      out.push(P('M42 46 Q48 49 53 45 M67 45 Q72 49 78 46', sub, 1.2, 'opacity=".7"'));
    } else {
      out.push(P('M38 30 L82 30 L96 96 Q60 104 24 96 Z', c, 1.5));
      out.push(P('M38 30 L82 30 L83 39 L37 39 Z', sub, 1.2));
      for (let i = 1; i <= 4; i++) {
        const t = i / 5, xt = 38 + 44 * t, xb = 24 + 72 * t;
        out.push(L(xt, 40, xb, 96, sub, 1.2, 'opacity=".6"'));
      }
      if (st === "plaid") out.push(P('M32 60 L88 60 M28 80 L92 80', sub, 1.3, 'opacity=".55"'));
    }
    return wrap(out.join(""));
  }
  function shoeThumb(item) {
    const c = item.color, sub = item.sub, st = item.style, out = [];
    const ink = toneInk(c, 0.72);
    function one(cx, flip) {
      let s = '<g transform="translate(' + cx + ',72)' + (flip ? ' scale(-1,1)' : '') + '">';
      if (st === "boot") {
        s += P('M-12 -32 L10 -32 L12 -4 C12 2 24 2 24 10 L-20 10 C-20 2 -14 0 -14 -4 Z', c, 1.4);
        s += P('M-20 6 L24 6', sub, 1.4);
        s += P('M-12 -24 L10 -24', sub, 1.2);
      } else if (st === "sandal") {
        s += P('M-20 6 Q0 12 20 6 L18 10 Q0 15 -18 10 Z', c, 1.4);
        s += P('M-12 -14 L-12 8 M12 -14 L12 8 M-12 -10 L10 4 M12 -10 L-10 4', sub, 1.4);
      } else {
        s += P('M-12 -14 L10 -14 C12 -3 22 -2 22 6 L-20 6 C-20 -2 -14 -5 -12 -14 Z', c, 1.4);
        s += P('M-20 6 L22 6 L22 11 L-20 11 Z', sub, 1.3);
        if (st === "maryjane") s += P('M-10 -4 Q0 2 10 -4', sub, 1.4) + C(0, -1, 2.5, sub, 1.1);
        else s += P('M-5 -9 L5 -9 M-4 -4 L6 -4', ink, 1.1);
      }
      return s + '</g>';
    }
    out.push(one(42, false) + one(78, true));
    return wrap(out.join(""));
  }
  const ACC_BOX = {
    beret: [48, 2, 212, 112], bow: [168, 48, 72, 32], glasses: [84, 124, 152, 56],
    scarf: [126, 198, 70, 74], headband: [78, 52, 164, 72], bag: [120, 210, 106, 98],
    beanie: [64, 42, 190, 78], flower: [188, 52, 48, 48], catear: [82, 26, 156, 92],
    sunglasses: [82, 130, 156, 48], necklace: [134, 210, 52, 36], satchel: [122, 210, 108, 100]
  };
  function accessoryThumb(item) {
    const b = ACC_BOX[item.style] || [100, 40, 120, 80];
    const s = Math.min(94 / b[2], 94 / b[3]);
    const tx = 60 - (b[0] + b[2] / 2) * s, ty = 60 - (b[1] + b[3] / 2) * s;
    return wrap('<g transform="translate(' + tx.toFixed(1) + ',' + ty.toFixed(1) + ') scale(' + s.toFixed(3) + ')">' + accessory(item, "tilt") + '</g>');
  }
  function hairThumb(item) {
    const h = head("calm", "tilt"), f = face("calm", "tilt");
    return '<svg class="item-svg" viewBox="70 24 180 188" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      C(160, 124, 70, "rgba(248,220,229,.28)", 0) +
      hairBack(item, "tilt") + h + f + hairFront(item, "tilt") + '</svg>';
  }
  function smallPreview(cat, item) {
    if (cat === "top") return topThumb(item);
    if (cat === "bottom") return bottomThumb(item);
    if (cat === "shoes") return shoeThumb(item);
    if (cat === "accessory") return accessoryThumb(item);
    return hairThumb(item);
  }

  /* ---------------- 组装与局部更新 ---------------- */
  function shell() {
    return '<svg class="mw-figure" viewBox="0 0 320 460" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="换装人物">' +
      defs() +
      groundShadow() +
      '<g class="mw-sway"><g class="mw-breathe">' +
      LAYERS.filter(function (n) { return n !== "bubble"; }).map(function (n) {
        return '<g id="mwLayer-' + n + '" class="mw-layer-' + n + '"></g>';
      }).join("") +
      '</g></g>' +
      '<g id="mwLayer-bubble" class="mw-layer-bubble"></g></svg>';
  }
  function layerMap(outfit, mood, pose) {
    const p = POSES.indexOf(pose) >= 0 ? pose : "tilt";
    return {
      hairBack:  hairBack(find(outfit.hair), p),
      body:      body(),
      legs:      legs(),
      bottom:    bottom(find(outfit.bottom)),
      shoes:     shoes(find(outfit.shoes)),
      upperArm:  upperArms(p),
      foreArm:   foreArms(p),
      hand:      hands(p),
      top:       top(find(outfit.top), find(outfit.bottom)),
      sleeves:   sleeves(find(outfit.top), p),
      head:      head(mood, p),
      face:      face(mood, p),
      hairFront: hairFront(find(outfit.hair), p),
      accessory: accessory(find(outfit.accessory), p),
      bubble:    ""
    };
  }
  function find(id) {
    const cats = window.MW.CLOTHES;
    for (const k in cats) {
      const a = cats[k];
      for (let i = 0; i < a.length; i++) if (a[i].id === id) return a[i];
    }
    return cats.hair[0];
  }

  function mount(host, outfit, mood, pose) {
    if (!host) return;
    const p = POSES.indexOf(pose) >= 0 ? pose : (host.dataset.pose || "tilt");
    host.dataset.pose = p;
    if (!host.querySelector("svg.mw-figure")) host.innerHTML = shell();
    const svg = host.querySelector("svg.mw-figure");
    const map = layerMap(outfit, mood, p);
    LAYERS.forEach(function (n) {
      const g = svg.querySelector("#mwLayer-" + n);
      if (g && n !== "bubble") g.innerHTML = map[n];
    });
  }
  function setPose(host, outfit, mood, pose) {
    if (!host || POSES.indexOf(pose) < 0) return;
    host.dataset.pose = pose;
    mount(host, outfit, mood, pose);
    const svg = host.querySelector("svg.mw-figure");
    if (svg) {
      svg.classList.remove("is-pop"); void svg.offsetWidth; svg.classList.add("is-pop");
      setTimeout(function () { svg.classList.remove("is-pop"); }, 460);
    }
  }
  function currentPose(host) { return host && host.dataset ? (host.dataset.pose || "tilt") : "tilt"; }
  function bounce(host, sparkleHost, spin) {
    if (!host) return;
    host.classList.remove("is-bounce");
    void host.offsetWidth;
    host.classList.add("is-bounce");
    setTimeout(function () { host.classList.remove("is-bounce"); }, 620);
    if (spin) {
      const svg = host.querySelector("svg.mw-figure");
      if (svg) {
        svg.classList.remove("is-spin"); void svg.offsetWidth; svg.classList.add("is-spin");
        setTimeout(function () { svg.classList.remove("is-spin"); }, 760);
      }
    }
    if (sparkleHost) window.MWApp && window.MWApp.sparkleBurst && window.MWApp.sparkleBurst(sparkleHost);
  }
  function innerMarkup(outfit, mood, pose) {
    const map = layerMap(outfit, mood, pose);
    return LAYERS.map(function (n) { return '<g class="mw-layer-' + n + '">' + map[n] + '</g>'; }).join("");
  }
  function fullPreview(outfit, mood, pose) {
    return '<svg class="item-svg" viewBox="56 22 208 408" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><radialGradient id="mwGroundSh" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0" stop-color="#B65F78" stop-opacity=".28"/>' +
        '<stop offset=".58" stop-color="#B65F78" stop-opacity=".14"/>' +
        '<stop offset="1" stop-color="#B65F78" stop-opacity="0"/>' +
      '</radialGradient></defs>' +
      groundShadow() + innerMarkup(outfit, mood, pose) + '</svg>';
  }
  return {
    mount: mount, setBubble: setBubble, bounce: bounce, setPose: setPose, currentPose: currentPose,
    smallPreview: smallPreview, fullPreview: fullPreview, innerMarkup: innerMarkup,
    groundShadow: groundShadow,
    SHOE_BOTTOM_Y: SHOE_BOTTOM_Y, SHADOW_DY: SHADOW_DY, SHADOW_RX: SHADOW_RX, SHADOW_RY: SHADOW_RY,
    LAYERS: LAYERS, POSES: POSES, POSE_LABEL: POSE_LABEL
  };
})();
