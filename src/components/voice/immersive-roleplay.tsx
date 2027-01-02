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
import {
  Mic,
  MicOff,
  Turtle,
  LogOut,
  MessageSquareText,
} from 'lucide-react'
import type { ScenarioKey } from '@/lib/ai/system-prompts'
import { cn } from '@/lib/utils'

type FlowState = 'scenario_pick' | 'active' | 'summary'

interface ImmersiveRoleplayProps {
  user: {
    id: string
    displayName: string
    englishLevel: string
    personality: string
    correctionLevel: string
    tier: string
  }
}

export function ImmersiveRoleplay({ user }: ImmersiveRoleplayProps) {
  const t = useTranslations('voiceUi.roleplay')
  const [flowState, setFlowState] = useState<FlowState>('scenario_pick')
  const [currentScenario, setCurrentScenario] = useState<string | null>(null)
  const [showTranscript, setShowTranscript] = useState(false)

  const voice = useVoiceSession()

  const maxMinutes = user.tier === 'premium' ? 30 : 15

  const handleScenarioSelect = useCallback(
    (scenarioKey: ScenarioKey | null, customTopic?: string) => {
      const scenario =
        scenarioKey === 'custom' ? customTopic : scenarioKey ?? undefined

      setCurrentScenario(scenario ?? null)

      voice.connect({
        mode: 'voice_immersive',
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
        mode: 'voice_immersive',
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
    return (
      <div className="space-y-4">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {t('intro')}
          </p>
        </div>
        <ScenarioPicker onSelect={handleScenarioSelect} />
      </div>
    )
  }

  // Active session
  return (
    <div className="flex h-[calc(100vh-14rem)] flex-col">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b px-4 py-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          {t('title')}
          {currentScenario && (
            <span className="ml-2 text-xs">— {currentScenario}</span>
          )}
        </h3>
        <SessionTimer maxMinutes={maxMinutes} />
      </div>

      <VoiceStatusBanner status={voice.status} notice={voice.notice} />

      {/* Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Waveform area — full width in immersive mode */}
        <div className="flex flex-1 items-center justify-center">
          <WaveformVisualizer
            isRecording={voice.isRecording}
            isAISpeaking={voice.isAISpeaking}
          />
        </div>

        {/* Transcript sidebar — toggled */}
        <div
          className={cn(
            'border-l transition-all duration-300 overflow-hidden',
            showTranscript ? 'w-80' : 'w-0 border-l-0'
          )}
        >
          {showTranscript && <TranscriptPanel entries={voice.transcript} />}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 border-t px-4 py-4">
        <Button
          variant={showTranscript ? 'default' : 'outline'}
          size="sm"
          onClick={() => setShowTranscript((prev) => !prev)}
          title={t('transcriptTitle')}
        >
          <MessageSquareText className="mr-1.5 h-4 w-4" />
          {t('transcript')}
        </Button>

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
