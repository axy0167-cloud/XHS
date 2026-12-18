import { useEffect, useRef, useState } from 'react'
import { audioExtension, createRecorder } from '@/utils/audio'
export type Recording = { url: string; extension: string }
const stopTracks = (stream: MediaStream) => stream.getTracks().forEach((t) => t.stop())
export function useAudioRecorder() {
  const recorder = useRef<MediaRecorder>()
  const version = useRef(0),
    recordings = useRef<Record<string, Recording>>({})
  const [audio, render] = useState(recordings.current)
  const [status, statusTo] = useState<'idle' | 'waiting' | 'recording' | 'paused' | 'saving'>('idle')
  const [failed, fail] = useState(
    !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined',
  )
  useEffect(
    () => () => {
      version.current++
      const active = recorder.current
      if (active) {
        if (active.state !== 'inactive') active.stop()
        stopTracks(active.stream)
      }
      Object.values(recordings.current).forEach(({ url }) => URL.revokeObjectURL(url))
    },
    [],
  )
  async function start(id: string) {
    const token = ++version.current
    let stream: MediaStream | undefined
    try {
      statusTo('waiting')
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (token !== version.current) {
        stopTracks(stream)
        return
      }
      const active = createRecorder(stream)
      const chunks: Blob[] = []
      active.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      active.onerror = () => {
        stopTracks(active.stream)
        if (token === version.current) {
          fail(true)
          statusTo('idle')
          version.current++
        }
      }
      active.onstop = () => {
        stopTracks(active.stream)
        if (version.current !== token) return
        statusTo('idle')
        if (!chunks.length) {
          fail(true)
          return
        }
        const mime = chunks[0].type || active.mimeType
        const url = URL.createObjectURL(new Blob(chunks, { type: mime }))
        const previous = recordings.current[id]
        if (previous) URL.revokeObjectURL(previous.url)
        recordings.current = { ...recordings.current, [id]: { url, extension: audioExtension(mime) } }
        render(recordings.current)
      }
      recorder.current = active
      active.start()
      statusTo('recording')
    } catch {
      if (stream) stopTracks(stream)
      if (token === version.current) {
        fail(true)
        statusTo('idle')
      }
    }
  }
  function stop() {
    if (status === 'waiting') {
      version.current++
      statusTo('idle')
      return
    }
    const active = recorder.current
    if (active && active.state !== 'inactive') {
      statusTo('saving')
      active.stop()
    }
  }
  function pause(paused: boolean) {
    const active = recorder.current
    if (!active) return
    if (paused && active.state === 'recording') {
      active.pause()
      statusTo('paused')
    } else if (!paused && active.state === 'paused') {
      active.resume()
      statusTo('recording')
    }
  }
  return { start, stop, pause, status, failed, audio }
}
