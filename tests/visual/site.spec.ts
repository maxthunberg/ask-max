import { expect, test, type Page } from '@playwright/test';
import { png } from './png';

// A saved conversation, so the "Continue" card and the chat can be shown
// without calling the AI. Neutral example content.
const conversation = {
  savedAt: Date.now(),
  messages: [
    { type: 'user', content: 'What do you work with?' },
    {
      type: 'assistant',
      content: 'Example answer with a [link](https://example.com) and **bold** text.',
      suggestions: [{ label: 'Example link', description: 'Example description', url: 'https://example.com', emoji: '📁', domain: 'example.com' }],
    },
  ],
};

async function open(page: Page, { saved = false, light = false } = {}) {
  // No analytics or AI calls from tests
  await page.route(/google-analytics|googletagmanager|supabase\.co/, (route) => route.abort());
  await page.addInitScript(({ data, light }) => {
    localStorage.setItem('cookie-consent', 'declined');
    if (data) localStorage.setItem('askmax-conversation', JSON.stringify(data));
    if (light) localStorage.setItem('askmax-theme', 'light');
  }, { data: saved ? conversation : null, light });
  await page.goto('/');
  // The page fades in once fonts and the photo have loaded
  await page.waitForFunction(() => ![...document.querySelectorAll('style')].some((s) => s.textContent?.includes('opacity: 0 !important')));
  // Wait for what still moves. With reduced motion the placeholder stays on
  // its first topic; the jack above the head takes about 2.2s to plug in
  await expect(page.getByRole('textbox', { name: /ask max/i })).toHaveAttribute('placeholder', 'Ask me about UX');
  await page.waitForTimeout(2500);
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 768;

test('start page', async ({ page }) => {
  await open(page);
  await expect(page).toHaveScreenshot('start.png');
});

test('start page with a saved conversation', async ({ page }) => {
  await open(page, { saved: true });
  await expect(page).toHaveScreenshot('start-saved.png');
});

test('start page in light mode', async ({ page }) => {
  await open(page, { light: true });
  await expect(page).toHaveScreenshot('start-light.png');
});

test('chat in light mode', async ({ page }) => {
  await open(page, { saved: true, light: true });
  await page.getByRole('button', { name: /continue the conversation/i }).click();
  await page.waitForTimeout(800);
  await expect(page).toHaveScreenshot('chat-light.png');
});

test('chat', async ({ page }) => {
  await open(page, { saved: true });
  await page.getByRole('button', { name: /continue the conversation/i }).click();
  await page.waitForTimeout(800);
  await expect(page).toHaveScreenshot('chat.png');
});

test('typing in the prompt field', async ({ page }) => {
  await open(page);
  await page.getByRole('textbox', { name: /ask max/i }).fill('Tell me about your design leadership');
  await page.mouse.move(5, 5);
  await expect(page).toHaveScreenshot('typed.png');
});

test('coming soon dialog', async ({ page }) => {
  test.skip(isMobile(page), 'desktop navbar');
  await open(page);
  await page.getByRole('button', { name: /coming soon/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveScreenshot('coming-soon.png');
});

test('mobile menu', async ({ page }) => {
  test.skip(!isMobile(page), 'mobile only');
  await open(page);
  await page.getByRole('button', { name: /open navigation menu/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveScreenshot('menu.png');
});

test('design system page', async ({ page }) => {
  // The answer demos: Max's work as plain images of a fixed size, and the
  // countdown on a fixed day, so the page looks the same every day
  await page.route(/res\.cloudinary\.com|maxthunberg\.com\/images/, (route) => route.fulfill({ contentType: 'image/png', body: png(600, 400, [90, 90, 90]) }));
  await page.clock.setFixedTime(new Date('2026-12-18T12:00:00'));
  await page.goto('/design-system');
  await page.waitForTimeout(500);
  // The photo demo picks its file for the mode once the page runs
  await page.waitForFunction(() => {
    const photo = document.querySelector<HTMLImageElement>('img[alt="Max Thunberg"]');
    return !!photo?.getAttribute('src') && photo.complete && photo.naturalWidth > 0;
  });
  // Lazy images further down load once scrolled to
  await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((img) => ((img as HTMLImageElement).loading = 'eager')));
  await page.waitForFunction(() => [...document.images].every((img) => img.complete));
  // The gray scale editor's previews are live pages with moving cables
  await expect(page).toHaveScreenshot('design-system.png', { fullPage: true, mask: [page.locator('iframe')] });
});

test('color tester and design system buttons: in the corner on desktop, not on mobile', async ({ page }) => {
  await open(page);
  const tester = page.getByRole('button', { name: 'Color tester' });
  const designSystem = page.getByRole('link', { name: 'Design system' });
  if (isMobile(page)) {
    await expect(tester).toBeHidden();
    await expect(designSystem).toBeHidden();
    return;
  }
  await expect(designSystem).toHaveAttribute('href', '/design-system');
  const view = page.viewportSize()!;
  const ds = (await designSystem.boundingBox())!;
  const ct = (await tester.boundingBox())!;
  expect(ds.x + ds.width).toBeGreaterThan(view.width - 40);
  expect(ds.y + ds.height).toBeGreaterThan(view.height - 40);
  // The color tester right above it
  expect(ct.x + ct.width).toBeGreaterThan(view.width - 40);
  expect(ct.y + ct.height).toBeLessThanOrEqual(ds.y);
});
