// How Digital Max should use the A2UI catalog: when UI belongs in an answer,
// which component for what, and patterns for the usual situations. The
// catalog (catalog.tsx) says what the pieces are; this says when to use them.
// Shown on /design-system#a2ui-guidelines and, later, sent to the agent.
//
// Examples show structure. Their wording is placeholder ("Example: …") unless
// it comes from the link library, so the agent never learns made-up facts
// about Max from them.

import type { ComponentInstance } from './types'

// When a component can be used by the agent:
//   now           in answers today
//   with-actions  needs taps to reach the agent (step 3: actions)
//   host          only the site's own flows use it
export type Availability = 'now' | 'with-actions' | 'host'

export type ComponentUsage = { use: string; avoid: string; availability: Availability }

export const rules: string[] = [
  'Most answers are text only. Add UI only when it lets the visitor do or see something the text can’t: go deeper, scan at a glance, or compare.',
  'Pick one of the patterns. Don’t invent new layouts.',
  'UI adds to the text, never repeats it. The text still makes sense without the UI.',
  'One surface per answer, and keep it small: at most 12 components.',
  'Links and images only from the libraries you are given. Never write a URL yourself.',
  'Write UI text in the same language as the answer, in Max’s voice, short.',
  'Content comes from the knowledge base. If you aren’t sure of a fact, leave it out of the UI.',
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
  // Needs taps to reach the agent
  QuickReply: {
    use: 'Two or three likely next questions the visitor can tap.',
    avoid: 'More than three, or answers the visitor wouldn’t say.',
    availability: 'with-actions',
  },
  Button: {
    use: 'One clear next step, like sending a form.',
    avoid: 'Opening links (use LinkCard). More than one primary Button.',
    availability: 'with-actions',
  },
  TextField: { use: 'Asking for something the visitor types, like an email.', avoid: 'Passwords, payment details or anything sensitive.', availability: 'with-actions' },
  CheckBox: { use: 'A yes/no choice in a form.', avoid: 'Choices that need explaining.', availability: 'with-actions' },
  ChoicePicker: { use: 'Picking one or more of a few options in a form.', avoid: 'More than six options.', availability: 'with-actions' },
  Slider: { use: 'A number in a range, like team size.', avoid: 'Exact numbers: use a TextField.', availability: 'with-actions' },
  Tabs: { use: 'Rarely: two or three views of the same thing.', avoid: 'Hiding important content in the chat.', availability: 'with-actions' },
  Modal: { use: 'Rarely: details that would crowd the answer.', avoid: 'Anything the visitor needs to see right away.', availability: 'with-actions' },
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
    structure: 'LinkCardGroup with email and LinkedIn from the link library.',
    example: {
      question: 'How can I contact you?',
      answer: 'A short answer in text inviting the visitor to reach out.',
      components: [
        { id: 'root', component: 'LinkCardGroup', title: 'Reach the real me:', children: ['email', 'linkedin'] },
        { id: 'email', component: 'LinkCard', url: 'mailto:max@maxthunberg.com', title: 'Email', description: 'The quickest way to book a talk.', emoji: '✉️', domain: 'max@maxthunberg.com' },
        { id: 'linkedin', component: 'LinkCard', url: 'https://www.linkedin.com/in/maxthunberg', title: 'LinkedIn', description: 'The full career story, always up to date.', emoji: '💼', domain: 'LinkedIn' },
      ],
    },
  },
]
