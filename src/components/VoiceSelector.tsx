import { motion } from 'framer-motion'
import { Play, User, Zap, AlertCircle, Settings2 } from 'lucide-react'
import { WaveformPreview } from './WaveformPreview'
import { BackendSelector } from './BackendSelector'
import type { FileInfo, VoiceModel, Backend } from '../App'

interface VoiceSelectorProps {
  file: FileInfo
  voices: VoiceModel[]
  selectedVoice: VoiceModel | null
  onVoiceSelect: (voice: VoiceModel) => void
  onProcess: () => void
  backends: Backend[]
  selectedBackend: Backend | null
  onBackendChange: (backend: Backend) => void
  error: string | null
}

export function VoiceSelector({ 
  file, 
  voices, 
  selectedVoice, 
  onVoiceSelect, 
  onProcess,
  backends,
  selectedBackend,
  onBackendChange,
  error 
}: VoiceSelectorProps) {
  const maleVoices = voices.filter(v => v.gender === 'male')
  const femaleVoices = voices.filter(v => v.gender === 'female')
  const otherVoices = voices.filter(v => v.gender === 'unknown')

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-4xl"
    >
      {/* Backend selector */}
      <BackendSelector
        backends={backends}
        selectedBackend={selectedBackend}
        onBackendChange={onBackendChange}
      />

      {/* File preview */}
      <motion.div 
        variants={item}
        initial="hidden"
        animate="show"
        className="mb-6 p-4 rounded-xl bg-dark-800/50 border border-dark-700/50"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center">
              <Play size={18} className="text-dark-300 ml-0.5" />
            </div>
            <div>
              <p className="font-medium text-dark-100">{file.name}</p>
              <p className="text-sm text-dark-400">
                {(file.size / 1024 / 1024).toFixed(2)} MB • {file.isVideo ? 'Video' : 'Audio'}
              </p>
            </div>
          </div>
        </div>
        <WaveformPreview filePath={file.path} />
      </motion.div>

      {/* Error display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3"
        >
          <AlertCircle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-400">Processing Error</p>
            <p className="text-sm text-red-300/70 mt-1">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Voice selection */}
      {voices.length === 0 ? (
        <motion.div
          variants={item}
          initial="hidden"
          animate="show"
          className="p-8 rounded-xl bg-dark-800/50 border border-dark-700/50 text-center"
        >
          <Settings2 size={32} className="mx-auto mb-4 text-dark-500" />
          <h3 className="text-lg font-medium text-dark-300 mb-2">No Voices Available</h3>
          <p className="text-sm text-dark-500">
            {selectedBackend?.id === 'rvc' 
              ? 'Add RVC model files (.pth) to the models folder to enable this backend.'
              : 'Please install the required Python dependencies to use this backend.'
            }
          </p>
        </motion.div>
      ) : (
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-6"
        >
          {/* Male voices */}
          {maleVoices.length > 0 && (
            <div>
              <motion.h3 
                variants={item}
                className="text-sm font-medium text-dark-400 mb-3 flex items-center gap-2"
              >
                <User size={14} />
                Male Voices
              </motion.h3>
              <div className="grid grid-cols-2 gap-4">
                {maleVoices.map((voice) => (
                  <VoiceCard
                    key={voice.id}
                    voice={voice}
                    isSelected={selectedVoice?.id === voice.id}
                    onClick={() => onVoiceSelect(voice)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Female voices */}
          {femaleVoices.length > 0 && (
            <div>
              <motion.h3 
                variants={item}
                className="text-sm font-medium text-dark-400 mb-3 flex items-center gap-2"
              >
                <User size={14} />
                Female Voices
              </motion.h3>
              <div className="grid grid-cols-2 gap-4">
                {femaleVoices.map((voice) => (
                  <VoiceCard
                    key={voice.id}
                    voice={voice}
                    isSelected={selectedVoice?.id === voice.id}
                    onClick={() => onVoiceSelect(voice)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Other/Custom voices */}
          {otherVoices.length > 0 && (
            <div>
              <motion.h3 
                variants={item}
                className="text-sm font-medium text-dark-400 mb-3 flex items-center gap-2"
              >
                <User size={14} />
                Custom Voices
              </motion.h3>
              <div className="grid grid-cols-2 gap-4">
                {otherVoices.map((voice) => (
                  <VoiceCard
                    key={voice.id}
                    voice={voice}
                    isSelected={selectedVoice?.id === voice.id}
                    onClick={() => onVoiceSelect(voice)}
                  />
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Process button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 flex justify-center"
      >
        <motion.button
          whileHover={{ scale: selectedVoice ? 1.02 : 1 }}
          whileTap={{ scale: selectedVoice ? 0.98 : 1 }}
          onClick={onProcess}
          disabled={!selectedVoice}
          className={`
            px-8 py-4 rounded-xl font-medium flex items-center gap-3 transition-all
            ${selectedVoice
              ? 'bg-gradient-to-r from-accent-purple to-accent-blue text-white shadow-lg shadow-accent-purple/25 hover:shadow-accent-purple/40'
              : 'bg-dark-700 text-dark-500 cursor-not-allowed'
            }
          `}
        >
          <Zap size={20} />
          Transform Voice
        </motion.button>
      </motion.div>
    </motion.div>
  )
}

function VoiceCard({ 
  voice, 
  isSelected, 
  onClick 
}: { 
  voice: VoiceModel
  isSelected: boolean
  onClick: () => void 
}) {
  return (
    <motion.button
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
      }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`
        relative p-5 rounded-xl text-left transition-all overflow-hidden group
        ${isSelected
          ? 'bg-dark-700 ring-2'
          : 'bg-dark-800/50 hover:bg-dark-700/50 border border-dark-700/50'
        }
      `}
      style={{ 
        ringColor: isSelected ? voice.color : undefined,
        boxShadow: isSelected ? `0 0 30px ${voice.color}30` : undefined
      }}
    >
      {/* Accent gradient */}
      <div 
        className={`absolute inset-0 opacity-0 transition-opacity ${isSelected ? 'opacity-10' : 'group-hover:opacity-5'}`}
        style={{ background: `linear-gradient(135deg, ${voice.color}40, transparent)` }}
      />
      
      <div className="relative">
        <div className="flex items-center gap-3 mb-2">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: voice.color }}
          />
          <span className="font-semibold text-dark-100">{voice.name}</span>
        </div>
        <p className="text-sm text-dark-400">{voice.description}</p>
      </div>
      
      {/* Selection indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center"
          style={{ backgroundColor: voice.color }}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </motion.div>
      )}
    </motion.button>
  )
}
