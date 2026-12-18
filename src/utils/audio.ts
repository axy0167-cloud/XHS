const formats = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']

export function createRecorder(stream: MediaStream) {
  const mimeType = formats.find((type) => MediaRecorder.isTypeSupported?.(type))
  return mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
}

export function audioExtension(mime: string) {
  const type = mime.split(';')[0].trim().toLowerCase()
  if (type.endsWith('/mp4')) return '.m4a'
  if (type.endsWith('/ogg')) return '.ogg'
  if (type.endsWith('/webm')) return '.webm'
  return ''
}
