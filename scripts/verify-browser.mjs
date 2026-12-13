import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const url = process.env.ARCANA_URL ?? 'http://127.0.0.1:5173/'
const screenshots = process.env.ARCANA_SCREENSHOTS
const browserOptions = { executablePath: process.env.ARCANA_BROWSER }
const desktopOptions = { viewport: { width: 1440, height: 900 }, acceptDownloads: true }
const production = process.env.ARCANA_OFFLINE === '1'
const browser = await chromium.launch(browserOptions)
const installedContext = production
  ? await chromium.launchPersistentContext('', { ...browserOptions, ...desktopOptions }) : undefined
const errors = []

async function open(options, existingContext) {
  const context = existingContext ?? await browser.newContext(options)
  const page = await context.newPage()
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()) })
  if (production) {
    page.on('console', (message) => {
      if (message.type() === 'error' && message.text().includes('Content Security Policy')) errors.push(message.text())
    })
    page.on('request', (request) => {
      const resource = new URL(request.url())
      if (['http:', 'https:'].includes(resource.protocol) && resource.origin !== new URL(url).origin) {
        errors.push('Unexpected external request to ' + resource.origin)
      }
    })
  }
  await page.goto(url)
  return page
}

async function screen(page, name) {
  if (!screenshots) return
  await mkdir(screenshots, { recursive: true })
  await page.screenshot({ path: screenshots + '/' + name + '.png', fullPage: true, animations: 'disabled' })
}

const button = (page, name) => page.getByRole('button', { name, exact: true })
const heading = (page, name) => page.getByRole('heading', { name, exact: true })

async function watchTransitions(page) {
  await page.evaluate(() => {
    window.arcanaTransitions = []
    if (!document.startViewTransition) return
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (...args) => {
      const scene = document.documentElement.dataset.sceneTransition
      const transition = start(...args)
      void transition.ready.then(() => window.arcanaTransitions.push(scene), () => undefined)
      return transition
    }
  })
}
async function audit(page, name) {
  const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  assert.deepEqual(result.violations.map(({ id, nodes }) => ({ id, elements: nodes.map(({ target, failureSummary }) => [target, failureSummary]) })), [], name)
  const viewportFits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
  assert(viewportFits, name + ' fits the viewport')
}

async function verifyRecovery() {
  const context = await browser.newContext({ ...desktopOptions, serviceWorkers: 'block' })
  try {
    const page = await context.newPage()
    const response = await page.goto(new URL('missing/page', url).href)
    assert.equal(response.status(), 404)
    assert.equal(response.headers()['x-content-type-options'], 'nosniff')
    assert.equal(response.headers()['x-frame-options'], 'DENY')
    assert.equal(response.headers()['referrer-policy'], 'no-referrer')
    assert.match(response.headers()['strict-transport-security'], /max-age=\d+/)
    assert.match(response.headers()['permissions-policy'], /camera=\(\)/)
    assert.match(response.headers()['content-security-policy'], /default-src 'none'/)
    assert.match(response.headers()['content-security-policy'], /frame-ancestors 'none'/)
    assert.equal(await page.locator('.fallback-scene').evaluate((element) => getComputedStyle(element).display), 'grid')
    await heading(page, 'Page not found').waitFor()
    await audit(page, 'Missing URL')
    await screen(page, 'not-found')
    await page.getByRole('link', { name: 'Explore the deck' }).click()
    await heading(page, 'The Deck').waitFor()
    await page.goto(new URL('#/unknown', url).href)
    await heading(page, 'Page not found').waitFor()
    await page.goto(new URL('#/deck/missing-card', url).href)
    await heading(page, 'Card not found').waitFor()
    await page.getByRole('link', { name: 'Return home' }).click()
    await heading(page, 'ARCANA').waitFor()

    const home = await context.request.get(url)
    assert.match(home.headers()['content-security-policy'], /script-src 'self'/)
    assert.match(home.headers()['cache-control'], /no-cache/)
    const worker = await context.request.get(new URL('sw.js', url).href)
    assert.match(worker.headers()['cache-control'], /no-cache/)

    const asset = new URL('assets/missing-build-chunk.js', url)
    assert.equal((await context.request.get(asset.href)).status(), 404)
    const deckChunk = '**/assets/Deck-*.js'
    await page.route(deckChunk, (route) => route.abort('failed'))
    await page.goto(new URL('?recovery-check=1#/deck', url).href)
    await heading(page, 'This page couldn’t open').waitFor()
    await audit(page, 'Failed route load')
    await page.unroute(deckChunk)
    await button(page, 'Reload page').click()
    await heading(page, 'The Deck').waitFor()

    await page.route('**/assets/index-*.js', (route) => route.abort('failed'))
    await page.goto(new URL('?bootstrap-check=1', url).href)
    await heading(page, 'ARCANA couldn’t open').waitFor({ timeout: 10_000 })
  } finally {
    await context.close()
  }

  const scriptless = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await scriptless.newPage()
    await page.goto(url)
    await heading(page, 'JavaScript is turned off').waitFor()
  } finally {
    await scriptless.close()
  }
}

