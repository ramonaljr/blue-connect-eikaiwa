export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null
  private stream: MediaStream | null = null

  /**
   * Records until stop(), then calls onRecorded once with the whole recording.
   * It must be one piece: only the first chunk of a WebM recording has the
   * header, so speech services cannot decode the later chunks by themselves.
   */
  async start(onRecorded: (recording: Blob) => void): Promise<void> {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'audio/webm;codecs=opus',
      audioBitsPerSecond: 32_000, // enough for speech
    })

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) onRecorded(event.data)
    }

    this.stream = stream
    this.mediaRecorder = mediaRecorder
    mediaRecorder.start()
  }

  stop(): void {
    // The recording is delivered shortly after this, not before it returns.
    if (this.mediaRecorder?.state === 'recording') this.mediaRecorder.stop()
    this.stream?.getTracks().forEach((track) => track.stop())
    this.mediaRecorder = null
    this.stream = null
  }

  isRecording(): boolean {
    return this.mediaRecorder?.state === 'recording'
  }
}
