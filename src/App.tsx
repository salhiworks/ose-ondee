import './store.css';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { About, Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Bag, Footer, Header, Plain, takeQuiet } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

/** The lighter colour that stands beside each accent. */
const SECOND: Record<string, string> = { '#b91f12': '#f36a26', '#1f4fa8': '#86b4f2', '#7a2a6c': '#eba3c8', '#17613f': '#86cda1', '#2b2320': '#dcc6a6' };

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [bag, setBag] = useState(false), added = useRef(cart.added);
  // Adding from a card only ticks the button; adding on a product page opens the bag.
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; if (!takeQuiet()) setBag(true); } }, [cart.added]);
  useEffect(() => { setBag(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  return <div className={['store', theme.fonts === 'Normal' && 'normal', theme.corners === 'Soft' && 'soft', theme.corners === 'Straight' && 'straight', closed && 'closed'].filter(Boolean).join(' ')} style={{ '--red': theme.accent, '--tan': SECOND[theme.accent.toLowerCase()] ?? '#f36a26' } as CSSProperties}>
    <Header onBag={() => setBag(true)} />
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your bag keeps what you put in it.'}</p> : null}
    <main id="main" tabIndex={-1}>
      {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About />
        : ['/delivery', '/returns', '/privacy', '/terms'].includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
    </main>
    <Footer /><Bag open={bag} onClose={() => setBag(false)} />
  </div>;
}
