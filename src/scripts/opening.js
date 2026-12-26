/* The opening, played whenever the home page is loaded: a book lands and opens, nine little books spring out of its pages, one letter of
   "Bookshelf" on each, they stand in a row and turn over into the word, and the big book becomes the logo's own. app.js
   then flies the logo to its place in the header. A tap, a key or turning the screen skips to the end of it */

// cover, lettering, height (of the letter size)
const BOOKS = [["magenta", "#fff", 1.75], ["yellow", "var(--violet)", 1.5], ["cyan", "var(--violet)", 1.65], ["pale-green", "var(--violet)", 1.45],
  ["orange", "var(--wine)", 1.8], ["pale-pink", "var(--wine)", 1.55], ["wine", "var(--pale-yellow)", 1.7], ["periwinkle", "#000", 1.45], ["pale-yellow", "var(--wine)", 1.6]];

// the lights strung above the shelf take these in turn
const GLOWS = ["yellow", "pale-pink", "cyan", "pale-green"];

const make = (tag, cls, parent, styles) => {
  const el = document.createElement(tag);
  el.className = cls;
  Object.assign(el.style, styles);
  parent?.append(el);
  return el;
};

export function opening(header) {
  const gsap = window.gsap;
  const stage = make("div", "opening", document.body);
  stage.setAttribute("aria-hidden", "true");
  // a copy of the header's logo, not as a link: one with no address counts against the page with search engines
  const logo = make("div", "header__logo opening__logo");
  logo.append(...header.querySelector(".header__logo").cloneNode(true).childNodes);
  const word = logo.querySelector(".header__logo-text");
  word.replaceChildren(...[..."Bookshelf"].map((letter) => Object.assign(document.createElement("span"), { textContent: letter })));
  stage.append(logo);

  // as large as the screen allows, in the middle
  logo.style.fontSize = "100px";
  logo.style.fontSize = `${Math.min(140, (100 * innerWidth * 0.82) / logo.offsetWidth, innerHeight * 0.14)}px`; // (the row and the big book under it fit the height)
  const size = parseFloat(logo.style.fontSize);
  // placed by left and top alone, so that the flight to the header starts from nothing
  logo.style.left = `${(innerWidth - logo.offsetWidth) / 2}px`;
  logo.style.top = `${innerHeight * 0.4 - logo.offsetHeight / 2}px`;
  const icon = logo.querySelector(".header__logo-icon"), sub = logo.querySelector(".header__logo-sub");
  const places = [...word.children].map((span) => span.getBoundingClientRect());
  const middle = places[0].top + places[0].height / 2, floor = middle + size * 0.72;

  // the big book, below the row
  const page = { w: size * 1.15, h: size * 1.5 };
  const big = { x: innerWidth / 2, y: floor + size * 1.55 };
  const tome = make("div", "opening__tome", stage, { left: `${big.x}px`, top: `${big.y - page.h / 2}px`, width: `${page.w}px`, height: `${page.h}px` });
  make("i", "opening__board", tome);
  make("i", "opening__sheet is--still", tome);
  const leaves = [0, 1, 2, 3].map((i) => make("i", "opening__sheet", tome, { zIndex: 6 - i }));
  const cover = make("i", "opening__cover", tome);
  cover.innerHTML = '<span><svg viewBox="0 0 48 48"><use href="#i-logo"></use></svg></span><span></span>';
  const ribbon = make("i", "opening__ribbon", tome);

  const gap = size * 0.05;
  const widths = places.map((r) => Math.max(r.width + size * 0.14, size * 0.52));
  const span = widths.reduce((sum, w) => sum + w + gap, -gap);
  const reach = Math.min(span / 2 + size * 1.05, innerWidth / 2 - 4);
  const shelf = make("div", "opening__shelf", stage, { left: `${innerWidth / 2 - reach}px`, width: `${reach * 2}px`, top: `${floor}px`, height: `${size * 0.14}px`, fontSize: `${size}px` });
  const plank = make("i", "opening__plank", shelf);
  // a bookend at each end of the row
  const ends = [-1, 1].map((side) => make("i", `opening__end ${side < 0 ? "is-l" : "is-r"}`, stage, {
    left: `${innerWidth / 2 + side * (span / 2 + size * 0.05) - (side < 0 ? size * 0.24 : 0)}px`,
    top: `${floor - size * 0.95}px`, width: `${size * 0.24}px`, height: `${size * 0.95}px`,
  }));
  // a string of lights above it, hung at both ends and the middle: two swags
  const string = { top: floor - size * 2.55, sag: size * 0.42, from: innerWidth / 2 - reach, width: reach * 2 };
  const lights = make("div", "opening__lights", stage, { left: `${string.from}px`, top: `${string.top}px`, width: `${string.width}px`, height: `${string.sag}px`, fontSize: `${size}px` });
  lights.innerHTML = '<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 0Q25 20 50 0Q75 20 100 0" vector-effect="non-scaling-stroke"/></svg>';
  const bulbs = Array.from({ length: 14 }, (_, i) => {
    const along = (i + 0.5) / 14, k = (along * 2) % 1; // how far along the string, and along its swag
    return make("i", "", lights, { left: `${along * 100}%`, top: `${4 * k * (1 - k) * string.sag}px`, color: `var(--${GLOWS[i % GLOWS.length]})` });
  });
  let x = (innerWidth - span) / 2;
  const books = BOOKS.map(([skin, ink, tall], i) => {
    const at = places[i], width = widths[i], height = size * tall;
    const left = x, top = floor - height;
    x += width + gap;
    const book = make("div", "opening__book", stage, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, fontSize: `${size}px`, color: ink });
    const back = make("i", "", book, { background: `var(--${skin})` });
    const letter = make("b", "", book, { top: `${middle - top}px` });
    letter.textContent = "Bookshelf"[i];
    return { book, back, letter, dx: big.x - (left + width / 2), dy: big.y - (top + height / 2), close: at.left + at.width / 2 - left - width / 2 };
  });

  gsap.set([logo, icon, sub], { autoAlpha: 0 });
  gsap.set(books.map((b) => b.book), { autoAlpha: 0, transformPerspective: 700 });
  const tl = gsap.timeline();
  // it lands, with a little give
  tl.from(tome, { y: -innerHeight * 0.75, rotate: -14, duration: 0.42, ease: "power2.in" }, 0);
  tl.to(tome, { keyframes: [{ y: -size * 0.16, duration: 0.08, ease: "power1.out" }, { y: 0, duration: 0.09, ease: "power1.in" }] }, 0.42);
  // it opens about its spine, which stays put, and its pages run
  tl.to(cover, { rotateY: -172, duration: 0.45, ease: "power2.inOut" }, 0.55);
  tl.to(leaves, { rotateY: (i) => -164 + i * 9, duration: 0.45, ease: "power1.inOut", stagger: 0.07 }, 0.68);
  // the books spring out, each on its own arc
  books.forEach(({ book, dx, dy }, i) => {
    const at = 0.8 + i * 0.065, lift = size * (1.1 + (i % 3) * 0.35);
    tl.set(book, { autoAlpha: 1 }, at);
    tl.fromTo(book, { x: dx, scale: 0.15, rotate: (i - 4) * 55 }, { x: 0, scale: 1, rotate: 0, duration: 0.55, ease: "power1.out" }, at);
    tl.fromTo(book, { y: dy }, { keyframes: [{ y: -lift, duration: 0.33, ease: "power2.out" }, { y: 0, duration: 0.22, ease: "power2.in" }] }, at);
  });
  tl.from(plank, { scaleX: 0, duration: 0.4, ease: "power3.out" }, 0.75);
  tl.from(lights, { autoAlpha: 0, y: -size * 0.3, duration: 0.3, ease: "power2.out" }, 0.7);
  tl.fromTo(bulbs, { "--lit": 0, scale: 0.6 }, { "--lit": 1, scale: 1, duration: 0.25, ease: "back.out(3)", stagger: 0.055 }, 0.95);
  // the bookends slide up to the row once it is standing
  tl.from(ends, { x: (i) => (i ? 1 : -1) * size * 1.2, autoAlpha: 0, duration: 0.4, ease: "back.out(1.6)" }, 1.55);
  // a wave runs along the row, and each book turns over into its letter
  books.forEach(({ book, back, letter }, i) => {
    const at = 1.85 + i * 0.04;
    tl.to(book, { rotateY: 90, duration: 0.14, ease: "power1.in" }, at);
    tl.set(back, { autoAlpha: 0 }, at + 0.14);
    tl.set(letter, { color: "#fff" }, at + 0.14);
    tl.set(book, { rotateY: -90 }, at + 0.14);
    tl.to(book, { rotateY: 0, duration: 0.24, ease: "back.out(2.5)" }, at + 0.14);
  });
  tl.to(ends, { x: (i) => (i ? 1 : -1) * size, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 2.4);
  tl.to(lights, { autoAlpha: 0, y: -size * 0.3, duration: 0.35, ease: "power2.in" }, 2.45);
  tl.to(plank, { scaleX: 0, autoAlpha: 0, duration: 0.3, ease: "power2.in" }, 2.45);
  // the letters close up into the word
  books.forEach(({ letter, close }) => tl.to(letter, { x: close, duration: 0.4, ease: "power3.inOut" }, 2.55));
  // the big book goes up to stand beside the word, as the logo's own
  const mark = icon.getBoundingClientRect();
  tl.to(tome, {
    x: mark.left + mark.width / 2 - big.x, y: mark.top + mark.height / 2 - big.y, scale: mark.width / (page.w * 2), rotate: -360, autoAlpha: 0.2,
    duration: 0.55, ease: "power2.inOut",
  }, 2.5);
  tl.set(tome, { autoAlpha: 0 }, 3.05);
  tl.fromTo(icon, { autoAlpha: 0, scale: 1.6 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 3);
  // the letters stand exactly where the logo's own do, which takes their place
  tl.set(logo, { autoAlpha: 1 }, 3);
  tl.set(books.map((b) => b.book), { autoAlpha: 0 }, 3);
  tl.fromTo(sub, { autoAlpha: 0, x: -size * 0.2 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: "power2.out" }, 3.05);
  tl.to({}, { duration: 0.15 });
  tl.timeScale(1.2);

  // a tap or a key and it is there at once
  const skip = () => tl.progress(1);
  addEventListener("pointerdown", skip, { once: true });
  addEventListener("keydown", skip, { once: true });
  // everything is placed for the screen as it was, so a turned or resized one skips too (a phone's address bar, which
  // only changes the height, does not)
  const was = innerWidth;
  const turned = () => { if (innerWidth !== was) skip(); };
  addEventListener("resize", turned);

  return {
    done: tl.then(() => {
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
      removeEventListener("resize", turned);
    }),
    // on the caller's timeline: the big logo goes to where the header's own is, turning its colour as it goes
    land(timeline, at) {
      const real = header.querySelector(".header__logo");
      const from = logo.getBoundingClientRect(), to = real.getBoundingClientRect();
      gsap.set(logo, { transformOrigin: "0 0" });
      timeline.to(logo, { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width, duration: 0.9, ease: "power3.inOut" }, at);
      timeline.to(logo, { color: getComputedStyle(real).color, duration: 0.3, ease: "none" }, at + 0.45);
      timeline.call(() => { real.style.visibility = ""; stage.remove(); }, null, at + 0.92);
    },
  };
}
