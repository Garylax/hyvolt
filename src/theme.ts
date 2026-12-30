import { registerPlugin, SystemBars, SystemBarsStyle } from '@capacitor/core'
import { useLayoutEffect, useState } from 'react'
import { native } from './native'

const system = registerPlugin<{ current(): Promise<{ light?: boolean }> }>(
  'SystemTheme',
)

export function useTheme(theme: number) {
  const [systemLight, setSystemLight] = useState(false)
  const light = theme === 0 || (theme === 2 && systemLight)
  useLayoutEffect(() => {
    document.body.classList.toggle('light', light)
    document.documentElement.style.colorScheme = light ? 'light' : 'dark'
    if (native) {
      void SystemBars.setStyle({
        style: light ? SystemBarsStyle.Light : SystemBarsStyle.Dark,
      }).catch((error) => console.warn('SystemBars unavailable', error))
    }
  }, [light])

  useLayoutEffect(() => {
    if (theme !== 2) return
    const media = window.matchMedia?.('(prefers-color-scheme: light)')
    let revision = 0
    async function refresh() {
      const request = ++revision
      if (native) {
        try {
          const { light } = await system.current()
          if (request !== revision) return
          if (typeof light === 'boolean') {
            setSystemLight(light)
            return
          }
        } catch (error) {
          console.warn(
            'SystemTheme unavailable, using prefers-color-scheme',
            error,
          )
        }
      }
      if (request === revision) setSystemLight(!!media?.matches)
    }
    window.addEventListener('hyvolt-theme', refresh)
    media?.addEventListener('change', refresh)
    void refresh()
    return () => {
      revision++
      window.removeEventListener('hyvolt-theme', refresh)
      media?.removeEventListener('change', refresh)
    }
  }, [theme])
  return light
}
