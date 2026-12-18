// Copied by npm run a2ui:guide from design-system/a2ui/library.ts. Don't
// edit: change that file and run the script again.

// What Digital Max may show by id: photos of Max and of his work, portfolio
// cases, before-and-after pairs, polls and quotes. The agent never writes a
// URL, a result or a quote itself; it names an id from here and the site draws
// the rest. An id that isn't here is dropped on the server.
//
// No imports and no React: the edge function gets a copy of this file
// (supabase/functions/make-server-2b0a7158/a2ui-library.ts, written by
// `npm run a2ui:guide`; tests/unit/agent-guide.spec.ts fails when it's out of
// date). To add something, add it here and run that script.

export type LocalText = { en: string; sv: string }

export type LibraryImage = {
  id: string
  url: string
  /** For screen readers */
  alt: LocalText
  /** For the agent: what it shows and when it fits */
  about: string
}

export type LibraryCase = {
  id: string
  title: LocalText
  /** Client or context, like "Skyltmax" */
  company: LocalText
  url: string
  /** An id in LIBRARY_IMAGES, or none: the card shows the emoji */
  imageId?: string
  emoji: string
  about: string
}

export type LibraryComparison = {
  id: string
  before: { imageId: string; label: LocalText }
  after: { imageId: string; label: LocalText }
  about: string
}

export type LibraryPoll = {
  id: string
  question: LocalText
  options: { value: string; label: LocalText }[]
  about: string
}

export type LibraryQuote = {
  id: string
  text: LocalText
  author: string
  /** Their role, and how they know Max */
  role: LocalText
  about: string
}

const CLOUDINARY = 'https://res.cloudinary.com/maxthunberg-com/image/upload'
// Portfolio images, resized and in a modern format by Cloudinary
const work = (file: string, width = 640) => `${CLOUDINARY}/f_auto,q_70,w_${width}/${file}`
// One half of an image that shows before and after side by side
const half = (file: string, side: 'west' | 'east') => `${CLOUDINARY}/c_crop,g_${side},w_0.5,h_1.0/f_auto,q_70,w_640/${file}`

