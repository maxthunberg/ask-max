import { expect, test, type Page, type Route } from '@playwright/test';

// The chat's flows end to end, with a fake server: answers, the fit check,
// home and continue, deleting the saved conversation, ?who= links, the coming
// soon dialog, switching language and running out of quota. Neutral example
// content, nothing here is about Max. Desktop only, the flows are the same on mobile.

type Reply = Record<string, unknown> | { status: number; body: Record<string, unknown> };

async function open(page: Page, { url = '/', replies = [] as Reply[], company }: { url?: string; replies?: Reply[]; company?: Record<string, unknown> } = {}) {
  await page.route(/google-analytics|googletagmanager/, (route) => route.abort());
  const queue = [...replies];
  await page.route(/supabase\.co/, async (route: Route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/company') && company) return route.fulfill({ json: company });
    if (path.endsWith('/chat')) {
      const reply = queue.shift();
      if (reply && 'status' in reply) return route.fulfill({ status: reply.status as number, json: reply.body });
      if (reply) return route.fulfill({ json: { sources: [], ...reply } });
    }
    return route.abort();
  });
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
  await page.goto(url);
  await page.waitForFunction(() => ![...document.querySelectorAll('style')].some((s) => s.textContent?.includes('opacity: 0 !important')));
}

const input = (page: Page) => page.getByRole('textbox', { name: /ask max/i });

async function ask(page: Page, text: string) {
  await input(page).fill(text);
  await input(page).press('Enter');
}

test.beforeEach(({ isMobile }) => {
  test.skip(!!isMobile, 'desktop only');
});

test('answer, fit check, home, continue and delete', async ({ page }) => {
  await open(page, {
    replies: [
      {
        message: 'Example answer with a [link](https://example.com), a [bad link](javascript:alert(1)) and **bold** text.',
        suggestions: [{ label: 'Example card', description: 'Example description', url: 'https://example.com', emoji: '📁', domain: 'example.com' }],
        fitCheckOffered: true,
        fitCheckStatus: 'offered',
      },
      {
        message: 'Example fit check intro.',
        fitCheck: { intro: 'Example fit check intro.', matches: ['Example match.'], risks: ['Example risk.'], unknowns: ['Example unknown.'], question: 'Example question?' },
        suggestionFooter: 'Example question?',
        fitCheckStatus: 'done',
      },
    ],
  });

  await ask(page, 'Example question');
  const chat = page.locator('[data-name="Chat"]');
  await expect(chat.getByText('Example question', { exact: true })).toBeVisible();
  await expect(chat.getByRole('link', { name: 'link', exact: true })).toHaveAttribute('href', 'https://example.com');
  // A javascript: link is shown as text
  await expect(chat.getByRole('link', { name: 'bad link' })).toHaveCount(0);
  await expect(chat.getByText('bad link')).toBeVisible();
  await expect(chat.locator('strong', { hasText: 'bold' })).toBeVisible();
  await expect(chat.getByText('Example card')).toBeVisible();

  await chat.getByRole('button', { name: /fit check/i }).click();
  await expect(chat.getByText('Example match.')).toBeVisible();
  await expect(chat.getByText('Example question?').first()).toBeVisible();
  // The offer is gone once used
  await expect(chat.getByRole('button', { name: /let's do the fit check/i })).toHaveCount(0);

  // Home: back to the start page, the conversation can be picked up again
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /go to home page/i }).first().click();
  const continueCard = page.getByRole('button', { name: /continue the conversation/i });
  await expect(continueCard).toBeVisible();
  await continueCard.click();
  await expect(page.locator('[data-name="Chat"]').getByText('Example match.')).toBeVisible();

  // Right-click the continue card to forget the conversation
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /go to home page/i }).first().click();
  await page.getByRole('button', { name: /continue the conversation/i }).click({ button: 'right' });
  await page.getByRole('menuitem', { name: /delete conversation/i }).click();
  await expect(page.getByRole('button', { name: /continue the conversation/i })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('askmax-conversation'))).toBeNull();
});

test('?who= card: loading, then the company, and the profile goes with the question', async ({ page }) => {
  let sentProfile: unknown;
  page.on('request', (request) => {
    if (request.url().endsWith('/chat')) sentProfile = request.postDataJSON()?.companyProfile;
  });
  await open(page, {
    url: '/?who=example',
    company: { found: true, name: 'Example Inc' },
    replies: [{ message: 'Example pitch.' }],
  });
  const card = page.getByRole('button', { name: /why should example inc hire me/i });
  await expect(card).toBeVisible();
  await expect(card).toContainText('Quick pitch, portfolio & CV');
  await card.click();
  await expect(page.locator('[data-name="Chat"]').getByText('Example pitch.')).toBeVisible();
  expect(sentProfile).toMatchObject({ found: true, name: 'Example Inc' });
});

