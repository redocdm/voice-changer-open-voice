import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { spawn, ChildProcess } from 'child_process'
import path from 'path'
import fs from 'fs'

let mainWindow: BrowserWindow | null = null
let pythonProcess: ChildProcess | null = null

const isDev = !app.isPackaged

function getResourcePath(relativePath: string): string {
  if (isDev) {
    return path.join(__dirname, '..', relativePath)
  }
  return path.join(process.resourcesPath, relativePath)
}

function getPythonPath(): string {
  if (isDev) {
    // In development, use system Python
    // On Windows, 'py' is the Python launcher which is more reliably in PATH
    return process.platform === 'win32' ? 'py' : 'python3'
  }
  // In production, use bundled Python
  if (process.platform === 'win32') {
    return path.join(process.resourcesPath, 'python', 'python.exe')
  }
  return path.join(process.resourcesPath, 'python', 'bin', 'python3')
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 700,
    backgroundColor: '#0d0d0f',
    titleBarStyle: 'hiddenInset',
    frame: process.platform === 'darwin' ? false : true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (pythonProcess) {
    pythonProcess.kill()
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow()
  }
})

// IPC Handlers

ipcMain.handle('select-file', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile'],
    filters: [
      { name: 'Audio/Video Files', extensions: ['mp3', 'wav', 'flac', 'ogg', 'm4a', 'mp4', 'mov', 'avi', 'mkv', 'webm'] },
      { name: 'Audio Files', extensions: ['mp3', 'wav', 'flac', 'ogg', 'm4a'] },
      { name: 'Video Files', extensions: ['mp4', 'mov', 'avi', 'mkv', 'webm'] },
    ]
  })
  
  if (result.canceled || result.filePaths.length === 0) {
    return null
  }
  
  return result.filePaths[0]
})

ipcMain.handle('save-file', async (_event, defaultName: string) => {
  const ext = path.extname(defaultName)
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: defaultName,
    filters: [
      { name: 'Output File', extensions: [ext.slice(1)] }
    ]
  })
  
  if (result.canceled || !result.filePath) {
    return null
  }
  
  return result.filePath
})

ipcMain.handle('get-file-info', async (_event, filePath: string) => {
  try {
    const stats = fs.statSync(filePath)
    const ext = path.extname(filePath).toLowerCase()
    const isVideo = ['.mp4', '.mov', '.avi', '.mkv', '.webm'].includes(ext)
    
    return {
      name: path.basename(filePath),
      path: filePath,
      size: stats.size,
      isVideo,
      extension: ext
    }
  } catch (error) {
    console.error('Error getting file info:', error)
    return null
  }
})

ipcMain.handle('process-voice', async (_event, options: {
  inputPath: string
  voiceId: string
  backend: 'openvoice' | 'rvc'
  pitch: number
}) => {
  return new Promise((resolve, reject) => {
    const pythonScript = getResourcePath('python/processor.py')
    const pythonPath = getPythonPath()
    
    // Create temp output path
    const inputExt = path.extname(options.inputPath)
    const tempDir = app.getPath('temp')
    const outputPath = path.join(tempDir, `voice_output_${Date.now()}${inputExt}`)
    
    const args = [
      pythonScript,
      '--input', options.inputPath,
      '--output', outputPath,
      '--voice', options.voiceId,
      '--backend', options.backend,
      '--pitch', options.pitch.toString()
    ]
    
    console.log('Starting Python process:', pythonPath, args)
    
    pythonProcess = spawn(pythonPath, args)
    
    let stdout = ''
    let stderr = ''
    
    pythonProcess.stdout?.on('data', (data) => {
      const message = data.toString()
      stdout += message
      console.log('Python stdout:', message)
      
      // Parse progress updates
      const progressMatch = message.match(/PROGRESS:(\d+)/)
      if (progressMatch) {
        mainWindow?.webContents.send('processing-progress', parseInt(progressMatch[1]))
      }
      
      const statusMatch = message.match(/STATUS:(.+)/)
      if (statusMatch) {
        mainWindow?.webContents.send('processing-status', statusMatch[1].trim())
      }
    })
    
    pythonProcess.stderr?.on('data', (data) => {
      stderr += data.toString()
      console.error('Python stderr:', data.toString())
    })
    
    pythonProcess.on('close', (code) => {
      pythonProcess = null
      
      if (code === 0 && fs.existsSync(outputPath)) {
        resolve({ success: true, outputPath })
      } else {
        reject(new Error(stderr || `Process exited with code ${code}`))
      }
    })
    
    pythonProcess.on('error', (error) => {
      pythonProcess = null
      reject(error)
    })
  })
})

