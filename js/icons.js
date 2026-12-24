/* 统一贴纸/线性 SVG 图标（替换系统 emoji，全部本地内联） */
window.MWIcons = (function () {
  "use strict";
  const P = {
    house:      '<path d="M3 11.2 12 4l9 7.2"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    wardrobe:   '<rect x="4" y="3.5" width="16" height="17" rx="2.5"/><path d="M12 3.5v17"/><path d="M9.5 11v2M14.5 11v2"/>',
    mood:       '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c1 1.8 2.2 2.5 3.5 2.5s2.5-.7 3.5-2.5"/><circle cx="9" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r=".9" fill="currentColor" stroke="none"/>',
    diary:      '<path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3V4.5Z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M9 8.5h6M9 11h4"/>',
    goal:       '<path d="M12 3.5 14.4 8.5l5.5.8-4 3.9.9 5.5-4.8-2.5-4.8 2.5.9-5.5-4-3.9 5.5-.8L12 3.5Z"/>',
    bed:        '<path d="M3 18v-7h18v7"/><path d="M3 14h18"/><path d="M5.5 11V8.5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2V11"/><path d="M3 18v2M21 18v2"/>',
    sun:        '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2M5.5 5.5l1.6 1.6M16.9 16.9l1.6 1.6M18.5 5.5l-1.6 1.6M7.1 16.9l-1.6 1.6"/>',
    book:       '<path d="M12 6C9.5 4.5 6 4.5 3.5 5.5v13C6 17.5 9.5 17.5 12 19"/><path d="M12 6c2.5-1.5 6-1.5 8.5-.5v13c-2.5-1-6-1-8.5.5"/><path d="M12 6v13"/>',
    flower:     '<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5c-1.5-3.5 1.5-5.5 2.5-3.5M14.5 12c3.5-1.5 5.5 1.5 3.5 2.5M12 14.5c1.5 3.5-1.5 5.5-2.5 3.5M9.5 12c-3.5 1.5-5.5-1.5-3.5-2.5M12 19v2"/>',
    shuffle:    '<path d="M4 7h3c4 0 5 10 9 10h4"/><path d="M17 14l3 3-3 3"/><path d="M4 17h3c1.6 0 2.8-1.6 3.8-3.4"/><path d="M17 4l3 3-3 3"/><path d="M14 7c1-.8 2-1.3 3-1.3h3"/>',
    reset:      '<path d="M4.5 10a8 8 0 1 1 1 6"/><path d="M4.5 5.5V10H9"/>',
    camera:     '<rect x="3" y="6.5" width="18" height="13" rx="2.5"/><path d="M8 6.5 9.5 4h5L16 6.5"/><circle cx="12" cy="13" r="3.4"/>',
    left:       '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    right:      '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    plus:       '<path d="M12 5v14M5 12h14"/>',
    ask:        '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.2 1-1.2 2"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/>',
    cloud:      '<path d="M7 18h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.2A4.2 4.2 0 0 0 7 18Z"/>',
    rain:       '<path d="M7 14.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6-1.2A4.2 4.2 0 0 0 7 14.5Z"/><path d="M8.5 17.5 7.5 20M12.5 17.5 11.5 20M16.5 17.5 15.5 20"/>',
    fog:        '<path d="M5 9h14M4 13h16M6 17h12"/>',
    sunset:     '<path d="M4 17h16"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 5v2M5.5 9l1.5 1.5M18.5 9 17 10.5"/>',
    snow:       '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="m10 5 2 2 2-2M10 19l2-2 2 2"/>',
    spark:      '<path d="M12 3 14 9.5 20.5 12 14 14.5 12 21 10 14.5 3.5 12 10 9.5 12 3Z"/>',
    check:      '<path d="m5 12.5 4.5 4.5L19 7"/>',
    trash:      '<path d="M5 7h14M9.5 7V5h5v2M7 7l.8 12.5h8.4L17 7"/>',
    heart:      '<path d="M12 20s-7-4.6-7-9.5a4 4 0 0 1 7-2.5 4 4 0 0 1 7 2.5C19 15.4 12 20 12 20Z"/>',
    gear:       '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.6 4.6l1.7 1.7M17.7 17.7l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.6 19.4l1.7-1.7M17.7 6.3l1.7-1.7"/>',
    pin:        '<path d="M12 21s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
    note:       '<path d="M6 3.5h9l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M15 3.5v4h4M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
    pose:       '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v6M8 10.5l4-1.5 4 1.5M12 14l-3 6M12 14l3 6"/>',
    lock:       '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'
  };
  const ALIAS = { sunny: "sun", cloudy: "cloud", rainy: "rain", foggy: "fog", snowy: "snow", sunset: "sunset" };
  function svg(name, cls) {
    const key = ALIAS[name] || name;
    const d = P[key] || P.spark;
    return '<svg class="' + (cls || "ic") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  function hydrate(scope) {
    (scope || document).querySelectorAll("[data-ic]").forEach(function (n) {
      const k = n.getAttribute("data-ic");
      if (k && (P[k] || ALIAS[k])) n.innerHTML = svg(k, "ic");
    });
  }
  return { svg: svg, hydrate: hydrate, has: function (k) { return !!(P[k] || ALIAS[k]); } };
})();
