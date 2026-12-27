import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, optionMeta, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { fitLine, useCarry } from './carry.tsx';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
export const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
export const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);

export const LEATHER = 'Leather';
export const soldOut = (p: Product) => !p.variants.some(canBuy);
/** What a card shows: the first choice that can be bought. */
export const firstOf = (p: Product): Variant | undefined => p.variants.find(canBuy) ?? p.variants[0];
export const leathers = (p: Product) => p.options.find((o) => o.name === LEATHER)?.values ?? [];
export const frontOf = (p: Product, leather?: string | null) => (leather && p.media.find((m) => m.option?.name === LEATHER && m.option.value === leather)) || p.media[0];
/** The bag with its things, in this leather when that picture exists, else in the leather the owner chose for it. */
export function contentsOf(p: Product, leather?: string | null): { shot: Picture | null; inside: Picture | null; shown: string | null; insideShown: string | null } {
  const own = leather ? optionMeta<{ contents: unknown; inside: unknown }>(p, LEATHER, leather) : {}, shot = picture(own.contents), inside = picture(own.inside), other = text(p.attributes.contentsIn);
  return { shot: shot ?? picture(p.attributes.contents), inside: inside ?? picture(p.attributes.inside), shown: shot ? leather! : other, insideShown: inside ? leather! : other };
}
/** A picture that says so when it shows another leather than the chosen one. */
export const Shown = ({ shot, sizes, leather }: { shot: Picture; sizes: string; leather: string | null }) => <figure className="shown"><img {...pictureProps(shot, { sizes })} />{leather ? <figcaption>Shown in {leather.toLowerCase()}</figcaption> : null}</figure>;
export const choiceText = (v: Variant) => v.options.join(', ');
/** "36 × 27 × 14 cm" */
export function sizeOf(p: Product, v?: Variant | null): string | null {
  const [w, h, d] = ['wide', 'high', 'deep'].map((k) => num(v?.attributes[k]) ?? num(p.attributes[k]));
  return w && h ? `${[w, h, d].filter(Boolean).join('\u00a0×\u00a0')}\u00a0cm` : null;
}
/** €240 rather than €240.00 where there are no cents. The basket and the checkout keep them. */
export const round = (amount: string) => amount.replace(/[.,]0{2,3}(?=\D*$)/, '');
export function Price({ price, compareAt, from }: { price: number | null; compareAt?: number | null; from?: boolean }) {
  const { money } = useStore();
  return <span className="price">{from ? 'from ' : ''}{price === null ? '' : round(money(price))}{compareAt && price !== null && compareAt > price ? <> <s><span className="sr">instead of </span>{round(money(compareAt))}</s></> : null}</span>;
}
/** Tells whether the shopper has scrolled past an element. */
export function usePassed<T extends HTMLElement>() {
  const ref = useRef<T>(null), [passed, setPassed] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return; const o = new IntersectionObserver(([e]) => setPassed(!e!.isIntersecting && e!.boundingClientRect.top < 0)); o.observe(el); return () => o.disconnect(); }, []);
  return [ref, passed] as const;
}
export const Dots = ({ p }: { p: Product }) => { const all = leathers(p); return all.length ? <span className="dots"><span className="sr">In {all.join(', ')}</span>{all.map((l) => <i key={l} aria-hidden="true" style={{ background: optionMeta<{ swatch: string }>(p, LEATHER, l).swatch ?? 'currentColor' }} />)}</span> : null; };

/** One piece in a list. `packed` shows it with what goes in; the other picture answers the pointer. */
export function Card({ p, leather, packed, eager, sizes = '(max-width: 900px) 50vw, 34vw', style }: { p: Product; leather?: string | null; packed?: boolean; eager?: boolean; sizes?: string; style?: CSSProperties }) {
  const { ticked: things, known } = useCarry(), front = frontOf(p, leather), { shot: inside, shown } = contentsOf(p, leather), shot = packed && inside ? inside : front, other = packed ? front : inside, gone = soldOut(p), v = firstOf(p);
  const says = fitLine(p, things, known), differs = packed && inside && shown && shown !== (leather ?? leathers(p)[0]);
  const many = new Set(p.variants.map((x) => x.price)).size > 1;
  return <li className="card" style={style}><Link href={`/products/${p.slug}${leather ? `?leather=${encodeURIComponent(leather)}` : ''}`}>
    <figure>{shot ? <img {...pictureProps({ ...shot, alt: '' }, { sizes, eager: Boolean(eager) })} /> : null}{other && other !== shot ? <img className="turn" {...pictureProps({ ...other, alt: '' }, { sizes })} /> : null}{gone ? <span className="gone">Sold out</span> : null}</figure>
    <span className="cap"><b><span>{p.title}</span>{v ? <Price price={v.price} compareAt={v.compareAt} from={many} /> : null}</b><span className="sub"><span>{p.subtitle}{differs ? `, shown in ${shown.toLowerCase()}` : ''}</span><Dots p={p} /></span><span className="fit">{says ?? sizeOf(p) ?? '\u00a0'}</span></span></Link></li>;
}

