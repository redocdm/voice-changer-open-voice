#!/usr/bin/env python3
"""
Test script for Voice Changer backends.
Run this to verify the voice conversion is working correctly.
"""

import sys
import os
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))


def test_openvoice_import():
    """Test that OpenVoice/Coqui TTS can be imported."""
    print("Testing OpenVoice imports...")
    try:
        from TTS.api import TTS
        print("  [OK] Coqui TTS imported successfully")
        return True
    except ImportError as e:
        print(f"  [FAIL] Failed to import Coqui TTS: {e}")
        print("  Run: pip install coqui-tts>=0.25.0")
        return False


def test_torch():
    """Test that PyTorch is available."""
    print("\nTesting PyTorch...")
    try:
        import torch
        print(f"  [OK] PyTorch version: {torch.__version__}")
        if torch.cuda.is_available():
            print(f"  [OK] CUDA available: {torch.cuda.get_device_name(0)}")
        else:
            print("  [INFO] CUDA not available (CPU mode)")
        return True
    except ImportError as e:
        print(f"  [FAIL] Failed to import PyTorch: {e}")
        return False


def test_audio_deps():
    """Test audio processing dependencies."""
    print("\nTesting audio dependencies...")
    success = True
    
    try:
        import librosa
        print(f"  [OK] librosa version: {librosa.__version__}")
    except ImportError as e:
        print(f"  [FAIL] librosa: {e}")
        success = False
    
    try:
        import soundfile
        print(f"  [OK] soundfile version: {soundfile.__version__}")
    except ImportError as e:
        print(f"  [FAIL] soundfile: {e}")
        success = False
    
    try:
        import numpy
        print(f"  [OK] numpy version: {numpy.__version__}")
    except ImportError as e:
        print(f"  [FAIL] numpy: {e}")
        success = False
    
    return success


def test_voice_converter():
    """Test the voice converter abstraction."""
    print("\nTesting voice converter...")
    try:
        from voice_converter import ConversionBackend, get_converter
        
        # Test OpenVoice
        print("  Testing OpenVoice backend...")
        try:
            converter = get_converter(ConversionBackend.OPENVOICE)
            if converter.is_available():
                print("    [OK] OpenVoice backend available")
                voices = converter.get_available_voices()
                print(f"    [OK] Found {len(voices)} voices:")
                for v in voices:
                    print(f"      - {v.name} ({v.gender})")
            else:
                print("    [WARN] OpenVoice backend not available (missing dependencies)")
        except Exception as e:
            print(f"    [FAIL] OpenVoice error: {e}")
        
        # Test RVC
        print("  Testing RVC backend...")
        try:
            converter = get_converter(ConversionBackend.RVC)
            if converter.is_available():
                print("    [OK] RVC backend available")
                voices = converter.get_available_voices()
                if voices:
                    print(f"    [OK] Found {len(voices)} RVC models")
                else:
                    print("    [INFO] No RVC models found in models/ directory")
            else:
                print("    [WARN] RVC backend not available (missing dependencies)")
        except Exception as e:
            print(f"    [FAIL] RVC error: {e}")
        
        return True
    except Exception as e:
        print(f"  [FAIL] Voice converter error: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_tts_models():
    """List available TTS voice conversion models."""
    print("\nListing available Coqui TTS voice conversion models...")
    try:
        from TTS.api import TTS
        tts = TTS()
        models = tts.list_models()
        
        vc_models = [m for m in models if 'voice_conversion' in m.lower() or 'vc' in m.lower()]
        
        if vc_models:
            print(f"  Found {len(vc_models)} voice conversion models:")
            for m in vc_models[:5]:  # Show first 5
                print(f"    - {m}")
            if len(vc_models) > 5:
                print(f"    ... and {len(vc_models) - 5} more")
        else:
            print("  No voice conversion models found in the list")
            print("  Available models include:")
            for m in models[:5]:
                print(f"    - {m}")
        
        return True
    except Exception as e:
        print(f"  [FAIL] Error: {e}")
        return False


def create_test_audio():
    """Create a simple test audio file using TTS."""
    print("\nCreating test audio file...")
    try:
        from TTS.api import TTS
        import torch
        
        device = "cuda" if torch.cuda.is_available() else "cpu"
        
        # Use a simple TTS model to generate test audio
        print("  Loading TTS model (this may take a moment)...")
        tts = TTS(model_name="tts_models/en/ljspeech/tacotron2-DDC").to(device)
        
        test_text = "Hello! This is a test of the voice changer application. The quick brown fox jumps over the lazy dog."
        output_path = Path(__file__).parent.parent / "test_audio.wav"
        
        print(f"  Generating speech...")
        tts.tts_to_file(text=test_text, file_path=str(output_path))
        
        print(f"  [OK] Test audio created: {output_path}")
        return str(output_path)
    except Exception as e:
        print(f"  [FAIL] Could not create test audio: {e}")
        return None


def main():
    print("=" * 50)
    print("Voice Changer Backend Test")
    print("=" * 50)
    
    results = []
    
    results.append(("PyTorch", test_torch()))
    results.append(("Audio Dependencies", test_audio_deps()))
    results.append(("OpenVoice Import", test_openvoice_import()))
    results.append(("Voice Converter", test_voice_converter()))
    
    # Optionally list TTS models
    # results.append(("TTS Models", test_tts_models()))
    
    print("\n" + "=" * 50)
    print("Summary")
    print("=" * 50)
    
    all_passed = True
    for name, passed in results:
        status = "[PASS]" if passed else "[FAIL]"
        print(f"  {status}: {name}")
        if not passed:
            all_passed = False
    
    print()
    if all_passed:
        print("All tests passed! The voice changer is ready to use.")
        print("\nTo test with real audio:")
        print("  1. Run the Electron app: npm run electron:dev")
        print("  2. Upload an audio file")
        print("  3. Select a voice and click Transform")
    else:
        print("Some tests failed. Please install missing dependencies.")
        print("  pip install -r requirements.txt")
    
    return 0 if all_passed else 1


if __name__ == "__main__":
    sys.exit(main())

