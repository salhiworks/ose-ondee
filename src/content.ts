import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, width: number, height: number, alt = '', more: Partial<Picture> = {}): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height, ...more });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';

export default {
  sections: {
    header: { links: [{ href: '/collections/all', label: 'Shop all' }, { href: '/collections/shower', label: 'Shower' }, { href: '/collections/after', label: 'After' }, { href: '/collections/hands', label: 'Hands' }] },
    opening: {
      line: 'Body care for people with somewhere to be.', action: { href: '/collections/all', label: 'Shop all eight' },
      picture: pic('noon', 2400, 1371, 'Two white Ondée pump bottles in hard sunlight on an orange table'), front: pic('noon-front', 2400, 1371),
      tall: pic('noon-tall', 1200, 2567), tallFront: pic('noon-tall-front', 1200, 2567),
    },
    fresh: { title: 'Fresh out', action: { href: '/collections/all', label: 'Shop all' }, products: ['wash', 'hand', 'butter', 'gel', 'milk', 'sun', 'oil', 'pair'] },
    say: { title: 'Wash. Rinse. Go out.', body: 'Eight things that work fast and smell good up close.', picture: pic('face', 1600, 2400, 'A face half in sunlight in front of an orange wall', { focalX: 0.5, focalY: 0.3 }) },
    pair: { title: 'Better as a pair', body: 'Wash and milk together, €6 less.', product: 'pair' },
    more: { title: 'Hands first', action: { href: '/collections/hands', label: 'Shop hands' }, picture: pic('arms', 2400, 1601, 'Two soapy arms holding a bar of soap against yellow', { focalX: 0.55, focalY: 0.42 }) },
    backdrop: { picture: pic('set', 2400, 1400) },
    about: {
      title: 'Clean, quickly', picture: pic('hold', 1600, 2000, 'A person in a white shirt, looking to one side and smiling'),
      body: p('An ondée is a rain shower that comes out of nowhere and is over before you find your umbrella. We like showers like that.', 'So we make eight things and no more. They foam fast, rinse clean and dry before your shirt is on. None of them asks you to light a candle.', 'Two of them come as a refill, because a good pump lasts for years.', SAMPLE),
    },
    promises: { delivery: 'Free over €50, in 2 to 5 days', returns: '30 days to send it back' },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'We pack on weekdays before noon. Belgium, the Netherlands and Luxembourg take two to three days. France, Germany and Ireland take three to five.', 'Delivery is free from €50. Below that it costs €4.90, or €6.90 to France, Germany and Ireland. You see the exact price before you order.', 'In a hurry? Choose Tomorrow at the checkout, or collect your order from the studio.') },
    returns: { title: 'Sending it back', body: p(SAMPLE, 'You have 30 days. If a bottle is still sealed, send it back and we return the full price.', 'Opened it and hate the smell? Write to us before you send anything. If something arrives leaking or broken, send a photograph and we replace it.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it, and we do not use it for advertising.', 'Your bag stays in your own browser until you order.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT. An order is accepted when we confirm it by email.', 'A real shop selling cosmetics in the EU has duties this demo does not cover, such as a responsible person, a safety report and full labels. Check yours before you open.') },
    footer: { line: 'See you after the shower.' },
  },
  aids: {},
  theme: { accent: '#b91f12', fonts: 'Wide', corners: 'Round' },
};