test('coming soon dialog opens and closes on Escape', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /coming soon/i }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('switches to Swedish part by part when the visitor writes Swedish', async ({ page }) => {
  await open(page, { replies: [{ message: 'Exempelsvar på svenska.', detectedLanguage: 'sv', shouldSwitchUI: true }] });
  await ask(page, 'Exempelfråga på svenska');
  await expect(page.locator('[data-name="Chat"]').getByText('Exempelsvar på svenska.')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(nav.getByText('Hem', { exact: true })).toBeVisible({ timeout: 5000 });
  await expect(page.getByText(/Precis som den riktiga Max/)).toBeVisible({ timeout: 5000 });
  expect(await page.evaluate(() => document.cookie)).toContain('portfolio-language=sv');
});

test('out of quota: a reply each time, then it keeps loading', async ({ page }) => {
  const quota = { status: 429, body: { error: 'QUOTA_EXCEEDED', message: 'Quota exceeded' } };
  await open(page, { replies: Array.from({ length: 11 }, () => quota) });
  const errors = page.locator('[data-name="Chat"] [data-name="Response container"]');
  for (let i = 1; i <= 10; i++) {
    await ask(page, `Example question ${i}`);
    await expect(errors).toHaveCount(i);
    await expect(input(page)).toBeEnabled();
  }
  await expect(errors.first()).toContainText('MAXED');
  await ask(page, 'Example question 11');
  await page.waitForTimeout(1000);
  await expect(errors).toHaveCount(10);
  await expect(page.getByLabel('Loading response')).toBeVisible();
});

test('A2UI: the agent UI shows under its answer, survives home and continue, bad parts are left out', async ({ page }) => {
  let capabilities: unknown;
  page.on('request', (request) => {
    if (request.url().endsWith('/chat')) capabilities = request.postDataJSON()?.a2uiRendererCapabilities;
  });
  await open(page, {
    replies: [
      { message: 'Example answer without UI.' },
      {
        message: 'Example answer with UI.',
        a2ui: [
          {
            version: '1.0',
            createSurface: {
              surfaceId: 'example',
              catalogId: 'ask-max:v1',
              dataModel: { name: 'Example Co' },
              components: [
                { id: 'root', component: 'Card', child: 'body' },
                { id: 'body', component: 'Column', children: ['title', 'text', 'unknown', 'reply'] },
                { id: 'title', component: 'Heading', text: 'Example heading', size: 'subtitle' },
                { id: 'text', component: 'Text', text: { '@path': '/name' } },
                { id: 'unknown', component: 'Marquee', text: 'Not in the catalog' },
                { id: 'reply', component: 'QuickReply', text: 'Example reply', action: { event: { name: 'example' } } },
              ],
            },
          },
          { version: '1.0', updateDataModel: { surfaceId: 'example', path: '/name', value: 'Example Co, updated' } },
          { not: 'a message' },
        ],
      },
    ],
  });
  await ask(page, 'First example question');
  await expect(page.getByText('Example answer without UI.')).toBeVisible();
  await ask(page, 'Second example question');

  const chat = page.locator('[data-name="Chat"]');
  const answers = chat.locator('[data-name="Response container"]');
  await expect(answers).toHaveCount(2);
  // The surface sits with the answer that created it, not the first one
  await expect(answers.nth(0).locator('[data-name="A2UI surface"]')).toHaveCount(0);
  const surface = answers.nth(1).locator('[data-name="A2UI surface"]');
  await expect(surface.getByRole('heading', { name: 'Example heading' })).toBeVisible();
  await expect(surface.getByText('Example Co, updated')).toBeVisible();
  await expect(surface.getByText('Not in the catalog')).toHaveCount(0);
  await surface.getByRole('button', { name: 'Example reply' }).click();
  expect(capabilities).toEqual({ '1.0': { supportedCatalogIds: ['ask-max:v1'] } });

  // Home and back: rebuilt from the saved messages
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: /go to home page/i }).first().click();
  await page.getByRole('button', { name: /continue the conversation/i }).click();
  const again = page.locator('[data-name="Chat"] [data-name="Response container"]').nth(1).locator('[data-name="A2UI surface"]');
  await expect(again.getByRole('heading', { name: 'Example heading' })).toBeVisible();
  await expect(again.getByText('Example Co, updated')).toBeVisible();
});

