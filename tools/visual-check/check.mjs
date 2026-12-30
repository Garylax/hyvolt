import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright-core')
const shots = join(import.meta.dirname, 'shots')

// Partir d'une sauvegarde vierge de l'application, dans un contexte isolé.
function seed(theme) {
  const data = JSON.parse(localStorage.getItem('hyvolt.v4'))
  const since = '2026-12-02'
  Object.assign(data.profile, {
    places: [
      { name: 'Maison', items: [2] },
      { name: 'Salle', items: [0, 2, 3, 7] },
    ],
    maxima: [18, 5, 32, 55],
    frequency: 3,
    warm: false,
  })
  data.profile.schedule.anchor = since
  const program = {
    name: 'Circuit express',
    minutes: 12,
    location: 'Maison',
    zone: -1,
    warm: false,
    stretch: false,
    intensity: 1,
    cycles: 4,
    rest: 15,
    between: 30,
    items: [
      { key: 'Pompes', amount: 8 },
      { key: 'Squats', amount: 12 },
      { key: 'Planche', amount: 30 },
    ],
  }
  const history = [2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 28]
    .map((day, i) => ({
      date: '2026-12-' + String(day).padStart(2, '0'),
      time: i % 2 ? '18:30' : '07:15',
      trackId: 'midgard',
      sessionIndex: [2, 4, 0].indexOf(day % 7),
      name: 'Cardio-training',
      elapsed: 1180 - i * 12,
      early: false,
      free: false,
      difficulty: (i % 3) + 2,
      pain: [],
      adjust: 0,
      fatigue: 1,
      sets: Array.from({ length: 4 }, () => [
        { name: ['Pompes', 'Push-ups'] },
        { name: ['Squats', 'Squats'] },
        { name: ['Planche', 'Plank'] },
      ]).flat(),
    }))
    .reverse()
  Object.assign(data, {
    ready: true,
    theme,
    sounds: false,
    since,
    programs: [program],
    history,
  })
  localStorage.setItem('hyvolt.v4', JSON.stringify(data))
}

async function run(browser, url, theme) {
  const dir = join(shots, theme ? 'sombre' : 'clair')
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    colorScheme: theme ? 'dark' : 'light',
  })
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const button = (name) => page.getByRole('button', { name, exact: true })
  const tap = (name) => button(name).click()
  const top = (locator) =>
    locator.evaluate((el) => el.scrollIntoView({ block: 'start' }))
  async function shot(name) {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        [...document.images]
          .filter((img) => {
            const r = img.getBoundingClientRect()
            return r.width && r.top < innerHeight && r.bottom > 0
          })
          .map((img) => img.decode()),
      )
    })
    await page.screenshot({
      path: join(dir, name + '.png'),
      animations: 'disabled',
    })
    const problems = await page.evaluate(() => {
      const issues = []
      if (document.documentElement.scrollWidth > innerWidth)
        issues.push('débordement horizontal')
      const player = document.querySelector('.player')
      if (player && player.scrollHeight > player.clientHeight)
        issues.push('lecteur tronqué')
      for (const img of document.querySelectorAll('img.exercise-animation')) {
        const r = img.getBoundingClientRect()
        if (!r.width || r.top >= innerHeight || r.bottom <= 0) continue
        if (
          img.naturalWidth !== 854 ||
          img.naturalHeight !== 480 ||
          Math.abs(r.height - (r.width * 9) / 16) > 1 ||
          getComputedStyle(img).objectFit !== 'contain'
        )
          issues.push([img.src, r.width, r.height])
      }
      return issues
    })
    console.log(theme ? 'sombre' : 'clair', name)
    assert.deepEqual(problems, [], name + ' ' + JSON.stringify(problems))
    assert.deepEqual(errors, [])
  }

  await page.clock.setFixedTime(new Date('2026-12-30T09:30:00Z'))
  await page.goto(url)
  await page.waitForFunction(() => localStorage.getItem('hyvolt.v4'))
  await page.evaluate(seed, theme)
  await page.reload()
  await button('Préparer ma séance').waitFor()
  assert.equal(await page.locator('body.light').count(), 1 - theme)
  assert.equal(await page.locator('[role=alert], [role=status]').count(), 0)
  await shot('01-aujourdhui')
  await tap('Programme')
  await shot('02-semaine')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('02b-semaine-suite')
  await page.evaluate(() => window.scrollTo(0, 0))
  await tap('Calendrier')
  await shot('03-calendrier')
  await tap('À venir')
  await shot('04-a-venir')
  await tap('Historique')
  await top(button('Historique'))
  await shot('05-historique')

  await tap('Bibliothèque')
  const images = page.locator('.library img.exercise-animation')
  assert.equal(await images.count(), 14)
  await images.evaluateAll((imgs) =>
    Promise.all(
      imgs.map(async (img) => {
        const clip = new Image()
        clip.src = img.src
        await clip.decode()
        if (clip.naturalWidth !== 854 || clip.naturalHeight !== 480)
          throw Error(clip.src)
      }),
    ),
  )
  await shot('06-exercices')
  await tap('Grille')
  await shot('07-grille')
  for (const [label, file] of [
    ['Pompes', '08-pompes'],
    ['Pompes serrées', '09-pompes-serrees'],
  ]) {
    await page.getByText(label, { exact: true }).click()
    await page.locator('.subpage img.exercise-animation').waitFor()
    await shot(file)
    await tap('Retour')
  }
  await tap('Programmes')
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot('10-programmes')
  await tap('Cardio-training')
  await top(page.locator('section:has(.track-details)'))
  await shot('11-detail-programme')

  await tap('Réglages')
  await shot('12-reglages')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('13-reglages-suite')
  await tap('Retour')
  await tap('Mon profil')
  await shot('14-profil')
  await tap('Période · Semaine')
  await tap('Mois')
  await page.locator('.records summary').click()
  const stats = page.getByRole('heading', { name: 'Mes statistiques' })
  await top(stats)
  await shot('15-statistiques')
  await tap('Graphe')
  await top(stats)
  await shot('16-graphe')
  await tap('Retour')

  await tap('Aujourd’hui')
  await tap('Préparer ma séance')
  await shot('17-duree')
  await tap('Suivant')
  await shot('18-douleur')
  await tap('Suivant')
  await shot('19-preparation')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('19b-preparation-suite')
  await tap('Commencer')
  await page.locator('.player img[src$="/push-ups.webp"]').waitFor()
  await shot('20-lecteur')
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('21-lecteur-compact')

  // Reprendre au début du cycle suivant pour inclure son bandeau dans la mesure.
  await tap('Pause')
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('hyvolt.v4'))
    const { run } = data
    run.index = run.steps.findIndex((s) => s.kind === 'work' && s.cycle === 1)
    run.elapsed = run.steps
      .slice(0, run.index)
      .reduce((sum, s) => sum + s.seconds, 0)
    run.inStep = 0
    run.countdown = 0
    localStorage.setItem('hyvolt.v4', JSON.stringify(data))
  })
  await page.setViewportSize({ width: 360, height: 640 })
  await page.reload()
  await tap('Reprendre')
  await page.locator('.player .transition').waitFor()
  await shot('22-lecteur-cycle')
  await page.close()
}

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  console.log('Chromium', browser.version())
  for (const theme of [0, 1])
    await run(browser, server.resolvedUrls.local[0], theme)
} finally {
  await browser?.close()
  await server.close()
}
