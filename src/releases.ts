import { version } from '../package.json'

export { version }
const repo = 'https://github.com/Garylax/hyvolt'
const api = 'https://api.github.com/repos/Garylax/hyvolt'

function parse(tag: string) {
  const match =
    /^v?(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)\.?([0-9]+))?(?:\+[\w.-]+)?$/i.exec(
      tag,
    )
  if (!match) return
  const [, major, minor, patch, stage, number] = match
  return [
    +major,
    +minor,
    +patch,
    ['alpha', 'beta', 'rc', 'stable'].indexOf(stage?.toLowerCase() ?? 'stable'),
    Number(number ?? 0),
  ]
}
function compare(a: number[], b: number[]) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]
  return 0
}
type Release = {
  tag_name: string
  draft?: boolean
  assets?: { browser_download_url: string; digest?: string | null }[]
}
export type Update = { version: string; url: string; digest?: string }
export async function checkUpdates(): Promise<Update | null> {
  if (!navigator.onLine) throw new Error('Offline')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  async function get(path: string) {
    const response = await fetch(api + path, {
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        Accept:
          path === '/releases'
            ? 'application/vnd.github+json'
            : 'application/vnd.github.raw+json',
      },
    })
    if (!response.ok) throw Error()
    return response.json()
  }
  try {
    const releases: Release[] = await get('/releases')
    if (!Array.isArray(releases)) throw Error()
    let best = parse(version)!,
      update: Update | null = null
    let checkedBuild = false,
      recognized = false
    for (const r of releases) {
      if (r.draft) continue
      const tag = r.tag_name
      let name = tag
      // CI tags builds by timestamp. Read the actual version from the newest such tag.
      if (/^alpha-\d{8}-\d{4}$/.test(tag) && !checkedBuild) {
        checkedBuild = true
        try {
          name = (
            await get('/contents/package.json?ref=' + encodeURIComponent(tag))
          ).version
        } catch {
          // An unavailable legacy manifest must not hide a newer tagged APK.
          continue
        }
      }
      const parts = parse(name)
      if (!parts) continue
      recognized = true
      if (compare(parts, best) <= 0) continue
      const prefix = repo + '/releases/download/' + tag + '/'
      const apk = r.assets?.find(
        ({ browser_download_url: url }) =>
          url?.startsWith(prefix) &&
          /^[a-z0-9._+-]+\.apk$/i.test(url.slice(prefix.length)),
      )
      // A release may be visible before its APK has finished uploading.
      if (!apk) continue
      best = parts
      update = { version: name, url: apk.browser_download_url }
      // Older assets can lack a digest. Never downgrade a malformed value
      // to an absent one, since Android must reject it.
      if (apk.digest != null)
        update.digest = typeof apk.digest === 'string' ? apk.digest : ''
    }
    if (!recognized && releases.some((r) => !r.draft)) throw Error()
    return update
  } finally {
    clearTimeout(timer)
  }
}
