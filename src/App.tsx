import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FileUpload } from './components/FileUpload'
import { VoiceSelector } from './components/VoiceSelector'
import { ProcessingView } from './components/ProcessingView'
import { ResultView } from './components/ResultView'
import { Header } from './components/Header'
import { Background } from './components/Background'

export interface FileInfo {
  name: string
  path: string
  size: number
  isVideo: boolean
  extension: string
}

export interface VoiceModel {
  id: string
  name: string
  gender: 'male' | 'female' | 'unknown'
  description: string
  color: string
}

export interface Backend {
  id: 'openvoice' | 'rvc'
  name: string
  description: string
  available: boolean
  voices: VoiceModel[]
}

type AppState = 'upload' | 'select-voice' | 'processing' | 'result'

function App() {
  const [appState, setAppState] = useState<AppState>('upload')
  const [selectedFile, setSelectedFile] = useState<FileInfo | null>(null)
  const [selectedVoice, setSelectedVoice] = useState<VoiceModel | null>(null)
  const [selectedBackend, setSelectedBackend] = useState<Backend | null>(null)
  const [backends, setBackends] = useState<Backend[]>([])
  const [outputPath, setOutputPath] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Load available backends
    window.electronAPI.getBackends().then((loadedBackends) => {
      setBackends(loadedBackends)
      // Default to OpenVoice if available
      const defaultBackend = loadedBackends.find(b => b.id === 'openvoice' && b.available)
        || loadedBackends.find(b => b.available)
      if (defaultBackend) {
        setSelectedBackend(defaultBackend)
      }
    })
  }, [])

  const handleFileSelected = useCallback((file: FileInfo) => {
    setSelectedFile(file)
    setAppState('select-voice')
    setError(null)
  }, [])

  const handleVoiceSelected = useCallback((voice: VoiceModel) => {
    setSelectedVoice(voice)
  }, [])

  const handleBackendChange = useCallback((backend: Backend) => {
    setSelectedBackend(backend)
    setSelectedVoice(null) // Reset voice when changing backend
  }, [])

  const handleStartProcessing = useCallback(async () => {
    if (!selectedFile || !selectedVoice || !selectedBackend) return
    
    setAppState('processing')
    setError(null)
    
    try {
      const result = await window.electronAPI.processVoice({
        inputPath: selectedFile.path,
        voiceId: selectedVoice.id,
        backend: selectedBackend.id,
        pitch: 0 // Default pitch, could be configurable
      })
      
      if (result.success) {
        setOutputPath(result.outputPath)
        setAppState('result')
      }
    } catch (err) {
      console.error('Processing error:', err)
      setError(err instanceof Error ? err.message : 'An error occurred during processing')
      setAppState('select-voice')
    }
  }, [selectedFile, selectedVoice, selectedBackend])

  const handleCancel = useCallback(() => {
    window.electronAPI.cancelProcessing()
    setAppState('select-voice')
  }, [])

  const handleReset = useCallback(() => {
    setSelectedFile(null)
    setSelectedVoice(null)
    setOutputPath(null)
    setError(null)
    setAppState('upload')
  }, [])

  const handleBack = useCallback(() => {
    if (appState === 'select-voice') {
      setSelectedFile(null)
      setSelectedVoice(null)
      setAppState('upload')
    } else if (appState === 'result') {
      setOutputPath(null)
      setAppState('select-voice')
    }
  }, [appState])

  // Get current voices based on selected backend
  const currentVoices = selectedBackend?.voices || []

  return (
    <div className="h-full w-full flex flex-col overflow-hidden relative">
      <Background />
      
      <Header 
        appState={appState} 
        onBack={handleBack}
        onReset={handleReset}
        showBack={appState === 'select-voice' || appState === 'result'}
      />
      
      <main className="flex-1 flex items-center justify-center p-8 relative z-10">
        <AnimatePresence mode="wait">
          {appState === 'upload' && (
            <FileUpload 
              key="upload"
              onFileSelected={handleFileSelected} 
            />
          )}
          
          {appState === 'select-voice' && (
            <VoiceSelector
              key="select-voice"
              file={selectedFile!}
              voices={currentVoices}
              selectedVoice={selectedVoice}
              onVoiceSelect={handleVoiceSelected}
              onProcess={handleStartProcessing}
              backends={backends}
              selectedBackend={selectedBackend}
              onBackendChange={handleBackendChange}
              error={error}
            />
          )}
          
          {appState === 'processing' && (
            <ProcessingView
              key="processing"
              file={selectedFile!}
              voice={selectedVoice!}
              onCancel={handleCancel}
            />
          )}
          
          {appState === 'result' && (
            <ResultView
              key="result"
              file={selectedFile!}
              voice={selectedVoice!}
              outputPath={outputPath!}
              onReset={handleReset}
              onProcessAnother={handleBack}
            />
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}

export default App
