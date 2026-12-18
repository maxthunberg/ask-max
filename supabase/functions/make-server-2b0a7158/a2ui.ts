// A2UI v1.0: UI sent with an answer, drawn by the site with its own design
// system. Plain TypeScript without Deno APIs, so the site's unit tests can run
// it through the site's renderer (tests/unit/a2ui-server.spec.ts).
//
// The catalog is the site's design-system/a2ui/catalog.tsx: only components
// named there are drawn, anything else is left out.

import { agentActionProblem } from "./a2ui-actions.ts";
import { libraryCase, libraryComparison, libraryImage, libraryPoll, libraryQuote, SWATCH_TOKENS } from "./a2ui-library.ts";

export const A2UI_VERSION = "1.0";
export const ASK_MAX_CATALOG = "ask-max:v1";

// The site sends a2uiRendererCapabilities with each request. A page without
// them (an older version still open in a tab) gets the old fields instead.
export function canRenderA2ui(body: unknown): boolean {
  const ids = (body as { a2uiRendererCapabilities?: Record<string, { supportedCatalogIds?: unknown }> } | null)
    ?.a2uiRendererCapabilities?.[A2UI_VERSION]?.supportedCatalogIds;
  return Array.isArray(ids) && ids.includes(ASK_MAX_CATALOG);
}

// Surfaces live for the whole conversation, so each one needs its own id
export function newSurfaceId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export interface Link {
  label: string;
  description?: string;
  url: string;
  emoji?: string;
  domain?: string;
}

