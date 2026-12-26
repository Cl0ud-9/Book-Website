/* "Wrong page. Hot date?" (components/lost/Machine.astro), one of the page-not-found designs. mount() starts it and
   returns what stops it. The reels show each book's real mood, genre and reading time (machine.json); a reel can be
   held for the next spin; now and then the date is one of the most read books, wrapped in gold. */
import styles from "../../styles/lost/machine.css?url";

const Y = "#ffd24a", M = "#ff008c", C = "#1ce8ed", G = "#69fe6f", P = "#9982de", K = "#feb6fa", O = "#f9a220", W = "#fff", V = "#3b308f";
const p = (d, f) => `<path d="${d}" fill="${f}"/>`;
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const heart = p("M32 56C10 42 4 30 8 19c4-11 19-12 24-1 5-11 20-10 24 1 4 11-2 23-24 37Z", M);
const ghost = p("M12 56V28a20 20 0 0 1 40 0v28l-7-6-6 7-7-7-7 7-6-7Z", W) + c(25, 28, 4, "#000") + c(40, 28, 4, "#000");
const moon = p("M40 6a27 27 0 1 0 18 40A23 23 0 0 1 40 6Z", Y);
const star = p("m32 5 8 17 19 2-14 13 4 19-17-9-17 9 4-19L5 24l19-2Z", Y);
const lens = p("m38 44 7-7 15 15-7 8Z", V) + c(27, 27, 21, C) + c(27, 27, 12, W);
const rocket = p("M32 4c14 10 14 30 9 42H23C18 34 18 14 32 4Z", W) + c(32, 24, 7, C) + p("M23 34 10 50l13-3ZM41 34l13 16-13-3Z", M) + p("M25 48h14l-7 13Z", O);
const mask = p("M6 20q26-10 52 0 0 28-14 28-8 0-12-8-4 8-12 8C6 48 6 20 6 20Z", P) + c(20, 30, 6, W) + c(44, 30, 6, W);
const scroll = p("M16 8h38v40c0 14-20 12-20 0H8c0 12 6 10 10 10h24M16 8v40", W) + '<path d="M24 20h22M24 30h22" fill="none"/>';
const bulb = p("M32 5a19 19 0 0 1 9 36v7H23v-7A19 19 0 0 1 32 5Z", Y) + p("M23 48h18v11H23Z", P);
const clock = (f) => c(32, 32, 27, f) + c(32, 32, 19, W) + '<path d="M32 19v13l10 6" fill="none"/>';

