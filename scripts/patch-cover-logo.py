import json
import sys
from pathlib import Path

from PIL import Image


def is_logo(r, g, b):
    if r > 145 and g > 145 and b > 145:
        return True
    if r > 80 and b > 70 and g < 170 and r > g + 15 and b > g - 20:
        return True
    return False


def is_white(r, g, b):
    return r > 185 and g > 185 and b > 185


def erase_box(pixels, x0, y0, x1, y1):
    for y in range(y0, y1 + 1):
        left = pixels[x0 - 2, y]
        right = pixels[x1 + 2, y]
        span = max(1, x1 - x0)
        for x in range(x0, x1 + 1):
            blend = (x - x0) / span
            pixels[x, y] = tuple(
                int(left[channel] * (1 - blend) + right[channel] * blend) for channel in range(3)
            )


def headline_box(pixels):
    counts = {
        x: sum(1 for y in range(232, 340) if is_white(*pixels[x, y])) for x in range(50, 620)
    }
    word_end = 70
    for x in range(80, 560):
        if counts[x] > 14:
            word_end = x
    if word_end < 200:
        raise SystemExit("No se encontró el nombre pintado en la portada.")

    min_x, min_y, max_x, max_y = 9999, 9999, 0, 0
    right = min(word_end + 6, 548)
    for y in range(228, 348):
        for x in range(50, right + 1):
            if is_white(*pixels[x, y]):
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)

    pad = 7
    return max(8, min_x - pad), max(8, min_y - pad), min(548, max_x + pad), min(352, max_y + pad)


def main():
    source = Path(sys.argv[1])
    target = Path(sys.argv[2])
    meta_path = Path(sys.argv[3])
    image = Image.open(source).convert("RGB")
    pixels = image.load()
    width, height = image.size

    min_x, min_y, max_x, max_y = width, height, 0, 0
    found = 0
    for y in range(90, 195):
        for x in range(40, 455):
            if is_logo(*pixels[x, y]):
                found += 1
                min_x = min(min_x, x)
                min_y = min(min_y, y)
                max_x = max(max_x, x)
                max_y = max(max_y, y)
    if found < 500:
        raise SystemExit(f"No se encontró el logo de portada ({found} px).")

    pad = 8
    x0 = max(8, min_x - pad)
    y0 = max(8, min_y - pad)
    x1 = min(468, max_x + pad)
    y1 = min(210, max_y + pad)

    erase_box(pixels, x0, y0, x1, y1)
    title_x0, title_y0, title_x1, title_y1 = headline_box(pixels)
    erase_box(pixels, title_x0, title_y0, title_x1, title_y1)

    image.save(target, "PNG", optimize=True)
    meta_path.write_text(
        json.dumps(
            {
                "x": x0,
                "y": y0,
                "width": x1 - x0 + 1,
                "height": y1 - y0 + 1,
                "titleX": title_x0,
                "titleY": title_y0,
                "titleWidth": title_x1 - title_x0 + 1,
                "titleHeight": title_y1 - title_y0 + 1,
                "imageWidth": width,
                "imageHeight": height,
            }
        ),
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