test('A2UI actions: a quick reply and a form become the visitor\'s message, contact Max opens the hand-off form, fit check starts one', async ({ page }) => {
  const sent: Record<string, unknown>[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/chat')) sent.push(request.postDataJSON());
  });
  const ui = [{
    version: '1.0',
    createSurface: {
      surfaceId: 'actions-test',
      catalogId: 'ask-max:v1',
      components: [
        { id: 'root', component: 'Column', children: ['replies', 'form', 'contact', 'fit'] },
        { id: 'replies', component: 'Row', children: ['q1'] },
        { id: 'q1', component: 'QuickReply', text: 'Example: what was the result?', action: { event: { name: 'reply', userMessage: 'Example: what was the result?' } } },
        { id: 'form', component: 'Card', child: 'fields' },
        { id: 'fields', component: 'Column', children: ['role', 'challenge', 'send'] },
        { id: 'role', component: 'ChoicePicker', label: 'Example role', displayStyle: 'chips', options: [{ label: 'Designer', value: 'Designer' }, { label: 'Manager', value: 'Manager' }], value: { '@path': '/form/role' } },
        { id: 'challenge', component: 'TextField', label: 'Example challenge', variant: 'longText', value: { '@path': '/form/challenge' } },
        { id: 'send', component: 'Button', variant: 'primary', child: 'send_label', action: { event: { name: 'submit', userMessage: 'Example: my answers', context: { Role: { '@path': '/form/role' }, Challenge: { '@path': '/form/challenge' } } } } },
        { id: 'send_label', component: 'Text', text: 'Send answers' },
        { id: 'contact', component: 'Button', child: 'contact_label', action: { event: { name: 'contactMax' } } },
        { id: 'contact_label', component: 'Text', text: 'Contact the real me' },
        { id: 'fit', component: 'Button', child: 'fit_label', action: { event: { name: 'fitCheck' } } },
        { id: 'fit_label', component: 'Text', text: 'Check the fit' },
      ],
    },
  }];
  await open(page, {
    replies: [
      { message: 'Example answer with actions.', a2ui: ui },
      { message: 'Example answer to the quick reply.' },
      { message: 'Example answer to the form.' },
      { message: 'Example fit check intro.', fitCheck: { intro: 'Example fit check intro.', matches: ['Example match.'], risks: [], unknowns: [], question: 'Example?' }, fitCheckStatus: 'done' },
    ],
  });
  await ask(page, 'Example question');
  const chat = page.locator('[data-name="Chat"]');
  const surface = chat.locator('[data-name="A2UI surface"]');
  await expect(surface.getByRole('button', { name: 'Example: what was the result?' })).toBeVisible();

  // The quick reply: its text becomes the visitor's message
  await surface.getByRole('button', { name: 'Example: what was the result?' }).click();
  await expect(chat.getByText('Example answer to the quick reply.')).toBeVisible();
  await expect(chat.locator('[data-name="Question Container"]').nth(1)).toHaveText('Example: what was the result?');
  expect(sent[1]).toMatchObject({ message: 'Example: what was the result?', a2uiAction: { name: 'reply' } });

  // The form: answers in the message, contact details taken out before anything leaves the browser
  await surface.getByRole('radio', { name: 'Designer' }).click();
  await surface.getByRole('textbox', { name: 'Example challenge' }).fill('Example: a big team. Mail me at someone@example.com');
  await surface.getByRole('button', { name: 'Send answers' }).click();
  await expect(chat.getByText('Example answer to the form.')).toBeVisible();
  const formMessage = 'Example: my answers\nRole: Designer\nChallenge: Example: a big team. Mail me at [contact details removed]';
  expect(sent[2]).toMatchObject({
    message: formMessage,
    a2uiAction: { name: 'submit', fields: [{ key: 'Role', value: 'Designer' }, { key: 'Challenge', value: 'Example: a big team. Mail me at [contact details removed]' }] },
  });
  expect(JSON.stringify(sent[2])).not.toContain('someone@example.com');

  // Contact Max: the hand-off form under the surface, nothing sent to the chat
  await surface.getByRole('button', { name: 'Contact the real me' }).click();
  const handoff = chat.locator('[data-name="Handoff form"]');
  await expect(handoff.getByRole('textbox', { name: 'Your email' })).toBeVisible();
  expect(sent).toHaveLength(3);
  await handoff.getByRole('button', { name: 'Cancel' }).click();
  await expect(handoff).toHaveCount(0);

  // Fit check: the site's own flow
  await surface.getByRole('button', { name: 'Check the fit' }).click();
  await expect(chat.locator('[data-name="Fit check"]')).toBeVisible();
  expect(sent[3]).toMatchObject({ runFitCheck: true });
});

