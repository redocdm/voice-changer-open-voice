import { motion } from 'framer-motion'
import { Cpu, Sparkles, Lock } from 'lucide-react'
import type { Backend } from '../App'

interface BackendSelectorProps {
  backends: Backend[]
  selectedBackend: Backend | null
  onBackendChange: (backend: Backend) => void
}

export function BackendSelector({ 
  backends, 
  selectedBackend, 
  onBackendChange 
}: BackendSelectorProps) {
  if (backends.length <= 1) {
    return null // Don't show if only one backend
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <div className="flex items-center gap-2 mb-3">
        <Cpu size={14} className="text-dark-400" />
        <span className="text-sm font-medium text-dark-400">Conversion Engine</span>
      </div>
      
      <div className="flex gap-3">
        {backends.map((backend) => (
          <BackendCard
            key={backend.id}
            backend={backend}
            isSelected={selectedBackend?.id === backend.id}
            onClick={() => backend.available && onBackendChange(backend)}
          />
        ))}
      </div>
    </motion.div>
  )
}

function BackendCard({
  backend,
  isSelected,
  onClick
}: {
  backend: Backend
  isSelected: boolean
  onClick: () => void
}) {
  const Icon = backend.id === 'openvoice' ? Sparkles : Cpu
  
  return (
    <motion.button
      whileHover={{ scale: backend.available ? 1.02 : 1 }}
      whileTap={{ scale: backend.available ? 0.98 : 1 }}
      onClick={onClick}
      disabled={!backend.available}
      className={`
        flex-1 relative p-4 rounded-xl text-left transition-all
        ${!backend.available 
          ? 'opacity-50 cursor-not-allowed bg-dark-800/30 border border-dark-700/30'
          : isSelected
            ? 'bg-dark-700 ring-2 ring-accent-purple shadow-lg shadow-accent-purple/10'
            : 'bg-dark-800/50 hover:bg-dark-700/50 border border-dark-700/50'
        }
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Icon size={16} className={isSelected ? 'text-accent-purple' : 'text-dark-400'} />
          <span className={`font-medium ${isSelected ? 'text-dark-100' : 'text-dark-300'}`}>
            {backend.name}
          </span>
        </div>
        
        {!backend.available && (
          <Lock size={14} className="text-dark-500" />
        )}
        
        {isSelected && backend.available && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-4 h-4 rounded-full bg-accent-purple flex items-center justify-center"
          >
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
              <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </motion.div>
        )}
      </div>
      
      <p className="text-xs text-dark-500 mt-2 line-clamp-2">
        {backend.description}
      </p>
      
      {!backend.available && (
        <p className="text-xs text-dark-600 mt-2 italic">
          {backend.id === 'rvc' ? 'Add .pth models to enable' : 'Install dependencies'}
        </p>
      )}
    </motion.button>
  )
}

