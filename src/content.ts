import type { Picture } from '@profitstudio/online-store-engine/react';

const p = (...paragraphs: string[]) => paragraphs.map((text) => [{ text }]);
const pic = (name: string, width: number, height: number, alt: string): Picture => ({ url: `/pictures/${name}-${width}.webp`, alt, width, height });
const SAMPLE = 'This is sample text for a demo shop. Replace it with your own before you sell anything.';

export default {
  sections: {
    header: { links: [{ href: '/collections/bags', label: 'Bags' }, { href: '/collections/small-leather', label: 'Small leather' }, { href: '/care', label: 'Leather care' }, { href: '/about', label: 'About' }] },
    opening: {
      title: 'Everything in its bag', body: 'Errand carries a whole working day and weighs 760 grams when it is empty.', product: 'errand',
      picture: pic('hero-open', 2400, 1350, 'The olive Errand tote with a book, keys, an umbrella, a water bottle, glasses, a scarf, a pear, hand cream, a pencil and a notebook laid out around it'),
      words: [{ text: 'Book, 20 cm', x: 34.8, y: 11 }, { text: 'Keys', x: 49.4, y: 24.4 }, { text: 'Umbrella', x: 34.8, y: 45.2 }, { text: 'Water, 0.4 l', x: 42, y: 45.2 }, { text: 'Glasses', x: 34.8, y: 87.8 }, { text: 'Wool scarf', x: 75, y: 13 }, { text: 'Pear', x: 82.4, y: 41.9 }, { text: 'Hand cream', x: 89.7, y: 41.9 }, { text: 'Notebook', x: 85, y: 89.3 }],
      tall: pic('hero-tall', 1600, 1751, 'The olive Errand tote with a book, an umbrella, a water bottle, glasses, a scarf, keys, a pear, hand cream, a pencil and a notebook around it'),
      tallWords: [{ text: 'Book', x: 11.8, y: 2.4 }, { text: 'Umbrella', x: 36.4, y: 2.4 }, { text: 'Water', x: 53, y: 2.4 }, { text: 'Glasses', x: 68, y: 4.8 }, { text: 'Keys', x: 55.6, y: 36.2 }],
    },
    packed: {
      title: 'Commute, packed for a day', product: 'commute', picture: pic('commute-ink-packed', 1600, 2001, 'Looking down into the open ink Commute backpack: a butter laptop sleeve, a lunch tin, a water bottle, a grey jumper, and a notebook and a pencil in the front pocket'),
      list: [{ thing: 'Laptop', note: 'in its sleeve, at the back' }, { thing: 'Lunch tin', note: 'upright' }, { thing: 'Water bottle', note: '0.4 litre, standing' }, { thing: 'Jumper', note: 'folded, beside them' }, { thing: 'Notebook and pencil', note: 'in the front pocket' }],
    },
    detail: { title: 'The handle is part of the bag', body: 'On Errand the front and its handle are cut in one piece. The weight hangs on the leather itself, not on a strap that was sewn on.', picture: pic('errand-olive-detail', 2400, 1600, 'Close view of the olive tote where its front narrows into the handle, with a stitched edge and a brass stud') },
    worn: { title: 'How they sit on you', looks: [{ product: 'errand', how: 'In the hand' }, { product: 'supper', how: 'Under the arm' }, { product: 'stroll', how: 'Across the body' }, { product: 'commute', how: 'On the back' }, { product: 'overnight', how: 'For two nights' }] },
    pockets: {
      title: 'For the inside pocket', picture: pic('small-goods', 2400, 1600, 'A butter laptop sleeve, an ink wash bag, an olive wallet, a butter card holder with cards and an ink key loop with two keys'),
      pieces: [{ product: 'desk', x: 8.8, y: 73.4 }, { product: 'basin', x: 53.2, y: 20.6 }, { product: 'small-change', x: 55.3, y: 73.4 }, { product: 'ticket', x: 77.2, y: 20.6 }, { product: 'latch', x: 81.6, y: 86.4 }],
    },
    promises: { delivery: 'With you in 2 to 4 working days, free from €150', returns: '30 days to send it back, unused', care: 'Leather marks and darkens with use. Wax it twice a year.' },
    about: {
      title: 'Ten pieces, three leathers', picture: pic('family', 2400, 1029, 'Six leather bags side by side on a white plaster ledge: Overnight, Supper, Commute, Errand, Stroll and Desk'),
      body: p('Most bags are sold empty. We show ours with the things people carry, and we write down what does not fit.', 'Our leathers are olive, ink and butter. The shapes stay the same from year to year, so a second one goes with the first.', 'We use brass studs and as few parts as we can. Fewer parts means less weight, and less that can come loose.', SAMPLE),
    },
    care: { title: 'Looking after leather', body: p(SAMPLE, 'New leather is a little stiff. It softens in the first weeks and takes the shape of what you carry.', 'Rain: let the bag dry on its own, away from a heater, with some paper inside. Rub out spots with a dry cloth once it is dry.', 'Twice a year: brush off the dust, rub in a thin layer of colourless leather wax, wait an hour and polish it with a cotton cloth. Try the wax on the underside first.', 'Butter is our lightest leather. It shows marks sooner, and new jeans can leave colour on it. Olive and ink forgive more.') },
    delivery: { title: 'Delivery', body: p(SAMPLE, 'We pack on weekdays. Your parcel is with you two to four working days after your order.', 'Delivery costs €8 and is free from €150. In a hurry? Choose Express at the checkout, or collect your order in Porto.', 'You see the exact price before you order.') },
    returns: { title: 'Returns', body: p(SAMPLE, 'You have thirty days. Try the bag at home with your own things in it. If it has not been used outside and the tags are on it, we return the full price.', 'Write to us first and we send you the address. Something wrong with a seam or a stud? Send a photograph and we repair or replace it.') },
    privacy: { title: 'Privacy', body: p(SAMPLE, 'We keep what we need to send your order: your name, address, email and phone number. We do not sell it.', 'What you tick under "What do you carry?" and what lies in your basket stays in your own browser.') },
    terms: { title: 'Terms', body: p(SAMPLE, 'Prices include VAT. An order is accepted when we confirm it by email.', 'Sizes are measured by hand and can differ by a few millimetres.') },
    footer: { line: 'Carry less, find it faster.' },
  },
  aids: {
    carry: {
      title: 'What do you carry?', start: ['Keys and phone', 'Umbrella', '14-inch laptop'],
      note: 'First the shape: does a thing go into the empty bag on its own? Then the room: we add up the box around every thing you tick, in litres. A bag never takes its full width × height × depth, because corners are round and air stays in between, so we count only the share below. A jumper may be folded again.',
      sizes: [
        { thing: 'Keys and phone', size: '16 × 8 × 3 cm', litres: 0.4 }, { thing: 'Paperback', size: '18 × 11 × 3 cm', litres: 0.6 }, { thing: 'Umbrella', size: '19 × 6 × 6 cm, folded', litres: 0.7 },
        { thing: 'Water bottle', size: '20 × 7 × 7 cm, for 0.4 litre', litres: 1 }, { thing: 'A4 papers', size: '30 × 21 × 0.3 cm, thirty sheets', litres: 0.2 }, { thing: '14-inch laptop', size: '32 × 23 × 2 cm', litres: 1.5 },
        { thing: 'Lunch tin', size: '19 × 13 × 9 cm', litres: 2.2 }, { thing: 'Jumper', size: '28 × 24 × 8 cm, folded', litres: 5.4 }, { thing: 'Pair of shoes', size: '30 × 21 × 14 cm', litres: 8.8 },
      ],
    },
  },
  theme: { accent: '#1c2635', fonts: 'Firm', corners: 'Slight' },
};
