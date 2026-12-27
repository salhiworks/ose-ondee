import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, canBuy, navigate, pictureProps, sectionProps, useCart, useHead, usePath, useSection, useStore, type Picture } from '@profitstudio/online-store-engine/react';
import type { Product, Variant } from '@profitstudio/online-store-engine';
import { widthOf } from './type.ts';

export type Rich = { text: string; bold?: boolean; italic?: boolean; href?: string }[][];
export const RichText = ({ value }: { value: Rich }) => <>{value.map((spans, i) => <p key={i}>{spans.map((s, k) => {
  let node: ReactNode = s.text; if (s.bold) node = <strong>{node}</strong>; if (s.italic) node = <em>{node}</em>;
  return s.href ? <Link key={k} href={s.href}>{node}</Link> : <span key={k}>{node}</span>;
})}</p>)}</>;
export interface LinkValue { href: string; label?: string }
export const vars = (o: Record<string, string | number>) => o as CSSProperties;
export const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
export const picture = (v: unknown): Picture | null => (typeof v === 'object' && v !== null && typeof (v as Picture).url === 'string' ? (v as Picture) : null);

export const soldOut = (p: Product) => !p.variants.some(canBuy);
/** What a card shows and adds: the first choice that can be bought. */
export const firstOf = (p: Product): Variant | undefined => p.variants.find(canBuy) ?? p.variants[0];
/** "500 ml": the chosen size, or the contents of a product without choices. */
export const sizeText = (v: Variant | null | undefined): string | null => (!v ? null : v.options.length ? v.options.join(', ') : typeof v.attributes.amount === 'number' ? `${v.attributes.amount} ${v.attributes.measure ?? 'ml'}` : null);

/** €24 rather than €24.00 where there are no cents. The bag and the checkout keep them. */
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

let quiet = false;
/** True once after an add that should not open the bag. */
export const takeQuiet = () => { const was = quiet; quiet = false; return was; };
/** The round button on a card: adds one and shows a tick. */
export function QuickAdd({ p, children, className = 'q' }: { p: Product; children?: ReactNode; className?: string }) {
  const cart = useCart(), { info } = useStore(), [done, setDone] = useState(false), v = p.variants.find(canBuy), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!v || info.acceptingOrders !== 'open') return null;
  const size = p.options.length ? `, ${v.options.join(', ')},` : '';
  return <><button type="button" className={`${className}${done ? ' done' : ''}`} aria-label={children ? undefined : `Add ${p.title}${size} to bag`} onClick={() => { quiet = true; cart.add(v.id); setDone(true); clearTimeout(timer.current); timer.current = setTimeout(() => setDone(false), 1600); }}>{children ? (done ? 'In your bag' : children) : null}</button><span className="sr" role="status">{done ? `${p.title} is in your bag` : ''}</span></>;
}

export function Card({ p, big, eager, sizes = '(max-width: 860px) 50vw, (max-width: 1100px) 33vw, 25vw' }: { p: Product; big?: boolean; eager?: boolean; sizes?: string }) {
  const v = firstOf(p), shot = p.media[0], gone = soldOut(p), size = sizeText(v), note = [p.subtitle, size].filter(Boolean).join(', ');
  return <li className={`card${big ? ' big' : ''}`}>
    <figure>{shot ? <Link href={`/products/${p.slug}`} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: big ? '(max-width: 860px) 100vw, 50vw' : sizes, eager: Boolean(eager) })} /></Link> : null}{gone ? <span className="gone">Sold out</span> : <QuickAdd p={p} />}</figure>
    <Link href={`/products/${p.slug}`} className="card-text"><span className="t"><b>{p.title}</b>{v ? <Price price={v.price} compareAt={v.compareAt} /> : null}</span>{note ? <span className="s">{note}</span> : null}</Link></li>;
}

