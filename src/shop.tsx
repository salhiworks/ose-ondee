// Collections and products.
import { useState } from 'react';
import { Link, canBuy, pictureProps, productJsonLd, useCart, useHead, useSection, useStore, useVariant, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product } from '@profitstudio/online-store-engine';
import { Card, Price, firstOf, picture, round, sizeText, soldOut, text, usePassed, vars } from './parts.tsx';
import { stack, widthOf } from './type.ts';

/** How many places the last picture takes so that the grid ends in a full row. */
const rest = (n: number, columns: number, bigTakes: number) => { const taken = n > 3 ? n - 1 + bigTakes : n; return (columns - (taken % columns)) % columns; };

export function Collection({ slug }: { slug: string }) {
  const { collection, collections, info, settled } = useStore(), found = collection(slug), [sort, setSort] = useState('');
  useHead({ title: found ? `${found.collection.title} | ${info.storeName}` : 'Not found', description: found?.collection.description ?? null, noindex: !found, image: found?.products[0]?.media[0]?.url ?? null });
  if (!found) return <Missing waiting={!settled} />;
  const price = (p: Product) => firstOf(p)?.price ?? 0, n = found.products.length, list = sort ? [...found.products].sort((a, b) => (price(a) - price(b)) * (sort === 'low' ? 1 : -1)) : found.products;
  const filler = n ? picture(found.collection.attributes?.picture) : null, wide = rest(n, 4, 4), mid = rest(n, 3, 4), small = rest(n, 2, 2);
  return <section className="sh"><h1 style={vars({ '--em': widthOf(found.collection.title) })}>{found.collection.title}</h1>{found.collection.description ? <p className="lead">{found.collection.description}</p> : null}
    <div className="chips"><nav aria-label="Categories">{collections.map((c) => <Link key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === slug ? 'page' : undefined}>{c.title}</Link>)}</nav>
      <span className="count">{n} {n === 1 ? 'product' : 'products'}</span>{n > 3 ? <label><span className="sr">Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="">Featured</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option></select></label> : null}</div>
    {n ? <ul className="grid g4">{list.map((p, i) => <Card key={p.id} p={p} big={i === 0 && n > 3} eager={i < 3} />)}{filler ? <li className={`fill w${wide} m${mid} s${small}`}><figure><img {...pictureProps(filler, { sizes: '(max-width: 860px) 100vw, 50vw' })} /></figure></li> : null}</ul>
      : <div className="em"><p>Nothing here yet.</p><Link className="go" href="/">Back to the start</Link></div>}</section>;
}

