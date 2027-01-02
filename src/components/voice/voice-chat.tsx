'use client'

import { useState, useCallback, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useVoiceSession } from '@/hooks/use-voice-session'
import { ScenarioPicker } from '@/components/ai/scenario-picker'
import { WaveformVisualizer } from './waveform-visualizer'
import { TranscriptPanel } from './transcript-panel'
import { SessionSummary } from './session-summary'
import { SessionTimer } from './session-timer'
import { VoiceStatusBanner } from './voice-status-banner'
import { Button } from '@/components/ui/button'
import { Mic, MicOff, Turtle, LogOut } from 'lucide-react'
import type { ScenarioKey } from '@/lib/ai/system-prompts'

type FlowState = 'scenario_pick' | 'active' | 'summary'

interface VoiceChatProps {
  user: {
    id: string
    displayName: string
    englishLevel: string
    personality: string
    correctionLevel: string
    tier: string
  }
}

export function VoiceChat({ user }: VoiceChatProps) {
  const t = useTranslations('voiceUi.chat')
  const [flowState, setFlowState] = useState<FlowState>('scenario_pick')
  const [currentScenario, setCurrentScenario] = useState<string | null>(null)

  const voice = useVoiceSession()

  const maxMinutes = user.tier === 'premium' ? 30 : 15

  const handleScenarioSelect = useCallback(
    (scenarioKey: ScenarioKey | null, customTopic?: string) => {
      const scenario =
        scenarioKey === 'custom' ? customTopic : scenarioKey ?? undefined

      setCurrentScenario(scenario ?? null)

      voice.connect({
        mode: 'voice_chat',
        scenario,
        scenarioKey: scenarioKey ?? undefined,
        level: user.englishLevel,
        name: user.displayName,
        personality: user.personality,
        correctionLevel: user.correctionLevel,
      })

      setFlowState('active')
    },
    [voice, user]
  )

  const handlePracticeAgain = useCallback(() => {
    voice.disconnect()
    if (currentScenario) {
      voice.connect({
        mode: 'voice_chat',
        scenario: currentScenario,
        level: user.englishLevel,
        name: user.displayName,
        personality: user.personality,
        correctionLevel: user.correctionLevel,
      })
      setFlowState('active')
    } else {
      setFlowState('scenario_pick')
    }
  }, [voice, currentScenario, user])

  const handleTryDifferent = useCallback(() => {
    voice.disconnect()
    setCurrentScenario(null)
    setFlowState('scenario_pick')
  }, [voice])

  const handleEndSession = useCallback(() => {
    // After a lost connection there is no summary to wait for.
    if (voice.status === 'failed') handleTryDifferent()
    else voice.endSession()
  }, [voice, handleTryDifferent])

  // Derive effective state: if session ended while active, show summary
  const effectiveState = useMemo(() => {
    if (voice.sessionSummary && flowState === 'active') return 'summary'
    return flowState
  }, [voice.sessionSummary, flowState])

  if (effectiveState === 'summary' && voice.sessionSummary) {
    return (
      <SessionSummary
        summary={voice.sessionSummary}
        onPracticeAgain={handlePracticeAgain}
        onTryDifferent={handleTryDifferent}
      />
    )
  }

  if (effectiveState === 'scenario_pick') {
    return <ScenarioPicker onSelect={handleScenarioSelect} />
  }

  // Active session
  return (
    <div className="flex h-[calc(100vh-14rem)] flex-col">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          {t('title')}
        </h3>
        <SessionTimer maxMinutes={maxMinutes} />
      </div>

      <VoiceStatusBanner status={voice.status} notice={voice.notice} />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Waveform area */}
        <div className="flex flex-1 items-center justify-center">
          <WaveformVisualizer
            isRecording={voice.isRecording}
            isAISpeaking={voice.isAISpeaking}
          />
        </div>

        {/* Transcript sidebar — hidden on mobile */}
        <div className="hidden w-80 border-l md:block">
          <TranscriptPanel entries={voice.transcript} />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 border-t px-4 py-4">
        <Button
          variant={voice.slowMode ? 'default' : 'outline'}
          size="sm"
          onClick={voice.toggleSlowMode}
          title={t('slowTitle')}
        >
          <Turtle className="mr-1.5 h-4 w-4" />
          {t('slow')}
        </Button>

        <Button
          size="lg"
          variant={voice.isRecording ? 'destructive' : 'default'}
          className="h-14 w-14 rounded-full p-0"
          onClick={
            voice.isRecording ? voice.stopRecording : voice.startRecording
          }
          disabled={voice.isAISpeaking || voice.status === 'failed'}
        >
          {voice.isRecording ? (
            <MicOff className="h-6 w-6" />
          ) : (
            <Mic className="h-6 w-6" />
          )}
        </Button>

        <Button variant="outline" size="sm" onClick={handleEndSession}>
          <LogOut className="mr-1.5 h-4 w-4" />
          {t('end')}
        </Button>
      </div>
    </div>
  )
}
