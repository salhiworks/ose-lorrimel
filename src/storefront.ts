import { color, defineStorefront, group, image, link, list, number, productRef, richText, select, text } from '@profitstudio/online-store-engine/storefront';

const plainPage = (label: string) => ({ kind: 'section' as const, label, fields: {
  title: text({ label: 'Title', max: 60, required: true }),
  body: richText({ label: 'Text', max: 6000, marks: ['bold', 'italic', 'link'] }),
} });
const title = (max = 50) => text({ label: 'Title', max, required: true });
const body = (max = 200) => text({ label: 'Text', max, multiline: true });

/** What a customer can tick. Each bag says which of them go in by their shape ("Room for"); how many of them go in together follows from litres (fit.ts). */
export const THINGS = ['Keys and phone', 'Paperback', 'Umbrella', 'Water bottle', 'A4 papers', '14-inch laptop', 'Lunch tin', 'Jumper', 'Pair of shoes'];
const LEATHERS = ['Olive', 'Ink', 'Butter'];

/** Small words on a picture. Their places are shares of the picture, so they stay beside their thing at every size. */
const words = (label: string) => list(group({
  text: text({ label: 'Word', max: 24, required: true }), x: number({ label: 'From the left, in %', min: 0, max: 95 }), y: number({ label: 'From the top, in %', min: 0, max: 97 }),
}), { label, min: 0, max: 10, help: 'Leave the list empty when you use another picture.' });
const room = list(group({ thing: text({ label: 'What', max: 50, required: true }), where: text({ label: 'Where it goes', max: 60 }) }), { label: 'What goes in, and where', min: 0, max: 8 });
const contents = {
  contents: image({ label: 'With everything that goes in', aspect: '4:5', minWidth: 1200, alt: 'required', help: 'The piece from above with its contents beside it. It is the first picture on the product page.' }),
  contentsIn: select(LEATHERS, { label: 'Leather in that picture' }),
};
const made = {
  leather: text({ label: 'Leather', max: 80 }), lining: text({ label: 'Inside', max: 80 }), closes: text({ label: 'Closes with', max: 80 }),
  empty: number({ label: 'Weight when empty', min: 1, max: 20000, unit: 'g' }),
  wide: number({ label: 'Width', min: 0, max: 200, unit: 'cm' }), high: number({ label: 'Height', min: 0, max: 200, unit: 'cm' }), deep: number({ label: 'Depth', min: 0, max: 200, unit: 'cm' }),
};
const above = image({ label: 'Looking into it from above', aspect: '4:5', minWidth: 1200, alt: 'required' });
const swatch = color({ label: 'Colour', required: true }), inThis = { aspect: '4:5', minWidth: 1200, alt: 'required' as const, help: 'Optional. Without it the page shows the usual picture and says which leather it shows.' };
const Leather = { required: true, meta: { swatch } }, BagLeather = { required: true, meta: { swatch, contents: image({ label: 'Its contents, in this leather', ...inThis }), inside: image({ label: 'Looking into it, in this leather', ...inThis }) } };
const gallery = { by: 'Leather', aspect: '4:5', minWidth: 1200 };

