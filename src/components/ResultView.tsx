import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, RefreshCw, Check, Sparkles } from 'lucide-react'
import { WaveformPreview } from './WaveformPreview'
import type { FileInfo, VoiceModel } from '../App'

interface ResultViewProps {
  file: FileInfo
  voice: VoiceModel
  outputPath: string
  onReset: () => void
  onProcessAnother: () => void
}

export function ResultView({ 
  file, 
  voice, 
  outputPath, 
  onReset,
  onProcessAnother 
}: ResultViewProps) {
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)
    
    const outputName = file.name.replace(
      /(\.[^.]+)$/, 
      `_${voice.id}$1`
    )
    
    const savePath = await window.electronAPI.saveFile(outputName)
    
    if (savePath) {
      const success = await window.electronAPI.copyFile(outputPath, savePath)
      if (success) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    }
    
    setIsSaving(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl"
    >
      {/* Success header */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1, type: 'spring' }}
        className="text-center mb-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
          style={{ 
            background: `linear-gradient(135deg, ${voice.color}40, ${voice.color}20)`,
            boxShadow: `0 0 40px ${voice.color}30`
          }}
        >
          <Sparkles size={28} style={{ color: voice.color }} />
        </motion.div>
        <h2 className="text-2xl font-semibold text-dark-100 mb-2">
          Voice Transformed!
        </h2>
        <p className="text-dark-400">
          Your file has been processed with the <span style={{ color: voice.color }}>{voice.name}</span> voice
        </p>
      </motion.div>

      {/* Result preview */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="p-6 rounded-2xl bg-dark-800/50 border border-dark-700/50 mb-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-medium text-dark-100">{file.name}</p>
            <p className="text-sm text-dark-400">Converted to {voice.name} voice</p>
          </div>
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: voice.color }}
          />
        </div>
        
        <WaveformPreview filePath={outputPath} color={voice.color} />
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="space-y-3"
      >
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={isSaving}
          className="w-full py-4 rounded-xl font-medium flex items-center justify-center gap-3 transition-all"
          style={{
            background: saved 
              ? 'linear-gradient(90deg, #22c55e, #16a34a)'
              : `linear-gradient(90deg, ${voice.color}, ${voice.color}cc)`,
            boxShadow: `0 10px 30px ${voice.color}30`
          }}
        >
          {saved ? (
            <>
              <Check size={20} />
              Saved!
            </>
          ) : (
            <>
              <Download size={20} />
              {isSaving ? 'Saving...' : 'Save File'}
            </>
          )}
        </motion.button>

        <div className="grid grid-cols-2 gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onProcessAnother}
            className="py-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-dark-100 font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw size={18} />
            Try Different Voice
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onReset}
            className="py-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-dark-100 font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles size={18} />
            New File
          </motion.button>
        </div>
      </motion.div>

      {/* Comparison tip */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-6 p-4 rounded-xl bg-dark-800/30 border border-dark-700/30"
      >
        <p className="text-sm text-dark-400 text-center">
          The original timing, pace, and rhythm of the speech have been preserved in the converted audio.
        </p>
      </motion.div>
    </motion.div>
  )
}

