import { Link, pictureCopies, pictureProps, sectionProps, useHead, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import { Card, QuickAdd, RichText, Price, firstOf, picture, round, soldOut, vars, type LinkValue, type Rich } from './parts.tsx';
import { widthOf } from './type.ts';

export function Home() {
  const { info } = useStore(), o = useSection<{ line: string; picture: Picture }>('opening');
  useHead({ title: `${info.storeName}: ${o.line.charAt(0).toLowerCase()}${o.line.slice(1).replace(/\.$/, '')}`, description: o.line, image: o.picture.url });
  return <><Opening /><Fresh /><Say /><Pair /><More /></>;
}

const set = (p: Picture) => pictureCopies(p.url).map((c) => `${c.url} ${c.width}w`).join(', ') || p.url;
/** The photograph, the shop's name over it, and the products once more in front of the name. */
function Opening() {
  const { info } = useStore(), s = useSection<{ line: string; action?: LinkValue; picture: Picture; front?: Picture; tall?: Picture; tallFront?: Picture }>('opening');
  const layer = (wide: Picture, tall: Picture | undefined, main: boolean) => <picture>{tall ? <source media="(max-width: 620px)" srcSet={set(tall)} sizes="100vw" /> : null}<img {...pictureProps(main ? wide : { ...wide, alt: '' }, { sizes: 'max(100vw, 175vh)', eager: true })} /></picture>;
  return <section className={`hero${s.tall ? ' has-tall' : ''}`} {...sectionProps('opening')} style={vars({ '--em': widthOf(info.storeName, 0.055) })}>
    {layer(s.picture, s.tall, true)}<h1 className="wm">{info.storeName}</h1>{s.front && (!s.tall || s.tallFront) ? layer(s.front, s.tallFront, false) : null}
    <div className="c"><p>{s.line}</p>{s.action ? <Link className="go lt" href={s.action.href}>{s.action.label ?? 'Shop all'}</Link> : null}</div></section>;
}
function Fresh() {
  const { product } = useStore(), s = useSection<{ title: string; action?: LinkValue; products: string[] }>('fresh'), list = s.products.flatMap((x) => product(x) ?? []);
  if (!list.length) return null;
  return <section className="sec" {...sectionProps('fresh')}><div className="hd"><h2>{s.title}</h2>{s.action ? <Link href={s.action.href}>{s.action.label ?? 'Shop all'}</Link> : null}</div><ul className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</ul></section>;
}
function Say() {
  const s = useSection<{ title: string; body?: string; picture?: Picture }>('say'), longest = Math.max(...s.title.split(/\s+/).map((w) => widthOf(w, 0.036)));
  return <section className="duo" {...sectionProps('say')}>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 860px) 100vw, 50vw' })} /> : null}<div className="words" style={vars({ '--em': Math.max(longest, s.title.length > 34 ? 6 : 3.3) })}><h2>{s.title}</h2>{s.body ? <p>{s.body}</p> : null}</div></section>;
}
function Pair() {
  const { product, money } = useStore(), s = useSection<{ title: string; body?: string; product: string }>('pair'), back = useSection<{ picture: Picture }>('backdrop').picture, p = product(s.product);
  if (!p) return null;
  const alone = picture(p.attributes.alone), v = firstOf(p), shot = p.media[0];
  return <section className={`pair${alone ? '' : ' flat'}`} {...sectionProps('pair')}>
    {alone ? <><img className="back" {...pictureProps({ ...back, alt: '' }, { sizes: '100vw' })} /><img className="front" {...pictureProps({ ...alone, alt: p.title }, { sizes: '(max-width: 860px) 130vw, 90vh' })} /></> : shot ? <img className="side" {...pictureProps(shot, { sizes: '(max-width: 860px) 100vw, 50vw' })} /> : null}
    <div className="c"><h2>{s.title}</h2><div>{s.body ? <p>{s.body}</p> : null}{v && !soldOut(p) ? <QuickAdd p={p} className="go lt">Add {p.title.charAt(0).toLowerCase()}{p.title.slice(1)}, <span className="price">{round(money(v.price))}</span></QuickAdd> : <Link className="go lt" href={`/products/${p.slug}`}>{p.title}{v ? <>, <Price price={v.price} /></> : null}</Link>}</div></div></section>;
}
function More() {
  const s = useSection<{ title: string; action?: LinkValue; picture?: Picture }>('more');
  return <section className="wide" {...sectionProps('more')}>{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 860px) 180vw, 100vw' })} /> : null}<div className="c"><h2>{s.title}</h2>{s.action ? <Link className="go" href={s.action.href}>{s.action.label ?? 'See more'}</Link> : null}</div></section>;
}

export function About() {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich; picture?: Picture }>('about');
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[0]?.map((x) => x.text).join('') ?? s.title, image: s.picture?.url ?? null });
  return <article className="about" {...sectionProps('about')}><h1>{s.title}</h1><div className="about-in">{s.picture ? <img {...pictureProps(s.picture, { sizes: '(max-width: 860px) 100vw, 45vw', eager: true })} /> : null}<div className="read"><RichText value={s.body ?? []} /><p><Link className="go" href="/collections/all">See everything</Link></p></div></div></article>;
}
