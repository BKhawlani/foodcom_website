const { chromium } = require('playwright');
const { createServer } = require('node:http');
const { readFile, mkdir, writeFile } = require('node:fs/promises');
const { join, extname, resolve, sep } = require('node:path');
const { createHash } = require('node:crypto');
const { readdir } = require('node:fs/promises');

const phase = process.argv[2];
if (!['before', 'after'].includes(phase)) throw new Error('Expected before or after');
const output = join(__dirname, phase);
const project = resolve(process.env.FOODCOM_SOURCE ?? join(__dirname, '../..'));
const dist = join(project, 'dist');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const widths = [360, 390, 430, 768, 1024, 1280, 1440, 1920];
const locales = ['ar', 'en', 'tr', 'id'];
const sections = ['', 'about', 'careers', 'contact'];

async function manifest() {
  const files = ['astro.config.mjs', 'package.json', 'package-lock.json', 'wrangler.jsonc', 'playwright.config.ts', 'AGENTS.md', 'README.md', 'tsconfig.json'];
  for (const directory of ['src', 'public', 'tests']) {
    for (const item of await readdir(join(project, directory), { recursive: true, withFileTypes: true })) {
      if (item.isFile()) files.push(join(item.parentPath, item.name).slice(project.length + 1));
    }
  }
  return Object.fromEntries(await Promise.all(files.sort().map(async (file) => [
    file.replaceAll('\\', '/'), createHash('sha256').update(await readFile(resolve(project, file))).digest('hex'),
  ])));
}

const server = createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = join(dist, path, path.endsWith('/') ? 'index.html' : '');
  if (!file.startsWith(dist + sep)) { response.writeHead(404).end(); return; }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch { if (!response.headersSent) response.writeHead(404); response.end(); }
});

async function inspect(browser, origin, locale, width, section) {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText;
    if (section === 'about' && reason === 'net::ERR_ABORTED') return;
    errors.push(`${reason} ${request.url().replace(origin, '')}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url().replace(origin, '')}`);
    requests.push(response.url().replace(origin, ''));
  });
  const route = `/${locale}/${section ? `${section}/` : ''}`;
  await page.addInitScript(() => {
    window.observedLayoutShift = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.observedLayoutShift += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const response = await page.goto(origin + route);
  if (section === 'about') await page.waitForURL((url) => url.pathname === `/${locale}/` && !!url.hash);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  });
  const metrics = await page.evaluate(() => {
    const position = (selector) => {
      const element = document.querySelector(selector);
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x, y, width, height].map(Math.round);
    };
    const header = document.querySelector('.site-header__brand img');
    const navigation = document.querySelector('.site-navigation');
    const language = document.querySelector('.site-language');
    const body = getComputedStyle(document.body);
    return {
      lang: document.documentElement.lang, dir: body.direction,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      logo: position('.site-header__brand img'), logoLoaded: header.complete && !!header.naturalWidth,
      navigation: navigation ? position('.site-navigation') : null, language: language ? position('.site-language') : null,
      font: body.fontFamily, loadedFonts: [...document.fonts].filter((font) => font.status === 'loaded').map((font) => font.family),
      h1: position('h1'), footer: position('.site-footer'), destination: location.pathname + location.hash,
      logoAlt: header.alt, logoAsset: header.getAttribute('src'), icon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
      duplicateIds: [...document.querySelectorAll('[id]')].map((element) => element.id).filter((id, index, ids) => ids.indexOf(id) !== index),
      layoutShift: window.observedLayoutShift,
    };
  });
  if (width === 390 || width === 1440) {
    await page.evaluate(async () => {
      const images = [...document.images].filter((img) => img.getClientRects().length && img.loading === 'lazy');
      for (const image of images) image.loading = 'eager';
      await Promise.allSettled(images.map((image) => image.decode()));
    });
    await page.screenshot({ path: join(output, `${locale}-${section || 'home'}-${width}.jpg`), fullPage: true, quality: 76, animations: 'disabled' });
  }
  const interactions = {};
  if (!section) {
    await page.keyboard.press('Tab');
    interactions.skipFocused = await page.locator('.site-header__skip').evaluate((e) => e.matches(':focus-visible'));
    const carousel = page.locator('[data-home-hero]');
    interactions.reducedMotionPaused = await carousel.getAttribute('data-paused') !== null;
    const current = page.locator('[data-slide][data-current]');
    const prior = await current.getAttribute('data-slide');
    await page.locator('[data-step="1"]').click();
    await page.waitForFunction((id) => document.querySelector('[data-slide][data-current]')?.getAttribute('data-slide') !== id, prior);
    interactions.carouselChanged = prior !== await current.getAttribute('data-slide');
    if (width === 390 || width === 1440) {
      for (const selector of await page.locator('[data-select]').all()) {
        const slide = await selector.getAttribute('data-select');
        await selector.click();
        await page.locator(`[data-slide="${slide}"][data-current]`).waitFor({ state: 'visible' });
        await page.screenshot({ path: join(output, `${locale}-${slide}-${width}.jpg`), quality: 78, animations: 'disabled' });
      }
    }
    const lang = page.locator('.site-language > summary');
    await lang.focus();
    await page.keyboard.press('Enter');
    const disclosure = page.locator('.site-language');
    interactions.languageOpens = await disclosure.getAttribute('open') !== null;
    interactions.alternates = await disclosure.locator('a[hreflang]').count();
    await page.keyboard.press('Escape');
    interactions.languageCloses = await disclosure.getAttribute('open') === null;
    const menu = page.locator('.site-mobile > summary');
    if (await menu.isVisible()) {
      await menu.focus();
      await page.keyboard.press('Enter');
      interactions.menuOpens = await menu.evaluate((element) => element.parentElement.open);
      await page.keyboard.press('Escape');
      interactions.menuCloses = await menu.evaluate((element) => !element.parentElement.open);
    }
    await page.evaluate(() => window.scrollTo(0, 380));
    await page.locator('.site-header[data-floating][data-solid]').waitFor({ state: 'attached', timeout: 3000 });
    interactions.floatingHeader = true;
  }
  await context.close();
  return { route, width, status: response.status(), ...metrics, interactions, errors, requests: [...new Set(requests)] };
}