try {
  const desktop = await open(desktopOptions, installedContext)
  await heading(desktop, 'ARCANA').waitFor()
  await desktop.getByLabel('Deck edition, classic').waitFor()
  await desktop.locator('.hero-fan .card-front img[src*="/classic/"]').first().waitFor({ state: 'attached' })
  assert.equal(await desktop.evaluate(() => localStorage.getItem('arcana.edition.v1')), null, 'The default is not saved until the reader chooses an edition')
  assert(!(await button(desktop, 'Open navigation').isVisible()), 'Desktop navigation is visible and the mobile menu is hidden')
  await audit(desktop, 'Desktop landing')
  await screen(desktop, 'home-desktop')
  await watchTransitions(desktop)
  await desktop.getByRole('link', { name: 'Begin Your Reading' }).click()
  await heading(desktop, 'Choose a spread').waitFor()
  await audit(desktop, 'Spread selection')
  await screen(desktop, 'spread-selection')
  await desktop.getByText('Past, Present, Future', { exact: true }).click()
  await button(desktop, 'Begin This Spread').click()
  const intention = 'Why am I hesitating to change jobs?'
  await desktop.getByLabel('Your intention (optional)').fill(intention)
  const focus = desktop.getByLabel('How to approach it')
  assert.equal(await focus.locator('option:checked').textContent(), 'Suggested · Explore a decision')
  await focus.selectOption('readiness')
  await desktop.getByLabel('Topic', { exact: true }).selectOption('career')
  await button(desktop, 'Continue to Shuffle').click()
  await button(desktop, 'Shuffle the Deck').dblclick()
  await heading(desktop, 'Draw your cards').waitFor()
  await button(desktop, 'Draw card 1').focus()
  await desktop.keyboard.press('Enter')
  await button(desktop, 'Undo Past').click()
  for (const index of [2, 3, 4]) await button(desktop, 'Draw card ' + index).click()
  await audit(desktop, 'Card selection')
  await screen(desktop, 'card-selection')
  await button(desktop, 'Confirm the Spread').click()
  let lastRevealed = ''
  for (let index = 0; index < 3; index++) {
    await button(desktop, 'Reveal Card').and(desktop.locator('button:not([aria-disabled="true"])')).press('Enter')
    await desktop.locator('.reveal-caption h2').waitFor()
    lastRevealed = await desktop.locator('.reveal-caption h2').textContent()
    await button(desktop, index < 2 ? 'Next Card' : 'Read the Spread').click()
  }
  await heading(desktop, 'Read the spread').waitFor()
  await heading(desktop, '“' + intention + '”').waitFor()
  await desktop.getByText('Name one condition that would help you feel ready to change jobs', { exact: false }).waitFor()
  assert.equal(await desktop.locator('.ceremony h1').count(), 1, 'Only the current ceremony stage is displayed')
  await desktop.getByText('How the cards connect', { exact: true }).click()
  const first = await desktop.locator('.inspection h2').textContent()
  assert.equal(first, lastRevealed, 'The final revealed card carries into interpretation')
  await button(desktop, 'Previous card').press('Enter')
  await desktop.waitForFunction((name) => {
    const title = document.querySelector('.inspection h2')?.textContent
    return title && title !== name
  }, first)
  assert.notEqual(await desktop.locator('.inspection h2').textContent(), first)
  await desktop.getByText('Explore the illustration', { exact: true }).click()
  await desktop.getByRole('link', { name: 'View this card in The Deck' }).waitFor()
  await audit(desktop, 'Card interpretation')
  await screen(desktop, 'interpretation')
  const transitions = await desktop.evaluate(() => document.startViewTransition ? window.arcanaTransitions : null)
  if (transitions) assert(['route', 'ceremony', 'reveal', 'card'].every((scene) => transitions.includes(scene)), 'The browser runs the expected scene transitions')
  await desktop.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'The Deck' }).click()
  await heading(desktop, 'The Deck').waitFor()
  assert.equal(await desktop.locator('.archive-plate').count(), 78)
  await desktop.getByLabel('Suit', { exact: true }).selectOption('cups')
  assert.equal(await desktop.locator('.archive-plate').count(), 14)
  await desktop.getByLabel('Search by name').fill('Queen')
  assert.equal(await desktop.locator('.archive-plate').count(), 1)
  await desktop.getByRole('link', { name: 'Queen of Cups', exact: true }).click()
  await heading(desktop, 'Queen of Cups').waitFor()
  const archiveMarker = button(desktop, 'Look closer: The ornate cup')
  await archiveMarker.click()
  await heading(desktop, 'The ornate cup').waitFor()
  assert.equal(await archiveMarker.evaluate((marker) => marker.style.left), '36%')
  await button(desktop, 'reversed').click()
  await desktop.locator('.detail-art .card-front.reversed').waitFor()
  assert.equal(await archiveMarker.evaluate((marker) => marker.style.left), '64%', 'Archive hotspots follow the reversed illustration')
  await desktop.getByLabel('Deck edition, classic').click()
  await desktop.getByRole('radio', { name: 'Noir · Monochrome' }).check()
  await desktop.locator('.detail-art img[src*="/noir/"]').waitFor()
  assert.equal(await archiveMarker.getAttribute('aria-pressed'), 'true', 'The selected detail persists across artwork editions')
  await audit(desktop, 'Deck inspection')
  await screen(desktop, 'deck-inspection')
  await desktop.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'The Reading' }).click()
  await heading(desktop, 'Read the spread').waitFor()
  await button(desktop, 'Continue to Reflection').click()
  await desktop.getByLabel('Journal entry (optional)').fill('Start with an ordinary change.')
  await button(desktop, 'Save Reading').click()
  await desktop.getByText('Reading saved to your journal.').waitFor()
  await desktop.getByRole('link', { name: 'Open The Journal' }).click()
  await desktop.reload()
  await desktop.getByLabel('Deck edition, noir').waitFor()
  await desktop.getByText('Start with an ordinary change.').waitFor()
  await button(desktop, 'Edit journal entry').click()
  await desktop.getByLabel('Edit journal entry').fill('A revised note.')
  await button(desktop, 'Save Entry').click()
  await desktop.getByText('A revised note.').waitFor()
  await audit(desktop, 'Journal')
  const categoryFilter = desktop.getByRole('combobox', { name: /^Category / })
  await categoryFilter.press('Enter')
  const categories = desktop.getByRole('listbox', { name: 'Category' })
  await categories.getByRole('option', { name: 'All categories' }).waitFor()
  await audit(desktop, 'Journal category menu')
  await screen(desktop, 'journal-category')
  await categoryFilter.press('r')
  await categoryFilter.press('Enter')
  await desktop.getByText('No readings match these filters.').waitFor()
  await categoryFilter.press('ArrowDown')
  await categoryFilter.press('Enter')
  await desktop.getByText('A revised note.').waitFor()
  assert.equal(await categoryFilter.innerText(), 'Career')
  await categoryFilter.press('Home')
  await categoryFilter.press('Enter')
  assert.equal(await categoryFilter.innerText(), 'All categories')
  const readingDate = desktop.getByRole('button', { name: /^Reading date / })
  const calendar = desktop.getByRole('dialog', { name: 'Choose reading date' })
  await readingDate.press('Enter')
  const currentDay = calendar.locator('button[aria-current="date"]')
  assert.equal(await currentDay.getAttribute('data-has-reading'), 'true')
  await audit(desktop, 'Journal calendar')
  await screen(desktop, 'journal-calendar')
  await currentDay.press('ArrowRight')
  await calendar.locator('.reading-calendar-day:focus').press('Enter')
  await desktop.getByText('No readings match these filters.').waitFor()
  await readingDate.click()
  await calendar.getByRole('button', { name: 'Clear date' }).click()
  await desktop.getByText('A revised note.').waitFor()
  await readingDate.click()
  const startingMonth = await calendar.getByRole('heading').textContent()
  await calendar.getByRole('button', { name: 'Previous month' }).click()
  assert.notEqual(await calendar.getByRole('heading').textContent(), startingMonth)
  await desktop.keyboard.press('Escape')
  await calendar.waitFor({ state: 'hidden' })
  assert(await readingDate.evaluate((button) => button === document.activeElement))
  const downloadEvent = desktop.waitForEvent('download')
  await button(desktop, 'Export History').click()
  const download = await downloadEvent
  const parts = []
  for await (const part of await download.createReadStream()) parts.push(part)
  const exported = JSON.parse(Buffer.concat(parts).toString())
  assert.equal(exported.readings[0].reflection, 'A revised note.')
  assert.equal(exported.readings[0].category, 'career')
  assert.equal(exported.readings[0].focus, 'readiness')
  assert.equal(exported.readings[0].intention, intention)
  assert.equal(new Set(exported.readings[0].cards.map(({ cardId }) => cardId)).size, 3)
  if (production) {
    await desktop.waitForFunction(() => navigator.serviceWorker.controller !== null)
    const devtools = await desktop.context().newCDPSession(desktop)
    const { installabilityErrors: installErrors } = await devtools.send('Page.getInstallabilityErrors')
    assert.deepEqual(installErrors, [], 'Chrome recognizes ARCANA as installable')
    const offlinePage = await desktop.context().newPage()
    assert.equal((await offlinePage.goto(new URL('missing/online', url).href)).status(), 404)
    await heading(offlinePage, 'Page not found').waitFor()
    await desktop.context().setOffline(true)
    await desktop.reload()
    await desktop.getByText('A revised note.').waitFor()
    const offlineResponse = await offlinePage.goto(new URL('missing/offline', url).href)
    assert.equal(offlineResponse.status(), 503)
    assert(offlineResponse.fromServiceWorker(), 'The installed app supplies connection recovery')
    await heading(offlinePage, 'This page is unavailable').waitFor()
    await offlinePage.getByRole('link', { name: 'Open ARCANA' }).click()
    await heading(offlinePage, 'ARCANA').waitFor()
    await offlinePage.close()
    await desktop.context().setOffline(false)
  }
  await button(desktop, 'Delete reading').click()
  await desktop.getByRole('dialog').getByRole('button', { name: 'Delete Reading', exact: true }).click()
  await heading(desktop, 'No saved readings').waitFor()
  await desktop.reload()
  await heading(desktop, 'No saved readings').waitFor()
  await desktop.evaluate(async () => {
    location.hash = '#/deck'
    await new Promise((resolve) => setTimeout(resolve, 60))
    location.hash = '#/about'
    await new Promise((resolve) => setTimeout(resolve, 60))
    location.hash = '#/journal'
  })
  await heading(desktop, 'No saved readings').waitFor()
  assert.equal(new URL(desktop.url()).hash, '#/journal', 'Rapid navigation ends on the latest route')
  await desktop.evaluate(() => {
    localStorage.setItem('arcana.journal.v1', JSON.stringify([{
      id: 'older-reading', date: new Date().toISOString(), spreadId: 'daily', category: 'general',
      intention: 'Why am I afraid to move?', reflection: '', cards: [{ cardId: '18-the-moon', orientation: 'reversed' }],
    }]))
  })
  await desktop.reload()
  await desktop.getByText('Name one thing you fear losing in the move', { exact: false }).waitFor()
  const artworkMarker = button(desktop, 'Look closer: The path')
  await artworkMarker.focus()
  await desktop.keyboard.press('Enter')
  await heading(desktop, 'The path').waitFor()
  assert.equal(await artworkMarker.getAttribute('aria-pressed'), 'true')
  assert.equal(await artworkMarker.evaluate((marker) => marker.style.top), '26%', 'Reversed artwork mirrors the annotated coordinates')
  await audit(desktop, 'Annotated illustration')
  await screen(desktop, 'artwork-detail')
  console.log('Desktop reading, archive, journal, and accessibility checks passed.')

  const mobile = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  await audit(mobile, 'Mobile landing')
  await screen(mobile, 'home-mobile')
  await watchTransitions(mobile)
  await button(mobile, 'Open navigation').click()
  await mobile.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'The Reading' }).click()
  await mobile.getByText('Celtic Cross', { exact: true }).click()
  await button(mobile, 'Begin This Spread').click()
  await button(mobile, 'Continue to Shuffle').click()
  await button(mobile, 'Shuffle the Deck').click()
  await heading(mobile, 'Draw your cards').waitFor()
  for (let page = 0; page < 5; page++) await button(mobile, 'Next group of cards').click()
  for (let index = 69; index <= 78; index++) await button(mobile, 'Draw card ' + index).click()
  await audit(mobile, 'Mobile ten-card selection')
  await screen(mobile, 'mobile-selection')
  await button(mobile, 'Confirm the Spread').click()
  for (let index = 0; index < 10; index++) {
    await button(mobile, 'Reveal Card').click()
    await button(mobile, index < 9 ? 'Next Card' : 'Read the Spread').click()
  }
  await heading(mobile, 'Read the spread').waitFor()
  assert.equal(await mobile.locator('.spread-thumb').count(), 10)
  assert.deepEqual(await mobile.evaluate(() => window.arcanaTransitions), [], 'Reduced motion bypasses scene animations')
  await audit(mobile, 'Mobile reading')
  await screen(mobile, 'mobile-reading')
  await mobile.evaluate((entry) => {
    const earlier = { ...entry, id: 'earlier-reading', date: new Date(Date.parse(entry.date) - 604_800_000).toISOString(),
      category: 'relationships', reflection: 'An earlier note.' }
    localStorage.setItem('arcana.journal.v1', JSON.stringify([entry, earlier]))
    location.hash = '#/journal'
  }, exported.readings[0])
  await heading(mobile, 'The Journal').waitFor()
  const mobileOrder = mobile.getByRole('combobox', { name: /^Order / })
  await mobileOrder.tap()
  const orderMenu = mobile.getByRole('listbox', { name: 'Order' })
  await audit(mobile, 'Mobile journal order menu')
  await screen(mobile, 'mobile-journal-order')
  await orderMenu.getByRole('option', { name: 'Oldest first' }).tap()
  await mobile.getByText('An earlier note.').waitFor()
  await mobile.getByRole('button', { name: /^Reading date / }).tap()
  const mobileCalendar = mobile.getByRole('dialog', { name: 'Choose reading date' })
  await audit(mobile, 'Mobile journal calendar')
  await screen(mobile, 'mobile-journal-calendar')
  await mobileCalendar.getByRole('button', { name: 'Today', exact: true }).tap()
  await mobile.getByText('A revised note.').waitFor()
  for (const [width, height] of [[768, 1024], [844, 390], [1024, 768]]) {
    const viewport = await open({ viewport: { width, height }, hasTouch: true })
    await heading(viewport, 'ARCANA').waitFor()
    assert(await viewport.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), width + 'px layout fits')
    await viewport.context().close()
  }
  assert.deepEqual(errors, [])
  console.log('Verified desktop and mobile workflows, accessibility, journal persistence and export, and all 78 archive cards.')
  if (production) {
    await verifyRecovery()
    console.log('Verified production headers, missing pages and assets, offline recovery, and failed route loading.')
  }
} finally {
  await installedContext?.close()
  await browser.close()
}
