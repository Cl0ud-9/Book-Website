"""Draw every Project Gutenberg book's cover again (after the design changes, or data/cover-art.json does).

The books listed in data/cover-art.json get their own old artwork: the artist is named there and died by 1965, so it is
free in India too. An "as": "jacket" picture is the old cover itself; a "plate" is an illustration, set in a frame.
Every other book gets the design for its genre.

usage: python pipeline/redraw.py   (needs .assets/: npm run assets:pull; Playwright and Google Chrome), then npm run build
"""
import io
import json
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gutenberg_feed as F  # noqa: E402
import library as L  # noqa: E402

from PIL import Image  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

ART = L.ROOT / "data" / "cover-art.json"
PICTURES = "https://gutenberg.pglaf.org/cache/epub/{id}/pg{id}-images-3.epub"


def picture(row):
    kept = F.EPUBS / f"{row['id']}-images.epub"
    if not kept.exists():
        F.EPUBS.mkdir(parents=True, exist_ok=True)
        kept.write_bytes(F.get(PICTURES.format(id=row["id"]), binary=True, timeout=90))
        F.pause()
    archive = zipfile.ZipFile(kept)
    return archive.read(next(n for n in archive.namelist() if n.split("/")[-1] == row["file"]))


def jacket(data):
    """The old cover, trimmed to the 2:3 of the others"""
    im = Image.open(io.BytesIO(data)).convert("RGB")
    w, h = im.size
    wide, tall = min(w, h * 2 // 3), min(h, w * 3 // 2)
    return im.crop(((w - wide) // 2, (h - tall) // 2, (w + wide) // 2, (h + tall) // 2)).resize((1080, 1620), Image.LANCZOS)


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")


def main():
    feed = json.loads(F.FEED.read_text(encoding="utf-8"))
    shelf_file = L.ROOT / "data" / "books.json"
    shelf = json.loads(shelf_file.read_text(encoding="utf-8"))
    on_shelf = {b["slug"]: b for b in shelf}
    art = {row["id"]: row for row in json.loads(ART.read_text(encoding="utf-8"))}
    done = 0
    with sync_playwright() as p:
        page = p.chromium.launch(channel="chrome").new_page(viewport={"width": 1080, "height": 1620})
        for entry in feed:
            if not entry.get("auto"):
                continue
            slug, row = entry["slug"], art.get(entry["id"])
            own = picture(row) if row else None
            if row and row["as"] == "jacket":
                im = jacket(own)
            else:
                im = F.draw_cover(page, slug, entry["title"], entry["author"], entry["genres"], own)
            for w in L.WIDTHS:
                im.resize((w, w * 3 // 2), Image.LANCZOS).save(L.ROOT / ".assets" / "image" / "covers" / f"{slug}-{w}.webp", "WEBP",
                                                              quality=82 if w < 720 else 78, method=6)
            book = L.ROOT / ".assets" / "books" / f"{slug}.epub"
            data = F.prepare_epub(book.read_bytes(), im)
            book.write_bytes(data)
            entry["spine"], entry["size"] = L.spine_colour(im), len(data)
            if slug in on_shelf:
                on_shelf[slug]["spine"], on_shelf[slug]["size"] = entry["spine"], entry["size"]
            done += 1
            if done % 50 == 0:
                print(done, flush=True)
    write(F.FEED, feed)
    write(shelf_file, shelf)
    print(f"{done} covers drawn")


if __name__ == "__main__":
    main()