export const LIBRARY_IMAGES: LibraryImage[] = [
  // Max
  {
    id: 'max-portrait',
    url: 'https://ask.maxthunberg.com/images/max-profile-dark.webp',
    alt: { en: 'Max smiling, in a grey sweater', sv: 'Max som ler, i grå tröja' },
    about: 'Portrait of Max, warm tones. For who Max is, an about-me card or a profile.',
  },
  {
    id: 'max-portrait-purple',
    url: 'https://ask.maxthunberg.com/images/max-profile.png',
    alt: { en: 'Max smiling, in purple tones', sv: 'Max som ler, i lila toner' },
    about: 'The same portrait in purple, one of his favorite colors. For his favorite colors, or a playful about-me card.',
  },
  // Covers of the portfolio cases
  {
    id: 'checkout-cover',
    url: work('project-image-checkout-optimisation.png'),
    alt: { en: 'Two phones showing the new checkout, with delivery options and the customer details form', sv: 'Två mobiler med den nya kassan, med leveranssätt och formuläret för kunduppgifter' },
    about: 'Cover of the checkout optimisation case (Skyltmax).',
  },
  {
    id: 'image-archive-cover',
    url: work('project-image-image-archive-discoverability-1.png'),
    alt: { en: 'Symbols from the image archive on small signs: a horse, a heart, a stop sign and a smiley', sv: 'Symboler från bildarkivet på små skyltar: en häst, ett hjärta, en stoppskylt och en smiley' },
    about: 'Cover of the image archive search and discoverability case (Skyltmax).',
  },
  {
    id: 'product-preview-cover',
    url: work('project-image-product-preview.png'),
    alt: { en: 'A magnifying glass over an engraved sign that says Welcome', sv: 'Ett förstoringsglas över en graverad skylt där det står Welcome' },
    about: 'Cover of the product preview case (Skyltmax).',
  },
  {
    id: 'express-delivery-cover',
    url: work('project-image-express-delivery.png'),
    alt: { en: 'The Express Delivery website on a desktop screen: a road through a forest and the words The whole world', sv: 'Express Deliverys webbplats på en datorskärm: en väg genom en skog och orden The whole world' },
    about: 'Cover of the Express Delivery website redesign case.',
  },
  {
    id: 'sendify-cover',
    url: work('project-image-illustrations.png'),
    alt: { en: 'Isometric illustration of parcels on pallets, one strapped with orange bands', sv: 'Isometrisk illustration av paket på pallar, ett spänt med orangea band' },
    about: 'Cover of the Sendify illustration case.',
  },
  // Inside the cases
  {
    id: 'express-delivery-start',
    url: work('express-delivery-website-design-1.jpg', 960),
    alt: { en: 'Express Delivery start page: a road through a forested valley under the heading The whole world', sv: 'Express Deliverys startsida: en väg genom en skogsdal under rubriken The whole world' },
    about: 'Express Delivery: the start page.',
  },
  {
    id: 'express-delivery-services',
    url: work('express-delivery-website-design-2.jpg', 960),
    alt: { en: 'Express Delivery services: Express Dedicated Air and Road, each with a photo, a short text and a button', sv: 'Express Deliverys tjänster: Express Dedicated Air och Road, var och en med foto, kort text och knapp' },
    about: 'Express Delivery: the services page.',
  },
  {
    id: 'express-delivery-products',
    url: work('express-delivery-website-design-3.jpg', 960),
    alt: { en: 'Express Delivery products: semi-trailer truck, trailer and truck, with their measures and max weight', sv: 'Express Deliverys produkter: semitrailer, släp och lastbil, med mått och maxvikt' },
    about: 'Express Delivery: product cards with measures.',
  },
  {
    id: 'sendify-parcel',
    url: work('dhl-1.png', 480),
    alt: { en: 'Illustration: a parcel and two padded envelopes on a conveyor belt', sv: 'Illustration: ett paket och två vadderade kuvert på ett transportband' },
    about: 'Sendify illustration: parcels and envelopes, the smallest service.',
  },
  {
    id: 'sendify-pallet',
    url: work('tnt-express-1-1.png', 480),
    alt: { en: 'Illustration: boxes on a pallet on a conveyor belt', sv: 'Illustration: kartonger på en pall på ett transportband' },
    about: 'Sendify illustration: a pallet. Same perspective as the others, so they read as one system.',
  },
  {
    id: 'sendify-pallets',
    url: work('dhl-3.png', 480),
    alt: { en: 'Illustration: two stacked pallets of boxes on a conveyor belt', sv: 'Illustration: två staplade pallar med kartonger på ett transportband' },
    about: 'Sendify illustration: several pallets, the largest service.',
  },
  // Halves of before-and-after images, for BeforeAfter
  {
    id: 'checkout-2019',
    url: half('checkout-page-before-vs-after.png', 'west'),
    alt: { en: 'The checkout in December 2019: a long page with many fields and boxes', sv: 'Kassan i december 2019: en lång sida med många fält och rutor' },
    about: 'The checkout before the redesign, December 2019.',
  },
  {
    id: 'checkout-2023',
    url: half('checkout-page-before-vs-after.png', 'east'),
    alt: { en: 'The checkout in August 2023: numbered steps, a summary to the right and a calmer page', sv: 'Kassan i augusti 2023: numrerade steg, en sammanfattning till höger och en lugnare sida' },
    about: 'The checkout after the redesign, August 2023.',
  },
  {
    id: 'size-comparison-before',
    url: half('mobile-result-size-comparison.png', 'west'),
    alt: { en: 'Before: the sign on a bare brick wall, with the wall and product size in small text', sv: 'Före: skylten på en kal tegelvägg, med väggens och produktens mått i liten text' },
    about: 'Product preview on mobile before: size shown against a wall.',
  },
  {
    id: 'size-comparison-after',
    url: half('mobile-result-size-comparison.png', 'east'),
    alt: { en: 'After: the sign on a wall above a desk with a lamp, plants and a toy car, so its size is easy to judge', sv: 'Efter: skylten på en vägg ovanför ett skrivbord med lampa, växter och en leksaksbil, så storleken är lätt att förstå' },
    about: 'Product preview on mobile after: size shown next to everyday objects.',
  },
]

