"""
Voice Converter Abstract Base Class and Factory

This module provides a unified interface for different voice conversion backends:
- OpenVoice: Built-in voices, easy setup, good cross-gender conversion
- RVC: Custom trained models, community models, highly customizable
"""

from abc import ABC, abstractmethod
from typing import Optional, Callable, List, Dict, Any
from dataclasses import dataclass
from enum import Enum


class ConversionBackend(Enum):
    """Available voice conversion backends."""
    OPENVOICE = "openvoice"
    RVC = "rvc"


@dataclass
class VoiceProfile:
    """Represents a voice profile/model."""
    id: str
    name: str
    gender: str  # 'male' or 'female'
    description: str
    color: str  # UI color
    backend: ConversionBackend
    model_path: Optional[str] = None  # For RVC models
    speaker_key: Optional[str] = None  # For OpenVoice speakers


class VoiceConverter(ABC):
    """
    Abstract base class for voice conversion backends.
    
    All voice converters must implement these methods to ensure
    consistent behavior across different backends.
    """
    
    @abstractmethod
    def get_available_voices(self) -> List[VoiceProfile]:
        """
        Get list of available voice profiles for this backend.
        
        Returns:
            List of VoiceProfile objects
        """
        pass
    
    @abstractmethod
    def load_voice(self, voice: VoiceProfile) -> None:
        """
        Load a voice profile/model for conversion.
        
        Args:
            voice: The VoiceProfile to load
        """
        pass
    
    @abstractmethod
    def convert(
        self,
        input_path: str,
        output_path: str,
        pitch_shift: int = 0,
        progress_callback: Optional[Callable[[float], None]] = None
    ) -> None:
        """
        Convert voice in an audio file.
        
        Args:
            input_path: Path to input audio file
            output_path: Path to output audio file
            pitch_shift: Pitch shift in semitones
            progress_callback: Optional callback for progress updates (0.0 to 1.0)
        """
        pass
    
    @abstractmethod
    def is_available(self) -> bool:
        """
        Check if this backend is available (dependencies installed).
        
        Returns:
            True if backend can be used, False otherwise
        """
        pass
    
    @property
    @abstractmethod
    def name(self) -> str:
        """Human-readable name of this backend."""
        pass
    
    @property
    @abstractmethod
    def backend_type(self) -> ConversionBackend:
        """The backend type enum value."""
        pass


def get_converter(backend: ConversionBackend) -> VoiceConverter:
    """
    Factory function to get a voice converter instance.
    
    Args:
        backend: The backend type to use
        
    Returns:
        VoiceConverter instance for the specified backend
        
    Raises:
        ValueError: If backend is not supported
        ImportError: If backend dependencies are not installed
    """
    if backend == ConversionBackend.OPENVOICE:
        from openvoice_converter import OpenVoiceConverter
        return OpenVoiceConverter()
    elif backend == ConversionBackend.RVC:
        from rvc_converter import RVCConverter
        return RVCConverter()
    else:
        raise ValueError(f"Unknown backend: {backend}")


def get_all_available_backends() -> List[Dict[str, Any]]:
    """
    Get information about all available backends.
    
    Returns:
        List of dicts with backend info and availability status
    """
    backends = []
    
    for backend_type in ConversionBackend:
        try:
            converter = get_converter(backend_type)
            available = converter.is_available()
            backends.append({
                "id": backend_type.value,
                "name": converter.name,
                "available": available,
                "voices": converter.get_available_voices() if available else []
            })
        except ImportError:
            backends.append({
                "id": backend_type.value,
                "name": backend_type.value.title(),
                "available": False,
                "voices": []
            })
    
    return backends

