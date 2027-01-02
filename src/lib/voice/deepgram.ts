/** Returns the transcript, or an empty string when no speech was recognized. */
export async function transcribeAudio(audio: Buffer): Promise<string> {
  const res = await fetch('https://api.deepgram.com/v1/listen?model=nova-2&language=en', {
    method: 'POST',
    headers: {
      Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
      'Content-Type': 'audio/webm',
    },
    body: new Uint8Array(audio),
    signal: AbortSignal.timeout(15_000),
  })
  if (!res.ok) throw new Error(`Deepgram error ${res.status}: ${await res.text()}`)

  const data = await res.json()
  return data.results?.channels?.[0]?.alternatives?.[0]?.transcript ?? ''
}
