// The shelf in brief for the 404 page's book machine (scripts/lost/machine.js): its reels, wrapping paper and card.
//   { genres, moods, books: [[slug, title, author, genre numbers, mood numbers, minutes, age, first line or "", colour, about]] }
// most read first
import { GENRES, LIBRARY, MOODS } from "../lib/library";
import { plain } from "../lib/text";

// a first line that names the book or its author would give the date away
function hint(line: string | null, title: string, author: string): string {
  if (!line || line.length > 130) return "";
  const said = plain(line);
  return plain(`${title} ${author}`).split(/[^a-z]+/).some((w) => w.length > 3 && said.includes(w)) ? "" : line;
}

// the card shows a few lines of the abstract, so only those are sent
const brief = (text: string): string => (text.length > 180 ? `${text.slice(0, 180).replace(/\s+\S*$/, "")}…` : text);

export function GET() {
  const moods: readonly string[] = MOODS;
  return new Response(JSON.stringify({
    genres: GENRES,
    moods,
    books: LIBRARY.map((b) => [b.slug, b.title, b.author, b.genres.map((g) => GENRES.indexOf(g)), b.moods.map((m) => moods.indexOf(m)),
      b.minutes, b.age, hint(b.opening, b.title, b.author), b.colour, brief(b.abstract)]),
  }), { headers: { "Content-Type": "application/json" } });
}
