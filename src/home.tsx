import { Link, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import { Picker } from './carry.tsx';
import { Card, Price, RichText, firstOf, picture, type Rich } from './parts.tsx';

interface Word { text: string; x: number; y: number }
const Words = ({ list, className }: { list?: Word[] | undefined; className: string }) => <>{list?.map((w) => <span key={w.text} className={`word ${className}`} style={{ left: `${w.x}%`, top: `${w.y}%` }}>{w.text}</span>)}</>;

function Opening() {
  const s = useSection<{ title: string; body?: string; product: string; picture: Picture; words?: Word[]; tall?: Picture; tallWords?: Word[] }>('opening'), { product } = useStore(), p = product(s.product), tall = picture(s.tall);
  const small = tall ? pictureProps(tall, { sizes: '100vw' }) : null;
  return <section className={`open${tall ? ' has-tall' : ''}`} {...sectionProps('opening')}>
    <h1>{s.title}</h1>
    {/* Left to right in every language: the words belong to places in the picture. */}
    <div className="scene" dir="ltr"><picture>{small ? <source media="(max-width: 900px)" srcSet={small.srcSet ?? small.src} sizes="100vw" /> : null}<img {...pictureProps(s.picture, { sizes: '100vw', eager: true })} /></picture><Words list={s.words} className="w" /><Words list={s.tallWords} className="t" /></div>
    <div className="open-buy">{s.body ? <p>{s.body}</p> : null}{p ? <Link className="go" href={`/products/${p.slug}`}><span>{p.title}, {p.subtitle?.toLowerCase()}</span> <Price price={firstOf(p)?.price ?? null} /></Link> : <Link className="go" href="/collections/all">See all pieces</Link>}</div>
  </section>;
}
function PackedOne() {
  const s = useSection<{ title: string; picture?: Picture; product: string; list?: { thing: string; note?: string }[] }>('packed'), { product } = useStore(), p = product(s.product);
  if (!p || !s.picture) return null;
  return <section className="look" {...sectionProps('packed')}><img {...pictureProps(s.picture, { sizes: '(max-width: 900px) 100vw, 50vw' })} /><div><h2>{s.title}</h2><dl className="table">{s.list?.map((x) => <div key={x.thing}><dt>{x.thing}</dt><dd>{x.note}</dd></div>)}</dl><p><Link className="line-go" href={`/products/${p.slug}`}>See {p.title}</Link></p></div></section>;
}
export function DetailBand({ title, body, shot, leather }: { title?: string | null; body?: string | null; shot: Picture; leather?: string | null }) {
  return <div className="detail"><img {...pictureProps(shot, { sizes: '(max-width: 900px) 150vw, 100vw' })} />{leather ? <span className="which">Shown in {leather.toLowerCase()}</span> : null}<div>{title ? <h2>{title}</h2> : null}{body ? <p>{body}</p> : null}</div></div>;
}
function Worn() {
  const s = useSection<{ title: string; looks: { product: string; how: string }[] }>('worn'), { product } = useStore();
  const looks = s.looks.flatMap((l) => { const p = product(l.product), shot = p && picture(p.attributes.carried); return p && shot ? [{ p, shot, how: l.how }] : []; });
  return looks.length ? <section className="worn" {...sectionProps('worn')}><h2>{s.title}</h2><ul className={`w${looks.length}`}>{looks.map(({ p, shot, how }) => <li key={p.id}><Link href={`/products/${p.slug}`}><img {...pictureProps(shot, { sizes: '(max-width: 900px) 60vw, 24vw' })} /><b>{how}</b><span>{p.title}, <Price price={firstOf(p)?.price ?? null} /></span></Link></li>)}</ul></section> : null;
}
function Pockets() {
  const s = useSection<{ title: string; picture?: Picture; pieces?: { product: string; x: number; y: number }[] }>('pockets'), { product } = useStore();
  const pieces = (s.pieces ?? []).flatMap((x) => { const p = product(x.product); return p ? [{ ...x, p }] : []; });
  if (!s.picture || !pieces.length) return null;
  return <section className="pockets" {...sectionProps('pockets')}><h2>{s.title}</h2><div className="scene" dir="ltr"><img {...pictureProps(s.picture, { sizes: '100vw' })} /><ul>{pieces.map(({ p, x, y }) => <li key={p.id} style={{ left: `${x}%`, top: `${y}%` }}><Link href={`/products/${p.slug}`}><b>{p.title}</b><span>{p.subtitle}, <Price price={firstOf(p)?.price ?? null} /></span></Link></li>)}</ul></div></section>;
}
export function Home() {
  const { info, products } = useStore(), open = useSection<{ title: string; body?: string; picture: Picture }>('opening'), d = useSection<{ title: string; body?: string; picture?: Picture }>('detail');
  useHead({ title: `${info.storeName} | Leather bags, shown with what goes in them`, description: open.body ?? open.title, image: open.picture.url });
  return <><Opening /><Picker /><PackedOne />
    {d.picture ? <section {...sectionProps('detail')}><DetailBand title={d.title} body={d.body ?? null} shot={d.picture} /></section> : null}
    <Worn /><Pockets />{products.length ? null : <section className="none"><h2>The shelf is empty today</h2><p>New pieces are on their way. Write to us and we tell you when.</p></section>}</>;
}
export function About() {
  const { info, products } = useStore(), s = useSection<{ title: string; picture?: Picture; body: Rich }>('about');
  useHead({ title: `About | ${info.storeName}`, description: s.body[0]?.map((x) => x.text).join('') ?? s.title });
  return <article {...sectionProps('about')}>{s.picture ? <img className="wide" {...pictureProps(s.picture, { sizes: '100vw', eager: true })} /> : null}<div className="plain"><h1>{s.title}</h1><div className="read"><RichText value={s.body} /></div></div>
    {products.length ? <section className="rest"><h2>Start with one</h2><ul className="cards four">{products.slice(0, 4).map((p) => <Card key={p.id} p={p} />)}</ul></section> : null}</article>;
}
