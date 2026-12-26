"""Draw the Bookshelf's own covers, for books whose usual cover painting is not free in India, or that have none.

A cover painted by someone who died after 1965 is still under copyright in India, though the book's words are free,
so those books get a cover drawn here instead: the title and author in the site's own type, on bold shapes in a colour
of their own. pipeline/library.py uses data/covers/<book>.png in place of the painting, on the site and inside the EPUB.

usage: python pipeline/covers.py      (needs Playwright and Google Chrome) then python pipeline/library.py and npm run build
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

# book: (background, shapes, ink, the motif: "sun", "waves", "rings", "stars", "bars", "leaves" or "grass")
COVERS = {
    "a-princess-of-mars": ("#b63a1a", "#e2702f", "#fff3dc", "sun"),
    "pirates-of-venus": ("#0f5e63", "#1c8f8a", "#eafff7", "waves"),
    "the-count-of-monte-cristo": ("#13294b", "#2b4f86", "#f5e9c8", "bars"),
    "the-great-gatsby": ("#0b1026", "#c9a227", "#f6e7b0", "rings"),
    "the-man-who-was-thursday": ("#3b308f", "#5f50c4", "#ffd24a", "stars"),
    "the-wind-in-the-willows": ("#2f5d2a", "#5b9844", "#fbf5d8", "leaves"),
    "leaves-of-grass": ("#5b6b1e", "#8fa133", "#fdf8df", "grass"),
    "the-first-men-in-the-moon": ("#1b1f3b", "#c7c9d9", "#fff7d6", "sun"),
    "last-and-first-men": ("#123c3a", "#2f7f73", "#e9fff6", "rings"),
    "t-s-eliot-poetry": ("#3a2e2a", "#8a6f5a", "#f7ead8", "waves"),
    "the-sound-and-the-fury": ("#2c2233", "#6b4f7a", "#f3e6d0", "bars"),
    "herman-melville-short-fiction": ("#12343f", "#2a6f7f", "#f1ead6", "waves"),
    "red-harvest": ("#6e1414", "#b5301f", "#fbe6c9", "sun"),
    "craig-kennedy-stories": ("#1c2b36", "#3f6a80", "#f4ecd8", "rings"),
    "john-silence-stories": ("#231a35", "#5a4582", "#ece3ff", "stars"),
    "the-mummy": ("#7a5a1c", "#c49a3a", "#fff5d9", "sun"),
    # Project Gutenberg books (data/gutenberg.json), which come with no painted cover
    "the-golden-threshold": ("#7a1f3d", "#d9a441", "#fff1d6", "sun"),
    "ancient-ballads-and-legends-of-hindustan": ("#1f3a5f", "#3f6fa3", "#fdf1d8", "waves"),
    "the-song-celestial": ("#14213d", "#e0a526", "#fbefd2", "rings"),
    "shakuntala-and-other-works": ("#2d5a3d", "#7fb069", "#fff6e0", "leaves"),
    "twenty-two-goblins": ("#2b1d4e", "#7e5bd6", "#ffe9a8", "stars"),
}

SHAPES = {
    "sun": '<circle cx="540" cy="700" r="330" fill="{shape}"/><circle cx="540" cy="700" r="230" fill="{bg}" opacity=".35"/>',
    "waves": "".join(f'<path d="M-40 {y} q135 -70 270 0 t270 0 t270 0 t270 0 t270 0" fill="none" stroke="{{shape}}" stroke-width="34" stroke-linecap="round"/>'
                     for y in range(420, 1100, 110)),
    "rings": "".join(f'<circle cx="540" cy="720" r="{r}" fill="none" stroke="{{shape}}" stroke-width="10" opacity="{o}"/>'
                     for r, o in ((120, 1), (200, .8), (280, .6), (360, .45), (440, .3))),
    "bars": "".join(f'<rect x="{x}" y="300" width="46" height="820" rx="23" fill="{{shape}}"/>' for x in range(170, 900, 130))
            + '<rect x="120" y="380" width="840" height="40" rx="20" fill="{shape}"/><rect x="120" y="1000" width="840" height="40" rx="20" fill="{shape}"/>',
    "leaves": "".join(f'<ellipse cx="{x}" cy="{y}" rx="34" ry="120" transform="rotate({r} {x} {y})" fill="{{shape}}"/>'
                      for x, y, r in ((300, 520, -30), (470, 470, 10), (650, 540, 35), (820, 470, -15), (380, 790, 25), (580, 760, -20),
                                      (760, 800, 15), (250, 1020, -10), (470, 1050, 30), (700, 1060, -25), (880, 1010, 20))),
    "grass": "".join(f'<path d="M{x} 1140 Q{x + d * 0.2} 800 {x + d} {top}" fill="none" stroke="{{shape}}" stroke-width="26" stroke-linecap="round"/>'
                     for x, d, top in ((150, 60, 520), (240, -40, 640), (330, 80, 420), (420, -20, 560), (510, 60, 380), (600, -50, 600),
                                       (690, 70, 460), (780, -30, 580), (870, 40, 430), (960, -60, 620))),
    "stars": "".join(f'<path d="M{x} {y} l18 46 46 18 -46 18 -18 46 -18 -46 -46 -18 46 -18z" fill="{{shape}}"/>'
                     for x, y in ((260, 520), (800, 430), (540, 760), (330, 980), (770, 900), (560, 470))),
}

PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: Rubik; font-weight: 700 900; src: url(data:font/woff2;base64,{rubik}) format("woff2"); }}
@font-face {{ font-family: Figtree; font-weight: 500 700; src: url(data:font/woff2;base64,{figtree}) format("woff2"); }}
html, body {{ margin: 0; }}
.cover {{ position: relative; width: 1080px; height: 1620px; overflow: hidden; background: {bg}; color: {ink}; }}
svg {{ position: absolute; inset: 0; width: 100%; height: 100%; }}
.text {{ position: absolute; left: 90px; right: 90px; bottom: 120px; display: grid; gap: 34px; }}
h1 {{ margin: 0; font: 900 {size}px/0.92 Rubik, sans-serif; letter-spacing: -0.03em; text-wrap: balance; }}
p {{ margin: 0; font: 700 50px/1.1 Figtree, sans-serif; letter-spacing: .01em; opacity: .92; }}
.mark {{ position: absolute; top: 90px; left: 90px; font: 700 34px Figtree, sans-serif; letter-spacing: .14em; text-transform: uppercase; opacity: .75; }}
</style></head><body><div class="cover">
<svg viewBox="0 0 1080 1620" aria-hidden="true">{shapes}</svg>
<div class="mark">The Bookshelf</div>
<div class="text"><h1>{title}</h1><p>{author}</p></div>
</div></body></html>"""