export function Header({ onBasket }: { onBasket: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a>
    <header className="top" {...sectionProps('header')}>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      {mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner's side</a> : null}
      <button type="button" className="m" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <a className="to-basket" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBasket(); } }}>Basket <span>{n}<i className="sr"> {n === 1 ? 'piece' : 'pieces'}</i></span></a>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div>
      <button type="button" className="quiet" onClick={close}>Close</button>
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/delivery" onClick={close}>Delivery</Link><Link href="/returns" onClick={close}>Returns</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner's side</a> : null}</p>
    </div></dialog>
  </>;
}
export interface Promises { delivery?: string; returns?: string; care?: string }
export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer'), say = useSection<Promises>('promises');
  return <footer className="foot" {...sectionProps('footer')}>
    <dl>{([['Delivery', say.delivery, '/delivery'], ['Returns', say.returns, '/returns'], ['Leather', say.care, '/care']] as const).map(([k, v, to]) => v ? <div key={k}><dt><Link href={to}>{k}</Link></dt><dd>{v}</dd></div> : null)}</dl>
    <div className="f"><p className={`wm${/\S{13,}/.test(info.storeName) ? ' long-word' : ''}`}>{info.storeName}<span>{line}</span></p>
      <nav aria-label="Shop">{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><Link href="/about">About</Link><Link href="/care">Leather care</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></nav>
      <address>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{info.pickup.address}</span> : null}</address></div>
    {mode === 'demo' ? <p className="fine">{info.storeName} is made up for a demo. The pictures are generated and nothing is for sale.</p> : null}
  </footer>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <article className="plain" {...sectionProps(id)}><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div></article>;
}

export function Lines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="lines">{cart.lines.map((l) => { const leather = l.product.options.findIndex((o) => o.name === LEATHER), shot = frontOf(l.product, l.variant.options[leather]), name = l.product.title; return <li key={l.variantId}>
    {shot ? <Link href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '160px' })} loading="eager" /></Link> : <span />}
    <div><p className="l-top"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></p>{l.variant.options.length ? <p className="soft">{choiceText(l.variant)}</p> : null}
      <p className="l-do"><span className="count"><button type="button" aria-label={`One less ${name}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${name}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {name}</span></button></p>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
export function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function Sum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? null : free - cart.subtotal;
  return <div className="sum"><p className="total"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p className="soft">{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{left === null ? 'Delivery is added at the checkout.' : left <= 0 ? 'Delivery is free.' : <><span className="price">{round(money(left))}</span> more and delivery is free.</>}</p>{children}</div>;
}
/** One small piece that goes inside: the cheapest that is not in the basket yet. */
function OneMore() {
  const cart = useCart(), { products, info } = useStore();
  const p = products.filter((x) => !soldOut(x) && x.media[0] && x.productType !== 'bag' && !cart.lines.some((l) => l.product.id === x.id)).sort((a, b) => firstOf(a)!.price - firstOf(b)!.price)[0], v = p && firstOf(p);
  if (!p || !v || cart.lines.length > 2 || info.acceptingOrders !== 'open') return null;
  return <div className="more"><img {...pictureProps({ ...p.media[0]!, alt: '' }, { sizes: '72px' })} /><p><b>{p.title}</b><span>{p.subtitle}, <Price price={v.price} /></span></p><button type="button" className="line-go" onClick={() => cart.add(v.id)}>Add<span className="sr"> {p.title}, {choiceText(v)}</span></button></div>;
}
export function Basket({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="side" aria-labelledby="basket-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div>
    <div className="side-top"><h2 id="basket-title">Your basket</h2><button type="button" className="quiet" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="side-mid"><Lines onLeave={onClose} /><OneMore /></div><Sum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></Sum></>
      : <div className="side-mid"><p className="soft">Nothing in it yet.</p><p><Link className="go" href="/collections/all" onClick={onClose}>See all pieces</Link></p></div>}
  </div></dialog>;
}
