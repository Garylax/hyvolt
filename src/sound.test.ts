import { expect, it, vi } from 'vitest'
import { enableSound, signal } from './native'

const status = vi.hoisted(() => vi.fn(async () => ({ audible: true })))
vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'android' },
  registerPlugin: () => ({ status }),
}))

it('génère un départ plus aigu et plus long et respecte le silence Android et les préférences', async () => {
  const notes: number[][] = []
  class Audio {
    state = 'running'
    currentTime = 0
    resume = async () => {}
    createOscillator() {
      const frequency = { value: 0 }
      return {
        frequency,
        connect: (gain: unknown) => gain,
        start() {},
        stop(end: number) {
          notes.push([frequency.value, end])
        },
      }
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {},
        },
        connect() {},
      }
    }
  }
  vi.stubGlobal('AudioContext', Audio)
  vi.stubGlobal('document', { hidden: false })
  vi.stubGlobal('navigator', {})
  try {
    enableSound()
    signal('count', true)
    signal('start', true)
    signal('count', false)
    status.mockResolvedValueOnce({ audible: false })
    signal('start', true)
    signal('count', true)?.()
    await Promise.resolve()
    expect(notes).toHaveLength(2)
    expect(notes[1][0]).toBeGreaterThan(notes[0][0])
    expect(notes[1][1]).toBeGreaterThan(notes[0][1])
  } finally {
    vi.unstubAllGlobals()
  }
})
