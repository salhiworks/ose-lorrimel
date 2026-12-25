// The rule behind "What do you carry?". Nothing here is a fact about a bag or a thing:
// the bags say what goes in by its shape ("Room for") and how much of them can be
// filled ("Share that can be filled"), the question lists the things and their litres.
export interface Thing { thing: string; size: string; litres: number }
export interface Room { fits: string[]; litres: number }
export interface Answer {
  /** Everything goes in, by its shape and all of it together. */
  holds: boolean;
  /** Things that do not go in at all, even alone. */
  out: string[];
  /** The others go in one by one, but not together. */
  crowded: boolean;
  /** The litres of the things that go in by their shape. */
  need: number;
}

const tenth = (n: number) => Math.round(n * 10) / 10;
/** The litres a bag really takes: its outside size, less what soft corners, curves and air keep empty. */
export const litresOf = (wide: number, high: number, deep: number, share: number) => tenth((wide * high * deep * share) / 100_000);

export function ask(room: Room, things: string[], known: Thing[]): Answer {
  const out = things.filter((t) => !room.fits.includes(t)), rest = things.filter((t) => room.fits.includes(t));
  const need = tenth(rest.reduce((sum, t) => sum + (known.find((k) => k.thing === t)?.litres ?? Infinity), 0));
  const crowded = rest.length > 1 && need > room.litres;
  return { holds: !out.length && !crowded, out, crowded, need };
}
/** The smallest one that holds everything on the list. */
export const smallestOf = <T extends { room: Room }>(bags: T[], things: string[], known: Thing[]): T | undefined => bags.filter((b) => ask(b.room, things, known).holds).sort((a, b) => a.room.litres - b.room.litres)[0];