export function ProductPage({ slug }: { slug: string }) {
  const { product, settled } = useStore(), p = product(slug);
  return p ? <Detail key={p.id} p={p} /> : <Missing waiting={!settled} />;
}
const LEFT = { in_stock: 'In stock', low_stock: 'Only a few left', sold_out: 'Sold out' };
function Detail({ p }: { p: Product }) {
  const { info, products, money } = useStore(), cart = useCart(), back = useSection<{ picture: Picture }>('backdrop').picture;
  const promises = useSection<{ delivery?: string; returns?: string }>('promises'), choice = useVariant(p, { preselect: p.options.map((o) => o.name) }), [button, passed] = usePassed<HTMLDivElement>();
  useHead({ title: p.seo.title ?? `${p.title} | ${info.storeName}`, description: p.seo.description ?? p.description, image: p.media[0]?.url ?? null, jsonLd: productJsonLd(p, { url: `/products/${p.slug}`, currency: info.currency!, brand: info.storeName }) });
  const open = info.acceptingOrders === 'open', v = choice.variant, gone = soldOut(p), buyable = open && Boolean(v && canBuy(v));
  const words = !open ? 'Orders are paused' : gone ? 'Sold out' : v && !canBuy(v) ? 'This size is sold out' : 'Add to bag', add = () => { if (v && canBuy(v)) cart.add(v.id); };
  const alone = picture(p.attributes.alone), [first, ...others] = choice.media, shots = alone ? others : others.slice(0, 4), shape = String(p.attributes.shape ?? 'Tall').toLowerCase();
  const name = stack(p.title, shape === 'wide' ? 28 : 41, 27), size = sizeText(v), amount = typeof v?.attributes.amount === 'number' && v.attributes.amount > 0 ? v.attributes.amount : null;
  const facts = [['Smells like', text(p.attributes.smell)], ['Use it', text(p.attributes.use)], ['Made with', text(p.attributes.made)]].filter((f): f is [string, string] => Boolean(f[1])), full = text(p.attributes.ingredients);
  const mine = new Set(p.collections.filter((c) => c.slug !== 'all').map((c) => c.slug)), near = (x: Product) => Number(x.collections.some((c) => mine.has(c.slug)));
  const related = products.filter((x) => x.id !== p.id && !soldOut(x)).sort((a, b) => near(b) - near(a)).slice(0, 4);
  return <>
    <article className={`stage ${alone ? shape : 'flat'}`} style={vars({ '--em': name.em, '--lines': name.lines.length })}>
      {alone ? <img className="back" {...pictureProps({ ...back, alt: '' }, { sizes: 'max(100vw, 172vh)', eager: true })} /> : null}
      <h1>{name.lines.map((l, i) => <span key={i}>{l}{i < name.lines.length - 1 ? ' ' : ''}</span>)}</h1>
      {alone ? <img className="pk" {...pictureProps({ ...alone, alt: `${p.title}${size ? `, ${size}` : ''}` }, { sizes: '(max-width: 860px) 124vw, 100vh', eager: true })} /> : first ? <img className="side" {...pictureProps(first, { sizes: '(max-width: 860px) 100vw, 55vw', eager: true })} /> : null}
      <div className="buy"><div className="pr"><Price price={choice.price} compareAt={choice.compareAt} from={choice.varies} /><small>{amount && v ? <span className="price">{money(Math.round((v.price * 100) / amount))} / 100 {String(v.attributes.measure ?? 'ml')}</span> : size && p.options.length ? size : p.subtitle}</small></div>
        {p.description ? <p>{p.description}</p> : null}
        {p.options.map((o) => <fieldset key={o.name} className={`opts${o.values.length > 3 ? ' many' : ''}`}><legend className="sr">{o.name}</legend>{o.values.map((value) => { const state = choice.state(o.name, value); return <label key={value} className={state}><input type="radio" name={o.name} value={value} checked={choice.selection[o.name] === value} disabled={state === 'missing'} onChange={() => choice.select(o.name, value)} /><span>{value}{state === 'sold_out' ? <span className="sr"> (sold out)</span> : null}</span></label>; })}</fieldset>)}
        {!p.options.length && size ? <p className="only">{size}</p> : null}
        <div ref={button}><button type="button" className="go" disabled={!buyable} onClick={add}>{words}</button></div>
        <ul className="promises"><li className={v && v.availability.status !== 'in_stock' ? 'few' : ''}>{gone ? 'Sold out' : v ? LEFT[v.availability.status] : 'In stock'}</li>{promises.delivery ? <li><Link href="/delivery">{promises.delivery}</Link></li> : null}{promises.returns ? <li><Link href="/returns">{promises.returns}</Link></li> : null}</ul>
      </div>
    </article>
    {facts.length ? <section className="facts">{facts.map(([k, x]) => <div key={k}><h2>{k}</h2><p>{x}</p></div>)}</section> : null}
    {shots.length ? <section className={`shots n${Math.min(3, shots.length)}`} aria-label={`More pictures of ${p.title}`}>{shots.map((s) => <img key={s.url} {...pictureProps(s, { sizes: '(max-width: 860px) 100vw, 55vw' })} />)}</section> : null}
    {full ? <section className="know"><details><summary>Every ingredient</summary><p>{full}</p></details></section> : null}
    {related.length ? <section className="sec"><div className="hd"><h2>Take one more</h2></div><ul className="grid four">{related.map((x) => <Card key={x.id} p={x} />)}</ul></section> : null}
    <div className={`bar${passed && buyable ? ' on' : ''}`} inert={!passed || !buyable}><span><b>{p.title}</b><span>{v?.options.length ? `${v.options.join(', ')}, ` : ''}<span className="price">{choice.price === null ? '' : round(money(choice.price))}</span></span></span><button type="button" className="go" onClick={add}>Add</button></div>
  </>;
}
export function Missing({ waiting = false }: { waiting?: boolean }) {
  useHead({ title: 'Page not found', noindex: true });
  return <section className="plain"><h1>{waiting ? 'One moment' : 'Washed away'}</h1><div className="read">{waiting ? <p>Looking for it.</p> : <><p>This page is gone, or it never was here.</p><p><Link className="go" href="/collections/all">See everything</Link></p></>}</div></section>;
}
