/* "The shelf just collapsed", one of the page-not-found designs (components/lost/Heap.astro): a small physics of boxes
   (books and the 404 blocks), two broken shelves you put books back on, and a card for the book you pick up. app.js
   calls mount() when the design is picked and the function it returns when the page is left */
import styles from "../../styles/lost/heap.css?url";
import { OWN } from "./lines.js";

const G = 2200, DT = 1 / 120, ITER = 12;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------------- Boxes: separating axes, clipped contacts, sequential impulses ---------------- */

let ids = 0;
function box(w, h, x, y, a, fixed) {
  const m = fixed ? 0 : w * h;
  return { w, h, hx: w / 2, hy: h / 2, x, y, a, vx: 0, vy: 0, va: 0, fixed, id: ++ids,
    im: fixed ? 0 : 1 / m, ii: fixed ? 0 : 12 / (m * (w * w + h * h)), wait: 0 };
}
function incident(b, nx, ny) {
  const c = Math.cos(b.a), s = Math.sin(b.a), { hx, hy } = b;
  const lx = -(c * nx + s * ny), ly = -(-s * nx + c * ny);
  let p;
  if (Math.abs(lx) > Math.abs(ly)) p = lx > 0 ? [[hx, -hy, 1], [hx, hy, 2]] : [[-hx, hy, 3], [-hx, -hy, 4]];
  else p = ly > 0 ? [[hx, hy, 5], [-hx, hy, 6]] : [[-hx, -hy, 7], [hx, -hy, 8]];
  return p.map(([x, y, f]) => ({ x: b.x + c * x - s * y, y: b.y + s * x + c * y, f }));
}
function clip(v, nx, ny, off, edge) {
  const out = [], d0 = nx * v[0].x + ny * v[0].y - off, d1 = nx * v[1].x + ny * v[1].y - off;
  if (d0 <= 0) out.push(v[0]);
  if (d1 <= 0) out.push(v[1]);
  if (d0 * d1 < 0) {
    const t = d0 / (d0 - d1);
    out.push({ x: v[0].x + t * (v[1].x - v[0].x), y: v[0].y + t * (v[1].y - v[0].y), f: (d0 > 0 ? v[0].f : v[1].f) + edge * 16 });
  }
  return out;
}
function collide(A, B) {
  const dx = B.x - A.x, dy = B.y - A.y;
  const ca = Math.cos(A.a), sa = Math.sin(A.a), cb = Math.cos(B.a), sb = Math.sin(B.a);
  const dAx = ca * dx + sa * dy, dAy = -sa * dx + ca * dy, dBx = cb * dx + sb * dy, dBy = -sb * dx + cb * dy;
  const c11 = Math.abs(ca * cb + sa * sb), c12 = Math.abs(-ca * sb + sa * cb);
  const c21 = Math.abs(-sa * cb + ca * sb), c22 = Math.abs(sa * sb + ca * cb);
  const fAx = Math.abs(dAx) - A.hx - (c11 * B.hx + c12 * B.hy), fAy = Math.abs(dAy) - A.hy - (c21 * B.hx + c22 * B.hy);
  if (fAx > 0 || fAy > 0) return null;
  const fBx = Math.abs(dBx) - B.hx - (c11 * A.hx + c21 * A.hy), fBy = Math.abs(dBy) - B.hy - (c12 * A.hx + c22 * A.hy);
  if (fBx > 0 || fBy > 0) return null;
  let axis = 0, sep = fAx, nx = dAx > 0 ? ca : -ca, ny = dAx > 0 ? sa : -sa;
  const better = (f, h) => f > 0.95 * sep + 0.01 * h;
  if (better(fAy, A.hy)) { axis = 1; sep = fAy; nx = dAy > 0 ? -sa : sa; ny = dAy > 0 ? ca : -ca; }
  if (better(fBx, B.hx)) { axis = 2; sep = fBx; nx = dBx > 0 ? cb : -cb; ny = dBx > 0 ? sb : -sb; }
  if (better(fBy, B.hy)) { axis = 3; sep = fBy; nx = dBy > 0 ? -sb : sb; ny = dBy > 0 ? cb : -cb; }
  const R = axis < 2 ? A : B, I = axis < 2 ? B : A;
  const fx = axis < 2 ? nx : -nx, fy = axis < 2 ? ny : -ny;
  const half = axis % 2 ? R.hy : R.hx, side = axis % 2 ? R.hx : R.hy;
  const face = R.x * fx + R.y * fy + half;
  const sx = -fy, sy = fx, so = R.x * sx + R.y * sy;
  let v = incident(I, fx, fy);
  v = clip(v, -sx, -sy, -so + side, 1); if (v.length < 2) return null;
  v = clip(v, sx, sy, so + side, 2); if (v.length < 2) return null;
  const pts = [];
  for (const p of v) {
    const s = fx * p.x + fy * p.y - face;
    if (s <= 0) pts.push({ x: p.x - s * fx, y: p.y - s * fy, sep: s, f: p.f + axis * 256, Pn: 0, Pt: 0 });
  }
  return { A, B, nx, ny, pts };
}
function impulse(b, px, py, rx, ry) { b.vx += b.im * px; b.vy += b.im * py; b.va += b.ii * (rx * py - ry * px); }

/* ---------------- The page ---------------- */

const SPINES = [["magenta", "#000"], ["violet", "#fff"], ["cyan", "var(--violet)"], ["pale-green", "var(--violet)"], ["orange", "var(--wine)"],
  ["pale-pink", "var(--wine)"], ["wine", "var(--pale-yellow)"], ["periwinkle", "#000"]];
const DIGITS = [["4", "magenta", "wine", "#fff"], ["0", "cyan", "violet", "var(--violet)"], ["4", "pale-green", "violet", "var(--violet)"]];

// app.js loads this before it calls mount(), so that no other page of the site has to
export { styles };