test('A2UI link cards look the same as the old ones', async ({ page }) => {
  const { linkCardsSurface } = await import('../../supabase/functions/make-server-2b0a7158/a2ui');
  const links = [
    { label: 'Example case', description: 'Example description', url: 'https://example.com', emoji: '📁', domain: 'example.com' },
    { label: 'Example profile', description: 'Example description', url: 'https://example.com/profile', emoji: '💼', domain: 'example.com' },
  ];
  await open(page, {
    replies: [
      { message: 'Example pitch.', suggestions: links },
      { message: 'Example pitch.', a2ui: linkCardsSurface('links-test', links) },
    ],
  });
  await ask(page, 'Old cards');
  await expect(page.locator('[data-name="Suggestion cards"]')).toHaveCount(1);
  await ask(page, 'New cards');
  const groups = page.locator('[data-name="Suggestion cards"]');
  await expect(groups).toHaveCount(2);
  await expect(groups.nth(1).locator('xpath=ancestor::*[@data-name="A2UI surface"]')).toHaveCount(1);
  await expect(groups.nth(1)).toContainText("Want to dig deeper? Here's where to look:");
  const [before, after] = [await groups.nth(0).boundingBox(), await groups.nth(1).boundingBox()];
  expect(after!.width).toBeCloseTo(before!.width, 1);
  expect(after!.height).toBeCloseTo(before!.height, 1);
  expect(await groups.nth(1).innerText()).toBe(await groups.nth(0).innerText());
});

test('the site asks the server to let Digital Max build UI, and draws what comes back', async ({ page }) => {
  const sent: unknown[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('/chat')) sent.push(request.postDataJSON()?.agentUi);
  });
  const a2ui = [{
    version: '1.0',
    createSurface: {
      surfaceId: 'answer-test',
      catalogId: 'ask-max:v1',
      components: [
        { id: 'root', component: 'Card', child: 'text' },
        { id: 'text', component: 'Text', text: 'Example UI from the agent.' },
      ],
    },
  }];
  await open(page, { replies: [{ message: 'Example answer.', a2ui }] });
  await ask(page, 'Example question');
  await expect(page.getByText('Example answer.')).toBeVisible();
  await expect(page.getByText('Example UI from the agent.')).toBeVisible();
  expect(sent).toEqual([true]);
});

test('prompt field: a click anywhere in it, also above and below the text line, focuses the text', async ({ page }) => {
  await open(page);
  const field = (await page.locator('[data-name="Prompt input"]').boundingBox())!;
  const text = (await input(page).boundingBox())!;
  const spots = [
    [field.x + 40, (field.y + text.y) / 2],                                   // above the text line
    [field.x + 40, (text.y + text.height + field.y + field.height) / 2],      // below it
    [field.x + 4, field.y + field.height / 2],                                // the left edge
  ];
  for (const [x, y] of spots) {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await expect(input(page)).not.toBeFocused();
    await page.mouse.click(x, y);
    await expect(input(page)).toBeFocused();
  }
});

test('dark and light mode: the toggle switches the colors and the photo, and the choice is remembered', async ({ page }) => {
  await open(page);
  const textColor = () => page.evaluate(() => getComputedStyle(document.body).color);
  const dark = await textColor();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');

  // One photo for each mode
  const photo = page.getByRole('img', { name: 'Max Thunberg, UX Lead' });
  await expect(photo).toHaveAttribute('src', '/images/max-profile-dark.webp');

  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await textColor()).not.toBe(dark);
  await expect(photo).toHaveAttribute('src', '/images/max-profile-light.webp');

  // Set before the page is drawn, so there's no dark flash on the next visit
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(photo).toHaveAttribute('src', '/images/max-profile-light.webp');
  // Only the light photo was asked for, first thing
  expect(await page.evaluate(() => [...document.querySelectorAll('link[rel="preload"][as="image"]')].map((l) => l.getAttribute('href')))).toEqual(['/images/max-profile-light.webp']);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'light');
  expect(await textColor()).toBe(dark);
});

