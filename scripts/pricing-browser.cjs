const assert = require('node:assert/strict')
const fs = require('node:fs')

require('./browser.cjs').run(async ({browser, url, root}) => {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({viewport: {width, height: 900}, reducedMotion: 'reduce'})
    const outOfSite = []
    page.on('request', request => {
      if (!request.url().startsWith(url + '/')) outOfSite.push(request.url())
    })
    const response = await page.goto(url + '/pricing.html')
    assert.equal(response.status(), 200)
    assert.equal(await page.evaluate(() => LissomeAnalytics.enabled()), false)
    await page.evaluate(() => document.fonts.ready)
    assert(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches))
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    assert.equal(await page.getByRole('heading', {name: 'Lissome pricing'}).count(), 1)

    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').innerText(), 'Skip to content')
    await page.keyboard.press('Enter')
    assert.equal(await page.locator(':focus').getAttribute('id'), 'mainLissome')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').innerText(), 'Open the Library')
    await page.keyboard.press('Tab')
    assert.equal(await page.locator(':focus').getAttribute('id'), 'save-interest')
    await page.keyboard.press('Enter')
    assert.match(await page.getByRole('status').innerText(), /saved on this device/)
    await page.reload()
    assert.match(await page.getByRole('status').innerText(), /saved on this device/)

    await page.addScriptTag({path: require.resolve('axe-core/axe.min.js')})
    const violations = await page.evaluate(async () => (await axe.run()).violations.map(rule => rule.id))
    assert.deepEqual(violations, [], 'axe violations at ' + width + 'px')
    assert.deepEqual(outOfSite, [], 'default pricing page made an external request')
    await page.close()
  }

  const page = await browser.newPage()
  const script = fs.readFileSync(root + '/pricing.js', 'utf8')
  const destination = 'https://checkout.example.test/lissome'
  await page.route('**/analytics.js', async route => {
    const response = await route.fetch()
    const body = await response.text()
    await route.fulfill({response, body: body + `
      window.pricingEvents = [];
      LissomeAnalytics.configure({provider: 'none', allowLocal: true});
      LissomeAnalytics.use(event => pricingEvents.push(event));
    `})
  })
  await page.goto(url + '/pricing.html')
  await page.getByRole('button', {name: 'Save Pro interest on this device'}).click()
  assert.deepEqual(await page.evaluate(() => pricingEvents.map(event => [event.name, event.props.plan])), [
    ['pricing_view', 'pro']
  ])

  await page.evaluate(() => { Storage.prototype.setItem = () => { throw Error('Storage denied') } })
  await page.locator('#save-interest').click()
  assert.match(await page.textContent('#waitlist-status'), /could not save/)
  assert.deepEqual(await page.evaluate(() => pricingEvents.map(event => event.name)), ['pricing_view'])

  await page.route('**/pricing.js', route => route.fulfill({
    contentType: 'text/javascript',
    body: script.replace("const checkoutUrl = ''", 'const checkoutUrl = ' + JSON.stringify(destination))
  }))
  await page.route(destination, route => route.fulfill({body: 'Checkout fixture'}))
  await page.goto(url + '/pricing.html')
  assert.deepEqual(await page.evaluate(() => pricingEvents.map(event => [event.name, event.props.plan])), [
    ['pricing_view', 'pro']
  ])
  const checkout = page.getByRole('link', {name: 'Buy Lissome Pro'})
  assert.equal(await checkout.getAttribute('href'), destination)
  assert.equal(await page.locator('#waitlist').isVisible(), false)
  await checkout.evaluate(link => link.addEventListener('click', event => event.preventDefault(), {once: true}))
  await checkout.click()
  assert.deepEqual(await page.evaluate(() => pricingEvents.map(event => [event.name, event.props.plan])), [
    ['pricing_view', 'pro'], ['checkout_start', 'pro']
  ])
  await checkout.click()
  assert.equal(page.url(), destination)
  await page.close()
  console.log('Pricing layout, keyboard, reduced motion, axe, waitlist persistence and checkout passed.')
})
