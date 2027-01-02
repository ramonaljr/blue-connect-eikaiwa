import type { PronunciationDetail } from './protocol'

interface AzureAssessment {
  AccuracyScore?: number
  PronScore?: number
}

interface AzureWord {
  Word: string
  PronunciationAssessment?: AzureAssessment
  Phonemes?: Array<{
    Phoneme: string
    Offset?: number
    PronunciationAssessment?: AzureAssessment
  }>
}

/** Throws when there is no score, so a failure never counts as a score of 0. */
export async function scorePronunciation(
  audio: Buffer,
  referenceText: string
): Promise<PronunciationDetail> {
  const endpoint = `https://${process.env.AZURE_SPEECH_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US`

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY!,
      'Content-Type': 'audio/webm',
      'Pronunciation-Assessment': Buffer.from(
        JSON.stringify({
          ReferenceText: referenceText,
          GradingSystem: 'HundredMark',
          Granularity: 'Phoneme',
        })
      ).toString('base64'),
    },
    body: new Uint8Array(audio),
    signal: AbortSignal.timeout(20_000),
  })
  if (!res.ok) throw new Error(`Azure Speech error ${res.status}`)

  const data = await res.json()
  const best = data.NBest?.[0]
  const score = best?.PronunciationAssessment?.PronScore
  if (typeof score !== 'number') throw new Error('Azure Speech returned no score')

  const words: AzureWord[] = best.Words ?? []
  return {
    score,
    phonemes: words.flatMap((word) =>
      (word.Phonemes ?? []).map((p) => ({
        phoneme: p.Phoneme,
        score: p.PronunciationAssessment?.AccuracyScore ?? 0,
        offset: p.Offset ?? 0,
      }))
    ),
    words: words.map((word) => ({
      word: word.Word,
      score: word.PronunciationAssessment?.AccuracyScore ?? 0,
    })),
  }
}