export default defineStorefront({
  id: 'lorrimel', name: 'Lorrimel', engine: '^1.0.0-alpha.0', contract: '1.0.0', contentVersion: 1,
  sections: {
    header: { kind: 'section', label: 'Menu', fields: { links: list(link({ label: 'Link', allow: ['internal'], labelMax: 20 }), { label: 'Links', min: 1, max: 5 }) } },
    opening: { kind: 'section', label: 'First screen', fields: {
      title: title(40), body: body(140), product: productRef({ label: 'The bag in the picture', required: true, help: 'Its name and price stand beside the button.' }),
      picture: image({ label: 'Wide picture, empty on its left third', aspect: '16:9', minWidth: 1600, alt: 'required', required: true }), words: words('Words on the wide picture'),
      tall: image({ label: 'Picture for phones', aspect: '9:10', minWidth: 1200, alt: 'optional' }), tallWords: words('Words on the phone picture'),
    } },
    packed: { kind: 'section', label: 'One bag, looked into', fields: {
      title: title(), picture: image({ label: 'Picture into the open bag', aspect: '4:5', minWidth: 1200, alt: 'required' }), product: productRef({ label: 'The bag', required: true }),
      list: list(group({ thing: text({ label: 'What', max: 40, required: true }), note: text({ label: 'Its size or place', max: 40 }) }), { label: 'What lies in it', min: 0, max: 8 }),
    } },
    detail: { kind: 'section', label: 'One detail, close up', fields: { title: title(60), body: body(240), picture: image({ label: 'Picture, empty on its right half', aspect: '3:2', minWidth: 1600, alt: 'required' }) } },
    worn: { kind: 'section', label: 'How they are carried', fields: {
      title: title(), looks: list(group({ product: productRef({ label: 'Bag', required: true }), how: text({ label: 'How it is carried', max: 30, required: true }) }), { label: 'Bags', min: 1, max: 5, help: 'Each shows the bag\'s own picture "Carried".' }),
    } },
    pockets: { kind: 'section', label: 'Small pieces in one picture', fields: {
      title: title(), picture: image({ label: 'Wide picture', aspect: '3:2', minWidth: 1600, alt: 'required' }),
      pieces: list(group({ product: productRef({ label: 'Piece', required: true }), x: number({ label: 'From the left, in %', min: 0, max: 95 }), y: number({ label: 'From the top, in %', min: 0, max: 95 }) }), { label: 'Pieces and where their names stand', min: 0, max: 6 }),
    } },
    promises: { kind: 'section', label: 'Beside the button', fields: {
      delivery: text({ label: 'Delivery, in one line', max: 80 }), returns: text({ label: 'Returns, in one line', max: 80 }), care: text({ label: 'What leather does, in one line', max: 120 }),
    } },
    about: { kind: 'section', label: 'About page', fields: {
      title: title(60), picture: image({ label: 'Very wide picture', aspect: '7:3', minWidth: 1600, alt: 'required' }), body: richText({ label: 'Text', max: 3000, marks: ['bold', 'italic', 'link'] }),
    } },
    care: plainPage('Care page'), delivery: plainPage('Delivery page'), returns: plainPage('Returns page'), privacy: plainPage('Privacy page'), terms: plainPage('Terms page'),
    footer: { kind: 'section', label: 'Footer', fields: { line: text({ label: 'Closing line', max: 80 }) } },
  },
  pages: {
    home: { path: '/', sections: ['header', 'opening', 'packed', 'detail', 'worn', 'pockets', 'footer'] },
    about: { path: '/about', sections: ['about'] }, care: { path: '/care', sections: ['care'] },
    delivery: { path: '/delivery', sections: ['delivery', 'promises'] }, returns: { path: '/returns', sections: ['returns', 'promises'] },
    privacy: { path: '/privacy', sections: ['privacy'] }, terms: { path: '/terms', sections: ['terms'] },
  },
  routes: { product: '/products/:slug', collection: '/collections/:slug' },
  productTypes: {
    bag: {
      label: 'Bag',
      attributes: {
        fits: select(THINGS, { label: 'Room for', multiple: true, help: 'Tick what goes into the empty bag by its shape, one thing at a time. The first page, the lists and the product page all answer from here.' }),
        share: number({ label: 'Share that can be filled', min: 10, max: 100, unit: '%', help: 'Of width × height × depth. A box takes about 75, a soft or round bag 60 to 70, a flat sleeve 95. This gives its litres, and says whether several things go in together. Empty counts as 60. A bag needs its three sizes to give an answer.' }),
        ...contents,
        inside: above,
        carried: image({ label: 'Carried', aspect: '4:5', minWidth: 1200, alt: 'required' }),
        room, ...made,
        laptop: text({ label: 'Largest laptop', max: 60 }), handle: number({ label: 'Handle or strap drop', min: 0, max: 150, unit: 'cm', help: 'From the top of the bag to the top of the handle.' }),
        lines: group({ left: number({ label: 'Left edge, %', min: 0, max: 100 }), right: number({ label: 'Right edge, %', min: 0, max: 100 }), top: number({ label: 'Upper edge of the bag, %', min: 0, max: 100 }), bottom: number({ label: 'Lower edge, %', min: 0, max: 100 }), handle: number({ label: 'Top of the handle, %', min: 0, max: 100 }) },
          { label: 'Where the measuring lines go', help: 'Where the bag begins and ends in its front picture. Leave it empty and the sizes are only written below.' }),
        detail: image({ label: 'One detail, close up', aspect: '3:2', minWidth: 1600, alt: 'required', help: 'Empty on its right half: the words stand there.' }), detailTitle: text({ label: 'Title of the detail', max: 60 }), detailText: text({ label: 'Text of the detail', max: 240, multiline: true }),
      },
      variantAttributes: { strap: number({ label: 'Strap drop, when it differs', min: 0, max: 150, unit: 'cm' }), wide: number({ label: 'Width, when it differs', min: 0, max: 200, unit: 'cm' }), high: number({ label: 'Height, when it differs', min: 0, max: 200, unit: 'cm' }) },
      options: { Leather: BagLeather, Strap: {}, Size: {} },
      gallery,
    },
    piece: {
      label: 'Small leather',
      attributes: { ...contents, room, ...made },
      options: { Leather },
      gallery,
    },
  },
  buyingAids: {
    carry: {
      label: 'What do you carry?', appliesTo: ['bag'], reads: ['attributes.fits', 'attributes.share', 'attributes.wide', 'attributes.high', 'attributes.deep'],
      data: {
        title: title(), start: select(THINGS, { label: 'Ticked as an example', multiple: true, help: 'Only until a customer ticks something. Their own list is kept on their device.' }),
        note: text({ label: 'How you measured', max: 320, multiline: true }),
        sizes: list(group({ thing: select(THINGS, { label: 'Thing', required: true }), size: text({ label: 'Its size', max: 40, required: true }), litres: number({ label: 'Litres', min: 0.1, max: 60, required: true, help: 'The box around it: width × height × depth in cm, divided by 1000.' }) }), { label: 'The things a customer can tick', min: 1, max: 9 }),
      },
    },
  },
  theme: {
    accent: { kind: 'palette', colors: ['#1c2635', '#3d431c', '#5a2320', '#4a2f1c', '#26241f'], on: ['#f0efea', '#ecd394', '#ffffff'], text: ['#fbf7ea'], min: 4.5 },
    fonts: { kind: 'choice', options: ['Firm', 'Light'] },
    corners: { kind: 'choice', options: ['Slight', 'Round', 'Square'] },
  },
});
