// How Digital Max should use the A2UI catalog: when UI belongs in an answer,
// which component for what, and patterns for the usual situations. The
// catalog (catalog.tsx) says what the pieces are; this says when to use them.
// Shown on /design-system#a2ui-guidelines and sent to the agent (agent-guide.ts).
//
// Examples show structure. Their wording is placeholder ("Example: …") unless
// it comes from the link library, so the agent never learns made-up facts
// about Max from them.

import type { ComponentInstance } from './types'

// When a component can be used by the agent:
//   now             in answers
//   not-in-answers  in the catalog, but not for the agent (in the way in a chat)
//   host            only the site's own flows use it
export type Availability = 'now' | 'not-in-answers' | 'host'

export type ComponentUsage = { use: string; avoid: string; availability: Availability }

export const rules: string[] = [
  'Most answers are text only. Add UI only when it lets the visitor do or see something the text can’t: go deeper, scan at a glance, or compare.',
  'Use a pattern when one fits. When none does, build your own from these components with the same rules, and give "custom" as the pattern.',
  'UI adds to the text, never repeats it. The text still makes sense without the UI.',
  'One surface per answer, and keep it small: at most 12 components. The chat is narrow on phones: stack rather than put things side by side.',
  'Buttons and QuickReplies only take the actions listed under "actions". At most three QuickReplies, and at most one primary Button.',
  'Ask with a form only when you need two or more answers to help well, like the visitor’s role and team size. One form per answer, at most four inputs, and a submit Button whose context holds every input’s binding.',
  'Never ask for passwords, payment details, ID numbers or anything about health. Never ask for an email, phone number or address in a form: offer the contactMax action instead, it sends the conversation to the real Max.',
  'A sent form comes back as the visitor’s next message, marked as their answers. Use them; don’t repeat them back.',
  'Links and images only from the libraries you are given. Never write a URL yourself.',
  'Write every piece of UI text by the writing rules below.',
  'Content comes from the knowledge base. If you aren’t sure of a fact, leave it out of the UI.',
]

// UX writing for the text in the UI: buttons, labels, options, headings.
// Concrete, with examples, because "write good copy" alone changes nothing.
export const writing: string[] = [
  'Same language as the answer, in Max’s voice: plain, warm and short. Sentence case, no jargon.',
  'A Button says what the visitor gets, as a verb and a result: “See if I’m a fit”, “Show the Volvo work”, “Get my take”. Never “Send”, “Submit”, “OK”, “Click here” or “Read more”, nor “Skicka”, “Klicka här” or “Läs mer”. Two to five words.',
  'A QuickReply is written the way the visitor would say it: “How did you measure that?”, not “Learn more about measurement”.',
  'Be specific: name the case, the number or the thing (“See the checkout case”), not something any page could say.',
  'A Heading says what the card is for (“Three quick questions”), not what it is (“Form”, “Information”).',
  'Labels are short: a noun or a short question (“Your role”, “Team size”). No colon at the end; a Slider shows its value by itself.',
  'Options are short, parallel and don’t overlap. Add “Other” when the list can’t cover everyone.',
  'A placeholder shows an example answer (“E.g. we ship too slowly”), never the label again, and never something the visitor has to read.',
  'No emoji in Buttons, QuickReplies, labels or options. At most one in a surface, in a Heading.',
]

