# CANVA_DESIGN_CHECKLIST · 可画设计底稿清单

> **历史留档**：当前版本不使用 Canva，全部美术由本地分层 SVG 与代码绘制完成。以下底稿记录仅作早期方案留档参考。

> **状态：Canva 可画连接器已连接，已通过 Canva MCP 生成 12 份可编辑设计底稿**（每类 4 个候选方案）。但因 `canva.cn` 设计链接与缩略图在当前网络下均返回 403（「请稍候… 我们会尽快恢复你的设计进程」），无法打开或导出图片。
>
> ✅ **实际落地方案**：用户随后授权「用 Canvas 像素风完成全部绘画」，已由 `tools/gen_assets.py` 逐像素绘制 29 张 PNG 并应用到 `assets/`，游戏现为完整像素风美术版（见 `README.md`、`ASSETS_CHECKLIST.md`）。
>
> ⚠️ 本清单保留 Canva 底稿链接供你在网络恢复后打开参考、二次改稿；Canva 产出的是**可编辑设计稿 / 底稿 / 参考稿**，**不是最终换装图层**。

## 一、已生成的设计底稿链接（Canva MCP）

### A. 角色与服装设定参考稿（4 个候选）
| # | 设计链接 | 用途 |
|---|---|---|
| A1 | https://www.canva.cn/d/0i8XFgKSU2thNeq | 人物底图 + 发型/上衣/下装/鞋子/配饰款式参考 |
| A2 | https://www.canva.cn/d/IJoHw9jV1XiEFbf | 同上（备选方案） |
| A3 | https://www.canva.cn/d/M76G2hywmha8Vsn | 同上（备选方案） |
| A4 | https://www.canva.cn/d/CLhaYaEh4RXJkuQ | 同上（备选方案） |

### B. 六种天气背景参考稿（4 个候选）
| # | 设计链接 | 用途 |
|---|---|---|
| B1 | https://www.canva.cn/d/jUpt3vHDkc_70sO | 晴/多云/雨/雾/晚霞/雪 背景氛围参考 |
| B2 | https://www.canva.cn/d/6pU5XzKyMuHH7FQ | 同上（备选方案） |
| B3 | https://www.canva.cn/d/ccHyrK14GtwyP3f | 同上（备选方案） |
| B4 | https://www.canva.cn/d/HyLKEaDRbYAm8LX | 同上（备选方案） |

### C. 心情图标与目标图标参考稿（4 个候选）
| # | 设计链接 | 用途 |
|---|---|---|
| C1 | https://www.canva.cn/d/LTXzPk1IVGIB5R1 | 6 个心情图标 + 目标勾选图标参考 |
| C2 | https://www.canva.cn/d/xPDzHqpfRWkjBpi | 同上（备选方案） |
| C3 | https://www.canva.cn/d/MqpfTrUJm85TzKX | 同上（备选方案） |
| C4 | https://www.canva.cn/d/rr8cvoRNUDzUc15 | 同上（备选方案） |

> 说明：Canva MCP 的 `generate-design` 返回可编辑设计链接，导出操作请在打开的设计稿内点「下载」完成（PNG/JPG）。上面是真实生成的设计链接，未虚构导出文件。

## 二、逐项素材设计规范

「是否可画直接导出」指能否在 Canva 内导出后基本直接用；「透明底处理」「画布对齐」两项均需你在外部软件完成。

| 素材项 | 建议尺寸 | 导出格式 | 目标路径 | 可画直接导出 | 需外部透明底处理 | 需与人物底图对齐 | 对应底稿 |
|---|---|---|---|---|---|---|---|
| 人物底图参考 | 600×900 | PNG | `assets/characters/base.png` | 否（需抠图） | **是** | 基准画布 | A1~A4 |
| 发型 hair_01~03 | 400×300 | PNG | `assets/clothing/hair/hair_0X.png` | 否 | **是** | **是** | A1~A4 |
| 上衣 top_01~03 | 420×360 | PNG | `assets/clothing/top/top_0X.png` | 否 | **是** | **是** | A1~A4 |
| 下装 bottom_01~03 | 400×380 | PNG | `assets/clothing/bottom/bottom_0X.png` | 否 | **是** | **是** | A1~A4 |
| 鞋子 shoes_01~03 | 360×180 | PNG | `assets/clothing/shoes/shoes_0X.png` | 否 | **是** | **是** | A1~A4 |
| 配饰 accessory_01~03 | 280×220 | PNG | `assets/clothing/accessory/accessory_0X.png` | 否 | **是** | **是** | A1~A4 |
| 晴天背景 | 1280×800 | PNG/JPG | `assets/weather/sunny_bg.png` | **是** | 否 | 否 | B1~B4 |
| 多云背景 | 1280×800 | PNG/JPG | `assets/weather/cloudy_bg.png` | **是** | 否 | 否 | B1~B4 |
| 雨天背景 | 1280×800 | PNG/JPG | `assets/weather/rainy_bg.png` | **是** | 否 | 否 | B1~B4 |
| 雾天背景 | 1280×800 | PNG/JPG | `assets/weather/foggy_bg.png` | **是** | 否 | 否 | B1~B4 |
| 晚霞背景 | 1280×800 | PNG/JPG | `assets/weather/sunset_bg.png` | **是** | 否 | 否 | B1~B4 |
| 雪天背景 | 1280×800 | PNG/JPG | `assets/weather/snowy_bg.png` | **是** | 否 | 否 | B1~B4 |
| 心情图标 happy~tired（6 个） | 160×160 | PNG | `assets/mood/<mood>.png` | 圆形底可导出 | 建议（透明底） | 否 | C1~C4 |
| 目标图标 goal_icon | 96×96 | PNG | `assets/goals/goal_icon.png` | 圆形底可导出 | 建议（透明底） | 否 | C1~C4 |
| 天气粒子 | — | 代码生成 | 无（Canvas 绘制） | 不适用 | 不适用 | 不适用 | 不经过 Canva |

## 三、明确标注：必须由你外部处理的环节

1. **服装图层（15 件）+ 人物底图（1 件）**：Canva 产出的是**参考稿/底稿**，不能作为最终换装图层。你需要在外部软件（Photoshop / 醒图 / remove.bg 等）逐件完成：
   - 透明底抠图（去掉背景）
   - 统一画布尺寸与坐标，与 `characters/base.png` 对齐，保证叠加后头发在头上、上衣在身上、鞋子在脚下
2. **背景图（6 张）**：满幅风景，可画导出后基本可直接用，按需裁成 1280×800
3. **图标（7 个）**：可画导出后裁切为正方形/圆形，建议做透明底以适配浅色面板
4. **天气粒子**：完全由 `index.html` 内的 Canvas 代码绘制，不经 Canva、不使用图片

## 四、从底稿到最终素材的推荐流程

1. 在 A/B/C 三组中各挑一份最满意的设计链接，打开 Canva 继续编辑定稿
2. 背景 6 张：Canva 下载 PNG → 直接放入 `assets/weather/`
3. 人物与 15 件服装：从底稿导出 → 外部软件抠透明底 + 按 `base.png` 画布对齐 → 按 `ASSETS_CHECKLIST.md` 文件名放入 `assets/`
4. 图标 7 个：导出裁切 → 放入 `assets/mood/` 与 `assets/goals/`
5. 刷新 `index.html`，图片自动覆盖占位块；任一文件缺失或改名会回退为「占位色块 + 文件名」
