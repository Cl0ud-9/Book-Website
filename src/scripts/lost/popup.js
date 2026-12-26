/* "This page was torn out", one of the page-not-found designs (components/lost/Popup.astro): a pop-up book whose pages
   you turn, three scraps to find in its scenery, and a last spread of real books, each of which opens in a card. app.js
   calls mount() when the design is picked and the function it returns when the page is left */
import styles from "../../styles/lost/popup.css?url";
import { OWN } from "./lines.js";

/* ---------- paper-craft art ---------- */
const S=(vb,body)=>`<svg viewBox="0 0 ${vb[0]} ${vb[1]}" aria-hidden="true">${body}</svg>`;
const edge='stroke="#fff" stroke-width="9" stroke-linejoin="round" paint-order="stroke"';
const eyes=(x,y,g=26)=>[x-g/2,x+g/2].map(c=>`<circle cx="${c}" cy="${y}" r="10" fill="#fff"/><circle cx="${c+2}" cy="${y+2}" r="5" fill="#000" class="p4-eye"/>`).join("");

const digit=(ch,col)=>{const t=(dx,f,x='')=>`<text x="${110+dx}" y="${282+dx*.6}" text-anchor="middle" font-family="Rubik, Arial Black" font-weight="900" font-size="350" fill="${f}" ${x}>${ch}</text>`;
 return S([230,290],t(14,"#3b308f",'stroke="#fff" stroke-width="18" paint-order="stroke" stroke-linejoin="round"')+t(10,"#3b308f")+t(6,"#3b308f")+t(0,col,edge)+
 `<g fill="#fff" opacity=".8"><circle cx="${ch==="0"?62:125}" cy="${ch==="0"?120:80}" r="8"/><circle cx="${ch==="0"?58:108}" cy="${ch==="0"?148:102}" r="5"/></g>`)};

const tree=(a,b)=>S([160,260],`<rect x="68" y="160" width="24" height="100" rx="6" fill="#6b0f37" ${edge}/><path d="M80 8 136 96H112L150 172H10L48 96H24Z" fill="${a}" ${edge}/><path d="M80 8 80 172H10L48 96H24Z" fill="${b}" opacity=".55"/><circle cx="58" cy="132" r="9" fill="#ff008c"/><circle cx="104" cy="104" r="9" fill="#ffd24a"/><circle cx="112" cy="148" r="9" fill="#feb6fa"/>`);
const lolly=c=>S([150,220],`<path d="M75 220V110M75 165l-28-26M75 150l26-22" stroke="#6b0f37" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="75" cy="72" r="66" fill="${c}" ${edge}/><path d="M75 72m-38 0a38 38 0 1 1 38 38a24 24 0 1 1 0-48a12 12 0 1 1 0 24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`);

/* Tassel, the little bookmark who lost the page */
const tassel=S([150,230],`<path d="M52 196v30h-14M98 196v30h14" stroke="#000" stroke-width="9" stroke-linecap="round" fill="none"/>
 <path d="M28 20Q28 6 42 6H108Q122 6 122 20V208L75 180L28 208Z" fill="#ff008c" ${edge}/><path d="M28 34H122V48H28Z" fill="#ffd24a"/>
 ${eyes(75,86,40)}<path d="M60 116q15 14 30 0" stroke="#000" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="43" cy="108" r="8" fill="#feb6fa"/><circle cx="107" cy="108" r="8" fill="#feb6fa"/>
 <path d="M30 130Q6 130 8 106M120 132q20 2 24 14" stroke="#000" stroke-width="8" stroke-linecap="round" fill="none"/>
 <g transform="rotate(8 122 160)"><rect x="100" y="136" width="56" height="44" rx="5" fill="#a4f6f8" stroke="#3b308f" stroke-width="4"/><path d="M110 166q8-22 18-8t18-12" stroke="#ff008c" stroke-width="3" stroke-dasharray="5 4" fill="none"/><text x="143" y="155" font-family="Rubik, Arial Black" font-weight="900" font-size="17" fill="#3b308f" text-anchor="middle">?</text></g>`);

const scrapSign=S([170,190],`<rect x="78" y="100" width="14" height="90" fill="#6b0f37"/><path d="M12 14 158 4 150 40 164 62 148 84 156 112 18 122 8 96 22 76 6 52 20 36Z" fill="#a4f6f8" ${edge}/><g font-family="Gochi Hand, cursive" font-size="34" fill="#3b308f" text-anchor="middle"><text x="84" y="54">missing:</text><text x="84" y="94">page 404</text></g>`);

const wave=(c,n)=>{let d="M0 90";for(let i=0;i<n;i++)d+=`q25-${58} 62-${40}q20 10 8 30q18-14 30 10`;return S([n*100,100],`<path d="${d}V100H0Z" fill="${c}" ${edge}/>`)};
const boat=S([240,230],`<path d="M118 14V150" stroke="#6b0f37" stroke-width="9"/><path d="M124 18 214 132H124Z" fill="#fff" stroke="#3b308f" stroke-width="5" stroke-linejoin="round"/><path d="M112 40 42 132H112Z" fill="#feb6fa" stroke="#3b308f" stroke-width="5" stroke-linejoin="round"/><path d="M118 14h44l-12 12 12 12h-44" fill="#ff008c"/>
 <g transform="translate(92 98) scale(.45)"><path d="M28 20Q28 6 42 6H108Q122 6 122 20V190H28Z" fill="#ff008c" ${edge}/>${eyes(75,70,40)}<path d="M58 100q17 18 34 0" stroke="#000" stroke-width="8" fill="none" stroke-linecap="round"/></g>
 <path d="M10 148H230L190 220H52Z" fill="#f9a220" ${edge}/><path d="M10 148 52 220 120 148Z" fill="#ffd24a"/>`);
const whale=S([270,190],`<g opacity=".95"><path d="M92 62Q88 30 62 26M92 62Q98 24 124 22M92 62V14" stroke="#1ce8ed" stroke-width="10" stroke-linecap="round" fill="none"/></g><path d="M16 132C16 80 62 56 118 58C170 60 196 96 214 110C222 88 232 70 262 60C256 80 264 90 254 104C262 112 262 130 252 140C230 120 224 150 190 170C150 196 40 192 16 132Z" fill="#9982de" ${edge}/><path d="M22 146Q90 196 184 172Q100 176 60 146Z" fill="#a4f6f8"/>${eyes(68,112,0)}<path d="M26 138q22 16 46 4" stroke="#3b308f" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="92" cy="132" r="9" fill="#feb6fa"/>`);
const sun=S([200,200],`<g fill="#f9a220" ${edge}>${[...Array(12)].map((_,i)=>`<path d="M90 30 100 2 110 30Z" transform="rotate(${i*30} 100 100)"/>`).join("")}</g><circle cx="100" cy="100" r="66" fill="#ffd24a" ${edge}/>${eyes(100,88,40)}<path d="M76 118q24 24 48 0" stroke="#6b0f37" stroke-width="7" fill="none" stroke-linecap="round"/>`);
const bottle=S([110,170],`<g transform="rotate(14 55 100)"><rect x="42" y="8" width="26" height="22" rx="4" fill="#f9a220" ${edge}/><path d="M42 30H68V60Q90 72 90 96V150Q90 162 78 162H32Q20 162 20 150V96Q20 72 42 60Z" fill="#69fe6f" ${edge}/><rect x="34" y="92" width="42" height="52" rx="4" fill="#fffdf0"/><path d="M41 104h28M41 116h28M41 128h18" stroke="#3b308f" stroke-width="4"/></g>`);

