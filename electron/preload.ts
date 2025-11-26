import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron'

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

const electronAPI = {
  selectFile: (): Promise<string | null> => 
    ipcRenderer.invoke('select-file'),
  
  saveFile: (defaultName: string): Promise<string | null> => 
    ipcRenderer.invoke('save-file', defaultName),
  
  getFileInfo: (filePath: string): Promise<FileInfo | null> => 
    ipcRenderer.invoke('get-file-info', filePath),
  
  processVoice: (options: ProcessOptions): Promise<ProcessResult> => 
    ipcRenderer.invoke('process-voice', options),
  
  cancelProcessing: (): Promise<boolean> => 
    ipcRenderer.invoke('cancel-processing'),
  
  copyFile: (source: string, dest: string): Promise<boolean> => 
    ipcRenderer.invoke('copy-file', source, dest),
  
  getBackends: (): Promise<Backend[]> =>
    ipcRenderer.invoke('get-backends'),
  
  // Legacy - returns default OpenVoice voices
  getModels: (): Promise<VoiceModel[]> => 
    ipcRenderer.invoke('get-models'),
  
  readAudioFile: (filePath: string): Promise<Buffer | null> => 
    ipcRenderer.invoke('read-audio-file', filePath),
  
  onProcessingProgress: (callback: (progress: number) => void) => {
    const handler = (_event: IpcRendererEvent, progress: number) => callback(progress)
    ipcRenderer.on('processing-progress', handler)
    return () => ipcRenderer.removeListener('processing-progress', handler)
  },
  
  onProcessingStatus: (callback: (status: string) => void) => {
    const handler = (_event: IpcRendererEvent, status: string) => callback(status)
    ipcRenderer.on('processing-status', handler)
    return () => ipcRenderer.removeListener('processing-status', handler)
  }
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
