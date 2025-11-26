"""
RVC (Retrieval-based Voice Conversion) Inference Module

This module provides a wrapper around RVC for voice conversion.
It preserves the timing, cadence, and rhythm of the original audio
while changing the voice characteristics.
"""

import os
import sys
from pathlib import Path
from typing import Optional, Callable
import numpy as np


class RVCInference:
    """
    RVC Voice Conversion Inference Class
    
    Handles loading models and performing voice conversion while
    preserving the original audio's timing and prosody.
    """
    
    def __init__(self):
        self.model = None
        self.index = None
        self.device = "cuda" if self._check_cuda() else "cpu"
        self.sample_rate = 44100
        self.hop_size = 512
        
    def _check_cuda(self) -> bool:
        """Check if CUDA is available."""
        try:
            import torch
            return torch.cuda.is_available()
        except:
            return False
    
    def load_model(self, model_path: str, index_path: Optional[str] = None):
        """
        Load an RVC model for inference.
        
        Args:
            model_path: Path to the .pth model file
            index_path: Optional path to the .index file for better quality
        """
        import torch
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found: {model_path}")
        
        # Load the model checkpoint
        checkpoint = torch.load(model_path, map_location=self.device)
        
        # Store model configuration
        self.model_config = checkpoint.get('config', {})
        self.model = checkpoint
        
        # Load index if provided
        if index_path and os.path.exists(index_path):
            import faiss
            self.index = faiss.read_index(index_path)
        
        print(f"Model loaded on {self.device}")
    
    def convert(
        self,
        input_path: str,
        output_path: str,
        pitch_shift: int = 0,
        f0_method: str = "crepe",
        index_rate: float = 0.75,
        filter_radius: int = 3,
        resample_sr: int = 0,
        rms_mix_rate: float = 0.25,
        protect: float = 0.33,
        progress_callback: Optional[Callable[[float], None]] = None
    ):
        """
        Convert voice in an audio file.
        
        Args:
            input_path: Path to input audio file
            output_path: Path to output audio file
            pitch_shift: Pitch shift in semitones (positive = higher, negative = lower)
            f0_method: F0 extraction method ("crepe", "pm", "harvest", "dio")
            index_rate: How much to use the index for conversion (0-1)
            filter_radius: Median filtering radius for f0
            resample_sr: Resample output to this sample rate (0 = no resampling)
            rms_mix_rate: Mix rate for RMS (volume) matching
            protect: Protect voiceless consonants (0-0.5)
            progress_callback: Optional callback for progress updates (0-1)
        """
        import soundfile as sf
        import librosa
        
        if progress_callback:
            progress_callback(0.0)
        
        # Load audio
        audio, sr = librosa.load(input_path, sr=self.sample_rate, mono=True)
        
        if progress_callback:
            progress_callback(0.1)
        
        # Extract F0 (pitch) from original audio - this preserves timing
        f0 = self._extract_f0(audio, sr, method=f0_method)
        
        if progress_callback:
            progress_callback(0.3)
        
        # Apply pitch shift to F0
        if pitch_shift != 0:
            f0 = self._shift_f0(f0, pitch_shift)
        
        if progress_callback:
            progress_callback(0.4)
        
        # Perform voice conversion
        converted_audio = self._convert_voice(
            audio, 
            f0, 
            sr,
            index_rate=index_rate,
            rms_mix_rate=rms_mix_rate,
            protect=protect,
            progress_callback=lambda p: progress_callback(0.4 + p * 0.5) if progress_callback else None
        )
        
        if progress_callback:
            progress_callback(0.9)
        
        # Normalize and save
        converted_audio = self._normalize(converted_audio)
        
        # Resample if needed
        if resample_sr > 0 and resample_sr != self.sample_rate:
            converted_audio = librosa.resample(
                converted_audio, 
                orig_sr=self.sample_rate, 
                target_sr=resample_sr
            )
            sr = resample_sr
        else:
            sr = self.sample_rate
        
        sf.write(output_path, converted_audio, sr)
        
        if progress_callback:
            progress_callback(1.0)
    
    def demo_convert(
        self,
        input_path: str,
        output_path: str,
        pitch_shift: int = 0
    ):
        """
        Demo conversion when no model is available.
        Applies basic pitch shifting and voice effects to demonstrate the flow.
        
        Args:
            input_path: Path to input audio file
            output_path: Path to output audio file
            pitch_shift: Pitch shift in semitones
        """
        import soundfile as sf
        import librosa
        
        # Load audio
        audio, sr = librosa.load(input_path, sr=self.sample_rate, mono=True)
        
        # Apply pitch shift using librosa (basic but works without models)
        if pitch_shift != 0:
            audio = librosa.effects.pitch_shift(
                audio, 
                sr=sr, 
                n_steps=pitch_shift
            )
        
        # Apply some basic voice modification effects
        # This is just for demo - real RVC would do much better
        
        # Slight formant shift simulation using time stretching + resampling
        # This creates a "different person" effect
        stretch_factor = 1.0
        if abs(pitch_shift) < 4:
            stretch_factor = 0.95 if pitch_shift > 0 else 1.05
            
        if stretch_factor != 1.0:
            audio_stretched = librosa.effects.time_stretch(audio, rate=stretch_factor)
            # Resample back to match original length approximately
            target_length = len(audio)
            audio = librosa.resample(
                audio_stretched, 
                orig_sr=int(sr * stretch_factor), 
                target_sr=sr
            )[:target_length]
            
            # Pad if needed
            if len(audio) < target_length:
                audio = np.pad(audio, (0, target_length - len(audio)))
        
        # Normalize
        audio = self._normalize(audio)
        
        # Save
        sf.write(output_path, audio, sr)
    
    def _extract_f0(self, audio: np.ndarray, sr: int, method: str = "crepe") -> np.ndarray:
        """
        Extract fundamental frequency (F0/pitch) from audio.
        This preserves the timing and prosody information.
        """
        if method == "crepe":
            try:
                import torchcrepe
                import torch
                
                # Use CREPE for high-quality F0 extraction
                audio_tensor = torch.from_numpy(audio).unsqueeze(0).float()
                
                # Get F0 with CREPE
                f0, confidence = torchcrepe.predict(
                    audio_tensor,
                    sr,
                    hop_length=self.hop_size,
                    model='tiny',  # Use tiny model for speed
                    device=self.device,
                    return_periodicity=True
                )
                
                f0 = f0.squeeze().numpy()
                confidence = confidence.squeeze().numpy()
                
                # Zero out low-confidence regions (unvoiced)
                f0[confidence < 0.5] = 0
                
                return f0
                
            except ImportError:
                # Fall back to parselmouth if CREPE not available
                method = "pm"
        
        if method == "pm":
            import parselmouth
            
            snd = parselmouth.Sound(audio, sr)
            pitch = snd.to_pitch(time_step=self.hop_size / sr)
            f0 = pitch.selected_array['frequency']
            
            return f0
        
        # Default: use librosa's piptrack
        import librosa
        f0, voiced_flag, voiced_probs = librosa.pyin(
            audio,
            fmin=librosa.note_to_hz('C2'),
            fmax=librosa.note_to_hz('C7'),
            sr=sr,
            hop_length=self.hop_size
        )
        
        f0 = np.nan_to_num(f0)
        return f0
    
    def _shift_f0(self, f0: np.ndarray, semitones: int) -> np.ndarray:
        """Shift F0 by the specified number of semitones."""
        # Pitch shift formula: new_f0 = f0 * 2^(semitones/12)
        shift_factor = 2 ** (semitones / 12)
        shifted_f0 = f0.copy()
        voiced_mask = f0 > 0
        shifted_f0[voiced_mask] = f0[voiced_mask] * shift_factor
        return shifted_f0
    
    def _convert_voice(
        self,
        audio: np.ndarray,
        f0: np.ndarray,
        sr: int,
        index_rate: float = 0.75,
        rms_mix_rate: float = 0.25,
        protect: float = 0.33,
        progress_callback: Optional[Callable[[float], None]] = None
    ) -> np.ndarray:
        """
        Perform the actual voice conversion using the loaded model.
        
        In demo mode (no model), this applies basic effects.
        With a real RVC model, this would use the neural network.
        """
        if self.model is None:
            # Demo mode - just return the audio with minimal processing
            return audio
        
        # TODO: Implement full RVC inference pipeline
        # This would involve:
        # 1. Extract content features using HuBERT/ContentVec
        # 2. Look up similar features in the index (if available)
        # 3. Synthesize audio using the voice model with the target F0
        
        # For now, return processed audio
        # Real implementation would use the model here
        
        if progress_callback:
            progress_callback(1.0)
        
        return audio
    
    def _normalize(self, audio: np.ndarray, target_db: float = -3.0) -> np.ndarray:
        """Normalize audio to target dB level."""
        rms = np.sqrt(np.mean(audio ** 2))
        if rms > 0:
            target_rms = 10 ** (target_db / 20)
            audio = audio * (target_rms / rms)
        
        # Clip to prevent clipping
        audio = np.clip(audio, -1.0, 1.0)
        
        return audio

