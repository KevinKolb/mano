# Cuts a finished book cover out of its plain background: python3 covers/cutout.py picture.png out.webp
# Made for the New Orleans cover. STOP closes the gap at the top right, where pale pages touch the pale background.
import sys
from PIL import Image, ImageDraw, ImageFilter

STOP = [(1032, 76), (1040, 90)]
BOTTOM = 1300
picture = Image.open(sys.argv[1]).convert("RGB")
# The shadow under the book is darker than the gold bands on its spine, so the bottom strip has its own cutoff.
grey = picture.convert("L")
wall = grey.point(lambda light: 255 if light > 120 else 0)
strip = (0, BOTTOM, grey.width, grey.height)
wall.paste(grey.crop(strip).point(lambda light: 255 if light > 80 else 0), strip)
ImageDraw.Draw(wall).line(STOP, fill=0, width=3)
for corner in [(0, 0), (wall.width - 1, 0), (0, wall.height - 1), (wall.width - 1, wall.height - 1)]:
    if wall.getpixel(corner) == 255: ImageDraw.floodfill(wall, corner, 128)
mask = wall.point(lambda v: 0 if v == 128 else 255)
# Drop specks, then pull the edge in past the pale fringe and soften it.
mask = mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))
picture.putalpha(mask)
picture = picture.crop(mask.point(lambda v: 255 if v > 20 else 0).getbbox())
picture.save(sys.argv[2], quality=88, method=6)
print(picture.size)
