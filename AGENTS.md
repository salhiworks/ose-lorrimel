# For AI agents working in this shop

A Vite, React and TypeScript storefront on `@profitstudio/online-store-engine`.
The engine owns prices, stock, checkout, orders, email and the dashboard at
`/admin/`. This repository owns only how the shop looks and reads. The person
you work with is probably not a developer: use plain words, do the technical
part yourself, and say what you did in one or two sentences.

## Where things are

| File | Holds |
| --- | --- |
| `src/storefront.ts` | What the owner can edit in the dashboard, product types and their attributes |
| `src/content.ts` | The words, pictures, colour and type the shop starts with |
| `src/demo.ts` | Sample products, delivery, taxes and orders for the demo |
| `src/*.tsx`, `src/store.css` | The pages and the design |
| `public/pictures/` | Pictures, as `<name>-480.webp`, `-960`, `-1600`, `-2400` |
| `.env.production` | The website's public values, written by setup. It belongs in the website's ZIP, and in Git |

Commands: `npm run dev` (the demo, no accounts needed), `npm run build:demo`,
`npm run build` (the real website; needs `.env.production`), `npm run doctor`,
`npm run setup`.

## Rules

1. **Never handle a secret.** Do not ask for, read, print or store passwords,
   API keys or tokens. `RESEND_API_KEY` and any Stripe key are typed by the
   owner into Supabase (Edge Functions, Secrets). If one appears in the chat,
   tell them to replace it. Only the publishable key belongs in this folder.
2. **Setup needs the owner's yes.** Run `npm run setup -- --plan --project
   <ref> --site <address>` first and tell the owner, in plain words, which
   project it names and what would change. Run it again with `--yes` instead of
   `--plan` only after they agree. Exit code 3 means a step only they can do:
   relay the `→` line. It never creates a project or spends money, and neither do you.
3. **Never compute money or stock here.** Prices, totals, tax, delivery and
   availability come from the engine's hooks. Never edit `node_modules`, the
   database, or `supabase/functions/store/` (setup writes it).
4. **Keep owner content editable.** Words and pictures live in
   `src/storefront.ts` and `src/content.ts`, not in the components. Removing or
   renaming a field that is already in use needs a higher `contentVersion` and
   a migration: see "Content versions" in
   `node_modules/@profitstudio/online-store-engine/docs/STOREFRONT-CONTRACT.md`.
   `STOREFRONT-RUNTIME.md` beside it lists the hooks.
5. **Say only what is true.** No invented reviews, ratings, awards, sales
   numbers, certificates, materials or origins. Ask the owner.
6. **Keep the quality.** Text contrast 4.5:1 or better, touch targets 44 px,
   no sideways scrolling at 320 px, visible keyboard focus, reduced motion
   respected, fonts from this website only. Each product has real alternative text.
7. **Pictures.** Only ones the owner has the right to use. Run
   `npm install --no-save sharp`, then `node scripts/pictures.mjs <folder>
   public/pictures`: it writes the sizes the website uses and prints what to put
   in `src/demo.ts`. Record where they came from in `PHOTOS.md`.

## This shop's special part

"What do you carry?" is in `src/carry.tsx`. The rule is in `src/fit.ts`, and
nowhere else: a bag holds a list when every thing goes in by its shape
(attribute `fits`, Room for) and all of them together by their litres. A bag
takes width × height × depth × `share` (Share that can be filled); a thing's
litres stand beside its size under Buying help. The first page, the lists and
the product page all ask this rule; never write an answer anywhere else. Run
`npm test` after each change: it checks the rule and packs every combination a
bag promises as boxes. When it fails, lower the share or correct a size, not
the test. The list of things is `THINGS` in `src/storefront.ts`: a new thing
must be added there, with its size and litres under Buying help, and to each
bag that holds it. A bag without `fits` or without its three sizes is left out
of the question and stays in the shop. The ticks are kept in the customer's own
browser.

The sizes drawn on the front picture (`Measured` in `src/shop.tsx`) need the
attributes `wide`, `high` and `lines`, which says where the bag stands in the
picture. After a new front picture, measure `lines` again or empty it: without
it the view is not offered. The small words on the first picture belong to
places in that picture: change or empty them with it.

## Before you say it is done

`npm run build:demo`, then look at the home page, one product page and the
checkout at 390 px and 1440 px wide. If `.env.production` exists, run
`npm run doctor` too. Do not commit or push unless the owner asks.