# The site's fonts, inlined: a page made from a string cannot load files from the disk
FONTS = {name: base64.b64encode((ROOT / "src" / "assets" / "fonts" / f"{name}.woff2").read_bytes()).decode() for name in ("rubik", "figtree")}


# ---- the covers of Project Gutenberg's books: a motif for the genre, or the book's own old artwork in a frame ----

# genre: (background, motif, second colour, ink)
GENRES = {"Mystery":[("#14213d","#f4b942","#24365e","#fdf3da"),("#2b2140","#ff6b6b","#43325f","#fdeee6")],
"Romance":[("#7d1f45","#ff9fb2","#a02f5c","#fff0ee"),("#c2476a","#ffd6c9","#d96a86","#fff8f2")],
"Adventure":[("#0f5257","#ffb347","#17757a","#fff4dc"),("#a8431f","#ffd07a","#c85f33","#fff3df")],
"Science fiction":[("#0d0f2b","#5ee7df","#242a5c","#eafcff")],"Horror":[("#17121c","#b8f2a0","#2d2338","#f1f7e8")],
"Fantasy":[("#3b308f","#ffd24a","#5446b5","#fff6d6")],"Children’s":[("#1f8fb3","#ffd24a","#ff6fa5","#ffffff"),("#f08a24","#3b308f","#1ce8ed","#2a1b05")],
"Poetry":[("#f4e7d3","#c0456b","#e7c9a0","#3a1f2b")],"Plays":[("#5c0f1c","#f2c14e","#86202f","#fff1d8")],
"Philosophy":[("#e9e2d0","#2f5d62","#cfc3a4","#17302f")],"History and politics":[("#33443a","#d9b26f","#4a6052","#f8efdb")],
"Lives and memoirs":[("#6b4a3a","#f0c9a0","#8a6450","#fff3e6")],"Science and nature":[("#20543a","#c9e265","#2f7350","#f3fbe2")],
"Essays and letters":[("#e8dcc8","#b5462e","#d5c2a0","#35190f")],"Literary fiction":[("#24476b","#e8a87c","#33618f","#fbf1e6"),("#4a5d23","#f2cc8f","#647a35","#fdf8e6"),("#8c3b2e","#f4d58d","#a9503f","#fff4e0")]}
# for a book with its original artwork: (background, ink)
MOUNTS = [("#1d2b3a", "#f7ead2"), ("#4a1f24", "#f9e6cf"), ("#23392e", "#f3ecd6"), ("#2e2347", "#f4ecff")]

