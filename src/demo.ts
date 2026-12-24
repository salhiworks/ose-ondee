import type { SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';

const size = (name: string, width: number, height: number, alt: string) => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const SHOT = {
  group: size('group', 1600, 1318, 'After sun, body milk, hand gel and body wash together on an orange table'),
  sink: size('sink', 1600, 1999, 'The yellow hand wash beside the green hand gel'),
  pocket: size('pocket', 1600, 1999, 'The small hand gel standing in front of the hand wash'),
  jar: size('jar', 1600, 1003, 'An open jar of body butter with its lid leaning on it'),
  slim: size('slim', 1600, 2400, 'Shower oil in a tall cream bottle, half in shadow'),
  duo: size('duo', 1600, 2000, 'Body milk and body wash side by side in hard sunlight'),
  smile: size('smile', 1600, 2400, 'A person in an orange top, smiling into the sun'),
  arms: size('arms', 2400, 1601, 'Two soapy arms holding a bar of soap against yellow'),
  suds: size('suds', 1600, 2001, 'Foamy hands around a green soap'),
  hold: size('hold', 1600, 2000, 'A person in a white shirt, looking to one side and smiling'),
  face: size('face', 1600, 2400, 'A face half in sunlight in front of an orange wall'),
};
const SAMPLE = 'Sample list for a demo shop. ';

interface Care {
  slug: string; code: string; title: string; subtitle: string; description: string; look: string; alone: [number, string?];
  smell: string; use: string; made: string; ingredients: string; shots: (keyof typeof SHOT)[];
  /** Contents, price in cents, stock, weight, and what the choice is called when there is one. */
  sizes: { amount?: number; measure?: 'ml' | 'g'; price: number; stock: number; weight: number; name?: string }[];
}
const care = (o: Care): SeedProduct => ({
  slug: o.slug, title: o.title, subtitle: o.subtitle, description: o.description, productType: 'care',
  attributes: { smell: o.smell, use: o.use, made: o.made, ingredients: SAMPLE + o.ingredients, alone: size(`alone-${o.slug}`, 1600, o.alone[0], ''), shape: o.alone[1] ?? 'Tall' },
  options: o.sizes.length > 1 ? [{ name: 'Size', values: o.sizes.map((s) => s.name!) }] : [],
  variants: o.sizes.map((s, i) => ({ options: s.name && o.sizes.length > 1 ? [s.name] : [], price: s.price, stock: s.stock, sku: `ON-${o.code}${i ? '-R' : ''}`, weightGrams: s.weight, ...(s.amount ? { attributes: { amount: s.amount, measure: s.measure ?? 'ml' } } : {}) })),
  media: [size(o.slug, 1600, o.slug === 'pair' ? 2001 : 2000, o.look), ...o.shots.map((s) => SHOT[s])],
});

export default {
  settings: {
    storeName: 'Ondée', contactEmail: 'hello@ondee.example', currency: 'EUR', locale: 'en-IE', timeZone: 'Europe/Brussels', originCountry: 'BE',
    pickupEnabled: true, pickupName: 'The studio', pickupAddress: 'Voorbeeldstraat 12, 9000 Ghent', pickupInstructions: 'Weekdays, 10 to 17.', acceptingOrders: 'open', lowStockThreshold: 5,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [
    { name: 'Belgium, Netherlands and Luxembourg', areas: [{ country: 'BE' }, { country: 'NL' }, { country: 'LU' }], rates: [{ name: 'Standard', kind: 'flat', amount: 490, freeOver: 5000, estimateMinDays: 2, estimateMaxDays: 3 }, { name: 'Tomorrow', kind: 'flat', amount: 990, estimateMinDays: 1, estimateMaxDays: 1 }] },
    { name: 'France, Germany and Ireland', areas: [{ country: 'FR' }, { country: 'DE' }, { country: 'IE' }], rates: [{ name: 'Standard', kind: 'flat', amount: 690, freeOver: 5000, estimateMinDays: 3, estimateMaxDays: 5 }] },
  ],
  taxRates: [['BE', 210000], ['NL', 210000], ['LU', 170000], ['FR', 200000], ['DE', 190000], ['IE', 230000]].map(([country, ratePpm]) => ({ country: country as string, ratePpm: ratePpm as number, label: 'VAT', appliesToShipping: true })),
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    care({ slug: 'wash', code: 'WASH', title: 'Body wash', subtitle: 'Orange peel', description: 'Big bottle, soft foam, gone in one rinse.', look: 'A white pump bottle of body wash in front of a red wall', alone: [1388], smell: 'Orange peel and warm stone', use: 'Two pumps on wet skin. Rinse.', made: 'Aloe, glycerin and coconut cleansers', shots: ['duo', 'suds'],
      ingredients: 'Aqua, Coco-Glucoside, Glycerin, Aloe Barbadensis Leaf Juice, Sodium Cocoyl Glutamate, Citrus Aurantium Dulcis Peel Oil, Xanthan Gum, Citric Acid, Potassium Sorbate, Limonene, Linalool.',
      sizes: [{ name: '500 ml', amount: 500, price: 2400, stock: 64, weight: 580 }, { name: '1 litre refill', amount: 1000, price: 3800, stock: 22, weight: 1060 }] }),
    care({ slug: 'hand', code: 'HAND', title: 'Hand wash', subtitle: 'Lemon leaf', description: 'The yellow one by the sink.', look: 'A yellow pump bottle of hand wash in front of a red wall', alone: [1360], smell: 'Lemon leaf, a little ginger', use: 'One pump. Twenty seconds. Rinse.', made: 'Aloe, glycerin and lemon leaf extract', shots: ['sink', 'arms'],
      ingredients: 'Aqua, Decyl Glucoside, Glycerin, Aloe Barbadensis Leaf Juice, Citrus Limon Leaf Extract, Zingiber Officinale Root Extract, Xanthan Gum, Citric Acid, Potassium Sorbate, Citral, Limonene.',
      sizes: [{ name: '300 ml', amount: 300, price: 1600, stock: 80, weight: 360 }, { name: '600 ml refill', amount: 600, price: 2600, stock: 31, weight: 640 }] }),
    care({ slug: 'butter', code: 'BUTTER', title: 'Body butter', subtitle: 'Shea and orange', description: 'Thick in the jar, melts on your knees.', look: 'An open jar of body butter in front of a red wall', alone: [716, 'Low'], smell: 'Orange blossom and vanilla', use: 'Warm it in your hands first.', made: 'Shea butter, cocoa butter and orange oil', shots: ['jar', 'face'],
      ingredients: 'Butyrospermum Parkii Butter, Theobroma Cacao Seed Butter, Prunus Amygdalus Dulcis Oil, Cera Alba, Citrus Aurantium Dulcis Peel Oil, Tocopherol, Limonene, Linalool.',
      sizes: [{ amount: 200, measure: 'g', price: 2800, stock: 27, weight: 310 }] }),
    care({ slug: 'gel', code: 'GEL', title: 'Hand gel', subtitle: 'Pocket size', description: 'For trains, picnics and sticky ice creams.', look: 'A small clear bottle of green hand gel in front of a red wall', alone: [940], smell: 'Fresh mint', use: 'A small squeeze. Rub until dry.', made: 'Alcohol, aloe and glycerin', shots: ['pocket', 'sink'],
      ingredients: 'Alcohol, Aqua, Glycerin, Aloe Barbadensis Leaf Juice, Carbomer, Mentha Piperita Oil, Aminomethyl Propanol, Limonene.',
      sizes: [{ amount: 50, price: 800, stock: 140, weight: 70 }] }),
    care({ slug: 'milk', code: 'MILK', title: 'Body milk', subtitle: 'Sunflower oil', description: 'Light, quick, and dry before your shirt is on.', look: 'A white pump bottle of body milk in front of a red wall', alone: [1220], smell: 'Sunflower and clean cotton', use: 'One pump per arm, two per leg.', made: 'Sunflower oil, glycerin and vitamin E', shots: ['group', 'hold'],
      ingredients: 'Aqua, Helianthus Annuus Seed Oil, Glycerin, Cetearyl Alcohol, Glyceryl Stearate, Tocopherol, Xanthan Gum, Parfum, Potassium Sorbate, Citric Acid.',
      sizes: [{ name: '300 ml', amount: 300, price: 2000, stock: 58, weight: 360 }, { name: '600 ml refill', amount: 600, price: 3200, stock: 0, weight: 640 }] }),
    care({ slug: 'sun', code: 'SUN', title: 'After sun', subtitle: 'Aloe and mint', description: 'A cool, thin lotion for the end of a long beach day.', look: 'A white bottle of after sun in front of a red wall', alone: [1248], smell: 'Cucumber and a trace of mint', use: 'Keep it in the fridge. Use plenty.', made: 'Aloe, glycerin and mint water', shots: ['group', 'smile'],
      ingredients: 'Aloe Barbadensis Leaf Juice, Aqua, Glycerin, Mentha Piperita Leaf Water, Cucumis Sativus Fruit Extract, Panthenol, Xanthan Gum, Potassium Sorbate, Citric Acid.',
      sizes: [{ amount: 250, price: 2200, stock: 44, weight: 300 }] }),
    care({ slug: 'oil', code: 'OIL', title: 'Shower oil', subtitle: 'Almond', description: 'Starts as an oil, turns to milk when it meets water.', look: 'A tall cream pump bottle of shower oil in front of a red wall', alone: [1402], smell: 'Almond and warm sand', use: 'On wet skin, last thing before you rinse.', made: 'Almond oil, sunflower oil and vitamin E', shots: ['slim', 'hold'],
      ingredients: 'Prunus Amygdalus Dulcis Oil, Helianthus Annuus Seed Oil, Polyglyceryl-4 Oleate, Tocopherol, Parfum, Benzyl Alcohol.',
      sizes: [{ amount: 200, price: 2600, stock: 4, weight: 280 }] }),
    care({ slug: 'pair', code: 'PAIR', title: 'The shower pair', subtitle: 'Wash and milk', description: 'Body wash and body milk, together for €6 less.', look: 'Body milk and body wash next to each other in front of a red wall', alone: [1360, 'Wide'], smell: 'Orange peel, then clean cotton', use: 'Wash, rinse, dry off, then milk.', made: 'Aloe, glycerin and sunflower oil', shots: ['duo', 'smile'],
      ingredients: 'One 500 ml body wash and one 300 ml body milk. The full lists are on their own pages.',
      sizes: [{ price: 3800, stock: 25, weight: 940 }] }),
  ],
  collections: [
    { slug: 'all', position: 1, title: 'All of it', description: 'Eight things that work fast and smell good up close.', products: ['wash', 'hand', 'butter', 'gel', 'milk', 'sun', 'oil', 'pair'], attributes: { picture: SHOT.smile } },
    { slug: 'shower', position: 2, title: 'Shower', description: 'Wash, oil, and the pair that saves you €6.', products: ['pair', 'wash', 'oil'], attributes: { picture: size('lather', 1600, 2400, 'Hands holding a wet bar of soap in warm light') } },
    { slug: 'after', position: 3, title: 'After', description: 'For the five minutes before you get dressed.', products: ['milk', 'sun', 'butter'], attributes: { picture: SHOT.face } },
    { slug: 'hands', position: 4, title: 'Hands', description: 'One for the sink, one for your pocket.', products: ['hand', 'gel'], attributes: { picture: SHOT.arms } },
  ],
  demoOrders: { count: 52, country: 'BE', cities: ['Ghent', 'Antwerp', 'Brussels', 'Leuven'], postcodes: ['9000', '2000', '1000', '3000'] },
} satisfies StoreSeed;
