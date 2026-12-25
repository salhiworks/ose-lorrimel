// "What do you carry?": the customer's own things, and what each bag says to them.
// The rule is in fit.ts. A bag says what it takes in its fields "Room for" and "Share that can
// be filled"; the things and their litres stand in the question itself.
import { useSyncExternalStore, type ReactNode } from 'react';
import { Link, pictureProps, useAid, useSection, useStore } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { ask, litresOf, smallestOf, type Room, type Thing } from './fit.ts';
import { Price, contentsOf, firstOf, num, picture, sizeOf, soldOut } from './parts.tsx';
import { THINGS } from './storefront.ts';

const KEY = 'lorrimel:things', listeners = new Set<() => void>();
let own: string[] | null | undefined;
/** What was ticked on this device, or null when nothing ever was. */
function read(): string[] | null {
  if (own === undefined) {
    try { const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null'); own = Array.isArray(saved) ? THINGS.filter((t) => saved.includes(t)) : null; } catch { own = null; }
  }
  return own;
}
function write(things: string[]) {
  own = things;
  try { localStorage.setItem(KEY, JSON.stringify(things)); } catch { /* a private window: kept until the page closes */ }
  for (const tell of listeners) tell();
}
function subscribe(tell: () => void) {
  const other = (e: StorageEvent) => { if (e.key === KEY) { own = undefined; tell(); } };
  listeners.add(tell); window.addEventListener('storage', other);
  return () => { listeners.delete(tell); window.removeEventListener('storage', other); };
}
export const useThings = () => useSyncExternalStore(subscribe, read, () => null);

interface Aid { title: string; start?: string[]; note?: string; sizes?: Thing[] }
const NONE: string[] = [], NOTHING: Thing[] = [];
/** The share of a bag that is counted as room when the owner has not written it down. */
const SHARE = 60;
const shareOf = (p: Product) => num(p.attributes.share) ?? SHARE;
/** What a bag takes, or null when its things or its three sizes are missing: then it gives no answer. */
export function roomOf(p: Product, v?: Variant | null): Room | null {
  const [w, h, d] = ['wide', 'high', 'deep'].map((k) => num(v?.attributes[k]) ?? num(p.attributes[k]));
  return Array.isArray(p.attributes.fits) && w && h && d ? { fits: p.attributes.fits as string[], litres: litresOf(w, h, d, shareOf(p)) } : null;
}
/** The things in the question, the ones ticked on this device, and what every bag says to them. */
export function useCarry() {
  const aid = useAid<Aid>('carry'), { products } = useStore(), mine = useThings(), known = aid?.sizes ?? NOTHING, offered = [...new Set(known.map((k) => k.thing))];
  const bags = products.flatMap((p) => { const room = roomOf(p); return room ? [{ p, room }] : []; });
  return { aid, known, offered, bags, ticked: mine?.filter((t) => offered.includes(t)) ?? null, smallest: (things: string[]) => smallestOf(bags.filter((b) => !soldOut(b.p)), things, known)?.p };
}
export const lower = (thing: string) => thing.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());
export const and = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`);
export const litres = (n: number) => `${n}\u00a0${n === 1 ? 'litre' : 'litres'}`;

/** One line under a name: what a piece says to the customer's things. */
export function fitLine(p: Product, things: string[] | null, known: Thing[]): string | null {
  const room = roomOf(p); if (!things?.length || !room) return null;
  const a = ask(room, things, known);
  if (a.holds) return things.length === 1 ? `Holds your ${lower(things[0]!)}` : 'Holds all your things';
  return a.out.length ? `No room for: ${a.out.map(lower).join(', ')}.${a.crowded ? ' The rest fits, but not all at once.' : ''}` : 'Each fits, but not all at once.';
}
export function Ticks({ things, id }: { things: string[]; id: string }) {
  const { offered } = useCarry();
  return <div className="things" role="group" aria-label="Things you carry">{offered.map((t) => <label key={t}><input type="checkbox" name={id} value={t} checked={things.includes(t)} onChange={(e) => write(e.target.checked ? THINGS.filter((x) => x === t || things.includes(x)) : things.filter((x) => x !== t))} /><span>{t}</span></label>)}</div>;
}
function Sizes({ aid }: { aid: Aid }) {
  const { known, bags } = useCarry();
  return <details className="sizes"><summary>How we measured</summary>{aid.note ? <p>{aid.note}</p> : null}
    <dl>{known.map((s) => <div key={s.thing}><dt>{s.thing}</dt><dd>{s.size}, {litres(s.litres)}</dd></div>)}</dl>
    <dl>{[...bags].sort((x, y) => x.room.litres - y.room.litres).map(({ p, room }) => <div key={p.id}><dt>{p.title}</dt><dd>takes {litres(room.litres)}, {shareOf(p)}% of {sizeOf(p)}</dd></div>)}</dl></details>;
}

/** The whole answer, on the first page. */
export function Picker() {
  const { aid, bags, known, offered, ticked, smallest } = useCarry(), first = useSection<{ product: string }>('opening').product, things = ticked ?? aid?.start?.filter((t) => offered.includes(t)) ?? NONE;
  if (!aid || !bags.length || !offered.length) return null;
  const all = bags.map((b) => ({ ...b, a: ask(b.room, things, known) })), yes = all.filter((b) => b.a.holds).sort((x, y) => x.room.litres - y.room.litres).map((b) => b.p), no = all.filter((b) => !b.a.holds).sort((x, y) => x.a.out.length - y.a.out.length || y.room.litres - x.room.litres), small = things.length ? smallest(things) : undefined;
  const said = !things.length ? `Tick what you carry. ${bags.length === 1 ? 'One bag answers' : `${bags.length} bags answer`}.` : !yes.length ? 'No single bag holds all of that. The nearest come first.' : `${yes.length} of ${bags.length} ${yes.length === 1 ? 'holds' : 'hold'} all of it.${small && yes.length > 1 ? ` ${small.title} is the smallest.` : ''}`;
  return <section className="pick" id="carry" aria-labelledby="carry-title">
    <div className="ask-top"><h2 id="carry-title">{aid.title}</h2><Ticks things={things} id="carry" /></div>
    <div className="said"><p role="status">{said}</p><Sizes aid={aid} /></div>
    {yes.length ? <ul className={`yes n${Math.min(yes.length, 6)}`}>{yes.map((p) => <Packed key={p.id} p={p} many={yes.length} above={p.slug === first} />)}</ul> : null}
    {no.length ? <div className="no">{yes.length ? <h3>Too small for all of it</h3> : null}<ul>{no.map(({ p, a }) => <li key={p.id}><Link href={`/products/${p.slug}`}>{p.media[0] ? <img {...pictureProps({ ...p.media[0], alt: '' }, { sizes: '120px' })} /> : <i />}<span><b>{p.title} <Price price={firstOf(p)?.price ?? null} /></b><span>{fitLine(p, things, known)}{!a.out.length && small ? ` ${small.title} takes all of it.` : ''}</span></span></Link></li>)}</ul></div> : null}
  </section>;
}
/** `above`: this bag already lies among its things on the first screen. On phones, where one picture follows the other, it is shown from above here. */
function Packed({ p, many, above }: { p: Product; many: number; above: boolean }) {
  const shot = contentsOf(p).shot ?? p.media[0], inside = above ? picture(p.attributes.inside) : null, small = inside ? pictureProps(inside, { sizes: '100vw' }) : null, list = (p.attributes.room as { thing: string }[] | undefined) ?? [], worn = many === 1 ? picture(p.attributes.carried) ?? p.media[0] : null;
  return <li><Link href={`/products/${p.slug}`}>{shot ? <figure><picture>{small ? <source media="(max-width: 900px)" srcSet={small.srcSet ?? small.src} sizes="100vw" /> : null}<img {...pictureProps({ ...shot, alt: '' }, { sizes: many === 1 || many === 2 ? '(max-width: 900px) 100vw, 50vw' : '(max-width: 900px) 50vw, 34vw' })} /></picture></figure> : null}
    {worn && worn !== shot ? <figure className="wide-only"><img {...pictureProps({ ...worn, alt: '' }, { sizes: '34vw' })} /></figure> : null}
    <span className="cap"><b><span>{p.title}</span><Price price={firstOf(p)?.price ?? null} /></b><span>{[p.subtitle, typeof p.attributes.empty === 'number' ? `${p.attributes.empty} g` : null, soldOut(p) ? 'sold out' : null].filter(Boolean).join(', ')}</span>{many === 1 && list.length ? <span className="wide-only">In the picture: {and(list.map((r) => lower(r.thing)))}.</span> : null}</span></Link></li>;
}

/** The customer's things on the other pages: one line that opens. */
export function YourThings({ say }: { say: (things: string[]) => ReactNode }) {
  const { aid, offered, ticked } = useCarry(), things = ticked ?? NONE;
  if (!aid || !offered.length) return null;
  return <details className="yours"><summary><span role="status">{things.length ? say(things) : <><b>{aid.title}</b> Tick it, and we say what fits.</>}</span></summary><div><Ticks things={things} id="yours" /><Sizes aid={aid} /></div></details>;
}