// Link cards under an answer, with the same title as before A2UI
export function linkCardsSurface(surfaceId: string, links: Link[], title = "Want to dig deeper? Here's where to look:") {
  const cards = links.map((link, index) => ({
    id: `link_${index}`,
    component: "LinkCard",
    url: link.url,
    title: link.label,
    ...(link.description ? { description: link.description } : {}),
    ...(link.emoji ? { emoji: link.emoji } : {}),
    ...(link.domain ? { domain: link.domain } : {}),
  }));
  return [
    {
      version: A2UI_VERSION,
      createSurface: {
        surfaceId,
        catalogId: ASK_MAX_CATALOG,
        components: [
          { id: "root", component: "LinkCardGroup", title, children: cards.map((card) => card.id) },
          ...cards,
        ],
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// UI the model writes itself
// ---------------------------------------------------------------------------

export const MAX_AGENT_COMPONENTS = 12;
// One component as JSON: far above any honest one, stops a model gone long
export const MAX_COMPONENT_SIZE = 4000;
// A quiz holds all its questions in one component
const MAX_QUIZ_SIZE = 8000;

// Text fields that would ask for what never belongs in a chat: passwords,
// payment details, ID numbers, and contact details, which go to Max through
// the contactMax action instead
const SENSITIVE_FIELD =
  /pass ?(word|code)|lösenord|(credit|debit) ?card|card number|kortnummer|kreditkort|betalkort|\bcv[cv]\b|\biban\b|bank ?id|account number|kontonummer|personnummer|social security|\bssn\b|e-?mail|e-?post|mejl|phone|telefon|mobilnummer|mobile number|(street|home|postal) address|hemadress|gatuadress|postadress/i;

// Where a component points at others, besides children
const SINGLE_REFS = ["child", "trigger", "content"];
const NESTED_REFS: Record<string, string> = { Tabs: "tabs", Accordion: "items" };

type Component = { id: string; component: string; [prop: string]: unknown };

export interface AgentUiLimits {
  // Component names the model may use (the guide's components)
  components: string[];
  // The only URLs a LinkCard may open and an Image may show
  linkUrls: string[];
  imageUrls: string[];
}

// Checks what the model wrote and keeps only what's allowed: known components,
// unique ids, links and images from the libraries. A component that is
// dropped is also taken out of its parent, so nothing waits for it. Returns
// null when nothing usable is left.
export function sanitizeAgentUi(raw: unknown, limits: AgentUiLimits): { components: Component[]; dropped: string[] } | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const dropped: string[] = [];
  const allowed = new Set(limits.components);
  const links = new Set(limits.linkUrls);
  const images = new Set(limits.imageUrls);
  const byId = new Map<string, Component>();

  for (const item of raw.slice(0, MAX_AGENT_COMPONENTS)) {
    const c = item as Component;
    if (!c || typeof c !== "object" || typeof c.id !== "string" || !c.id || c.id.length > 64 || byId.has(c.id)) {
      dropped.push("bad id");
      continue;
    }
    if (typeof c.component !== "string" || !allowed.has(c.component)) {
      dropped.push(`unknown component ${String(c.component)}`);
      continue;
    }
    if (c.component === "LinkCard" && !links.has(String(c.url))) {
      dropped.push("link not in the library");
      continue;
    }
    if (c.component === "Image" && !images.has(String(c.url))) {
      dropped.push("image not in the library");
      continue;
    }
    if (JSON.stringify(c).length > (c.component === "Quiz" ? MAX_QUIZ_SIZE : MAX_COMPONENT_SIZE)) {
      dropped.push(`${c.component} too large`);
      continue;
    }
    // Named by id: only what the library has
    const missing = libraryProblem(c);
    if (missing) {
      dropped.push(missing);
      continue;
    }
    const kept = keepFromLibrary(c, dropped);
    if (!kept) continue;
    if (kept.component === "Tile" && kept.action !== undefined) {
      const problem = agentActionProblem(kept.action);
      if (problem) {
        dropped.push(`Tile: ${problem}`);
        delete kept.action;
      }
    }
    if (kept !== c) {
      byId.set(kept.id, kept);
      continue;
    }
    if (c.component === "Button" || c.component === "QuickReply") {
      const problem = agentActionProblem(c.action);
      if (problem) {
        dropped.push(`${c.component}: ${problem}`);
        continue;
      }
    }
    if (c.component === "TextField" && (c.variant === "obscured" || SENSITIVE_FIELD.test(`${String(c.label)} ${String(c.placeholder ?? "")}`))) {
      dropped.push("sensitive text field");
      continue;
    }
    byId.set(c.id, c);
  }
  if (raw.length > MAX_AGENT_COMPONENTS) dropped.push(`over ${MAX_AGENT_COMPONENTS} components`);

  // Take dropped components out of their parents, again until nothing changes:
  // a Card whose only child went is dropped too
  let changed = true;
  while (changed) {
    changed = false;
    for (const [id, c] of byId) {
      if (Array.isArray(c.children)) {
        const kept = c.children.filter((child) => typeof child === "string" && byId.has(child));
        if (kept.length !== c.children.length) {
          changed = true;
          if (kept.length === 0) {
            byId.delete(id);
            continue;
          }
          byId.set(id, { ...c, children: kept });
        }
      } else if (c.children !== undefined) {
        // Templates need a data model, which the model doesn't send
        byId.delete(id);
        dropped.push("template children");
        changed = true;
        continue;
      }
      // A single reference that's gone takes the component with it
      if (SINGLE_REFS.some((prop) => c[prop] !== undefined && !(typeof c[prop] === "string" && byId.has(c[prop] as string)))) {
        byId.delete(id);
        changed = true;
        continue;
      }
      // Tabs and Accordion keep the sections whose child is still there
      const nested = NESTED_REFS[c.component];
      if (nested && Array.isArray(c[nested])) {
        const entries = c[nested] as { child?: unknown }[];
        const kept = entries.filter((entry) => !!entry && typeof entry.child === "string" && byId.has(entry.child));
        if (kept.length !== entries.length) {
          changed = true;
          if (kept.length === 0) {
            byId.delete(id);
            continue;
          }
          byId.set(id, { ...c, [nested]: kept });
        }
      }
    }
  }

  if (!byId.has("root")) return null;

  // Only what can be reached from the root is sent: a label whose button
  // went is never drawn, so it doesn't travel either
  const reached = new Set<string>();
  const visit = (id: unknown) => {
    if (typeof id !== "string" || reached.has(id) || !byId.has(id)) return;
    reached.add(id);
    const c = byId.get(id)!;
    if (Array.isArray(c.children)) c.children.forEach(visit);
    for (const prop of SINGLE_REFS) visit(c[prop]);
    const nested = NESTED_REFS[c.component];
    if (nested && Array.isArray(c[nested])) for (const entry of c[nested] as { child?: unknown }[]) visit(entry?.child);
  };
  visit("root");
  return { components: [...byId.values()].filter((c) => reached.has(c.id)), dropped };
}

// The model's components as one surface for this answer. The pattern goes
// along as metadata, so the site can say which pattern a visitor found helpful
export function answerSurface(surfaceId: string, components: Component[], pattern?: unknown) {
  const metadata = typeof pattern === "string" && /^[a-z-]{1,40}$/.test(pattern) ? { metadata: { pattern } } : {};
  return [{ version: A2UI_VERSION, createSurface: { surfaceId, catalogId: ASK_MAX_CATALOG, components, ...metadata } }];
}

// A component that names one thing in the library by id
const BY_ID: Record<string, [string, (id: unknown) => unknown]> = {
  CaseCard: ["caseId", libraryCase],
  Quote: ["quoteId", libraryQuote],
  Poll: ["pollId", libraryPoll],
  BeforeAfter: ["comparisonId", libraryComparison],
};

// Why it can't stay, or null
function libraryProblem(c: Component): string | null {
  const check = BY_ID[c.component];
  if (!check) return null;
  const [prop, find] = check;
  return find(c[prop]) ? null : `${c.component}: ${prop} not in the library`;
}

// Lists of ids keep what the library has, and a photo that isn't there is
// taken off while the rest of the component stays. Returns a new component
// when something changed, the same one when nothing did, null when nothing
// usable is left.
function keepFromLibrary(c: Component, dropped: string[]): Component | null {
  if (c.component === "Gallery") {
    const all = Array.isArray(c.imageIds) ? c.imageIds : [];
    const ids = all.filter((id) => libraryImage(id));
    if (ids.length < 2) {
      dropped.push("Gallery: fewer than 2 images in the library");
      return null;
    }
    if (ids.length === all.length && ids.length <= 6) return c;
    if (ids.length !== all.length) dropped.push("Gallery: image not in the library");
    return { ...c, imageIds: ids.slice(0, 6) };
  }
  if ((c.component === "ProfileCard" || c.component === "Tile") && c.imageId !== undefined && !libraryImage(c.imageId)) {
    dropped.push(`${c.component}: image not in the library`);
    const { imageId: _gone, ...rest } = c;
    return rest as Component;
  }
  if (c.component === "Tile" && c.action !== undefined && agentActionProblem(c.action)) return { ...c };
  if (c.component === "Swatch") {
    const allowed: readonly string[] = SWATCH_TOKENS;
    const all = Array.isArray(c.colors) ? c.colors : [];
    const colors = all.filter((color) => !!color && typeof color === "object" && allowed.includes(String((color as { token?: unknown }).token)));
    if (!colors.length) {
      dropped.push("Swatch: no known colors");
      return null;
    }
    return colors.length === all.length && colors.length <= 4 ? c : { ...c, colors: colors.slice(0, 4) };
  }
  return c;
}

export interface LibraryLink {
  url: string;
  about: string;
}

// The part of the prompt that teaches the model to build UI
export function agentUiPrompt(guide: unknown, links: LibraryLink[]): string {
  return `

=== UI IN ANSWERS (A2UI) ===
You can add a small piece of UI under your answer, built from the components in the guide below. Follow its rules, and word every button, label, option and heading by its "writing" rules. Use one of its patterns when one fits; when none does, build your own from the same components and rules. Most answers need no UI: then "ui" is null.

Answer with JSON only, in this shape:
{"message": "your answer, as you would normally write it", "pattern": "the pattern id you used, or \"custom\"", "ui": null or [components]}

The components are a flat list: {"id": "...", "component": "...", ...properties}. One of them has the id "root". Containers point at their children by id ("children": ["a", "b"], "child": "a"). Use plain values, never templates. The only place for {"@path": "/form/..."} is an input's value and the context of a Button whose action is submit, so the form's answers reach you.

Buttons and QuickReplies take an action from the guide's "actions", nothing else, like {"event": {"name": "reply", "userMessage": "..."}}. What the visitor sends back comes as their next message.

=== LINK LIBRARY (the only URLs a LinkCard may use, copy them exactly) ===
${links.map((link) => `- ${link.url}\n  ${link.about}`).join("\n")}

Images may only use URLs from the IMAGE LIBRARY. CaseCard, Gallery, BeforeAfter, Poll, Quote, ProfileCard and Tile name things by id from the guide's "library" (photos of Max and of his work, portfolio cases, before-and-afters, polls, quotes): copy an id exactly, never a URL. Anything not in the library is dropped.

=== A2UI GUIDE ===
${JSON.stringify(guide)}`;
}
