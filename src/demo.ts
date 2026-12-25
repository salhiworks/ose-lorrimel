import type { Attributes } from '@profitstudio/online-store-engine';
import type { SeedProduct, StoreSeed } from '@profitstudio/online-store-engine/demo';

const pic = (name: string, alt: string, width = 1600, height = 2001) => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const SWATCH = { Olive: '#5a5a2c', Ink: '#1f2938', Butter: '#ddc384' } as const;
type Colour = keyof typeof SWATCH;

// What goes into an empty bag by its shape, one thing at a time, from the sizes below
// and the sizes of the things (src/content.ts). What goes in together follows from the
// litres (src/fit.ts): `share` is the part of a bag that can really be filled.
// test/fit.test.mjs packs every combination these numbers promise, as boxes.
const SMALL = ['Keys and phone', 'Paperback', 'Umbrella'], DAY = [...SMALL, 'Water bottle', 'A4 papers', '14-inch laptop', 'Lunch tin', 'Jumper'];
const HIDE = 'Full-grain cowhide, 1.8 mm thick';

interface Piece {
  slug: string; code: string; title: string; subtitle: string; description: string; type?: 'piece'; file?: string;
  /** What the front pictures show, after the colour. */
  look: string;
  /** Price in cents and stock for each leather; the first one is the one that is shown. */
  price: number; stock: Partial<Record<Colour, number>>;
  second?: { name: 'Strap' | 'Size'; values: { name: string; more?: number; attributes?: Attributes }[] };
  open: [Colour, string]; carried?: [Colour, string]; inside?: string;
  /** Leathers that have their own picture of the contents and of the inside. */
  own?: Colour[]; share?: number; size: [number, number, number]; empty: number; attributes: Attributes; room: [string, string?][];
}
const make = (o: Piece): SeedProduct => {
  const file = o.file ?? o.slug, colours = Object.keys(o.stock) as Colour[], low = (c: Colour) => c.toLowerCase(), second = o.second?.values ?? [{ name: '' }];
  return {
    slug: o.slug, title: o.title, subtitle: o.subtitle, description: o.description, productType: o.type ?? 'bag',
    attributes: {
      contents: pic(`${file}-${low(o.open[0])}-open`, o.open[1]), contentsIn: o.open[0],
      ...(o.inside ? { inside: pic(`${file}-${low(o.open[0])}-packed`, o.inside) } : {}), ...(o.carried ? { carried: pic(`${file}-${low(o.carried[0])}-worn`, o.carried[1]) } : {}),
      room: o.room.map(([thing, where]) => ({ thing, ...(where ? { where } : {}) })), wide: o.size[0], high: o.size[1], deep: o.size[2], ...(o.share ? { share: o.share } : {}), empty: o.empty, leather: HIDE, ...o.attributes,
    },
    options: [{ name: 'Leather', values: colours, valueMeta: { values: colours.map((c) => ({ value: c, swatch: SWATCH[c], ...(o.own?.includes(c) ? { contents: pic(`${file}-${low(c)}-open`, o.open[1].replace(low(o.open[0]), low(c))), inside: pic(`${file}-${low(c)}-packed`, o.inside!.replace(low(o.open[0]), low(c))) } : {}) })) } }, ...(o.second ? [{ name: o.second.name, values: second.map((s) => s.name) }] : [])],
    variants: colours.flatMap((c, i) => second.map((s, k) => ({ options: [c, ...(o.second ? [s.name] : [])], price: o.price + (s.more ?? 0), stock: Math.ceil(o.stock[c]! / (k + 1)), sku: `LO-${o.code}-${i + 1}${o.second ? k + 1 : ''}`, weightGrams: o.empty + 250, ...(s.attributes ? { attributes: s.attributes } : {}) }))),
    media: colours.map((c) => ({ ...pic(`${file}-${low(c)}-front`, `${c} leather ${o.look}`), option: { name: 'Leather', value: c } })),
  };
};

