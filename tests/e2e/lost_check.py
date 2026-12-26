"""The page-not-found designs, on a laptop and a phone, at an address three folders deep: each one appears, finds its
styles, logo and pictures from there, fits the screen and has no errors; and the same one never comes twice running.

usage: npm run build && npm run preview, then: python tests/e2e/lost_check.py [BASE_URL] [SCREENSHOT_DIR]   (needs Playwright and Google Chrome)
"""
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000/"
OUT = sys.argv[2] if len(sys.argv) > 2 else "test-results/e2e"
Path(OUT).mkdir(parents=True, exist_ok=True)
ROOT = Path(__file__).resolve().parents[2]
KINDS = re.findall(r'data-kind="([a-z]+)"', (ROOT / "src" / "pages" / "404.astro").read_text(encoding="utf-8"))
ADDRESS = BASE + "no/such/page"

bad = 0


def say(ok, msg):
    global bad
    bad += not ok
    print(("ok  " if ok else "BUG ") + msg, flush=True)


def shown(page):
    page.wait_for_selector("[data-lost-root]:not([hidden])")
    return page.get_attribute("[data-lost-root]", "data-lost-root")


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    for size, viewport in (("laptop", {"width": 1280, "height": 720}), ("phone", {"width": 390, "height": 780})):
        context = browser.new_context(viewport=viewport)
        for kind in KINDS:
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("response", lambda r: r.status >= 400 and r.url.split("?")[0] != ADDRESS and errors.append(f"{r.status} {r.url}"))
            page.goto(f"{ADDRESS}?lost={kind}")
            say(shown(page) == kind, f"{size}: {kind} appears")
            page.wait_for_timeout(3500)
            page.screenshot(path=f"{OUT}/lost-{kind}-{size}.png")
            say(page.locator("[data-lost-root] .header__logo").is_visible(), f"{size}: {kind} has the site's logo")
            say(not page.locator(".header >> visible=true").filter(has=page.locator("nav")).count(), f"{size}: {kind} has no site menu")
            say(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), f"{size}: {kind} fits across the screen")
            say(not errors, f"{size}: {kind} loads cleanly {errors[:3]}")
            page.close()
        page = context.new_page()
        page.goto(ADDRESS)
        seen = [shown(page)]
        for _ in range(8):
            page.reload()
            seen.append(shown(page))
        say(all(a != b for a, b in zip(seen, seen[1:])) if len(KINDS) > 1 else True, f"{size}: never the same design twice running {seen}")
        page.close()
        context.close()
    browser.close()

print(f"\n{bad} problem(s)" if bad else "\nall good")
sys.exit(1 if bad else 0)
