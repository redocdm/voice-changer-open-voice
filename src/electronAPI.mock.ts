/**
 * Mock electronAPI for browser-only development/testing.
 * In Electron, the real API is injected via preload script.
 */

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

export interface ProcessOptions {
  inputPath: string
  voiceId: string
  backend: 'openvoice' | 'rvc'
  pitch: number
}

export interface ProcessResult {
  success: boolean
  outputPath: string
}

const mockBackends: Backend[] = [
  {
    id: 'openvoice',
    name: 'OpenVoice',
    description: 'Built-in voices, easy setup, good cross-gender conversion',
    available: true,
    voices: [
      { id: 'openvoice_male_deep', name: 'Deep', gender: 'male', description: 'Deep, resonant male voice', color: '#3b82f6' },
      { id: 'openvoice_male_bright', name: 'Bright', gender: 'male', description: 'Clear, energetic male voice', color: '#06b6d4' },
      { id: 'openvoice_female_warm', name: 'Warm', gender: 'female', description: 'Warm, rich female voice', color: '#ec4899' },
      { id: 'openvoice_female_clear', name: 'Clear', gender: 'female', description: 'Bright, clear female voice', color: '#a855f7' },
    ]
  },
  {
    id: 'rvc',
    name: 'RVC',
    description: 'Custom trained models, highest quality same-gender conversion',
    available: false, // Simulating no RVC models installed
    voices: []
  }
]

let progressCallbacks: ((progress: number) => void)[] = []
let statusCallbacks: ((status: string) => void)[] = []

const mockElectronAPI = {
  selectFile: async (): Promise<string | null> => {
    return 'C:/mock/audio/sample.mp3'
  },
  
  saveFile: async (defaultName: string): Promise<string | null> => {
    console.log('Mock: Would save file as:', defaultName)
    return `C:/mock/output/${defaultName}`
  },
  
  getFileInfo: async (filePath: string): Promise<FileInfo | null> => {
    const name = filePath.split(/[/\\]/).pop() || 'sample.mp3'
    const ext = name.split('.').pop()?.toLowerCase() || 'mp3'
    const isVideo = ['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext)
    
    return {
      name,
      path: filePath,
      size: 5 * 1024 * 1024,
      isVideo,
      extension: `.${ext}`
    }
  },
  
  processVoice: async (options: ProcessOptions): Promise<ProcessResult> => {
    console.log('Mock: Processing voice with options:', options)
    
    const statuses = [
      'Initializing...',
      `Using ${options.backend === 'openvoice' ? 'OpenVoice' : 'RVC'} backend...`,
      'Loading voice profile...',
      'Converting voice...',
      'Finalizing...',
      'Complete!'
    ]
    
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(resolve => setTimeout(resolve, 80))
      progressCallbacks.forEach(cb => cb(i))
      
      const statusIndex = Math.floor(i / 20)
      if (statusIndex < statuses.length) {
        statusCallbacks.forEach(cb => cb(statuses[statusIndex]))
      }
    }
    
    return {
      success: true,
      outputPath: options.inputPath.replace(/(\.[^.]+)$/, `_${options.voiceId}$1`)
    }
  },
  
  cancelProcessing: async (): Promise<boolean> => {
    console.log('Mock: Processing cancelled')
    return true
  },
  
  copyFile: async (source: string, dest: string): Promise<boolean> => {
    console.log('Mock: Would copy', source, 'to', dest)
    return true
  },
  
  getBackends: async (): Promise<Backend[]> => {
    return mockBackends
  },
  
  // Legacy
  getModels: async (): Promise<VoiceModel[]> => {
    return mockBackends[0].voices
  },
  
  readAudioFile: async (filePath: string): Promise<ArrayBuffer | null> => {
    console.log('Mock: Would read audio file:', filePath)
    return null
  },
  
  onProcessingProgress: (callback: (progress: number) => void) => {
    progressCallbacks.push(callback)
    return () => {
      progressCallbacks = progressCallbacks.filter(cb => cb !== callback)
    }
  },
  
  onProcessingStatus: (callback: (status: string) => void) => {
    statusCallbacks.push(callback)
    return () => {
      statusCallbacks = statusCallbacks.filter(cb => cb !== callback)
    }
  }
}

export function installMockElectronAPI() {
  if (typeof window !== 'undefined' && !window.electronAPI) {
    console.log('Running in browser mode - using mock electronAPI')
    ;(window as unknown as { electronAPI: typeof mockElectronAPI }).electronAPI = mockElectronAPI
  }
}
