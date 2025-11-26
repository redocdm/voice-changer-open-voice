"""
Audio utility functions for the voice changer.
Handles audio extraction, conversion, and video merging using FFmpeg.
"""

import subprocess
import os
from pathlib import Path
from typing import Optional, Tuple


def get_ffmpeg_path() -> str:
    """Get the path to FFmpeg executable."""
    # Try to find ffmpeg in PATH
    import shutil
    ffmpeg_path = shutil.which('ffmpeg')
    if ffmpeg_path:
        return ffmpeg_path
    
    # Check common locations on Windows
    common_paths = [
        r'C:\ffmpeg\bin\ffmpeg.exe',
        r'C:\Program Files\ffmpeg\bin\ffmpeg.exe',
        r'C:\Program Files (x86)\ffmpeg\bin\ffmpeg.exe',
    ]
    
    for path in common_paths:
        if os.path.exists(path):
            return path
    
    raise FileNotFoundError(
        "FFmpeg not found. Please install FFmpeg and add it to your PATH. "
        "Download from: https://ffmpeg.org/download.html"
    )


def get_audio_info(file_path: str) -> dict:
    """
    Get audio information from a file.
    
    Returns:
        dict with keys: duration, sample_rate, channels, codec
    """
    import json
    
    ffprobe = get_ffmpeg_path().replace('ffmpeg', 'ffprobe')
    
    cmd = [
        ffprobe,
        '-v', 'quiet',
        '-print_format', 'json',
        '-show_streams',
        '-select_streams', 'a:0',
        file_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        raise RuntimeError(f"FFprobe failed: {result.stderr}")
    
    data = json.loads(result.stdout)
    
    if not data.get('streams'):
        raise ValueError("No audio stream found in file")
    
    stream = data['streams'][0]
    
    return {
        'duration': float(stream.get('duration', 0)),
        'sample_rate': int(stream.get('sample_rate', 44100)),
        'channels': int(stream.get('channels', 2)),
        'codec': stream.get('codec_name', 'unknown')
    }


def extract_audio(
    input_path: str, 
    output_path: str,
    sample_rate: int = 44100,
    mono: bool = False
) -> None:
    """
    Extract audio from a video file.
    
    Args:
        input_path: Path to input video file
        output_path: Path to output audio file (WAV)
        sample_rate: Target sample rate
        mono: If True, convert to mono
    """
    ffmpeg = get_ffmpeg_path()
    
    cmd = [
        ffmpeg,
        '-i', input_path,
        '-vn',  # No video
        '-acodec', 'pcm_s16le',  # WAV format
        '-ar', str(sample_rate),
        '-y',  # Overwrite output
    ]
    
    if mono:
        cmd.extend(['-ac', '1'])
    
    cmd.append(output_path)
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg audio extraction failed: {result.stderr}")


def merge_audio_video(
    video_path: str,
    audio_path: str,
    output_path: str
) -> None:
    """
    Merge new audio with original video.
    
    Args:
        video_path: Path to original video file
        audio_path: Path to new audio file
        output_path: Path to output video file
    """
    ffmpeg = get_ffmpeg_path()
    
    cmd = [
        ffmpeg,
        '-i', video_path,
        '-i', audio_path,
        '-c:v', 'copy',  # Copy video stream without re-encoding
        '-c:a', 'aac',   # Encode audio as AAC
        '-b:a', '192k',  # Audio bitrate
        '-map', '0:v:0', # Use video from first input
        '-map', '1:a:0', # Use audio from second input
        '-shortest',     # Match duration to shortest stream
        '-y',            # Overwrite output
        output_path
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg merge failed: {result.stderr}")


def convert_audio_format(
    input_path: str,
    output_path: str,
    sample_rate: Optional[int] = None,
    channels: Optional[int] = None
) -> None:
    """
    Convert audio to a different format.
    
    Args:
        input_path: Path to input audio file
        output_path: Path to output audio file
        sample_rate: Optional target sample rate
        channels: Optional target channel count
    """
    ffmpeg = get_ffmpeg_path()
    
    cmd = [ffmpeg, '-i', input_path]
    
    if sample_rate:
        cmd.extend(['-ar', str(sample_rate)])
    
    if channels:
        cmd.extend(['-ac', str(channels)])
    
    cmd.extend(['-y', output_path])
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    
    if result.returncode != 0:
        raise RuntimeError(f"FFmpeg conversion failed: {result.stderr}")


def normalize_audio(input_path: str, output_path: str, target_db: float = -3.0) -> None:
    """
    Normalize audio volume.
    
    Args:
        input_path: Path to input audio file
        output_path: Path to output audio file
        target_db: Target peak dB level
    """
    ffmpeg = get_ffmpeg_path()
    
    # First pass: analyze volume
    cmd_analyze = [
        ffmpeg,
        '-i', input_path,
        '-af', 'volumedetect',
        '-f', 'null',
        '-'
    ]
    
    result = subprocess.run(cmd_analyze, capture_output=True, text=True)
    
    # Parse max_volume from stderr
    import re
    match = re.search(r'max_volume: ([-\d.]+) dB', result.stderr)
    
    if match:
        max_volume = float(match.group(1))
        adjustment = target_db - max_volume
        
        # Second pass: apply volume adjustment
        cmd_normalize = [
            ffmpeg,
            '-i', input_path,
            '-af', f'volume={adjustment}dB',
            '-y',
            output_path
        ]
        
        result = subprocess.run(cmd_normalize, capture_output=True, text=True)
        
        if result.returncode != 0:
            raise RuntimeError(f"FFmpeg normalization failed: {result.stderr}")
    else:
        # If analysis fails, just copy the file
        import shutil
        shutil.copy(input_path, output_path)