export const LIBRARY_CASES: LibraryCase[] = [
  {
    id: 'checkout', title: { en: 'Checkout optimisation', sv: 'Optimering av kassan' }, company: { en: 'Skyltmax', sv: 'Skyltmax' }, emoji: '🛒',
    url: 'https://maxthunberg.com/projects/checkout-page-optimisation/', imageId: 'checkout-cover',
    about: 'A/B-tested checkout: checkout conversion +6.91%, mobile +18.85%.',
  },
  {
    id: 'image-archive', title: { en: 'Image archive search', sv: 'Sök i bildarkivet' }, company: { en: 'Skyltmax', sv: 'Skyltmax' }, emoji: '🔎',
    url: 'https://maxthunberg.com/projects/image-archive-discoverability/', imageId: 'image-archive-cover',
    about: 'Search and discoverability in an online design tool across 20 markets: search coverage 40% to 80%+, conversion +18.92%.',
  },
  {
    id: 'product-preview', title: { en: 'Product preview on mobile', sv: 'Produktförhandsvisning i mobilen' }, company: { en: 'Skyltmax', sv: 'Skyltmax' }, emoji: '📱',
    url: 'https://maxthunberg.com/projects/make-product-preview-better/', imageId: 'product-preview-cover',
    about: 'Helping customers understand the size of a sign and trust what they buy.',
  },
  {
    id: 'express-delivery', title: { en: 'Express Delivery website', sv: 'Express Deliverys webbplats' }, company: { en: 'Agrowth', sv: 'Agrowth' }, emoji: '🚚',
    url: 'https://maxthunberg.com/projects/express-delivery-website-redesign/', imageId: 'express-delivery-cover',
    about: 'B2B logistics website redesign in six languages, built on IBM’s Carbon Design System.',
  },
  {
    id: 'sendify', title: { en: 'Sendify illustrations', sv: 'Illustrationer för Sendify' }, company: { en: 'Agrowth', sv: 'Agrowth' }, emoji: '📦',
    url: 'https://maxthunberg.com/projects/sendify-logistics-illustration-design/', imageId: 'sendify-cover',
    about: 'An illustration system that explains shipping services, every illustration in the same perspective.',
  },
  {
    id: 'miranda-sans', title: { en: 'Miranda Sans', sv: 'Miranda Sans' }, company: { en: 'Own project', sv: 'Eget projekt' }, emoji: '🔤',
    url: 'https://maxthunberg.com/projects/miranda-sans/',
    about: 'A typeface Max designed, free on Google Fonts.',
  },
]

export const LIBRARY_COMPARISONS: LibraryComparison[] = [
  {
    id: 'checkout-2019-2023',
    before: { imageId: 'checkout-2019', label: { en: 'December 2019', sv: 'December 2019' } },
    after: { imageId: 'checkout-2023', label: { en: 'August 2023', sv: 'Augusti 2023' } },
    about: 'The Skyltmax checkout before and after the redesign.',
  },
  {
    id: 'size-comparison',
    before: { imageId: 'size-comparison-before', label: { en: 'Before', sv: 'Före' } },
    after: { imageId: 'size-comparison-after', label: { en: 'After', sv: 'Efter' } },
    about: 'Product preview on mobile: how a customer judges the size of a sign, before and after.',
  },
]

export const LIBRARY_POLLS: LibraryPoll[] = [
  {
    id: 'pasta',
    question: { en: 'Which pasta wins?', sv: 'Vilken pasta vinner?' },
    options: [
      { value: 'lemon', label: { en: 'Lemon pasta', sv: 'Citronpasta' } },
      { value: 'pomodoro', label: { en: 'Pasta pomodoro', sv: 'Pasta pomodoro' } },
      { value: 'onion', label: { en: 'Creamy onion pasta', sv: 'Gräddig lökpasta' } },
      { value: 'mushroom', label: { en: 'Mushroom pasta', sv: 'Svamppasta' } },
    ],
    about: 'Max’s four favorite pastas. When the visitor asks about his favorite food.',
  },
]

// Real quotes about Max, with the person's permission. None yet: until there
// are, the agent isn't offered the Quote component at all.
export const LIBRARY_QUOTES: LibraryQuote[] = []

// Colors a Swatch may show: Max's favorites and the site's own
export const SWATCH_TOKENS = ['favorite-purple', 'favorite-orange', 'primary', 'highlight', 'link', 'info', 'success', 'warning', 'error'] as const
// The ones the visitor may try the site in
export const PREVIEW_TOKENS = ['favorite-purple', 'favorite-orange'] as const

export const pick = (text: LocalText, language: string) => (language === 'sv' ? text.sv : text.en)

const byId = <T extends { id: string }>(list: T[], id: unknown): T | undefined =>
  typeof id === 'string' ? list.find((item) => item.id === id) : undefined

export const libraryImage = (id: unknown) => byId(LIBRARY_IMAGES, id)
export const libraryCase = (id: unknown) => byId(LIBRARY_CASES, id)
export const libraryComparison = (id: unknown) => byId(LIBRARY_COMPARISONS, id)
export const libraryPoll = (id: unknown) => byId(LIBRARY_POLLS, id)
export const libraryQuote = (id: unknown) => byId(LIBRARY_QUOTES, id)

/** What the agent is told is in the library: ids and what each is for */
export function libraryForAgent() {
  return {
    images: LIBRARY_IMAGES.map(({ id, about }) => ({ id, about })),
    cases: LIBRARY_CASES.map(({ id, title, company, about }) => ({ id, title: title.en, company: company.en, about })),
    comparisons: LIBRARY_COMPARISONS.map(({ id, about }) => ({ id, about })),
    polls: LIBRARY_POLLS.map(({ id, about, options }) => ({ id, about, options: options.map((o) => o.label.en) })),
    quotes: LIBRARY_QUOTES.map(({ id, author, about }) => ({ id, author, about })),
    swatchTokens: [...SWATCH_TOKENS],
  }
}
