import os
from fastapi import Security, HTTPException, status
from fastapi.security.api_key import APIKeyHeader
from app.core.database import get_db
from app.services.vector_store import vector_store_service
from app.services.agent.graph import agent_graph

# Define API key security header name
API_KEY_NAME = "X-API-Key"
api_key_header = APIKeyHeader(name=API_KEY_NAME, auto_error=True)

async def get_api_key(api_key: str = Security(api_key_header)):
    """Dependency to validate API Key header credentials."""
    expected_key = os.getenv("API_KEY", "msc_eip_secret_key_2026")
    if api_key != expected_key:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or missing API Key credentials."
        )
    return api_key

def get_db_session():
    """Dependency for SQLAlchemy database session context."""
    return get_db

def get_vector_store():
    """Dependency for ChromaDB vector operations."""
    return vector_store_service

def get_agent():
    """Dependency for LangGraph agent workflow executor."""
    return agent_graph