def motif(genre, a, c, h):
    W=1080; r=lambda i,n: h[i]%n
    if genre=="Mystery": return f'<circle cx="540" cy="560" r="330" fill="{c}"/><circle cx="540" cy="500" r="125" fill="{a}"/><path d="M482 590h116l52 220H430z" fill="{a}"/>'
    if genre=="Romance": return "".join(f'<circle cx="{540+d}" cy="560" r="{250}" fill="none" stroke="{a}" stroke-width="26"/>' for d in (-130,130))+f'<path d="M540 640c-90-60-100-170-30-170 20 0 30 15 30 30 0-15 10-30 30-30 70 0 60 110-30 170z" fill="{a}"/>'
    if genre=="Adventure": return f'<circle cx="{700+r(1,120)-60}" cy="380" r="120" fill="{a}"/><path d="M0 900L300 460l190 290 140-190 450 340z" fill="{c}"/>'+"".join(f'<path d="M-40 {y}q135-60 270 0t270 0t270 0t270 0t270 0" fill="none" stroke="{a}" stroke-width="16" opacity=".8"/>' for y in (940,1000))
    if genre=="Science fiction": return f'<circle cx="540" cy="580" r="230" fill="{c}"/><circle cx="480" cy="520" r="60" fill="{a}" opacity=".35"/><ellipse cx="540" cy="580" rx="430" ry="110" fill="none" stroke="{a}" stroke-width="18" transform="rotate(-18 540 580)"/>'+"".join(f'<circle cx="{80+h[i]*3.6}" cy="{220+h[i+7]*3}" r="{4+h[i]%6}" fill="{a}"/>' for i in range(2,14))
    if genre=="Horror": return f'<circle cx="540" cy="520" r="260" fill="{a}"/><path d="M430 1060V760L300 610l30-20 100 110V520l40-30v230l110-110 30 25-140 170v255z" fill="{c}"/><path d="M0 1010q540-120 1080 0v80H0z" fill="{c}"/>'
    if genre=="Fantasy": return f'<circle cx="540" cy="560" r="300" fill="{c}"/><path d="M600 330a240 240 0 1 0 130 400 200 200 0 1 1-130-400z" fill="{a}"/>'+"".join(f'<path d="M{x} {y}l14 36 36 14-36 14-14 36-14-36-36-14 36-14z" fill="{a}"/>' for x,y in ((250,330),(820,420),(780,800),(230,760)))
    if genre=="Children’s": return "".join(f'<path d="M{x} {y+150}q-40 120 20 260" fill="none" stroke="#fff" stroke-width="7"/><ellipse cx="{x}" cy="{y}" rx="125" ry="155" fill="{f}"/>' for x,y,f in ((320,560,a),(760,480,c),(560,700,"#fff")))
    if genre=="Poetry": return "".join(f'<path d="M120 {y}C340 {y-190} 700 {y+170} 960 {y-60}" fill="none" stroke="{a if i%2 else c}" stroke-width="{34-i*4}" stroke-linecap="round"/>' for i,y in enumerate(range(380,900,100)))
    if genre=="Plays": return f'<path d="M0 0h300q-20 560-300 900z M1080 0H780q20 560 300 900z" fill="{c}"/><ellipse cx="540" cy="900" rx="330" ry="80" fill="{a}" opacity=".35"/><path d="M540 0L300 900h480z" fill="{a}" opacity=".2"/><circle cx="540" cy="560" r="130" fill="{a}"/>'
    if genre=="Philosophy": return "".join(f'<path d="M{540-w} 960V{560}a{w} {w} 0 0 1 {2*w} 0v400" fill="none" stroke="{a if i%2==0 else c}" stroke-width="34"/>' for i,w in enumerate((340,260,180,100)))+f'<circle cx="540" cy="580" r="42" fill="{a}"/>'
    if genre in ("History and politics","Lives and memoirs"):
        if genre=="Lives and memoirs": return f'<ellipse cx="540" cy="580" rx="260" ry="330" fill="{c}" stroke="{a}" stroke-width="22"/><circle cx="540" cy="500" r="105" fill="{a}"/><path d="M370 790q20-170 170-170t170 170q-170 140-340 0z" fill="{a}"/>'
        return f'<path d="M180 420L540 250l360 170v40H180z" fill="{a}"/>'+"".join(f'<rect x="{x}" y="500" width="78" height="370" rx="10" fill="{a}"/>' for x in (230,410,592,772))+f'<rect x="170" y="890" width="740" height="44" fill="{c}"/>'
    if genre=="Science and nature": return "".join(f'<ellipse cx="540" cy="580" rx="340" ry="120" fill="none" stroke="{a}" stroke-width="12" transform="rotate({t} 540 580)"/>' for t in (0,60,120))+f'<circle cx="540" cy="580" r="70" fill="{a}"/>'
    if genre=="Essays and letters": return f'<rect x="230" y="370" width="620" height="420" rx="20" fill="{c}" transform="rotate(-6 540 580)"/><path d="M240 380l300 240 300-240" fill="none" stroke="{a}" stroke-width="20" transform="rotate(-6 540 580)"/><circle cx="540" cy="610" r="62" fill="{a}"/>'
    k=r(0,3)
    if k==0: return f'<path d="M270 960V520a270 270 0 0 1 540 0v440z" fill="{c}"/><circle cx="540" cy="540" r="120" fill="{a}"/><path d="M270 800q270-130 540 0v160H270z" fill="{a}" opacity=".55"/>'
    if k==1: return "".join(f'<circle cx="540" cy="760" r="{n}" fill="none" stroke="{a if i%2==0 else c}" stroke-width="44"/>' for i,n in enumerate((380,300,220,140)))+f'<rect x="0" y="760" width="1080" height="440" fill="BG"/>'
    return f'<rect x="230" y="300" width="620" height="660" fill="{c}"/><path d="M540 300v660M230 630h620" stroke="BG" stroke-width="26"/><circle cx="700" cy="460" r="90" fill="{a}"/>'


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
        genre = next((g for g in genres if g in GENRES), "Literary fiction")
        bg, shape, second, ink = GENRES[genre][h[5] % len(GENRES[genre])]
        picture = f'<svg viewBox="0 0 1080 1200">{motif(genre, shape, second, h).replace("BG", bg)}</svg>'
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
        for slug, (bg, shape, ink, kind) in COVERS.items():
            book = library.get(slug)
            if not book:
                print(f"not on the shelf: {slug}")
                continue
            title = book["title"]
            size = 150 if len(title) <= 14 else 124 if len(title) <= 26 else 104
            html = PAGE.format(rubik=FONTS["rubik"], figtree=FONTS["figtree"], bg=bg, ink=ink, size=size, title=title, author=book["author"],
                               shapes=SHAPES[kind].format(shape=shape, bg=bg))
            page.set_content(html)
            page.evaluate("document.fonts.ready.then(() => [...document.fonts].map(f => f.family + ' ' + f.status))")
            page.wait_for_timeout(200)
            page.locator(".cover").screenshot(path=str(OUT / f"{slug}.png"))
            print(f"data/covers/{slug}.png")
        browser.close()


if __name__ == "__main__":
    main()