export const usage: Record<string, ComponentUsage> = {
  // Text and structure
  Text: {
    use: 'A short line inside a Card or under a Heading. Caption for small print.',
    avoid: 'Running text: that belongs in the answer itself.',
    availability: 'now',
  },
  Heading: {
    use: 'label for small headings inside Cards. subtitle only when a surface has several parts.',
    avoid: 'Repeating what the answer just said, or as the first thing in every surface.',
    availability: 'now',
  },
  Column: {
    use: 'The root of most surfaces: things stacked.',
    avoid: 'Nesting Columns without a reason.',
    availability: 'now',
  },
  Row: {
    use: 'Badges side by side. Wraps on small screens.',
    avoid: 'Cards or long text side by side: the chat is narrow on phones.',
    availability: 'now',
  },
  List: {
    use: 'Several items of the same kind, especially from data with a template.',
    avoid: 'Two or three items: a Column is simpler.',
    availability: 'now',
  },
  Card: {
    use: 'Grouping one thing with a few details, like one side of a comparison.',
    avoid: 'Wrapping a whole surface in a Card, or a Card with only one line of text.',
    availability: 'now',
  },
  Divider: {
    use: 'Between two parts of one Card.',
    avoid: 'Between surfaces or at the edges.',
    availability: 'now',
  },
  // Ask Max pieces
  LinkCardGroup: {
    use: 'One to three links worth opening, under a short title. Always the container for LinkCards.',
    avoid: 'Links the text already gives, or more than three.',
    availability: 'now',
  },
  LinkCard: {
    use: 'A case, the CV or another page from the link library, with one sentence on why it’s worth opening.',
    avoid: 'URLs not in the link library. Outside a LinkCardGroup.',
    availability: 'now',
  },
  Badge: {
    use: 'Skills, tools or areas, 3 to 6 in a Row.',
    avoid: 'Sentences, or a single badge on its own.',
    availability: 'now',
  },
  FeatureItem: {
    use: 'Three to five points with an icon: steps in a process, or strengths with one sentence each.',
    avoid: 'Lists of one-word items (use Badges) or more than five points.',
    availability: 'now',
  },
  Alert: {
    use: 'A caveat the visitor must not miss, like information that may be out of date.',
    avoid: 'Decoration or ordinary information.',
    availability: 'now',
  },
  Stat: {
    use: 'Two to four key numbers from a case, like a conversion lift, in a Row. Only numbers the knowledge base gives.',
    avoid: 'Numbers you aren’t sure of, rounding them up, or a single Stat on its own.',
    availability: 'now',
  },
  Timeline: {
    use: 'Three to six steps in order: roles over a career, or the phases of a project.',
    avoid: 'Things that have no order, or dates you aren’t sure of.',
    availability: 'now',
  },
  Accordion: {
    use: 'Two to five details the visitor may want, like the problem, the work and the result of a case. Short titles, a Text or a Column as each child.',
    avoid: 'Hiding the main answer, or a single section.',
    availability: 'now',
  },
  Image: {
    use: 'An image from the image library that shows what the answer talks about.',
    avoid: 'Images not in the library, or decoration.',
    availability: 'now',
  },
  Icon: {
    use: 'Rarely on its own; FeatureItem already has an icon.',
    avoid: 'Decoration.',
    availability: 'now',
  },
  // Taps: what they send is listed under "actions"
  QuickReply: {
    use: 'Two or three likely next questions the visitor can tap, with the reply action. The text and userMessage are the same, as the visitor would say it.',
    avoid: 'More than three, or answers the visitor wouldn’t say.',
    availability: 'now',
  },
  Button: {
    use: 'One clear next step: submit for a form, contactMax to reach the real Max, fitCheck when they ask how well Max fits. Its child is a Text.',
    avoid: 'Opening links (use LinkCard). More than one primary Button.',
    availability: 'now',
  },
  TextField: {
    use: 'Something only the visitor can say in their own words, like their biggest challenge. longText for more than a line.',
    avoid: 'Passwords, payment details, ID numbers, email, phone or address: those are never asked for.',
    availability: 'now',
  },
  CheckBox: { use: 'A yes/no question in a form.', avoid: 'Choices that need explaining.', availability: 'now' },
  ChoicePicker: { use: 'One or more of two to six options in a form. chips for short options.', avoid: 'More than six options.', availability: 'now' },
  Slider: { use: 'A number in a range, like team size.', avoid: 'Exact numbers.', availability: 'now' },
  Tabs: { use: 'Rarely: two or three views of the same thing, like before and after. Switching tabs sends nothing.', avoid: 'Hiding the main answer.', availability: 'now' },
  Modal: { use: 'Not in answers: a dialog over the chat gets in the way. Accordion shows details in place.', avoid: 'Answers.', availability: 'not-in-answers' },
  // The site's own flows
  FitCheck: {
    use: 'Only the fit check flow uses it, after the visitor has asked for one.',
    avoid: 'Answers in general: the agent doesn’t write fit checks on its own.',
    availability: 'host',
  },
}

export type Pattern = {
  id: string
  name: string
  when: string
  structure: string
  example: { question: string; answer: string; components: ComponentInstance[] }
}

