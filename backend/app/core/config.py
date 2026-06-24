from pydantic_settings import BaseSettings
from pydantic import ConfigDict
import os
from pathlib import Path
from typing import Optional

# Paths mapping
BASE_DIR = Path(__file__).resolve().parent.parent.parent

class Settings(BaseSettings):
    PROJECT_NAME: str = "MSC AI Hub"
    API_V1_STR: str = "/api/v1"
    
    BASE_DIR: str = str(BASE_DIR)
    
    # --- DATABASE CONFIG ---
    # Database connection URL (e.g. postgresql://user:pass@host:5432/dbname). 
    # If not set, defaults to local SQLite.
    DATABASE_URL: Optional[str] = None
    
    # SQLite fallback defaults
    SQLITE_DB_DIR: str = os.path.join(BASE_DIR, "database")
    SQLITE_DB_PATH: str = os.path.join(BASE_DIR, "database", "sales.db")
    
    # --- VECTOR STORE CONFIG ---
    # Local path for ChromaDB
    CHROMA_DB_DIR: str = os.path.join(BASE_DIR, "database", "chroma")
    # Enterprise Remote ChromaDB configurations (optional)
    CHROMA_HOST: Optional[str] = None
    CHROMA_PORT: Optional[int] = None
    
    # --- LLM ENGINE CONFIG ---
    # Provider: "ollama" (local/default), "openai", "azure", "anthropic"
    LLM_PROVIDER: str = "ollama"
    
    # 1. Ollama Configurations
    OLLAMA_HOST: str = "http://localhost:11434"
    DEFAULT_LLM_MODEL: str = "qwen2.5-coder:7b"
    
    # 2. OpenAI Configurations
    OPENAI_API_KEY: Optional[str] = None
    OPENAI_MODEL: str = "gpt-4o-mini"
    
    # 3. Azure OpenAI Configurations
    AZURE_OPENAI_API_KEY: Optional[str] = None
    AZURE_OPENAI_ENDPOINT: Optional[str] = None
    AZURE_OPENAI_DEPLOYMENT_NAME: Optional[str] = None
    AZURE_OPENAI_API_VERSION: str = "2024-02-15-preview"
    
    # --- EMBEDDINGS CONFIG ---
    # Local sentence-transformers model (e.g., all-MiniLM-L6-v2) or "openai"
    EMBEDDING_PROVIDER: str = "local" # "local" or "openai"
    EMBEDDING_MODEL_NAME: str = "all-MiniLM-L6-v2"
    
    model_config = ConfigDict(case_sensitive=True, env_file=".env")

# Ensure base directories exist
os.makedirs(os.path.join(BASE_DIR, "database"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "database", "chroma"), exist_ok=True)
os.makedirs(os.path.join(BASE_DIR, "documents"), exist_ok=True)

settings = Settings()
