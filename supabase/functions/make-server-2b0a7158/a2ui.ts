// A2UI v1.0: UI sent with an answer, drawn by the site with its own design
// system. Plain TypeScript without Deno APIs, so the site's unit tests can run
// it through the site's renderer (tests/unit/a2ui-server.spec.ts).
//
// The catalog is the site's design-system/a2ui/catalog.tsx: only components
// named there are drawn, anything else is left out.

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
