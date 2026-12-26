"""Draw the Bookshelf's own covers, for books whose usual cover painting is not free in India, or that have none.

A cover painted by someone who died after 1965 is still under copyright in India, though the book's words are free,
so those books get a cover drawn here instead: the title and author in the site's own type, under drawings of what the book is
about, in one of many colours. pipeline/library.py uses data/covers/<book>.png in place of the painting, on the site and inside the EPUB.

usage: python pipeline/covers.py      (needs Playwright and Google Chrome) then python pipeline/redraw.py and npm run build
"""
import base64
import hashlib
import json
import re
from html import escape
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "covers"

# the books whose covers are drawn here and kept in data/covers. pipeline/library.py and pipeline/redraw.py use them
HAND = [
    "a-princess-of-mars", "pirates-of-venus", "the-count-of-monte-cristo", "the-great-gatsby", "the-man-who-was-thursday",
    "the-wind-in-the-willows", "leaves-of-grass", "the-first-men-in-the-moon", "last-and-first-men", "t-s-eliot-poetry",
    "the-sound-and-the-fury", "herman-melville-short-fiction", "red-harvest", "craig-kennedy-stories", "john-silence-stories", "the-mummy",
    "the-golden-threshold", "ancient-ballads-and-legends-of-hindustan", "the-song-celestial", "shakuntala-and-other-works",
    "twenty-two-goblins",
]


# The site's fonts, inlined: a page made from a string cannot load files from the disk
FONTS = {name: base64.b64encode((ROOT / "src" / "assets" / "fonts" / f"{name}.woff2").read_bytes()).decode() for name in ("rubik", "figtree")}


# ---- the covers of Project Gutenberg's books: a scene of the book's own, or the book's own old artwork in a frame ----

# data/cover-scenes.json: for each book, drawings chosen for what it is about (the first is the main one, no two books share it)
SCENES = json.loads((ROOT / "data" / "cover-scenes.json").read_text(encoding="utf-8"))
# the drawings used, from game-icons.net (CC BY 3.0, see NOTICE), each a path in a 512 by 512 square
ICONS = json.loads((ROOT / "data" / "cover-icons.json").read_text(encoding="utf-8"))

# (background, main drawing, second colour, ink)
PALETTES = [("#14213d", "#f4b942", "#24365e", "#fdf3da"), ("#2b2140", "#ff8a7a", "#43325f", "#fdeee6"), ("#7d1f45", "#ffb3c1", "#a02f5c", "#fff0ee"),
            ("#0f5257", "#ffb347", "#17757a", "#fff4dc"), ("#a8431f", "#ffe0a3", "#c85f33", "#fff3df"), ("#0d0f2b", "#5ee7df", "#242a5c", "#eafcff"),
            ("#17121c", "#b8f2a0", "#2d2338", "#f1f7e8"), ("#3b308f", "#ffd24a", "#5446b5", "#fff6d6"), ("#f4e7d3", "#a8325a", "#e7c9a0", "#3a1f2b"),
            ("#5c0f1c", "#f2c14e", "#86202f", "#fff1d8"), ("#e9e2d0", "#2f5d62", "#cfc3a4", "#17302f"), ("#33443a", "#e3bd77", "#4a6052", "#f8efdb"),
            ("#6b4a3a", "#f6d3a8", "#8a6450", "#fff3e6"), ("#20543a", "#d3ec6e", "#2f7350", "#f3fbe2"), ("#e8dcc8", "#a33d28", "#d5c2a0", "#35190f"),
            ("#24476b", "#f2b48a", "#33618f", "#fbf1e6"), ("#4a5d23", "#f2cc8f", "#647a35", "#fdf8e6"), ("#1d6f8f", "#ffe27a", "#2d8bad", "#ffffff"),
            ("#f08a24", "#2f256f", "#ffb25c", "#2a1b05"), ("#f3c9d3", "#4b1d52", "#e7a6b8", "#2f1134"), ("#101820", "#ff6f59", "#22303d", "#fff1ea"),
            ("#cfe3d4", "#1f4d3a", "#a9cbb4", "#0f2a1f"), ("#8c2f39", "#ffd9b0", "#a9444f", "#fff5ea"), ("#f2d16b", "#5a2a0c", "#e0b443", "#2e1503")]


