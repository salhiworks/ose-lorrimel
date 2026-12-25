import './store.css';
import { useEffect, useRef, useState } from 'react';
import { matchPath, useCart, usePath, useStore, useTheme } from '@profitstudio/online-store-engine/react';
import { About, Home } from './home.tsx';
import { CartPage, CheckoutPage, OrderPage } from './order.tsx';
import { Basket, Footer, Header, Plain, vars } from './parts.tsx';
import { Collection, Missing, ProductPage } from './shop.tsx';

export default function App() {
  const path = usePath(), cart = useCart(), theme = useTheme(), { info } = useStore(), [basket, setBasket] = useState(false), added = useRef(cart.added);
  useEffect(() => { if (cart.added !== added.current) { added.current = cart.added; setBasket(true); } }, [cart.added]);
  useEffect(() => { setBasket(false); }, [path]);
  const product = matchPath('/products/:slug', path), collection = matchPath('/collections/:slug', path), closed = info.acceptingOrders !== 'open';
  return <div className={['store', path === '/' && 'at-home', theme.fonts === 'Light' && 'light', theme.corners === 'Round' && 'round', theme.corners === 'Square' && 'square'].filter(Boolean).join(' ')} style={vars({ '--ink': theme.accent })}>
    {closed ? <p className="notice" role="status">{info.pauseMessage || 'We are not taking orders right now. Your basket keeps what you put in it.'}</p> : null}
    <div className="page"><Header onBasket={() => setBasket(true)} />
      <main id="main" tabIndex={-1}>
        {path === '/' ? <Home /> : product ? <ProductPage slug={product.slug!} /> : collection ? <Collection key={collection.slug} slug={collection.slug!} /> : path === '/about' ? <About />
          : ['/care', '/delivery', '/returns', '/privacy', '/terms'].includes(path) ? <Plain key={path} id={path.slice(1)} /> : path === '/cart' ? <CartPage /> : path === '/checkout' ? <CheckoutPage /> : path === '/order' ? <OrderPage /> : <Missing />}
      </main></div>
    <Footer /><Basket open={basket} onClose={() => setBasket(false)} />
  </div>;
}