export const patterns: Pattern[] = [
  {
    id: 'text-only',
    name: 'Text only',
    when: 'Small talk, follow-ups, opinions, explanations and short facts. The default: when in doubt, no UI.',
    structure: 'No surface.',
    example: { question: 'How are you today?', answer: 'A short, friendly reply in text.', components: [] },
  },
  {
    id: 'go-deeper',
    name: 'Go deeper',
    when: 'The visitor asks about experience in an area, a project or results, and the link library has a page that shows it.',
    structure: 'LinkCardGroup with 1 to 3 LinkCards from the link library, each with one sentence on why it fits the question.',
    example: {
      question: 'Have you worked with e-commerce?',
      answer: 'A short answer in text about Max’s e-commerce work, from the knowledge base.',
      components: [
        { id: 'root', component: 'LinkCardGroup', title: 'Want to dig deeper? Here’s where to look:', children: ['checkout', 'preview'] },
        { id: 'checkout', component: 'LinkCard', url: 'https://maxthunberg.com/projects/checkout-page-optimisation/', title: 'Checkout optimisation', description: 'A/B-tested checkout: conversion +6.91%, mobile +18.85%.', emoji: '🛒', domain: 'maxthunberg.com' },
        { id: 'preview', component: 'LinkCard', url: 'https://maxthunberg.com/projects/make-product-preview-better/', title: 'Product preview on mobile', description: 'Helping customers understand size and trust what they buy.', emoji: '📱', domain: 'maxthunberg.com' },
      ],
    },
  },
  {
    id: 'at-a-glance',
    name: 'At a glance',
    when: 'The visitor asks what Max is good at, his profile or which areas he knows.',
    structure: 'Row of 3 to 6 Badges. The answer explains, the Badges make it scannable.',
    example: {
      question: 'What are your strengths?',
      answer: 'A short answer in text about Max’s strengths, from the knowledge base.',
      components: [
        { id: 'root', component: 'Row', children: ['b1', 'b2', 'b3', 'b4'] },
        { id: 'b1', component: 'Badge', text: 'Example: skill', variant: 'default' },
        { id: 'b2', component: 'Badge', text: 'Example: skill', variant: 'default' },
        { id: 'b3', component: 'Badge', text: 'Example: area' },
        { id: 'b4', component: 'Badge', text: 'Example: tool' },
      ],
    },
  },
  {
    id: 'steps',
    name: 'Steps',
    when: 'The visitor asks how Max works or how something is done, and the answer is a process.',
    structure: 'Column of 3 to 5 FeatureItems: an icon, a short title and one sentence each, in order.',
    example: {
      question: 'How do you start a new project?',
      answer: 'One or two sentences in text that introduce the process.',
      components: [
        { id: 'root', component: 'Column', children: ['s1', 's2', 's3'] },
        { id: 's1', component: 'FeatureItem', icon: 'search', title: 'Example: first step', description: 'Example: one sentence on what happens.' },
        { id: 's2', component: 'FeatureItem', icon: 'idea', title: 'Example: second step', description: 'Example: one sentence on what happens.' },
        { id: 's3', component: 'FeatureItem', icon: 'check', title: 'Example: third step', description: 'Example: one sentence on what happens.' },
      ],
    },
  },
  {
    id: 'compare',
    name: 'Compare',
    when: 'The visitor asks about the difference between two things: roles, approaches, before and after.',
    structure: 'Column of two Cards, each with a Heading (label) and a Text. Stacked, since the chat is narrow on phones.',
    example: {
      question: 'What’s the difference between hiring you as a designer and as a lead?',
      answer: 'A short answer in text on how the two roles differ.',
      components: [
        { id: 'root', component: 'Column', children: ['a', 'b'] },
        { id: 'a', component: 'Card', child: 'a_body' },
        { id: 'a_body', component: 'Column', children: ['a_title', 'a_text'] },
        { id: 'a_title', component: 'Heading', size: 'label', text: 'Example: first option' },
        { id: 'a_text', component: 'Text', text: 'Example: one or two sentences about it.' },
        { id: 'b', component: 'Card', child: 'b_body' },
        { id: 'b_body', component: 'Column', children: ['b_title', 'b_text'] },
        { id: 'b_title', component: 'Heading', size: 'label', text: 'Example: second option' },
        { id: 'b_text', component: 'Text', text: 'Example: one or two sentences about it.' },
      ],
    },
  },
  {
    id: 'reach-max',
    name: 'Reach the real Max',
    when: 'The visitor wants to get in touch, book a talk or ask something only the real Max can answer.',
    structure: 'Column: a LinkCardGroup with email and LinkedIn from the link library, then a Button with the contactMax action that sends the conversation to Max.',
    example: {
      question: 'How can I contact you?',
      answer: 'A short answer in text inviting the visitor to reach out.',
      components: [
        { id: 'root', component: 'Column', children: ['links', 'contact'] },
        { id: 'links', component: 'LinkCardGroup', title: 'Reach the real me:', children: ['email', 'linkedin'] },
        { id: 'email', component: 'LinkCard', url: 'mailto:max@maxthunberg.com', title: 'Email', description: 'The quickest way to book a talk.', emoji: '✉️', domain: 'max@maxthunberg.com' },
        { id: 'linkedin', component: 'LinkCard', url: 'https://www.linkedin.com/in/maxthunberg', title: 'LinkedIn', description: 'The full career story, always up to date.', emoji: '💼', domain: 'LinkedIn' },
        { id: 'contact', component: 'Button', child: 'contact_label', action: { event: { name: 'contactMax' } } },
        { id: 'contact_label', component: 'Text', text: '📨 Example: send our conversation to the real me' },
      ],
    },
  },
  {
    id: 'next-questions',
    name: 'Next questions',
    when: 'The answer opens a few clear directions the visitor is likely to want next, like the result of a case or how a team worked.',
    structure: 'Row of 2 to 3 QuickReplies with the reply action. Each text is the question as the visitor would ask it, and userMessage is the same text.',
    example: {
      question: 'Tell me about the checkout project.',
      answer: 'A short answer in text about the project, from the knowledge base.',
      components: [
        { id: 'root', component: 'Row', children: ['q1', 'q2'] },
        { id: 'q1', component: 'QuickReply', text: 'Example: what was the result?', action: { event: { name: 'reply', userMessage: 'Example: what was the result?' } } },
        { id: 'q2', component: 'QuickReply', text: 'Example: how did the team work?', action: { event: { name: 'reply', userMessage: 'Example: how did the team work?' } } },
      ],
    },
  },
  {
    id: 'key-results',
    name: 'Key results',
    when: 'The visitor asks about results or impact, and the knowledge base has the numbers.',
    structure: 'Row of 2 to 4 Stats: the number, what it measures and a short line of context. Only numbers from the knowledge base, exactly as written there.',
    example: {
      question: 'What came out of the checkout project?',
      answer: 'A short answer in text about the results.',
      components: [
        { id: 'root', component: 'Row', children: ['s1', 's2'] },
        { id: 's1', component: 'Stat', value: 'Example: +X%', label: 'Example: what it measures', description: 'Example: how it was measured' },
        { id: 's2', component: 'Stat', value: 'Example: +Y%', label: 'Example: what it measures' },
      ],
    },
  },
  {
    id: 'over-time',
    name: 'Over time',
    when: 'The visitor asks about Max’s background, career or the phases of a project: things in order.',
    structure: 'A Timeline of 3 to 6 items, first at the top: when (meta), what (title), one sentence. Only dates the knowledge base gives.',
    example: {
      question: 'What’s your background?',
      answer: 'A short answer in text that sums up the path.',
      components: [
        {
          id: 'root', component: 'Timeline',
          items: [
            { meta: 'Example: years', title: 'Example: first role', description: 'Example: one sentence about it.' },
            { meta: 'Example: years', title: 'Example: next role', description: 'Example: one sentence about it.' },
            { meta: 'Example: years', title: 'Example: role today' },
          ],
        },
      ],
    },
  },
  {
    id: 'details',
    name: 'Details on demand',
    when: 'The visitor asks about a case or a way of working, and the full story would make the answer long.',
    structure: 'The answer gives the short version. An Accordion with 2 to 4 sections holds the rest, each with a short title and a Text as its child.',
    example: {
      question: 'How do you run user research?',
      answer: 'A short answer in text with the main idea.',
      components: [
        { id: 'root', component: 'Accordion', items: [{ title: 'Example: how it starts', child: 'a1' }, { title: 'Example: what comes out', child: 'a2' }] },
        { id: 'a1', component: 'Text', text: 'Example: one or two sentences.' },
        { id: 'a2', component: 'Text', text: 'Example: one or two sentences.' },
      ],
    },
  },
  {
    id: 'ask-the-visitor',
    name: 'Ask the visitor',
    when: 'You need two or more facts about the visitor’s situation to give a useful answer, like their role and team size before advice on building a team.',
    structure: 'A Card with a Column: a Heading (label), up to four inputs bound to /form/…, and a primary Button with the submit action whose context maps a short name for each input to its binding. Option values are shown in the visitor’s message, so write them as words, not codes.',
    example: {
      question: 'How would you help our design team?',
      answer: 'One sentence saying it depends on the team, and asking a few quick questions.',
      components: [
        { id: 'root', component: 'Card', child: 'form' },
        { id: 'form', component: 'Column', children: ['title', 'role', 'size', 'challenge', 'send'] },
        { id: 'title', component: 'Heading', size: 'label', text: 'Example: a few quick questions' },
        {
          id: 'role', component: 'ChoicePicker', label: 'Example: your role', displayStyle: 'chips',
          options: [{ label: 'Example: designer', value: 'Designer' }, { label: 'Example: manager', value: 'Manager' }, { label: 'Example: other', value: 'Other' }],
          value: { '@path': '/form/role' },
        },
        { id: 'size', component: 'Slider', label: 'Example: team size', min: 1, max: 30, value: { '@path': '/form/size' } },
        { id: 'challenge', component: 'TextField', label: 'Example: your biggest challenge', variant: 'longText', value: { '@path': '/form/challenge' } },
        {
          id: 'send', component: 'Button', variant: 'primary', child: 'send_label',
          action: {
            event: {
              name: 'submit',
              userMessage: 'Example: here are my answers',
              context: { Role: { '@path': '/form/role' }, 'Team size': { '@path': '/form/size' }, Challenge: { '@path': '/form/challenge' } },
            },
          },
        },
        { id: 'send_label', component: 'Text', text: 'Example: see if I’m a fit' },
      ],
    },
  },
]