export function Header({ onBag }: { onBag: () => void }) {
  const { info, mode } = useStore(), cart = useCart(), path = usePath(), { links } = useSection<{ links: { href: string; label: string }[] }>('header'), n = cart.ready ? cart.count : 0;
  const menu = useRef<HTMLDialogElement>(null), close = () => menu.current?.close();
  useEffect(() => { menu.current?.close(); }, [path]);
  const items = links.map((l) => <Link key={l.href} href={l.href} aria-current={path === l.href ? 'page' : undefined} onClick={close}>{l.label}</Link>);
  return <>
    <a className="skip" href="#main">Skip to the page</a>
    <header className="top" {...sectionProps('header')}>
      <button type="button" className="m" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>Menu</button>
      <Link href="/" className={`wm${info.storeName.length > 14 ? ' long' : info.storeName.length > 7 ? ' mid' : ''}`} aria-label={`${info.storeName}, home`}>{info.storeName}</Link>
      <nav aria-label="Main">{items}</nav>
      {mode === 'demo' ? <a className="owner" href="/admin/">Demo: owner's side</a> : null}
      <a className="bagb" href="/cart" onClick={(e) => { if (path !== '/cart' && path !== '/checkout' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); onBag(); } }}>Bag<b key={n}>{n}<i className="sr"> {n === 1 ? 'item' : 'items'}</i></b></a>
    </header>
    <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === menu.current) close(); }}><div>
      <button type="button" className="x" onClick={close}>Close</button>
      <nav aria-label="Menu">{items}</nav>
      <p><Link href="/about" onClick={close}>About</Link><Link href="/delivery" onClick={close}>Delivery</Link><Link href="/returns" onClick={close}>Returns</Link>{mode === 'demo' ? <a href="/admin/">Demo: owner's side</a> : null}</p>
    </div></dialog>
  </>;
}

export function Footer() {
  const { info, mode, collections } = useStore(), { line } = useSection<{ line?: string }>('footer');
  return <footer className="foot" {...sectionProps('footer')}>
    <div className="f">
      <p className="foot-line">{line ?? info.storeName}</p>
      <nav aria-label="Shop"><b>Shop</b>{collections.slice(0, 6).map((c) => <Link key={c.slug} href={`/collections/${c.slug}`}>{c.title}</Link>)}</nav>
      <nav aria-label="Help"><b>Help</b><Link href="/delivery">Delivery</Link><Link href="/returns">Returns</Link><Link href="/about">About us</Link></nav>
      <address><b>Write to us</b>{info.contactEmail ? <a href={`mailto:${info.contactEmail}`}>{info.contactEmail}</a> : null}{info.contactPhone ? <a href={`tel:${info.contactPhone}`}>{info.contactPhone}</a> : null}{info.pickup?.address ? <span>{info.pickup.address}</span> : null}</address>
    </div>
    <p className="legal"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>{mode === 'demo' ? <span>This is a demo shop. The brand is made up and nothing is for sale.</span> : null}</p>
    <p className="wm" aria-hidden="true" style={vars({ '--em': widthOf(info.storeName, 0.06) })}><span>{info.storeName}</span></p>
  </footer>;
}
export function Plain({ id }: { id: string }) {
  const { info } = useStore(), s = useSection<{ title: string; body: Rich }>(id);
  useHead({ title: `${s.title} | ${info.storeName}`, description: s.body?.[1]?.map((x) => x.text).join('') ?? s.title });
  return <article className="plain" {...sectionProps(id)}><h1>{s.title}</h1><div className="read"><RichText value={s.body ?? []} /></div></article>;
}