# for a book with its original artwork: (background, ink)
MOUNTS = [("#1d2b3a", "#f7ead2"), ("#4a1f24", "#f9e6cf"), ("#23392e", "#f3ecd6"), ("#2e2347", "#f4ecff")]


def icon(name, x, y, size, colour, opacity=1.0, turn=0):
    spin = f' transform="rotate({turn} {x} {y})"' if turn else ""
    return (f'<g{spin} opacity="{opacity}"><svg x="{x - size / 2:.0f}" y="{y - size / 2:.0f}" width="{size}" height="{size}" viewBox="0 0 512 512">'
            f'<path fill="{colour}" d="{ICONS[name]}"/></svg></g>')


def chosen(slug, title):
    """The book's drawings. A book not yet in data/cover-scenes.json (one a later run adds) is given a drawing whose name
    is in its title, or else one that is no other book's main drawing, picked by its address"""
    if slug in SCENES:
        return SCENES[slug]
    taken = {names[0] for names in SCENES.values()}
    free = sorted(set(ICONS) - taken)
    h = hashlib.sha256(slug.encode()).digest()
    named = [n for w in re.findall(r"[a-z]{4,}", title.lower()) for n in sorted(ICONS) if w in n.split("-") or w.rstrip("s") in n.split("-")]
    main = next((n for n in named if n not in taken), free[int.from_bytes(h[:4], "big") % len(free)])
    return [main, free[int.from_bytes(h[4:8], "big") % len(free)]]


def scene(names, layout, bg, a, c, ink):
    """The picture above the title, in a 1080 by 1200 square: one of seven arrangements of the book's drawings"""
    main, x = names[0], names[1] if len(names) > 1 else names[0]
    y = names[2] if len(names) > 2 else x
    if layout == 0:  # a disc, with the lesser drawings in the corners above it
        return (f'<circle cx="540" cy="640" r="370" fill="{c}"/>' + icon(main, 540, 640, 500, a)
                + icon(x, 210, 270, 170, ink, .85, -12) + icon(y, 870, 270, 170, ink, .85, 12))
    if layout == 1:  # an arched window
        return (f'<path d="M190 1040V580a350 350 0 0 1 700 0v460z" fill="{c}"/>' + icon(x, 540, 390, 200, ink, .9) + icon(main, 540, 750, 500, a)
                + f'<rect x="150" y="1040" width="780" height="34" rx="17" fill="{a}"/>')
    if layout == 2:  # a landscape: something in the sky, the book's own thing on the ground
        return (f'<circle cx="790" cy="370" r="175" fill="{c}"/>' + icon(x, 790, 370, 220, ink)
                + f'<path d="M0 940q270-110 540-40t540-20v180H0z" fill="{c}"/>' + icon(main, 440, 700, 540, a) + icon(y, 190, 330, 130, ink, .7))
    if layout == 3:  # a diamond
        return (f'<path d="M540 190L1010 660 540 1130 70 660z" fill="{c}"/><path d="M540 260L940 660 540 1060 140 660z" fill="none" stroke="{a}" '
                f'stroke-width="10" opacity=".6"/>' + icon(main, 540, 660, 460, a) + icon(x, 190, 280, 160, ink, .85) + icon(y, 890, 280, 160, ink, .85))
    if layout == 4:  # a wallpaper of the second drawing, a panel with the first
        tiles = "".join(icon(x if (i + j) % 2 else y, 120 + i * 210 + (j % 2) * 105, 230 + j * 190, 100, c) for i in range(5) for j in range(5))
        return tiles + f'<rect x="240" y="370" width="600" height="600" rx="70" fill="{bg}" stroke="{a}" stroke-width="16"/>' + icon(main, 540, 670, 440, a)
    if layout == 5:  # the main drawing large and leaning, past the edge
        return (f'<path d="M0 760L1080 400v640L0 1140z" fill="{c}"/>' + icon(main, 640, 660, 780, a, 1, -9) + icon(x, 220, 300, 220, ink, .9, 10)
                + icon(y, 190, 1010, 130, ink, .8, -14))
    # a band across, with the lesser drawings above and below it
    return (f'<rect x="0" y="380" width="1080" height="560" fill="{c}"/>' + icon(main, 540, 660, 480, a)
            + "".join(icon(x, at, 280, 120, ink, .85) for at in (320, 760)) + icon(y, 540, 1040, 130, ink, .85))


