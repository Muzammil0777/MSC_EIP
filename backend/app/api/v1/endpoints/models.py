from fastapi import APIRouter, Depends
import requests
from typing import List

from app.core.config import settings
from app.core.logging import logger
from app.api.deps import get_api_key

router = APIRouter()

@router.get("", response_model=List[str])
def list_available_models(api_key: str = Depends(get_api_key)):
    """Queries local Ollama service list and maps to frontend supported models."""
    default_models = ["qwen3", "llama3", "deepseek"]
    
    try:
        response = requests.get(f"{settings.OLLAMA_HOST}/api/tags", timeout=3)
        if response.status_code == 200:
            ollama_models = response.json().get("models", [])
            names = [m.get("name", "").split(":")[0] for m in ollama_models]
            
            supported = []
            for m in default_models:
                # Map to look for standard substrings in user's installed models list
                name_to_check = m
                if m == "qwen3":
                    name_to_check = "qwen"
                elif m == "llama3":
                    name_to_check = "llama"
                    
                if any(name_to_check in name.lower() for name in names):
                    supported.append(m)
            
            # Return pulled models, otherwise fall back to default specs
            return supported if len(supported) > 0 else default_models
            
        return default_models
    except Exception as e:
        logger.warning(f"Ollama host unreachable, returning supported defaults list: {e}")
        return default_models