const ICONS = {
  "m:Funny": c(32, 32, 27, Y) + c(23, 25, 4, "#000") + c(41, 25, 4, "#000") + p("M16 37h32c-3 19-29 19-32 0Z", W),
  "m:Romantic": heart,
  "m:Adventurous": c(32, 32, 27, O) + c(32, 32, 19, W) + p("m44 19-7 18-18 8 8-18Z", M),
  "m:Dark": moon,
  "m:Eerie": p("M4 32c14-24 42-24 56 0-14 24-42 24-56 0Z", W) + c(32, 32, 13, G) + c(32, 32, 5, "#000"),
  "m:Thoughtful": bulb,
  "m:Heartwarming": p("M10 26h38v16a18 18 0 0 1-38 0Z", C) + p("M48 30h5a8 8 0 0 1 0 18h-7", W) + '<path d="M20 6q-5 6 0 13M34 6q-5 6 0 13" fill="none"/>',
  "m:Gripping": p("M36 3 12 36h16l-4 25 28-37H34Z", Y),
  "g:Romance": heart,
  "g:Mystery": lens,
  "g:Adventure": p("M6 40h52L48 56H16Z", O) + p("M34 6v30h20Z", W) + p("M29 12 10 36h19Z", M),
  "g:Fantasy": p("M8 50 6 16l15 14L32 9l11 21 15-14-2 34Z", O) + p("M8 50h48v8H8Z", Y),
  "g:Science fiction": rocket,
  "g:Horror": ghost,
  "g:Poetry": p("M58 6C30 8 16 24 14 50c22 2 40-12 44-44Z", P) + '<path d="M6 60 34 30" fill="none"/>',
  "g:Children’s": p("M32 4c17 0 22 16 18 26-4 9-10 14-18 14S18 39 14 30C10 20 15 4 32 4Z", M) + p("m32 44-6 8h12Z", M) + '<path d="M32 52q8 4 0 10" fill="none"/>',
  "g:Plays": mask,
  "g:Literary fiction": p("M4 12q14-4 28 6 14-10 28-6v40q-14-4-28 6-14-10-28-6Z", W) + p("M32 18v40", "none"),
  "g:Philosophy": c(32, 32, 27, C) + p("M22 24c2-14 22-12 20 1-1 6-10 7-10 15", "none") + c(32, 50, 4, "#000"),
  "g:Lives and memoirs": p("M10 8h44v48H10Z", K) + c(32, 26, 9, W) + p("M18 50c2-18 26-18 28 0Z", V),
  "g:History and politics": p("M6 22 32 6l26 16Z", Y) + p("M10 26h10v24H10ZM27 26h10v24H27ZM44 26h10v24H44Z", W) + p("M6 50h52v9H6Z", O),
  "g:Science and nature": p("M54 8C24 6 6 24 14 50c30 6 46-14 40-42Z", G) + '<path d="M8 58 38 26" fill="none"/>',
  "g:Essays and letters": p("M5 14h54v36H5Z", W) + p("m5 14 27 22 27-22", W) + c(32, 36, 7, M),
  "l:short": clock(G),
  "l:medium": p("M14 6h36v8c0 9-10 13-10 18s10 9 10 18v8H14v-8c0-9 10-13 10-18S14 23 14 14Z", C) + p("M22 52c2-9 18-9 20 0Z", O),
  "l:long": p("M8 44h48v14H8Z", M) + p("M12 30h44v14H12Z", C) + p("M8 16h44v14H8Z", Y) + p("M16 6h36v10H16Z", P),
  star,
  scroll,
};
const svg = (key) => `<svg viewBox="-3 -3 70 70" aria-hidden="true"><g stroke="#000" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${ICONS[key] || star}</g></svg>`;
const LENGTHS = [["short", "quick one", 180], ["medium", "few evenings", 480], ["long", "long haul", Infinity]];
const lengthOf = (minutes) => LENGTHS.findIndex((l) => minutes < l[2]);
// genre names short enough for the word under a reel
const SHORT = { "Science fiction": "sci-fi", "Literary fiction": "literary", "Lives and memoirs": "true lives", "History and politics": "history", "Science and nature": "nature", "Essays and letters": "essays" };
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
const hours = (m) => (m < 55 ? `${Math.max(5, Math.round(m / 5) * 5)} minutes of me.` : m < 90 ? "An hour or so of me." : `About ${Math.round(m / 60)} hours of me.`);

// what the date says for itself once unwrapped, by its first genre
const SAYS = {
  "Romance": ["be gentle with my heart", "I hope you like a slow burn"],
  "Mystery": ["you will never guess the ending", "keep this between us"],
  "Adventure": ["pack light, we leave tonight", "I brought the map"],
  "Fantasy": ["mind the dragon", "the door is on page one"],
  "Science fiction": ["I come from the future", "take me to your reader"],
  "Horror": ["leave a light on", "did you hear that?"],
  "Poetry": ["read me aloud", "I rhyme on a first date"],
  "Children’s": ["one more chapter, please?", "I still love a bedtime"],
  "Plays": ["you take the other part", "enter, stage left"],
  "Literary fiction": ["I have depths", "let’s talk all night"],
  "Philosophy": ["but why did you pick me?", "I have a few questions"],
  "Lives and memoirs": ["I have stories about me", "all of it really happened"],
  "History and politics": ["I was there, more or less", "we need to talk about the past"],
  "Science and nature": ["I brought evidence", "curious? good"],
  "Essays and letters": ["short and to the point", "dip in anywhere"],
};

const JACKPOT_ODDS = 8; // and never more than this many spins without one
let shelf = null;
const loadShelf = () => {
  shelf ||= fetch("machine.json").then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d) => ({
      genres: d.genres,
      moods: d.moods,
      books: d.books.map(([slug, title, author, genres, moods, minutes, age, line, colour, about]) => ({ slug, title, author, genres, moods, minutes, age, line: line.length > 100 ? "" : line, colour, about, length: lengthOf(minutes) })),
    }))
    .catch((error) => { shelf = null; throw error; });
  return shelf;
};

// app.js loads this before it calls mount(), so that no other page of the site has to
export { styles };

