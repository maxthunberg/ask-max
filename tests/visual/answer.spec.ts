import { expect, test, type Page, type Route } from '@playwright/test';
import { png } from './png';

// The answer components work, not just look right: every demo on
// /design-system#answer is clicked through, then the same pieces as A2UI in
// the playground (in Swedish, through the library) and in a chat answer
// against a fake server. Images are made here, so nothing waits on Cloudinary.

const landscape = png(600, 400, [90, 90, 90]);

type Poll = Record<string, number>;

async function open(page: Page, { url = '/design-system', replies = [] as Record<string, unknown>[], poll = {} as Poll } = {}) {
  await page.route(/google-analytics|googletagmanager/, (route) => route.abort());
  await page.route(/res\.cloudinary\.com|maxthunberg\.com\/images/, (route) => route.fulfill({ contentType: 'image/png', body: landscape }));
  const queue = [...replies];
  const counts = { ...poll };
  await page.route(/supabase\.co/, async (route: Route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/poll')) {
      if (request.method() === 'POST') {
        const { option } = request.postDataJSON();
        counts[option] = (counts[option] ?? 0) + 1;
      }
      return route.fulfill({ json: { counts } });
    }
    if (path.endsWith('/chat')) {
      const reply = queue.shift();
      if (reply) return route.fulfill({ json: { sources: [], ...reply } });
    }
    return route.abort();
  });
  await page.addInitScript(() => localStorage.setItem('cookie-consent', 'declined'));
  await page.goto(url);
  await page.waitForFunction(() => ![...document.querySelectorAll('style')].some((s) => s.textContent?.includes('opacity: 0 !important')));
}

const doc = (page: Page, id: string) => page.locator(`article#${id}`);
const primary = (page: Page) => page.evaluate(() => document.documentElement.style.getPropertyValue('--color-primary'));

// Forward to the end and all the way back, with the counter and the buttons
// following along. Used on the demo and on the gallery the agent builds.
async function clickThroughGallery(gallery: ReturnType<Page['locator']>, names: { previous: string; next: string }, counter: (n: number) => string) {
  const track = gallery.locator('[aria-roledescription="carousel"]');
  await track.scrollIntoViewIfNeeded();
  await expect.poll(() => track.evaluate((el) => el.scrollWidth > el.clientWidth + 10)).toBe(true);
  const previous = gallery.getByRole('button', { name: names.previous, exact: true });
  const next = gallery.getByRole('button', { name: names.next, exact: true });

  await expect(gallery.getByText(counter(1))).toBeVisible();
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(gallery.getByText(counter(2))).toBeVisible();
  await expect(previous).toBeEnabled();
  await next.click();
  await expect(gallery.getByText(counter(3))).toBeVisible();
  await expect(next).toBeDisabled();

  // Back from the end: this is where it used to get stuck
  await previous.click();
  await expect(gallery.getByText(counter(2))).toBeVisible();
  await expect(next).toBeEnabled();
  await previous.click();
  await expect(gallery.getByText(counter(1))).toBeVisible();
  await expect(previous).toBeDisabled();
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeLessThanOrEqual(2);

  // Swiping (scrolling the track) moves the counter too
  await track.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
  await expect(gallery.getByText(counter(3))).toBeVisible();
  await expect(next).toBeDisabled();
  await previous.click();
  await expect(gallery.getByText(counter(2))).toBeVisible();

  // Two quick clicks are two steps, also while the first is still scrolling
  await previous.click();
  await expect(previous).toBeDisabled();
  await next.click();
  await next.click();
  await expect(gallery.getByText(counter(3))).toBeVisible();
  await expect(next).toBeDisabled();
}

test('gallery: forward to the end and back to the start, with the buttons and by swiping', async ({ page }) => {
  await open(page);
  await clickThroughGallery(doc(page, 'gallery'), { previous: 'Previous', next: 'Next' }, (n) => `${n}/3`);
});

