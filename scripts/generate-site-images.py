"""Generate the social card and ICO. Requires Pillow; pass local font files.

python3 scripts/generate-site-images.py --sans path/to/IBMPlexSans-Regular.ttf --mono path/to/IBMPlexMono-Regular.ttf
"""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--sans", required=True)
parser.add_argument("--mono", required=True)
args = parser.parse_args()
public = Path(__file__).resolve().parents[1] / "public"

def sans(size):
    return ImageFont.truetype(args.sans, size)

def mono(size):
    return ImageFont.truetype(args.mono, size)

image = Image.new("RGB", (1200, 630), "#111113")
draw = ImageDraw.Draw(image)
draw.rounded_rectangle((48, 42, 88, 82), radius=10, outline="#ececef", width=2)
for box, color in [((58, 53, 74, 56), "#ececef"), ((62, 62, 80, 65), "#a1a1aa"), ((62, 71, 73, 74), "#a1a1aa")]:
    draw.rounded_rectangle(box, radius=1, fill=color)
draw.text((103, 39), "editorthemes", font=sans(34), fill="#ececef")
draw.text((48, 123), "Color themes for every editor.", font=sans(64), fill="#f5f5f6")
draw.text((50, 215), "Find your palette. Preview your code. Make it yours.", font=sans(27), fill="#a1a1aa")

palettes = [
    ("Catppuccin", "#1e1e2e", "#cdd6f4", "#cba6f7", "#a6e3a1", "#89b4fa"),
    ("Tokyo Night", "#1a1b26", "#c0caf5", "#bb9af7", "#9ece6a", "#7aa2f7"),
    ("Monokai Pro", "#2d2a2e", "#fcfcfa", "#ff6188", "#ffd866", "#a9dc76"),
]
for i, (name, bg, fg, keyword, string, function) in enumerate(palettes):
    x, y, width, height = 48 + i * 374, 313, 356, 240
    draw.rounded_rectangle((x, y, x + width, y + height), radius=10, fill=bg, outline="#3a3a40", width=1)
    for j, color in enumerate(["#5f5f68", "#5f5f68", "#5f5f68"]):
        draw.ellipse((x + 15 + j * 14, y + 17, x + 21 + j * 14, y + 23), fill=color)
    draw.text((x + 80, y + 9), name, font=sans(20), fill=fg)
    draw.line((x, y + 42, x + width, y + 42), fill="#3a3a40")
    lines = [
        [("const ", keyword), ("theme ", fg), ("= {", fg)],
        [("  name", function), (": ", fg), ('"your next favorite"', string), (",", fg)],
        [("  colors", function), (": ", fg), ("[", fg)],
        [("    ", fg), ('"inspiration"', string), (",", fg)],
        [("    ", fg), ('"focus"', string), (",", fg)],
        [("  ]", fg)],
        [("};", fg)],
    ]
    for line_index, tokens in enumerate(lines):
        tx, ty = x + 20, y + 59 + line_index * 23
        for value, color in tokens:
            draw.text((tx, ty), value, font=mono(15), fill=color)
            tx += draw.textlength(value, font=mono(15))
draw.text((48, 581), "VS Code  /  JetBrains  /  Zed  /  Neovim  /  and more", font=mono(17), fill="#a1a1aa")
draw.text((951, 579), "editorthemes.com", font=sans(23), fill="#ececef")
image.save(public / "social-preview.png", optimize=True)

icon = Image.new("RGBA", (256, 256), (0, 0, 0, 0))
d = ImageDraw.Draw(icon)
d.rounded_rectangle((8, 8, 248, 248), radius=56, fill="#18181b")
for box, color in [((64, 72, 152, 96), "#ececef"), ((88, 120, 192, 144), "#a1a1aa"), ((88, 168, 144, 192), "#a1a1aa")]:
    d.rounded_rectangle(box, radius=12, fill=color)
icon.save(public / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
