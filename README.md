# Voice Changer (OpenVoice)

A desktop application that transforms voices in audio and video files while preserving the original timing, cadence, and rhythm.

[![Platform](https://img.shields.io/badge/Platform-Windows-blue)](https://github.com/redocdm/voice-changer-open-voice)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)
[![Open Source](https://img.shields.io/badge/Open%20Source-Yes-brightgreen)](https://github.com/redocdm/voice-changer-open-voice)

> **Disclaimer:** This software is provided "AS IS" without warranty. Use at your own risk. See [LICENSE](LICENSE) for details.

## Features

- **Voice Conversion**: Transform voices using RVC (Retrieval-based Voice Conversion)
- **4 Voice Options**: 2 male and 2 female voice profiles
- **Preserves Timing**: Maintains original speech pace, rhythm, and cadence
- **Audio & Video Support**: Works with MP3, WAV, FLAC, MP4, MOV, and more
- **Local Processing**: All processing happens on your machine - no uploads required
- **Beautiful UI**: Clean, modern interface with smooth animations

## Voice Profiles

| Voice | Gender | Description |
|-------|--------|-------------|
| Deep | Male | Deep, resonant baritone voice |
| Bright | Male | Clear, energetic tenor voice |
| Warm | Female | Warm, rich alto voice |
| Clear | Female | Bright, soprano voice |

## Requirements

- Windows 10 or later
- 8 GB RAM (16 GB recommended)
- Python 3.9+ (for voice processing)
- FFmpeg (for audio/video handling)
- NVIDIA GPU (optional, for faster processing)

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/voice-changer.git
cd voice-changer
```

### 2. Install Node.js Dependencies

```bash
npm install
```

### 3. Install Python Dependencies

```bash
cd python
pip install -r requirements.txt
cd ..
```

### 4. Install FFmpeg

Download FFmpeg from [ffmpeg.org](https://ffmpeg.org/download.html) and add it to your PATH.

### 5. Add Voice Models

Place your RVC model files (`.pth`) in the `models/` directory:
- `male_deep.pth`
- `male_bright.pth`
- `female_warm.pth`
- `female_clear.pth`

See `models/README.md` for details on obtaining models.

## Development

### Start Development Server

```bash
npm run electron:dev
```

This starts both the Vite dev server and Electron in development mode.

### Build for Production

```bash
npm run electron:build
```

This creates a distributable installer in the `release/` folder.

## Tech Stack

- **Frontend**: React + TypeScript + Tailwind CSS + Framer Motion
- **Desktop**: Electron
- **Voice Processing**: Python + RVC (Retrieval-based Voice Conversion)
- **Audio/Video**: FFmpeg

## How It Works

1. **Upload**: Drop your audio or video file into the app
2. **Select**: Choose one of the 4 voice profiles
3. **Process**: The app extracts the audio, converts the voice using RVC, and maintains the original timing
4. **Save**: Preview and save the transformed file

### Technical Flow

```
Input File → Extract Audio (FFmpeg)
           → Extract F0/Pitch (preserves timing)
           → Voice Conversion (RVC)
           → Re-merge with Video (if applicable)
           → Output File
```

## Tips for Best Results

- **Clear Audio**: Use recordings with minimal background noise
- **Same-Gender Conversion**: Male→Male and Female→Female conversions sound most natural
- **Cross-Gender**: Works but may have slight artifacts due to pitch shifting

## Disclaimer

This software is provided for educational and personal use only. Users are responsible for:
- Ensuring they have rights to any audio/video content they process
- Complying with all applicable laws and regulations
- Respecting intellectual property and privacy rights

**The authors assume no liability for misuse of this technology.**

## License

MIT License - See [LICENSE](LICENSE) for full terms including liability disclaimers.

## Credits

- [RVC Project](https://github.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI) - Voice conversion technology
- [Electron](https://www.electronjs.org/) - Desktop framework
- [FFmpeg](https://ffmpeg.org/) - Audio/video processing

## Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

