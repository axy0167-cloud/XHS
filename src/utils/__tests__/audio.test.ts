import { afterEach, expect, it, vi } from 'vitest'
import { audioExtension, createRecorder } from '../audio'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('chooses the first supported recorder format and falls back to browser defaults', () => {
  const stream = {} as MediaStream
  const recorder = Object.assign(vi.fn(), {
    isTypeSupported: vi.fn((mime: string) => mime === 'audio/mp4'),
  })
  vi.stubGlobal('MediaRecorder', recorder)
  createRecorder(stream)
  expect(recorder).toHaveBeenCalledWith(stream, { mimeType: 'audio/mp4' })
  recorder.isTypeSupported.mockReturnValue(false)
  createRecorder(stream)
  expect(recorder).toHaveBeenLastCalledWith(stream)
})

it.each([
  ['audio/webm;codecs=opus', '.webm'],
  ['audio/webm', '.webm'],
  ['audio/mp4; codecs=mp4a.40.2', '.m4a'],
  ['audio/ogg;codecs=opus', '.ogg'],
])('selects the download extension for %s', (mime, extension) => {
  expect(audioExtension(mime)).toBe(extension)
})
