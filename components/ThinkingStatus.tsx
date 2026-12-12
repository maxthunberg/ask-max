"use client";

import { useState } from 'react';
import { ThinkingIndicator } from '@/design-system/chat/thinking-indicator';

// Status lines shown while Digital Max writes an answer. It always starts with
// one of the two opening lines, picked at random, then everything else
// (including the other opening line) in random order.
const STATUS_LINES = {
  en: {
    opening: ['Thinking initiated 🚀', 'Starting up the brain 🧠'],
    rest: [
      'Blacked out for a bit 😵‍💫',
      'Back to thinking 💭',
      'Slept badly last night 😴',
      'Grabbing a coffee first ☕',
      'Cooking up some pasta 🍝',
      'Asking the bunnies for advice 🐰',
      'Lining up the putt ⛳',
      'Untangling the Figma file 🧶',
      'Aligning with my stakeholders 🤝',
      'Trying not to over-explain 🤐',
      "Solving a Rubik's cube on the side 🧩",
      "Dusting off the piano 🎹",
      "Thinking three moves ahead ♟️",
      "Squeezing in a ping pong match 🏓",
      "One more round of CS 🎮",
      "Checking with Ebba ❤️",
      "Asking my big sister, she's 5 minutes older 👯",
      "Fixing something in the house 🔨",
      "Adjusting the kerning 🔤",
      "Feeding Benny the bunny 🥕",
      "Putting Thomas Stenström on repeat 🎶",
      "Hitting the gym, definitely not jogging 🏋️",
      "Squeezing lemons for the pasta 🍋",
      "Looking for my ball in the rough 🏌️",
      "Drawing it on a whiteboard first ✏️",
      "Daydreaming ☁️",
      "Reflecting 🪞",
      "Removing the bullshit 🧹",
      "Figuring out the meaning of life 🌌",
      "Breathing 🌬️",
    ],
  },
  sv: {
    opening: ['Tänkandet initierat 🚀', 'Startar upp hjärnan 🧠'],
    rest: [
      'Blackade ut en stund 😵‍💫',
      'Tillbaka till tänkandet 💭',
      'Sov dåligt i natt 😴',
      'Tar en kaffe först ☕',
      'Kokar lite pasta 🍝',
      'Frågar kaninerna om råd 🐰',
      'Läser greenen ⛳',
      'Reder ut Figma-filen 🧶',
      'Alignar med mina stakeholders 🤝',
      'Försöker att inte överförklara 🤐',
      "Löser en Rubiks kub vid sidan av 🧩",
      "Dammar av elpianot 🎹",
      "Tänker tre drag framåt ♟️",
      "Klämmer in en pingismatch 🏓",
      "En runda CS till 🎮",
      "Kollar med Ebba ❤️",
      "Frågar storasyster, hon är 5 minuter äldre 👯",
      "Fixar något i huset 🔨",
      "Justerar kerningen 🔤",
      "Matar Benny the bunny 🥕",
      "Sätter Thomas Stenström på repeat 🎶",
      "Gymmar, joggar definitivt inte 🏋️",
      "Pressar citron till pastan 🍋",
      "Letar efter bollen i ruffen 🏌️",
      "Ritar upp det på en whiteboard först ✏️",
      "Dagdrömmer ☁️",
      "Reflekterar 🪞",
      "Tar bort bullshiten 🧹",
      "Listar ut meningen med livet 🌌",
      "Andas 🌬️",
    ],
  },
};

const LINE_DURATION = 2000;

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ThinkingStatus({ language }: { language: 'en' | 'sv' }) {
  // Shuffled once per answer, as indexes into opening + rest so a language
  // switch keeps the order
  const [order] = useState(() => {
    const openingCount = STATUS_LINES.en.opening.length;
    const all = STATUS_LINES.en.opening.length + STATUS_LINES.en.rest.length;
    const first = Math.floor(Math.random() * openingCount);
    const others = Array.from({ length: all }, (_, i) => i).filter((i) => i !== first);
    return [first, ...shuffle(others)];
  });

  const { opening, rest } = STATUS_LINES[language];
  const lines = [...opening, ...rest];
  return <ThinkingIndicator lines={order.map((i) => lines[i])} interval={LINE_DURATION} />;
}
