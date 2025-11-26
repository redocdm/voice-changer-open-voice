# Voice Models

This directory contains voice models for the Voice Changer app.

The app supports **two conversion backends**:

## 1. OpenVoice (Default - Recommended)

OpenVoice is the default backend and works out of the box with built-in voices:

| Voice | Gender | Description |
|-------|--------|-------------|
| Deep | Male | Deep, resonant male voice |
| Bright | Male | Clear, energetic male voice |
| Warm | Female | Warm, rich female voice |
| Clear | Female | Bright, clear female voice |

**Advantages:**
- No additional models needed
- Good cross-gender conversion quality
- Easy setup - just install Python dependencies

**Setup:**
```bash
pip install coqui-tts>=0.25.0
```

---

## 2. RVC (Optional - For Custom Voices)

RVC (Retrieval-based Voice Conversion) allows you to use custom trained voice models.

### RVC Model Files

Place your RVC model files here:

| File Name | Voice Type | Description |
|-----------|------------|-------------|
| `male_deep.pth` | Male - Deep | Deep, resonant baritone voice |
| `male_bright.pth` | Male - Bright | Clear, energetic tenor voice |
| `female_warm.pth` | Female - Warm | Warm, rich alto voice |
| `female_clear.pth` | Female - Clear | Bright, soprano voice |

### Where to Get RVC Models

#### Option 1: Train Your Own Models
Use the [RVC WebUI](https://github.com/RVC-Project/Retrieval-based-Voice-Conversion-WebUI) to train custom voice models:
1. Collect 10-30 minutes of clean voice recordings
2. Follow the RVC training guide
3. Export the `.pth` model files

#### Option 2: Use Open Datasets
Train on royalty-free voice datasets:
- [LibriSpeech](https://www.openslr.org/12/) - 1000+ hours of read English speech (CC BY 4.0)
- [VCTK Corpus](https://datashare.ed.ac.uk/handle/10283/2651) - 110 English speakers
- [Common Voice](https://commonvoice.mozilla.org/) - Mozilla's crowdsourced dataset (CC0)

#### Option 3: Community Models
Download pre-trained RVC models from:
- [Hugging Face RVC Models](https://huggingface.co/models?search=rvc)
- [voice-models.com](https://voice-models.com/)

**Note:** When using pre-trained models, ensure you have the rights to use them.

### RVC Model Format

Each model should be:
- PyTorch checkpoint file (`.pth`)
- Typically 40-60 MB per model
- Optionally paired with an `.index` file for better quality

---

## Comparison: OpenVoice vs RVC

| Feature | OpenVoice | RVC |
|---------|-----------|-----|
| Setup | Easy (pip install) | Requires model files |
| Built-in voices | ✅ Yes | ❌ No |
| Custom voices | ❌ No | ✅ Yes |
| Cross-gender quality | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Same-gender quality | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Model size | ~100MB total | ~50MB per voice |

**Recommendation:** Start with OpenVoice. Add RVC models later if you need specific custom voices.
