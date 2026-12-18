// Scenarios to practise dynamic UI on: what Digital Max could send for real
// questions, with facts from the knowledge base and ids from the library.
// They show in the playground on /design-system, grouped as work and
// personal. Visitors' answers in "Max vs you" are made up, marked as such.

import type { A2uiExample } from './examples'

const V = '1.0'
const CATALOG = 'ask-max:v1'
const surface = (surfaceId: string, components: unknown[], extra: Record<string, unknown> = {}) => [
  { version: V, createSurface: { surfaceId, catalogId: CATALOG, components, ...extra } },
]
const reply = (userMessage: string) => ({ event: { name: 'reply', userMessage } })

export const scenarios: A2uiExample[] = [
  // ----- Work --------------------------------------------------------------
  {
    id: 'show-the-work', group: 'work', language: 'sv',
    title: 'Visa arbetet',
    description: '”Har du jobbat med e-handel?” Tre case som kort med omslag, var och en med en mening om varför den passar.',
    messages: surface('show-the-work', [
      { id: 'root', component: 'Column', children: ['c1', 'c2', 'c3'] },
      { id: 'c1', component: 'CaseCard', caseId: 'checkout', description: 'A/B-testad kassa: +6,91 % konvertering, +18,85 % på mobil.' },
      { id: 'c2', component: 'CaseCard', caseId: 'product-preview', description: 'Så att kunden förstår hur stor skylten blir, och litar på köpet.' },
      { id: 'c3', component: 'CaseCard', caseId: 'image-archive', description: 'Sök i 20 marknader: träffarna från 40 % till över 80 %.' },
    ]),
  },
  {
    id: 'checkout-before-after', group: 'work', language: 'sv',
    title: 'Före och efter: kassan',
    description: '”Hur såg kassan ut innan?” Dra i handtaget mellan december 2019 och augusti 2023, med resultatet under.',
    messages: surface('checkout-before-after', [
      { id: 'root', component: 'Column', children: ['compare', 'stats'] },
      { id: 'compare', component: 'BeforeAfter', comparisonId: 'checkout-2019-2023' },
      { id: 'stats', component: 'Row', children: ['s1', 's2'] },
      { id: 's1', component: 'Stat', value: '+6,91 %', label: 'Konvertering i kassan' },
      { id: 's2', component: 'Stat', value: '+18,85 %', label: 'Konvertering på mobil' },
    ]),
  },
  {
    id: 'size-before-after', group: 'work', language: 'sv',
    title: 'Före och efter: storlek',
    description: '”Vad förbättrade du i förhandsvisningen?” Skylten mot en kal vägg, och sedan bredvid vardagssaker.',
    messages: surface('size-before-after', [{ id: 'root', component: 'BeforeAfter', comparisonId: 'size-comparison' }]),
  },
  {
    id: 'express-gallery', group: 'work', language: 'sv',
    title: 'Galleri: Express Delivery',
    description: '”Kan jag se sajten?” Tre skärmar att svepa mellan, och caset under.',
    messages: surface('express-gallery', [
      { id: 'root', component: 'Column', children: ['gallery', 'case'] },
      { id: 'gallery', component: 'Gallery', imageIds: ['express-delivery-start', 'express-delivery-services', 'express-delivery-products'], caption: 'Startsidan, tjänsterna och produkterna. Sex språk, byggt på IBM:s Carbon.' },
      { id: 'case', component: 'CaseCard', caseId: 'express-delivery', description: 'Hela caset, från startup-känsla till mogen B2B-sajt.' },
    ]),
  },
  {
    id: 'sendify-gallery', group: 'work', language: 'sv',
    title: 'Galleri: Sendify',
    description: '”Hur gjorde du illustrationerna?” Tre av dem bredvid varandra: samma perspektiv, så de läses som ett system.',
    messages: surface('sendify-gallery', [
      { id: 'root', component: 'Gallery', imageIds: ['sendify-parcel', 'sendify-pallet', 'sendify-pallets'], caption: 'Samma perspektiv i alla, från ett paket till flera pallar.' },
    ]),
  },
  {
    id: 'results-chart', group: 'work', language: 'sv',
    title: 'Resultat i staplar',
    description: '”Vad har dina A/B-tester gett?” Tre konverteringslyft av samma slag, så de går att jämföra.',
    messages: surface('results-chart', [
      {
        id: 'root', component: 'BarChart', title: 'Ökad konvertering',
        items: [
          { label: 'Kassan, alla', value: 6.91, valueText: '+6,91 %' },
          { label: 'Kassan, mobil', value: 18.85, valueText: '+18,85 %' },
          { label: 'Bildarkivet', value: 18.92, valueText: '+18,92 %' },
        ],
      },
    ]),
  },
  {
    id: 'cases-table', group: 'work', language: 'sv',
    title: 'Casen i en tabell',
    description: '”Vad har du gjort för vilka?” Fyra case på samma punkter: kund, vad och resultat.',
    messages: surface('cases-table', [
      {
        id: 'root', component: 'Table', caption: 'Fyra case: kund, vad och resultat',
        columns: ['Case', 'Kund', 'Vad', 'Resultat'],
        rows: [
          ['Kassan', 'Skyltmax', 'A/B-testad kassa', '+6,91 % konvertering'],
          ['Bildarkivet', 'Skyltmax', 'Sök i 20 marknader', 'Träffar 40 % → 80 %+'],
          ['Express Delivery', 'Agrowth', 'B2B-sajt, sex språk', 'Byggd på Carbon'],
          ['Sendify', 'Agrowth', 'Illustrationssystem', 'Tjänsterna blev begripliga'],
        ],
      },
    ]),
  },
  {
    id: 'prioritise-matrix', group: 'work', language: 'sv',
    title: 'Prioritera 2×2',
    description: '”Hur väljer du vad som görs först?” Effekt mot insats, med vad som hamnar var.',
    messages: surface('prioritise-matrix', [
      {
        id: 'root', component: 'Matrix', xAxis: 'Insats', yAxis: 'Effekt',
        quadrants: [
          { title: 'Gör först', items: ['Stor effekt, liten insats'] },
          { title: 'Planera', items: ['Stor effekt, men kräver mycket'] },
          { title: 'Om det finns tid', items: ['Litet och enkelt'] },
          { title: 'Låt bli', items: ['Mycket jobb, lite effekt'] },
        ],
      },
    ]),
  },
  {
    id: 'prepare-checklist', group: 'work', language: 'sv',
    title: 'Checklista: inför samtalet',
    description: '”Vad ska jag förbereda innan vi pratar?” Saker besökaren bockar av själv. Inget skickas.',
    messages: surface('prepare-checklist', [
      {
        id: 'root', component: 'Checklist', title: 'Inför samtalet med Max',
        items: ['Rollen och teamet i två meningar', 'Er största utmaning just nu', 'Hur ni ser att design fungerar', 'Några tider som passar'],
      },
    ]),
  },

  // ----- Personal ----------------------------------------------------------
  {
    id: 'favorite-colors', group: 'personal', language: 'sv',
    title: 'Favoritfärger',
    description: '”Vad är din favoritfärg?” Lila och orange som färgrutor med riktiga tokens. ”Testa sidan i den” byter sajtens accentfärg tills du går tillbaka till grönt.',
    messages: surface('favorite-colors', [
      { id: 'root', component: 'Column', children: ['swatch', 'me'] },
      {
        id: 'swatch', component: 'Swatch', tryOnSite: true,
        colors: [
          { token: 'favorite-purple', label: 'Lila', note: 'Väldigt svag för den' },
          { token: 'favorite-orange', label: 'Orange', note: 'Märks det här på sidan? 😎' },
        ],
      },
      { id: 'me', component: 'ProfileCard', imageId: 'max-portrait-purple', name: 'Max, i lila', description: 'Det kanske märks här på sidan haha' },
    ]),
  },
  {
    id: 'quiz', group: 'personal', language: 'sv',
    title: 'Hur väl känner du Max?',
    description: 'Fem frågor ur kunskapsbasen, rättade direkt. Allt händer i webbläsaren.',
    messages: surface('quiz', [
      {
        id: 'root', component: 'Quiz', title: 'Hur väl känner du Max?',
        questions: [
          { question: 'Vad heter Max kaniner?', options: ['Mysan och Bosse', 'Lilla My och Benny', 'Benny och Björn'], answer: 1, explanation: 'Lilla My, som kallas Mysan, och Benny.' },
          { question: 'Vilket handicap har Max i golf i dag?', options: ['2,8', '12', '+0,5'], answer: 0, explanation: '2,8 i dag. Som lägst var det +0,5.' },
          { question: 'Hur mycket äldre är tvillingsystern Miranda?', options: ['5 minuter', '20 minuter', '1 timme'], answer: 0, explanation: 'Fem minuter. Max ser det som att han är född gentleman.' },
          { question: 'Vilka färger är Max svag för?', options: ['Grönt och gult', 'Lila och orange', 'Blått och rött'], answer: 1, explanation: 'Lila och orange. Det kanske märks på sidan.' },
          { question: 'Vad är inte Max grej?', options: ['Att gymma', 'Pingis', 'Att jogga'], answer: 2, explanation: 'Att springa och jogga är inte hans grej.' },
        ],
        results: ['Vi får ta en fika och lära känna varandra!', 'En bra början!', 'Du har koll!', 'Full pott. Vi borde nog redan känna varandra 😄'],
      },
    ]),
  },
  {
    id: 'pasta-poll', group: 'personal', language: 'sv',
    title: 'Rösta: vilken pasta?',
    description: '”Vad är din favoritmat?” Omröstning om de fyra favoriterna. Live räknas rösterna i edge-funktionen; här i minnet.',
    messages: surface('pasta-poll', [{ id: 'root', component: 'Poll', pollId: 'pasta' }]),
  },
  {
    id: 'golf', group: 'personal', language: 'sv',
    title: 'Golf: skala och tidslinje',
    description: '”Vad har du för handicap?” En skala där lägre är bättre, så bättre ligger till höger, och vägen från satsning till skoj.',
    messages: surface('golf', [
      { id: 'root', component: 'Column', children: ['hcp', 'story'] },
      {
        id: 'hcp', component: 'Meter', label: 'Handicap i dag', value: 2.8, valueText: '2,8', min: -2, max: 36, reverse: true,
        startLabel: '36', endLabel: '+2', markers: [{ value: -0.5, label: '+0,5, som lägst' }],
      },
      {
        id: 'story', component: 'Timeline',
        items: [
          { title: 'Satsade seriöst', description: 'I flera år, som sin egen tränare.' },
          { title: 'Söndag kl. 06, bussen till Alvesta', description: 'Där insåg han att det fick räcka.' },
          { title: 'I dag', description: 'Spelar för att det är roligt.' },
        ],
      },
    ]),
  },
  {
    id: 'love-meter', group: 'personal', language: 'sv',
    title: 'Max-o-metern',
    description: 'En skala med två markörer: det Max älskar och det som inte är hans grej.',
    messages: surface('love-meter', [
      { id: 'root', component: 'Meter', label: 'Hur mycket Max gillar…', startLabel: 'Inte min grej', endLabel: 'Älskar', markers: [{ value: 100, label: 'Pasta, alla sorter 🍝' }, { value: 4, label: 'Att jogga 🏃' }] },
    ]),
  },
  {
    id: 'bunnies', group: 'personal', language: 'sv',
    title: 'Kaninerna',
    description: '”Har du husdjur?” Två profilkort med emoji, eftersom det inte finns foton av dem i biblioteket än.',
    messages: surface('bunnies', [
      { id: 'root', component: 'Grid', columns: 2, children: ['my', 'benny'] },
      { id: 'my', component: 'ProfileCard', emoji: '🐰', name: 'Lilla My', description: 'Kallas Mysan' },
      { id: 'benny', component: 'ProfileCard', emoji: '🐰', name: 'Benny', description: 'Benny the bunny är ett otroligt bra namn' },
    ]),
  },
  {
    id: 'typeface', group: 'personal', language: 'sv',
    title: 'Testa Miranda Sans',
    description: '”Har du gjort ett typsnitt?” Skriv vad som helst och se det i Miranda Sans, i storlekarna från typskalan.',
    messages: surface('typeface', [
      { id: 'root', component: 'Column', children: ['tester', 'case'] },
      { id: 'tester', component: 'TypeTester', font: 'miranda-sans', sample: 'Hej från Miranda Sans' },
      { id: 'case', component: 'CaseCard', caseId: 'miranda-sans', description: 'Gratis på Google Fonts.' },
    ]),
  },
  {
    id: 'surprises', group: 'personal', language: 'sv',
    title: 'Vändkort: oväntat',
    description: '”Berätta något oväntat om dig.” Fyra kort att vända, ett i taget.',
    messages: surface('surprises', [
      { id: 'root', component: 'Grid', columns: 2, children: ['piano', 'cube', 'font', 'chess'] },
      { id: 'piano', component: 'RevealCard', emoji: '🎹', title: 'Ett instrument', text: 'Max spelar piano, även om elpianot dammar lite ibland.' },
      { id: 'cube', component: 'RevealCard', emoji: '🧩', title: 'Ett pussel', text: 'Han kan lösa en Rubiks kub.' },
      { id: 'font', component: 'RevealCard', emoji: '🔤', title: 'Bokstäver', text: 'Han har designat ett eget typsnitt, Miranda Sans.' },
      { id: 'chess', component: 'RevealCard', emoji: '♟️', title: 'Två spel', text: 'Pingis och schack.' },
    ]),
  },
  {
    id: 'about-me', group: 'personal', language: 'sv',
    title: 'Om mig: bento',
    description: '”Vem är du utanför jobbet?” Små fakta i ett rutnät, en med foto. Tryck på en ruta så frågar du om den.',
    messages: surface('about-me', [
      { id: 'root', component: 'Grid', columns: 2, children: ['me', 'food', 'golf', 'music', 'pets', 'nope'] },
      { id: 'me', component: 'Tile', imageId: 'max-portrait', label: 'Max', value: 'Uppvuxen i Växjö' },
      { id: 'food', component: 'Tile', emoji: '🍝', label: 'Favoritmat', value: 'Pasta, alla sorter', action: reply('Vilken pasta är bäst?') },
      { id: 'golf', component: 'Tile', emoji: '⛳', label: 'Golf', value: '2,8 i handicap', action: reply('Berätta om golfen') },
      { id: 'music', component: 'Tile', emoji: '🎵', label: 'Musik', value: 'Svensk pop och Muse', action: reply('Vad lyssnar du på?') },
      { id: 'pets', component: 'Tile', emoji: '🐰', label: 'Husdjur', value: 'Två kaniner', action: reply('Berätta om kaninerna') },
      { id: 'nope', component: 'Tile', emoji: '🏃', label: 'Inte min grej', value: 'Att jogga' },
    ]),
  },
  {
    id: 'birthday', group: 'personal', language: 'sv',
    title: 'Nedräkning: födelsedag',
    description: '”När fyller du år?” Dagarna och åldern räknas i webbläsaren, så de blir aldrig fel.',
    messages: surface('birthday', [{ id: 'root', component: 'Countdown', month: 5, day: 17, label: 'till Max fyller år, 17 maj', birthYear: 1991 }]),
  },
  {
    id: 'music', group: 'personal', language: 'sv',
    title: 'Musik i flikar',
    description: '”Vad lyssnar du på?” Svenskt och internationellt i två flikar.',
    messages: surface('music', [
      { id: 'root', component: 'Tabs', tabs: [{ title: 'Svensk pop', child: 'sv' }, { title: 'Internationellt', child: 'int' }] },
      { id: 'sv', component: 'Row', children: ['a1', 'a2', 'a3'] },
      { id: 'a1', component: 'Badge', text: 'Thomas Stenström' },
      { id: 'a2', component: 'Badge', text: 'Felicia Takman' },
      { id: 'a3', component: 'Badge', text: 'Veronica Maggio' },
      { id: 'int', component: 'Row', children: ['b1', 'b2', 'b3', 'b4'] },
      { id: 'b1', component: 'Badge', text: 'Muse' },
      { id: 'b2', component: 'Badge', text: 'Imagine Dragons' },
      { id: 'b3', component: 'Badge', text: 'Ava Max' },
      { id: 'b4', component: 'Badge', text: 'Dua Lipa' },
    ]),
  },
  {
    id: 'max-vs-you', group: 'personal', language: 'sv',
    title: 'Max vs dig: frågorna',
    description: 'Besökaren svarar på samma frågor som Max. ”Jämför oss” skickar svaren som nästa meddelande (se loggen). Agenten svarar med jämförelsen i nästa exempel.',
    messages: surface('max-vs-you', [
      { id: 'root', component: 'Card', child: 'form' },
      { id: 'form', component: 'Column', children: ['title', 'color', 'food', 'weekend', 'send'] },
      { id: 'title', component: 'Heading', size: 'label', text: 'Tre snabba frågor' },
      {
        id: 'color', component: 'ChoicePicker', label: 'Din favoritfärg', displayStyle: 'chips',
        options: [{ label: 'Lila', value: 'Lila' }, { label: 'Orange', value: 'Orange' }, { label: 'Blå', value: 'Blå' }, { label: 'Grön', value: 'Grön' }, { label: 'Annan', value: 'Annan' }],
        value: { '@path': '/form/color' },
      },
      {
        id: 'food', component: 'ChoicePicker', label: 'Din favoritmat', displayStyle: 'chips',
        options: [{ label: 'Pasta', value: 'Pasta' }, { label: 'Tacos', value: 'Tacos' }, { label: 'Sushi', value: 'Sushi' }, { label: 'Annat', value: 'Annat' }],
        value: { '@path': '/form/food' },
      },
      { id: 'weekend', component: 'TextField', label: 'Din perfekta helg', placeholder: 'T.ex. vandra och laga mat', value: { '@path': '/form/weekend' } },
      {
        id: 'send', component: 'Button', variant: 'primary', child: 'send_label',
        action: { event: { name: 'submit', userMessage: 'Här är mina svar', context: { Färg: { '@path': '/form/color' }, Mat: { '@path': '/form/food' }, Helg: { '@path': '/form/weekend' } } } },
      },
      { id: 'send_label', component: 'Text', text: 'Jämför oss' },
    ], { dataModel: { form: { color: [], food: [], weekend: '' } } }),
  },
  {
    id: 'max-vs-you-result', group: 'personal', language: 'sv',
    title: 'Max vs dig: svaret',
    description: 'Agentens svar på formuläret: en tabell sida vid sida och det ni har gemensamt. Besökarens svar här är påhittade.',
    messages: surface('max-vs-you-result', [
      { id: 'root', component: 'Column', children: ['table', 'common'] },
      {
        id: 'table', component: 'Table', caption: 'Max och du, sida vid sida',
        columns: ['', 'Max', 'Du'],
        rows: [['Färg', 'Lila och orange', 'Orange'], ['Mat', 'Pasta, alla sorter', 'Pasta'], ['Helg', 'Gamea, golf och event', 'Vandra och laga mat']],
      },
      { id: 'common', component: 'Alert', variant: 'success', title: 'Ni har gemensamt', text: 'Orange och pasta. Det räcker långt.' },
    ]),
  },
]
