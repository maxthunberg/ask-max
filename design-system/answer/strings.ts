// The words the answer components write themselves, in English and Swedish.
// Everything else comes from whoever uses them (in chat: the agent, already
// in the visitor's language).

export type AnswerLanguage = 'en' | 'sv'

export const answerStrings = {
  en: {
    correct: 'Right!',
    wrong: 'Not quite.',
    next: 'Next question',
    seeScore: 'See my score',
    score: (right: number, total: number) => `${right} of ${total} right`,
    again: 'Try again',
    question: (n: number, total: number) => `Question ${n} of ${total}`,
    votes: (n: number) => (n === 1 ? '1 vote' : `${n} votes`),
    yourVote: 'Your vote',
    voteFailed: 'The vote didn’t go through. Try again in a while.',
    done: (n: number, total: number) => `${n} of ${total} done`,
    days: (n: number) => (n === 0 ? 'Today!' : n === 1 ? '1 day' : `${n} days`),
    turns: (age: number) => `Turns ${age}`,
    tryOnSite: 'Try the site in it',
    backToGreen: 'Back to green',
    trying: 'The site is in this color now',
    tapToFlip: 'Tap to turn',
    typeHere: 'Type something',
    size: 'Size',
    before: 'Before',
    after: 'After',
    compare: 'Drag to compare',
    previous: 'Previous',
    nextImage: 'Next',
    imageOf: (n: number, total: number) => `Image ${n} of ${total}`,
    helpful: 'Was this helpful?',
    yes: 'Yes',
    no: 'No',
    thanks: 'Thanks! That helps me get better.',
    openCase: 'Open the case',
  },
  sv: {
    correct: 'Rätt!',
    wrong: 'Inte riktigt.',
    next: 'Nästa fråga',
    seeScore: 'Se hur det gick',
    score: (right: number, total: number) => `${right} av ${total} rätt`,
    again: 'Försök igen',
    question: (n: number, total: number) => `Fråga ${n} av ${total}`,
    votes: (n: number) => (n === 1 ? '1 röst' : `${n} röster`),
    yourVote: 'Din röst',
    voteFailed: 'Rösten gick inte fram. Försök igen om en stund.',
    done: (n: number, total: number) => `${n} av ${total} klara`,
    days: (n: number) => (n === 0 ? 'I dag!' : n === 1 ? '1 dag' : `${n} dagar`),
    turns: (age: number) => `Fyller ${age}`,
    tryOnSite: 'Testa sidan i den',
    backToGreen: 'Tillbaka till grönt',
    trying: 'Sidan har den färgen nu',
    tapToFlip: 'Tryck för att vända',
    typeHere: 'Skriv något',
    size: 'Storlek',
    before: 'Före',
    after: 'Efter',
    compare: 'Dra för att jämföra',
    previous: 'Föregående',
    nextImage: 'Nästa',
    imageOf: (n: number, total: number) => `Bild ${n} av ${total}`,
    helpful: 'Var det här till hjälp?',
    yes: 'Ja',
    no: 'Nej',
    thanks: 'Tack! Det hjälper mig att bli bättre.',
    openCase: 'Öppna caset',
  },
}


export type AnswerStrings = (typeof answerStrings)['en']

export const stringsFor = (language?: string): AnswerStrings => (language === 'sv' ? answerStrings.sv : answerStrings.en)
