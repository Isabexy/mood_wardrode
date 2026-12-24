# ASSETS_CHECKLIST · 素材清单与替换说明

> **历史留档**：当前版本已改为分层 SVG 与代码绘制，人物、40 件服装、四房间与天气粒子均不依赖图片；以下像素风素材清单仅作早期版本留档参考。

共 **29 个**素材位，均已由 `tools/gen_assets.py` 生成像素风 PNG 并放入 `assets/`，打开即生效。所有路径相对 `index.html`，使用 `/` 分隔符。删除或改名任一图片会自动回退为「占位色块 + 文件名」。

> 占位色即 `ASSETS` 配置中的 `ph` 值，也是图片加载失败时的 fallback 颜色。
> **对齐要点**：人物底图与 15 件服装全部为 **600×900 透明底、同坐标系**，因此换装时严丝合缝；若替换为手绘/其他素材，也请保持这一画布规格与对齐。下表「尺寸」列为实际生成尺寸。

## 1. 人物底图（1 个）

| key | 相对路径 | 建议尺寸 | 占位色 | 外部处理 |
|---|---|---|---|---|
| characters/base | `assets/characters/base.png` | 600×900 | `#f0e0d2` | 透明底、作为所有服装对齐基准画布 |

## 2. 服装图层（15 个，5 类 × 3 件）

> ⚠️ **全部服装最终素材必须由你在外部软件完成透明底抠图 + 与人物底图同画布对齐**，再放入对应路径。Canva 生成的仅为参考/底稿。

### 发型 hair
| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| hair_01 | `assets/clothing/hair/hair_01.png` | 600×900 | `#8d6e63` | 齐刘海短发 |
| hair_02 | `assets/clothing/hair/hair_02.png` | 600×900 | `#d7b98e` | 亚麻卷发 |
| hair_03 | `assets/clothing/hair/hair_03.png` | 600×900 | `#3f4b6b` | 高马尾 |

### 上衣 top
| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| top_01 | `assets/clothing/top/top_01.png` | 600×900 | `#fff3e0` | 奶油针织衫 |
| top_02 | `assets/clothing/top/top_02.png` | 600×900 | `#f7c5c5` | 蜜桃卫衣 |
| top_03 | `assets/clothing/top/top_03.png` | 600×900 | `#b8d0e0` | 雾霾蓝衬衫 |

### 下装 bottom
| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| bottom_01 | `assets/clothing/bottom/bottom_01.png` | 600×900 | `#7e9ec4` | 浅色牛仔裤 |
| bottom_02 | `assets/clothing/bottom/bottom_02.png` | 600×900 | `#cbb89d` | 卡其半裙 |
| bottom_03 | `assets/clothing/bottom/bottom_03.png` | 600×900 | `#8b919b` | 灰色阔腿裤 |

### 鞋子 shoes
| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| shoes_01 | `assets/clothing/shoes/shoes_01.png` | 600×900 | `#f5f5f0` | 小白鞋 |
| shoes_02 | `assets/clothing/shoes/shoes_02.png` | 600×900 | `#9c6b4e` | 棕色短靴 |
| shoes_03 | `assets/clothing/shoes/shoes_03.png` | 600×900 | `#d96b6b` | 红色球鞋 |

### 配饰 accessory
| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| accessory_01 | `assets/clothing/accessory/accessory_01.png` | 600×900 | `#e0a96d` | 贝雷帽 |
| accessory_02 | `assets/clothing/accessory/accessory_02.png` | 600×900 | `#e89aa0` | 格纹围巾 |
| accessory_03 | `assets/clothing/accessory/accessory_03.png` | 600×900 | `#a1887f` | 斜挎小包 |

## 3. 天气背景（6 个）

> 天气**粒子**由 Canvas 代码生成，不需要图片；以下为背景图，缺失时用占位色。

| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| sunny | `assets/weather/sunny_bg.png` | 1280×800 | `#fff6e0` | 晴天背景 |
| cloudy | `assets/weather/cloudy_bg.png` | 1280×800 | `#eef2f6` | 多云背景 |
| rainy | `assets/weather/rainy_bg.png` | 1280×800 | `#dfe8f0` | 雨天背景 |
| foggy | `assets/weather/foggy_bg.png` | 1280×800 | `#eceef0` | 雾天背景 |
| sunset | `assets/weather/sunset_bg.png` | 1280×800 | `#ffe6d5` | 晚霞背景 |
| snowy | `assets/weather/snowy_bg.png` | 1280×800 | `#eaf3fb` | 雪天背景 |

## 4. 心情图标（6 个）

| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| happy | `assets/mood/happy.png` | 160×160 | `#ffd66b` | 开心 |
| calm | `assets/mood/calm.png` | 160×160 | `#a8d5ba` | 平静 |
| sad | `assets/mood/sad.png` | 160×160 | `#9fc3e0` | 难过 |
| anxious | `assets/mood/anxious.png` | 160×160 | `#c9c3d6` | 焦虑 |
| excited | `assets/mood/excited.png` | 160×160 | `#ffb38a` | 兴奋 |
| tired | `assets/mood/tired.png` | 160×160 | `#c5cbd4` | 疲惫 |

## 5. 目标图标（1 个）

| key | 相对路径 | 建议尺寸 | 占位色 | 占位名称 |
|---|---|---|---|---|
| goal_icon | `assets/goals/goal_icon.png` | 96×96 | `#f4dfc8` | 目标图标 |

## 替换步骤

1. 按 `CANVA_DESIGN_CHECKLIST.md` 在 Canva 打开对应设计底稿，导出 PNG（背景类可直接导出；人物/服装/图标需下一步处理）
2. 在外部软件对**人物底图与全部服装**做透明底抠图；所有服装按人物底图 `600×900` 的同一画布对齐，使各图层叠加后位置准确
3. 按上表文件名保存到 `assets/` 对应子目录（文件名必须完全一致，区分大小写）
4. 刷新 `index.html`：图片加载成功后自动覆盖占位块；若某张图删除或改名，会自动回退占位并显示该文件名
5. 需要改占位色或物品名称时，编辑 `index.html` 顶部 `ASSETS` 对象即可

## 命名与回退校验

- 图片路径写在 `index.html` 的 `ASSETS` / `slotHTML()` / `bgImg` 等处，均为相对路径
- 回退逻辑：`img` 默认隐藏，仅 `load` 成功且 `naturalWidth > 0` 时加 `is-loaded` 显示；否则露出 `.slot-ph` 占位块（含 `.ph-name` 物品名与 `.ph-file` 文件名）
