#!/usr/bin/env python3
"""
Voice Changer Processor
Main entry point for voice conversion processing.
Supports multiple backends: OpenVoice and RVC.
"""

import argparse
import os
import sys
import tempfile
from pathlib import Path

# Add the python directory to the path
sys.path.insert(0, str(Path(__file__).parent))

from voice_converter import ConversionBackend, get_converter, get_all_available_backends
from audio_utils import extract_audio, merge_audio_video


def print_progress(progress: int):
    """Print progress in a format the Electron app can parse."""
    print(f"PROGRESS:{progress}", flush=True)


def print_status(status: str):
    """Print status in a format the Electron app can parse."""
    print(f"STATUS:{status}", flush=True)


def list_backends():
    """List all available backends and their voices."""
    backends = get_all_available_backends()
    
    print("Available backends:")
    for backend in backends:
        status = "✓" if backend["available"] else "✗"
        print(f"  [{status}] {backend['name']} ({backend['id']})")
        
        if backend["available"] and backend["voices"]:
            for voice in backend["voices"]:
                print(f"      - {voice.id}: {voice.name} ({voice.gender})")
    
    return backends


def main():
    parser = argparse.ArgumentParser(description='Voice Changer Processor')
    parser.add_argument('--input', help='Input audio/video file path')
    parser.add_argument('--output', help='Output file path')
    parser.add_argument('--voice', help='Voice profile ID to use')
    parser.add_argument('--backend', default='openvoice', 
                       choices=['openvoice', 'rvc'],
                       help='Voice conversion backend to use')
    parser.add_argument('--pitch', type=int, default=0, 
                       help='Pitch shift in semitones')
    parser.add_argument('--list-backends', action='store_true',
                       help='List available backends and voices')
    
    # Legacy arguments for backwards compatibility
    parser.add_argument('--model', help='(Legacy) RVC model path')
    parser.add_argument('--index', help='(Legacy) RVC index path')
    
    args = parser.parse_args()
    
    # Handle list backends command
    if args.list_backends:
        list_backends()
        return
    
    # Validate required arguments for conversion
    if not args.input or not args.output:
        parser.error("--input and --output are required for conversion")
    
    input_path = Path(args.input)
    output_path = Path(args.output)
    
    if not input_path.exists():
        print(f"ERROR: Input file not found: {input_path}", file=sys.stderr)
        sys.exit(1)
    
    # Determine backend
    backend_type = ConversionBackend(args.backend)
    
    # Check if input is video
    video_extensions = {'.mp4', '.mov', '.avi', '.mkv', '.webm'}
    is_video = input_path.suffix.lower() in video_extensions
    
    temp_dir = tempfile.mkdtemp()
    
    try:
        print_status("Initializing...")
        print_progress(5)
        
        # Get the converter
        try:
            converter = get_converter(backend_type)
        except ImportError as e:
            print(f"ERROR: Backend not available: {e}", file=sys.stderr)
            print_status("Backend not installed")
            
            # Try fallback to other backend
            other_backend = (ConversionBackend.RVC 
                           if backend_type == ConversionBackend.OPENVOICE 
                           else ConversionBackend.OPENVOICE)
            try:
                print(f"Trying fallback backend: {other_backend.value}")
                converter = get_converter(other_backend)
            except ImportError:
                print("ERROR: No voice conversion backends available", file=sys.stderr)
                sys.exit(1)
        
        if not converter.is_available():
            print(f"ERROR: {converter.name} dependencies not installed", file=sys.stderr)
            sys.exit(1)
        
        print_progress(10)
        print_status(f"Using {converter.name} backend...")
        
        # Extract audio if video
        if is_video:
            print_status("Extracting audio from video...")
            audio_path = Path(temp_dir) / "extracted_audio.wav"
            extract_audio(str(input_path), str(audio_path))
        else:
            audio_path = input_path
        
        print_progress(20)
        print_status("Loading voice profile...")
        
        # Find and load the voice profile
        available_voices = converter.get_available_voices()
        
        target_voice = None
        if args.voice:
            # Find voice by ID
            for voice in available_voices:
                if voice.id == args.voice or args.voice in voice.id:
                    target_voice = voice
                    break
        
        if target_voice is None and available_voices:
            # Use first available voice as default
            target_voice = available_voices[0]
            print(f"Using default voice: {target_voice.name}")
        
        if target_voice is None:
            print("ERROR: No voices available", file=sys.stderr)
            sys.exit(1)
        
        # Load the voice
        converter.load_voice(target_voice)
        
        print_progress(30)
        print_status(f"Converting to {target_voice.name} voice...")
        
        # Perform conversion
        converted_audio_path = Path(temp_dir) / "converted_audio.wav"
        
        def progress_callback(p: float):
            # Map 0-1 progress to 30-85%
            mapped = int(30 + p * 55)
            print_progress(mapped)
        
        converter.convert(
            str(audio_path),
            str(converted_audio_path),
            pitch_shift=args.pitch,
            progress_callback=progress_callback
        )
        
        print_progress(85)
        
        # Merge back with video if needed
        if is_video:
            print_status("Merging audio with video...")
            merge_audio_video(str(input_path), str(converted_audio_path), str(output_path))
        else:
            # Copy or convert audio to output format
            import shutil
            if output_path.suffix.lower() == '.wav':
                shutil.copy(converted_audio_path, output_path)
            else:
                try:
                    from pydub import AudioSegment
                    audio = AudioSegment.from_wav(str(converted_audio_path))
                    audio.export(str(output_path), format=output_path.suffix[1:].lower())
                except ImportError:
                    # Just copy as wav
                    shutil.copy(converted_audio_path, output_path)
        
        print_progress(100)
        print_status("Complete!")
        
    except Exception as e:
        print(f"ERROR: {str(e)}", file=sys.stderr)
        import traceback
        traceback.print_exc(file=sys.stderr)
        sys.exit(1)
        
    finally:
        # Cleanup temp directory
        import shutil
        try:
            shutil.rmtree(temp_dir)
        except:
            pass


if __name__ == '__main__':
    main()