FRAMED = """<!DOCTYPE html><meta charset=utf-8><style>
@font-face {{ font-family: Rubik; font-weight: 700 900; src: url(data:font/woff2;base64,{rubik}) format("woff2"); }}
@font-face {{ font-family: Figtree; font-weight: 500 700; src: url(data:font/woff2;base64,{figtree}) format("woff2"); }}
html, body {{ margin: 0; }}
.cover {{ position: relative; width: 1080px; height: 1620px; overflow: hidden; background: {bg}; color: {ink}; text-align: center; }}
svg {{ position: absolute; left: 0; top: 40px; width: 1080px; height: 1200px; }}
.frame {{ position: absolute; inset: 38px; border: 5px solid {ink}; border-radius: 26px; opacity: .45; }}
.art {{ position: absolute; left: 110px; right: 110px; top: 160px; height: 930px; display: flex; align-items: center; justify-content: center; }}
.art img {{ height: 930px; max-width: 830px; object-fit: contain; border: 14px solid #f6efe0; box-shadow: 0 22px 40px #0007; }}
.text {{ position: absolute; left: 90px; right: 90px; bottom: 100px; display: grid; gap: 30px; justify-items: center; }}
h1 {{ margin: 0; font: 900 {size}px/.96 Rubik, sans-serif; letter-spacing: -.035em; text-wrap: balance; }}
p {{ margin: 0; font: 700 46px/1.15 Figtree, sans-serif; text-wrap: balance; }}
.text i {{ width: 110px; height: 8px; border-radius: 9px; background: currentColor; opacity: .6; }}
.mark {{ position: absolute; top: 84px; left: 0; right: 0; font: 700 30px Figtree, sans-serif; letter-spacing: .3em; opacity: .7; }}
</style><div class=cover>{picture}<div class=frame></div><div class=mark>THE BOOKSHELF</div><div class=text><h1>{title}</h1><i></i><p>{author}</p></div></div>"""


def design(slug, title, author, genres, art=None):
    """The page to photograph: art is the book's own old picture (JPEG or PNG bytes), if it has one that may be used"""
    h = hashlib.sha256(slug.encode()).digest()
    # the cover carries the short title (a subtitle or Gutenberg's "$b" would not fit)
    short = title.split(":")[0].split("[")[0].strip(" .")
    size = 140 if len(short) <= 14 else 116 if len(short) <= 26 else 90 if len(short) <= 48 else 70
    if art:
        bg, ink = MOUNTS[h[5] % len(MOUNTS)]
        picture = f'<div class=art><img src="data:image/jpeg;base64,{base64.b64encode(art).decode()}"></div>'
    else:
        bg, shape, second, ink = PALETTES[h[5] % len(PALETTES)]
        picture = f'<svg viewBox="0 0 1080 1200">{scene(chosen(slug, short), h[6] % 7, bg, shape, second, ink)}</svg>'
    return FRAMED.format(rubik=FONTS["rubik"], figtree=FONTS["figtree"], bg=bg, ink=ink, size=size, picture=picture,
                         title=escape(short), author=escape(author))


def main():
    library = {b["slug"]: b for b in json.loads((ROOT / "data" / "books.json").read_text(encoding="utf-8"))}
    # books from Project Gutenberg are drawn before pipeline/library.py first adds them, so their names come from here
    for entry in json.loads((ROOT / "data" / "gutenberg.json").read_text(encoding="utf-8")):
        slug = re.sub(r"[^a-z0-9]+", "-", entry["title"].lower().replace("’", "")).strip("-")
        library.setdefault(slug, entry)
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1080, "height": 1620})
        for slug in HAND:
            book = library.get(slug)
            if not book:
                print(f"not on the shelf: {slug}")
                continue
            html = design(slug, book["title"], book["author"], book["genres"])
            page.set_content(html)
            page.evaluate("document.fonts.ready.then(() => [...document.fonts].map(f => f.family + ' ' + f.status))")
            page.wait_for_timeout(200)
            page.locator(".cover").screenshot(path=str(OUT / f"{slug}.png"))
            print(f"data/covers/{slug}.png")
        browser.close()


if __name__ == "__main__":
    main()