async function inspectNavigation(browser, origin, locale, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width < 768 });
  const main = `/${locale}/`;
  await page.goto(origin + main);
  const currentSlide = page.locator('[data-slide][data-current]');
  const initial = await currentSlide.getAttribute('data-slide');
  await page.waitForFunction((id) => document.querySelector('[data-slide][data-current]')?.getAttribute('data-slide') !== id, initial, { timeout: 12000 });
  const rotation = page.locator('[data-rotate]');
  await rotation.click();
  const paused = await page.locator('[data-home-hero]').getAttribute('data-paused') !== null;
  const preKeyboard = await currentSlide.getAttribute('data-slide');
  await rotation.press(locale === 'ar' ? 'ArrowLeft' : 'ArrowRight');
  await page.waitForFunction((id) => document.querySelector('[data-slide][data-current]')?.getAttribute('data-slide') !== id, preKeyboard);
  const serviceTab = page.locator('[role="tab"]').nth(1);
  const serviceTabId = await serviceTab.getAttribute('id');
  await serviceTab.click();
  await page.waitForFunction((id) => document.getElementById(id)?.getAttribute('aria-selected') === 'true', serviceTabId);
  const serviceSelected = await serviceTab.getAttribute('aria-selected') === 'true';
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('.site-header:not([data-floating])').waitFor({ state: 'attached' });
  if (width < 1024) await page.locator('.site-mobile > summary').click();
  const navigation = page.locator('.site-header a[href$="/careers/"]:visible');
  await navigation.click();
  await page.waitForURL(origin + main + 'careers/');
  await page.locator('.site-language > summary').click();
  const alternate = locale === 'ar' ? 'en' : 'ar';
  await page.locator(`.site-language a[hreflang="${alternate}"]`).click();
  await page.waitForURL(`${origin}/${alternate}/careers/`);
  const icon = await page.locator('link[rel="icon"]').getAttribute('href');
  const iconResponse = await page.request.get(origin + icon);
  await page.close();
  return { locale, width, autoplay: true, paused, directionalKeyboard: true, serviceSelected, careersNavigation: true, equivalentLocale: true, iconStatus: iconResponse.status() };
}

(async () => {
  const navigationOnly = process.argv.includes('--navigation-only');
  await mkdir(output, { recursive: true });
  if (!navigationOnly) await writeFile(join(output, 'manifest.json'), JSON.stringify(await manifest(), null, 2));
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const executablePath = process.env.FOODCOM_CHROMIUM;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chromium' });
  try {
    if (!navigationOnly) {
      const cases = locales.flatMap((locale) => sections.flatMap((section) => widths.map((width) => [locale, width, section])));
      const results = [];
      for (let index = 0; index < cases.length; index += 4) {
        results.push(...await Promise.all(cases.slice(index, index + 4).map((args) => inspect(browser, origin, ...args))));
      }
      const redirect = await browser.newPage();
      await redirect.goto(origin);
      await redirect.waitForURL(origin + '/ar/');
      await redirect.close();
      await writeFile(join(output, 'results.json'), JSON.stringify(results, null, 2));
      console.log(`${phase}: ${results.length} route and viewport checks, root redirect verified`);
    }
    const navigation = await Promise.all(locales.flatMap((locale) => [390, 1440].map((width) => inspectNavigation(browser, origin, locale, width))));
    await writeFile(join(output, 'navigation.json'), JSON.stringify(navigation, null, 2));
    console.log(`${phase}: ${navigation.length} navigation and carousel journeys`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch((error) => { console.error(error); server.close(); process.exitCode = 1; });