const win=(x,y)=>`<path class="p4-win" d="M${x} ${y+34}V${y+12}a12 12 0 0 1 24 0V${y+34}Z" fill="#3b308f"/>`;
const castle=S([360,330],`<g ${edge}><path d="M24 330V130H104V330Z" fill="#feb6fa"/><path d="M256 330V130H336V330Z" fill="#feb6fa"/><path d="M96 330V160H118V138H142V160H168V138H192V160H218V138H242V160H264V330Z" fill="#9982de"/><path d="M14 134 64 40 114 134ZM246 134 296 40 346 134Z" fill="#ff008c"/><path d="M134 160V96H226V160Z" fill="#feb6fa"/><path d="M122 100 180 16 238 100Z" fill="#3b308f"/></g>
 <path d="M64 40V8l34 10-34 12M296 40V8l34 10-34 12" fill="#69fe6f" stroke="#6b0f37" stroke-width="4"/>${win(52,160)}${win(284,160)}${win(52,230)}${win(284,230)}${win(168,108)}${win(120,200)}${win(216,200)}
 <path d="M146 330V268a34 34 0 0 1 68 0V330Z" fill="#ffd24a"/><path class="p4-door" d="M146 330V268a34 34 0 0 1 68 0V330Z" fill="#6b0f37"/>`);
const balloon=S([170,250],`<path d="M42 126 66 200M128 126 104 200" stroke="#6b0f37" stroke-width="4"/><path d="M85 6C30 6 8 46 12 80C18 126 62 144 70 170H100C108 144 152 126 158 80C162 46 140 6 85 6Z" fill="#1ce8ed" ${edge}/><path d="M85 6C58 30 52 110 76 170H94C118 110 112 30 85 6Z" fill="#ff008c"/><rect x="58" y="196" width="54" height="46" rx="10" fill="#f9a220" ${edge}/><path d="M60 214H110" stroke="#6b0f37" stroke-width="5"/>`);
const dragon=S([250,200],`<path d="M28 196C2 150 30 132 58 148C60 96 96 70 140 80C130 40 160 14 192 20L196 4 212 24 236 14 228 40C248 54 246 84 222 88L188 86C202 120 196 170 166 196Z" fill="#69fe6f" ${edge}/><path d="M108 108C60 96 62 50 74 34C86 54 100 50 108 62C118 50 134 54 146 44C150 70 140 104 108 108Z" fill="#f9a220" ${edge}/><path d="M112 196q-6-60 40-84q30 30 8 84Z" fill="#faed8f"/>${eyes(196,48,22)}<path d="M206 74q12 4 24-2" stroke="#6b0f37" stroke-width="5" fill="none" stroke-linecap="round"/>`);


/* p: [x (-.5..5 across the spread), y (0 back .. 1 front), width] for wide and for tall screens */
const P = (svg, aspect, wide, tall, o = {}) => ({ svg, aspect, wide, tall, ...o });
const SPREADS = [
  { h: "This page was torn out.", sub: "Error 404. Poke the scenery, or drag the page to turn it.",
    notes: ["someone tore this one out!<br>try turning the page →", ""], torn: true, sky: ["#a4f6f8", "#69fe6f"],
    pops: [
      P(tree("#69fe6f", "#1ce8ed"), 160 / 260, [-.4, .36, 150], [-.37, .13, 150], { say: "Rustle rustle. No page up here.", cls: "is-idle", burst: 1, label: "A tree" }),
      P(lolly("#f9a220"), 150 / 220, [.41, .38, 140], [.37, .14, 145], { say: "This tree is all leaves. Ha.", cls: "is-idle", burst: 1, label: "Another tree" }),
      P(digit("4", "#ff008c"), 230 / 290, [-.205, .45, 225], [-.29, .37, 215], { say: "Four!", cls: "is-bob", label: "The first four" }),
      P(digit("0", "#ffd24a"), 230 / 290, [0, .4, 235], [0, .32, 225], { say: "Oh. A big round nothing. Wait, a scrap!", cls: "is-bob", piece: 0, label: "The zero" }),
      P(digit("4", "#1ce8ed"), 230 / 290, [.205, .45, 225], [.29, .37, 215], { say: "Four again!", cls: "is-bob", label: "The last four" }),
      P(tree("#1ce8ed", "#9982de"), 160 / 260, [-.33, .66, 95], [-.37, .55, 105], { say: "A very small forest.", cls: "is-idle", burst: 1, label: "A small tree" }),
      P(tassel, 150 / 230, [-.07, .83, 125], [-.13, .72, 155], { say: "Have you seen page 404? I only marked it for a second!", cls: "is-idle", label: "Tassel the bookmark" }),
      P(scrapSign, 170 / 190, [.22, .78, 135], [.23, .7, 170], { say: "Reward: one very good story.", label: "A sign" }),
    ] },
  { h: "The paper sea.", sub: "Perhaps the lost page floated off. Ask the whale.", notes: ["", ""], sky: ["#a4f6f8", "#1ce8ed"],
    pops: [
      P(sun, 1, [-.33, .26, 160], [-.3, .14, 140], { say: "I see everything. Except page 404.", cls: "is-float", label: "The sun" }),
      P(wave("#9982de", 5), 5, [.01, .38, 900], [0, .33, 590], { cls: "is-drift" }),
      P(whale, 270 / 190, [.24, .54, 290], [.17, .47, 290], { say: "Pffft! I only swallow sequels. Take this scrap.", piece: 1, cls: "is-idle", burst: 1, label: "A whale" }),
      P(wave("#1ce8ed", 5), 6, [-.01, .66, 960], [0, .62, 600], { cls: "is-drift" }),
      P(boat, 240 / 230, [-.2, .75, 240], [-.17, .7, 260], { say: "Ahoy! Still looking!", cls: "is-float", label: "Tassel in a paper boat" }),
      P(wave("#a4f6f8", 4), 6.4, [.02, .92, 760], [0, .9, 570], { cls: "is-drift" }),
      P(bottle, 110 / 170, [.3, .88, 90], [.3, .83, 105], { say: "The note says: try the Genres shelf.", cls: "is-float", label: "A message in a bottle" }),
    ] },
  { h: "The castle of lost things.", sub: "Knock on the castle. Somebody is home.", notes: ["odd socks, spare keys...", "...but no page 404"], sky: ["#feb6fa", "#9982de"],
    pops: [
      P(balloon, 170 / 250, [-.34, .3, 150], [-.31, .19, 140], { say: "Up here! Nothing but clouds.", cls: "is-float", label: "A balloon" }),
      P(castle, 360 / 330, [0, .48, 400], [.04, .39, 390], { say: "Knock knock! We found a scrap for you.", piece: 2, light: 1, label: "A castle" }),
      P(tree("#9982de", "#3b308f"), 160 / 260, [.3, .46, 130], [.39, .53, 110], { say: "Just a tree being tall.", cls: "is-idle", burst: 1, label: "A tall tree" }),
      P(lolly("#ff008c"), 150 / 220, [-.29, .66, 100], [-.39, .55, 100], { say: "Sweet, but not a page.", cls: "is-idle", burst: 1, label: "A sweet tree" }),
      P(dragon, 250 / 200, [.29, .83, 215], [.2, .73, 235], { say: "I did not eat it. I had toast.", cls: "is-idle", burst: 1, label: "A small dragon" }),
      P(tassel, 150 / 230, [-.17, .85, 100], [-.21, .74, 130], { say: "Maybe we should just read something else?", cls: "is-idle", label: "Tassel the bookmark" }),
    ] },
  { h: "Read one of these instead.", sub: "Real books, free to read. Pick one.", notes: ["found: a much better page", "pick any cover ↑"], sky: ["#faed8f", "#f9a220"], books: true },
];
const BOOKPAGE = SPREADS.length - 1;
const COVER_WIDE = [[-.385, .72, 190], [-.195, .63, 200], [0, .55, 220], [.195, .63, 200], [.385, .72, 190]];
const COVER_TALL = [[-.24, .25, 205], [.24, .25, 205], [-.24, .89, 225], [.24, .89, 225]];
// STRIPS: how finely a turning page bends. LIFT: how high it may rise, so that it stays low over the book
const PER = 1900, STRIPS = 14, LIFT = .36, FOLD = 240;