test('color tester, gray scale: dragging changes the page and both examples, Reset puts it back', async ({ page }) => {
  await open(page, { url: '/design-system/color-tester' });
  const gray3 = (frame: string) =>
    page.evaluate((title) => {
      const d = title ? (document.querySelector(`iframe[title="${title}"]`) as HTMLIFrameElement).contentDocument! : document;
      return d.documentElement.style.getPropertyValue('--color-gray-3');
    }, frame);
  const light = page.frameLocator('iframe[title="Example, light mode"]');
  await expect(light.getByRole('heading', { level: 1 })).toBeVisible();

  const thumb = page.getByRole('slider', { name: 'Opacity gray-3' });
  await thumb.focus();
  await page.keyboard.press('End'); // 100%
  await expect.poll(() => gray3('')).not.toBe('');
  const value = await gray3('');
  await expect.poll(() => gray3('Example, dark mode')).toBe(value);
  await expect.poll(() => gray3('Example, light mode')).toBe(value);
  expect(await page.evaluate(() => (document.querySelector('iframe[title="Example, light mode"]') as HTMLIFrameElement).contentDocument!.documentElement.dataset.theme)).toBe('light');
  // Pairs move together: 97 followed 3
  await expect(page.getByRole('slider', { name: 'Opacity gray-97' })).toHaveAttribute('aria-valuenow', '100');

  // One mode at a time
  await page.getByRole('button', { name: 'Light', exact: true }).click();
  await expect(page.locator('iframe[title="Example, dark mode"]')).toHaveCount(0);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(() => gray3('')).toBe('');
  await expect.poll(() => gray3('Example, light mode')).toBe('');
  expect(await page.evaluate(() => localStorage.getItem('askmax-gray-scale'))).toBeNull();
});

