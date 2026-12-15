"""Shrink a photo for Nature's Numbers and save it into src/class/photos/img/.

Usage (from the repo folder):
  python3 tools/photos.py src/class/photos/inbox/my-photo.png my-photo-id
  python3 tools/photos.py IN.png ID --size 480 --crop 0,0,1,0.9 --quality 74

--crop takes left,top,right,bottom as fractions of the picture (0..1).
Writes src/class/photos/img/ID.jpg (sRGB, no metadata, longest side --size px).
Every photo is built into the page, so keep each one small: aim for under 45 KB.
"""
import argparse, os, sys
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("id")
ap.add_argument("--size", type=int, default=480)
ap.add_argument("--quality", type=int, default=74)
ap.add_argument("--crop", default="")
a = ap.parse_args()

im = Image.open(a.src)
if im.mode in ("RGBA", "LA", "P"):
    im = im.convert("RGBA"); bg = Image.new("RGB", im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[-1]); im = bg
im = im.convert("RGB")
if a.crop:
    l, t, r, b = (float(x) for x in a.crop.split(","))
    W, H = im.size
    im = im.crop((round(l * W), round(t * H), round(r * W), round(b * H)))
im.thumbnail((a.size, a.size), Image.LANCZOS)
out = os.path.join(os.path.dirname(__file__), "..", "src", "class", "photos", "img", f"{a.id}.jpg")
im.save(out, "JPEG", quality=a.quality, optimize=True, progressive=True)
kb = os.path.getsize(out) / 1024
print(f"{os.path.normpath(out)}  {im.size[0]}x{im.size[1]}  {kb:.0f} KB")
if kb > 60: print("  bigger than 60 KB: try --size 400 or --quality 68", file=sys.stderr)
