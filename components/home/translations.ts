import type { Language } from '@/utils/conversation';

// The page's fixed texts in English and Swedish
export const translations = {
  en: {
    home: "Home",
    portfolio: "Cases",
    comingSoon: "Coming soon",
    heroTitle: "The most talkative portfolio you will ever meet",
    heroSubtitle: "It's like talking to me, just without the calendar gymnastics.",
    title: "This is me",
    subtitle: "Currently UX Lead at Volvo Group",
    placeholder: "Ask me about UX, leadership or whatever you feel like",
    disclaimer: "Just like the real Max, my digital twin can also make mistakes.",
    // Coming Soon Modal
    comingSoonTitle: "Coming soon",
    comingSoonDescription: "Here's what I'm planning to improve in the future:",
    comingSoonClose: "Close",
    // Coming Soon Plans
    plan1Title: "More life-like Max",
    plan1Description: "Train the model on significantly more material about me and test it rigorously to create a more \"life-like\" Max",
    plan2Title: "Visual content in chat",
    plan2Description: "Build in support for displaying visual images and materials as responses in the chat",
    plan3Title: "Learning resources",
    plan3Description: "Describe how the website was built and provide support for people who want to learn how"
  },
  sv: {
    home: "Hem",
    portfolio: "Cases",
    comingSoon: "Kommer snart",
    heroTitle: "Den mest pratsamma portfolio du någonsin kommer att träffa",
    heroSubtitle: "Det är som att ta del av mina tankar om design och ledarskap, fast utan kalendargymnastiken.",
    title: "Det här är jag",
    subtitle: "För närvarande UX Lead på Volvo Group",
    placeholder: "Fråga mig om UX, ledarskap eller vad du vill",
    disclaimer: "Precis som den riktiga Max kan min digitala tvilling också göra misstag.",
    // Coming Soon Modal
    comingSoonTitle: "Kommer snart",
    comingSoonDescription: "Här är vad jag planerar att förbättra i framtiden:",
    comingSoonClose: "Stäng",
    // Coming Soon Plans
    plan1Title: "Mer livaktig Max",
    plan1Description: "Träna modellen på betydligt mer material om mig och testa rigoröst för att skapa en mer \"livaktig\" Max",
    plan2Title: "Visuellt innehåll i chatten",
    plan2Description: "Bygga in stöd för att visa bilder och material som svar i chatten",
    plan3Title: "Läranderesurser",
    plan3Description: "Beskriva hur webbplatsen byggdes och ge stöd till personer som vill lära sig hur"
  }
} satisfies Record<Language, Record<string, string>>;

export type Translations = (typeof translations)[Language];