export function mount(root, { burst: confetti, reducedMotion: still }) {
  const $ = (s) => root.querySelector(s);
  const stage = $("[data-nf-stage]"), tip = $("[data-nf-tip]"), live = $("[data-nf-live]"), note = $("[data-nf-note]");
  const head = $("[data-nf-head]"), dock = $("[data-nf-dock]"), planks = [...root.querySelectorAll("[data-nf-plank]")];
  const tidyButton = $("[data-nf-tidy]"), toppleButton = $("[data-nf-topple]");
  const gsap = window.gsap;
  const allows = (age) => window.BookshelfKids?.allows(age) ?? true;
  const books = JSON.parse($("[data-nf-books]").textContent).filter((b) => allows(b.age));
  const intro = note.textContent;
  const listeners = new AbortController();
  const on = (el, type, fn, options) => el.addEventListener(type, fn, { ...options, signal: listeners.signal });
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  let bodies = [], walls = [], cache = new Map(), rows = [], shelves = [[], []], drag = null, press = null;
  let W = 0, H = 0, L = 0, CH = 0, floor = 0, headBottom = 0, standH = 0, per = 3, tidied = false, done = false;
  let raf = 0, last = 0, acc = 0, calm = 0, z = 1, puffed = 0;

  const place = (b) => {
    const size = (b.s || 1) * (b.lift || 1);
    b.el.style.transform = `translate3d(${b.x - b.hx}px,${b.y - b.hy}px,0) rotate(${b.a}rad)${size !== 1 ? ` scale(${size})` : ""}`;
    // a spine's title is turned to read the right way up however the book lands
    if (b.label) {
      const flip = Math.cos(b.a) < -0.05;
      if (flip !== b.flipped) { b.flipped = flip; b.label.style.rotate = flip ? "180deg" : "0deg"; }
    }
  };
  function lift(b, to) {
    if (still || !gsap) return;
    b.lifting?.kill();
    b.lift = b.lift || 1;
    b.lifting = gsap.to(b, { lift: to, duration: 0.2, ease: "power2.out", onUpdate: () => place(b) });
  }
  const front = (b) => {
    if (z > 300) { z = 1; [...bodies].sort((p, q) => p.el.style.zIndex - q.el.style.zIndex).forEach((o) => { o.el.style.zIndex = ++z; }); }
    b.el.style.zIndex = ++z;
  };
  // still, on the shelf or in a tidied row: not part of the physics
  const loose = (b) => b.shelf === undefined && !tidied;

  function puff(x, y, force) {
    if (still || stage.querySelectorAll(".nf__puff").length > 30) return;
    for (let i = 0; i < 6; i++) {
      const dot = document.createElement("i");
      dot.className = "nf__puff";
      stage.append(dot);
      const side = i % 2 ? 1 : -1, far = rnd(14, 26 + force / 30);
      dot.animate([
        { transform: `translate(${x}px,${y}px) scale(.5)`, opacity: 0.95 },
        { transform: `translate(${x + side * far}px,${y - rnd(2, 20)}px) scale(${rnd(1, 1.7)})`, opacity: 0 },
      ], { duration: rnd(350, 650), easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" }).onfinish = () => dot.remove();
    }
  }

  function step() {
    const act = [];
    for (const b of bodies) {
      if (!loose(b)) continue;
      if (b.wait > 0) { b.wait -= DT; continue; }
      b.vy += G * DT; b.vx *= 0.999; b.va *= 0.995;
      // the blocks are bottom-heavy and stand up again; the books a little, so their titles settle readable
      if (drag?.b !== b) {
        b.va -= Math.sin(b.a) * (b.digit ? 45 : 6) * DT;
        if (b.digit) b.va *= 0.99;
      }
      act.push(b);
    }
    // a book on its way back from the card stays put, so that it lands where it was aimed, and
    // nothing moves into it
    const kept = bodies.filter((b) => b.kept && loose(b));
    for (const b of kept) { b.vx = b.vy = b.va = 0; b.mass = [b.im, b.ii]; b.im = b.ii = 0; }
    const all = act.concat(kept, walls), arbs = [], next = new Map();
    for (const b of all) {
      const c = Math.abs(Math.cos(b.a)), s = Math.abs(Math.sin(b.a));
      b.ex = c * b.hx + s * b.hy; b.ey = s * b.hx + c * b.hy;
    }
    for (let i = 0; i < act.length; i++) for (let j = i + 1; j < all.length; j++) {
      const A = all[i], B = all[j];
      // the book in your hand can be carried in among them
      if (B.shelf === true && A === drag?.b) continue;
      if (Math.abs(A.x - B.x) > A.ex + B.ex || Math.abs(A.y - B.y) > A.ey + B.ey) continue;
      const m = collide(A, B);
      if (!m) continue;
      const key = A.id * 8192 + B.id, old = cache.get(key);
      m.mu = drag && (A === drag.b || B === drag.b) ? 0.25 : 0.55;
      const { nx, ny } = m, tx = ny, ty = -nx;
      for (const p of m.pts) {
        const o = old?.find((q) => q.f === p.f);
        if (o) { p.Pn = o.Pn; p.Pt = o.Pt; }
        p.r1x = p.x - A.x; p.r1y = p.y - A.y; p.r2x = p.x - B.x; p.r2y = p.y - B.y;
        const cn1 = p.r1x * ny - p.r1y * nx, cn2 = p.r2x * ny - p.r2y * nx, ct1 = p.r1x * ty - p.r1y * tx, ct2 = p.r2x * ty - p.r2y * tx;
        p.mn = 1 / (A.im + B.im + A.ii * cn1 * cn1 + B.ii * cn2 * cn2);
        p.mt = 1 / (A.im + B.im + A.ii * ct1 * ct1 + B.ii * ct2 * ct2);
        p.bias = Math.min(500, -0.18 / DT * Math.min(0, p.sep + 0.8));
        const Px = p.Pn * nx + p.Pt * tx, Py = p.Pn * ny + p.Pt * ty;
        impulse(A, -Px, -Py, p.r1x, p.r1y); impulse(B, Px, Py, p.r2x, p.r2y);
      }
      // a hard first touch raises dust
      if (!old && m.pts.length && puffed <= 0) {
        const speed = Math.abs((B.vx - A.vx) * nx + (B.vy - A.vy) * ny);
        if (speed > 650) { puff(m.pts[0].x, m.pts[0].y, speed); puffed = 9; }
      }
      arbs.push(m);
      next.set(key, m.pts);
    }
    cache = next;
    puffed--;
    for (let it = 0; it < ITER; it++) {
      if (drag) {
        const b = drag.b, c = Math.cos(b.a), s = Math.sin(b.a), rx = c * drag.lx - s * drag.ly, ry = s * drag.lx + c * drag.ly;
        const dvx = (drag.x - (b.x + rx)) * 22 - (b.vx - b.va * ry), dvy = (drag.y - (b.y + ry)) * 22 - (b.vy + b.va * rx);
        const k11 = b.im + b.ii * ry * ry, k12 = -b.ii * rx * ry, k22 = b.im + b.ii * rx * rx, det = k11 * k22 - k12 * k12;
        impulse(b, (k22 * dvx - k12 * dvy) / det * 0.35, (k11 * dvy - k12 * dvx) / det * 0.35, rx, ry);
        if (!it) b.va *= 0.92;
      }
      for (const m of arbs) {
        const { A, B, nx, ny } = m, tx = ny, ty = -nx;
        for (const p of m.pts) {
          let dvx = B.vx - B.va * p.r2y - A.vx + A.va * p.r1y, dvy = B.vy + B.va * p.r2x - A.vy - A.va * p.r1x;
          let d = p.mn * (-(dvx * nx + dvy * ny) + p.bias);
          const Pn = Math.max(p.Pn + d, 0); d = Pn - p.Pn; p.Pn = Pn;
          impulse(A, -d * nx, -d * ny, p.r1x, p.r1y); impulse(B, d * nx, d * ny, p.r2x, p.r2y);
          dvx = B.vx - B.va * p.r2y - A.vx + A.va * p.r1y; dvy = B.vy + B.va * p.r2x - A.vy - A.va * p.r1x;
          let t = p.mt * -(dvx * tx + dvy * ty);
          const max = m.mu * p.Pn, Pt = clamp(p.Pt + t, -max, max); t = Pt - p.Pt; p.Pt = Pt;
          impulse(A, -t * tx, -t * ty, p.r1x, p.r1y); impulse(B, t * tx, t * ty, p.r2x, p.r2y);
        }
      }
    }
    for (const b of kept) [b.im, b.ii] = b.mass;
    for (const b of act) {
      const v = Math.hypot(b.vx, b.vy);
      if (v > 3200) { b.vx *= 3200 / v; b.vy *= 3200 / v; }
      b.va = clamp(b.va, -18, 18);
      b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.va * DT;
      if (b.a > Math.PI) b.a -= Math.PI * 2; else if (b.a < -Math.PI) b.a += Math.PI * 2;
      if (b.x < -20 || b.x > W + 20 || b.y > floor + 20) { b.x = clamp(b.x, b.ex, W - b.ex); b.y = -200; b.vx = b.vy = 0; }
    }
  }

  function frame(t) {
    acc += Math.min(0.05, (t - last) / 1000); last = t;
    while (acc >= DT) { step(); acc -= DT; }
    let e = 0;
    for (const b of bodies) {
      if (!loose(b)) continue;
      place(b);
      e = Math.max(e, b.wait > 0 ? 99 : Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va) * 40);
    }
    calm = e < 9 && !drag ? calm + 1 : 0;
    raf = calm > 50 ? 0 : requestAnimationFrame(frame);
  }
  function wake() {
    if (still) return;
    calm = 0;
    if (!raf) { last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); }
  }
  function settle(steps) {
    for (let i = 0; i < steps; i++) step();
    bodies.forEach((b) => { if (loose(b)) { b.vx = b.vy = b.va = 0; place(b); } });
  }

  // moves a book (shelved or tidied) to its place, springing
  function glide(b, x, y, a, s, delay = 0) {
    gsap?.killTweensOf(b);
    b.s = b.s || 1;
    let from = b.a % (Math.PI * 2);
    if (from - a > Math.PI) from -= Math.PI * 2; else if (from - a < -Math.PI) from += Math.PI * 2;
    b.a = from; b.vx = b.vy = b.va = 0; b.wait = 0;
    if (Math.abs(b.x - x) < 0.5 && Math.abs(b.y - y) < 0.5 && Math.abs(from - a) < 0.01 && Math.abs(b.s - s) < 0.005) { place(b); return; }
    if (still || !gsap) { Object.assign(b, { x, y, a, s }); place(b); return; }
    gsap.to(b, { x, y, a, s, delay, duration: 0.55, ease: "power3.out", onUpdate: () => place(b) });
  }

  /* ---------------- Putting books back on the two broken shelves ---------------- */

  const goal = () => per * 2;
  const shelved = () => shelves[0].length + shelves[1].length;
  // On the shelf a book turns side on and stands as a spine, each its own thickness and height, as books do
  const spineSize = (b) => {
    const n = [...b.book.slug].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 997, 7);
    return { w: Math.round(clamp(standH * (0.24 + (n % 9) / 100), 22, 50)), h: Math.round(standH * (1.02 + (n % 17) / 100)) };
  };
  const resize = (b, w, h) => {
    b.w = w; b.h = h; b.hx = w / 2; b.hy = h / 2;
    b.el.style.width = `${w}px`;
    b.el.style.height = `${h}px`;
  };
  /* A book is one thing with a cover and a spine. A "pose" is where it is and which of the two you see; every trip
     it makes (onto the shelf, into the card and out again) turns that one book, so nothing is squashed or swapped */
  const degrees = (a) => ((((((a * 180) / Math.PI + 180) % 360) + 360) % 360) - 180);
  const hide = (b, on) => { b.el.style.opacity = on ? "0" : ""; b.el.style.pointerEvents = on ? "none" : ""; };
  function pose(b) {
    const r = stage.getBoundingClientRect(), s = b.s || 1, x = r.left + b.x, y = r.top + b.y;
    if (b.plain) return { x, y, turn: degrees(b.a), h: b.h * s, thick: b.w * s, face: "spine", slot: b.shelf !== undefined };
    // a lying spine's title reads along the book, whichever way up it landed
    if (b.label) return { x, y, turn: degrees(b.a + (b.flipped ? 1 : -1) * (Math.PI / 2)), h: b.w * s, thick: b.h * s, face: "spine" };
    return { x, y, turn: degrees(b.a), w: b.w * s, h: b.h * s, face: "cover" };
  }
  // its title on its own colour
  function spineFace(b, thick) {
    const face = document.createElement("span"), words = document.createElement("span");
    face.className = "nf__face";
    face.style.setProperty("--c", b.tone[0]);
    face.style.setProperty("--t", b.tone[1]);
    face.style.fontSize = `${clamp(thick * 0.34, 9, 14)}px`;
    const title = b.book.title.split(/[:;]/)[0];
    words.textContent = title === "Short Fiction" ? b.book.author.split(" ").pop() : title; // (many books share that one)
    face.append(words);
    return face;
  }
  // Covers are painted onto a canvas from a picture the page already has: a new image element can stay blank for a
  // frame or two, and the book would blink out as it set off
  function paint(canvas, picture) {
    const draw = () => {
      // cover-fit by placing the whole picture: its "natural size" is not its size in pixels when it was picked from a
      // set of sizes, so no part of it can be cut out by measure
      const ratio = picture.naturalWidth / picture.naturalHeight;
      const w = Math.max(canvas.width, canvas.height * ratio), h = w / ratio;
      const ink = canvas.getContext("2d");
      ink.imageSmoothingQuality = "high";
      ink.drawImage(picture, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
    };
    if (picture.complete && picture.naturalWidth) draw();
    else picture.addEventListener("load", draw, { once: true });
  }
  const canvasFor = (w, h, picture) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(w * devicePixelRatio));
    canvas.height = Math.max(1, Math.round(h * devicePixelRatio));
    paint(canvas, picture);
    return canvas;
  };
  /* How the book looks at one end of a trip: the very thing that is there (the book in the pile, the spine on the
     shelf, the card's cover), at its own size. The copy that flies is made of these, so that at each end nothing
     about it changes when the real one takes over; what differs between the two ends is blended on the way */
  function skin(b, p, picture) {
    let el;
    if (p.card) {
      el = document.createElement("span");
      el.className = "nf__skin is--card";
      el.style.cssText = `width:${p.w}px;height:${p.h}px`;
      el.append(canvasFor(p.w - 12, p.h - 12, picture));
    } else if (p.slot) {
      el = spineFace(b, p.thick);
      el.classList.add("nf__skin");
      el.style.width = `${p.thick}px`;
      el.style.height = `${p.h}px`;
    } else {
      el = b.el.cloneNode(true);
      el.removeAttribute("href");
      el.removeAttribute("aria-label");
      el.classList.remove("is--held", "is--stood");
      el.querySelector(".nf__face")?.remove();
      el.classList.add("nf__skin");
      el.style.transform = el.style.opacity = el.style.zIndex = el.style.pointerEvents = "";
      el.style.width = `${p.face === "cover" ? p.w : p.h}px`; // (as laid: a lying spine is long, not tall)
      el.style.height = `${p.face === "cover" ? p.h : p.thick}px`;
      const img = el.querySelector("img");
      if (img) img.replaceWith(canvasFor(p.w - 12, p.h - 8, picture));
    }
    return el;
  }
  function flight(parent, b, from, to, duration, picture = b.picture) {
    const ends = [from, to], covers = ends.filter((p) => p.face === "cover"), spines = ends.filter((p) => p.face === "spine");
    const tall = Math.max(...(covers.length ? covers : spines).map((p) => p.h));
    const wide = covers.length ? Math.max(...covers.map((p) => (p.w * tall) / p.h)) : 0;
    const depth = spines.length ? (spines[0].thick * tall) / spines[0].h : 0;
    const across = wide || depth;
    const holder = document.createElement("div");
    holder.className = "nf__flip";
    holder.setAttribute("aria-hidden", "true");
    holder.inert = true;
    holder.style.cssText = `width:${across}px;height:${tall}px;margin:${-tall / 2}px 0 0 ${-across / 2}px`;
    const smooth = "cubic-bezier(.45,0,.3,1)", options = { duration, fill: "both" };
    let card = null;
    // one side of the book, wearing its look at each end that shows that side
    const side = (list, width) => {
      const face = document.createElement("div");
      face.className = "nf__side";
      face.style.cssText = `width:${width}px;left:${(across - width) / 2}px`;
      list.forEach((p, i) => {
        const el = skin(b, p, picture);
        // a lying spine is turned a quarter to stand along the side of the flying book
        const lying = p.face === "spine" && !p.slot;
        const w = parseFloat(el.style.width), h = parseFloat(el.style.height);
        el.style.left = `${(width - w) / 2}px`;
        el.style.top = `${(tall - h) / 2}px`;
        el.style.transform = lying ? `scale(${width / h}, ${tall / w}) rotate(${b.flipped ? -90 : 90}deg)` : `scale(${width / w}, ${tall / h})`;
        face.append(el);
        if (p.card) card = el.querySelector("canvas");
        if (list.length > 1) el.animate(i
          ? [{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.55 }, { opacity: 1 }]
          : [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], options);
        // the outline it wore under the pointer leaves as it goes
        if (p === from && !p.card && !p.slot && b.el.matches(":hover, :focus-visible")) {
          const line = getComputedStyle(b.el);
          el.animate([{ outline: `${line.outlineWidth} ${line.outlineStyle} ${line.outlineColor}`, outlineOffset: line.outlineOffset }, { outline: `${line.outlineWidth} solid transparent`, outlineOffset: line.outlineOffset }], { duration: duration * 0.4, fill: "forwards" });
        }
      });
      holder.append(face);
      return face;
    };
    const front = covers.length ? side(covers, wide) : null, edge = spines.length ? side(spines, depth) : null;
    parent.append(holder);
    const origin = parent === stage ? stage.getBoundingClientRect() : { left: 0, top: 0 };
    const turn = from.turn + ((((to.turn - from.turn) % 360) + 540) % 360) - 180; // the short way round
    const scales = (p) => [p.face === "spine" ? p.thick / depth : p.w / wide, p.h / tall];
    const at = (p, angle) => `translate(${p.x - origin.left}px, ${p.y - origin.top}px) rotate(${angle}deg) scale(${scales(p).join(", ")})`;
    let path, begin = 0.12, end = 0.85;
    if (to.slot) { // to the shelf: arrive above the gap already turned, then slide down into it
      const above = { ...to, y: to.y - to.h * 0.55 };
      path = [{ transform: at(from, from.turn), easing: smooth }, { transform: at(above, turn), offset: 0.66, easing: smooth }, { transform: at(to, turn) }];
      end = 0.66;
    } else if (from.slot) { // off the shelf: slide up out of the gap first, then turn
      const above = { ...from, y: from.y - from.h * 0.55 };
      path = [{ transform: at(from, from.turn), easing: smooth }, { transform: at(above, from.turn), offset: 0.3, easing: smooth }, { transform: at(to, turn) }];
      begin = 0.3;
    } else {
      const half = scales(from).map((v, i) => (v + scales(to)[i]) / 2);
      path = [{ transform: at(from, from.turn) }, { transform: `translate(${(from.x + to.x) / 2 - origin.left}px, ${Math.min(from.y, to.y) - 60 - origin.top}px) rotate(${(from.turn + turn) / 2}deg) scale(${half.join(", ")})`, offset: 0.45 }, { transform: at(to, turn) }];
    }
    const moving = holder.animate(path, from.slot || to.slot ? options : { ...options, easing: smooth });
    // from cover to spine it turns: the two sides narrow and widen as a box seen going round
    if (front && edge && from.face !== to.face) {
      const steps = 12, fronts = [], edges = [];
      const push = (offset, angle) => {
        // (drawn in a touch, so the two sides' rounded edges meet; nothing at either end of the turn)
        fronts.push({ offset, transform: `translateX(${(depth * Math.sin(angle)) / 2 - 4 * Math.sin(2 * angle)}px) scaleX(${Math.cos(angle)})` });
        edges.push({ offset, transform: `translateX(${(-wide * Math.cos(angle)) / 2}px) scaleX(${Math.sin(angle)})` });
      };
      const start = from.face === "spine" ? Math.PI / 2 : 0, finish = to.face === "spine" ? Math.PI / 2 : 0;
      push(0, start);
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        push(begin + (end - begin) * u, start + (finish - start) * u * u * (3 - 2 * u));
      }
      push(1, finish);
      front.animate(fronts, options);
      edge.animate(edges, options);
    }
    return { holder, view: card, done: played(moving) };
  }
  function stand(b, from) {
    const { holder, done: landed } = flight(stage, b, from, pose(b), 900);
    b.ghost = holder;
    hide(b, true);
    landed.then(() => {
      if (b.ghost !== holder) return;
      holder.remove();
      delete b.ghost;
      hide(b, false);
    });
  }
  function dress(b) {
    b.plain = { w: b.w, h: b.h };
    if (b.w > b.h) b.a += Math.PI / 2;
    const { w, h } = spineSize(b);
    resize(b, w, h);
    b.el.append(spineFace(b, w));
    b.el.classList.add("is--stood");
  }
  function undress(b) {
    if (b.ghost) { b.ghost.remove(); delete b.ghost; hide(b, false); }
    if (!b.plain) return;
    resize(b, b.plain.w, b.plain.h);
    if (b.w > b.h) b.a -= Math.PI / 2;
    delete b.plain;
    b.el.querySelector(".nf__face")?.remove();
    b.el.classList.remove("is--stood");
  }
  const levelY = () => Math.round(headBottom + standH * 1.2 + 10);

  // a shelf holds as many books as fit on it, from its end of the room to near the middle
  const span = () => Math.floor(W < 700 ? W / 2 - 14 : Math.min(380, W * 0.28));
  const widthOf = (b) => spineSize(b).w + 3;
  const used = (side) => shelves[side].reduce((sum, b) => sum + widthOf(b), 10);
  const fits = (side, b) => used(side) + widthOf(b) <= span();
  const roomLeft = () => bodies.some((b) => b.book && b.shelf === undefined && (fits(0, b) || fits(1, b)));
  // how full the two shelves are, out of a hundred
  const fullness = () => (done ? 100 : Math.min(99, Math.round(((used(0) + used(1) - 20) / (2 * span() - 20)) * 100)));

  function say() {
    const n = shelved();
    note.textContent = done ? "Shelf saved! Nicely done." : n ? `${n} back, and there is room for more.` : intro;
  }

  function layShelves() {
    const dragging = Boolean(drag?.b.book);
    planks.forEach((plank, side) => {
      const list = shelves[side];
      const slot = Math.round(standH * 0.68) + 6;
      let used = 0;
      list.forEach((b) => {
        const x = 10 + used + b.w / 2;
        glide(b, side ? W - x : x, levelY() - b.h / 2 - 1, 0, 1);
        used += b.w + 3;
      });
      const level = list.length > 0 || dragging;
      plank.style.setProperty("--level", `${levelY()}px`);
      plank.style.setProperty("--long", `${span()}px`);
      plank.classList.toggle("is--level", level);
      plank.classList.toggle("is--wanted", dragging && !done);
      if (!dragging) plank.classList.remove("is--over");
    });
    // nothing loose gets in among the books standing on a shelf
    walls.length = 3;
    shelves.forEach((list, side) => {
      if (!list.length) return;
      const wide = Math.round(used(shelves.indexOf(list))) + 6;
      const column = box(wide, levelY() + 620, side ? W - wide / 2 : wide / 2, (levelY() + 20 - 600) / 2, 0, true);
      column.shelf = true;
      walls.push(column);
    });
    cache.clear();
  }

  /* Putting a book back is a little game: it lands with a bounce and a burst, quick ones build a streak, and a full
     shelf does a wave and gets a stamp with your time */
  let started = 0, lastBack = 0, streak = 0;
  const STREAKS = ["", "Nice!", "Double!", "Triple!", "On a roll!", "Unstoppable!", "Head librarian!"];
  const unstamp = () => root.querySelector(".nf__stamp")?.remove();
  function pop(x, y, text) {
    const el = document.createElement("span");
    el.className = "nf__pop";
    el.setAttribute("aria-hidden", "true");
    el.textContent = text;
    el.style.top = `${Math.max(40, y)}px`;
    root.append(el);
    const half = el.offsetWidth * 0.6 + 6; // it swells a little, and must not be cut off at an edge
    el.style.left = `${clamp(x, half, W - half)}px`;
    el.animate([{ scale: 0.2, rotate: "-16deg", opacity: 0 }, { scale: 1.15, rotate: "4deg", opacity: 1, offset: 0.25 }, { scale: 1, rotate: "-3deg", opacity: 1, offset: 0.7 }, { scale: 0.9, translate: "0 -46px", opacity: 0 }], { duration: 1100, easing: "ease-out" }).onfinish = () => el.remove();
  }
  function burst(x, y) {
    const colours = ["magenta", "cyan", "pale-green", "orange", "violet", "white"];
    for (let i = 0; i < 12; i++) {
      const star = document.createElement("i"), angle = (i / 12) * Math.PI * 2, far = rnd(50, 95);
      star.className = "nf__spark";
      star.style.cssText = `left:${x}px;top:${y}px;background:var(--${colours[i % colours.length]})`;
      root.append(star);
      star.animate([{ translate: "0 0", scale: 1.2, rotate: "0deg" }, { translate: `${Math.cos(angle) * far}px ${Math.sin(angle) * far}px`, scale: 0, rotate: "200deg" }], { duration: rnd(450, 700), easing: "cubic-bezier(.1,.7,.4,1)" }).onfinish = () => star.remove();
    }
  }
  const at0 = (b) => { const s = root.getBoundingClientRect(), r = b.el.getBoundingClientRect(); return [r.left - s.left + r.width / 2, r.top - s.top]; };
  function land(b) {
    if (gone || b.shelf === undefined) return;
    const [x, y] = at0(b);
    burst(x, y + 20);
    pop(x, y - 30, `${STREAKS[Math.min(streak, STREAKS.length - 1)]} ${fullness()}%`);
    navigator.vibrate?.(15);
    if (!done && Math.random() < 0.5) chirp(b, "home");
  }
  function cheer() {
    if (gone || !done) return;
    const row = [...shelves[0], ...[...shelves[1]].reverse()];
    row.forEach((b, i) => later(() => b.el.animate([{ marginTop: "0px" }, { marginTop: "-14px", offset: 0.5 }, { marginTop: "0px" }], { duration: 360, easing: "ease-in-out" }), i * 70));
    const seconds = Math.max(0.1, (lastBack - started) / 1000);
    const pace = seconds / shelved();
    let best = Infinity;
    try { best = Number(localStorage.getItem("bookshelf:rescue-pace")) || Infinity; if (pace < best) localStorage.setItem("bookshelf:rescue-pace", pace.toFixed(2)); } catch { /* no storage */ }
    unstamp();
    const stamp = document.createElement("div");
    stamp.className = "nf__stamp";
    stamp.innerHTML = `<b>Shelf rescued!</b><span>${shelved()} books in ${seconds.toFixed(1)} seconds · ${pace < best ? "your quickest yet ★" : `quickest: ${best.toFixed(1)} s a book`}</span><em>${pace < 1.2 ? "Lightning librarian" : pace < 2.5 ? "Head librarian" : "Careful librarian"}</em>`;
    stamp.style.top = `${levelY() + 46}px`;
    root.append(stamp);
    const away = () => { if (stamp.isConnected) stamp.animate([{ opacity: 1 }, { opacity: 0, translate: "-50% -30px" }], { duration: 350, fill: "forwards" }).onfinish = () => stamp.remove(); };
    stamp.addEventListener("click", away);
    later(away, 5000);
  }

  function shelve(b, side) {
    if (!b.book || b.shelf !== undefined || done || tidied) return;
    if (side === undefined) side = used(0) <= used(1) ? 0 : 1;
    if (!fits(side, b)) side = 1 - side;
    if (!fits(side, b)) { chirp(b, "full"); layShelves(); wake(); return; }
    b.s = 1;
    b.shelf = side;
    hideTip(); // its old place
    const from = pose(b);
    dress(b);
    if (!still) {
      // its place is worked out now, so that the turning copy can be flown straight to it
      const end = used(side) + b.w / 2;
      gsap?.killTweensOf(b);
      Object.assign(b, { x: side ? W - end : end, y: levelY() - b.h / 2 - 1, a: 0, s: 1 });
      place(b);
    }
    shelves[side].push(b);
    front(b);
    done = !roomLeft();
    const now = performance.now();
    if (shelved() === 1) { started = now; streak = 0; unstamp(); }
    streak = now - lastBack < 4000 ? streak + 1 : 1;
    lastBack = now;
    if (!still) stand(b, from);
    later(() => land(b), still ? 0 : 920);
    if (done) later(cheer, still ? 0 : 1350);
    layShelves();
    say();
    live.textContent = `${b.book.title} is back on the shelf. ${done ? "Shelf saved!" : `The shelves are ${fullness()} per cent full.`}`;
    if (done) later(() => {
      [0.14, 0.5, 0.86].forEach((at, i) => later(() => confetti(W * at, levelY(), 24), i * 130));
    }, still ? 0 : 450);
    // what rested on it falls
    cache.clear();
    wake();
  }

  function unshelve(b) {
    gsap?.killTweensOf(b);
    shelves[b.shelf].splice(shelves[b.shelf].indexOf(b), 1);
    delete b.shelf;
    undress(b);
    done = false; b.s = 1; streak = 0; unstamp();
    say();
  }

  /* ---------------- Tidy, topple, shake ---------------- */

  function tidy() {
    hideTip(); drag = null; tidied = true; done = false; shelves = [[], []]; cache.clear(); unstamp();
    bodies.forEach((b) => { delete b.shelf; undress(b); });
    layShelves();
    note.textContent = "All tidy. Pick a book, or topple it again!";
    tidyButton.hidden = true; toppleButton.hidden = false;
    if (document.activeElement === tidyButton) toppleButton.focus();
    const room = floor - (head.offsetTop + head.offsetHeight);
    const gapx = Math.max(5, W * 0.006), maxW = Math.min(W - 20, 1500);
    const digits = bodies.filter((b) => b.digit), covers = bodies.filter((b) => b.book && !b.label), spines = bodies.filter((b) => b.label);
    // covers stand, spines are stacked
    const items = covers.map((b) => ({ w: b.w, list: [b] }));
    for (let i = 0; i < spines.length; i += 3) {
      const list = spines.slice(i, i + 3);
      items.splice(i / 3 % 2 ? items.length : 0, 0, { w: Math.max(...list.map((b) => b.w)), list });
    }
    const lines = [[]];
    let width = 0;
    const total = items.reduce((s, i) => s + i.w + gapx, 0), target = total / Math.ceil(total / maxW);
    for (const it of items) {
      if (width && (width + it.w > maxW || width >= target)) { lines.push([]); width = 0; }
      lines[lines.length - 1].push(it);
      width += it.w + gapx;
    }
    // the rows (and the blocks on top) are made to fit between the words and the floor
    const scale = clamp((room - 24 * lines.length - 28) / (lines.length * CH + L), 0.3, 1);
    rows.forEach((r) => r.remove()); rows = [];
    let y = floor - 10, delay = 0;
    const addRow = (x, top, w) => {
      const row = document.createElement("span");
      row.className = "nf__row";
      row.style.cssText = `translate:${x}px ${top}px;width:${w}px`;
      root.insertBefore(row, stage);
      rows.push(row);
    };
    lines.forEach((line) => {
      const wide = line.reduce((s, i) => s + i.w, 0) + gapx * (line.length - 1), s = Math.min(scale, (W - 20) / wide);
      let x = W / 2 - (wide * s) / 2;
      for (const it of line) {
        let top = y;
        for (const b of it.list) { glide(b, x + (it.w * s) / 2, top - (b.h * s) / 2, 0, s, delay); top -= b.h * s; delay += 0.028; }
        x += (it.w + gapx) * s;
      }
      addRow(W / 2 - (wide * s) / 2 - 14, y, wide * s + 28);
      y -= CH * s + 24;
    });
    const gap = L * 0.16, wide = 3 * L + 2 * gap, s = Math.min(scale, (W - 24) / wide);
    digits.forEach((b, i) => glide(b, W / 2 + (i - 1) * (L + gap) * s, y - (L * s) / 2 - 10, 0, s, delay + i * 0.09));
    addRow(W / 2 - (wide * s) / 2 - 14, y, wide * s + 28);
    live.textContent = "Shelf tidied.";
  }

  // everything becomes loose again and falls
  function loosen() {
    if (!tidied) return;
    hideTip();
    tidied = false; cache.clear();
    rows.forEach((r) => r.remove()); rows = [];
    for (const b of bodies) { gsap?.killTweensOf(b); b.s = 1; b.y -= 2; b.vx = rnd(-40, 40); b.vy = rnd(-200, 0); b.va = rnd(-1, 1); }
    tidyButton.hidden = false; toppleButton.hidden = true;
    say();
    wake();
  }

  function throwAll(across, up, spin) {
    hideTip();
    for (const b of bodies) {
      gsap?.killTweensOf(b);
      delete b.shelf; undress(b); b.s = 1; b.wait = 0;
      b.vx = rnd(-across, across); b.vy = -rnd(up * 0.4, up); b.va = rnd(-spin, spin);
    }
    shelves = [[], []]; done = false; cache.clear(); unstamp();
    layShelves();
    say();
    wake();
  }

  /* ---------------- Building the pile ---------------- */

  // the colour of a cover, leaning to its brighter parts and leaving out the title plate at the foot
  function toneOf(img) {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 16; canvas.height = 24;
      const paint = canvas.getContext("2d", { willReadFrequently: true });
      paint.drawImage(img, 0, 0, 16, 24);
      const data = paint.getImageData(0, 0, 16, 16).data;
      let r = 0, g = 0, b = 0, sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const high = Math.max(data[i], data[i + 1], data[i + 2]), low = Math.min(data[i], data[i + 1], data[i + 2]);
        const weight = 0.06 + ((high - low) / 255) ** 2;
        r += data[i] * weight; g += data[i + 1] * weight; b += data[i + 2] * weight; sum += weight;
      }
      // then made a little richer, so that a shelf of them is not all brown and grey
      const mixed = [r, g, b].map((v) => v / sum), mean = (mixed[0] + mixed[1] + mixed[2]) / 3;
      const rgb = mixed.map((v) => Math.round(clamp(mean + (v - mean) * 1.7, 0, 255)));
      const light = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 145;
      return [`rgb(${rgb.join(",")})`, light ? "#1a1240" : "#fff"];
    } catch { return null; }
  }

  function add(b, tag, kind) {
    const el = document.createElement(tag);
    el.className = `nf__body is--${kind}`;
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;
    b.el = el; el.nf = b;
    front(b);
    stage.append(el);
    bodies.push(b);
    return el;
  }

  function measure() {
    W = root.clientWidth; H = root.clientHeight;
    headBottom = head.offsetTop + head.offsetHeight;
    floor = H - dock.offsetHeight;
    root.style.setProperty("--shelf", `${Math.round(headBottom + (W < 641 ? 6 : 24))}px`);
  }

  // The first time the card and a turning book are drawn, the browser stops for a moment to get ready. That is done
  // as the page arrives, with a copy too faint to see, so that the first book opened moves as smoothly as the rest
  async function warm() {
    const book = bodies.find((b) => b.book && !b.label);
    if (!book || still) return;
    fill(book);
    // the pictures first: painting them is part of what has to be got ready
    await Promise.all([book.picture.decode(), $("[data-card-cover]").decode()]).catch(() => {});
    if (gone || card.open || !book.el.isConnected) return;
    const copy = sheet.cloneNode(true);
    copy.querySelectorAll("[id], [data-card-read], [data-card-again], [data-card-back]").forEach((el) => el.removeAttribute("id"));
    const shade = document.createElement("div");
    shade.className = "nf__warm";
    shade.setAttribute("aria-hidden", "true");
    shade.inert = true;
    shade.append(copy);
    root.append(shade);
    const turned = flight(stage, book, pose(book), { x: W / 2, y: H / 2, turn: -3, w: 200, h: 300, face: "cover", card: true }, 250);
    turned.holder.classList.add("nf__warm-book");
    if (turned.view) paint(turned.view, $("[data-card-cover]"));
    later(() => { shade.remove(); turned.holder.remove(); }, 400);
  }

  function build() {
    const open = root.querySelector("[data-nf-card]");
    if (open?.open) open.close();
    cancelAnimationFrame(raf); raf = 0;
    bodies.forEach((b) => gsap?.killTweensOf(b));
    rows.forEach((r) => r.remove()); rows = [];
    stage.textContent = "";
    bodies = []; shelves = [[], []]; cache.clear(); drag = press = null; tidied = done = false; z = 1;
    tidyButton.hidden = false; toppleButton.hidden = true;
    measure();
    walls = [box(W + 800, 400, W / 2, floor + 200, 0, true), box(400, 6000, -200, floor - 3000, 0, true), box(400, 6000, W + 200, floor - 3000, 0, true)];
    const room = floor - headBottom;
    L = Math.round(clamp(Math.min(W * 0.25, room * 0.46), 64, 280));
    CH = Math.round(clamp(Math.min(L * (W < 641 ? 0.95 : 0.82), room * 0.38, W * 0.3), 66, 210));
    standH = Math.round(Math.min(CH * 0.8, (W * 0.3) / ((W < 700 ? 2 : 3) * 0.72)));
    per = Math.max(3, Math.floor((span() - 10) / (standH * 0.28 + 3)));
    layShelves();
    say();
    const n = Math.round(clamp((W * room * 0.5 - 3 * L * L) / (CH * CH * 0.667 * 0.72), Math.max(7, Math.min(goal() + 2, W < 641 ? 13 : 22)), Math.max(Math.min(goal() + 2, W < 641 ? 13 : 22), W < 641 ? 11 : H < 500 ? 14 : 24)));

    // the 404 blocks land first, standing in the middle
    const gap = L * (W < 641 ? 0.08 : 0.22);
    DIGITS.forEach(([ch, colour, side, ink], i) => {
      const b = box(L, L, W / 2 + (i - 1) * (L + gap), floor - L / 2 - (still ? 0 : room * 0.55 + i * L * 0.35), still ? 0 : [-0.07, 0.05, 0.09][i]);
      b.im /= 3.5; b.ii /= 3.5; b.digit = true;
      b.wait = still ? 0 : 0.12 + i * 0.14;
      const el = add(b, "div", "digit");
      el.style.setProperty("--c", `var(--${colour})`);
      el.style.setProperty("--d", `var(--${side})`);
      el.style.borderWidth = `${Math.max(3, L * 0.035)}px`;
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<b style="color:${ink};font-size:${Math.round(L * 0.8)}px">${ch}</b>`;
    });

    const picked = books.map((b) => [Math.random(), b]).sort((a, b) => a[0] - b[0]).slice(0, n).map((p) => p[1]);
    // a spine only has room for a short title: every third book is one, taken from those that fit
    const spineTitle = (b) => {
      const title = b.title.split(/[:;]/)[0];
      return title === "Short Fiction" ? b.author.split(" ").pop() : title;
    };
    const spines = picked.filter((b) => spineTitle(b).length <= (CH < 100 ? 12 : W < 641 ? 13 : 16)).slice(0, Math.floor(n / 3));
    picked.forEach((book, i) => {
      const spine = spines.includes(book);
      const w = spine ? Math.round(CH * rnd(1, 1.25)) : Math.round(CH * 0.68), h = spine ? Math.round(CH * rnd(0.24, 0.29)) : CH;
      // alternate sides so the blocks stay readable
      const side = i % 2 ? 1 : -1, near = L * 1.5 + gap + w / 2, far = Math.max(W / 2 - w / 2 - 4, 0);
      const x = W < 900 ? rnd(w / 2 + 4, W - w / 2 - 4) : W / 2 + side * rnd(Math.min(near, far), far);
      const b = box(w, h, x, still ? floor - L - i * CH * 0.6 : -h - rnd(0, 120), rnd(-0.7, 0.7) * (still ? 0.3 : 1));
      b.wait = still ? 0 : 0.5 + i * 0.075;
      b.book = book;
      const el = add(b, "a", spine ? "spine" : "cover");
      el.href = book.href;
      el.draggable = false;
      el.setAttribute("aria-label", `Open ${book.title} by ${book.author}`);
      el.setAttribute("aria-keyshortcuts", "Space");
      if (spine) {
        const [colour, ink] = SPINES[i % SPINES.length];
        b.tone = [`var(--${colour})`, ink];
        el.style.setProperty("--c", `var(--${colour})`);
        el.style.setProperty("--t", ink);
        const label = document.createElement("span");
        label.className = "nf__label";
        label.textContent = spineTitle(book);
        el.append(label);
        b.label = label;
        b.picture = new Image();
        b.picture.src = `image/covers/${book.slug}-360.webp`;
        el.style.fontSize = `${h * 0.4}px`;
        const fits = (label.clientWidth - 3) / Math.max(1, label.scrollWidth);
        if (fits < 1) el.style.fontSize = `${Math.max(8, h * 0.4 * fits)}px`;
      } else {
        // a front-facing book's spine takes its colour from its own cover
        b.tone = [`var(--${book.colour})`, book.ink];
        const img = new Image(360, 540);
        b.picture = img;
        img.onload = () => { b.tone = toneOf(img) || b.tone; };
        img.alt = "";
        img.draggable = false;
        img.decoding = "async";
        img.sizes = `${w}px`;
        img.srcset = `image/covers/${book.slug}-360.webp 360w, image/covers/${book.slug}-720.webp 720w`;
        img.src = `image/covers/${book.slug}-360.webp`;
        el.append(img);
      }
    });

    if (still) settle(1000);
    else { bodies.forEach(place); warm(); wake(); }
  }

  /* ---------------- Hands: pointer and keyboard ---------------- */

  const bodyOf = (event) => event.target.closest?.(".nf__body")?.nf;
  const at = (event) => { const r = root.getBoundingClientRect(); return [event.clientX - r.left, event.clientY - r.top]; };
  // which broken shelf a point is on, if either
  const shelfAt = (x, y) => {
    if (y > levelY() + 30 || y < headBottom - standH) return undefined;
    const reach = span() + 30;
    return x < reach ? 0 : x > W - reach ? 1 : undefined;
  };
  const hideTip = () => tip.classList.remove("is--on");
  function showTip(b) {
    if (!b?.book) return;
    tip.textContent = `${b.book.title} · ${b.book.author}`;
    const s = root.getBoundingClientRect(), r = b.el.getBoundingClientRect(), w = tip.offsetWidth;
    const above = r.top - s.top - 36;
    tip.style.translate = `${clamp(r.left - s.left + r.width / 2 - w / 2, 6, W - w - 6)}px ${above > 4 ? above : r.bottom - s.top + 8}px`;
    tip.classList.add("is--on");
  }

  let dragged = null; // the book whose click to swallow, because that press was a drag
  on(stage, "pointerdown", (event) => {
    const b = bodyOf(event);
    if (!b || press || event.button > 0) return;
    dragged = null;
    const [x, y] = at(event);
    press = { b, id: event.pointerId, x, y, moved: false };
    b.el.setPointerCapture(event.pointerId);
    front(b);
    hideTip();
  });
  on(stage, "pointermove", (event) => {
    if (!press || event.pointerId !== press.id) return;
    const b = press.b, [x, y] = at(event);
    if (!press.moved) {
      if (Math.hypot(x - press.x, y - press.y) < 9) return;
      press.moved = true;
      dragged = b;
      loosen();
      if (b.shelf !== undefined) unshelve(b);
      const c = Math.cos(b.a), s = Math.sin(b.a), dx = press.x - b.x, dy = press.y - b.y;
      drag = { b, lx: clamp(c * dx + s * dy, -b.hx, b.hx), ly: clamp(-s * dx + c * dy, -b.hy, b.hy), ox: b.x - press.x, oy: b.y - press.y, x, y };
      b.wait = 0;
      b.el.classList.add("is--held");
      lift(b, 1.05);
      layShelves();
    }
    drag.x = clamp(x, 4, W - 4); drag.y = clamp(y, 4, floor - 4);
    const over = b.book && !done ? shelfAt(x, y) : undefined;
    planks.forEach((plank, side) => plank.classList.toggle("is--over", side === over));
    if (still) { b.x = clamp(drag.x + drag.ox, b.hx, W - b.hx); b.y = Math.min(floor - b.hy, drag.y + drag.oy); place(b); }
    else wake();
  });
  const release = (event) => {
    if (!press || event.pointerId !== press.id) return;
    const { b, moved } = press;
    const side = moved && event.type === "pointerup" ? shelfAt(...at(event)) : undefined;
    press = null; drag = null;
    b.el.classList.remove("is--held");
    lift(b, 1);
    if (side !== undefined && b.book && !done) shelve(b, side);
    else if (moved) { layShelves(); wake(); if (b.book && Math.random() < 0.6) later(() => chirp(b, "throw"), 60); }
  };
  on(stage, "pointerup", release);
  on(stage, "pointercancel", release);
  /* The card: a tapped book flies out of the pile into it. Another can be dug out, or the book put back. */
  const card = $("[data-nf-card]"), jacket = $("[data-card-jacket]"), info = $("[data-card-info]"), sheet = $("[data-card-sheet]");
  let shown = null, cardBusy = false, closeWanted = false;
  const BARE = [{ backgroundColor: "transparent", borderColor: "transparent", boxShadow: "0 14px 0 transparent" }, {}];
  const played = (animation) => animation.finished.catch(() => {});
  const fill = (b) => {
    const k = b.book, hours = Math.floor(k.minutes / 60);
    $("[data-card-cover]").src = `image/covers/${k.slug}-720.webp`;
    $("[data-card-title]").textContent = k.title.split(" : ")[0];
    $("[data-card-by]").textContent = `by ${k.author}`;
    $("[data-card-genre]").textContent = k.genre;
    $("[data-card-time]").textContent = hours ? `about ${hours} hr to read` : `about ${k.minutes} min to read`;
    $("[data-card-about]").textContent = k.about;
    for (const a of card.querySelectorAll("[data-card-read]")) { a.href = k.href; a.dataset.colour = k.colour; }
  };
  const inCard = () => {
    const r = jacket.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: jacket.offsetWidth, h: jacket.offsetHeight, turn: -3, face: "cover", card: true };
  };
  // the book is back
  function arrive(b) {
    delete b.out; delete b.kept;
    hide(b, false);
    front(b);
  }
  const words = () => [...info.children];
  // the card's picture is waited for, so that a book never flies as a blank
  const ready = () => $("[data-card-cover]").decode().catch(() => {});
  const trip = (b, from, to, picture = $("[data-card-cover]")) => flight(card, b, from, to, from.slot || to.slot ? 850 : 700, picture);
  // between the shade and the top of it, a book is faded across, not switched
  const fade = (el, from, to) => played(el.animate([{ opacity: from }, { opacity: to }], { duration: 220, easing: "ease-in-out", fill: "forwards" }));
  let byKey = false;
  async function openCard(b) {
    if (cardBusy || card.open) return;
    cardBusy = true;
    shown = b;
    b.out = true;
    fill(b);
    card.classList.remove("is--closing");
    card.showModal();
    card.querySelector("a.nf__btn").focus({ preventScroll: true });
    live.textContent = `${b.book.title} by ${b.book.author}`;
    if (!still) {
      jacket.style.opacity = "0.001";
      sheet.animate(BARE, { duration: 420, delay: 200, easing: "ease-out", fill: "backwards" });
      words().forEach((el, i) => el.animate([{ opacity: 0, translate: "34px 0" }, { opacity: 1, translate: "0 0" }], { duration: 420, delay: 380 + i * 60, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" }));
      // out of the heap, or off the shelf and turned to face you. It sets off in the same instant the card opens, with the
      // picture already on the screen, so it is never left for a moment under the card's shade
      const { holder, view, done: there } = trip(b, pose(b), inCard(), b.picture);
      // the book leaves its place only once the one in flight is on the screen, over it
      requestAnimationFrame(() => requestAnimationFrame(() => { if (holder.isConnected) hide(b, true); }));
      const sharp = ready().then(() => paint(view, $("[data-card-cover]")));
      await Promise.all([there, sharp]);
      jacket.style.opacity = "";
      holder.remove();
    }
    cardBusy = false;
    if (closeWanted) { closeWanted = false; closeCard(); }
  }
  async function closeCard() {
    if (!card.open) return;
    if (cardBusy) { closeWanted = true; return; }
    cardBusy = true;
    const b = shown;
    if (!still) {
      card.classList.add("is--closing");
      b.kept = true;
      const { holder, done: home } = trip(b, inCard(), pose(b));
      jacket.style.opacity = "0.001";
      sheet.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".92" }], { duration: 260, easing: "ease-in", fill: "forwards" });
      await home;
      holder.remove();
    }
    card.close();
    jacket.style.opacity = "";
    arrive(b);
    if (byKey) b.el.focus({ preventScroll: true });
    else document.activeElement?.blur();
    cardBusy = false;
  }
  async function another() {
    if (cardBusy) return;
    const others = bodies.filter((b) => b.book && b !== shown);
    if (!others.length) return;
    cardBusy = true;
    const old = shown, next = others[(Math.random() * others.length) | 0];
    shown = next;
    next.out = true;
    if (still) {
      arrive(old);
      fill(next);
    } else {
      // the one in the card goes home while the new one comes out of the pile
      const here = inCard();
      old.kept = true;
      const out = trip(old, here, pose(old));
      jacket.style.opacity = "0.001";
      const home = out.done.then(() => { arrive(old); return fade(out.holder, 1, 0); }).then(() => out.holder.remove());
      words().slice(0, 5).forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0, translate: "-24px 0" }], { duration: 180, fill: "forwards" }));
      await new Promise((resolve) => later(resolve, 220));
      fill(next);
      info.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      words().slice(0, 5).forEach((el, i) => el.animate([{ opacity: 0, translate: "30px 0" }, { opacity: 1, translate: "0 0" }], { duration: 360, delay: 120 + i * 50, easing: "cubic-bezier(.3,1.5,.5,1)", fill: "backwards" }));
      await ready();
      const coming = trip(next, pose(next), here);
      fade(coming.holder, 0, 1).then(() => { if (coming.holder.isConnected) hide(next, true); });
      await coming.done;
      jacket.style.opacity = "";
      coming.holder.remove();
      await home;
    }
    live.textContent = `${next.book.title} by ${next.book.author}`;
    cardBusy = false;
    if (closeWanted) { closeWanted = false; closeCard(); }
  }
  on(card, "close", () => {
    if (card.open) return;
    cardBusy = closeWanted = false;
    card.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    jacket.style.opacity = "";
    card.querySelectorAll(".nf__flip").forEach((copy) => copy.remove());
    bodies.forEach((b) => { delete b.out; delete b.kept; if (!b.ghost) hide(b, false); });
  });
  /* "Read this book": the card opens out into the book's colour while the cover rises out of it to the middle of the
     screen, where app.js's page change takes it on to the book's page */
  root.lostLeave = (link) => {
    const picture = $("[data-card-cover]"), from = picture.getBoundingClientRect(), box = sheet.getBoundingClientRect();
    const layer = (css) => {
      const el = document.createElement("div");
      el.setAttribute("aria-hidden", "true");
      el.style.cssText = `position:fixed;pointer-events:none;${css}`;
      document.body.append(el);
      return el;
    };
    const veil = layer("inset:0;z-index:399;background:rgba(59,48,143,.78)");
    const wash = layer("inset:0;z-index:400;background:var(--pale-pink)");
    const cover = layer(`z-index:401;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;border-radius:10px;overflow:hidden;box-shadow:0 24px 50px #0006`);
    const image = picture.cloneNode();
    image.style.cssText = "display:block;width:100%;height:100%;object-fit:cover";
    cover.append(image);
    card.close();
    const height = Math.min(innerHeight * 0.68, 560), width = (height * 2) / 3;
    const colour = getComputedStyle(document.documentElement).getPropertyValue(`--${link.dataset.colour}`).trim();
    const tl = gsap.timeline({ onComplete: () => veil.remove() });
    tl.fromTo(wash, { clipPath: `inset(${box.top}px ${innerWidth - box.right}px ${innerHeight - box.bottom}px ${box.left}px round 36px)` },
      { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.55, ease: "power3.inOut" }, 0);
    tl.to(wash, { backgroundColor: colour, duration: 0.55, ease: "power1.inOut" }, 0);
    tl.to(cover, { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height, duration: 0.65, ease: "power3.inOut" }, 0);
    return { sheet: wash, cover, done: tl.then() };
  };

  on($("[data-card-again]"), "click", another);
  on($("[data-card-back]"), "click", closeCard);
  on(card, "cancel", (event) => { event.preventDefault(); closeCard(); });
  on(card, "click", (event) => { if (event.target === card) closeCard(); });

  /* The pile talks back: a book that has been thrown about says so, and the 404 blocks jump when poked */
  const LINES = {
    shake: ["Whoa!", "Not again!", "I was on page 212!", "My spine!", "Wheee!", "Easy, I'm a classic!"],
    throw: ["I can fly!", "Catch me!", "Rude.", "Plot twist!", "Aaaah!"],
    poke: ["Boing!", "Oof!", "Hey!", "404!"],
    full: ["No room!", "Shelf's full.", "Squeeze? No."],
    home: ["Ahh, home.", "Much better.", "Cosy!", "Thank you!", "My old spot!", "Snug."],
  };
  // what a book says of itself: lines of its own, or, for one that has none yet, something from what it is
  const ABOUT = {
    Mystery: "I know who did it.", Adventure: "Ready for an adventure?", Romance: "There’s a love story in here.",
    Horror: "Read me with the lights on.", Fantasy: "There’s magic in these pages.", Philosophy: "Got a big question?",
    "Science fiction": "I’ve seen strange things.",
  };
  const linesOf = ({ book }) => {
    if (OWN[book.slug]) return OWN[book.slug];
    const hours = Math.floor(book.minutes / 60);
    return [ABOUT[book.genre], `${book.author.split(" ").pop()} wrote me. Peek?`, hours && hours < 6 ? `Only ${hours} hr. Go on!` : "I’m worth the time."].filter(Boolean);
  };
  const heard = []; // lately said, so that the same words do not keep coming round
  const fresh = (lines) => {
    const unsaid = lines.filter((line) => !heard.includes(line)), from = unsaid.length ? unsaid : lines;
    const line = from[(Math.random() * from.length) | 0];
    heard.push(line);
    if (heard.length > 14) heard.shift();
    return line;
  };
  let said = null;
  function chirp(b, kind) {
    if (!b || card.open) return;
    said?.remove();
    // left alone, a book speaks for itself; thrown or put back, it does so half the time
    const own = b.book && (kind === "idle" || ((kind === "throw" || kind === "home") && Math.random() < 0.5));
    const lines = own ? linesOf(b) : LINES[kind], bubble = document.createElement("span");
    bubble.className = "nf__say accent-note";
    bubble.setAttribute("aria-hidden", "true");
    bubble.textContent = fresh(lines);
    root.append(bubble);
    said = bubble;
    // it rides along above its book, then goes
    const born = performance.now();
    const follow = () => {
      if (gone || !bubble.isConnected) return;
      if (performance.now() - born > 1500 || card.open) { bubble.remove(); return; }
      const s = root.getBoundingClientRect(), r = b.el.getBoundingClientRect();
      bubble.style.translate = `${clamp(r.left - s.left + r.width / 2 - bubble.offsetWidth / 2, 6, W - bubble.offsetWidth - 6)}px ${Math.max(4, r.top - s.top - bubble.offsetHeight - 8)}px`;
      requestAnimationFrame(follow);
    };
    follow();
  }
  const anyBook = () => { const list = bodies.filter((b) => b.book && !b.out); return list[(Math.random() * list.length) | 0]; };
  function poke(digit) {
    if (still) return;
    loosen();
    digit.wait = 0;
    digit.vy = -900;
    digit.va = rnd(-5, 5);
    for (const b of bodies) {
      if (b === digit || !loose(b)) continue;
      const dx = b.x - digit.x, dy = b.y - digit.y, near = 1 - Math.hypot(dx, dy) / (L * 2.6);
      if (near <= 0) continue;
      b.wait = 0;
      b.vx += Math.sign(dx || 1) * 700 * near;
      b.vy -= 800 * near;
      b.va += rnd(-6, 6) * near;
    }
    cache.clear();
    wake();
    navigator.vibrate?.(20);
    chirp(digit, "poke");
  }
  const chatter = () => later(() => { if (!still && !document.hidden && !tidied && !press) chirp(anyBook(), "idle"); chatter(); }, rnd(5000, 9000));
  chatter();

  // A drag is not a click. A click opens the book's card
  on(stage, "click", (event) => {
    const b = bodyOf(event);
    if (b?.digit && dragged !== b) { poke(b); return; }
    if (!b?.book) return;
    if (dragged === b && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); return; }
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation(); // the card, not the site's page change
    front(b);
    hideTip();
    byKey = event.detail === 0;
    openCard(b);
  });
  on(stage, "dragstart", (event) => event.preventDefault());
  on(stage, "keydown", (event) => {
    const b = bodyOf(event);
    if (event.key !== " " || !b?.book) return;
    event.preventDefault();
    shelve(b);
  });
  on(stage, "pointerover", (event) => { if (!press && event.pointerType === "mouse") showTip(bodyOf(event)); });
  on(stage, "pointerout", hideTip);
  on(stage, "focusin", (event) => {
    const b = bodyOf(event);
    if (b && event.target.matches(":focus-visible")) { front(b); showTip(b); }
  });
  on(stage, "focusout", hideTip);

  on($("[data-nf-shake]"), "click", () => {
    if (still) { build(); live.textContent = "The books have been shuffled."; return; }
    loosen();
    throwAll(600, 1300 * clamp(H / 800, 0.7, 1.1), 7);
    stage.animate([0, -14, 12, -9, 5, 0].map((x) => ({ translate: `${x}px ${-x / 2}px` })), { duration: 420 });
    navigator.vibrate?.(30);
    chirp(anyBook(), "shake");
    live.textContent = "The pile has been shaken.";
  });
  on(tidyButton, "click", tidy);
  on(toppleButton, "click", () => {
    if (still) { build(); return; }
    loosen();
    throwAll(450, 600, 5);
    tidyButton.focus({ preventScroll: true });
  });

  // leaving for home: the pile hops as the squiggle draws over it
  on(dock, "click", (event) => {
    if (still || !event.target.closest("a") || event.metaKey || event.ctrlKey || event.shiftKey) return;
    loosen();
    for (const b of bodies) if (loose(b)) { b.wait = 0; b.vy = -rnd(350, 800); b.va = rnd(-4, 4); }
    cache.clear();
    wake();
  });

  let gone = false, resizing = 0, size = [innerWidth, innerHeight];
  on(window, "resize", () => {
    clearTimeout(resizing);
    resizing = setTimeout(() => {
      // a phone's address bar coming and going is not a new screen
      if (innerWidth === size[0] && Math.abs(innerHeight - size[1]) < 90) return;
      size = [innerWidth, innerHeight];
      build();
    }, 200);
  });
  // the headline's height and the spines' titles are measured, so the fonts have to be in first
  Promise.race([document.fonts?.load("900 16px Rubik").then(() => document.fonts.ready), new Promise((r) => later(r, 700))]).then(() => { if (!gone) build(); });

  return () => {
    gone = true;
    cancelAnimationFrame(raf);
    clearTimeout(resizing);
    timers.forEach(clearTimeout);
    listeners.abort();
    bodies.forEach((b) => gsap?.killTweensOf(b));
  };
}
