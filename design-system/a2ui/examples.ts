// Example agent messages: for the playground on /design-system and for tests.
// protocol: how A2UI itself works, neutral content. work and personal: the
// scenarios to practise on, with real content from the knowledge base and
// the library, as Digital Max could send it. Never sent to the agent.

import { scenarios } from './scenarios'

export type A2uiExample = {
  id: string
  title: string
  description: string
  messages: unknown[]
  group?: 'protocol' | 'work' | 'personal'
  /** The visitor's language for the components' own words */
  language?: 'en' | 'sv'
}

export const examples: A2uiExample[] = [
  {
    id: 'contact',
    title: 'Contact form',
    description: 'Inputs bound to the data model; the button sends the values in its action context.',
    messages: [
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'contact',
          catalogId: 'ask-max:v1',
          dataModel: { form: { email: '', topic: [], message: '' } },
          components: [
            { id: 'root', component: 'Card', child: 'body' },
            { id: 'body', component: 'Column', children: ['title', 'intro', 'email', 'topic', 'message', 'send'] },
            { id: 'title', component: 'Heading', text: 'Get in touch', size: 'subtitle' },
            { id: 'intro', component: 'Text', text: 'Leave your email and what it is about.' },
            { id: 'email', component: 'TextField', label: 'Email', value: { '@path': '/form/email' }, placeholder: 'name@example.com' },
            {
              id: 'topic', component: 'ChoicePicker', label: 'Topic', displayStyle: 'chips',
              options: [{ label: 'A role', value: 'role' }, { label: 'A talk', value: 'talk' }, { label: 'Something else', value: 'other' }],
              value: { '@path': '/form/topic' },
            },
            { id: 'message', component: 'TextField', label: 'Message', variant: 'longText', value: { '@path': '/form/message' } },
            {
              id: 'send', component: 'Button', variant: 'primary', child: 'send_label',
              action: {
                event: {
                  name: 'send_contact',
                  userMessage: 'Sent the contact form',
                  context: { email: { '@path': '/form/email' }, topic: { '@path': '/form/topic' }, message: { '@path': '/form/message' } },
                },
              },
            },
            { id: 'send_label', component: 'Text', text: 'Send' },
          ],
        },
      },
    ],
  },
  {
    id: 'fit',
    title: 'Fit check and links',
    description: 'Ask Max extensions: badges, a fit check with a next step, quick replies and link cards built from data with a template.',
    messages: [
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'fit',
          catalogId: 'ask-max:v1',
          dataModel: {
            company: 'Example Co',
            links: [
              { title: 'Example case', description: 'Example: a project like yours', url: 'https://example.com/case', emoji: '📁', domain: 'example.com' },
              { title: 'Example profile', description: 'Example: background', url: 'https://example.com/profile', emoji: '💼', domain: 'example.com' },
            ],
          },
          components: [
            { id: 'root', component: 'Column', children: ['title', 'tags', 'fit', 'replies', 'links'] },
            { id: 'title', component: 'Heading', size: 'subtitle', text: { '@call': 'formatString', args: { value: 'How I fit ${/company}' } } },
            { id: 'tags', component: 'Row', children: ['tag1', 'tag2'] },
            { id: 'tag1', component: 'Badge', text: 'Example skill', variant: 'default' },
            { id: 'tag2', component: 'Badge', text: 'Example skill', variant: 'highlight' },
            {
              id: 'fit', component: 'FitCheck', child: 'handoff',
              sections: [
                { title: '✅ Where we match', items: ['Example: leading design teams'] },
                { title: '⚠️ Where I might not fit', items: ['Example: deep backend work'] },
              ],
            },
            { id: 'handoff', component: 'Button', variant: 'primary', child: 'handoff_label', action: { event: { name: 'handoff', context: { company: { '@path': '/company' } } } } },
            { id: 'handoff_label', component: 'Text', text: '📨 Send this to the real Max' },
            { id: 'replies', component: 'Row', children: ['r1', 'r2'] },
            { id: 'r1', component: 'QuickReply', text: 'Tell me more', action: { event: { name: 'reply', userMessage: 'Tell me more' } } },
            { id: 'r2', component: 'QuickReply', text: 'Show a case', action: { event: { name: 'reply', userMessage: 'Show a case' } } },
            { id: 'links', component: 'LinkCardGroup', title: 'Where to look:', children: { path: '/links', componentId: 'link' } },
            { id: 'link', component: 'LinkCard', url: { '@path': 'url' }, title: { '@path': 'title' }, description: { '@path': 'description' }, emoji: { '@path': 'emoji' }, domain: { '@path': 'domain' } },
          ],
        },
      },
    ],
  },
  {
    id: 'case',
    title: 'Results, a timeline and details',
    description: 'Key numbers side by side, phases over time and sections that open in place. Nothing here is sent anywhere.',
    messages: [
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'case',
          catalogId: 'ask-max:v1',
          components: [
            { id: 'root', component: 'Column', children: ['stats', 'phases', 'details'] },
            { id: 'stats', component: 'Row', children: ['s1', 's2'] },
            { id: 's1', component: 'Stat', value: '+12%', label: 'Example: conversion', description: 'Example: A/B test over four weeks' },
            { id: 's2', component: 'Stat', value: '3×', label: 'Example: faster releases' },
            {
              id: 'phases', component: 'Timeline',
              items: [
                { meta: 'Example: week 1–2', title: 'Example: research', description: 'Example: one sentence on what happened.' },
                { meta: 'Example: week 3–6', title: 'Example: design and test' },
                { meta: 'Example: week 7', title: 'Example: launch' },
              ],
            },
            {
              id: 'details', component: 'Accordion',
              items: [
                { title: 'Example: the problem', child: 'd1', open: true },
                { title: 'Example: what we did', child: 'd2' },
              ],
            },
            { id: 'd1', component: 'Text', text: 'Example: customers dropped off at the last step.' },
            { id: 'd2', component: 'Text', text: 'Example: a shorter flow, tested against the old one.' },
          ],
        },
      },
    ],
  },
  {
    id: 'stream',
    title: 'Streaming and data updates',
    description: 'Components arrive in several messages; missing ones show a placeholder until they come. The last message changes the data and the text follows.',
    messages: [
      { version: '1.0', createSurface: { surfaceId: 'stream', catalogId: 'ask-max:v1', dataModel: { count: 1 } } },
      { version: '1.0', updateComponents: { surfaceId: 'stream', components: [{ id: 'root', component: 'Column', children: ['a', 'b', 'c'] }] } },
      { version: '1.0', updateComponents: { surfaceId: 'stream', components: [{ id: 'a', component: 'Heading', text: 'Arrived first', size: 'label' }] } },
      {
        version: '1.0',
        updateComponents: {
          surfaceId: 'stream',
          components: [{ id: 'b', component: 'Text', text: { '@call': 'formatString', args: { value: 'Count: ${/count}' } } }],
        },
      },
      { version: '1.0', updateDataModel: { surfaceId: 'stream', path: '/count', value: 3 } },
    ],
  },
  {
    id: 'broken',
    title: 'A broken agent',
    description: 'What the guards catch: a cycle, an unknown component, a javascript: link and a wrong version. Each is reported as an error message, the rest still renders.',
    messages: [
      {
        version: '1.0',
        createSurface: {
          surfaceId: 'broken',
          catalogId: 'ask-max:v1',
          components: [
            { id: 'root', component: 'Column', children: ['ok', 'loop', 'unknown', 'bad_link'] },
            { id: 'ok', component: 'Text', text: 'This part is fine.' },
            { id: 'loop', component: 'Card', child: 'loop' },
            { id: 'unknown', component: 'Marquee', text: 'Not in the catalog' },
            { id: 'bad_link', component: 'LinkCard', url: 'javascript:alert(1)', title: 'Never shown' },
          ],
        },
      },
      { version: '0.8', surfaceUpdate: {} },
    ],
  },
  ...scenarios,
]
