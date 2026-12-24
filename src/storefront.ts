import { defineStorefront, image, link, list, number, productRef, richText, select, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const goTo = (label: string, labelMax = 28) => link({ label, allow: ['internal'], labelMax });

export default defineStorefront({
  id: 'ondee', name: 'Ondée', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: {
      links: list(link({ label: 'Link', allow: ['internal'], labelMax: 20 }), { label: 'Links', min: 1, max: 5 }),
    } },
    opening: { kind: 'section', label: 'Opening picture', fields: {
      line: text({ label: 'Your line', max: 80, required: true, help: 'One short sentence. Your shop name is already very large above it.' }),
      action: goTo('Button'),
      picture: image({ label: 'Picture', aspect: '7:4', minWidth: 1600, alt: 'required', required: true, help: 'A wide photograph with the products on the right.' }),
      front: image({ label: 'Products in front of the name', aspect: '7:4', minWidth: 1600, alt: 'optional', help: 'The same picture with everything but the products made transparent. Leave it empty for a plain photograph.' }),
      tall: image({ label: 'Picture for phones', aspect: '7:15', minWidth: 900, alt: 'optional', help: 'Upright, with the products at the bottom.' }),
      tallFront: image({ label: 'Products in front, for phones', aspect: '7:15', minWidth: 900, alt: 'optional' }),
    } },
    fresh: { kind: 'section', label: 'Products on the first page', fields: {
      title: text({ label: 'Title', max: 40, required: true }), action: goTo('Link beside the title', 24),
      products: list(productRef({ label: 'Product', required: true }), { label: 'Products', min: 1, max: 12 }),
    } },
    say: { kind: 'section', label: 'Big words', fields: {
      title: text({ label: 'Big words', max: 60, required: true }), body: text({ label: 'Text', max: 160, multiline: true }),
      picture: image({ label: 'Picture', aspect: '1:1', minWidth: 1200, alt: 'required' }),
    } },
    pair: { kind: 'section', label: 'One offer', fields: {
      title: text({ label: 'Title', max: 40, required: true }), body: text({ label: 'Text', max: 120 }),
      product: productRef({ label: 'Product to add', required: true }),
    } },
    more: { kind: 'section', label: 'One group, large', fields: {
      title: text({ label: 'Title', max: 40, required: true }), action: goTo('Button'),
      picture: image({ label: 'Picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
    } },
    backdrop: { kind: 'section', label: 'Backdrop behind products', fields: {
      picture: image({ label: 'Empty backdrop', aspect: '12:7', minWidth: 1600, alt: 'optional', required: true, help: 'A wall and a table, or one plain surface, without a product. Products with a cut-out picture stand in front of it.' }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: text({ label: 'Title', max: 60, required: true }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
      picture: image({ label: 'Picture', aspect: '4:5', minWidth: 1000, alt: 'required' }),
    } },
    delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 60 }), returns: text({ label: 'Returns, in one line', max: 60 }),
    } },
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'opening', 'fresh', 'say', 'pair', 'more', 'backdrop', 'footer'] },
    about: { path: '/about', sections: ['about'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  collectionAttributes: { picture: image({ label: 'Picture in the grid', aspect: '4:5', minWidth: 900, alt: 'required', help: 'Fills the last place of the grid.' }) },
  productTypes: {
    care: {
      label: 'Body care',
      attributes: {
        smell: text({ label: 'Smells like', max: 80 }), use: text({ label: 'How to use it', max: 90 }), made: text({ label: 'Made with', max: 90 }),
        ingredients: text({ label: 'Every ingredient', max: 1500, multiline: true, help: 'The full list from the pack.' }),
        alone: image({ label: 'Cut-out', aspect: '2:1', minWidth: 800, alt: 'optional', help: 'The product with a transparent background (PNG or WebP). It stands very large on the product page. Without it, the first picture is shown.' }),
        shape: select(['Tall', 'Low', 'Wide'], { label: 'Shape of the cut-out', help: 'So that the name and the product do not cover each other.' }),
      },
      variantAttributes: {
        amount: number({ label: 'Contents', min: 0, max: 100000, help: 'For the price per 100 ml or 100 g.' }), measure: select(['ml', 'g'], { label: 'Measured in' }),
      },
      options: { Size: {} },
      gallery: { by: null, aspect: '4:5', minWidth: 800 },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#b91f12', '#1f4fa8', '#7a2a6c', '#17613f', '#2b2320'], on: ['#fffaf1', '#fff0d9'], text: ['#fff0d9'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Wide', 'Normal'] },
    corners: { kind: 'choice', options: ['Round', 'Soft', 'Straight'] },
  },
});
