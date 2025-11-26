import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw, Mic2 } from 'lucide-react'

interface HeaderProps {
  appState: string
  onBack: () => void
  onReset: () => void
  showBack: boolean
}

export function Header({ appState, onBack, onReset, showBack }: HeaderProps) {
  const getTitle = () => {
    switch (appState) {
      case 'upload': return 'Upload Your File'
      case 'select-voice': return 'Choose a Voice'
      case 'processing': return 'Processing...'
      case 'result': return 'Your Result'
      default: return 'Voice Changer'
    }
  }

  return (
    <header className="relative z-20 flex items-center justify-between px-6 py-4 border-b border-dark-700/50">
      <div className="flex items-center gap-4">
        {showBack && (
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-dark-700/50 transition-colors text-dark-400 hover:text-dark-100"
          >
            <ArrowLeft size={20} />
          </motion.button>
        )}
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center">
            <Mic2 size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-dark-100">Voice Changer</h1>
            <motion.p 
              key={appState}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-dark-400"
            >
              {getTitle()}
            </motion.p>
          </div>
        </div>
      </div>
      
      {appState !== 'upload' && appState !== 'processing' && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={onReset}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-700/50 hover:bg-dark-700 transition-colors text-dark-300 hover:text-dark-100 text-sm"
        >
          <RotateCcw size={16} />
          Start Over
        </motion.button>
      )}
    </header>
  )
}

