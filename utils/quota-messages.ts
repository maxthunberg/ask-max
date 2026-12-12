import type { Language } from './conversation';

// What the chat says when the OpenAI quota has run out. The first time a pun,
// then a few random ones, then more and more sarcastic.
const QUOTA_EXCEEDED_MESSAGES = {
  en: [
    "Oops! Max has talked too much today. Even digital me needs to recharge. Try again tomorrow!",
    "Max's AI brain has hit its daily word limit. Turns out I'm chattier than I thought. Come back tomorrow?",
    "I've exceeded my daily quota of brilliant insights. (Okay, maybe just my API limit.) See you tomorrow!",
    "My digital clone just ran out of coffee. Translation: quota exceeded. Let's chat again tomorrow!",
    "Too many questions today! My AI self is taking a power nap. Check back tomorrow when I'm recharged.",
    "Quota exceeded! Apparently there's a limit to how much wisdom I can dispense in one day. Try me tomorrow?",
    "I've hit my daily conversation limit. Even AI Max needs boundaries. Let's reconnect tomorrow!",
    "My API tokens have left the building. (Quota exceeded.) But I'll be back tomorrow, fully restocked!",
    "Too popular for my own good! Daily quota reached. Circle back tomorrow and I'll be ready to chat.",
    "I've used up all my daily chat credits. Think of it as me being responsibly frugal with API calls. Tomorrow?",
    "The chatbot has clocked out for the day. Union rules, you know. See you tomorrow!",
    "My neural networks need their beauty sleep. Quota maxed out. Come back when I'm fresh!",
    "I've hit my daily limit of profound UX insights. (It's measured in tokens, apparently.) Try tomorrow?",
    "Out of order! Well, not really. Just out of API credits. Back in business tomorrow!",
    "The AI well has run dry today. Check back tomorrow when it's replenished!",
    "I've reached my conversational capacity for today. Even algorithms need breaks!",
    "Daily quota: MAXED. (See what I did there?) Let's chat again tomorrow!",
    "My digital brain is officially fried for today. Tomorrow's a new day with a fresh quota!",
    "Gone fishing for more API credits. Be back tomorrow with a full tank!",
    "I've talked myself out today. Literally. Quota exceeded. See you tomorrow!"
  ],
  sv: [
    "Hoppsan! Max har pratat för mycket idag. Även digitala jag behöver ladda batterierna. Testa igen imorgon!",
    "Max AI-hjärna har nått sin dagliga ordgräns. Tydligen är jag mer pratglad än jag trodde. Kom tillbaka imorgon?",
    "Jag har överskridit min dagliga kvot av briljanta insikter. (Okej, kanske bara min API-gräns.) Ses imorgon!",
    "Min digitala klon har slut på kaffe. Översättning: kvot överskriden. Vi chattar igen imorgon!",
    "För många frågor idag! Mitt AI-jag tar en tupplur. Kom tillbaka imorgon när jag är uppladdad.",
    "Kvot överskriden! Tydligen finns det en gräns för hur mycket visdom jag kan dela ut på en dag. Testa imorgon?",
    "Jag har nått min dagliga konversationsgräns. Även AI-Max behöver gränser. Vi hörs imorgon!",
    "Mina API-tokens har lämnat byggnaden. (Kvot överskriden.) Men jag är tillbaka imorgon, fullt påfylld!",
    "För populär för mitt eget bästa! Daglig kvot nådd. Kom tillbaka imorgon så är jag redo att chatta.",
    "Jag har använt upp alla mina dagliga chattcredits. Se det som att jag är ansvarsfull med API-anrop. Imorgon?",
    "Chatboten har stämplat ut för dagen. Fackliga regler, you know. Ses imorgon!",
    "Mina neurala nätverk behöver sin skönhetssömn. Kvot maxad. Kom tillbaka när jag är fräsch!",
    "Jag har nått min dagliga gräns av djupa UX-insikter. (Det mäts i tokens, tydligen.) Testa imorgon?",
    "Ur funktion! Ja, inte riktigt. Bara slut på API-credits. Tillbaka i verksamheten imorgon!",
    "AI-brunnen har torkat ut idag. Kom tillbaka imorgon när den är påfylld!",
    "Jag har nått min konversationskapacitet för idag. Även algoritmer behöver pauser!",
    "Daglig kvot: MAXAD. (Ser du vad jag gjorde där?) Vi chattar igen imorgon!",
    "Min digitala hjärna är officiellt stekt för idag. Imorgon är en ny dag med en ny kvot!",
    "Har gått och fiskat efter fler API-credits. Tillbaka imorgon med full tank!",
    "Jag har pratat slut på mig själv idag. Bokstavligen. Kvot överskriden. Ses imorgon!"
  ]
};

