'use client'

import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Mic, Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface WaveformVisualizerProps {
  isRecording: boolean
  isAISpeaking: boolean
}

export function WaveformVisualizer({
  isRecording,
  isAISpeaking,
}: WaveformVisualizerProps) {
  const t = useTranslations('voiceUi.waveform')
  const isActive = isRecording || isAISpeaking

  return (
    <div className="relative flex items-center justify-center">
      {/* Outer pulse ring */}
      {isActive && (
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className={cn(
            'absolute h-56 w-56 rounded-full',
            isRecording ? 'bg-primary/10' : 'bg-success/10'
          )}
        />
      )}

      {/* Middle pulse ring */}
      {isActive && (
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.1, 0.4] }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.3,
          }}
          className={cn(
            'absolute h-52 w-52 rounded-full',
            isRecording ? 'bg-primary/15' : 'bg-success/15'
          )}
        />
      )}

      {/* Main circle */}
      <motion.div
        animate={{
          scale: isActive ? [1, 1.08, 1] : 1,
        }}
        transition={{
          duration: 1.5,
          repeat: isActive ? Infinity : 0,
          ease: 'easeInOut',
        }}
        className={cn(
          'flex h-48 w-48 items-center justify-center rounded-full border-2 transition-colors duration-300',
          isRecording
            ? 'border-primary bg-primary/20'
            : isAISpeaking
              ? 'border-success bg-success/20'
              : 'border-muted-foreground/20 bg-muted'
        )}
      >
        {isAISpeaking ? (
          <Volume2
            className={cn(
              'h-12 w-12 transition-colors duration-300',
              'text-success'
            )}
          />
        ) : (
          <Mic
            className={cn(
              'h-12 w-12 transition-colors duration-300',
              isRecording ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        )}
      </motion.div>

      {/* Status text */}
      <div className="absolute -bottom-8 text-sm text-muted-foreground">
        {isRecording
          ? t('recording')
          : isAISpeaking
            ? t('aiSpeaking')
            : t('idle')}
      </div>
    </div>
  )
}
