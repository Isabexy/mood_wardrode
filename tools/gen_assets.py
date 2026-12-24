# -*- coding: utf-8 -*-
"""
《心情衣橱·天气日记》像素风素材生成器
逐像素绘制，逻辑画布放大后 NEAREST 插值，保留清晰像素块质感。
所有人物/服装共用 60x90 逻辑画布 (x10 = 600x900 透明底)，保证图层叠加严丝合缝。
背景用 160x100 (x8 = 1280x800)，心情图标 20x20 (x8 = 160x160)，目标图标 12x12 (x8 = 96x96)。
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")

def canvas(w, h, scale, bg=(0, 0, 0, 0)):
    im = Image.new("RGBA", (w, h), bg)
    return im, ImageDraw.Draw(im)

def save(im, rel, scale):
    path = os.path.join(ROOT, rel.replace("/", os.sep))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out = im.resize((im.width * scale, im.height * scale), Image.NEAREST)
    out.save(path, "PNG", optimize=True)
    print("OK", rel, out.size)

def R(d, x0, y0, x1, y1, c):
    """画逻辑像素矩形 (含端点)"""
    d.rectangle([x0, y0, x1, y1], fill=c)

def C(c):
    if isinstance(c, str):
        c = c.lstrip("#")
        return tuple(int(c[i:i+2], 16) for i in (0, 2, 4)) + (255,)
    return c

# ============ 调色板 ============
SKIN   = C("#f7d9c0")
SKIN_S = C("#e9bda0")   # 皮肤阴影
INK    = C("#4a3b36")   # 五官
CHEEK  = C("#f2a7a0")
MOUTH  = C("#d98279")
WHITE  = C("#ffffff")

# ---------------------------------------------------------------
# 人物底图 base.png (60x90 透明底)
# ---------------------------------------------------------------
def draw_base():
    im, d = canvas(60, 90, 10)
    # 腿
    R(d, 24, 56, 29, 79, SKIN); R(d, 31, 56, 36, 79, SKIN)
    R(d, 24, 56, 25, 79, SKIN_S); R(d, 31, 56, 32, 79, SKIN_S)
    # 脚
    R(d, 23, 79, 29, 83, SKIN); R(d, 31, 79, 37, 83, SKIN)
    # 躯干打底（浅肤色，供上衣覆盖）
    R(d, 21, 31, 39, 57, SKIN)
    R(d, 21, 31, 22, 57, SKIN_S)
    # 手臂
    R(d, 16, 33, 21, 55, SKIN); R(d, 39, 33, 44, 55, SKIN)
    R(d, 16, 33, 17, 55, SKIN_S); R(d, 43, 33, 44, 55, SKIN_S)
    # 手
    R(d, 16, 54, 20, 58, SKIN); R(d, 40, 54, 44, 58, SKIN)
    # 脖子
    R(d, 28, 27, 32, 32, SKIN); R(d, 28, 27, 29, 32, SKIN_S)
    # 头（圆润像素轮廓）
    R(d, 23, 10, 37, 12, SKIN)
    R(d, 21, 13, 39, 15, SKIN)
    R(d, 20, 16, 40, 25, SKIN)
    R(d, 21, 26, 39, 28, SKIN)
    R(d, 23, 29, 37, 30, SKIN)
    # 耳朵
    R(d, 19, 20, 20, 23, SKIN); R(d, 40, 20, 41, 23, SKIN)
    # 脸阴影
    R(d, 20, 24, 20, 25, SKIN_S); R(d, 40, 24, 40, 25, SKIN_S)
    # 五官
    R(d, 25, 20, 26, 22, INK); R(d, 33, 20, 34, 22, INK)
    R(d, 25, 20, 25, 20, WHITE); R(d, 33, 20, 33, 20, WHITE)
    R(d, 23, 23, 24, 24, CHEEK); R(d, 35, 23, 36, 24, CHEEK)
    R(d, 29, 25, 31, 25, MOUTH)
    save(im, "characters/base.png", 10)

# ---------------------------------------------------------------
# 发型 hair (60x90 透明底)
# ---------------------------------------------------------------
def draw_hair_01():  # 齐刘海短发 · 栗棕
    im, d = canvas(60, 90, 10)
    c, s = C("#7c5a47"), C("#634535")
    R(d, 22, 8, 38, 11, c); R(d, 20, 11, 40, 14, c)
    R(d, 19, 14, 41, 19, c); R(d, 19, 19, 21, 26, c); R(d, 39, 19, 41, 26, c)
    R(d, 21, 14, 39, 17, c)  # 齐刘海
    R(d, 20, 11, 40, 12, s); R(d, 19, 14, 20, 19, s)
    save(im, "clothing/hair/hair_01.png", 10)

def draw_hair_02():  # 亚麻卷发 · 金
    im, d = canvas(60, 90, 10)
    c, s = C("#d6b07a"), C("#bd945e")
    R(d, 21, 8, 39, 11, c); R(d, 19, 11, 41, 15, c)
    R(d, 18, 15, 42, 19, c)
    # 左右波浪卷
    for y in (19, 24, 29, 34):
        R(d, 16, y, 21, y+4, c); R(d, 39, y, 44, y+4, c)
    R(d, 20, 15, 40, 17, c)
    R(d, 18, 15, 19, 19, s); R(d, 41, 15, 42, 19, s)
    save(im, "clothing/hair/hair_02.png", 10)

def draw_hair_03():  # 高马尾 · 深蓝黑
    im, d = canvas(60, 90, 10)
    c, s = C("#3d4a63"), C("#2c374d")
    R(d, 22, 8, 38, 11, c); R(d, 20, 11, 40, 15, c)
    R(d, 19, 15, 41, 18, c); R(d, 19, 18, 21, 25, c); R(d, 39, 18, 41, 24, c)
    # 马尾向左后翘起
    R(d, 42, 12, 45, 16, c); R(d, 43, 16, 47, 22, c)
    R(d, 44, 22, 47, 29, c); R(d, 45, 29, 47, 34, s)
    R(d, 21, 11, 39, 12, s)
    save(im, "clothing/hair/hair_03.png", 10)

# ---------------------------------------------------------------
# 上衣 top (60x90 透明底)
# ---------------------------------------------------------------
def top_base(d, c, s, collar=None):
    R(d, 20, 31, 40, 56, c)          # 躯干
    R(d, 16, 33, 21, 52, c); R(d, 39, 33, 44, 52, c)  # 袖
    R(d, 16, 33, 17, 52, s); R(d, 43, 33, 44, 52, s)  # 袖阴影
    R(d, 20, 31, 21, 56, s)          # 侧阴影
    if collar: R(d, 27, 31, 33, 33, collar)

def draw_top_01():  # 奶油针织衫
    im, d = canvas(60, 90, 10)
    c, s = C("#fff2dc"), C("#ead7b8")
    top_base(d, c, s, collar=C("#f4e2c5"))
    for y in range(36, 54, 4): R(d, 22, y, 38, y, s)  # 针织横纹
    save(im, "clothing/top/top_01.png", 10)

def draw_top_02():  # 蜜桃卫衣
    im, d = canvas(60, 90, 10)
    c, s = C("#f5c0bf"), C("#e2a3a2")
    top_base(d, c, s)
    R(d, 25, 30, 35, 33, C("#fbd8d7"))   # 帽兜
    R(d, 25, 46, 35, 52, s)              # 口袋
    R(d, 26, 47, 34, 51, c)
    save(im, "clothing/top/top_02.png", 10)

def draw_top_03():  # 雾霾蓝衬衫
    im, d = canvas(60, 90, 10)
    c, s = C("#aec8dd"), C("#8fadc7")
    top_base(d, c, s)
    R(d, 27, 31, 29, 34, WHITE); R(d, 31, 31, 33, 34, WHITE)  # 领
    for y in range(36, 55, 5): R(d, 30, y, 30, y+1, s)       # 纽扣线
    save(im, "clothing/top/top_03.png", 10)

# ---------------------------------------------------------------
# 下装 bottom (60x90 透明底)
# ---------------------------------------------------------------
def draw_bottom_01():  # 浅色牛仔裤
    im, d = canvas(60, 90, 10)
    c, s = C("#7e9ec4"), C("#6889b0")
    R(d, 22, 55, 38, 62, c)
    R(d, 22, 62, 29, 78, c); R(d, 31, 62, 38, 78, c)
    R(d, 22, 55, 23, 78, s); R(d, 37, 55, 38, 78, s)
    R(d, 24, 58, 35, 58, s)  # 腰线
    save(im, "clothing/bottom/bottom_01.png", 10)

def draw_bottom_02():  # 卡其半裙
    im, d = canvas(60, 90, 10)
    c, s = C("#cbb89d"), C("#b49f83")
    R(d, 23, 55, 37, 60, c)
    R(d, 21, 60, 39, 69, c); R(d, 20, 69, 40, 72, c)
    R(d, 20, 71, 40, 72, s)
    for x in (25, 30, 35): R(d, x, 61, x, 71, s)  # 褶
    save(im, "clothing/bottom/bottom_02.png", 10)

def draw_bottom_03():  # 灰色阔腿裤
    im, d = canvas(60, 90, 10)
    c, s = C("#8b919b"), C("#727883")
    R(d, 21, 55, 39, 62, c)
    R(d, 20, 62, 29, 79, c); R(d, 31, 62, 40, 79, c)
    R(d, 20, 62, 21, 79, s); R(d, 39, 62, 40, 79, s)
    save(im, "clothing/bottom/bottom_03.png", 10)

# ---------------------------------------------------------------
# 鞋子 shoes (60x90 透明底)
# ---------------------------------------------------------------
def draw_shoes_01():  # 小白鞋
    im, d = canvas(60, 90, 10)
    c, s = C("#f5f5f0"), C("#d6d6cf")
    R(d, 22, 78, 29, 84, c); R(d, 31, 78, 38, 84, c)
    R(d, 21, 83, 29, 85, s); R(d, 31, 83, 39, 85, s)
    save(im, "clothing/shoes/shoes_01.png", 10)

def draw_shoes_02():  # 棕色短靴
    im, d = canvas(60, 90, 10)
    c, s = C("#9c6b4e"), C("#7d523b")
    R(d, 23, 74, 29, 84, c); R(d, 31, 74, 37, 84, c)
    R(d, 22, 82, 29, 85, s); R(d, 31, 82, 38, 85, s)
    save(im, "clothing/shoes/shoes_02.png", 10)

def draw_shoes_03():  # 红色球鞋
    im, d = canvas(60, 90, 10)
    c, s = C("#d96b6b"), C("#b85252")
    R(d, 22, 78, 29, 84, c); R(d, 31, 78, 38, 84, c)
    R(d, 21, 83, 29, 85, WHITE); R(d, 31, 83, 39, 85, WHITE)
    R(d, 24, 80, 27, 80, WHITE); R(d, 33, 80, 36, 80, WHITE)
    save(im, "clothing/shoes/shoes_03.png", 10)

# ---------------------------------------------------------------
# 配饰 accessory (60x90 透明底)
# ---------------------------------------------------------------
def draw_accessory_01():  # 贝雷帽
    im, d = canvas(60, 90, 10)
    c, s = C("#e0a96d"), C("#c48e55")
    R(d, 20, 4, 41, 8, c); R(d, 18, 6, 42, 11, c)
    R(d, 21, 11, 40, 12, s); R(d, 30, 2, 32, 4, c)  # 帽顶小揪
    save(im, "clothing/accessory/accessory_01.png", 10)

def draw_accessory_02():  # 格纹围巾
    im, d = canvas(60, 90, 10)
    c, s = C("#e89aa0"), C("#d17e85")
    R(d, 24, 29, 36, 34, c); R(d, 25, 34, 30, 47, c)
    for y in (31, 38, 43): R(d, 25, y, 35, y, s)
    save(im, "clothing/accessory/accessory_02.png", 10)

def draw_accessory_03():  # 斜挎小包
    im, d = canvas(60, 90, 10)
    c, s = C("#a1887f"), C("#826b63")
    # 斜带
    for i in range(14):
        R(d, 22+i, 32+i, 23+i, 33+i, s)
    R(d, 36, 48, 44, 57, c); R(d, 36, 48, 44, 49, s)
    R(d, 39, 52, 41, 53, C("#e8d5a8"))  # 搭扣
    save(im, "clothing/accessory/accessory_03.png", 10)

# ---------------------------------------------------------------
# 天气背景 (160x100 -> 1280x800)
# ---------------------------------------------------------------
def grad(d, w, h, top, bot):
    for y in range(h):
        t = y / max(1, h-1)
        col = tuple(int(top[i]*(1-t)+bot[i]*t) for i in range(3)) + (255,)
        R(d, 0, y, w, y, col)

def cloud(d, x, y, c, s=1):
    R(d, x, y+3*s, x+18*s, y+6*s, c)
    R(d, x+3*s, y, x+9*s, y+5*s, c)
    R(d, x+8*s, y-2*s, x+14*s, y+5*s, c)
    R(d, x+13*s, y+2*s, x+17*s, y+6*s, c)

def draw_bg_sunny():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (255, 224, 150), (255, 246, 224))
    # 太阳
    R(d, 122, 12, 138, 28, C("#ffd15c"))
    R(d, 125, 9, 135, 31, C("#ffd15c"))
    R(d, 119, 15, 141, 25, C("#ffd15c"))
    cloud(d, 16, 18, WHITE); cloud(d, 70, 30, C("#fffdf8"))
    # 草地
    R(d, 0, 82, 159, 99, C("#cfe2a8")); R(d, 0, 82, 159, 84, C("#b9d28f"))
    save(im, "weather/sunny_bg.png", 8)

def draw_bg_cloudy():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (205, 218, 232), (238, 242, 246))
    cloud(d, 10, 20, WHITE, 2); cloud(d, 90, 14, C("#f4f7fa"), 2)
    cloud(d, 45, 48, C("#e9eef3"), 1)
    R(d, 0, 84, 159, 99, C("#d8e0d2"))
    save(im, "weather/cloudy_bg.png", 8)

def draw_bg_rainy():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (158, 180, 205), (223, 232, 240))
    cloud(d, 8, 14, C("#8ea4bd"), 2); cloud(d, 88, 10, C("#859cb6"), 2)
    rain = C("#6f97c0")
    for x in range(6, 158, 9):
        for y in range(40, 92, 14):
            R(d, x + ((y//14)%3)*2, y, x + ((y//14)%3)*2, y+4, rain)
    R(d, 0, 90, 159, 99, C("#b9c8d6"))
    save(im, "weather/rainy_bg.png", 8)

def draw_bg_foggy():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (222, 227, 232), (236, 238, 240))
    for y in (26, 44, 62, 78):
        c = C("#f6f8fa")
        R(d, 0, y, 159, y+7, c)
        R(d, 20, y-3, 110, y+3, c)
    save(im, "weather/foggy_bg.png", 8)

def draw_bg_sunset():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (255, 168, 130), (255, 230, 213))
    R(d, 66, 44, 94, 72, C("#ff9d6b"))  # 落日
    R(d, 70, 40, 90, 76, C("#ff9d6b"))
    # 远山
    R(d, 0, 74, 159, 99, C("#c98a7a"))
    R(d, 0, 70, 40, 76, C("#c98a7a")); R(d, 100, 68, 159, 76, C("#c98a7a"))
    R(d, 0, 82, 159, 99, C("#b17468"))
    save(im, "weather/sunset_bg.png", 8)

def draw_bg_snowy():
    im, d = canvas(160, 100, 8)
    grad(d, 160, 100, (196, 222, 242), (234, 243, 251))
    # 雪山
    R(d, 0, 76, 159, 99, WHITE)
    R(d, 15, 64, 45, 78, C("#e6f1fa")); R(d, 25, 56, 35, 64, WHITE)
    R(d, 100, 60, 140, 78, C("#e6f1fa")); R(d, 112, 52, 125, 60, WHITE)
    for x in range(8, 156, 14):
        for y in range(10, 70, 18):
            R(d, x + (y%5), y, x + (y%5), y+1, WHITE)
    save(im, "weather/snowy_bg.png", 8)

# ---------------------------------------------------------------
# 心情图标 (20x20 -> 160x160 圆形像素表情)
# ---------------------------------------------------------------
def mood_face(bg, eyes, mouth, extra=None):
    im, d = canvas(20, 20, 8)
    c = C(bg)
    # 圆形脸
    R(d, 6, 2, 13, 3, c); R(d, 4, 4, 15, 5, c)
    R(d, 3, 6, 16, 13, c); R(d, 4, 14, 15, 15, c); R(d, 6, 16, 13, 17, c)
    # 眼睛
    for (x, y) in eyes:
        R(d, x, y, x+1, y+1, INK)
    # 嘴
    for (x, y) in mouth:
        R(d, x, y, x, y, INK)
    if extra: extra(d)
    return im

def draw_moods():
    # 开心：弯眼 + 大笑
    im = mood_face("#ffd66b", [(6,7),(12,7)], [(8,12),(9,13),(10,13),(11,12)])
    save(im, "mood/happy.png", 8)
    # 平静：平眼 + 浅笑
    im = mood_face("#a8d5ba", [(6,8),(12,8)], [(8,12),(9,12),(10,12),(11,12)])
    save(im, "mood/calm.png", 8)
    # 难过：垂眼 + 向下嘴 + 泪
    def sad_extra(d): R(d, 6, 10, 6, 12, C("#7db6e0"))
    im = mood_face("#9fc3e0", [(6,7),(12,7)], [(8,13),(9,12),(10,12),(11,13)], sad_extra)
    save(im, "mood/sad.png", 8)
    # 焦虑：波浪嘴 + 汗
    def anx_extra(d): R(d, 15, 5, 15, 7, C("#8ec8e8"))
    im = mood_face("#c9c3d6", [(6,7),(12,7)], [(7,12),(8,13),(9,12),(10,13),(11,12),(12,13)], anx_extra)
    save(im, "mood/anxious.png", 8)
    # 兴奋：星星眼 + 大笑
    im = mood_face("#ffb38a", [(6,6),(6,8),(12,6),(12,8)], [(7,11),(8,13),(9,13),(10,13),(11,13),(12,11)])
    save(im, "mood/excited.png", 8)
    # 疲惫：眯眼 + 平嘴
    im = mood_face("#c5cbd4", [(6,8),(7,8),(12,8),(13,8)], [(9,12),(10,12)])
    save(im, "mood/tired.png", 8)

def draw_goal_icon():
    im, d = canvas(12, 12, 8)
    c = C("#f4dfc8")
    R(d, 2, 1, 9, 10, c); R(d, 2, 1, 9, 2, C("#e6c8a6"))
    # 对勾
    g = C("#5fa67a")
    R(d, 4, 6, 4, 7, g); R(d, 5, 7, 5, 8, g)
    R(d, 6, 6, 6, 7, g); R(d, 7, 5, 7, 6, g); R(d, 8, 4, 8, 5, g)
    save(im, "goals/goal_icon.png", 8)

if __name__ == "__main__":
    draw_base()
    draw_hair_01(); draw_hair_02(); draw_hair_03()
    draw_top_01(); draw_top_02(); draw_top_03()
    draw_bottom_01(); draw_bottom_02(); draw_bottom_03()
    draw_shoes_01(); draw_shoes_02(); draw_shoes_03()
    draw_accessory_01(); draw_accessory_02(); draw_accessory_03()
    draw_bg_sunny(); draw_bg_cloudy(); draw_bg_rainy()
    draw_bg_foggy(); draw_bg_sunset(); draw_bg_snowy()
    draw_moods()
    draw_goal_icon()
    print("DONE: 29 assets")