test('color tester: close goes back to where you opened it', async ({ page }) => {
  // Buttons work once the page has hydrated: retry each step until it does
  const until = async (act: () => Promise<void>, url: RegExp) =>
    expect(async () => {
      await act();
      await expect(page).toHaveURL(url, { timeout: 1000 });
    }).toPass();

  await open(page, { url: '/design-system#color-tester' });
  await until(() => page.getByRole('button', { name: /Color tester, full screen/ }).click(), /\/design-system\/color-tester\?from=/);
  await until(() => page.getByRole('button', { name: 'Close full screen' }).click(), /\/design-system#color-tester$/);

  // Escape does the same; a from that isn't a path on this site is ignored
  await page.goto('/design-system/color-tester?from=https%3A%2F%2Fexample.com');
  await until(() => page.keyboard.press('Escape'), /\/design-system#color-tester$/);
});

test('color tester: primary and support colors reach both examples, light-only values only light', async ({ page }) => {
  await open(page, { url: '/design-system/color-tester' });
  const colorVar = (frame: string, name: string) =>
    page.evaluate(
      ([title, v]) => {
        const d = title ? (document.querySelector(`iframe[title="${title}"]`) as HTMLIFrameElement).contentDocument! : document;
        return d.documentElement.style.getPropertyValue(v);
      },
      [frame, name],
    );
  await expect(page.frameLocator('iframe[title="Example, light mode"]').getByRole('heading', { level: 1 })).toBeVisible();

  // Primary is one value for both modes
  await expect(async () => {
    await page.getByRole('tab', { name: 'Primary' }).click();
    await expect(page.getByRole('textbox', { name: 'Primary, both modes, hex' })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await page.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#2266cc');
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary')).toBe('#2266cc');
  await expect.poll(() => colorVar('Example, light mode', '--color-primary')).toBe('#2266cc');
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary-foreground')).toBe('var(--color-gray-3)');

  // A light primary gets dark text on its buttons, in both modes
  await page.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#9be3b8');
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary-foreground')).toBe('var(--color-gray-97)');
  await expect.poll(() => colorVar('Example, light mode', '--color-primary-foreground')).toBe('var(--color-gray-97)');
  await expect(page.getByText(/Dark text, gray-97/)).toBeVisible();
  // Hover follows, lighter with dark text
  await expect(page.getByRole('textbox', { name: 'Primary hover, both modes, hex' })).toHaveValue('#aae7c3');
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary-hover')).toBe('#aae7c3');

  // Link has its own light value: only the light example gets it
  await page.getByRole('tab', { name: 'Other' }).click();
  await page.getByRole('textbox', { name: 'Link, light, hex' }).fill('#003399');
  await expect.poll(() => colorVar('Example, light mode', '--color-link')).toBe('#003399');
  expect(await colorVar('Example, dark mode', '--color-link')).not.toBe('#003399');

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary')).toBe('');
  await expect.poll(() => colorVar('Example, dark mode', '--color-primary-foreground')).toBe('');
  expect(await page.evaluate(() => localStorage.getItem('askmax-color-tester'))).toBeNull();
});

test('color tester on /design-system: gray scale, primary and support tabs, the page changes', async ({ page }) => {
  await open(page, { url: '/design-system#color-tester' });
  const section = page.locator('#color-tester');
  await expect(async () => {
    await section.getByRole('tab', { name: 'Primary' }).click();
    await expect(section.getByRole('textbox', { name: 'Primary, both modes, hex' })).toBeVisible({ timeout: 1000 });
  }).toPass();
  await section.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#2266cc');
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--color-primary'))).toBe('#2266cc');

  await section.getByRole('tab', { name: 'Support' }).click();
  for (const name of ['Error', 'Warning', 'Info', 'Success']) await expect(section.getByRole('textbox', { name: `${name}, dark, hex` })).toBeVisible();
  // Error is the destructive color too: a change reaches both
  await section.getByRole('textbox', { name: 'Error, dark, hex' }).fill('#ff5555');
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--color-destructive').trim())).toBe('#ff5555');
  await section.getByRole('tab', { name: 'Other' }).click();
  await expect(section.getByRole('textbox', { name: 'Highlight, dark, hex' })).toBeVisible();
  await expect(section.getByRole('textbox', { name: 'Signal, both modes, hex' })).toBeVisible();
  await section.getByRole('tab', { name: 'Gray scale' }).click();
  await expect(section.getByRole('slider', { name: 'Opacity gray-3' })).toBeVisible();

  await section.getByRole('tab', { name: 'Primary' }).click();
  await section.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--color-primary'))).toBe('');
});

test('color tester on the site: the corner button opens the tabs, the colors stay until Reset', async ({ page }) => {
  await open(page);
  const primary = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--color-primary'));
  const panel = page.getByRole('dialog', { name: 'Color tester' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Color tester' }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await panel.getByRole('tab', { name: 'Primary' }).click();
  await panel.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#2266cc');
  await expect.poll(primary).toBe('#2266cc');

  // Escape closes it; the color stays, also after a reload
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await page.reload();
  await expect.poll(primary).toBe('#2266cc');

  await expect(async () => {
    await page.getByRole('button', { name: 'Color tester' }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await panel.getByRole('tab', { name: 'Primary' }).click();
  await panel.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(primary).toBe('');
});

test('color tester: Examples on top switch the whole look, photo included, Current puts it back; the header stays while scrolling', async ({ page }) => {
  await open(page);
  const vars = () =>
    page.evaluate(() => [
      document.documentElement.style.getPropertyValue('--color-gray-3'),
      document.documentElement.style.getPropertyValue('--color-primary'),
    ]);
  const panel = page.getByRole('dialog', { name: 'Color tester' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Color tester' }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  const favorites = panel.getByRole('group', { name: 'Examples' });
  const current = favorites.getByRole('button', { name: 'Current' });
  const favorite = favorites.getByRole('button', { name: 'Lemon and magenta' });
  await expect(current).toHaveAttribute('aria-pressed', 'true');

  await favorite.click();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(current).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(vars).toEqual(['#fcffc2', '#bb3088']);

  // The photo is toned again with the new gray scale, the swoosh by it is primary
  const photo = page.getByRole('img', { name: 'Max Thunberg, UX Lead' });
  await expect(photo).toHaveAttribute('src', /^blob:/);
  const swoosh = page.locator('[data-name="Image details"] path');
  expect(await swoosh.evaluate((el) => getComputedStyle(el).fill)).toBe('rgb(187, 48, 136)');

  // The other mode's photo is toned too, so switching mode never shows the
  // untoned file: every src the photo gets on the way is a toned one
  await page.waitForTimeout(1500);
  await photo.evaluate((img) => {
    (window as unknown as { photoSrcs: string[] }).photoSrcs = [];
    new MutationObserver(() => (window as unknown as { photoSrcs: string[] }).photoSrcs.push(img.getAttribute('src') ?? '')).observe(img, { attributeFilter: ['src'] });
  });
  await page.getByRole('button', { name: 'Switch to light mode' }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { photoSrcs: string[] }).photoSrcs.length)).toBeGreaterThan(0);
  await page.waitForTimeout(500);
  const srcs = await page.evaluate(() => (window as unknown as { photoSrcs: string[] }).photoSrcs);
  expect(srcs.every((src) => src.startsWith('blob:'))).toBe(true);
  await page.getByRole('button', { name: 'Switch to dark mode' }).click();

  // The header stays at the top of the panel when its content scrolls
  const header = panel.getByText('Color tester', { exact: true });
  const top = (await header.boundingBox())!.y;
  await panel.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect.poll(() => panel.evaluate((el) => el.scrollTop)).toBeGreaterThan(100);
  expect(Math.abs((await header.boundingBox())!.y - top)).toBeLessThan(2);
  await panel.evaluate((el) => el.scrollTo(0, 0));

  await current.click();
  await expect.poll(vars).toEqual(['', '']);
  await expect(current).toHaveAttribute('aria-pressed', 'true');
  await expect(photo).toHaveAttribute('src', '/images/max-profile-dark.webp');
});

test('color tester: Copy values gives every color, the same from every tab', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  const panel = page.getByRole('dialog', { name: 'Color tester' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Color tester' }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await panel.getByRole('button', { name: 'Lemon and magenta' }).click();
  const copied = async (tab: string) => {
    await panel.getByRole('tab', { name: tab }).click();
    await panel.getByRole('button', { name: 'Copy values' }).click();
    await expect(panel.getByRole('button', { name: 'Copied' })).toBeVisible();
    return page.evaluate(() => navigator.clipboard.readText());
  };
  const fromGray = await copied('Gray scale');
  expect(fromGray).toContain('Gray scale: color layer hue 63');
  expect(fromGray).toContain('gray-97: opacity 100% → #080900');
  expect(fromGray).toContain('primary: #bb3088 (changed)');
  expect(fromGray).toContain('Support:');
  expect(fromGray).toContain('primary-foreground: gray-3');
  expect(await copied('Primary')).toBe(fromGray);
  expect(await copied('Support')).toBe(fromGray);
  expect(await copied('Other')).toBe(fromGray);
  expect(fromGray).toContain('Other:');
  expect(fromGray).toMatch(/success-foreground: dark gray-97.*, light gray-3/);
});

test('the design system is public but out of search, without its own corner button', async ({ page }) => {
  await open(page, { url: '/design-system' });
  await expect(page.getByRole('heading', { name: 'Color tester' })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('button', { name: 'Color tester', exact: true })).toHaveCount(0);
});

test('color tester: one Reset puts back the gray scale and the colors, from any tab', async ({ page }) => {
  await open(page);
  const vars = () =>
    page.evaluate(() => [
      document.documentElement.style.getPropertyValue('--color-primary'),
      document.documentElement.style.getPropertyValue('--color-gray-3'),
    ]);
  const panel = page.getByRole('dialog', { name: 'Color tester' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Color tester' }).click();
    await expect(panel).toBeVisible({ timeout: 1000 });
  }).toPass();
  await panel.getByRole('tab', { name: 'Primary' }).click();
  await panel.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#cc2277');
  await panel.getByRole('tab', { name: 'Gray scale' }).click();
  await panel.getByRole('slider', { name: 'Opacity gray-3' }).focus();
  await page.keyboard.press('End');
  await expect.poll(async () => (await vars()).every(Boolean)).toBe(true);

  // Reset in the gray scale tab takes the primary color back too
  await panel.getByRole('button', { name: 'Reset all' }).click();
  await expect.poll(vars).toEqual(['', '']);
  await expect(panel.getByRole('button', { name: 'Reset all' })).toBeDisabled();
});

test('color tester: Add keeps the look you have as an example, also after a reload, until you remove it', async ({ page }) => {
  await open(page);
  const panel = page.getByRole('dialog', { name: 'Color tester' });
  const openPanel = () =>
    expect(async () => {
      await page.getByRole('button', { name: 'Color tester' }).click();
      await expect(panel).toBeVisible({ timeout: 1000 });
    }).toPass();
  await openPanel();
  const examples = panel.getByRole('group', { name: 'Examples' });
  const add = examples.getByRole('button', { name: 'Add' });
  // The look now is Current: nothing new to add
  await expect(add).toBeDisabled();

  await panel.getByRole('tab', { name: 'Primary' }).click();
  await panel.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#2266cc');
  await add.click();
  const name = examples.getByRole('textbox', { name: 'Name of the new example' });
  await expect(name).toHaveValue('My example 1');
  await name.fill('Blue primary');
  await name.press('Enter');
  const mine = examples.getByRole('button', { name: 'Blue primary', exact: true });
  await expect(mine).toHaveAttribute('aria-pressed', 'true');
  await expect(add).toBeDisabled();

  // Escape while naming cancels the name and keeps the tester open
  await examples.getByRole('button', { name: 'Current' }).click();
  await expect(mine).toHaveAttribute('aria-pressed', 'false');
  await panel.getByRole('textbox', { name: 'Primary, both modes, hex' }).fill('#cc2266');
  await add.click();
  await name.press('Escape');
  await expect(name).toBeHidden();
  await expect(panel).toBeVisible();

  await page.reload();
  await openPanel();
  await mine.click();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue('--color-primary'))).toBe('#2266cc');

  await examples.getByRole('button', { name: 'Remove Blue primary' }).click();
  await expect(mine).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('askmax-color-examples'))).toBeNull();
  await examples.getByRole('button', { name: 'Current' }).click();
});

test('color tester full screen: hidden controls leave one column top right: close, show, and a round button per example to switch looks', async ({ page }) => {
  await open(page, { url: '/design-system/color-tester' });
  await expect(async () => {
    await page.getByRole('button', { name: 'Hide the controls' }).click();
    await expect(page.getByRole('complementary', { name: 'Color tester' })).toBeHidden({ timeout: 1000 });
  }).toPass();
  // Close at the top, show under it, in one column
  const showBox = (await page.getByRole('button', { name: 'Show the controls' }).boundingBox())!;
  const closeBox = (await page.getByRole('button', { name: 'Close full screen' }).boundingBox())!;
  expect(closeBox.y).toBeLessThan(24);
  expect(showBox.y).toBeGreaterThan(closeBox.y + closeBox.height);
  expect(showBox.x).toBe(closeBox.x);
  const rail = page.getByRole('group', { name: 'Examples' });
  await expect(rail.getByRole('button')).toHaveCount(3);
  await expect(rail.getByRole('button', { name: 'Current' })).toHaveAttribute('aria-pressed', 'true');

  // The examples under show, in the same column, round
  const first = (await rail.getByRole('button').first().boundingBox())!;
  expect(first.y).toBeGreaterThan(showBox.y + showBox.height);
  expect(first.y - (showBox.y + showBox.height)).toBeLessThan(16);
  expect(first.x).toBe(showBox.x);
  expect(first.width).toBe(first.height);

  // One click switches the look, the examples get it
  const lemon = rail.getByRole('button', { name: 'Lemon and magenta' });
  await lemon.click();
  await expect(lemon).toHaveAttribute('aria-pressed', 'true');
  await expect
    .poll(() => page.evaluate(() => (document.querySelector('iframe[title="Example, dark mode"]') as HTMLIFrameElement).contentDocument!.documentElement.style.getPropertyValue('--color-primary')))
    .toBe('#bb3088');
  await rail.getByRole('button', { name: 'Current' }).click();

  await page.getByRole('button', { name: 'Show the controls' }).click();
  await expect(page.getByRole('complementary', { name: 'Color tester' })).toBeVisible();
});

test('color tester full screen: the dark and the light example scroll together', async ({ page }) => {
  await open(page, { url: '/design-system/color-tester' });
  const dark = page.frameLocator('iframe[title="Example, dark mode"]');
  const light = page.frameLocator('iframe[title="Example, light mode"]');
  await expect(dark.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(light.getByRole('heading', { level: 1 })).toBeVisible();
  const scrollY = (mode: string) =>
    page.evaluate((m) => (document.querySelector(`iframe[title="Example, ${m} mode"]`) as HTMLIFrameElement).contentWindow!.scrollY, mode);

  // The mouse wheel over the dark one moves both
  const box = (await page.locator('iframe[title="Example, dark mode"]').boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY('dark')).toBeGreaterThan(300);
  await expect.poll(async () => Math.abs((await scrollY('light')) - (await scrollY('dark')))).toBeLessThan(2);

  // And the other way
  const lightBox = (await page.locator('iframe[title="Example, light mode"]').boundingBox())!;
  await page.mouse.move(lightBox.x + lightBox.width / 3, lightBox.y + lightBox.height / 2);
  await page.mouse.wheel(0, -400);
  await expect.poll(() => scrollY('light')).toBeLessThan(300);
  await expect.poll(async () => Math.abs((await scrollY('light')) - (await scrollY('dark')))).toBeLessThan(2);
});
