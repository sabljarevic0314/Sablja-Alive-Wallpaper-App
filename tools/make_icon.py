"""Generate the app icon: a Cat Laser cat peeking over the Sablja "S", cross-eyed at a laser dot on its nose.

    python tools/make_icon.py        (needs Pillow; dev-only)

Same family as the other Sablja apps: gradient rounded tile, white S, a curved sabre crossing it.
Writes assets/icon.png (1024), assets/icon.ico (16..256), assets/tray.png (64) and tools/icon_preview.png.
Run `node tools/make-icon.js` afterwards to copy the .ico into build/.
Sizes <= 48 px get a simplified drawing.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
FONT = Path(r"C:\Windows\Fonts\seguibl.ttf")  # Segoe UI Black

TOP, BOTTOM = (92, 110, 235), (28, 30, 96)       # dusk periwinkle -> night indigo
GOLD, GOLD_DARK = (255, 200, 61), (214, 146, 18)
STEEL, STEEL_DARK = (246, 247, 250), (196, 202, 212)
GRIP = (40, 32, 36)
FUR, FUR_DARK, CREAM = (247, 150, 58), (205, 98, 30), (255, 232, 200)
LINE = (74, 38, 26)
PINK = (255, 150, 170)
LASER = (255, 30, 50)


def _gradient(size: int) -> Image.Image:
    g = Image.linear_gradient("L").resize((size * 2, size * 2)).rotate(45, resample=Image.BICUBIC)
    g = g.crop((size // 2, size // 2, size // 2 + size, size // 2 + size))
    return Image.composite(Image.new("RGB", (size, size), BOTTOM), Image.new("RGB", (size, size), TOP), g)


def _sabre(S: int, simple: bool) -> Image.Image:
    k = S / 1024
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = 512, 620

    def P(x, y):
        return ((cx + x) * k, (cy + y) * k)

    tip, guard = -400, 170
    half = 24 if simple else 16

    def curve(x):
        t = (guard - x) / (guard - tip)
        return -38 * t * t
    xs = list(range(tip + 50, guard + 1, 10))
    top = [P(x, curve(x) - half) for x in xs]
    bottom = [P(x, curve(x) + half) for x in reversed(xs)]
    tip_pt = P(tip, curve(tip) - half * 0.4)
    d.polygon([tip_pt, *top, *bottom], fill=STEEL)
    d.polygon([tip_pt, *[P(x, curve(x)) for x in xs], *bottom], fill=STEEL_DARK)
    gw, gh = (30, 82) if simple else (26, 74)
    d.rounded_rectangle([P(guard, -gh), P(guard + gw, gh)], radius=10 * k, fill=GOLD)
    grip_end = guard + gw + (95 if simple else 110)
    gr = 26 if simple else 20
    d.rounded_rectangle([P(guard + gw - 2, -gr), P(grip_end, gr)], radius=6 * k, fill=GRIP)
    if not simple:
        for bx in range(guard + gw + 22, grip_end - 10, 30):
            d.line([P(bx - 8, -gr + 2), P(bx + 8, gr - 2)], fill=GOLD_DARK, width=int(6 * k))
    pr = 28 if simple else 22
    d.ellipse([P(grip_end - 4, -pr), P(grip_end - 4 + 2 * pr, pr)], fill=GOLD)
    p0, p1, p2 = (guard + gw / 2, gh - 6), ((guard + grip_end) / 2 + 10, gh + 70), (grip_end + pr - 6, pr - 4)
    pts = [P((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
             (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / 30 for i in range(31))]
    d.line(pts, fill=GOLD, width=int((24 if simple else 18) * k), joint="curve")
    return layer.rotate(45, resample=Image.BICUBIC, center=(cx * k, cy * k))


def _cat(S: int, simple: bool, cx: float, cy: float) -> tuple[Image.Image, Image.Image]:
    """Chubby orange cat peeking over the S, cross-eyed at a laser dot on its nose.
    Returns (head, paws): the head goes behind the S, the paws hook over its top edge."""
    k = S / 1024
    layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    paws = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    lw = max(1, int((12 if simple else 9) * k))

    def B(x0, y0, x1, y1):
        return [(cx + x0) * k, (cy + y0) * k, (cx + x1) * k, (cy + y1) * k]

    def P(x, y):
        return ((cx + x) * k, (cy + y) * k)

    rx, ry = (175, 140) if simple else (160, 128)
    # ears (behind head)
    for s in (-1, 1):
        outer = [P(s * 150, -40), P(s * 128, -175), P(s * 40, -110)]
        d.polygon(outer, fill=FUR, outline=LINE, width=lw)
        if not simple:
            d.polygon([P(s * 128, -62), P(s * 120, -145), P(s * 62, -104)], fill=PINK)
    # head
    d.ellipse(B(-rx, -ry, rx, ry), fill=FUR, outline=LINE, width=lw)
    if not simple:
        for x, h in ((-34, 58), (0, 72), (34, 58)):  # tabby forehead stripes
            d.rounded_rectangle(B(x - 9, -ry + 6, x + 9, -ry + h), radius=9 * k, fill=FUR_DARK)
        d.ellipse(B(-80, 22, 80, ry - 4), fill=CREAM)  # muzzle
    # cross-eyed eyes: pupils squeezed toward the nose / laser dot
    er, pr = (44, 26) if simple else (40, 21)
    for s in (-1, 1):
        ex, ey = s * 66, -18
        d.ellipse(B(ex - er, ey - er, ex + er, ey + er), fill=(255, 255, 255), outline=LINE, width=lw)
        px, py = ex - s * (er - pr - 4), ey + 12
        d.ellipse(B(px - pr, py - pr, px + pr, py + pr), fill=LINE)
        if not simple:
            d.ellipse(B(px - pr * 0.55 + 4, py - pr * 0.75, px - pr * 0.1 + 4, py - pr * 0.3), fill=(255, 255, 255))
    # nose + laser dot right on it
    ny = 42
    d.polygon([P(-17, ny - 6), P(17, ny - 6), P(0, ny + 12)], fill=PINK, outline=LINE)
    if not simple:
        d.line([P(0, ny + 12), P(0, ny + 26)], fill=LINE, width=lw)
        d.arc(B(-30, ny + 6, 0, ny + 38), 20, 160, fill=LINE, width=lw)   # "w" mouth
        d.arc(B(0, ny + 6, 30, ny + 38), 20, 160, fill=LINE, width=lw)
        for s in (-1, 1):  # whiskers
            for dy, tilt in ((-4, -14), (14, 6)):
                d.line([P(s * 92, ny + dy), P(s * 200, ny + dy + tilt)], fill=LINE, width=max(1, int(5 * k)))
        blush = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        for s in (-1, 1):
            ImageDraw.Draw(blush).ellipse(B(s * 112 - 24, 26, s * 112 + 24, 48), fill=(255, 110, 120, 150))
        layer.alpha_composite(blush.filter(ImageFilter.GaussianBlur(3 * k)))
        d = ImageDraw.Draw(layer)
    # paws hooked over the S edge
    pd = ImageDraw.Draw(paws)
    pw, ph, py0 = (62, 44, 104) if simple else (54, 38, 120)
    for s in (-1, 1):
        px = s * 104
        pd.ellipse(B(px - pw, py0, px + pw, py0 + ph * 2), fill=FUR, outline=LINE, width=lw)
        if not simple:
            for t in (-16, 16):
                pd.line([P(px + t, py0 + ph * 2 - 4), P(px + t, py0 + ph * 2 - 24)], fill=LINE, width=lw)
    # laser glow
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gr = 40 if simple else 42
    ImageDraw.Draw(glow).ellipse(B(-gr, ny - gr + 2, gr, ny + gr + 2), fill=LASER + (200,))
    layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(14 * k)))
    dr = 17 if simple else 14
    d = ImageDraw.Draw(layer)
    d.ellipse(B(-dr, ny + 2 - dr, dr, ny + 2 + dr), fill=LASER)
    d.ellipse(B(-dr * 0.45, ny + 2 - dr * 0.45, dr * 0.45, ny + 2 + dr * 0.45), fill=(255, 220, 220))
    return layer, paws


def render(size: int, simple: bool | None = None) -> Image.Image:
    simple = size <= 48 if simple is None else simple
    S = max(size * 4, 1024)
    k = S / 1024
    margin, radius = (24, 210) if simple else (56, 230)
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).rounded_rectangle([margin * k, margin * k, S - margin * k, S - margin * k],
                                           radius=radius * k, fill=255)
    img.paste(_gradient(S), (0, 0), mask)
    if not simple:  # a few stars: it's a wallpaper that lives at night too
        d = ImageDraw.Draw(img)
        for x, y, r in ((190, 200, 9), (840, 190, 7), (790, 820, 8), (240, 840, 6), (880, 520, 5), (150, 520, 5)):
            d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(255, 240, 200))

    font = ImageFont.truetype(str(FONT), int((760 if simple else 700) * k))
    pos = (S / 2, S / 2 + (110 if simple else 125) * k)
    s_top = ImageDraw.Draw(img).textbbox(pos, "S", font=font, anchor="mm")[1] / k

    # back to front: cat head, S (hides its chin), sabre, paws hooked over the S
    head, paws = _cat(S, simple, 505 if simple else 500, s_top - (72 if simple else 88))
    img.alpha_composite(head)
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((pos[0], pos[1] + 14 * k), "S", font=font, anchor="mm", fill=(10, 10, 50, 110))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(12 * k)))
    ImageDraw.Draw(img).text(pos, "S", font=font, anchor="mm", fill=(255, 255, 255, 255))

    sabre = _sabre(S, simple)
    shadow_src = sabre.copy()
    shadow_src.alpha_composite(paws)
    shadow = Image.new("RGBA", (S, S), (10, 10, 50, 0))
    shadow.putalpha(shadow_src.getchannel("A").point(lambda a: a * 0.45))
    img.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(10 * k)), (int(8 * k), int(14 * k)))
    img.alpha_composite(sabre)
    img.alpha_composite(paws)
    img.putalpha(Image.composite(img.getchannel("A"), Image.new("L", (S, S), 0), mask))
    return img.resize((size, size), Image.LANCZOS)


def main() -> None:
    OUT.mkdir(exist_ok=True)
    big = render(1024)
    big.save(OUT / "icon.png")
    render(64, simple=True).save(OUT / "tray.png")
    sizes = [16, 24, 32, 48, 64, 128, 256]
    frames = {s: render(s) for s in sizes}
    frames[256].save(OUT / "icon.ico", sizes=[(s, s) for s in sizes], append_images=[frames[s] for s in sizes if s != 256])
    sheet = Image.new("RGBA", (1024 + 40 + 256 + 20, 1024), (255, 255, 255, 255))
    sheet.alpha_composite(big, (0, 0))
    y = 20
    for s in (256, 64, 48, 32, 24, 16):
        sheet.alpha_composite(frames[s], (1064, y))
        y += s + 20
    sheet.save(ROOT / "tools" / "icon_preview.png")
    print("wrote assets/icon.png, assets/icon.ico, assets/tray.png, tools/icon_preview.png")


if __name__ == "__main__":
    main()
