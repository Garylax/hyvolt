import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { preview } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright-core')
let brandBox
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
  data.profile.schedule.anchor = '2026-12-23'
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
  async function shot(name, fullPage = false) {
    await page.evaluate(async () => {
      await document.fonts.ready
      // Measure the title and back button after the same entry transition.
      await Promise.allSettled(
        document
          .getAnimations()
          .filter((a) => a.animationName === 'enter')
          .map((a) => a.finished),
      )
      await Promise.all(
        [...document.images]
          .filter((img) => {
            const r = img.getBoundingClientRect()
            return r.width && r.top < innerHeight && r.bottom > 0
          })
          .map((img) => img.decode()),
      )
    })
    const logo = page.locator('.brand')
    const branded = /^01(?:-|[bcjk]-)/.test(name)
    assert.equal(await logo.count(), Number(branded), name + ' logo')
    if (branded) {
      const box = await logo.boundingBox()
      assert.ok(
        box && box.x >= 0 && box.y >= 0 && box.y < 32 && box.width < 115,
      )
      brandBox ??= box
      assert.deepEqual(box, brandBox, name + ' position du logo')
    }
    const back = page.locator('.back:visible')
    const mainView = await page.locator('nav:visible').count()
    const player = await page.locator('.player:not(.paused)').count()
    assert.equal(
      await back.count(),
      Number(!mainView && !player && name !== '00-bienvenue'),
      name + ' retour',
    )
    if (await back.count()) {
      const title = await page.locator('h1:visible').boundingBox()
      const pos = await back.boundingBox()
      assert.equal(title.x, 20, name)
      assert.ok(
        title.y + title.height <= pos.y + 1 && pos.x === title.x,
        name + ' alignement retour',
      )
    }
    assert.equal(await page.locator('body.light').count(), 1 - theme)
    await page.screenshot({
      path: join(dir, name + '.png'),
      animations: 'disabled',
      fullPage,
    })
    const problems = await page.evaluate(() => {
      const issues = []
      if (document.documentElement.scrollWidth > innerWidth)
        issues.push('débordement horizontal')
      const light = document.body.classList.contains('light')
      for (const el of document.querySelectorAll(
        '.scheduled, .streak, .scheduled .workout-row > button',
      )) {
        const rgb = getComputedStyle(el)
          .backgroundColor.match(/\d+/g)
          .map(Number)
        if (rgb.slice(0, 3).some((c) => (light ? c < 220 : c > 60)))
          issues.push(['surface hors thème', el.className, rgb])
      }
      if (light) {
        for (const el of document.querySelectorAll('body *')) {
          if (!el.getClientRects().length || el.closest('.brand')) continue
          const style = getComputedStyle(el)
          const [r, g, b] = style.color.match(/\d+/g).map(Number)
          if (g > r && g > b && !el.closest('.agenda .track-label, .finished'))
            issues.push([el.tagName, style.color])
          const [red, green, blue, alpha] =
            style.backgroundColor.match(/[\d.]+/g)?.map(Number) ?? []
          if (
            (alpha ?? 1) > 0.5 &&
            Math.max(red, green, blue) <
              (style.backgroundColor.startsWith('color(srgb') ? 0.4 : 100) &&
            !el.matches('i, .pills span, .update-progress span')
          )
            issues.push([el.tagName, el.className, style.backgroundColor])
        }
      }
      for (const card of document.querySelectorAll(
        '.agenda:not([hidden]) .today-plan, .calendar .current',
      )) {
        const [r, g, b] = getComputedStyle(card)
          .backgroundColor.match(/\d+/g)
          .map(Number)
        if (g <= r || g <= b) issues.push('jour actif sans fond volt')
      }
      for (const control of document.querySelectorAll(
        '.today .primary, .new-exercise, .review .primary, .chips [aria-pressed=true], :is(.catalog,.feedback,.settings) .segments [aria-pressed=true]',
      )) {
        if (!control.getClientRects().length || control.disabled) continue
        if (getComputedStyle(control).backgroundColor !== 'rgb(193, 237, 50)')
          issues.push(['fond volt absent', control.textContent])
        for (const el of [control, ...control.querySelectorAll('svg')]) {
          if (
            getComputedStyle(el)
              .color.match(/\d+/g)
              .some((n) => +n > 30)
          )
            issues.push(['contraste sur volt', control.textContent])
        }
      }
      const add = document
        .querySelector('.new-exercise')
        ?.getBoundingClientRect()
      if (
        add?.width &&
        add.bottom > document.querySelector('nav').getBoundingClientRect().top
      )
        issues.push('création masquée par la navigation')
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
  if (!theme) await tap('Thème')
  await shot('00-bienvenue')
  await tap('Commencer')
  await shot('00b-inscription')
  for (const name of [
    '00c-frequence',
    '00d-duree',
    '00e-lieu',
    '00f-mode',
    '00g-rythme',
    '00h-blessures',
    '00i-informations',
    '00j-calibration',
    '00k-rappels',
  ]) {
    await tap('Continuer')
    if (name === '00e-lieu')
      await page.getByPlaceholder('Ex. Maison').fill('Maison')
    await shot(name)
  }
  await page.evaluate(seed, theme)
  await page.reload()
  await button('Préparer ma séance').waitFor()
  assert.equal(await page.locator('body.light').count(), 1 - theme)
  assert.equal(await page.locator('[role=alert], [role=status]').count(), 0)
  await shot('01-aujourdhui')
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('01j-accueil-compact')
  await page.setViewportSize({ width: 390, height: 844 })
  const initial = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('hyvolt.v4')),
  )
  async function plan(day) {
    await page.evaluate(
      ({ initial, day }) => {
        if (day) initial.profile.schedule.overrides = { '2026-12-30': day }
        localStorage.setItem('hyvolt.v4', JSON.stringify(initial))
      },
      { initial, day },
    )
    await page.reload()
    await button('Séance libre').waitFor()
  }
  await plan({ minutes: 0, place: 0 })
  await shot('01b-repos')
  await tap('Programme')
  await shot('02c-repos')
  await tap('Aujourd’hui')
  await page.locator('.next-workout').click()
  await tap('Retour')
  assert.match(await page.locator('.pager').textContent(), /janvier 2027/)
  await plan({
    minutes: 20,
    place: 0,
    extra: [
      { id: 'second', minutes: 12, place: 1, program: initial.programs[0] },
    ],
  })
  await page.locator('.scheduled .workout-row > button').last().click()
  await shot('01c-plusieurs-seances')
  await tap('Programme')
  await shot('02d-multiple')
  await page.locator('.start-workout').last().click()
  assert.equal(
    await page.locator('h2').first().textContent(),
    'Circuit express',
  )
  await shot('02e-preparation-circuit')
  await plan()
  await tap('Séance libre')
  await shot('01d-libre')
  await tap('Créer ma séance')
  await shot('01e-creation')
  await tap('Suivant')
  await tap('Suivant')
  await shot('01f-circuit')
  await tap('Ajouter un exercice')
  await shot('01g-ajout')
  await page.locator('.exercise').first().click()
  await tap('Sauvegarder')
  await shot('01h-nom')
  await tap('Annuler')
  await tap('Lancer un programme existant')
  await shot('01i-programmes')
  await tap('Retour')
  await tap('Programme')
  assert.deepEqual(await page.locator('.segments button').allTextContents(), [
    'Semaine',
    'Calendrier',
  ])
  await shot('02-semaine')
  // Reference PNG scaled from 529 to 390 CSS pixels.
  for (const [selector, y, height] of [
    ['.tab-title', 24, 44],
    ['.track', 80, 132],
    ['.segments', 228, 50],
    ['.today-plan', 422, 151],
    ['.start-workout', 510, 48],
    ['nav', 767, 77],
  ]) {
    const box = await page.locator(selector).boundingBox()
    assert.ok(
      Math.abs(box.y - y) <= 3 && Math.abs(box.height - height) <= 3,
      selector + ' ' + JSON.stringify(box),
    )
  }
  assert.deepEqual(
    await page
      .locator('.week-progress i')
      .evaluateAll((elements) =>
        elements.map((el) => Math.round(parseFloat(el.style.width))),
      ),
    [100, 33, 0, 0],
  )

  assert.match(
    await page.locator('.track').textContent(),
    /Semaine 2 sur 4, 1 séance faite sur 3/,
  )
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('02b-semaine-compact')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('02b-semaine-suite')
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Détails du programme')
  await shot('02f-programme')
  await page.locator('dialog .anchor button').click()
  await shot('02g-choix')
  await tap('Cardio-training')
  await tap('Fermer')
  await page.locator('.range').click()
  await shot('02h-semaines')
  await tap('Semaine suivante')
  await shot('02i-suite')
  await page.locator('.range').click()
  await tap('Cette semaine')
  await page.locator('.week-row').last().click()
  await shot('02j-weekend')
  await tap('Fermer')
  await tap('Commencer la séance')
  await shot('02k-preparer')
  await tap('Retour')
  await tap('Calendrier')
  await shot('03-calendrier')
  await page.locator('.calendar .current').click()
  await page.locator('.day-workout .workout-row > button').click()
  await shot('04-detail-jour')
  await tap('Modifier la séance')
  await shot('04b-modifier')
  await tap('Retour')
  await tap('Ajouter une séance')
  await shot('04c-ajouter')
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('04d-ajout-compact')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('04d-ajout-suite')
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Retour')
  await tap('Retour')
  await tap('Historique')
  await shot('05-historique')
  await page.locator('.entry').first().click()
  await page.locator('.day-workout .workout-row > button').click()
  await shot('05b-detail')
  await tap('Supprimer de l’historique')
  await shot('05c-suppression')
  await tap('Annuler')
  await tap('Retour')
  await tap('Retour')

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
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('06d-exercices-compact')
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Tout replier')
  await shot('06e-categories')
  await tap('Tout déplier')
  await page.getByRole('searchbox').fill('pompes')
  await shot('06f-recherche')
  await page.getByRole('searchbox').fill('')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('06g-fin')
  const last = await page.locator('.exercise').last().boundingBox()
  assert.ok(
    last.y + last.height <=
      (await page.locator('.library-actions').boundingBox()).y,
  )
  await tap('Nouvel exercice')
  await shot('06b-nouvel-exercice')
  await tap('Retour')
  await tap('Filtres')
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot('06c-filtres')
  await tap('Filtres')
  await tap('Grille')
  await page.evaluate(() => window.scrollTo(0, 0))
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
  await page.getByText('Pompes inclinées', { exact: true }).click()
  await page.locator('.subpage .exercise-animation.fallback').waitFor()
  await shot('09b-sans-animation')
  await tap('Retour')
  await tap('Programmes')
  await page.evaluate(() => window.scrollTo(0, 0))
  await shot('10-programmes')
  await tap('Cardio-training')
  await top(page.locator('section:has(.track-details)'))
  await shot('11-detail-programme')
  await tap('Aujourd’hui')

  await tap('Réglages')
  await shot('12-reglages')
  await shot('12c-reglages-complets', true)
  await page.setViewportSize({ width: 320, height: 568 })
  await page.getByRole('switch', { name: 'Bips de séance' }).click()
  await shot('12d-reglages-compact', true)
  await page.getByRole('switch', { name: 'Bips de séance' }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  const original = theme ? 'dark' : 'light'
  const opposite = theme ? 'light' : 'dark'
  await page.emulateMedia({ colorScheme: opposite })
  assert.equal(await page.locator('body.light').count(), 1 - theme)
  await tap('Système')
  const follows = (scheme) =>
    page.waitForFunction(
      (light) => document.body.classList.contains('light') === light,
      scheme === 'light',
    )
  await follows(opposite)
  await page.emulateMedia({ colorScheme: original })
  await follows(original)
  await shot('12b-systeme')
  await page.reload()
  await tap('Réglages')
  assert.equal(await button('Système').getAttribute('aria-pressed'), 'true')
  await tap(theme ? 'Sombre' : 'Clair')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('13-reglages-suite')
  for (const [action, name] of [
    ['Modifier mon profil', '13b-edition-profil'],
    ['Mes lieux et mon matériel', '13c-lieux'],
    ['Mon rythme', '13d-rythme'],
    ['Calibration de mon niveau', '13e-calibration'],
    ['Modifier mes rappels', '13f-rappels'],
  ]) {
    await tap(action)
    await shot(name)
    await tap('Retour')
  }
  await tap('Retour')
  await tap('Mon profil')
  await shot('14-profil')
  await tap('Ajouter une photo')
  await shot('14b-source')
  // A still from a bundled exercise keeps the test local and free of personal data.
  const png = await page.evaluate(async () => {
    const img = new Image()
    img.src = '/animations/push-ups.webp'
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    canvas.getContext('2d').drawImage(img, 0, 0)
    return canvas.toDataURL().split(',')[1]
  })
  const sample = {
    name: 'profil.png',
    mimeType: 'image/png',
    buffer: Buffer.from(png, 'base64'),
  }
  async function upload(action) {
    const picker = page.waitForEvent('filechooser')
    await tap(action)
    await (await picker).setFiles(sample)
    await page.locator('.crop img').waitFor()
  }
  await upload('Choisir dans la galerie')
  await shot('14c-recadrage')
  const crop = page.locator('.crop')
  const range = page.locator('input[type=range]')
  await range.fill('1.8')
  const before = await page.locator('.crop img').boundingBox()
  const { x, y, width } = await crop.boundingBox()
  await page.mouse.move(x + width / 2, y + width / 2)
  await page.mouse.down()
  await page.mouse.move(x + width * 1.52, y + width * 0.78, { steps: 8 })
  await page.mouse.up()
  const after = await page.locator('.crop img').boundingBox()
  assert.ok(after.x > before.x + 100 && after.y > before.y + 5)
  await shot('14d-zoom')
  const photo = () => page.evaluate(() => localStorage.getItem('hyvolt.photo'))
  assert.equal(await photo(), null)
  await tap('Valider')
  const saved = await photo()
  assert.match(saved, /^data:image\/jpeg;base64,/)
  await shot('14e-photo')
  await page.setViewportSize({ width: 320, height: 568 })
  await shot('14f-photo-compact')
  assert.equal(
    await page
      .locator('.avatar img')
      .evaluate((el) => el.naturalWidth === 256 && el.naturalHeight === 256),
    true,
  )
  await tap('Changer la photo')
  await upload('Prendre une photo')
  await shot('14g-cadrage-compact')
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Annuler')
  assert.equal(await photo(), saved)
  await tap('Retirer la photo')
  assert.equal(await photo(), null)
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
  await tap('Éditer le programme')
  await shot('19c-edition')
  await page.locator('.edit:enabled').first().click()
  await shot('19d-remplacement')
  await tap('Retour')
  await tap('Retour')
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
  await tap('Programme')
  await shot('02p-pause')
  assert.match(await page.locator('.today-plan').textContent(), /en pause/)
  assert.equal(await page.locator('.start-workout').count(), 0)
  await tap('Aujourd’hui')
  await tap('Reprendre')
  await page.locator('.player .transition').waitFor()
  await shot('22-lecteur-cycle')
  await tap('Pause')
  await shot('23-pause')
  await tap('Abandonner la séance')
  await shot('23b-abandon')
  await tap('Retour')
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Arrêter et faire le bilan')
  await shot('24-bilan')
  await shot('24c-bilan-complet', true)
  assert.deepEqual(
    await page
      .locator('.stats b')
      .allTextContents()
      .then((values) => values.slice(1)),
    ['1', '6'],
  )
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('24b-bilan-suite')
  await page.setViewportSize({ width: 320, height: 568 })
  await tap('Très dur')
  await tap('Forte')
  await page.getByRole('switch').click()
  assert.ok(await button('Valider l’adaptation').isDisabled())
  await tap('Jambes et fessiers')
  assert.ok(await button('Valider l’adaptation').isEnabled())
  await shot('24d-douleur-compact', true)
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('Retour')
  await tap('Programme')
  await shot('02l-bilan-attente')
  assert.match(
    await page.locator('.today-plan').textContent(),
    /Bilan à compléter/,
  )
  assert.equal(await page.locator('.start-workout').count(), 0)
  // Simuler une fin normale du même circuit, au terme de toutes ses étapes.
  await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem('hyvolt.v4'))
    const { run } = data
    run.early = run.paused = false
    delete run.completed
    run.elapsed = run.steps.reduce((sum, s) => sum + s.seconds, 0)
    localStorage.setItem('hyvolt.v4', JSON.stringify(data))
  })
  await page.reload()
  await tap('Faire le bilan')
  await shot('24e-terminee', true)
  assert.equal(await button('Reprendre la séance').count(), 0)
  await tap('Valider')
  await tap('Aujourd’hui')
  await shot('01k-terminee')
  await page.evaluate((data) => {
    data.history.unshift({
      ...data.history[0],
      date: '2026-12-30',
      sessionIndex: 0,
    })
    localStorage.setItem('hyvolt.v4', JSON.stringify(data))
  }, initial)
  await page.reload()
  await tap('Programme')
  await shot('02m-faite')
  assert.equal(await page.locator('.start-workout').count(), 0)
  assert.equal(await page.locator('.today-info .finished').count(), 1)
  await page.evaluate((data) => {
    data.profile.schedule.overrides = {
      '2027-01-02': { minutes: 45, place: 0, trackId: 'thor' },
    }
    data.l = 1
    localStorage.setItem('hyvolt.v4', JSON.stringify(data))
  }, initial)
  await page.reload()
  await tap('Plan')
  await shot('02n-english')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await shot('02n-english-suite')
  assert.equal(await page.locator('.week-row').count(), 6)
  await tap('History')
  await shot('05d-english')
  await tap('Back')
  await tap('Calendar')
  await shot('03b-english')
  await plan()
  await page.clock.setFixedTime(new Date('2027-01-02T09:30:00Z'))
  await page.reload()
  await tap('Programme')
  await shot('02o-samedi')
  await page.locator('.today-info').click()
  await tap('Dimanche 3')
  await shot('04e-repos')
  await page.evaluate((data) => {
    data.history = []
    data.past = {}
    data.profile.schedule.mode = 'regular'
    data.profile.schedule.anchor = '2027-02-01'
    data.profile.schedule.interval = 10
    localStorage.setItem('hyvolt.v4', JSON.stringify(data))
  }, initial)
  await page.reload()
  await tap('Programme')
  await shot('02q-vide')
  assert.match(
    await page.locator('.track').textContent(),
    /aucune séance prévue/,
  )
  await tap('Historique')
  await shot('05e-vide')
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
