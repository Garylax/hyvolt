import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { it } from 'vitest'

const hasJdk = spawnSync('javac', ['-version']).status === 0
it.runIf(hasJdk)(
  'vérifie le SHA-256 en Java sur le téléchargement et le cache, y compris sans digest',
  () => {
    const source = 'java/app/hyvolt/fitness'
    mkdirSync('android/app/build', { recursive: true })
    const dir = mkdtempSync('android/app/build/integrity-')
    try {
      execFileSync('javac', [
        '-d',
        dir,
        'android/app/src/main/' + source + '/ApkIntegrity.java',
        'android/app/src/test/' + source + '/ApkIntegrityChecks.java',
      ])
      execFileSync('java', [
        '-cp',
        dir,
        'app.hyvolt.fitness.ApkIntegrityChecks',
        dir,
      ])
    } finally {
      rmSync(dir, { recursive: true })
    }
  },
  15000,
)