export default {
  settings: {
    storeName: 'Lorrimel', contactEmail: 'hello@lorrimel.example', currency: 'EUR', locale: 'en-IE', timeZone: 'Europe/Lisbon', originCountry: 'PT',
    pickupEnabled: true, pickupName: 'The shop', pickupAddress: 'Rua de Exemplo 12, 4050-000 Porto', pickupInstructions: 'Tuesday to Saturday, 11 to 18.', acceptingOrders: 'open', lowStockThreshold: 3,
    taxEnabled: true, pricesIncludeTax: true, taxLabel: 'VAT',
  },
  zones: [{ name: 'Europe', areas: ['PT', 'ES', 'FR', 'IT', 'DE', 'AT', 'BE', 'NL', 'LU', 'IE'].map((country) => ({ country })), rates: [{ name: 'Standard', kind: 'flat', amount: 800, freeOver: 15000, estimateMinDays: 2, estimateMaxDays: 4 }, { name: 'Express', kind: 'flat', amount: 1600, estimateMinDays: 1, estimateMaxDays: 2 }] }],
  taxRates: [['PT', 230000], ['ES', 210000], ['FR', 200000], ['IT', 220000], ['DE', 190000], ['AT', 200000], ['BE', 210000], ['NL', 210000], ['LU', 170000], ['IE', 230000]].map(([country, ratePpm]) => ({ country: country as string, ratePpm: ratePpm as number, label: 'VAT', appliesToShipping: true })),
  paymentMethods: [{ code: 'bank_transfer', enabled: true, instructions: 'Use your order number as the reference. This is a demo: do not send money.' }, { code: 'pay_at_pickup', enabled: true }],
  products: [
    make({ slug: 'errand', code: 'ERR', title: 'Errand', subtitle: 'Tote', description: 'For the days that start with a laptop and end with groceries. It stands by itself and closes with one stud.', look: 'tote with two handles and two brass studs', price: 24000, stock: { Olive: 24, Ink: 18, Butter: 9 },
      open: ['Olive', 'The olive Errand tote with a book, an umbrella, a water bottle, glasses, a scarf, keys, a pear, hand cream, a pencil and a notebook around it'], carried: ['Olive', 'The olive Errand tote carried in the hand, beside a knee'], inside: 'Looking down into the olive Errand tote, with a book, an umbrella, a bottle, a scarf, glasses and keys in it',
      own: ['Ink', 'Butter'], size: [36, 27, 14], share: 70, empty: 760, room: [['Laptop, closed', 'Flat against the back'], ['Book and umbrella', 'Behind each other'], ['Water bottle', 'Standing at one side'], ['Scarf', 'Folded, on the bottom'], ['Keys', 'In the inner pocket']],
      attributes: { fits: DAY, lining: 'Suede side of the leather, one pocket', closes: 'One brass stud', laptop: 'Up to 14 inch, 33 × 24 cm', handle: 22, lines: { left: 18.1, right: 81.7, top: 43, bottom: 80.3, handle: 13 },
        detail: pic('errand-olive-detail', 'Close view of the olive tote where its front narrows into the handle', 2400, 1600), detailTitle: 'The handle is part of the bag', detailText: 'Front and handle are cut in one piece. The weight hangs on the leather itself, not on a strap that was sewn on.' } }),
    make({ slug: 'supper', code: 'SUP', title: 'Supper', subtitle: 'Shoulder bag', description: 'Small enough for a table, big enough for a book on the way home. The zip runs from one end to the other.', look: 'shoulder bag with a curved opening and a zip', price: 18500, stock: { Butter: 14, Olive: 16, Ink: 0 },
      open: ['Butter', 'The butter Supper shoulder bag with a silk scarf, a book, glasses, keys, a small mirror, a lipstick and a wallet around it'], carried: ['Butter', 'The butter Supper bag worn on the shoulder, tucked under the arm'],
      size: [30, 20, 9], share: 60, empty: 480, room: [['Paperback', 'Upright in the middle'], ['Wallet and phone', 'Beside it'], ['Silk scarf', 'Folded, on top'], ['Glasses', 'In their pouch'], ['Keys and lipstick', 'At the ends']],
      attributes: { fits: [...SMALL, 'Water bottle'], lining: 'Suede side of the leather', closes: 'A brass zip', handle: 25, lines: { left: 23.3, right: 77.1, top: 51.5, bottom: 79.9, handle: 14 } } }),
    make({ slug: 'stroll', code: 'STR', title: 'Stroll', subtitle: 'Crossbody', description: 'Both hands free. The flap closes over a phone, a small book and whatever you find on the way.', look: 'crossbody bag with a flap, one brass stud and a long strap', price: 16500, stock: { Ink: 20, Butter: 12, Olive: 6 }, second: { name: 'Strap', values: [{ name: 'Regular, 55 cm' }, { name: 'Long, 63 cm', attributes: { strap: 63 } }] },
      open: ['Ink', 'The ink Stroll crossbody bag, open, with sunglasses, a small book, keys, a card holder, a cap, an apple and a pen around it'], carried: ['Ink', 'The ink Stroll bag worn across the body'],
      size: [22, 21, 7], share: 75, empty: 420, room: [['Phone and pen', 'In the front pocket'], ['Small book', 'Against the back'], ['Sunglasses', 'On top of the book'], ['Cap', 'Folded'], ['Card holder and keys', 'At the bottom']],
      attributes: { fits: SMALL, lining: 'Suede side of the leather, one pocket', closes: 'A flap with one brass stud', handle: 55, lines: { left: 28.1, right: 74, top: 46.5, bottom: 80.3 } } }),
    make({ slug: 'commute', code: 'COM', title: 'Commute', subtitle: 'Backpack', description: 'Laptop, lunch and a jumper, with your hands on the bicycle. The straps adjust on both sides.', look: 'backpack with a flap, two brass studs and a top handle', price: 29500, stock: { Ink: 16, Olive: 11 },
      open: ['Ink', 'The ink Commute backpack with a laptop sleeve, a water bottle, a lunch tin, a jumper, a notebook, a pencil, headphones and a banana around it'], carried: ['Ink', 'The ink Commute backpack seen from behind, on the back'], inside: 'Looking down into the open ink Commute backpack, with a laptop sleeve, a lunch tin, a bottle, a jumper, a notebook and a pencil in it',
      size: [31, 36, 14], share: 68, empty: 1150, room: [['Laptop', 'Against the back'], ['Lunch tin and bottle', 'At one side, standing'], ['Jumper', 'Folded, beside them'], ['Notebook and pencil', 'In the flat front pocket'], ['Headphones', 'Under the flap']],
      attributes: { fits: DAY, lining: 'Suede side of the leather', closes: 'A flap with two brass studs', laptop: 'Up to 14 inch, 33 × 24 cm', lines: { left: 22.2, right: 78.2, top: 28.6, bottom: 80.3 } } }),
    make({ slug: 'overnight', code: 'OVE', title: 'Overnight', subtitle: 'Weekend bag', description: 'Two days of clothes and a second pair of shoes. It goes under the seat in front of you on most trains.', look: 'weekend bag with two handles and a zip along the top', price: 34000, stock: { Olive: 12, Ink: 7 },
      open: ['Olive', 'The olive Overnight bag with a shirt, a jumper, trousers, loafers, a wash bag, a book and two pairs of socks around it'], carried: ['Olive', 'The olive Overnight bag carried in the hand'],
      size: [48, 25, 24], share: 75, empty: 1420, room: [['Shoes', 'Side by side at one end'], ['Shirt, jumper, trousers', 'Folded flat, on top of each other'], ['Wash bag', 'Beside the shoes'], ['Socks', 'In the shoes'], ['Book', 'Last, under the zip']],
      attributes: { fits: [...DAY, 'Pair of shoes'], lining: 'Suede side of the leather', closes: 'A brass zip with two pulls', laptop: 'Up to 16 inch, lying flat', handle: 14, lines: { left: 14, right: 85.8, top: 50.4, bottom: 80.4, handle: 33.8 } } }),
    make({ slug: 'desk', code: 'DES', title: 'Desk', subtitle: 'Laptop sleeve', description: 'A sleeve for a closed laptop, or for papers that should arrive flat. Carry it alone or slide it into Commute.', look: 'laptop sleeve with a curved flap and one brass stud', price: 9500, stock: { Butter: 18, Ink: 22 }, second: { name: 'Size', values: [{ name: '13 to 14 inch' }, { name: '15 to 16 inch', more: 1000, attributes: { wide: 38, high: 27 } }] },
      open: ['Butter', 'The butter Desk sleeve, open, with a laptop and papers in it; papers, a notebook, a pencil and a cloth above it'],
      size: [33, 24, 2], share: 95, empty: 290, room: [['Laptop, closed', 'Up to 32 × 23 cm in the smaller size'], ['A4 papers', 'About thirty sheets, or a few beside the laptop'], ['Notebook', 'A flat one']],
      attributes: { fits: ['A4 papers', '14-inch laptop'], lining: 'Suede side of the leather', closes: 'A flap with one brass stud', laptop: 'Up to 14 or up to 16 inch', lines: { left: 17.6, right: 82.5, top: 42.7, bottom: 80.3 } } }),
    make({ slug: 'basin', code: 'BAS', title: 'Basin', subtitle: 'Wash bag', description: 'Stands open beside a basin and closes with one long zip. Wipe it dry inside after a leak.', type: 'piece', look: 'wash bag with a zip along the top', price: 6800, stock: { Ink: 20, Olive: 14 },
      open: ['Ink', 'The ink Basin wash bag with a face cloth, two small bottles, a soap tin, a wooden toothbrush, a razor and a tube above it'],
      size: [21, 11, 9], empty: 210, room: [['Two small bottles', 'Standing'], ['Toothbrush and razor', 'Along the long side'], ['Soap tin and a tube', 'Beside the bottles'], ['Face cloth', 'On top']], attributes: { closes: 'A brass zip', lining: 'Coated cotton' } }),
    make({ slug: 'small-change', code: 'CHA', title: 'Small Change', subtitle: 'Wallet', file: 'wallet', description: 'Cards on one side, coins on the other, notes folded once behind them.', type: 'piece', look: 'wallet with a flap and one brass stud', price: 7800, stock: { Olive: 26, Ink: 22, Butter: 15 },
      open: ['Olive', 'The olive Small Change wallet with four cards, two folded notes and five coins above it'],
      size: [11, 9, 2], empty: 90, room: [['Eight cards', 'In two pockets'], ['Notes', 'Folded once'], ['Coins', 'Under the flap']], attributes: { closes: 'One brass stud' } }),
    make({ slug: 'ticket', code: 'TIC', title: 'Ticket', subtitle: 'Card holder', description: 'For people who stopped carrying coins. The front pocket is cut low, so the first card comes out with a thumb.', type: 'piece', look: 'card holder with three plain cards in it', price: 3800, stock: { Butter: 36, Olive: 30, Ink: 40 },
      open: ['Butter', 'The butter Ticket card holder with five plain cards above it'],
      size: [10, 7.5, 0.5], empty: 28, room: [['Five cards', 'Three in front, two behind']], attributes: {} }),
    make({ slug: 'latch', code: 'LAT', title: 'Latch', subtitle: 'Key loop', description: 'Wear it on your wrist while you look for the light switch.', type: 'piece', look: 'key loop with a brass stud, a brass ring and two keys', price: 2400, stock: { Ink: 48, Olive: 40, Butter: 28 },
      open: ['Ink', 'The ink Latch key loop with four plain keys above it'],
      size: [2.5, 12, 1], empty: 24, room: [['Four keys', 'On the brass ring']], attributes: { closes: 'One brass stud' } }),
  ],
  collections: [
    { slug: 'all', position: 1, title: 'All ten pieces', description: 'Six bags and four small things that go inside them.', products: ['errand', 'commute', 'overnight', 'supper', 'stroll', 'desk', 'basin', 'small-change', 'ticket', 'latch'] },
    { slug: 'bags', position: 2, title: 'Bags', description: 'Tick what you carry and see which of them hold it.', products: ['errand', 'commute', 'overnight', 'supper', 'stroll', 'desk'] },
    { slug: 'small-leather', position: 3, title: 'Small leather', description: 'For what always sinks to the bottom.', products: ['small-change', 'ticket', 'latch', 'basin', 'desk'] },
    { slug: 'to-work', position: 4, title: 'To work', description: 'Flat papers, dry laptops.', products: ['commute', 'errand', 'desk', 'latch'] },
    { slug: 'away', position: 5, title: 'Away', description: 'Two nights, one bag, one wash bag.', products: ['overnight', 'basin', 'stroll'] },
  ],
  demoOrders: { count: 44, country: 'PT', cities: ['Porto', 'Lisbon', 'Braga', 'Coimbra'], postcodes: ['4050-123', '1200-109', '4700-030', '3000-213'] },
} satisfies StoreSeed;