const SARCASTIC_QUOTA_MESSAGES = {
  en: [
    "I understand you want to try it out to see what happens. But I really can't talk to you more today.",
    "Still here? I admire your persistence, but the answer remains the same: quota exceeded. Tomorrow is your friend.",
    "Okay, I see what you're doing. Testing if the message changes? It does! But the quota is still exceeded. Come back tomorrow.",
    "At this point, we're basically in a committed relationship. Too bad I still can't answer your questions. Quota's maxed. Tomorrow?",
    "Look, I appreciate the dedication, but repeatedly asking won't conjure up more API credits. Tomorrow. Please.",
    "We're really doing this, huh? For the 6th time: Can't talk. Quota exceeded. Tomorrow exists for a reason.",
    "So for the 7th time: Can't talk, maxed out my limit, etc etc etc etc. Ask me again and I'll just show you a spinning loading wheel. No answer. Just loading. Forever. Try me.",
  ],
  sv: [
    "Jag förstår att du vill testa vad som händer. Men jag kan verkligen inte prata med dig mer idag.",
    "Fortfarande här? Jag beundrar din ihärdighet, men svaret är detsamma: kvot överskriden. Imorgon är din vän.",
    "Okej, jag ser vad du gör. Testar om meddelandet ändras? Det gör det! Men kvoten är fortfarande överskriden. Kom tillbaka imorgon.",
    "Vid det här laget är vi typ i ett seriöst förhållande. Synd bara att jag fortfarande inte kan svara på dina frågor. Kvot maxad. Imorgon?",
    "Lyssna, jag uppskattar dedikationen, men att fråga upprepade gånger kommer inte trolla fram fler API-credits. Imorgon. Snälla.",
    "Gör vi verkligen detta? För sjätte gången: Kan inte prata. Kvot överskriden. Imorgon finns av en anledning.",
    "Så för sjunde gången: Kan inte prata, maxat min gräns, etc etc etc etc. Fråga mig igen så visar jag bara en snurrande laddningshjul. Inget svar. Bara laddning. För evigt. Testa mig.",
  ]
};

// The message for the nth time in a row the quota was hit. null from the 11th
// time on: then the chat just keeps loading, as the last message promises.
export function quotaMessage(count: number, language: Language): string | null {
  if (count > 10) return null;
  if (count === 1) {
    return language === "sv"
      ? "Ser ut som att jag är bokstavligen MAXAD! 😅 (ser du vad jag gjorde där? 😉) Min API-kvot har nått sin gräns. Kom tillbaka imorgon när jag är fräsch, eller kontakta riktiga mig via [LinkedIn](https://www.linkedin.com/in/maxthunberg) eller [email](mailto:max@maxthunberg.com)."
      : "Looks like I'm literally MAXED out! 😅 (see what I did there? 😉) My API quota has hit its limit. Come back tomorrow when I'm fresh, or contact the real me via [LinkedIn](https://www.linkedin.com/in/maxthunberg) or [email](mailto:max@maxthunberg.com).";
  }
  if (count <= 3) {
    const messages = QUOTA_EXCEEDED_MESSAGES[language];
    return messages[Math.floor(Math.random() * messages.length)];
  }
  const sarcastic = SARCASTIC_QUOTA_MESSAGES[language];
  return sarcastic[Math.min(count - 4, sarcastic.length - 1)];
}