ipcMain.handle('cancel-processing', async () => {
  if (pythonProcess) {
    pythonProcess.kill()
    pythonProcess = null
    return true
  }
  return false
})

ipcMain.handle('copy-file', async (_event, sourcePath: string, destPath: string) => {
  try {
    fs.copyFileSync(sourcePath, destPath)
    return true
  } catch (error) {
    console.error('Error copying file:', error)
    return false
  }
})

ipcMain.handle('get-backends', async () => {
  // Return available backends and their voices
  return [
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
      available: checkRVCModelsExist(),
      voices: getRVCVoices()
    }
  ]
})

// Legacy handler for backwards compatibility
ipcMain.handle('get-models', async () => {
  // Return OpenVoice voices by default
  return [
    { id: 'openvoice_male_deep', name: 'Deep', gender: 'male', description: 'Deep, resonant male voice', color: '#3b82f6' },
    { id: 'openvoice_male_bright', name: 'Bright', gender: 'male', description: 'Clear, energetic male voice', color: '#06b6d4' },
    { id: 'openvoice_female_warm', name: 'Warm', gender: 'female', description: 'Warm, rich female voice', color: '#ec4899' },
    { id: 'openvoice_female_clear', name: 'Clear', gender: 'female', description: 'Bright, clear female voice', color: '#a855f7' },
  ]
})

ipcMain.handle('read-audio-file', async (_event, filePath: string) => {
  try {
    const buffer = fs.readFileSync(filePath)
    return buffer
  } catch (error) {
    console.error('Error reading audio file:', error)
    return null
  }
})

// Helper functions

function checkRVCModelsExist(): boolean {
  const modelsDir = getResourcePath('models')
  const expectedModels = ['male_deep.pth', 'male_bright.pth', 'female_warm.pth', 'female_clear.pth']
  
  try {
    for (const model of expectedModels) {
      if (fs.existsSync(path.join(modelsDir, model))) {
        return true
      }
    }
  } catch {
    return false
  }
  
  return false
}

function getRVCVoices(): Array<{id: string, name: string, gender: string, description: string, color: string}> {
  const modelsDir = getResourcePath('models')
  const voices: Array<{id: string, name: string, gender: string, description: string, color: string}> = []
  
  const modelMap: Record<string, {name: string, gender: string, description: string, color: string}> = {
    'male_deep': { name: 'Deep', gender: 'male', description: 'Deep, resonant baritone voice', color: '#3b82f6' },
    'male_bright': { name: 'Bright', gender: 'male', description: 'Clear, energetic tenor voice', color: '#06b6d4' },
    'female_warm': { name: 'Warm', gender: 'female', description: 'Warm, rich alto voice', color: '#ec4899' },
    'female_clear': { name: 'Clear', gender: 'female', description: 'Bright, soprano voice', color: '#a855f7' },
  }
  
  try {
    const files = fs.readdirSync(modelsDir)
    
    for (const file of files) {
      if (file.endsWith('.pth')) {
        const modelId = file.replace('.pth', '')
        const modelInfo = modelMap[modelId]
        
        if (modelInfo) {
          voices.push({
            id: `rvc_${modelId}`,
            ...modelInfo
          })
        } else {
          // Custom model
          voices.push({
            id: `rvc_${modelId}`,
            name: modelId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
            gender: 'unknown',
            description: `Custom RVC model: ${modelId}`,
            color: '#9ca3af'
          })
        }
      }
    }
  } catch {
    // Models directory doesn't exist or can't be read
  }
  
  return voices
}