export function mount(rootEl, { burst, reducedMotion: still }) {
  const $ = (name) => rootEl.querySelector(`[data-m-${name}]`);
  const stop = new AbortController();
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal: stop.signal });
  const timers = new Set();
  const frames = new Set();
  let alive = true;
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };
  const wait = (ms) => new Promise((r) => later(r, still ? 0 : ms));
  const frame = (fn) => { const id = requestAnimationFrame((now) => { frames.delete(id); fn(now); }); frames.add(id); return id; };
  const buzz = (pattern) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(pattern); };

  const bay = $("bay"), machine = $("machine"), drop = $("drop"), lever = $("lever"), knob = $("knob"), stick = $("stick");
  const page = $("page"), go = $("go"), mini = $("mini"), chute = $("chute"), sign = $("sign"), note = $("note"), say = $("say");
  const stage = $("stage"), parcel = $("parcel"), cover = $("cover"), link = $("link"), wTop = $("top"), wBot = $("bottom");
  const caps = [...rootEl.querySelectorAll("[data-m-cap]")];
  const read = $("read"), about = $("about"), tearButton = $("tear");
  const reelEls = [...rootEl.querySelectorAll(".m-reel")];

  /* ---------- fit ---------- */
  const scale = () => Number(machine.style.getPropertyValue("--s")) || 1;
  function fit() {
    if (!bay.clientWidth) return;
    machine.style.setProperty("--s", Math.min(bay.clientWidth / 550, bay.clientHeight / 670, 1.5));
    // the sunburst turns behind the machine
    const r = bay.getBoundingClientRect(), o = rootEl.getBoundingClientRect(), rays = $("rays");
    rays.style.left = `${r.left - o.left + r.width / 2}px`;
    rays.style.top = `${r.top - o.top + r.height / 2}px`;
  }
  const sizes = new ResizeObserver(() => { fit(); fitTitle(); });
  sizes.observe(bay);
  sizes.observe(rootEl);
  fit();

  /* ---------- marquee ---------- */
  const marquee = $("marquee");
  marquee.textContent = "";
  const NS = "http://www.w3.org/2000/svg";
  const dot = (x, y, r) => { const e = document.createElementNS(NS, "circle"); e.setAttribute("cx", x); e.setAttribute("cy", y); e.setAttribute("r", r); marquee.append(e); return e; };
  const FONT = { 4: ["00010", "00110", "01010", "10010", "11111", "00010", "00010"], 0: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"] };
  const dots = [], ring = [];
  [4, 0, 4].forEach((d, n) => FONT[d].forEach((row, y) => [...row].forEach((v, x) => {
    const col = n * 6 + x, e = dot(81 + col * 16, 40 + y * 15.5, v === "1" ? 7 : 2.8);
    e.setAttribute("fill", v === "1" ? "#fff" : P);
    if (v === "1") dots.push({ e, col });
  })));
  const rim = document.createElementNS(NS, "path");
  rim.setAttribute("d", "M16 154V112C16 52 60 16 112 16H306C358 16 402 52 402 112V154Z");
  rim.setAttribute("fill", "none");
  marquee.append(rim);
  for (let i = 0, length = rim.getTotalLength(); i < 40; i++) {
    const q = rim.getPointAtLength((length * i) / 40), e = dot(q.x, q.y, 6.5);
    e.setAttribute("stroke", "#000");
    e.setAttribute("stroke-width", 2.5);
    ring.push(e);
  }
  let tick = 0, mood = "idle", lit = still ? 99 : -1;
  const paintBulbs = () => {
    tick++;
    ring.forEach((e, i) => e.setAttribute("fill", still ? (i % 2 ? Y : C) : (i + tick) % 4 < 2 ? "#faed8f" : mood === "idle" ? O : mood === "gold" ? M : G));
    dots.forEach((d) => d.e.setAttribute("fill", d.col > lit ? P : mood !== "idle" && (d.col + tick) % 3 === 0 ? (mood === "gold" ? Y : G) : W));
  };
  (function blink() {
    paintBulbs();
    if (!still) later(blink, mood === "idle" ? 240 : 70);
  })();
  if (!still) { let i = 0; later(function step() { lit = i++; if (i < 18) later(step, 55); else lit = 99; }, 900); }

  // focus is moved for the keyboard only: after a mouse or a finger it would leave a ring behind
  let byKey = false;
  on(rootEl, "keydown", () => { byKey = true; });
  on(rootEl, "pointerdown", () => { byKey = false; });

  /* ---------- reels ---------- */
  const CELL = 110;
  const keysOf = (data, r) => (r === 0 ? data.moods.map((m) => `m:${m}`) : r === 1 ? data.genres.map((x) => `g:${x}`) : LENGTHS.map((l) => `l:${l[0]}`));
  const labelOf = (data, r, i) => (r === 0 ? data.moods[i].toLowerCase() : r === 1 ? SHORT[data.genres[i]] || data.genres[i].toLowerCase() : LENGTHS[i][1]);
  const cell = (data, r, i) => `<div class="m-cell">${svg(keysOf(data, r)[i])}</div>`;
  const shown = [null, null, null]; // what each reel stands on
  function spinReel(data, r, to) {
    const strip = reelEls[r].firstElementChild;
    const n = keysOf(data, r).length;
    // a strip that starts on what is showing, goes round a few times and ends on the answer (one to spare each side)
    const now = strip.children[Number(strip.dataset.at || 0)].outerHTML;
    const steps = 16 + r * 8;
    const cells = [now];
    for (let k = 1; k < steps; k++) cells.push(cell(data, r, (to + k * (n > 3 ? 5 : 1)) % n));
    cells.push(cell(data, r, to), cell(data, r, (to + 1) % n));
    strip.innerHTML = cells.join("");
    strip.dataset.at = String(steps);
    shown[r] = to;
    const at = (v, stretch = 1) => { strip.style.transformOrigin = `50% ${(v + .5) * CELL}px`; strip.style.transform = `translateY(${-v * CELL}px) scaleY(${stretch})`; };
    if (still) { at(steps); return Promise.resolve(); }
    at(0);
    return new Promise((done) => {
      const t0 = performance.now(), length = 1150 + r * 420;
      let before = 0;
      frame(function step(time) {
        const t = Math.max(0, Math.min(1, (time - t0) / length));
        const q = (t - .1) / .9 - 1; // a short wind-up, a long glide, a springy stop
        const eased = t < .1 ? -.012 * Math.sin((t / .1) * Math.PI) : 1 + q * q * q * q * (2.25 * q + 1.25);
        const v = steps * eased;
        at(v, 1 + Math.min(.22, Math.abs(v - before) * .3));
        before = v;
        if (t < 1) frame(step); else { at(steps); done(); }
      });
    });
  }

  /* ---------- lever ---------- */
  let pull = 0, busy = false, drag = null, raf = 0;
  const setLever = (v) => {
    pull = v;
    const y = v * 176;
    knob.style.transform = `translateY(${y}px) scale(${1 + Math.sin(Math.min(1, Math.max(0, v)) * Math.PI) * .12})`;
    stick.style.top = `${Math.min(36 + y, 232)}px`;
    stick.style.height = `${Math.max(20, Math.abs(232 - 36 - y))}px`;
  };
  const tween = (to, length, ease) => new Promise((done) => {
    cancelAnimationFrame(raf);
    if (still) { setLever(to); done(); return; }
    const from = pull, t0 = performance.now();
    const step = (time) => {
      const t = Math.max(0, Math.min(1, (time - t0) / length));
      setLever(from + (to - from) * ease(t));
      if (t < 1) raf = frame(step); else done();
    };
    raf = frame(step);
  });
  const springy = (t) => 1 - Math.exp(-6 * t) * Math.cos(11 * t) * (1 - t);
  setLever(0);
  const lock = (value) => {
    busy = value;
    go.setAttribute("aria-disabled", String(value));
    machine.classList.toggle("m-busy", value);
    caps.forEach((c) => { c.disabled = value || shown[0] === null; });
  };
  async function press() {
    if (busy) return;
    lock(true);
    await tween(1, 200, (t) => t * t);
    tween(0, 800, springy);
    spin();
  }
  on(lever, "pointerdown", (e) => {
    if (busy || e.button) return;
    cancelAnimationFrame(raf);
    drag = { y: e.clientY, moved: false, from: pull };
    lever.setPointerCapture(e.pointerId);
  });
  on(lever, "pointermove", (e) => {
    if (!drag) return;
    const d = (e.clientY - drag.y) / scale();
    if (Math.abs(d) > 8) drag.moved = true;
    setLever(Math.max(0, Math.min(1, drag.from + d / 176)));
  });
  const release = (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (e.type === "pointercancel") tween(0, 600, springy);
    else if (!d.moved) press();
    else if (pull > .5) { lock(true); tween(0, 800, springy); spin(); }
    else tween(0, 600, springy);
  };
  on(lever, "pointerup", release);
  on(lever, "pointercancel", release);
  on(lever, "click", (e) => { if (e.detail === 0) press(); });
  on(go, "click", press);
  const isHeld = (i) => caps[i].getAttribute("aria-pressed") === "true";
  caps.forEach((cap, r) => on(cap, "click", () => {
    const held = !isHeld(r);
    // holding all three would leave nothing to spin
    if (held && caps.filter((_, i) => isHeld(i)).length === 2) { say.textContent = "Two reels can be held at once."; return; }
    cap.setAttribute("aria-pressed", String(held));
    cap.classList.remove("is--pop");
    reelEls[r].classList.toggle("is--held", held);
    say.textContent = `${cap.textContent} ${held ? "held" : "let go"}.`;
  }));

  /* ---------- choosing a date ---------- */
  let book = null, gold = false, dry = 0, seen = new Set();
  const one = (list) => list[Math.floor(Math.random() * list.length)];
  function choose(data) {
    const kids = window.BookshelfKids;
    const keep = caps.map((_, i) => isHeld(i));
    const allowed = data.books.filter((b) => !kids || kids.allows(b.age));
    const fits = allowed.filter((b) => (!keep[0] || b.moods.includes(shown[0])) && (!keep[1] || b.genres.includes(shown[1])) && (!keep[2] || b.length === shown[2]));
    let pool = fits.filter((b) => !seen.has(b.slug));
    if (!pool.length) { seen = new Set(); pool = fits.filter((b) => b !== book); }
    if (!pool.length) pool = fits;
    // the jackpot: one of the forty most read books (of those this device may see), never on the first spin or twice running
    const best = new Set(allowed.slice(0, 40)); // machine.json is in order of readers
    const top = pool.filter((b) => best.has(b));
    gold = top.length > 0 && !gold && book !== null && (Math.random() < 1 / JACKPOT_ODDS || dry >= JACKPOT_ODDS - 1);
    dry = gold ? 0 : dry + 1;
    const next = one(gold ? top : pool);
    if (next) seen.add(next.slug);
    return next;
  }

  async function spin() {
    let data;
    mood = "spin";
    say.textContent = "Spinning…";
    try { data = await loadShelf(); } catch { data = null; }
    if (!alive) return;
    const next = data && choose(data);
    if (!next) { mood = "idle"; lock(false); chute.hidden = false; chute.textContent = "try again"; say.textContent = "The shelf did not load. Try again."; return; }
    book = next;
    const keep = caps.map((_, i) => isHeld(i));
    buzz(30);
    mini.classList.remove("is--out", "is--gold");
    chute.hidden = false;
    sign.textContent = "BLIND DATE BOOKS";
    sign.classList.remove("is--gold");
    caps.forEach((c, r) => { if (!keep[r]) { c.classList.remove("is--pop"); c.textContent = "…"; } });
    reelEls.forEach((el) => el.classList.remove("is--hit"));
    const answer = [keep[0] ? shown[0] : one(book.moods), keep[1] ? shown[1] : one(book.genres), book.length];
    new Image().src = `image/covers/${book.slug}-720.webp`;
    await Promise.all(answer.map((to, r) => (keep[r] ? null : spinReel(data, r, to).then(() => {
      reelEls[r].classList.add("is--hit");
      caps[r].textContent = labelOf(data, r, to);
      caps[r].classList.add("is--pop");
      caps[r].title = "Hold this reel";
      drop.classList.remove("is--jolt");
      void drop.offsetWidth;
      drop.classList.add("is--jolt");
      buzz(15);
    }))));
    if (!alive) return;
    mood = gold ? "gold" : "idle";
    if (gold) { sign.textContent = "★ JACKPOT! ★"; sign.classList.add("is--gold"); confetti(); buzz([30, 40, 30, 40, 80]); }
    await wait(gold ? 1300 : 420);
    chute.hidden = true;
    mini.classList.toggle("is--gold", gold);
    mini.classList.add("is--out");
    await wait(950);
    if (alive) deliver(data, answer);
  }

  /* ---------- the date ---------- */
  let genre = "", opened = false, prog = 0, dir = 1, cut = .68, tear = null, anim = 0, openedAt = 0;
  const JAG = Array.from({ length: 23 }, (_, i) => (i % 2 ? 1 : -1) * (.006 + ((i * 37) % 11) / 1100));
  const heading = $("heading"), kicker = $("kicker"), by = $("by"), tearRow = $("tearrow");
  function paper(data, answer) {
    const words = answer.map((to, r) => labelOf(data, r, to));
    const line = book.line ? `“${book.line.replace(/^[“"]|[”"]$/g, "")}”` : hours(book.minutes);
    return `<div class="m-paper"><div class="m-seal">${gold ? "GOLDEN" : "BLIND"}<br>DATE</div><div class="m-hand"><small>${esc(line)}</small><ul>${words.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div><div class="m-label">${answer.map((to, r) => svg(keysOf(data, r)[to])).join("")}</div></div><svg class="m-edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke"/></svg>`;
  }
  // both halves are split along one jagged line; the torn stretch gapes like a wedge
  function drawTear() {
    const n = JAG.length - 1, top = [], bottom = [], front = prog * 1.04;
    const along = (i) => (dir > 0 ? i / n : 1 - i / n);
    JAG.forEach((j, i) => {
      const x = (i / n) * 100, torn = prog > 0 && along(i) <= front, gap = torn ? Math.max(0, front - along(i)) * .11 : 0, y = cut + (torn ? j * 1.6 : 0);
      top.push([x, (y - gap) * 100]);
      bottom.push([x, (y + gap * .7) * 100]);
    });
    const wide = (list) => list.map(([x, y], i) => [i === 0 ? -5 : i === n ? 105 : x, y]);
    const points = (list) => list.map(([x, y]) => `${x}% ${y}%`).join(",");
    wTop.style.clipPath = `polygon(-5% -5%,105% -5%,${points(wide(top).reverse())})`;
    wBot.style.clipPath = `polygon(${points(wide(bottom))},105% 105%,-5% 105%)`;
    [[wTop, top], [wBot, bottom]].forEach(([wrap, list]) => {
      const edge = list.filter((_, i) => prog > 0 && along(i) <= front);
      wrap.querySelector(".m-edge path").setAttribute("d", edge.length > 1 ? `M${edge.map((q) => q.join(" ")).join("L")}` : "");
    });
  }
  function deliver(data, answer) {
    link.style.visibility = "";
    genre = data.genres[book.genres[0]] || "";
    opened = false; prog = 0; cut = .68; dir = 1; tear = null;
    stage.classList.remove("is--done", "is--tearing");
    const m = mini.getBoundingClientRect(), o = rootEl.getBoundingClientRect();
    rootEl.style.setProperty("--ox", `${m.left - o.left + m.width / 2}px`);
    rootEl.style.setProperty("--oy", `${m.top - o.top + m.height / 2}px`);
    cover.src = `image/covers/${book.slug}-720.webp`;
    cover.alt = "";
    link.removeAttribute("href");
    link.tabIndex = -1;
    [wTop, wBot].forEach((w) => { w.getAnimations().forEach((a) => a.cancel()); w.hidden = false; w.innerHTML = paper(data, answer); });
    parcel.classList.toggle("is--gold", gold);
    drawTear();
    kicker.textContent = gold ? "jackpot! a golden date" : "your date has arrived";
    heading.className = "heading-m";
    heading.style.cssText = "";
    heading.textContent = "Who’s in there?";
    tearRow.hidden = false;
    stage.inert = false;
    page.inert = true;
    stage.classList.add("is--open");
    later(() => { if (byKey) tearButton.focus({ preventScroll: true }); else document.activeElement?.blur(); }, still ? 0 : 250);
    say.textContent = `${gold ? "Jackpot! " : ""}A wrapped book arrived. Clues: ${[...wTop.querySelectorAll("li")].map((li) => li.textContent).join(", ")}. ${wTop.querySelector("small").textContent}`;
  }
  function animateTear(to, length, then) {
    cancelAnimationFrame(anim);
    if (still) { prog = to; drawTear(); then?.(); return; }
    const from = prog, t0 = performance.now();
    const step = (time) => {
      const t = Math.max(0, Math.min(1, (time - t0) / length));
      prog = from + (to - from) * t * t * (3 - 2 * t);
      drawTear();
      if (t < 1) anim = frame(step); else then?.();
    };
    anim = frame(step);
  }
  // a long title steps down to the site's smaller heading, then is cut short (the book's own page has it all)
  function fitTitle() {
    if (!stage.classList.contains("is--done")) return;
    heading.className = "heading-m";
    heading.style.cssText = "";
    const wide = matchMedia("(min-aspect-ratio: 5/4)").matches;
    const room = innerHeight - parseFloat(getComputedStyle(stage).paddingTop) - (wide ? 0 : parcel.offsetHeight) - 24;
    const tooBig = () => heading.scrollWidth > heading.clientWidth + 1 || heading.offsetHeight > innerHeight * (wide ? .34 : .15) || heading.parentElement.offsetHeight > room;
    if (!tooBig()) return;
    for (let lines = 4; lines > 1 && tooBig(); lines--) heading.style.cssText = `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${lines};overflow:hidden`;
  }
  function reveal() {
    if (opened) return;
    opened = true;
    openedAt = performance.now();
    tear = null;
    // where the parcel stands now; then the layout changes, and the cover and its paper set off from there
    const was = parcel.getBoundingClientRect(), wasWidth = parcel.offsetWidth;
    stage.classList.add("is--done");
    tearRow.hidden = true;
    kicker.textContent = gold ? "your golden date" : "meet your date";
    heading.textContent = book.title;
    by.textContent = `by ${book.author}`;
    $("genre").textContent = genre;
    $("time").textContent = hours(book.minutes).replace(/ of me\.$/, "");
    about.textContent = book.about;
    const lines = SAYS[genre];
    if (lines) kicker.textContent = `“${one(lines)}”`;
    cover.alt = `Cover of ${book.title} by ${book.author}`;
    link.href = `book-${book.slug}`;
    link.tabIndex = 0;
    link.dataset.colour = read.dataset.colour = book.colour;
    read.href = link.href;
    read.setAttribute("aria-label", `Read ${book.title}`);
    fitTitle();
    const now = parcel.getBoundingClientRect();
    if (still) { wTop.hidden = wBot.hidden = true; }
    else {
      const from = `translate(${was.left + was.width / 2 - now.left - now.width / 2}px, ${was.top + was.height / 2 - now.top - now.height / 2}px) scale(${wasWidth / parcel.offsetWidth})`;
      link.animate([{ transform: from }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.34, 1.4, .64, 1)" });
      // the two halves of the paper fly off, starting where they were
      [[wTop, -40 * dir, -110, -55 * dir], [wBot, 30 * dir, 120, 40 * dir]].forEach(([wrap, x, y, turn]) => {
        wrap.animate([{ transform: from, opacity: 1 }, { transform: `translate(${x}vw, ${y}vh) rotate(${turn}deg)`, opacity: .6 }],
          { duration: 850, easing: "cubic-bezier(.4, -.25, .8, .6)", fill: "forwards" }).onfinish = () => { wrap.hidden = true; };
      });
    }
    later(confetti, 180);
    buzz([20, 40, 60]);
    if (byKey) read.focus({ preventScroll: true });
    say.textContent = `It’s ${book.title} by ${book.author}.`;
  }
  on(tearButton, "click", () => { if (!opened) { stage.classList.add("is--tearing"); animateTear(1, 520, reveal); } });
  on(parcel, "pointerdown", (e) => {
    if (opened || e.button) return;
    e.preventDefault();
    cancelAnimationFrame(anim);
    tear = { x: e.clientX, y: e.clientY, box: parcel.getBoundingClientRect(), set: false };
    parcel.setPointerCapture(e.pointerId);
  });
  on(parcel, "pointermove", (e) => {
    if (!tear) return;
    const dx = e.clientX - tear.x;
    if (!tear.set) {
      if (Math.abs(dx) < 8) return;
      tear.set = true;
      if (prog < .05) { dir = Math.sign(dx); cut = Math.max(.12, Math.min(.88, (tear.y - tear.box.top) / tear.box.height)); }
      tear.base = prog;
      stage.classList.add("is--tearing");
    }
    prog = Math.max(0, Math.min(1, tear.base + (dx * dir) / (tear.box.width * .85)));
    drawTear();
    if (prog >= 1) reveal();
  });
  const letGo = (e) => {
    if (!tear) return;
    const was = tear;
    tear = null;
    if (e.type === "pointerup" && !was.set) { if (prog === 0) { dir = 1; cut = .68; animateTear(.16, 160, () => animateTear(0, 260)); } return; }
    if (prog > .5) animateTear(1, 220, reveal);
    else animateTear(0, 300, () => stage.classList.remove("is--tearing"));
  };
  on(parcel, "pointerup", letGo);
  on(parcel, "pointercancel", letGo);
  // the swipe that ends over the cover is not a tap on it
  on(link, "click", (e) => { if (performance.now() - openedAt < 500) { e.preventDefault(); e.stopPropagation(); } });

  /* ---------- back to the machine ---------- */
  function back() {
    cancelAnimationFrame(anim);
    tear = null;
    stage.classList.remove("is--open");
    stage.inert = true;
    page.inert = false;
    mini.classList.remove("is--out");
    chute.hidden = false;
    mood = "idle";
    if (book) note.textContent = "tap a word under a reel to hold it →";
    lock(false);
    if (byKey) go.focus({ preventScroll: true }); else document.activeElement?.blur();
  }
  on($("close"), "click", back);
  // close the date, then pull the lever for the next one
  on($("again"), "click", () => { back(); later(press, still ? 0 : 600); });
  on(document, "keydown", (e) => {
    if (e.key === "Escape" && stage.classList.contains("is--open")) { byKey = true; back(); }
  });

  const confetti = () => [0, innerWidth].forEach((x) => burst(x, innerHeight * .85, 40));

  /* "Read this book": three reel panels drop over the page and settle on the book's colour, while the cover spins like
     a fourth reel on its way to the middle of the screen, where app.js's page change takes it on to the book's page */
  rootEl.lostLeave = (trigger) => {
    const box = parcel.getBoundingClientRect(), width = parcel.offsetWidth, height = parcel.offsetHeight;
    const layer = (css, parent = document.body) => {
      const el = document.createElement("div");
      el.style.cssText = css;
      parent.append(el);
      return el;
    };
    const sheet = layer("position:fixed;inset:0;z-index:400;display:flex;pointer-events:none");
    const panels = ["magenta", "yellow", "cyan"].map((name) => layer(`flex:1;margin-right:-1px;background:var(--${name});border-bottom:6px solid #000`, sheet));
    const big = Math.min(innerHeight * .68, 560);
    const slot = layer(`position:fixed;z-index:401;box-sizing:border-box;overflow:hidden;pointer-events:none;left:${box.left + (box.width - width) / 2}px;top:${box.top + (box.height - height) / 2}px;width:${width}px;height:${height}px;border:4px solid #000;border-radius:10px;background:#000;box-shadow:10px 10px 0 #000`);
    const strip = layer("position:absolute;inset:0", slot);
    for (let i = 0; i < 5; i++) {
      const image = cover.cloneNode();
      image.style.cssText = `position:absolute;left:0;top:${-100 * i}%;width:100%;height:100%;object-fit:cover`;
      strip.append(image);
    }
    sheet.setAttribute("aria-hidden", "true");
    slot.setAttribute("aria-hidden", "true");
    const tilt = parseFloat(getComputedStyle(parcel).rotate) || 0;
    link.style.visibility = "hidden";
    const colour = getComputedStyle(document.documentElement).getPropertyValue(`--${trigger.closest("[data-own-turn]").dataset.colour}`).trim();
    const tl = gsap.timeline();
    tl.fromTo(panels, { yPercent: -102 }, { yPercent: 0, duration: .42, ease: "power3.in", stagger: .09 }, 0);
    tl.to(panels, { backgroundColor: colour, borderBottomWidth: 0, duration: .3 }, .66);
    tl.to(strip, { yPercent: 400, duration: .9, ease: "power3.inOut" }, .05);
    tl.fromTo(slot, { rotation: tilt }, { rotation: 0, left: (innerWidth - big * width / height) / 2, top: (innerHeight - big) / 2, width: big * width / height, height: big, borderWidth: 0, boxShadow: "0px 24px 50px rgba(0,0,0,.4)", duration: .75, ease: "power3.inOut" }, .2);
    return { sheet, cover: slot, done: tl.then() };
  };

  lock(false);
  loadShelf().catch(() => {});

  return () => {
    alive = false;
    stop.abort();
    sizes.disconnect();
    timers.forEach(clearTimeout);
    frames.forEach(cancelAnimationFrame);
  };
}