test('gallery: when every image fits there is nothing to step through', async ({ page }) => {
  await page.setViewportSize({ width: 2400, height: 900 });
  await open(page);
  const gallery = doc(page, 'gallery');
  await page.route(/res\.cloudinary\.com/, (route) => route.fulfill({ contentType: 'image/png', body: png(100, 400, [90, 90, 90]) }));
  await page.reload();
  await gallery.scrollIntoViewIfNeeded();
  await expect.poll(() => gallery.locator('img').evaluateAll((imgs) => imgs.every((img) => (img as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await expect(gallery.getByRole('button', { name: 'Next', exact: true })).toHaveCount(0);
  await expect(gallery.getByText('1/3')).toHaveCount(0);
});

test('before and after: arrow keys, Home and End, and a click move the wipe', async ({ page }) => {
  await open(page);
  const box = doc(page, 'before-after');
  const slider = box.getByRole('slider', { name: 'Drag to compare' });
  const before = box.locator('img').nth(1);
  await slider.scrollIntoViewIfNeeded();
  await expect(slider).toHaveValue('50');

  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('51');
  await page.keyboard.press('Home');
  await expect(slider).toHaveValue('0');
  await expect(slider).toHaveAttribute('aria-valuetext', 'December 2019 0%, August 2023 100%');
  await expect(before).toHaveAttribute('style', /inset\(0px 100% 0px 0px\)|inset\(0 100% 0 0\)/);
  await page.keyboard.press('End');
  await expect(slider).toHaveValue('100');

  // A click a quarter in puts the handle there
  const frame = await slider.boundingBox();
  if (!frame) throw new Error('no slider');
  await page.mouse.click(frame.x + frame.width * 0.25, frame.y + frame.height / 2);
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(15);
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(35);
});

test.describe('desktop only', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!!isMobile, 'the same components, clicked the same way');
  });

  test('case cards open the case in a new tab, with a cover or the emoji', async ({ page }) => {
    await open(page);
    const cards = doc(page, 'case-card').getByRole('link');
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toHaveAttribute('href', 'https://maxthunberg.com/projects/checkout-page-optimisation/');
    await expect(cards.first()).toHaveAttribute('target', '_blank');
    await expect(cards.first()).toHaveAttribute('rel', /noopener/);
    await expect(cards.first().locator('img')).toHaveCount(1);
    await expect(cards.nth(1).locator('img')).toHaveCount(0);
    await expect(cards.nth(1)).toContainText('🔤');
  });

  test('table, bar chart, meter and matrix show their data, also to screen readers', async ({ page }) => {
    await open(page);
    const table = doc(page, 'data-table').getByRole('table');
    await expect(table.getByRole('row')).toHaveCount(4);
    await expect(table.getByRole('rowheader', { name: 'Lead' })).toBeVisible();

    const chart = doc(page, 'bar-chart');
    // The bars are hidden from screen readers; a table says the same
    await expect(chart.getByRole('table').getByRole('row')).toHaveCount(3);
    await expect(chart.getByRole('table')).toContainText('Checkout, mobile+18.85%');
    const bars = chart.locator('figure .bg-primary');
    const widths = await bars.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().width));
    expect(widths[0]).toBeLessThan(widths[1] / 2);
    expect(widths[1]).toBeLessThanOrEqual(widths[2]);
    await chart.locator('figure div[aria-hidden="true"]').getByText('Checkout, mobile', { exact: true }).hover();
    await expect(page.getByRole('tooltip')).toContainText('Checkout, mobile: +18.85%');

    const meter = doc(page, 'meter').getByRole('meter', { name: 'Golf handicap today' });
    await expect(meter).toHaveAttribute('aria-valuenow', '2.8');
    await expect(meter).toHaveAttribute('aria-valuetext', '2.8');
    // Lower is better: the scale runs from 36 on the left to +2 on the right
    const fill = await meter.locator('div').first().evaluate((el) => el.style.width);
    expect(parseFloat(fill)).toBeGreaterThan(80);
    // Without a value there's no meter, only the markers, low to high
    await expect(doc(page, 'meter').getByRole('meter')).toHaveCount(1);
    await expect(doc(page, 'meter').locator('ol').nth(1).locator('li')).toHaveText(['Jogging 🏃', 'Pasta 🍝']);

    const matrix = doc(page, 'matrix');
    for (const title of ['Do first', 'Plan it', 'If there’s time', 'Skip it']) await expect(matrix.getByText(title, { exact: true })).toBeVisible();
  });

  test('checklist: ticking by box or label counts up, unticking counts down', async ({ page }) => {
    await open(page);
    const list = doc(page, 'checklist');
    await expect(list.getByText('0 of 3 done')).toBeVisible();
    await list.getByRole('checkbox').first().click();
    await expect(list.getByText('1 of 3 done')).toBeVisible();
    await list.getByText('A few times that work').click();
    await expect(list.getByText('2 of 3 done')).toBeVisible();
    await expect(list.getByRole('checkbox').nth(2)).toBeChecked();
    await list.getByRole('checkbox').first().click();
    await expect(list.getByText('1 of 3 done')).toBeVisible();
    await expect(list.getByRole('checkbox').first()).not.toBeChecked();
  });

  test('swatch: values show, the site can be tried in a color, switched and put back', async ({ page }) => {
    await open(page);
    const swatch = doc(page, 'swatch');
    await expect(swatch.getByText('#7C3AED')).toBeVisible();
    await expect(swatch.getByText('#0F8055')).toBeVisible();
    // Primary can't be tried: only Max's two favorites have a button
    await expect(swatch.getByRole('button', { name: 'Try the site in it' })).toHaveCount(2);
    expect(await primary(page)).toBe('');

    await swatch.getByRole('button', { name: 'Try the site in it' }).first().click();
    await expect(swatch.getByRole('button', { name: 'The site is in this color now' })).toHaveAttribute('aria-pressed', 'true');
    expect(await primary(page)).toBe('var(--color-favorite-purple)');

    await swatch.getByRole('button', { name: 'Try the site in it' }).click();
    expect(await primary(page)).toBe('var(--color-favorite-orange)');
    await expect(swatch.getByRole('button', { name: 'The site is in this color now' })).toHaveCount(1);

    await swatch.getByRole('button', { name: 'Back to green' }).click();
    expect(await primary(page)).toBe('');
    await expect(swatch.getByRole('button', { name: 'Back to green' })).toHaveCount(0);

    // Pressing the chosen one again also goes back
    await swatch.getByRole('button', { name: 'Try the site in it' }).first().click();
    await swatch.getByRole('button', { name: 'The site is in this color now' }).click();
    expect(await primary(page)).toBe('');
  });

  test('quiz: a wrong and a right answer, the score, and again from the start', async ({ page }) => {
    await open(page);
    const quiz = doc(page, 'quiz');
    await expect(quiz.getByText('Question 1 of 2')).toBeVisible();
    await quiz.getByRole('button', { name: 'Mysan and Bosse' }).click();
    await expect(quiz.getByText('Not quite.')).toBeVisible();
    await expect(quiz.getByText('Lilla My, called Mysan, and Benny.')).toBeVisible();
    // One answer per question
    await expect(quiz.getByRole('button', { name: 'Lilla My and Benny' })).toBeDisabled();
    await quiz.getByRole('button', { name: 'Next question' }).click();

    await expect(quiz.getByText('Question 2 of 2')).toBeVisible();
    await quiz.getByRole('button', { name: '2.8', exact: true }).click();
    await expect(quiz.getByText('Right!')).toBeVisible();
    await quiz.getByRole('button', { name: 'See my score' }).click();
    await expect(quiz.getByText('1 of 2 right')).toBeVisible();
    await expect(quiz.getByText('Not bad!')).toBeVisible();
    await expect(quiz.getByText('1 of 2 right')).toBeFocused();

    await quiz.getByRole('button', { name: 'Try again' }).click();
    await expect(quiz.getByText('Question 1 of 2')).toBeVisible();
    await expect(quiz.getByRole('button', { name: 'Mysan and Bosse' })).toBeEnabled();
  });

  test('poll: a vote shows everyone\'s answers with the visitor\'s own marked', async ({ page }) => {
    await open(page);
    const poll = doc(page, 'poll');
    await poll.getByRole('button', { name: 'Pasta pomodoro' }).click();
    await expect(poll.getByRole('button')).toHaveCount(0);
    await expect(poll.getByText('16 votes')).toBeVisible();
    // 7 of 16
    await expect(poll.getByText('44%')).toBeVisible();
    await expect(poll.getByLabel('Your vote')).toHaveCount(1);
  });

  test('profile cards, tiles and reveal cards', async ({ page }) => {
    await open(page);
    const profiles = doc(page, 'profile-card');
    await expect(profiles.getByRole('img')).toHaveCount(1);
    await expect(profiles.getByText('Lilla My')).toBeVisible();

    // Only tiles with something to do are buttons
    const tiles = doc(page, 'tile');
    await expect(tiles.getByRole('button')).toHaveCount(2);
    await expect(tiles.getByRole('button', { name: /Favorite food/ })).toBeVisible();

    // Turned, the card is named by what its back says, so it's found by place
    const card = doc(page, 'reveal-card').getByRole('button').first();
    await expect(card).toHaveAccessibleName(/An instrument/);
    await expect(card).toHaveAttribute('aria-expanded', 'false');
    await card.click();
    await expect(card).toHaveAttribute('aria-expanded', 'true');
    await expect(card).toHaveAccessibleName(/Max plays the piano/);
    await card.press('Enter');
    await expect(card).toHaveAttribute('aria-expanded', 'false');
  });

  test('type tester: what you type is set, the slider steps through the sizes', async ({ page }) => {
    await open(page);
    const tester = doc(page, 'type-tester');
    await tester.getByLabel('Type something').fill('Ask Max');
    await expect(tester.locator('p.font-miranda')).toHaveText('Ask Max');
    await expect(tester.getByText('40 px')).toBeVisible();
    await tester.getByRole('slider', { name: 'Size' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(tester.getByText('48 px')).toBeVisible();
    await page.keyboard.press('End');
    await expect(tester.getByText('64 px')).toBeVisible();
    await page.keyboard.press('Home');
    await expect(tester.getByText('20 px')).toBeVisible();
    // The font loads from the site, not from Google
    await expect.poll(() => page.evaluate(() => document.fonts.check('16px "Miranda Sans"'))).toBe(true);
  });

  test('countdown counts the days in the browser, over new year too', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-18T12:00:00'));
    await open(page);
    await expect(doc(page, 'countdown').getByText('150 days')).toBeVisible();
    await expect(doc(page, 'countdown').getByText('Turns 36')).toBeVisible();
  });

  test('helpful prompt: one answer, then thanks', async ({ page }) => {
    await open(page);
    const prompt = doc(page, 'helpful-prompt');
    await prompt.getByRole('button', { name: 'Yes' }).click();
    await expect(prompt.getByText('Thanks! That helps me get better.')).toBeVisible();
    await expect(prompt.getByRole('button')).toHaveCount(0);
  });

  test('as A2UI in the playground, in Swedish: gallery, colors and a poll remembered', async ({ page }) => {
    await open(page);
    const playground = page.locator('#a2ui-playground');
    const output = playground.locator('[data-name="A2UI playground output"]');
    const pick = (name: string) => playground.getByRole('radio', { name, exact: true }).click();

    await pick('Galleri: Express Delivery');
    await clickThroughGallery(output, { previous: 'Föregående', next: 'Nästa' }, (n) => `${n}/3`);
    // The case card under it is in Swedish too
    await expect(output.getByRole('link', { name: /Express Deliverys webbplats/ })).toBeVisible();

    await pick('Favoritfärger');
    await output.getByRole('button', { name: 'Testa sidan i den' }).first().click();
    expect(await primary(page)).toBe('var(--color-favorite-purple)');
    await output.getByRole('button', { name: 'Tillbaka till grönt' }).click();
    expect(await primary(page)).toBe('');

    await pick('Rösta: vilken pasta?');
    await output.getByRole('button', { name: /citron/i }).click();
    await expect(output.getByText('1 röst')).toBeVisible();
    // Picked again, the vote is remembered
    await pick('Favoritfärger');
    await pick('Rösta: vilken pasta?');
    await expect(output.getByText('1 röst')).toBeVisible();
    await expect(output.getByLabel('Din röst')).toHaveCount(1);

    await pick('Hur väl känner du Max?');
    await output.getByRole('button').first().click();
    await expect(output.getByText(/Rätt!|Inte riktigt\./)).toBeVisible();

    await pick('Checklista: inför samtalet');
    await output.getByRole('checkbox').first().click();
    await expect(output.getByText(/^1 av \d+ klara$/)).toBeVisible();
  });

  test('in a chat answer: a poll counted on the server, and was this helpful under it', async ({ page }) => {
    const a2ui = [{
      version: '1.0',
      createSurface: {
        surfaceId: 'poll-test',
        catalogId: 'ask-max:v1',
        metadata: { pattern: 'poll' },
        components: [{ id: 'root', component: 'Poll', pollId: 'pasta' }],
      },
    }];
    await open(page, { url: '/', replies: [{ message: 'Example answer with a poll.', a2ui }], poll: { lemon: 3, pomodoro: 1 } });
    await page.getByRole('textbox', { name: /ask max/i }).fill('Example question');
    await page.getByRole('textbox', { name: /ask max/i }).press('Enter');
    const surface = page.locator('[data-name="A2UI surface"]');
    await surface.getByRole('button', { name: /pomodoro/i }).click();
    // 3 + 1 + this one, counted by the (fake) server
    await expect(surface.getByText('5 votes')).toBeVisible();
    await expect(surface.getByText('60%')).toBeVisible();
    await expect(surface.getByText('40%')).toBeVisible();

    await page.getByRole('button', { name: 'Yes', exact: true }).click();
    await expect(page.getByText('Thanks! That helps me get better.')).toBeVisible();
  });
});