export function BagLines({ onLeave }: { onLeave?: () => void }) {
  const cart = useCart(), { money } = useStore();
  return <ul className="ls">{cart.lines.map((l) => { const shot = l.product.media[0], name = l.product.title, size = sizeText(l.variant); return <li key={l.variantId} className="li">
    {shot ? <Link className="thumb" href={`/products/${l.product.slug}`} onClick={onLeave} tabIndex={-1} aria-hidden="true"><img {...pictureProps({ ...shot, alt: '' }, { sizes: '120px' })} loading="eager" /></Link> : <span />}
    <div className="n"><div className="n-top"><Link href={`/products/${l.product.slug}`} onClick={onLeave}>{name}</Link><span className="price">{money(l.amount)}</span></div>{size ? <span>{size}</span> : null}
      <div className="n-do"><span className="st"><button type="button" aria-label={`One less ${name}`} onClick={() => cart.setQuantity(l.variantId, l.quantity - 1)}>−</button><output aria-label="Quantity">{l.quantity}</output><button type="button" aria-label={`One more ${name}`} disabled={l.quantity >= l.max} onClick={() => cart.setQuantity(l.variantId, l.quantity + 1)}>+</button></span><button type="button" className="quiet" onClick={() => cart.remove(l.variantId)}>Remove<span className="sr"> {name}</span></button></div>
      {l.problem ? <p className="wrong">{l.problem === 'sold_out' ? 'Sold out since you added it. Remove it to go on.' : `Only ${l.max} left. Lower the number to go on.`}</p> : null}</div></li>; })}</ul>;
}
/** The lowest subtotal from which some delivery is free everywhere the shop sends to. */
function useFreeFrom(): number | null {
  const { info } = useStore(), zones = info.shipping.map((z) => Math.min(...z.rates.map((r) => (r.amount === 0 ? 0 : r.freeOver ?? Infinity))));
  return zones.length && zones.every(Number.isFinite) ? Math.max(...zones) : null;
}
export function BagSum({ children }: { children: ReactNode }) {
  const cart = useCart(), { money, info } = useStore(), free = useFreeFrom(), left = free === null ? 0 : free - cart.subtotal;
  return <div className="sum">
    {free ? <div className="meter"><p>{left > 0 ? <><span className="price">{round(money(left))}</span> to go for free delivery</> : 'Delivery is free'}</p><i style={vars({ '--full': Math.min(1, cart.subtotal / free) })} /></div> : null}
    <p className="tot"><span>Subtotal</span><span className="price">{money(cart.subtotal)}</span></p>
    <p>{info.tax.enabled && info.tax.pricesIncludeTax ? `${info.tax.label} is included. ` : ''}{free === 0 ? 'Delivery is free.' : left > 0 || free === null ? 'Delivery is added at the checkout.' : ''}</p>{children}</div>;
}
/** One small thing to go with a small bag: the cheapest that is not in it yet. */
function OneMore() {
  const cart = useCart(), { products } = useStore();
  const p = products.filter((x) => !soldOut(x) && x.media[0] && !cart.lines.some((l) => l.product.id === x.id)).sort((a, b) => firstOf(a)!.price - firstOf(b)!.price)[0];
  if (!p || cart.lines.length > 2) return null;
  return <div className="onemore"><img {...pictureProps({ ...p.media[0]!, alt: '' }, { sizes: '64px' })} /><p><b>{p.title}</b><Price price={firstOf(p)!.price} /></p><QuickAdd p={p} className="sm">Add<span className="sr"> {p.title}</span></QuickAdd></div>;
}
export function Bag({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), cart = useCart(), { info } = useStore(), blocked = cart.lines.some((l) => l.problem) || info.acceptingOrders !== 'open';
  useEffect(() => { const d = ref.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return <dialog ref={ref} className="bag" aria-labelledby="bag-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}><div className="bg">
    <div className="bg-top"><h2 id="bag-title">{cart.count ? 'Your bag' : 'Empty bag'}</h2><button type="button" className="x" onClick={onClose}>Close</button></div>
    {cart.count ? <><div className="bg-mid"><BagLines onLeave={onClose} /><OneMore /></div><BagSum><button type="button" className="go" disabled={blocked} onClick={() => { onClose(); navigate('/checkout'); }}>Go to checkout</button></BagSum></>
      : <div className="em"><p>Nothing in here yet.</p><Link className="go" href="/collections/all" onClick={onClose}>See everything</Link></div>}
  </div></dialog>;
}
