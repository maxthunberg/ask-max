<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Design system

All UI is built from the design system in `design-system/`. Read `design-system/registry.ts` (components, props, when to use them) and `design-system/tokens.ts` (colors, type, radius, motion, layers) before writing UI.

- Use the components: `Button`, `Badge`, `Heading`/`Text`, `Dialog`, `Sheet`, the chat components in `design-system/chat/`, and `design-system/layout/` for navigation and the page frame. Don't restyle raw elements.
- Use tokens, never raw values: `bg-primary`, `text-muted-foreground`, `text-caption`, `rounded-lg`, `max-w-chat`, `z-(--z-modal)`, `duration-base`, `ease-standard`. In framer-motion, import `{ duration, ease }` from `@/design-system/motion`. No hex or rgb colors, font sizes or radii in px outside `design-system/` and `styles/`.
- Pressed (`:active`) states change color, never scale. Focus rings use `focus-visible:`.
- A new component goes in `design-system/`, gets an entry in `registry.ts` and a demo on `/design-system` (public, out of search).
- A new token goes in the `@theme` block in `styles/globals.css` and in `tokens.ts`.
- Run `npm run lint:ds` before committing. It fails on hardcoded styling and on tokens.ts out of step with the CSS. `npm run test:visual` compares screenshots of the key states.
- UI that the AI agent sends (A2UI v1.0) lives in `design-system/a2ui/`. A component agents may use is added to `catalog.tsx` with both its schema and its render function, plus an example in `examples.ts`. Try messages on `/design-system#a2ui-playground`; `npm run test:unit` checks the protocol.
