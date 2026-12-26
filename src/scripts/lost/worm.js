/* "A bookworm ate this page", one of the page-not-found designs (components/lost/Worm.astro): a worm drawn on canvas
   that eats the page, letters to feed it, and the card of the book it coughs up. app.js calls mount() when the design
   is picked and the function it returns when the page is left */
import styles from "../../styles/lost/worm.css?url";

const C = { y: "#ffd24a", py: "#faed8f", o: "#f9a220", m: "#ff008c", pk: "#feb6fa", v: "#3b308f", pw: "#9982de", c: "#1ce8ed", pb: "#a4f6f8", g: "#69fe6f", w: "#6b0f37" };
const N = 10; // the worm's segments
const PANTRY = "AAEEIIOOUBCDGHKLMNPRSTWY";
// what the worm says of a book it brings up, by what the book is
const TASTE = {
  Mystery: ["I ate the clues. All of them.", "I had to know who did it."],
  Adventure: ["Tastes of salt and maps.", "That one kept me on the move."],
  Romance: ["Sweet. Very sweet.", "I blushed all the way down."],
  Horror: ["That one gave me the shivers.", "I read it with my eyes shut."],
  Fantasy: ["Still tingling from the magic.", "Tasted a bit of dragon."],
  Philosophy: ["I’ve been thinking ever since.", "Very chewy. Big ideas."],
  "Science fiction": ["Tastes like the future.", "Out of this world, that one."],
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[(Math.random() * list.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const coverAt = (slug) => `image/covers/${slug}-720.webp`;
const rounded = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

// app.js loads this before it calls mount(), so that no other page of the site has to
export { styles };

export function mount(root, { reducedMotion: still }) {
  const gsap = window.gsap;
  const $ = (name) => root.querySelector(`[data-${name}]`);
  const gone = new AbortController(), timers = [];
  const on = (el, type, fn, more) => el.addEventListener(type, fn, { signal: gone.signal, ...more });
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const sheet = $("wm-sheet"), page = $("wm-page"), under = $("wm-under"), fx = $("wm-fx"), say = $("wm-say");
  const px = page.getContext("2d"), ux = under.getContext("2d"), main = fx.getContext("2d");
  let f = main; // what the worm is being drawn on: the window, or a small canvas of its own (portrait)
  let W, H, DPR, R, SP, rect, holes = [], ready = false, raf = 0, resizing = 0;

  /* ---------- the page and the shelf hiding behind it ---------- */
  function size(canvas, ctx, w, h) {
    canvas.width = (w * DPR) | 0;
    canvas.height = (h * DPR) | 0;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function drawShelves(w, h) {
    ux.fillStyle = C.v;
    ux.fillRect(0, 0, w, h);
    const colours = [C.m, C.c, C.g, C.o, C.pk, C.y, C.pw, C.pb];
    const row = clamp(h / 3, 90, 190);
    let k = 0, seed = 7; // the same shelves every time they are drawn
    const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let y = row; y < h + row; y += row) {
      ux.fillStyle = C.w;
      ux.fillRect(0, y - 12, w, 12);
      let x = 4;
      while (x < w) {
        const wide = 18 + next() * 22, tall = row * (0.55 + next() * 0.28), lean = next() < 0.08 ? 0.16 : 0;
        ux.save();
        ux.translate(x, y - 12);
        ux.rotate(lean);
        ux.fillStyle = colours[(k += 1 + ((next() * 3) | 0)) % colours.length];
        rounded(ux, 0, -tall, wide, tall, 5);
        ux.fill();
        ux.fillStyle = "rgba(255,255,255,.75)";
        ux.fillRect(3, -tall + 10, wide - 6, 4);
        ux.fillRect(3, -tall + 18, wide - 6, 3);
        ux.fillRect(3, -16, wide - 6, 4);
        ux.restore();
        x += wide + 3 + (lean ? 18 : 0);
      }
    }
  }
  function drawPage(w, h) {
    px.globalCompositeOperation = "source-over";
    px.letterSpacing = "0px";
    px.fillStyle = C.py;
    px.fillRect(0, 0, w, h);
    const rule = clamp(h / 16, 22, 38);
    px.fillStyle = "rgba(153,130,222,.34)";
    for (let y = rule * 1.5; y < h; y += rule) px.fillRect(0, y, w, 2);
    px.fillStyle = "rgba(255,0,140,.4)";
    px.fillRect(clamp(w * 0.055, 18, 80), 0, 3, h);
    px.textAlign = "center";
    px.textBaseline = "alphabetic";
    px.lineJoin = "round";

    const tall = w / h < 1.05;
    const lines = tall ? ["A bookworm", "ate this page."] : ["A bookworm ate this page."];
    px.font = "900 100px Rubik";
    px.letterSpacing = "-4.5px";
    const widest = Math.max(...lines.map((t) => px.measureText(t).width));
    const head = Math.min((100 * w * (tall ? 0.88 : 0.8)) / widest, h * (tall ? 0.11 : 0.13), 92);
    const small = clamp(head * 0.48, 17, 36);
    px.letterSpacing = "-6px";
    const number = px.measureText("404").width;
    const big = Math.min((100 * w * 0.82) / number, (h - head * lines.length * 1.05 - small * 1.5 - h * 0.12) / 0.76, 520);
    let y = (h - (big * 0.84 + head * lines.length * 1.04 + small * 1.6)) / 2 + big * 0.74;
    // the 404, in chunky sticker lettering
    px.font = `900 ${big}px Rubik`;
    px.letterSpacing = `${-big * 0.05}px`;
    const mid = w / 2 - big * 0.025, depth = big * 0.055;
    px.lineWidth = big * 0.085;
    px.strokeStyle = C.v;
    for (let i = depth; i >= 0; i -= 2) px.strokeText("404", mid + i, y + i);
    px.fillStyle = C.v;
    px.fillText("404", mid + depth, y + depth);
    px.lineWidth = big * 0.05;
    px.strokeStyle = "#fff";
    px.strokeText("404", mid, y);
    px.fillStyle = C.m;
    px.fillText("404", mid, y);
    y += big * 0.1 + head;
    px.font = `900 ${head}px Rubik`;
    px.letterSpacing = `${-head * 0.035}px`;
    px.fillStyle = C.v;
    lines.forEach((t, i) => px.fillText(t, w / 2, y + i * head * 1.04));
    y += (lines.length - 1) * head * 1.04 + small * 1.55;
    px.font = `${small}px 'Gochi Hand'`;
    px.letterSpacing = "0px";
    px.fillStyle = C.w;
    px.fillText("(it was a really good page)", w / 2, y);
    // notes in the margins, where there is room for them
    const note = (words, x, at, tilt, font = "30px 'Gochi Hand'", lead = 33) => {
      px.save();
      px.translate(x, at);
      px.rotate(tilt);
      px.font = font;
      px.fillStyle = C.v;
      words.forEach((t, i) => px.fillText(t, 0, i * lead));
      px.restore();
    };
    const margin = (w - (number * big) / 100) / 2;
    if (margin > 270) {
      note(["psst... feed it", "letters and see", "what comes up!"], w - margin / 2, h * 0.24, 0.1);
      note(["wanted: one", "missing page"], Math.max(margin * 0.6, 150), h * 0.74, -0.09);
    }
    const spare = h - (y + small);
    if (tall && spare > 75) note(["psst... feed it five letters", "and see what comes up!"], w * 0.54, y + Math.min(spare * 0.55, 110), -0.05, `${small}px 'Gochi Hand'`, small * 1.15);
    holes.forEach(cut);
  }
  function blob(x, y, r, seed, grow) {
    px.beginPath();
    px.moveTo(x + r * 0.82 + grow, y);
    px.arc(x, y, r * 0.82 + grow, 0, 7);
    for (let i = 0; i < 9; i++) {
      const a = seed + i * 0.698, X = x + Math.cos(a) * r * 0.8, Y = y + Math.sin(a) * r * 0.8;
      const q = r * (0.27 + 0.08 * Math.sin(seed * 9 + i * 5)) + grow;
      px.moveTo(X + q, Y);
      px.arc(X, Y, q, 0, 7);
    }
    px.fill();
  }
  // a bite out of the page, with its two-coloured edge
  function cut(hole) {
    const x = hole.u * rect.width, y = hole.v * rect.height;
    px.save();
    px.globalCompositeOperation = "source-atop";
    px.fillStyle = C.w;
    blob(x, y, hole.r, hole.s, 5);
    px.fillStyle = C.o;
    blob(x, y, hole.r, hole.s, 2.5);
    px.globalCompositeOperation = "destination-out";
    px.fillStyle = "#000";
    blob(x, y, hole.r, hole.s, 0);
    px.restore();
  }

  function layout() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    size(fx, main, W, H);
    // measured from the stage, which does not move as the sheet drops in
    const box = sheet.parentNode.getBoundingClientRect();
    rect = { left: box.left + sheet.clientLeft, top: box.top + sheet.clientTop, width: sheet.clientWidth, height: sheet.clientHeight };
    size(under, ux, rect.width, rect.height);
    size(page, px, rect.width, rect.height);
    R = clamp(Math.min(W, H) * 0.042, 17, 42);
    SP = R * 0.82;
    drawShelves(rect.width, rect.height);
    drawPage(rect.width, rect.height);
  }
  const inPage = (x, y) => x > rect.left && x < rect.left + rect.width && y > rect.top && y < rect.top + rect.height;

  /* ---------- the worm ---------- */
  const worm = { seg: [], a: 0, mouth: 0, chomp: 0, happy: 0, giggle: 0, puff: 0, burp: 0, blink: 0, nextBlink: 2, speed: 0 };
  const target = { x: 0, y: 0 }, fly = { vx: 0, vy: 0 };
  let lastInput = -9, held = false, time = 0, travel = 0, snacks = [], crumbs = [], full = 0;
  let idleT = 0, sayT = 0, lastBite = { x: -999, y: -999 }, mode = "worm", mt = 0, sparkT = 0;

  const start = () => ({ x: rect.width > 700 ? 0.2 : 0.16, y: rect.width > 700 ? 0.34 : 0.17 });
  function spawn() {
    const x = rect.left - 60, y = rect.top + rect.height * (W > 700 ? 0.8 : 0.17), at = start();
    worm.seg = Array.from({ length: N }, (_, i) => still
      ? { x: rect.left + R * 2 + (N - i) * SP * 0.8, y: rect.top + rect.height - R * 1.6, bulge: null }
      : { x: x - i * SP, y, bulge: null });
    target.x = still ? worm.seg[0].x : rect.left + rect.width * at.x;
    target.y = still ? worm.seg[0].y : rect.top + rect.height * at.y;
  }
  function speak(words, ms = 1800) {
    say.textContent = words;
    say.classList.add("is--on");
    sayT = time + ms / 1000;
  }
  function crumbsAt(x, y, n) {
    if (still) return;
    for (let i = 0; i < n && crumbs.length < 90; i++) crumbs.push({ x, y, vx: rand(-190, 190), vy: rand(-260, 40), r: rand(3, 7), a: rand(0, 7), c: pick([C.py, C.py, C.m, C.v, "#fff"]), l: rand(0.5, 1) });
  }
  function word(t, x, y, c) {
    if (!still) crumbs.push({ x, y, vx: 0, vy: -55, t, c, l: 0.8, a: rand(-0.25, 0.25) });
  }
  function bite(x, y, big) {
    if (!inPage(x, y)) return false;
    const hole = { u: (x - rect.left) / rect.width, v: (y - rect.top) / rect.height, r: R * (big || rand(0.78, 1)), s: rand(0, 7) };
    if (holes.length < 260) { holes.push(hole); cut(hole); }
    lastBite = { x, y };
    worm.chomp = 0.28;
    crumbsAt(x, y, 7);
    return true;
  }
  function eat(snack) {
    full = Math.min(5, full + 1);
    worm.happy = 0.9;
    worm.chomp = 0.45;
    worm.seg[0].bulge = { ch: snack.ch, c: snack.c, t: 0 };
    word(pick(["NOM!", "CRUNCH!", "MMM!", "YUM!"]), worm.seg[0].x, worm.seg[0].y - R * 2, C.m);
    crumbsAt(snack.x, snack.y, 9);
    meter();
    speak([`A tasty ${snack.ch}!`, "More, please.", "Ooh, well seasoned.", "Just one more…", "Uh oh. Here it comes…"][full - 1]);
    $("wm-live").textContent = `The bookworm ate the letter ${snack.ch}. ${full} of 5.`;
    if (full < 5) return;
    snacks = [];
    // the first five bring up a book; the next five make a butterfly of the worm
    if (mode === "worm" && served) {
      mode = "spin";
      mt = 0;
      speak("Oh! Something’s happening…", 1600);
      $("wm-hint").textContent = "Stand back!";
    } else worm.burp = 1.5;
  }
  function meter() {
    [...$("wm-meter").children].forEach((bar, i) => bar.classList.toggle("is--on", i < full));
    $("wm-meter").setAttribute("aria-valuenow", full);
    $("wm-count").textContent = `${full} of 5`;
    $("wm-hint").textContent = full >= 4 ? "Nearly bursting!" : full ? "Keep it coming!" : "Feed the worm!";
  }

  /* ---------- the book it coughs up ---------- */
  const books = JSON.parse($("wm-books").textContent).filter((b) => window.BookshelfKids?.allows(b.age) ?? true);
  const dialog = $("wm-dialog"), paper = $("card-paper"), jacket = $("card-jacket"), info = $("card-info");
  const sticker = $("card-sticker"), peek = $("card-peek"), peekInk = peek.getContext("2d");
  const trimmings = [sticker, peek, ...info.children];
  let bag = [], next, served = 0, shown = null, state = "closed", motion = null;

  // the next book and its cover are got ready ahead, so that the card never opens on a blank
  function draw() {
    if (!bag.length) bag = books.filter((b) => b !== shown).sort(() => Math.random() - 0.5);
    const book = bag.pop() || shown;
    if (!book) return null;
    const img = new Image();
    img.src = coverAt(book.slug);
    img.alt = "";
    return { book, img, ready: img.decode().catch(() => {}) };
  }
  next = draw();

  function lineFor(book) {
    if (mode === "fly") return "This one fell out of my wings:";
    const hours = Math.round(book.minutes / 60), surname = book.author.split(" ").pop();
    return pick([...(TASTE[book.genre] || []), `${surname} always repeats on me:`, hours && hours < 6 ? `Gulped it in ${hours} hr:` : "Took me ages to digest:"]);
  }
  function fill({ book, img }) {
    shown = book;
    jacket.replaceChildren(img);
    $("card-title").textContent = book.title;
    $("card-by").textContent = `by ${book.author}`;
    $("card-genre").textContent = book.genre || "Classic";
    const hours = Math.round(book.minutes / 60);
    $("card-time").textContent = hours ? `${hours} hr read` : `${book.minutes} min read`;
    $("card-about").textContent = book.about || "";
    $("card-lead").textContent = lineFor(book);
    sticker.textContent = mode === "fly" ? "TA-DA!" : "BUUURP!";
    root.querySelectorAll("[data-card-read]").forEach((link) => { link.href = book.href; link.dataset.colour = book.colour; });
    $("wm-live").textContent = `The bookworm recommends ${book.title} by ${book.author}.`;
  }
  // from the card's jacket to the worm's mouth
  function mouth() {
    const box = dialog.getBoundingClientRect(), head = worm.seg[0];
    return {
      x: head.x - (box.left + jacket.offsetLeft + jacket.offsetWidth / 2),
      y: head.y - (box.top + jacket.offsetTop + jacket.offsetHeight / 2),
      scale: (R * 0.9) / jacket.offsetWidth,
    };
  }
  // out of the worm and into its place: one element all the way, so nothing is swapped where it lands
  function throwUp() {
    state = "opening";
    motion?.kill();
    if (still) {
      gsap.set([jacket, paper, ...trimmings], { clearProps: "transform,opacity" });
      gsap.set(jacket, { rotation: -4 });
      state = "open";
      return;
    }
    motion = gsap.timeline({ onComplete: () => { state = "open"; } });
    motion.fromTo(jacket, { ...mouth(), rotation: -400, opacity: 1 }, { x: 0, y: 0, scale: 1, rotation: -4, duration: 0.8, ease: "back.out(1.1)" }, 0);
    motion.fromTo(trimmings, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out" }, 0.35);
  }
  function swallow(then) {
    state = "closing";
    motion?.kill();
    const gulp = () => {
      worm.chomp = 0.4;
      word("GULP!", worm.seg[0].x, worm.seg[0].y - R * 2, C.v);
      then();
    };
    if (still) { gulp(); return; }
    motion = gsap.timeline({ onComplete: gulp });
    motion.to(trimmings, { opacity: 0, duration: 0.18 }, 0);
    motion.to(jacket, { ...mouth(), rotation: 360, duration: 0.5, ease: "power2.in" }, 0);
    motion.to(jacket, { opacity: 0, duration: 0.08 }, 0.44);
  }
  async function burpUp() {
    const book = next;
    if (!book) { speak("Nothing in here for you."); return; }
    state = "loading";
    await Promise.race([book.ready, new Promise((done) => later(done, 2000))]);
    if (gone.signal.aborted) return;
    next = draw();
    served++;
    fill(book);
    say.classList.remove("is--on");
    sayT = 0;
    Object.assign(target, { x: worm.seg[0].x, y: worm.seg[0].y });
    dialog.classList.remove("is--closing");
    dialog.showModal();
    // the peeping worm, the size of the one on the page
    size(peek, peekInk, R * 5, R * 4.4);
    peek.style.width = `${R * 5}px`;
    peek.style.height = `${R * 4.4}px`;
    // its head over the top edge of the card, the rest of the screen's height allowing
    peek.style.top = `${-Math.min(R * 3, dialog.getBoundingClientRect().top + R)}px`;
    throwUp();
    if (!still) gsap.fromTo(paper, { scale: 0.2, rotation: -12, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.6, ease: "back.out(1.4)" });
    full = 0;
    meter();
    $("wm-hint").textContent = mode === "fly" ? "A butterfly now!" : "Room for seconds";
    root.querySelector(".wm__btn[data-card-read]").focus({ preventScroll: true });
  }
  function closeCard() {
    if (state !== "open" && state !== "opening") return;
    dialog.classList.add("is--closing");
    if (!still) gsap.to(paper, { scale: 0.2, rotation: 10, opacity: 0, duration: 0.45, ease: "power2.in" });
    swallow(() => {
      dialog.close();
      state = "closed";
      lastInput = time;
      speak(mode === "fly" ? "Flap, flap. Still hungry!" : "Room for five more. I feel… tingly.", 2600);
    });
  }
  function another() {
    if (state !== "open") return;
    swallow(async () => {
      const book = next;
      await book.ready;
      if (gone.signal.aborted || !dialog.open) return;
      next = draw();
      fill(book);
      throwUp();
    });
  }
  on($("card-again"), "click", another);
  on($("card-back"), "click", closeCard);
  on(dialog, "cancel", (event) => { event.preventDefault(); closeCard(); });
  on(dialog, "click", (event) => { if (event.target === dialog) closeCard(); });
  // the browser shuts it without asking on a second Escape in a row
  on(dialog, "close", () => { motion?.kill(); state = "closed"; });

  // the worm's face on a canvas of its own
  function portrait(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    f = ctx;
    face(w / 2, h - R * 1.3);
    f = main;
  }

  /* "Read this book": the worm eats its way across the screen, leaving the book's colour behind it, while the cover
     rises out of the card to the middle, where app.js's page change takes it on to the book's page */
  root.lostLeave = (link) => {
    // the cover leaves from its place in the card, even if the link was pressed while it was still on its way there
    motion?.kill();
    gsap.set(jacket, { x: 0, y: 0, scale: 1, rotation: -4, opacity: 1 });
    const box = jacket.getBoundingClientRect(), wide = jacket.offsetWidth, high = jacket.offsetHeight;
    const colour = getComputedStyle(document.documentElement).getPropertyValue(`--${link.dataset.colour}`).trim() || C.v;
    const layer = (css, parent = document.body) => {
      const el = document.createElement("div");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = `position:fixed;pointer-events:none;${css}`;
      parent.append(el);
      return el;
    };
    const veil = layer("inset:0;z-index:399;background:rgba(59,48,143,.78)");
    const wash = layer("inset:0;z-index:400;overflow:hidden");
    const cover = layer(`z-index:401;left:${box.left + (box.width - wide) / 2}px;top:${box.top + (box.height - high) / 2}px;width:${wide}px;height:${high}px;box-sizing:border-box;border:6px solid #fff;border-radius:14px;overflow:hidden;box-shadow:0 24px 50px #0006`);
    const image = jacket.firstElementChild.cloneNode();
    image.style.cssText = "display:block;width:100%;height:100%;object-fit:cover";
    cover.append(image);
    gsap.set(cover, { rotation: -4 });
    dialog.close();
    state = "closed";

    // bites in rows, back and forth; each is wide enough to meet its neighbours
    const cell = Math.ceil(Math.max(innerWidth, innerHeight) / 6), across = Math.ceil(innerWidth / cell), down = Math.ceil(innerHeight / cell);
    const path = [];
    for (let row = 0; row < down; row++) {
      for (let col = 0; col < across; col++) path.push({ x: ((row % 2 ? across - 1 - col : col) + 0.5) * (innerWidth / across), y: (row + 0.5) * (innerHeight / down) });
    }
    const dots = path.map(({ x, y }) => layer(`left:${x - cell * 0.8}px;top:${y - cell * 0.8}px;width:${cell * 1.6}px;height:${cell * 1.6}px;border-radius:50%;background:${colour}`, wash));
    const head = document.createElement("canvas"), ink = head.getContext("2d");
    size(head, ink, R * 5, R * 4.4);
    head.style.cssText = `position:absolute;left:0;top:0;width:${R * 5}px;height:${R * 4.4}px`;
    wash.append(head);
    worm.chomp = 0;
    worm.happy = 1;
    portrait(ink, R * 5, R * 4.4);

    const step = 0.7 / path.length, half = { x: R * 2.5, y: R * 3.1 };
    const tl = gsap.timeline({ onComplete: () => veil.remove() });
    path.forEach(({ x, y }, i) => {
      tl.to(head, { x: x - half.x, y: y - half.y, duration: step, ease: "none" }, i * step);
      tl.fromTo(dots[i], { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(1.6)" }, i * step);
    });
    gsap.set(head, { x: -R * 5, y: path[0].y - half.y });
    tl.to(head, { opacity: 0, duration: 0.15 }, 0.75);
    tl.set(wash, { backgroundColor: colour }, 1);
    const height = Math.min(innerHeight * 0.68, 560), width = (height * 2) / 3;
    tl.to(cover, { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height, rotation: 0, duration: 0.7, ease: "power3.inOut" }, 0);
    return { sheet: wash, cover, done: tl.then() };
  };

  /* ---------- letters ---------- */
  const colours = [C.c, C.pk, C.g, "#fff", C.o, C.pw];
  const busy = () => worm.burp > 0 || mode === "spin" || mode === "cocoon" || state !== "closed";
  const canToss = () => ready && !busy() && snacks.length < 8;
  function toss(ch, c, from, to) {
    if (!canToss()) return;
    const m = R * 1.6;
    const tx = to ? to.x : rand(rect.left + m, rect.left + rect.width - m), ty = to ? to.y : rand(rect.top + m, rect.top + rect.height * 0.85);
    snacks.push({ ch, c, x0: from.x, y0: from.y, x1: clamp(tx, rect.left + m, rect.left + rect.width - m), y1: clamp(ty, rect.top + m, rect.top + rect.height - m), x: from.x, y: from.y, t: still ? 1 : 0 });
    worm.chomp = 0;
  }
  [..."WORDYS"].slice(0, innerWidth < 360 ? 5 : 6).forEach((first, i) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "wm__tile";
    tile.style.setProperty("--i", i);
    tile.style.background = colours[i];
    const set = (letter) => { tile.textContent = letter; tile.setAttribute("aria-label", `Feed the letter ${letter}`); };
    set(first);
    const refill = () => {
      set(pick(PANTRY));
      tile.classList.remove("is--new");
      void tile.offsetWidth; // so that it pops again
      tile.classList.add("is--new");
    };
    let from = null, ghost = null, dragged = false;
    on(tile, "pointerdown", (e) => {
      if (e.button) return;
      from = { x: e.clientX, y: e.clientY };
      dragged = false;
      tile.setPointerCapture(e.pointerId);
    });
    on(tile, "pointermove", (e) => {
      if (!from) return;
      if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) {
        ghost = tile.cloneNode(true);
        ghost.className = "wm__tile wm__ghost";
        root.append(ghost);
        tile.style.opacity = 0.25;
        dragged = true;
        speak("Ooh! Over here!");
      }
      if (ghost) {
        ghost.style.left = `${e.clientX}px`;
        ghost.style.top = `${e.clientY}px`;
        aim(e.clientX, e.clientY);
      }
    });
    const drop = (e) => {
      from = null;
      if (!ghost) return;
      ghost.remove();
      ghost = null;
      tile.style.opacity = "";
      if (e.type !== "pointerup" || !canToss()) return;
      const at = { x: e.clientX, y: e.clientY };
      toss(tile.textContent, colours[i], at, at);
      refill();
    };
    on(tile, "pointerup", drop);
    on(tile, "pointercancel", drop);
    on(tile, "click", () => {
      if (dragged) { dragged = false; return; }
      if (!canToss()) return;
      const box = tile.getBoundingClientRect();
      toss(tile.textContent, colours[i], { x: box.x + box.width / 2, y: box.y + box.height / 2 });
      refill();
    });
    $("wm-snacks").append(tile);
  });

  /* ---------- input ---------- */
  function aim(x, y) { target.x = x; target.y = y; lastInput = time; }
  on(window, "pointermove", (e) => { if (ready && state === "closed" && (e.pointerType === "mouse" || held)) aim(e.clientX, e.clientY); }, { passive: true });
  on(sheet, "pointerdown", (e) => {
    if (!ready) return;
    held = true;
    const x = e.clientX, y = e.clientY;
    const touched = mode === "fly" ? Math.hypot(worm.seg[0].x - x, worm.seg[0].y - y) < R * 2.6 : worm.seg.some((s) => Math.hypot(s.x - x, s.y - y) < R * 1.1);
    if (touched) {
      worm.giggle = 1.1;
      speak(pick(["Hee hee! That tickles!", "Oi! I’m eating here.", "Mind the glasses!"]));
      word("HEE!", x, y - R, C.v);
      return;
    }
    if (mode === "spin" || mode === "cocoon") return;
    aim(x, y);
    if (mode === "worm") bite(x, y, 1.15);
  });
  on(window, "pointerup", () => { held = false; });
  on(window, "pointercancel", () => { held = false; });
  on(window, "keydown", (e) => {
    if (!ready || state !== "closed" || e.ctrlKey || e.metaKey || e.altKey) return;
    const head = worm.seg[0];
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (way) {
      e.preventDefault();
      const s = R * 3.4, from = inPage(target.x, target.y) ? target : head;
      aim(clamp(from.x + way[0] * s, rect.left + R, rect.left + rect.width - R), clamp(from.y + way[1] * s, rect.top + R, rect.top + rect.height - R));
    } else if (e.key === " " && !e.target.closest?.("a, button")) {
      e.preventDefault();
      if (mode === "worm") bite(head.x + Math.cos(worm.a) * R, head.y + Math.sin(worm.a) * R, 1.15);
      lastInput = time;
    } else if (/^[a-z]$/i.test(e.key) && !e.repeat) toss(e.key.toUpperCase(), pick(colours), { x: W / 2, y: H + 30 });
  });
  on($("wm-patch"), "click", () => {
    if (!ready) return;
    holes = [];
    drawPage(rect.width, rect.height);
    speak("Fresh paper! Delicious.");
  });

  /* ---------- simulation ---------- */
  // the worm spins a cocoon, waits, and comes out a butterfly
  function transform(dt) {
    const s = worm.seg, head = s[0];
    mt += dt;
    if (mode === "spin") {
      const near = Math.min(1, dt * 5), drawn = Math.min(1, dt * 3);
      head.x += (clamp(head.x, rect.left + R * 3, rect.left + rect.width - R * 3) - head.x) * near;
      head.y += (clamp(head.y, rect.top + R * 3.4, rect.top + rect.height - R * 3) - head.y) * near;
      for (let i = 1; i < N; i++) {
        s[i].x += (head.x - s[i].x) * drawn;
        s[i].y += (head.y + Math.min(i, 4) * R * 0.25 - s[i].y) * drawn;
      }
      if (mt > (still ? 0.6 : 1.8)) {
        mode = "cocoon";
        mt = 0;
        speak("Shh… do not disturb.", 1500);
        word("SNUG!", head.x, head.y - R * 3, C.v);
      }
    } else if (mt > (still ? 0.8 : 2.2)) {
      mode = "fly";
      mt = 0;
      fly.vx = 0;
      fly.vy = -260;
      full = 0;
      meter();
      $("wm-hint").textContent = "A butterfly now!";
      s.forEach((part) => { part.x = head.x; part.y = head.y; part.bulge = null; });
      crumbsAt(head.x, head.y, 34);
      word("TA-DA!", head.x, head.y - R * 3.4, C.m);
      speak("Look! I’ve got wings!", 2000);
      aim(rect.left + rect.width * 0.5, rect.top + rect.height * 0.3);
      later(() => { if (mode === "fly" && state === "closed" && worm.burp <= 0) worm.burp = 0.8; }, still ? 600 : 2400);
    }
  }
  function flutter(dt, goal, hunting) {
    const head = worm.seg[0], pull = hunting ? 34 : 18, damp = hunting ? 9 : 6.5;
    if (still) {
      head.x += (goal.x - head.x) * Math.min(1, dt * 6);
      head.y += (goal.y - head.y) * Math.min(1, dt * 6);
    } else {
      fly.vx += ((goal.x - head.x) * pull - fly.vx * damp) * dt;
      fly.vy += ((goal.y - head.y) * pull - fly.vy * damp) * dt;
      head.x += (fly.vx + Math.cos(time * 3.1) * R * 1.6) * dt;
      head.y += (fly.vy + Math.sin(time * 5.3) * R * 2.6) * dt;
      if ((sparkT -= dt) < 0 && Math.hypot(fly.vx, fly.vy) > 60) {
        sparkT = 0.07;
        crumbs.push({ x: head.x + rand(-R, R), y: head.y + rand(-R * 0.3, R), vx: rand(-20, 20), vy: rand(10, 50), star: pick([C.y, C.m, C.c, "#fff"]), r: rand(R * 0.16, R * 0.34), a: rand(0, 7), l: rand(0.5, 0.9) });
      }
    }
    worm.a = -1.57 + clamp(fly.vx / 600, -0.8, 0.8);
  }
  function step(dt) {
    time += dt;
    const s = worm.seg, head = s[0];
    for (const n of snacks) {
      if (n.t >= 1) continue;
      n.t = Math.min(1, n.t + dt * 2.1);
      n.x = n.x0 + (n.x1 - n.x0) * n.t;
      n.y = n.y0 + (n.y1 - n.y0) * n.t - Math.sin(n.t * Math.PI) * H * 0.14;
    }
    if (mode === "spin" || mode === "cocoon") { transform(dt); finish(dt, false, 999); return; }
    const hunting = snacks.length > 0, goal = hunting ? snacks[0] : target;
    const idle = state === "closed" && !hunting && time - lastInput > 3.5 && time > 3.2;
    // left alone, it wanders
    if (idle && !still && time > idleT) {
      idleT = time + rand(1.6, 3.2);
      target.x = rect.left + rect.width * rand(0.08, 0.92);
      target.y = rect.top + rect.height * rand(0.12, 0.88);
    }
    const dx = goal.x - head.x, dy = goal.y - head.y, d = Math.hypot(dx, dy);
    let v = 0;
    if (mode === "fly") flutter(dt, goal, hunting);
    else if (d > R * 0.45 && worm.burp <= 0) {
      const top = hunting ? Math.max(520, W * 0.6) : idle ? R * 3.2 : Math.max(440, W * 0.42);
      v = Math.min(top, d * 5 + 25);
      const want = Math.atan2(dy, dx);
      worm.a += Math.atan2(Math.sin(want - worm.a), Math.cos(want - worm.a)) * Math.min(1, dt * (d < R * 4 ? 16 : 8));
      const a = worm.a + (still ? 0 : Math.sin(time * 9) * 0.45 * clamp((d - R) / (R * 4), 0, 1));
      const move = Math.min(d, v * dt);
      head.x += Math.cos(a) * move;
      head.y += Math.sin(a) * move;
      travel += move;
    }
    worm.speed = v;
    for (let i = 1; i < N && mode === "worm"; i++) {
      const p = s[i - 1], q = s[i], ex = q.x - p.x, ey = q.y - p.y, l = Math.hypot(ex, ey) || 1;
      if (l > SP) { q.x = p.x + (ex / l) * SP; q.y = p.y + (ey / l) * SP; }
    }
    // nibbling as it goes
    const nose = { x: head.x + Math.cos(worm.a) * R * 0.8, y: head.y + Math.sin(worm.a) * R * 0.8 };
    if (state === "closed" && !hunting && v > 60 && travel > (idle ? R * 6 : R * 3.2) && time > 2.6 && Math.hypot(nose.x - lastBite.x, nose.y - lastBite.y) > R * 2.2 && bite(nose.x, nose.y)) travel = 0;
    if (hunting && goal.t >= 1 && Math.hypot(goal.x - head.x, goal.y - head.y) < R * 1.25) {
      snacks.shift();
      if (mode === "worm") bite(goal.x, goal.y, 1.1);
      eat(goal);
    }
    finish(dt, hunting, d);
  }
  function finish(dt, hunting, d) {
    const s = worm.seg, head = s[0];
    // swallowed letters travel down the body
    for (let i = N - 1; i >= 0; i--) {
      const lump = s[i].bulge;
      if (!lump) continue;
      lump.t += dt;
      if (lump.t > 0.16) {
        lump.t = 0;
        s[i].bulge = null;
        if (i < N - 2) s[i + 1].bulge = lump;
      }
    }
    for (const k of ["chomp", "happy", "giggle"]) worm[k] = Math.max(0, worm[k] - dt);
    if (worm.burp > 0) {
      worm.burp -= dt;
      worm.puff = Math.min(1, worm.puff + dt * 1.6);
      if (worm.burp <= 0) {
        worm.burp = 0;
        word("BURP!", head.x, head.y - R * 2.4, C.v);
        crumbsAt(head.x, head.y, 30);
        burpUp();
      }
    } else worm.puff = Math.max(0, worm.puff - dt * 3);
    if ((worm.nextBlink -= dt) < 0) { worm.blink = 0.13; worm.nextBlink = rand(1.5, 4); }
    worm.blink = Math.max(0, worm.blink - dt);
    const gape = worm.chomp > 0 ? Math.abs(Math.sin(worm.chomp * 22)) : hunting && d < R * 5 ? 1 : worm.burp > 0 ? 0.15 : 0;
    worm.mouth += (gape - worm.mouth) * Math.min(1, dt * 22);
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const c = crumbs[i];
      c.l -= dt;
      if (c.l <= 0) { crumbs.splice(i, 1); continue; }
      if (!c.t && !c.star) c.vy += 900 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (!c.t) c.a += dt * 8;
    }
    if (sayT && time > sayT) { sayT = 0; say.classList.remove("is--on"); }
  }

  /* ---------- drawing ---------- */
  function circle(x, y, r, fill, line, width) {
    f.beginPath();
    f.arc(x, y, r, 0, 7);
    if (fill) { f.fillStyle = fill; f.fill(); }
    if (line) { f.strokeStyle = line; f.lineWidth = width; f.stroke(); }
  }
  const segR = (i) => R * (i === 0 ? 1.12 : i < N - 3 ? 0.94 - (i % 2) * 0.05 : 0.94 - (i - (N - 4)) * 0.13);
  function letter(text, x, y, px_) {
    f.fillStyle = C.v;
    f.font = `900 ${px_}px Rubik`;
    f.textAlign = "center";
    f.textBaseline = "middle";
    f.fillText(text, x, y);
  }
  function render() {
    f.clearRect(0, 0, W, H);
    f.lineCap = f.lineJoin = "round";
    for (const n of snacks) {
      const s = R * 1.35, bob = n.t >= 1 ? Math.sin(time * 6 + n.x1) * 3 : 0;
      f.save();
      f.translate(n.x, n.y + bob);
      f.rotate(n.t < 1 ? n.t * 6.28 : Math.sin(time * 4) * 0.12);
      rounded(f, -s / 2, -s / 2 + 4, s, s, s * 0.28);
      f.fillStyle = C.v;
      f.fill();
      rounded(f, -s / 2, -s / 2, s, s, s * 0.28);
      f.fillStyle = n.c;
      f.fill();
      f.lineWidth = 3;
      f.strokeStyle = C.v;
      f.stroke();
      letter(n.ch, 0, 2, s * 0.62);
      f.restore();
    }
    const head = worm.seg[0];
    if (mode === "fly") butterfly(head.x + (worm.burp > 0 && !still ? Math.sin(time * 60) * 3 : 0), head.y);
    else if (mode === "cocoon") cocoon(head.x, head.y);
    else body();
    // crumbs, sparks and comic words
    for (const c of crumbs) {
      f.save();
      f.translate(c.x, c.y);
      f.rotate(c.a);
      if (c.t) {
        f.globalAlpha = Math.min(1, c.l * 3);
        f.font = `900 ${R * 1.05}px Rubik`;
        f.textAlign = "center";
        f.lineWidth = R * 0.3;
        f.strokeStyle = "#fff";
        f.strokeText(c.t, 0, 0);
        f.fillStyle = c.c;
        f.fillText(c.t, 0, 0);
      } else if (c.star) {
        f.globalAlpha = Math.min(1, c.l * 2);
        f.fillStyle = c.star;
        f.beginPath();
        for (let i = 0; i < 8; i++) {
          const q = i % 2 ? c.r * 0.38 : c.r;
          f.lineTo(Math.cos(i * 0.785) * q, Math.sin(i * 0.785) * q);
        }
        f.closePath();
        f.fill();
        f.lineWidth = 1.5;
        f.strokeStyle = C.v;
        f.stroke();
      } else {
        f.fillStyle = c.c;
        f.fillRect(-c.r, -c.r * 0.6, c.r * 2, c.r * 1.2);
      }
      f.restore();
    }
    if (sayT) {
      const w = say.offsetWidth, h = say.offsetHeight;
      let x = head.x - w / 2, y = head.y - R * 2.7 - h;
      if (y < rect.top + 4) {
        if (head.x + R * 1.8 + w < W - 8) { x = head.x + R * 1.8; y = Math.max(rect.top + 6, head.y - h / 2); } else y = head.y + R * 2;
      }
      say.style.translate = `${clamp(x, 8, W - w - 8)}px ${clamp(y, 8, H - h - 8)}px`;
    }
    if (dialog.open) portrait(peekInk, R * 5, R * 4.4);
  }
  function body() {
    const s = worm.seg, head = s[0], quick = worm.speed > 30;
    const radius = (i) => segR(i) * (s[i].bulge ? 1.22 : 1) * (i > 0 && i < 4 ? 1 + worm.puff * 0.12 : 1);
    const bob = (i) => (still ? 0 : Math.sin(time * (quick ? 11 : 3) - i * 0.9) * R * (quick ? 0.09 : 0.05));
    const shake = worm.burp > 0 && !still ? Math.sin(time * 60) * 3 * worm.puff : 0;
    f.fillStyle = "rgba(59,48,143,.18)";
    f.beginPath();
    for (let i = N - 1; i >= 0; i--) {
      const r = radius(i);
      f.moveTo(s[i].x + r + 6, s[i].y + R * 0.45);
      f.arc(s[i].x + 6, s[i].y + R * 0.45, r, 0, 7);
    }
    f.fill();
    // feet
    for (let i = 1; i < N - 1; i++) {
      const p = s[i - 1], q = s[i], a = Math.atan2(p.y - q.y, p.x - q.x), swing = Math.sin(time * (quick ? 14 : 2) + i * 1.7) * 0.35;
      for (const side of [-1, 1]) {
        const angle = a + side * (1.57 + swing), r = radius(i);
        circle(q.x + Math.cos(angle) * r, q.y + Math.sin(angle) * r + bob(i), R * 0.22, C.o, C.v, 3);
      }
    }
    // a white sticker rim, then the body
    for (let i = N - 1; i >= 0; i--) circle(s[i].x, s[i].y + bob(i), radius(i) + 7, "#fff");
    for (let i = N - 1; i > 0; i--) {
      const r = radius(i), x = s[i].x + shake, y = s[i].y + bob(i), lump = s[i].bulge;
      circle(x, y, r, i % 2 ? "#35d96a" : C.g, C.v, 3.5);
      circle(x - r * 0.3, y - r * 0.34, r * 0.2, "rgba(255,255,255,.7)");
      if (i % 2 === 0) circle(x + r * 0.22, y + r * 0.2, r * 0.17, C.y);
      if (lump) {
        circle(x, y, r * 0.56, lump.c, C.v, 2.5);
        letter(lump.ch, x, y + 1, r * 0.72);
      }
    }
    face(head.x + shake, head.y + bob(0));
    if (mode === "spin") threads(head.x, head.y);
  }
  function threads(x, y) {
    const k = Math.min(1, mt / 1.6);
    f.strokeStyle = "rgba(255,255,255,.95)";
    f.lineWidth = R * 0.14;
    for (let i = 0; i < k * 14; i++) {
      const a = i * 0.9 + (still ? 0 : mt * 5);
      f.beginPath();
      f.ellipse(x, y + R * 0.45, R * (1.5 + (i % 3) * 0.18), R * (0.45 + (i % 4) * 0.22), Math.sin(i * 2.3) * 0.9, a, a + 2.4);
      f.stroke();
    }
  }
  function cocoon(x, y) {
    const wobble = still ? 0 : Math.sin(time * 9) * 0.14 * Math.min(1, mt / 1.4) + Math.sin(time * 2) * 0.06;
    f.save();
    f.translate(x, y - R * 0.8);
    f.rotate(wobble);
    f.strokeStyle = C.v;
    f.lineWidth = 4;
    f.beginPath();
    f.moveTo(0, -R * 2.1);
    f.quadraticCurveTo(R * 0.5, -R * 2.8, 0, -R * 3.2);
    f.stroke();
    const shell = (grow) => { f.beginPath(); f.ellipse(0, R * 0.3, R * 1.35 + grow, R * 2.4 + grow, 0, 0, 7); };
    shell(7);
    f.fillStyle = "#fff";
    f.fill();
    shell(0);
    f.fillStyle = C.py;
    f.fill();
    f.strokeStyle = C.v;
    f.lineWidth = 3.5;
    f.stroke();
    f.save();
    shell(0);
    f.clip();
    f.strokeStyle = C.o;
    f.lineWidth = R * 0.16;
    for (let i = -3; i <= 4; i++) {
      f.beginPath();
      f.moveTo(-R * 1.6, i * R * 0.62);
      f.quadraticCurveTo(0, i * R * 0.62 + R * 0.7, R * 1.6, i * R * 0.62 - R * 0.15);
      f.stroke();
    }
    f.restore();
    f.strokeStyle = C.v;
    f.lineWidth = 3.5;
    for (const k of [-1, 1]) {
      f.beginPath();
      f.arc(k * R * 0.45, R * 0.2, R * 0.22, 0.3, 2.85);
      f.stroke();
    }
    f.restore();
  }
  function butterfly(x, y) {
    const flap = still ? 0.95 : 0.42 + 0.58 * Math.abs(Math.cos(time * (Math.hypot(fly.vx, fly.vy) > 50 ? 13 : 5)));
    const wings = [[R * 1.2, R * 1.25, R * 1.05, R * 0.9, 0.5, C.c, C.pk], [R * 1.75, -R * 0.35, R * 1.7, R * 1.25, -0.45, C.m, C.y]];
    f.save();
    f.translate(x, y);
    f.rotate(clamp(fly.vx / 900, -0.3, 0.3));
    for (const k of [-1, 1]) {
      f.save();
      f.scale(k * flap, 1);
      for (const [cx, cy, rx, ry, tilt, fill, dot] of wings) {
        f.beginPath();
        f.ellipse(cx, cy, rx, ry, tilt, 0, 7);
        f.lineWidth = 12;
        f.strokeStyle = "#fff";
        f.stroke();
        f.fillStyle = fill;
        f.fill();
        f.lineWidth = 3.5;
        f.strokeStyle = C.v;
        f.stroke();
        circle(cx + rx * 0.28, cy - ry * 0.08, ry * 0.34, dot, C.v, 3);
        circle(cx - rx * 0.22, cy + ry * 0.4, ry * 0.14, "#fff");
      }
      f.restore();
    }
    for (let i = 3; i > 0; i--) {
      const r = R * (0.78 - i * 0.11), cy = R * (0.45 + i * 0.62);
      circle(0, cy, r + 6, "#fff");
      circle(0, cy, r, i % 2 ? "#35d96a" : C.g, C.v, 3.5);
    }
    circle(0, 0, R * 1.12 + 7, "#fff");
    f.restore();
    face(x, y);
  }
  // the face stays upright and leans with the direction of travel
  function face(x, y) {
    const r = segR(0) * (1 + worm.puff * 0.1), head = worm.seg[0];
    const lx = Math.cos(worm.a), ly = Math.sin(worm.a);
    f.save();
    f.lineCap = f.lineJoin = "round";
    f.translate(x, y);
    f.rotate(clamp(ly * lx * 0.32, -0.3, 0.3) + (worm.giggle && !still ? Math.sin(time * 30) * 0.16 : 0));
    for (const k of [-1, 1]) {
      const sway = still ? 0 : Math.sin(time * 5 + k) * r * 0.09, tx = k * r * 0.72 + sway - lx * r * 0.3, ty = -r * 1.62;
      f.strokeStyle = C.v;
      f.lineWidth = 4;
      f.beginPath();
      f.moveTo(k * r * 0.3, -r * 0.8);
      f.quadraticCurveTo(k * r * 0.35, -r * 1.5, tx, ty);
      f.stroke();
      circle(tx, ty, r * 0.19, C.m, C.v, 3);
    }
    circle(0, 0, r, C.g, C.v, 3.5);
    circle(-r * 0.5, -r * 0.62, r * 0.13, "rgba(255,255,255,.75)");
    const ox = lx * r * 0.16, oy = ly * r * 0.1, cheek = r * (0.19 + worm.puff * 0.24);
    for (const k of [-1, 1]) circle(ox + k * r * 0.66, oy + r * 0.34, cheek, worm.puff > 0.3 ? C.m : C.pk, worm.puff > 0.3 ? C.v : null, 3);
    // eyes and glasses
    const er = r * 0.37, ey = oy - r * 0.2;
    const seen = snacks[0] || target, dx = seen.x - head.x, dy = seen.y - head.y, dl = Math.hypot(dx, dy) || 1;
    for (const k of [-1, 1]) {
      const ex = ox + k * r * 0.43;
      circle(ex, ey, er, "#fff");
      f.strokeStyle = C.v;
      f.lineWidth = r * 0.11;
      f.beginPath();
      if (worm.happy > 0 || worm.giggle > 0) f.arc(ex, ey + er * 0.2, er * 0.5, 3.5, 5.95);
      else if (worm.burp > 0) { f.moveTo(ex + k * er * 0.45, ey - er * 0.35); f.lineTo(ex - k * er * 0.3, ey); f.lineTo(ex + k * er * 0.45, ey + er * 0.35); }
      else if (worm.blink > 0) { f.moveTo(ex - er * 0.55, ey); f.lineTo(ex + er * 0.55, ey); }
      else {
        const ix = ex + (dx / dl) * er * 0.36, iy = ey + (dy / dl) * er * 0.36;
        circle(ix, iy, er * 0.52, C.v);
        circle(ix - er * 0.16, iy - er * 0.18, er * 0.18, "#fff");
        f.beginPath();
      }
      f.stroke();
      circle(ex, ey, er * 1.08, null, C.w, r * 0.13);
    }
    f.strokeStyle = C.w;
    f.lineWidth = r * 0.12;
    f.beginPath();
    f.moveTo(ox - r * 0.05, ey - r * 0.04);
    f.quadraticCurveTo(ox, ey - r * 0.14, ox + r * 0.05, ey - r * 0.04);
    f.stroke();
    const m = worm.mouth, my = oy + r * 0.47;
    if (m > 0.12) {
      f.beginPath();
      f.ellipse(ox, my, r * (0.22 + 0.12 * m), r * 0.34 * m + r * 0.03, 0, 0, 7);
      f.fillStyle = C.w;
      f.fill();
      f.strokeStyle = C.v;
      f.lineWidth = 3;
      f.stroke();
      f.fillStyle = "#fff";
      for (const tooth of [-0.13, 0.01]) {
        rounded(f, ox + r * tooth, my - r * 0.34 * m - r * 0.02, r * 0.12, r * 0.14 * m + 2, 2);
        f.fill();
      }
      circle(ox, my + r * 0.16 * m, r * 0.11 * m, C.m);
    } else if (worm.burp > 0) circle(ox, my, r * 0.11, C.w, C.v, 3);
    else {
      f.strokeStyle = C.v;
      f.lineWidth = r * 0.1;
      f.beginPath();
      f.arc(ox, my - r * 0.16, r * 0.27, 0.45, 2.7);
      f.stroke();
    }
    f.restore();
  }

  /* ---------- go ---------- */
  let last;
  function loop(t) {
    const dt = Math.min(0.034, (t - (last ?? t)) / 1000);
    last = t;
    step(dt);
    render();
    raf = requestAnimationFrame(loop);
  }
  on(window, "resize", () => {
    cancelAnimationFrame(resizing);
    resizing = requestAnimationFrame(() => {
      if (!ready) return;
      layout();
      const head = worm.seg[0];
      aim(clamp(head.x, rect.left + R, rect.left + rect.width - R), clamp(head.y, rect.top + R, rect.top + rect.height - R));
      worm.seg.forEach((s) => { s.x = clamp(s.x, 0, W); s.y = clamp(s.y, 0, H); });
    });
  });
  const fonts = Promise.all(["900 40px Rubik", "40px 'Gochi Hand'"].map((font) => document.fonts.load(font)));
  Promise.race([fonts, new Promise((done) => later(done, 1500))]).catch(() => {}).then(() => {
    if (gone.signal.aborted) return;
    layout();
    spawn();
    ready = true;
    raf = requestAnimationFrame(loop);
    later(() => speak("Oh! A visitor. Sorry about the mess.", 2600), 1400);
    // the opening bite out of the 404
    later(() => {
      const at = start(), x = rect.left + rect.width * at.x, y = rect.top + rect.height * at.y;
      if (holes.length >= 3) return;
      bite(x, y, 1.5);
      bite(x + R * 1.3, y - R * 0.4, 1.1);
      word("CHOMP!", x, y - R * 2, C.m);
    }, still ? 0 : 1650);
    later(() => root.classList.add("is--ready"), 1600);
  });

  return () => {
    gone.abort();
    timers.forEach(clearTimeout);
    cancelAnimationFrame(raf);
    cancelAnimationFrame(resizing);
    motion?.kill();
    if (dialog.open) dialog.close();
  };
}
