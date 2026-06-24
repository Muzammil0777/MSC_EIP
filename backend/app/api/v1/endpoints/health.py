from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.core.database import get_db
from app.schemas.api import HealthResponse
from app.services.vector_store import vector_store_service
from app.core.logging import logger

router = APIRouter()

@router.get("", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """Validates connectivity of SQL database and ChromaDB collections."""
    db_status = "unhealthy"
    chroma_status = "unhealthy"
    
    # 1. Check SQLite
    try:
        db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        
    # 2. Check ChromaDB
    try:
        # Attempt to run a basic count check
        vector_store_service.collection.count()
        chroma_status = "healthy"
    except Exception as e:
        logger.error(f"ChromaDB health check failed: {e}")
        
    overall_status = "healthy" if db_status == "healthy" and chroma_status == "healthy" else "unhealthy"
    
    return HealthResponse(
        status=overall_status,
        database=db_status,
        chroma=chroma_status
    )
