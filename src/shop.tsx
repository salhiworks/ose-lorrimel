// Lists and products.
import { useState, type CSSProperties } from 'react';
import { Link, canBuy, optionMeta, pictureProps, productJsonLd, useCart, useHead, useQueryString, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { YourThings, and, litres, lower, roomOf, useCarry } from './carry.tsx';
import { ask } from './fit.ts';
import { DetailBand } from './home.tsx';
import { Card, LEATHER, Price, Shown, choiceText, contentsOf, leathers, num, picture, round, sizeOf, soldOut, text, usePassed, type Promises } from './parts.tsx';

/** How wide each card is, in twelfths, so that every row is full: threes, with fours or a pair at the end. */
export function widths(n: number): number[] {
  if (n < 3) return Array(n).fill(n === 1 ? 6 : 6);
  const fours = n % 3 === 1 ? 1 : n % 3 === 2 && n >= 8 ? 2 : 0, pair = n === 5 ? 2 : 0;
  return Array.from({ length: n }, (_, i) => (i >= n - fours * 4 ? 3 : i < pair ? 6 : 4));
}
const Pick = ({ name, legend, value, values, onPick, dot }: { name: string; legend: string; value: string; values: string[]; onPick: (v: string) => void; dot?: (v: string) => string | undefined }) => <fieldset className="seg"><legend className="sr">{legend}</legend>{values.map((v) => <label key={v}><input type="radio" name={name} value={v} checked={value === v} onChange={() => onPick(v)} /><span>{dot?.(v) ? <i style={{ background: dot(v) }} /> : null}{v}</span></label>)}</fieldset>;

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), { bags: every, known } = useCarry(), [view, setView] = useState('Closed'), [leather, setLeather] = useState('All');
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const all = found.products, made = [...new Set(all.flatMap(leathers))], only = made.includes(leather) ? leather : null, list = only ? all.filter((p) => leathers(p).includes(only)) : all, w = widths(list.length);
  const bags = every.filter((b) => all.some((p) => p.id === b.p.id)), swatch = (l: string) => all.map((p) => optionMeta<{ swatch: string }>(p, LEATHER, l).swatch).find(Boolean);
  return <section className="shelf"><div className="shelf-top"><h1>{found.collection.title}</h1>{found.collection.description ? <p>{found.collection.description}</p> : null}</div>
    <nav className="tabs" aria-label="Collections">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
    {bags.length > 1 ? <YourThings say={(things) => { const n = bags.filter((b) => ask(b.room, things, known).holds).length; return <><b>Your things: {things.map(lower).join(', ')}.</b> {n ? `${n} of ${bags.length} bags ${n === 1 ? 'holds' : 'hold'} all of it.` : 'No bag here holds all of it.'}</>; }} /> : null}
    {all.length ? <><div className="tools"><Pick name="view" legend="Show the pieces" value={view} values={['Closed', 'Packed']} onPick={setView} />{made.length > 1 ? <Pick name="leather" legend="Leather" value={only ?? 'All'} values={['All', ...made]} onPick={setLeather} dot={swatch} /> : null}<span className="soft" role="status">{list.length} {list.length === 1 ? 'piece' : 'pieces'}</span></div>
      <ul className="cards">{list.map((p, i) => <Card key={p.id} p={p} leather={only} packed={view === 'Packed'} eager={i < 2} sizes={`(max-width: 900px) ${list.length % 2 && !i ? 100 : 50}vw, ${Math.round((w[i]! / 12) * 100)}vw`} style={{ '--w': w[i] } as CSSProperties} />)}</ul></>
      : <div className="none"><p>Nothing here yet.</p><p><Link className="go" href="/">Back to the start</Link></p></div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug), asked = useQueryString().get('leather');
  const leather = p && asked && leathers(p).includes(asked) ? asked : null;
  return p ? <Detail key={`${p.id}${leather ?? ''}`} p={p} leather={leather} /> : <Missing waiting={!settled} />;
}
interface Marks { left?: number; right?: number; top?: number; bottom?: number; handle?: number }
/** The front picture with its sizes drawn beside it. The numbers come from the product's sizes, the places from "Where the measuring lines go". */
function Measured({ shot, marks: m, wide, high, handle }: { shot: Picture; marks: Marks; wide: number; high: number; handle: number | null }) {
  const side = { left: `${Math.min(92, m.right! + 4)}%` }, tight = m.right! > 76 ? ' tight' : '';
  return <div className={`measured${tight}`} dir="ltr"><img {...pictureProps(shot, { sizes: '(max-width: 900px) 100vw, 50vw' })} />
    <span className="across" style={{ left: `${m.left}%`, width: `${m.right! - m.left!}%`, top: `${m.bottom! + 3.4}%` }}><b>{wide} cm</b></span>
    <span className="up" style={{ ...side, top: `${m.top}%`, height: `${m.bottom! - m.top!}%` }}><b>{high} cm</b></span>
    {handle && m.handle ? <span className="up" style={{ ...side, top: `${m.handle}%`, height: `${m.top! - m.handle - 1.2}%` }}><b>{handle} cm</b></span> : null}</div>;
}
/** Whether a small piece goes into a bag: every side shorter, whichever way it is turned. */
const goesInto = (piece: Product, bag: Product) => { const sides = (x: Product) => ['wide', 'high', 'deep'].map((k) => num(x.attributes[k]) ?? 0).sort((a, b) => b - a), a = sides(piece), b = sides(bag); return a[0]! > 0 && a.every((s, i) => s < b[i]!); };
const LEFT = { in_stock: 'In stock', low_stock: 'Only a few left', sold_out: 'Sold out' };
function Detail({ p, leather }: { p: Product; leather: string | null }) {
  const { info, products, money } = useStore(), cart = useCart(), promises = useSection<Promises>('promises'), [button, passed] = usePassed<HTMLDivElement>();
  const choice = useVariant(p, { preselect: true, ...(leather ? { initial: { [LEATHER]: leather } } : {}) }), v = choice.variant, a = p.attributes;
  useHead({ title: p.seo.title ?? `${p.title}, ${p.subtitle ?? 'leather'} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const mine = choice.selection[LEATHER], [front, ...more] = choice.media, { shot: contents, inside, shown, insideShown } = contentsOf(p, mine), carried = picture(a.carried), detail = picture(a.detail), marks = (a.lines ?? {}) as Marks, usual = text(a.contentsIn);
  // The leather a picture shows, when it is not the chosen one.
  const differs = (is: string | null) => (is && mine && is !== mine ? is : null);
  const wide = num(v?.attributes.wide) ?? num(a.wide), high = num(v?.attributes.high) ?? num(a.high), drop = num(v?.attributes.strap) ?? num(a.handle), drawn = front && wide && high && [marks.left, marks.right, marks.top, marks.bottom].every((x) => typeof x === 'number');
  const views = [contents && { id: 'Contents', shot: contents }, front && { id: 'Front', shot: front }, ...more.map((shot, i) => ({ id: `Picture ${i + 2}`, shot })), inside && { id: 'Inside', shot: inside }, carried && { id: 'Carried', shot: carried }, drawn && { id: 'Sizes', shot: front }].filter((x): x is { id: string; shot: Picture } => Boolean(x));
  const [at, setAt] = useState(leather && differs(shown) ? 'Front' : 'Contents'), view = views.find((x) => x.id === at) ?? views[0], other = differs(view?.id === 'Contents' ? shown : view?.id === 'Inside' ? insideShown : view?.id === 'Carried' ? usual : null);
  /** A new leather keeps the picture that is open when it exists in that leather, else it shows its front. */
  const follow = (value: string) => { const next = contentsOf(p, value); if ((at === 'Contents' && next.shown !== value) || (at === 'Inside' && next.insideShown !== value) || !['Contents', 'Inside', 'Sizes'].includes(at)) setAt('Front'); };
  const open = info.acceptingOrders === 'open', gone = soldOut(p), buyable = open && Boolean(v && canBuy(v)), add = () => { if (v && canBuy(v)) cart.add(v.id); };
  const says = !open ? 'Orders are paused' : gone ? 'Sold out' : v && !canBuy(v) ? `Sold out in ${(mine ?? 'this choice').toLowerCase()}` : 'Add to basket';
  const { known, offered, smallest } = useCarry(), room = roomOf(p, v), list = (a.room as { thing: string; where?: string }[] | undefined) ?? [], out = room ? offered.filter((t) => !room.fits.includes(t)) : [], bigger = out.length > 3 ? smallest(out) : undefined;
  const facts = ([['Size', sizeOf(p, v)], [p.options.some((o) => o.name === 'Strap') ? 'Strap drop' : 'Handle drop', drop ? `${drop} cm` : null], ['Largest laptop', text(a.laptop)], ['Room', room ? `About ${litres(room.litres)}` : null], ['Weight when empty', num(a.empty) ? `${num(a.empty)} g` : null], ['Leather', text(a.leather)], ['Inside', text(a.lining)], ['Closes with', text(a.closes)], ['Care', promises.care ?? null]] as [string, string | null][]).filter((f): f is [string, string] => Boolean(f[1]));
  const small = products.filter((x) => x.id !== p.id && !soldOut(x)), others = small.filter((x) => x.productType !== p.productType), match = others.filter((x) => (p.productType === 'bag' ? goesInto(x, p) : goesInto(p, x))), matched = match.length > 2, related = (matched ? match : [...others, ...small.filter((x) => x.productType === p.productType)]).slice(0, 4);
  return <>
    <article className="buy">
      <div className="views">{view ? <figure className="view">{view.id === 'Sizes' ? <Measured shot={view.shot} marks={marks} wide={wide!} high={high!} handle={drop} /> : <img key={view.shot.url} {...pictureProps(view.shot, { sizes: '(max-width: 900px) 100vw, 50vw', eager: true })} />}{other ? <figcaption>Shown in {other.toLowerCase()}</figcaption> : null}</figure> : null}
        {views.length > 1 ? <div className="turns" role="group" aria-label="Pictures">{views.map((x) => <button key={x.id} type="button" aria-pressed={x === view} onClick={() => setAt(x.id)}>{x.id}</button>)}</div> : null}</div>
      <div className="panel"><div className={`named${p.title.length > 16 ? ' long' : ''}`}><h1>{p.title}</h1><p className="cost"><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} /></p><p className="soft">{[p.subtitle, sizeOf(p, v)].filter(Boolean).join(', ')}</p><p className="soft">{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} included` : ''}</p></div>
        {p.description ? <p className="about-it">{p.description}</p> : null}
        {room ? <YourThings say={(things) => { const said = ask(room, things, known), larger = said.crowded ? smallest(things) : undefined; return <><b>Your things: </b>{things.map((t, i) => <span key={t} className={room.fits.includes(t) ? 'has' : 'hasnt'}>{lower(t)} {room.fits.includes(t) ? 'yes' : 'no'}{i < things.length - 1 ? ', ' : '.'}</span>)}{said.crowded ? <span className="crowd"> {said.out.length ? 'The rest fits' : 'Each fits'}, but not all at once: together about {litres(said.need)}, and {p.title} takes {room.litres}.{larger ? ` ${larger.title} takes all of it.` : ' No single bag takes all of it.'}</span> : null}</>; }} /> : null}
        {p.options.map((o) => <fieldset key={o.name} className="opts"><legend>{o.name}</legend><div>{o.values.map((value) => { const state = choice.state(o.name, value), dot = optionMeta<{ swatch: string }>(p, o.name, value).swatch; return <label key={value} className={state}><input type="radio" name={o.name} value={value} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => { choice.select(o.name, value); if (o.name === LEATHER) follow(value); }} /><span>{dot ? <i style={{ background: dot }} /> : null}{value}{state === 'sold_out' ? <small> sold out</small> : null}</span></label>; })}</div></fieldset>)}
        <div ref={button}><button type="button" className="go" disabled={!buyable} onClick={add}>{says}</button></div>
        <ul className="sure"><li>{gone ? 'Sold out for now' : v ? LEFT[v.availability.status] : 'In stock'}</li>{promises.delivery ? <li><Link href="/delivery">{promises.delivery}</Link></li> : null}{promises.returns ? <li><Link href="/returns">{promises.returns}</Link></li> : null}</ul>
      </div>
    </article>
    {list.length || room ? <section className={`goes${inside ? ' has-picture' : ''}`}><h2>What goes in</h2>
      {list.length ? <dl className="table">{list.map((r) => <div key={r.thing}><dt>{r.thing}</dt><dd>{r.where}</dd></div>)}</dl> : null}
      {inside ? <Shown shot={inside} sizes="(max-width: 900px) 100vw, 50vw" leather={differs(insideShown)} /> : null}
      {room ? <ul className="ticks">{(out.length > 3 ? offered.filter((t) => room.fits.includes(t)) : offered).map((t) => { const yes = room.fits.includes(t), take = yes ? undefined : smallest([t]); return <li key={t} className={yes ? 'has' : 'hasnt'}><b>{t}</b> {yes ? <span className="sr">fits</span> : take && take.id !== p.id ? <>does not fit. <Link href={`/products/${take.slug}`}>{take.title}</Link> takes it.</> : 'does not fit'}</li>; })}{out.length > 3 ? <li className="hasnt"><b>No room for</b> {and(out.map(lower))}.{bigger ? <> <Link href={`/products/${bigger.slug}`}>{bigger.title}</Link> takes all of that.</> : null}</li> : null}<li className="together">Each on its own. Together, {p.title} takes about {litres(room.litres)}.</li></ul> : null}</section> : null}
    {detail ? <DetailBand title={text(a.detailTitle)} body={text(a.detailText)} shot={detail} leather={differs(usual)} /> : null}
    {facts.length ? <section className={`facts${carried ? ' has-picture' : ''}`}>{carried ? <Shown shot={carried} sizes="(max-width: 900px) 100vw, 50vw" leather={differs(usual)} /> : null}<div><h2>Made like this</h2><dl className="table">{facts.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl></div></section> : null}
    {related.length ? <section className="rest"><h2>{!matched ? 'Also in the shop' : p.productType === 'bag' ? 'Goes inside' : 'Goes into'}</h2><ul className={`cards${related.length === 3 ? '' : ' four'}`}>{related.map((x) => <Card key={x.id} p={x} sizes="(max-width: 900px) 50vw, 34vw" style={{ '--w': 4 } as CSSProperties} />)}</ul></section> : null}
    <div className={`bar${passed && buyable ? ' on' : ''}`} inert={!passed || !buyable}><span><b>{p.title} <span className="price">{choice.price === null ? '' : round(money(choice.price))}</span></b><span className="soft">{v ? choiceText(v) : ''}</span></span><button type="button" className="go" onClick={add}>Add</button></div>
  </>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <section className="plain"><h1>{waiting ? 'One moment' : 'Nothing in this pocket'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>This page has moved, or it never existed.</p><p><Link className="go" href="/collections/all">See all pieces</Link></p></>}</div></section>;
}
