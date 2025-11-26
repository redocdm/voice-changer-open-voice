import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, FileAudio, FileVideo, Sparkles } from 'lucide-react'
import type { FileInfo } from '../App'

interface FileUploadProps {
  onFileSelected: (file: FileInfo) => void
}

export function FileUpload({ onFileSelected }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleFileDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      const fileInfo = await window.electronAPI.getFileInfo(file.path)
      if (fileInfo) {
        onFileSelected(fileInfo)
      }
    }
  }, [onFileSelected])

  const handleBrowseClick = async () => {
    const filePath = await window.electronAPI.selectFile()
    if (filePath) {
      const fileInfo = await window.electronAPI.getFileInfo(filePath)
      if (fileInfo) {
        onFileSelected(fileInfo)
      }
    }
  }

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: handleFileDrop,
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
    accept: {
      'audio/*': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
      'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm']
    },
    multiple: false,
    noClick: true
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="w-full max-w-2xl"
    >
      <div
        {...getRootProps()}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300
          ${isDragging 
            ? 'border-accent-purple bg-accent-purple/10 scale-[1.02]' 
            : 'border-dark-600 hover:border-dark-500 bg-dark-800/50'
          }
        `}
      >
        <input {...getInputProps()} />
        
        {/* Decorative gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent-purple/5 via-transparent to-accent-blue/5 pointer-events-none" />
        
        <div className="relative p-12 flex flex-col items-center text-center">
          {/* Animated icon */}
          <motion.div
            animate={isDragging ? { scale: 1.1, y: -5 } : { scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className={`
              w-20 h-20 rounded-2xl flex items-center justify-center mb-6
              ${isDragging 
                ? 'bg-accent-purple/20' 
                : 'bg-gradient-to-br from-dark-700 to-dark-800'
              }
            `}
          >
            <Upload 
              size={32} 
              className={isDragging ? 'text-accent-purple' : 'text-dark-400'} 
            />
          </motion.div>
          
          <h2 className="text-xl font-semibold text-dark-100 mb-2">
            {isDragging ? 'Drop your file here' : 'Drop your audio or video file'}
          </h2>
          
          <p className="text-dark-400 mb-6 max-w-md">
            Upload an audio or video file to transform the voice while keeping the original timing and rhythm
          </p>
          
          {/* Browse button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleBrowseClick}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue text-white font-medium flex items-center gap-2 shadow-lg shadow-accent-purple/25 hover:shadow-accent-purple/40 transition-shadow"
          >
            <Sparkles size={18} />
            Browse Files
          </motion.button>
          
          {/* Supported formats */}
          <div className="mt-8 flex items-center gap-6 text-sm text-dark-500">
            <div className="flex items-center gap-2">
              <FileAudio size={16} />
              <span>MP3, WAV, FLAC, OGG</span>
            </div>
            <div className="flex items-center gap-2">
              <FileVideo size={16} />
              <span>MP4, MOV, AVI, MKV</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6 p-4 rounded-xl bg-dark-800/30 border border-dark-700/50"
      >
        <p className="text-sm text-dark-400 text-center">
          <span className="text-accent-cyan">Tip:</span> For best results, use clear audio with minimal background noise. 
          Same-gender voice conversions produce the most natural results.
        </p>
      </motion.div>
    </motion.div>
  )
}

