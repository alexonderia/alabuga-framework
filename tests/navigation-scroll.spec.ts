import { test, expect, type Page } from '@playwright/test';

async function scroll(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  return page.evaluate(() => scrollY);
}

for (const width of [1440, 390]) {
  test(`reference navigation and history start at the top at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#buttons');
    await expect(page.locator('.page-title')).toHaveText('Кнопки');
    await page.evaluate(() => scrollTo({ top: 700, behavior: 'instant' }));
    expect(await scroll(page)).toBe(700);
    await page.locator('#navigation [data-page=forms]').click();
    await expect(page.locator('.page-title')).toHaveText('Формы и выбор');
    expect(await scroll(page)).toBe(0);
    await page.evaluate(() => scrollTo({ top: 950, behavior: 'instant' }));
    expect(await scroll(page)).toBe(950);
    await page.goBack();
    await expect(page.locator('.page-title')).toHaveText('Кнопки');
    expect(await scroll(page)).toBe(0);
    await page.evaluate(() => scrollTo({ top: 800, behavior: 'instant' }));
    await page.goForward();
    await expect(page.locator('.page-title')).toHaveText('Формы и выбор');
    expect(await scroll(page)).toBe(0);
    await page.evaluate(() => scrollTo({ top: 600, behavior: 'instant' }));
    await page.reload();
    await expect(page.locator('.page-title')).toHaveText('Формы и выбор');
    expect(await scroll(page)).toBe(0);
  });
}

test('section links and the skip link retain their target without late scrolling', async ({ page }) => {
  await page.goto('/#content');
  await expect(page.locator('.page-title')).toHaveText('Начало работы');
  await page.goto('/#forms/datepicker');
  await expect(page.locator('.page-title')).toHaveText('Формы и выбор');
  expect(await scroll(page)).toBeGreaterThan(0);
  await expect(page.locator('#datepicker')).toBeInViewport();
  const content = await page.locator('#datepicker h2').textContent();
  await page.locator('.skip-link').focus();
  await page.locator('.skip-link').press('Enter');
  await expect(page).toHaveURL(/#content$/);
  await expect(page.locator('.page-title')).toHaveText('Формы и выбор');
  await expect(page.locator('#datepicker h2')).toHaveText(content!);
  await page.evaluate(() => {
    location.hash = 'forms/datepicker';
    dispatchEvent(new HashChangeEvent('hashchange'));
    location.hash = 'buttons';
  });
  await expect(page.locator('.page-title')).toHaveText('Кнопки');
  expect(await scroll(page)).toBe(0);
  await page.evaluate(() => location.hash = 'buttons/missing-section');
  await expect(page).toHaveURL(/#buttons\/missing-section$/);
  expect(await scroll(page)).toBe(0);
});

for (const lang of ['ru', 'en']) test(`generated ${lang} guide history resets scroll while retaining section links`, async ({ page }) => {
  await page.goto(`/docs/${lang}/start.html`);
  await page.evaluate(async () => { await document.fonts.ready; scrollTo({ top: 300, behavior: 'instant' }); });
  expect(await scroll(page)).toBe(300);
  await page.locator('.sidebar a[href="author.html"]').click();
  await expect(page).toHaveURL(new RegExp(`/docs/${lang}/author.html$`));
  expect(await scroll(page)).toBe(0);
  await page.evaluate(() => scrollTo({ top: 500, behavior: 'instant' }));
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`/docs/${lang}/start.html$`));
  expect(await scroll(page)).toBe(0);
  await page.goForward();
  await expect(page).toHaveURL(new RegExp(`/docs/${lang}/author.html$`));
  expect(await scroll(page)).toBe(0);
  await page.locator('.toc a').last().click();
  const hash = new URL(page.url()).hash;
  expect(hash).toMatch(/^#section-/);
  expect(await scroll(page)).toBeGreaterThan(0);
  await page.reload();
  expect(await scroll(page)).toBeGreaterThan(0);
  await expect(page.locator(hash)).toBeInViewport();
  await page.locator('.toc a').first().click();
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(hash + '$'));
  await expect(page.locator(hash)).toBeInViewport();
});
