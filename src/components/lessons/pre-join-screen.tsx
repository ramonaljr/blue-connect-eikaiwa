'use client'

import { useEffect, useRef, useState } from 'react'
import { useFormatter, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Mic, Clock, BookOpen, User } from 'lucide-react'

interface PreJoinScreenProps {
  lessonId: string
  tutorName: string
  scheduledAt: string
  duration: number
  prepNotes?: string | null
  loading?: boolean
  onJoin: () => void
}

async function initMediaPreview(
  videoEl: HTMLVideoElement | null,
  cameraId?: string,
  micId?: string,
): Promise<{ stream: MediaStream; analyser: AnalyserNode } | null> {
  const constraints: MediaStreamConstraints = {
    video: cameraId ? { deviceId: { exact: cameraId } } : true,
    audio: micId ? { deviceId: { exact: micId } } : true,
  }

  const stream = await navigator.mediaDevices.getUserMedia(constraints)

  if (videoEl) {
    videoEl.srcObject = stream
  }

  const audioCtx = new AudioContext()
  const source = audioCtx.createMediaStreamSource(stream)
  const analyser = audioCtx.createAnalyser()
  analyser.fftSize = 256
  source.connect(analyser)

  return { stream, analyser }
}

export function PreJoinScreen({
  tutorName,
  scheduledAt,
  duration,
  prepNotes,
  loading = false,
  onJoin,
}: PreJoinScreenProps) {
  const t = useTranslations('lessonRoom')
  const format = useFormatter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const animFrameRef = useRef<number>(0)

  const [devices, setDevices] = useState<{
    cameras: MediaDeviceInfo[]
    mics: MediaDeviceInfo[]
  }>({ cameras: [], mics: [] })
  const [selectedCamera, setSelectedCamera] = useState('')
  const [selectedMic, setSelectedMic] = useState('')
  const [micLevel, setMicLevel] = useState(0)
  const [mediaError, setMediaError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    navigator.mediaDevices.enumerateDevices().then((list) => {
      if (!cancelled) {
        setDevices({
          cameras: list.filter((d) => d.kind === 'videoinput'),
          mics: list.filter((d) => d.kind === 'audioinput'),
        })
      }
    })

    initMediaPreview(videoRef.current).then((result) => {
      if (cancelled || !result) return
      const { stream, analyser } = result
      streamRef.current = stream

      const dataArray = new Uint8Array(analyser.frequencyBinCount)
      const updateLevel = () => {
        if (cancelled) return
        analyser.getByteFrequencyData(dataArray)
        const avg =
          dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length
        setMicLevel(Math.min(avg / 128, 1))
        animFrameRef.current = requestAnimationFrame(updateLevel)
      }
      updateLevel()
      setMediaError(null)
    }).catch(() => {
      if (!cancelled) {
        setMediaError(t('preJoin.mediaError'))
      }
    })

    return () => {
      cancelled = true
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop())
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [t])

  function handleCameraChange(deviceId: string) {
    setSelectedCamera(deviceId)
    // Stop existing and restart
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
    }
    initMediaPreview(videoRef.current, deviceId, selectedMic || undefined).then((result) => {
      if (!result) return
      streamRef.current = result.stream
      const dataArray = new Uint8Array(result.analyser.frequencyBinCount)
      const updateLevel = () => {
        result.analyser.getByteFrequencyData(dataArray)
        const avg = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length
        setMicLevel(Math.min(avg / 128, 1))
        animFrameRef.current = requestAnimationFrame(updateLevel)
      }
      updateLevel()
      setMediaError(null)
    }).catch(() => {
      setMediaError(t('preJoin.mediaError'))
    })
  }

  function handleMicChange(deviceId: string) {
    setSelectedMic(deviceId)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current)
    }
    initMediaPreview(videoRef.current, selectedCamera || undefined, deviceId).then((result) => {
      if (!result) return
      streamRef.current = result.stream
      const dataArray = new Uint8Array(result.analyser.frequencyBinCount)
      const updateLevel = () => {
        result.analyser.getByteFrequencyData(dataArray)
        const avg = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length
        setMicLevel(Math.min(avg / 128, 1))
        animFrameRef.current = requestAnimationFrame(updateLevel)
      }
      updateLevel()
      setMediaError(null)
    }).catch(() => {
      setMediaError(t('preJoin.mediaError'))
    })
  }

  const formattedTime = format.dateTime(new Date(scheduledAt), {
    hour: '2-digit',
    minute: '2-digit',
  })

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 py-8">
      {/* Lesson info card */}
      <Card className="w-full border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">{t('preJoin.lessonInfo')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-foreground">
          <div className="flex items-center gap-2 text-sm">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{t('preJoin.tutorLabel')}</span> {tutorName}
          </div>
          <div className="flex items-center gap-2 text-sm tabular-nums">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{t('preJoin.timeLabel')}</span> {formattedTime} /{' '}
            {t('common.minutes', { count: duration })}
          </div>
          {prepNotes && (
            <div className="mt-3 rounded-lg border border-border bg-accent p-3">
              <div className="mb-1 flex items-center gap-2 text-sm font-medium text-primary">
                <BookOpen className="h-4 w-4" />
                {t('preJoin.prepNotes')}
              </div>
              <p className="text-sm text-primary">
                {prepNotes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Camera / mic preview */}
      <Card className="w-full border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">{t('preJoin.deviceCheck')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {mediaError ? (
            <div className="rounded-lg bg-destructive/10 p-4 text-center text-sm text-destructive">
              {mediaError}
            </div>
          ) : (
            <>
              {/* Video preview */}
              <div className="mx-auto aspect-video max-w-md overflow-hidden rounded-xl bg-ink">
                <video
                  ref={videoRef}
                  autoPlay
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Mic level indicator */}
              <div className="flex items-center gap-3">
                <Mic className="h-4 w-4 text-muted-foreground" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-success transition-all duration-75"
                    style={{ width: `${micLevel * 100}%` }}
                  />
                </div>
              </div>

              {/* Device selectors */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Video className="h-3.5 w-3.5" />
                    {t('preJoin.camera')}
                  </label>
                  <select
                    value={selectedCamera}
                    onChange={(e) => handleCameraChange(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {devices.cameras.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || t('preJoin.cameraFallback', { id: d.deviceId.slice(0, 8) })}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
                    <Mic className="h-3.5 w-3.5" />
                    {t('preJoin.mic')}
                  </label>
                  <select
                    value={selectedMic}
                    onChange={(e) => handleMicChange(e.target.value)}
                    className="h-8 w-full rounded-lg border border-input bg-card px-2 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {devices.mics.map((d) => (
                      <option key={d.deviceId} value={d.deviceId}>
                        {d.label || t('preJoin.micFallback', { id: d.deviceId.slice(0, 8) })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Join button */}
      <Button size="lg" className="w-full max-w-md text-lg" disabled={loading} onClick={onJoin}>
        {loading ? t('preJoin.joining') : t('preJoin.join')}
      </Button>
    </div>
  )
}
