# Builds small looping GIFs from the PNG frames written by:  electron tools/tester/run-smoke.js --frames=DIR ...
#   python tools/make-gifs.py DIR [OUTDIR] [fps] [maxMB]
# One shared palette per GIF (sampled from several frames) keeps colours stable, no dithering, and every frame after
# the first only stores the pixels that changed (the rest is transparent), so mostly-still scenes stay small.
import sys, os, glob
import numpy as np
from PIL import Image

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else src
fps = float(sys.argv[3]) if len(sys.argv) > 3 else 15
maxb = float(sys.argv[4] if len(sys.argv) > 4 else 2.9) * 1e6
os.makedirs(out, exist_ok=True)


def build(frames, dest):
    w, h = frames[0].size
    picks = frames[:: max(1, len(frames) // 6)][:6]
    strip = Image.new('RGB', (w, h * len(picks)))
    for i, f in enumerate(picks):
        strip.paste(f, (0, h * i))
    pal = strip.quantize(colors=255, method=Image.Quantize.FASTOCTREE)  # index 255 stays free = transparent
    idx = [np.array(f.quantize(palette=pal, dither=Image.Dither.NONE)) for f in frames]
    palette = pal.getpalette()[: 255 * 3] + [0, 0, 0]
    ims = []
    for i, a in enumerate(idx):
        b = a.copy()
        if i:
            b[a == idx[i - 1]] = 255
        im = Image.fromarray(b.astype(np.uint8), 'P')
        im.putpalette(palette)
        ims.append(im)
    ims[0].save(dest, save_all=True, append_images=ims[1:], duration=round(1000 / fps), loop=0, transparency=255, disposal=1, optimize=False)
    return os.path.getsize(dest)


for world in sorted(d for d in os.listdir(src) if os.path.isdir(os.path.join(src, d))):
    files = sorted(glob.glob(os.path.join(src, world, '*.png')))
    if not files:
        continue
    frames = [Image.open(f).convert('RGB') for f in files]
    dest = os.path.join(out, world + '.gif')
    size = build(frames, dest)
    # itch.io rejects images over 3 MB: shrink until it fits
    while size > maxb and frames[0].size[0] > 480:
        frames = [f.resize((int(f.size[0] * 0.85), int(f.size[1] * 0.85)), Image.LANCZOS) for f in frames]
        size = build(frames, dest)
    print(f'{world}.gif {size / 1e6:.1f} MB ({len(frames)} frames, {frames[0].size[0]}x{frames[0].size[1]})')