const el = (tag, cls, parent, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  parent?.appendChild(e);
  return e;
};
const box = (e, x, y, w, h) => { Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` }); return e; };

// app.js loads this before it calls mount(), so that no other page of the site has to
export { styles };

export function mount(root, { reducedMotion: still }) {
  const $ = (s) => root.querySelector(s);
  const stage = $("[data-stage]"), view = $("[data-view]"), book = $("[data-book]"), canvas = $("[data-fx]"), g = canvas.getContext("2d");
  const titleEl = $("[data-title]"), noteEl = $("[data-note]"), prevBtn = $("[data-prev]");
  const turnBtn = $("[data-turn]"), shuffleBtn = $("[data-shuffle]"), foundEl = $("[data-found]");
  const listeners = new AbortController();
  const on = (target, type, fn, opt) => target.addEventListener(type, fn, { ...opt, signal: listeners.signal });
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  const BOOKS = JSON.parse($("[data-p4-books]").textContent).filter((b) => window.BookshelfKids.allows(b.age));
  for (let i = BOOKS.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [BOOKS[i], BOOKS[j]] = [BOOKS[j], BOOKS[i]]; }
  const found = new Set();
  let W = 1100, D = 640, TILT = 54, tall = false, scale = 1, baseY = 0;
  let cur = 0, shelfAt = 0;
  let pieces = [], turning = null, pageL, pageR, ribbon, opened = false, gone = false, seen = "";
  const stand = () => TILT + 22;

  function popsFor(i) {
    const s = SPREADS[i];
    // once the page is mended, the sign that says it is missing is gone
    if (!s.books) return s.pops.filter((p) => !(found.size === 3 && p.svg === scrapSign)).map((p) => ({ p, pos: tall ? p.tall : p.wide }));
    const slots = tall ? COVER_TALL : COVER_WIDE;
    return slots.slice(0, BOOKS.length).map((pos, k) => ({ pos, book: BOOKS[(shelfAt + k) % BOOKS.length], p: { aspect: 2 / 3 } }));
  }

  /* project the board and every standing piece, then fit that box into the stage */
  function measure() {
    const r = stage.getBoundingClientRect();
    const short = innerHeight <= 540 && r.width > r.height; // a phone on its side
    tall = !short && r.width / r.height < 1.05;
    root.classList.toggle("is-tall", tall);
    TILT = tall ? 46 : 54;
    W = tall ? 620 : short ? 940 : 1100;
    D = tall ? Math.max(620, Math.min(1120, W * r.height / r.width * 1.25)) : short ? 500 : 640;
    const t = TILT * Math.PI / 180, a = stand() * Math.PI / 180;
    let x0 = 0, y0 = 1e9, y1 = -1e9;
    const pt = (x, y, z) => {
      const Y = y * Math.cos(t) - z * Math.sin(t), Z = y * Math.sin(t) + z * Math.cos(t), k = PER / (PER - Z);
      x0 = Math.max(x0, Math.abs(x * k)); y0 = Math.min(y0, Y * k); y1 = Math.max(y1, Y * k);
    };
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) pt(sx * (W / 2 + 22), sy * (D / 2 + 22), 0);
    pt(0, D / 2 + 36, 0);
    SPREADS.forEach((s, i) => popsFor(i).forEach(({ p, pos }) => {
      const h = pos[2] / p.aspect, ang = p.svg ? a : t, by = pos[1] * D - D / 2;
      for (const sx of [-.5, .5]) pt(pos[0] * W + sx * pos[2], by - h * Math.cos(ang), h * Math.sin(ang));
    }));
    scale = Math.min((r.width - (tall ? 8 : 40)) / (2 * x0), (r.height - (short ? 12 : 30)) / (y1 - y0), 1.6);
    baseY = -(y0 + y1) / 2 * scale - (short ? 0 : 6);
    view.style.perspective = `${PER * scale}px`;
    const d = Math.min(devicePixelRatio || 1, 1.5), whole = root.getBoundingClientRect();
    cw = whole.width; ch = whole.height;
    canvas.width = cw * d; canvas.height = ch * d; g.setTransform(d, 0, 0, d, 0, 0);
  }

  /* ---------- the pages ---------- */
  function ground(i, side, plain) {
    const [a, b] = SPREADS[i].sky, flip = side === "r" ? ' transform="translate(400 0) scale(-1 1)"' : "";
    return `<svg class="p4-ground" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><g${flip}><path d="M0 0H400V180Q300 250 200 205T0 260Z" fill="${a}" opacity=".55"/><path d="M400 330Q290 290 210 370T0 440V600H400Z" fill="${b}" opacity=".42"/>${plain ? "" : '<path d="M50 530Q150 400 260 440T400 300" fill="none" stroke="#3b308f" stroke-width="5" stroke-dasharray="3 16" stroke-linecap="round" opacity=".45"/>'}</g></svg>`;
  }
  const lines = (from, n, l, r) => Array.from({ length: n }, (_, i) => `<div style="position:absolute;left:${l}%;right:${r}%;top:${from + i * 6.4}%;height:9px;border-radius:9px;background:#9982de;opacity:.28"></div>`).join("");
  function tornPage() {
    if (found.size === 3) { // mended: page 404 is back, taped in
      const tape = (css) => `<div style="position:absolute;width:110px;height:34px;background:#1ce8ed;opacity:.8;${css}"></div>`;
      return `<div style="position:absolute;inset:3% 6% 5% 4%;background:#faed8f;rotate:1.5deg;box-shadow:0 6px 18px #6b0f3744">${tape("left:-30px;top:14px;rotate:-38deg")}${tape("right:-30px;top:14px;rotate:38deg")}
        <div class="p4-hand" style="left:6%;right:6%;bottom:8%;font-size:34px">...and they all found<br>a very good book.<br><span style="color:#e0007a">The end.</span></div></div>`;
    }
    let pts = "0% 0%";
    for (let i = 0; i <= 22; i++) pts += `,${(i % 2 ? 52 : 88) + Math.sin(i * 2.3) * 12}% ${i / 22 * 100}%`;
    pts += ",0% 100%";
    return `${lines(22, 9, 30, 12)}<div style="position:absolute;left:0;top:0;bottom:0;width:24%;filter:drop-shadow(9px 0 5px #6b0f3766)"><div style="position:absolute;inset:0;background:#faed8f;clip-path:polygon(${pts})"></div></div>
      <div class="p4-hand" data-torn style="left:28%;right:8%;bottom:9%;rotate:4deg;color:#e0007a;font-size:34px">✂ torn out here</div>`;
  }
  // plain: the sheet in the air, paper and colour only (writing bent over a curl reads as scribble)
  function page(i, side, plain) {
    const s = SPREADS[i], p = el("div", `p4-page is-${side}`);
    p.innerHTML = ground(i, side, plain);
    if (side === "r" && s.torn && !(plain && found.size === 3)) p.innerHTML += tornPage();
    if (plain) { p.querySelector("[data-torn]")?.remove(); return p; }
    const note = s.notes[side === "l" ? 0 : 1];
    if (note && !(tall && s.books) && !(side === "r" && s.torn && found.size === 3)) p.innerHTML += `<div class="p4-hand" style="${side === "l" ? "left:10%;right:14%" : "left:22%;right:8%"};bottom:${tall ? 9 : 7}%;rotate:${side === "l" ? -4 : 3}deg">${note}</div>`;
    p.innerHTML += `<span class="p4-num">${side === "l" ? 402 + i * 2 : 403 + i * 2 + (i ? 0 : 2)}</span>`;
    if (side === "r" ? i < BOOKPAGE : i > 0) p.innerHTML += '<i class="p4-curl"></i>';
    return p;
  }
  function setPage(side, i) {
    const n = box(page(i, side), side === "l" ? -W / 2 : 0, -D / 2, W / 2, D);
    n.style.transform = "translateZ(2px)";
    const old = side === "l" ? pageL : pageR;
    if (old) old.replaceWith(n); else book.appendChild(n);
    if (side === "l") pageL = n; else pageR = n;
  }
  function build() {
    book.textContent = ""; pageL = pageR = null; pieces = []; turning = null;
    const board = box(el("div", "p4-abs p4-board", book), -W / 2 - 22, -D / 2 - 22, W + 44, D + 44);
    board.style.transform = "translateZ(-14px)"; board.dataset.shell = "";
    const stack = box(el("div", "p4-abs p4-stack", book), -W / 2 - 9, -D / 2 - 5, W + 18, D + 16);
    stack.style.transform = "translateZ(-6px)"; stack.dataset.shell = "";
    setPage("l", cur); setPage("r", cur);
    ribbon = box(el("button", "p4-ribbon", book), -27, D / 2 - 8, 54, 46);
    ribbon.type = "button"; ribbon.style.transform = "translateZ(4px)"; ribbon.setAttribute("aria-label", "Pull the ribbon to skip to the books");
    ribbon.dataset.shell = "";
  }

  /* ---------- pop-ups ---------- */
  // instant: standing already, with none of the rising
  function raise(i, instant = still) {
    const now = performance.now();
    popsFor(i).forEach(({ p, pos, book: b }, k) => {
      const w = pos[2], h = w / p.aspect, x = pos[0] * W - w / 2, y = pos[1] * D - D / 2;
      const sh = box(el("div", "p4-shadow", book), x - w * .05, y - w * .11, w * 1.1, w * .22);
      const e = box(el("div", `p4-pop${p.say ? " is-poke" : ""}${p.cls ? " " + p.cls : ""}`, book), x, y - h, w, h), inner = el("div", "p4-in", e);
      let link = null;
      if (b) {
        link = el("a", "p4-cover", inner);
        link.href = b.href; link.dataset.age = b.age; link.setAttribute("aria-label", `${b.title} by ${b.author}`);
        const img = el("img", "", link);
        img.alt = ""; img.src = `image/covers/${b.slug}-360.webp`;
        const tell = () => say(lineFor(b), e, 0);
        link.addEventListener("pointerenter", tell); link.addEventListener("focus", tell);
        link.addEventListener("pointerleave", hush); link.addEventListener("blur", hush);
      } else {
        inner.innerHTML = p.svg;
        inner.style.animationDelay = `${-k * .7}s`;
        if (p.say) {
          e.tabIndex = 0; e.setAttribute("role", "button"); e.setAttribute("aria-label", p.label);
          e.p4 = p;
        }
      }
      const pc = { e, sh, a: 0, v: 0, to: b ? TILT : stand(), at: now + (p.svg ? pos[1] * 420 : k * 90), link, b };
      if (instant) { pc.a = pc.to; pc.at = 0; }
      pieces.push(pc); apply(pc);
    });
    wake();
  }
  function apply(pc) {
    pc.e.style.transform = `translateZ(3px) rotateX(${-pc.a}deg)`;
    pc.e.style.visibility = pc.a < 3 ? "hidden" : "visible";
    pc.sh.style.transform = `translateZ(3px) scale(${Math.min(1, Math.max(0, pc.a) / 60)})`;
  }
  function clearPieces() { hush(); pieces.forEach((p) => { p.e.remove(); p.sh.remove(); }); pieces = []; }

  /* ---------- words ---------- */
  function swap(node, text) {
    if (node.textContent === text) return;
    node.textContent = text;
    node.classList.remove("is-new"); void node.offsetWidth; node.classList.add("is-new");
  }
  const bubble = $("[data-bubble]");
  let hushing;
  // what a book says of itself: each in turn, or its name if it has no lines
  const heard = {};
  const lineFor = (b) => {
    const own = OWN[b.slug];
    if (!own) return `${b.title}, by ${b.author}`;
    heard[b.slug] = (heard[b.slug] ?? -1) + 1;
    return own[heard[b.slug] % own.length];
  };
  const hush = () => bubble.classList.remove("is-on");
  function say(text, anchor, ms = 2600) {
    const r = (anchor.querySelector("svg, .p4-cover") || anchor).getBoundingClientRect(), s = root.getBoundingClientRect();
    bubble.textContent = text;
    const half = Math.min(bubble.offsetWidth / 2 + 8, s.width / 2);
    bubble.style.left = `${Math.max(half, Math.min(s.width - half, r.left + r.width / 2 - s.left))}px`;
    bubble.style.top = `${Math.max(stage.getBoundingClientRect().top - s.top + bubble.offsetHeight + 4, r.top - s.top - 6)}px`;
    bubble.classList.add("is-on");
    clearTimeout(hushing); timers.delete(hushing);
    if (ms) { hushing = setTimeout(hush, ms); timers.add(hushing); }
  }
  const dotsEl = $("[data-dots]"), nextBtn = $("[data-next]");
  dotsEl.textContent = "";
  const dots = SPREADS.map((s, i) => {
    const d = el("button", "p4__dot", dotsEl);
    d.type = "button"; d.setAttribute("aria-label", `Page ${i + 1}: ${s.h}`);
    on(d, "click", () => go(i));
    return d;
  });
  function caption(i) {
    dots.forEach((d, k) => d.setAttribute("aria-current", k === i));
    prevBtn.disabled = i === 0; nextBtn.disabled = i === BOOKPAGE;
    turnBtn.hidden = i === BOOKPAGE; shuffleBtn.hidden = i !== BOOKPAGE;
    const mended = i === 0 && found.size === 3;
    if (seen === `${i}${mended}`) return;
    seen = `${i}${mended}`;
    swap(titleEl, mended ? "You mended page 404!" : SPREADS[i].h);
    swap(noteEl, mended ? "Every story deserves an ending. Now pick one." : SPREADS[i].sub);
    showFound();
  }
  function showFound() {
    foundEl.hidden = !found.size;
    foundEl.textContent = `Pieces ${found.size}/3`;
    foundEl.style.setProperty("--tag", found.size === 3 ? "var(--pale-green)" : "var(--pale-yellow)");
  }

  /* ---------- poking ---------- */
  function poke(e, p) {
    const inner = e.firstChild;
    inner.classList.remove("is-hit"); void inner.offsetWidth; inner.classList.add("is-hit");
    inner.addEventListener("animationend", () => inner.classList.remove("is-hit"), { once: true });
    if (p.light) e.classList.toggle("is-lit");
    const r = e.getBoundingClientRect(), s = root.getBoundingClientRect();
    const x = r.left + r.width / 2 - s.left, y = r.top + r.height * .3 - s.top;
    burst(x, y, p.burst ? 24 : 10);
    if (p.piece == null) { say(p.say, e); return; }
    if (found.has(p.piece)) { say("You already have the scrap from here.", e); return; }
    found.add(p.piece); showFound(); burst(x, y, 40);
    say(found.size === 3 ? "That is all three! Back to page 404..." : `${p.say} (${found.size} of 3)`, e);
    if (found.size === 3) later(() => { if (cur === 0) { setPage("r", 0); clearPieces(); raise(0); caption(0); burst(cw * .65, ch * .5, 60); } else go(0); }, 1100);
  }

  /* ---------- turning a page: the leaf bends as it goes ---------- */
  const smooth = (t) => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  function makeLeaf(lo, hi) {
    const w = W / 2 / STRIPS, strips = [];
    const front = page(lo, "r", true), rear = page(hi, "l", true);
    let parent = book;
    for (let i = 0; i < STRIPS; i++) {
      const strip = box(el("div", "p4-strip", parent), i ? w : 0, i ? 0 : -D / 2, w, D);
      const shades = [];
      [[front, false, i], [rear, true, STRIPS - 1 - i]].forEach(([source, isBack, column]) => {
        const face = el("div", `p4-face ${isBack ? "is-back" : "is-front"}${i === STRIPS - 1 ? " is-end" : ""}`, strip);
        face.style.right = i === STRIPS - 1 ? "0" : "-1.5px"; // a hair of overlap hides the joins
        if (isBack && i < STRIPS - 1) { face.style.left = "-1.5px"; face.style.right = "0"; }
        const copy = source.cloneNode(true);
        box(copy, -column * w + (isBack && i < STRIPS - 1 ? 1.5 : 0), 0, W / 2, D);
        copy.style.height = "100%";
        face.appendChild(copy);
        shades.push(el("i", "p4-shade", face), el("i", "p4-glint", face));
      });
      strips.push({ strip, shades });
      parent = strip;
    }
    return strips;
  }
  function startTurn(dir, to = cur + dir) {
    if (turning || !opened || gone || to < 0 || to > BOOKPAGE || to === cur) return null;
    hush();
    const lo = Math.min(cur, to), hi = Math.max(cur, to);
    const strips = makeLeaf(lo, hi);
    const cast = box(el("div", "p4-abs p4-cast", book), 0, -D / 2, W / 2, D);
    if (dir > 0) setPage("r", hi); else setPage("l", lo);
    pieces.forEach((pc) => { pc.from = pc.a; });
    turning = { dir, to, p: 0, want: 0, t0: performance.now(), anim: null, strips, cast };
    setLeaf(0);
    wake();
    return turning;
  }
  function setLeaf(p) {
    turning.p = p;
    const q = turning.dir > 0 ? p : 1 - p; // 0: lying on the right, 1: lying on the left
    // the spine leads and the outer edge trails behind it, so the sheet bows the way paper does
    const spine = 180 * (turning.dir > 0 ? 1 - (1 - q) ** 1.9 : q ** 1.9);
    const edge = 180 * (turning.dir > 0 ? q ** 1.5 : 1 - (1 - q) ** 1.5);
    const at = (i) => spine + (edge - spine) * (Math.min(STRIPS - 1, Math.max(0, i)) / (STRIPS - 1)) ** 1.3;
    const lift = 1 - (1 - LIFT) * Math.min(1, Math.sin(q * Math.PI) * 4);
    // light and shade run smoothly from joint to joint, so the sheet reads as one curve and not as strips
    const dark = (deg) => { const bend = Math.sin(deg * Math.PI / 180); return `rgba(59,48,143,${(deg < 90 ? bend * .2 : bend * .26).toFixed(3)})`; };
    const light = (deg) => `rgba(255,255,255,${(Math.max(0, Math.sin(deg * Math.PI / 180) - .75) * 1.6).toFixed(3)})`;
    let before = 0;
    turning.strips.forEach(({ strip, shades }, i) => {
      const angle = at(i), a0 = (at(i - 1) + angle) / 2, a1 = (at(i + 1) + angle) / 2;
      strip.style.transform = `${i ? "" : `translateZ(5px) scale3d(1,1,${lift}) `}rotateY(${-(angle - before)}deg)`;
      before = angle;
      shades[0].style.background = `linear-gradient(90deg,${dark(a0)},${dark(a1)})`;
      shades[1].style.background = `linear-gradient(90deg,${light(a0)},${light(a1)})`;
      shades[2].style.background = `linear-gradient(270deg,${dark(a0)},${dark(a1)})`;
      shades[3].style.background = `linear-gradient(270deg,${light(a0)},${light(a1)})`;
    });
    // its shadow on the pages below
    const reach = Math.cos((spine + edge) / 2 * Math.PI / 180);
    turning.cast.style.transform = `translateZ(3px) scaleX(${reach || .01})`;
    turning.cast.style.opacity = Math.sin(q * Math.PI);

  }
  /* the scenery folds flat first; only then does the page leave the book */
  const folded = (now) => smooth(Math.min(1, (now - turning.t0) / FOLD));
  function fold(now) {
    const k = folded(now);
    pieces.forEach((pc) => { pc.a = pc.from * (1 - k); pc.v = 0; apply(pc); });
    return k;
  }
  function release(commit, duration = 950) {
    const t = turning;
    if (!t) return;
    if (still) { finish(commit); return; }
    t.anim = { from: t.p, to: commit ? 1 : 0, t0: Math.max(performance.now(), t.t0 + FOLD), duration: Math.max(220, duration * Math.abs((commit ? 1 : 0) - t.p)), commit };
    if (commit) caption(t.to);
    wake();
  }
  function finish(commit) {
    const t = turning;
    turning = null;
    t.strips[0].strip.remove(); t.cast.remove();
    if (commit) { cur = t.to; clearPieces(); setPage("l", cur); setPage("r", cur); caption(cur); raise(cur); }
    else { setPage("l", cur); setPage("r", cur); pieces.forEach((pc) => { pc.at = 0; }); }
    place(); wake();
  }
  function go(i) {
    if (i === cur || !startTurn(i > cur ? 1 : -1, i)) return;
    release(true);
  }

  /* ---------- controls ---------- */
  on(turnBtn, "click", () => go(cur + 1));
  on(nextBtn, "click", () => go(cur + 1));
  on(prevBtn, "click", () => go(cur - 1));
  on(shuffleBtn, "click", () => {
    if (turning || !opened) return;
    shelfAt = (shelfAt + (tall ? 4 : 5)) % BOOKS.length;
    clearPieces(); raise(cur); burst(cw / 2, ch * .45, 30);
  });
  on(window, "keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || card.open) return;
    const d = e.key === "ArrowRight" || e.key === "PageDown" ? 1 : e.key === "ArrowLeft" || e.key === "PageUp" ? -1 : 0;
    if (d) { e.preventDefault(); go(cur + d); return; }
    const pop = e.target.closest?.(".p4-pop");
    if (pop?.p4 && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); poke(pop, pop.p4); }
  });

  /* drag or swipe a page; tap the scenery */
  let drag = null, swallow = false, mx = 0, my = 0;
  const pointer = { x: -999, y: -999, t: 0 };
  on(stage, "pointerdown", (e) => {
    if (e.button || drag) return;
    swallow = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, target: e.target, moved: false, turn: false, vx: 0, lx: e.clientX };
  });
  on(window, "pointermove", (e) => {
    if (card.open) return; // the book lies still under the card, so a cover can find its way back
    const s = root.getBoundingClientRect();
    pointer.x = e.clientX - s.left; pointer.y = e.clientY - s.top; pointer.t = performance.now();
    if (!still) {
      // every pair of eyes in the book looks at you
      stage.style.setProperty("--ex", `${Math.max(-4, Math.min(4, (pointer.x - cw / 2) / 60))}px`);
      stage.style.setProperty("--ey", `${Math.max(-3, Math.min(3, (pointer.y - ch / 2) / 60))}px`);
      if (e.pointerType === "mouse") { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; wake(); }
    }
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 9) {
      drag.moved = true;
      if (drag.target === ribbon) { if (dy > 0) go(BOOKPAGE); }
      else if (Math.abs(dx) > Math.abs(dy) * .6 && startTurn(dx < 0 ? 1 : -1)) {
        drag.turn = true; drag.span = Math.max(170, Math.min(W * scale * .8, innerWidth * .75)); stage.classList.add("is-dragging");
      }
    }
    if (drag.turn && turning && !turning.anim) {
      turning.want = Math.max(0, Math.min(1, -dx * turning.dir / drag.span));
      drag.vx = (e.clientX - drag.lx) * -turning.dir; drag.lx = e.clientX; wake();
    }
  }, { passive: true });
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    stage.classList.remove("is-dragging");
    if (d.moved) swallow = true;
    if (d.turn && turning && !turning.anim) { release(e.type !== "pointercancel" && (turning.want > .35 || d.vx > 6)); return; }
    if (d.moved || e.type === "pointercancel") return;
    if (d.target === ribbon) return;
    const pop = d.target.closest?.(".p4-pop");
    if (pop) { if (pop.p4) poke(pop, pop.p4); return; }
    const corner = d.target.closest?.(".p4-curl");
    if (corner) go(cur + (corner.closest(".p4-page").classList.contains("is-r") ? 1 : -1));
    else { const s = root.getBoundingClientRect(); burst(e.clientX - s.left, e.clientY - s.top, 8); }
  }
  on(window, "pointerup", up);
  on(window, "pointercancel", up);
  on(stage, "dragstart", (e) => e.preventDefault());
  // the end of a drag is not a click: it must not open a book
  on(stage, "click", (e) => {
    if (swallow) { swallow = false; e.preventDefault(); e.stopPropagation(); return; }
    if (e.target === ribbon) go(BOOKPAGE);
  }, { capture: true });

  /* leaving by the logo or "Take me home": the scenery folds down as the site's squiggle draws over it */
  on(document, "click", (e) => {
    const a = e.target.closest?.("a[href]");
    if (!a || a.matches(".p4-cover, [data-card-read]") || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    gone = true;
    pieces.forEach((p) => { p.to = 0; p.at = 0; });
    wake();
  }, { capture: true });

  /* ---------- the card ----------
     A cover lifts off its page into the card and goes back the same way. It is one element the whole way there: a flat
     copy laid exactly over the tilted cover by mapping its four corners, so nothing is ever swapped in mid-air */
  const card = $("[data-card]"), sheet = $("[data-card-sheet]"), slot = $("[data-card-slot]"), veil = $("[data-card-veil]");
  const info = $("[data-card-info]"), readBtn = $("[data-card-read]"), live = $("[data-card-live]");
  let shown = null, fly = null, busy = false, closeWanted = false, byKey = false, seenCards = new Set();
  let deal = 0; // counts the times the card has shut, so that work begun before then is dropped

  // where the four corners of an element are on screen, whatever 3D it stands in
  function corners(node) {
    const marks = [["left", "top"], ["right", "top"], ["right", "bottom"], ["left", "bottom"]].map(([x, y]) => {
      const m = el("i", "p4-mark", node);
      m.style[x] = m.style[y] = `${-node.clientLeft}px`;
      return m;
    });
    return marks.map((m) => { const r = m.getBoundingClientRect(); m.remove(); return [r.x, r.y]; });
  }
  // the slot is measured from its layout, which the card's own unfolding does not move
  function slotQuad() {
    const x = slot.offsetLeft + sheet.offsetLeft + sheet.clientLeft, y = slot.offsetTop + sheet.offsetTop + sheet.clientTop - sheet.scrollTop;
    const w = slot.offsetWidth, h = slot.offsetHeight;
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }
  // the matrix that lays a w by h box onto four points
  function lay(node, [p0, p1, p2, p3]) {
    const w = node.offsetWidth, h = node.offsetHeight;
    const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0];
    const dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1];
    const den = dx1 * dy2 - dx2 * dy1, gx = (sx * dy2 - dx2 * sy) / den, gy = (dx1 * sy - sx * dy1) / den;
    node.style.transform = `matrix3d(${(p1[0] - p0[0] + gx * p1[0]) / w},${(p1[1] - p0[1] + gx * p1[1]) / w},0,${gx / w},${(p3[0] - p0[0] + gy * p3[0]) / h},${(p3[1] - p0[1] + gy * p3[1]) / h},0,${gy / h},0,0,1,0,${p0[0]},${p0[1]},0,1)`;
  }
  // it peels: the top edge comes away first and the foot follows, in a low arc
  function flight(node, from, to) {
    if (still) { lay(node, to); return Promise.resolve(); }
    const ease = gsap.parseEase("power2.inOut"), pos = { t: 0 };
    return gsap.to(pos, {
      t: 1, duration: .72, ease: "none",
      onUpdate: () => {
        if (!node.isConnected) return; // the card was shut on it
        const top = ease(Math.min(1, pos.t * 1.15)), foot = ease(Math.max(0, pos.t * 1.15 - .15)), arc = Math.sin(pos.t * Math.PI) * 46;
        lay(node, from.map((p, i) => { const k = i < 2 ? top : foot; return [p[0] + (to[i][0] - p[0]) * k, p[1] + (to[i][1] - p[1]) * k - arc]; }));
      },
    }).then();
  }
  const moving = (node, frames, options) => (still ? null : node.animate(frames, { fill: "both", ...options }));
  const FLAT = [{ transform: "perspective(1400px) rotateX(-78deg)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "perspective(1400px) rotateX(0deg)", opacity: 1 }];
  const words = () => [...info.children];
  const wordsIn = (delay) => words().forEach((n, i) => moving(n, [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }], { duration: 340, delay: delay + i * 55, easing: "cubic-bezier(.3,1.5,.5,1)" }));
  const wordsOut = () => Promise.all(words().map((n) => moving(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 })?.finished));

  function fill(b) {
    const own = OWN[b.slug];
    $("[data-card-line]").textContent = own ? `“${own[Math.random() * own.length | 0]}”` : "you popped up a good one…";
    $("[data-card-title]").textContent = b.title;
    $("[data-card-by]").textContent = `by ${b.author}`;
    $("[data-card-genre]").textContent = b.genre;
    $("[data-card-time]").textContent = b.minutes < 90 ? `${b.minutes} min read` : `${Math.round(b.minutes / 60)} hour read`;
    $("[data-card-about]").textContent = b.about;
    readBtn.href = b.href;
    readBtn.dataset.colour = b.colour;
    live.textContent = `${b.title} by ${b.author}`;
  }
  // the copy of a cover that flies, made ready (its picture decoded) before the cover itself is hidden
  async function copyOf(pc) {
    const copy = pc.link.cloneNode(true);
    copy.classList.add("p4c__fly");
    copy.style.width = `${pc.link.offsetWidth}px`; copy.style.height = `${pc.link.offsetHeight}px`;
    copy.setAttribute("data-card-read", ""); copy.setAttribute("data-own-turn", ""); copy.dataset.colour = pc.b.colour;
    await copy.firstChild.decode().catch(() => {});
    return copy;
  }
  function takeOff(pc, copy) {
    const from = corners(pc.link), glow = getComputedStyle(pc.link).boxShadow;
    shown = pc; fly = copy; seenCards.add(pc.b.slug);
    copy.style.boxShadow = glow; // lifted with the ring it wore under the mouse, which then fades
    card.append(copy);
    lay(copy, from);
    pc.link.style.visibility = "hidden";
    requestAnimationFrame(() => { copy.style.boxShadow = ""; });
    // the sharper picture takes over once it is here
    const sharp = new Image();
    sharp.src = `image/covers/${pc.b.slug}-720.webp`;
    sharp.decode().then(() => { copy.firstChild.src = sharp.src; }).catch(() => {});
    return flight(copy, from, slotQuad());
  }
  async function land(pc, copy) {
    copy.style.pointerEvents = "none";
    await flight(copy, slotQuad(), corners(pc.link));
    if (!copy.isConnected) return;
    pc.link.style.visibility = "";
    copy.remove();
  }
  async function openCard(pc) {
    if (busy || card.open || turning || Math.abs(pc.to - pc.a) > 1) return;
    busy = true;
    hush();
    const copy = await copyOf(pc);
    if (listeners.signal.aborted || !pc.link.isConnected) return;
    seenCards = new Set();
    fill(pc.b);
    card.showModal();
    readBtn.focus({ preventScroll: true });
    moving(veil, [{ opacity: 0 }, { opacity: 1 }], { duration: 420 });
    moving(sheet, FLAT, { duration: 620, easing: "cubic-bezier(.3,1.35,.5,1)" });
    wordsIn(300);
    const mine = deal;
    await takeOff(pc, copy);
    if (mine === deal) settled();
  }
  function settled() {
    busy = false;
    if (closeWanted) { closeWanted = false; closeCard(); }
  }
  async function closeCard() {
    if (!card.open) return;
    if (busy) { closeWanted = true; return; }
    busy = true;
    const mine = deal;
    moving(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 420, delay: 180 });
    moving(sheet, [...FLAT].reverse().map(({ offset, ...f }) => f), { duration: 420, easing: "cubic-bezier(.6,0,.8,.4)" });
    await land(shown, fly);
    if (mine !== deal) return;
    card.close();
    shut();
  }
  // puts everything back as it was. Also for a dialog the browser shuts by itself (Escape pressed twice over)
  function shut() {
    if (card.open || !shown) return;
    const { link } = shown;
    deal++;
    card.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    card.querySelectorAll(".p4c__fly").forEach((n) => n.remove());
    pieces.forEach((p) => { if (p.link) p.link.style.visibility = ""; });
    if (byKey) link.focus({ preventScroll: true });
    else document.activeElement?.blur();
    shown = fly = null;
    busy = closeWanted = false;
    relayout();
  }
  /* the next cover standing on the page; when all have been looked at, the page deals itself new ones */
  async function another() {
    if (busy) return;
    busy = true;
    const old = shown, oldCopy = fly, mine = deal;
    let covers = pieces.filter((p) => p.link);
    const after = [...covers.slice(covers.indexOf(old) + 1), ...covers.slice(0, covers.indexOf(old))];
    let next = after.find((p) => !seenCards.has(p.b.slug));
    const out = wordsOut(), home = land(old, oldCopy);
    if (!next) {
      await home;
      if (mine !== deal) return;
      shelfAt = (shelfAt + covers.length) % BOOKS.length;
      clearPieces(); raise(cur);
      seenCards = new Set();
      next = pieces.find((p) => p.link);
      await new Promise((done) => later(done, still ? 0 : 750));
    }
    const copy = await copyOf(next);
    await out;
    if (mine !== deal || listeners.signal.aborted) return;
    fill(next.b);
    words().forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
    wordsIn(80);
    await Promise.all([takeOff(next, copy), home]);
    if (mine === deal) settled();
  }
  on(stage, "click", (e) => {
    const link = e.target.closest?.(".p4-cover");
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); e.stopPropagation();
    byKey = e.detail === 0;
    const pc = pieces.find((p) => p.link === link);
    if (pc) openCard(pc);
  });
  on($("[data-card-next]"), "click", another);
  on($("[data-card-back]"), "click", closeCard);
  on(card, "cancel", (e) => { e.preventDefault(); closeCard(); });
  on(card, "close", shut);
  on(card, "click", (e) => { if (e.target === card || e.target === veil) closeCard(); });
  const pin = () => { if (card.open && !busy) lay(fly, slotQuad()); };
  on(window, "resize", pin);
  on(sheet, "scroll", pin, { passive: true });

  /* "Read this book": the two covers of a great book swing shut across the screen, in this book's colour, while the
     cover spins up out of the card to the middle, where app.js's page change takes it on to the book's page */
  root.lostLeave = (link) => {
    const from = slot.getBoundingClientRect(), picture = fly.firstChild;
    const layer = (cls, parent = document.body) => { const n = el("div", cls, parent); n.setAttribute("aria-hidden", "true"); return n; };
    const shade = layer("p4-go__shade"), wrap = layer("p4-go");
    wrap.style.setProperty("--c", `var(--${link.dataset.colour})`);
    const leaves = ["is-l", "is-r"].map((side) => layer(`p4-go__leaf ${side}`, wrap));
    const cover = layer("p4-go__cover");
    Object.assign(cover.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    const front = picture.cloneNode();
    cover.append(front);
    layer("p4-go__back", cover);
    fly.remove();
    card.close();
    const height = Math.min(innerHeight * .68, 560), width = height * 2 / 3;
    const tl = gsap.timeline({ onComplete: () => shade.remove() });
    tl.fromTo(leaves, { rotationY: (i) => (i ? -92 : 92) }, { rotationY: 0, duration: .7, ease: "power2.in" }, 0);
    tl.to(wrap, { keyframes: { scale: [1, .985, 1] }, duration: .25 }, .7);
    tl.fromTo(cover, { rotationY: 0, transformPerspective: 1100 }, { left: (innerWidth - width) / 2, top: (innerHeight - height) / 2, width, height, rotationY: 360, borderWidth: 0, duration: .95, ease: "power2.inOut" }, 0);
    return { sheet: wrap, cover, done: tl.then() };
  };

  /* ---------- paper scraps, within the stage ---------- */
  const COL = ["#ff008c", "#1ce8ed", "#69fe6f", "#f9a220", "#9982de", "#ffffff", "#feb6fa"];
  let scraps = [], cw = 0, ch = 0;
  function scrap(x, y, vx, vy, life) {
    const s = 5 + Math.random() * 9, sides = 3 + (Math.random() * 2 | 0);
    return { x, y, vx, vy, life, hx: (Math.random() - .5) * .4, c: COL[Math.random() * COL.length | 0], r: Math.random() * 7, vr: (Math.random() - .5) * .05,
      pts: Array.from({ length: sides }, (_, i) => { const t = i / sides * 6.283, k = s * (.6 + Math.random() * .8); return [Math.cos(t) * k, Math.sin(t) * k]; }) };
  }
  const drift = () => { if (!still) for (let i = 0, n = Math.min(34, cw / 34 + 12 | 0); i < n; i++) scraps.push(scrap(Math.random() * cw, Math.random() * ch, 0, .3, 0)); };
  function burst(x, y, n) {
    if (still) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 6; scraps.push(scrap(x, y, Math.cos(a) * v, Math.sin(a) * v - 3, 55 + Math.random() * 40)); }
    wake();
  }
  function drawScraps(dt, now) {
    g.clearRect(0, 0, cw, ch);
    const live = now - pointer.t < 900;
    for (let i = scraps.length - 1; i >= 0; i--) {
      const s = scraps[i];
      if (live) {
        const dx = s.x - pointer.x, dy = s.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 16900 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 130) * 1.3 * dt; s.vx += dx / d * f; s.vy += dy / d * f; s.vr += (dx > 0 ? .012 : -.012) * dt; }
      }
      if (s.life) { s.vy += .2 * dt; s.vx *= .97; s.life -= dt; if (s.life <= 0) { scraps.splice(i, 1); continue; } }
      else { s.vx += (s.hx + Math.sin(now / 1400 + s.r) * .25 - s.vx) * .025 * dt; s.vy += (.45 - s.vy) * .025 * dt; s.vr *= .995; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt;
      if (!s.life) { if (s.y > ch + 20) { s.y = -20; s.x = Math.random() * cw; } if (s.x < -20) s.x = cw + 20; if (s.x > cw + 20) s.x = -20; }
      g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(s.r * 1.7)));
      g.globalAlpha = s.life ? Math.min(1, s.life / 20) : .9; g.fillStyle = s.c; g.beginPath();
      s.pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.restore();
    }
  }

  /* ---------- the one animation loop ---------- */
  let raf = 0, last = 0, rx = 0, ry = 0;
  function wake() { if (!raf && !listeners.signal.aborted) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function place() {
    book.style.transform = `translate3d(0,${baseY}px,0) scale3d(${scale},${scale},${scale}) rotateX(${TILT + rx}deg) rotateY(${ry}deg)`;
  }
  function tick(now) {
    raf = 0;
    const dt = Math.min(2.5, Math.max(.1, (now - last) / 16.667));
    last = now;
    let busy = false;
    if (!card.open) { rx += (-my * 4 - rx) * .07 * dt; ry += (mx * 6 - ry) * .07 * dt; }
    place();
    if (turning) {
      const k = fold(now), a = turning.anim;
      if (k < 1) busy = true;
      if (a) {
        const t = Math.max(0, Math.min(1, (now - a.t0) / a.duration));
        setLeaf(a.from + (a.to - a.from) * smooth(t)); busy = true;
        if (t >= 1) finish(a.commit);
      } else setLeaf(turning.want * k);
    }
    if (!turning) {
      for (const p of pieces) {
        if (now < p.at) { busy = true; continue; }
        if (Math.abs(p.to - p.a) < .05 && Math.abs(p.v) < .05) { if (p.a !== p.to) { p.a = p.to; apply(p); } continue; }
        p.v += (p.to - p.a) * (p.to ? .085 : .12) * dt; p.v *= (p.to ? .8 : .68) ** dt; p.a += p.v * dt;
        apply(p); busy = true;
      }
    }
    if (!still) { drawScraps(dt, now); busy = true; }
    if (busy && !raf && !document.hidden) wake();
  }
  on(document, "visibilitychange", () => { if (!document.hidden) wake(); });

  /* ---------- opening ---------- */
  const animations = [];
  function ready() { opened = true; caption(cur); raise(cur); }
  function openBook() {
    if (still) { ready(); return; }
    // closed: a front cover lying on the right half, which swings open to become the left page
    const hide = [pageL, ...book.querySelectorAll("[data-shell]")];
    hide.forEach((n) => { n.style.visibility = "hidden"; });
    const rear = box(el("div", "p4-abs p4-board", book), -6, -D / 2 - 22, W / 2 + 28, D + 44);
    rear.style.transform = "translateZ(-12px)";
    const cover = box(el("div", "p4-strip", book), 0, -D / 2, W / 2, D);
    el("div", "p4-face is-front", cover, '<div class="p4-front"><span>The<br>Bookshelf</span><b>404</b><i>a pop-up story</i></div>');
    el("div", "p4-face is-back", cover).appendChild(box(page(0, "l"), 0, 0, W / 2, D));
    cover.style.transform = "translateZ(12px)";
    const shift = `translate(${-W * scale / 4}px, 0)`;
    const from = () => `translate(${-W * scale / 4}px, ${innerHeight * .75}px) rotate(-24deg) scale(.6)`;
    const settle = view.animate([{ transform: from() }, { transform: `translate(${-W * scale / 4}px, -14px) rotate(4deg) scale(1.04)`, offset: .75 }, { transform: `${shift} rotate(0) scale(1)` }],
      { duration: 850, easing: "cubic-bezier(.3,.8,.3,1)", fill: "both" });
    const opt = { duration: 850, delay: 950, easing: "cubic-bezier(.6,0,.25,1)", fill: "forwards" };
    const slide = view.animate([{ transform: shift }, { transform: "translate(0, 0)" }], opt);
    const swing = cover.animate([{ transform: "translateZ(12px) scale3d(1,1,1) rotateY(0deg)" }, { transform: "translateZ(8px) scale3d(1,1,.36) rotateY(-90deg)", offset: .5 }, { transform: "translateZ(3px) scale3d(1,1,1) rotateY(-180deg)" }], opt);
    animations.push(settle, slide, swing);
    swing.finished.then(() => {
      if (!cover.isConnected) return;
      hide.forEach((n) => { n.style.visibility = ""; });
      cover.remove(); rear.remove();
      animations.splice(0).forEach((a) => a.cancel());
      ready(); burst(cw / 2, ch * .45, 50);
    }).catch(() => {});
  }

  /* start once the type is in; lay out again when the stage changes size (after the card is shut, if it is open) */
  const size = () => `${stage.clientWidth}x${stage.clientHeight}`;
  let observer, was = "";
  function relayout() {
    if (size() === was || turning || card.open) return;
    was = size();
    animations.splice(0).forEach((a) => a.cancel());
    seen = ""; opened = true; measure(); build(); scraps = []; drift(); place(); caption(cur); raise(cur); wake();
  }
  Promise.race([document.fonts.ready, new Promise((r) => later(r, 1200))]).then(() => {
    if (listeners.signal.aborted) return;
    caption(cur); measure(); was = size(); build(); drift(); place(); openBook(); wake();
    observer = new ResizeObserver(() => later(relayout, 120));
    observer.observe(stage);
  });

  return () => {
    listeners.abort();
    observer?.disconnect();
    cancelAnimationFrame(raf); raf = 0;
    timers.forEach(clearTimeout);
    animations.forEach((a) => a.cancel());
    deal++;
    if (card.open) card.close();
    book.textContent = "";
  };
}
