import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Loader2, X, Wand2 } from 'lucide-react'
import type { FileInfo, VoiceModel } from '../App'

interface ProcessingViewProps {
  file: FileInfo
  voice: VoiceModel
  onCancel: () => void
}

export function ProcessingView({ file, voice, onCancel }: ProcessingViewProps) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Initializing...')

  useEffect(() => {
    const unsubProgress = window.electronAPI.onProcessingProgress((p) => {
      setProgress(p)
    })
    
    const unsubStatus = window.electronAPI.onProcessingStatus((s) => {
      setStatus(s)
    })

    // Simulate progress if no updates come through
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev < 90) return prev + Math.random() * 2
        return prev
      })
    }, 500)

    return () => {
      unsubProgress()
      unsubStatus()
      clearInterval(interval)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-lg"
    >
      <div className="p-8 rounded-2xl bg-dark-800/50 border border-dark-700/50 backdrop-blur-sm">
        {/* Processing animation */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            {/* Outer ring */}
            <motion.div
              className="w-24 h-24 rounded-full border-4 border-dark-700"
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              style={{
                borderTopColor: voice.color,
                borderRightColor: 'transparent',
              }}
            />
            
            {/* Inner icon */}
            <div 
              className="absolute inset-0 flex items-center justify-center"
              style={{ color: voice.color }}
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Wand2 size={32} />
              </motion.div>
            </div>
          </div>
        </div>

        {/* Status text */}
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-dark-100 mb-1">
            Transforming Voice
          </h3>
          <motion.p 
            key={status}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-dark-400"
          >
            {status}
          </motion.p>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="h-2 rounded-full bg-dark-700 overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ 
                background: `linear-gradient(90deg, ${voice.color}, ${voice.color}aa)`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm text-dark-500">
            <span>{Math.round(progress)}%</span>
            <span>{file.name}</span>
          </div>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-3 rounded-lg bg-dark-900/50 border border-dark-700/30">
            <p className="text-xs text-dark-500 mb-1">Source File</p>
            <p className="text-sm text-dark-200 truncate">{file.name}</p>
          </div>
          <div className="p-3 rounded-lg bg-dark-900/50 border border-dark-700/30">
            <p className="text-xs text-dark-500 mb-1">Target Voice</p>
            <div className="flex items-center gap-2">
              <div 
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: voice.color }}
              />
              <p className="text-sm text-dark-200">{voice.name}</p>
            </div>
          </div>
        </div>

        {/* Cancel button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCancel}
          className="w-full py-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-dark-100 font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <X size={18} />
          Cancel
        </motion.button>
      </div>

      {/* Processing tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-4 p-3 rounded-lg bg-dark-800/30 border border-dark-700/30"
      >
        <div className="flex items-center gap-2 text-sm text-dark-500">
          <Loader2 size={14} className="animate-spin" />
          <span>Processing time depends on file length and complexity</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

