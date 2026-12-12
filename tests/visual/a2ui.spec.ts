import { expect, test } from '@playwright/test';

// The A2UI playground on /design-system: agent messages in, design system
// out, and the right messages back to the agent

test.beforeEach(async ({ page }) => {
  await page.goto('/design-system#a2ui-playground');
});

const output = (page: import('@playwright/test').Page) => page.locator('[data-name="A2UI playground output"]');
const log = (page: import('@playwright/test').Page) => page.locator('[data-name="A2UI outgoing log"]');

test('inputs write to the data model and the button sends them in its action', async ({ page }) => {
  await output(page).getByLabel('Email').fill('ada@example.com');
  await output(page).getByRole('radio', { name: 'A talk' }).click();
  await output(page).getByRole('button', { name: 'Send' }).click();
  const sent = JSON.parse((await log(page).textContent()) ?? '{}');
  expect(sent.version).toBe('1.0');
  expect(sent.action).toMatchObject({
    name: 'send_contact',
    surfaceId: 'contact',
    sourceComponentId: 'send',
    userMessage: 'Sent the contact form',
    context: { email: 'ada@example.com', topic: ['talk'], message: '' },
  });
  expect(new Date(sent.action.timestamp).toString()).not.toBe('Invalid Date');
});

test('templates, functions and quick replies', async ({ page }) => {
  await page.getByRole('radio', { name: 'Fit check and links' }).click();
  await expect(output(page).getByRole('heading', { name: 'How I fit Example Co' })).toBeVisible();
  await expect(output(page).getByRole('link')).toHaveCount(2);
  await output(page).getByRole('button', { name: 'Tell me more' }).click();
  await expect(log(page)).toContainText('"userMessage": "Tell me more"');
});

test('a broken agent: guards report errors and the rest still renders', async ({ page }) => {
  await page.getByRole('radio', { name: 'A broken agent' }).click();
  await expect(output(page)).toContainText('This part is fine.');
  await expect(output(page)).not.toContainText('Never shown');
  await expect(output(page)).not.toContainText('Not in the catalog');
  await expect(output(page).locator('a[href^="javascript:"]')).toHaveCount(0);
  const text = await log(page).textContent();
  expect(text).toContain('INVALID_MESSAGE');
  expect(text).toContain('cycle');
  expect(text).toContain('unknown component type \\"Marquee\\"');
});

test('streaming: missing components wait, data updates show', async ({ page }) => {
  await page.getByRole('radio', { name: 'Streaming and data updates' }).click();
  await expect(output(page)).toContainText('Arrived first');
  await expect(output(page)).toContainText('Count: 3');
});
