import os
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from typing import List

from app.schemas.api import DocumentItem, DocumentUploadResponse
from app.services.vector_store import vector_store_service
from app.core.config import settings
from app.core.logging import logger
from app.api.deps import get_api_key

router = APIRouter()

@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...), api_key: str = Depends(get_api_key)):
    """Receives uploaded PDF documents, saves them locally, and chunks/indexes them in ChromaDB."""
    logger.info(f"Received document upload: {file.filename}")
    
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF file uploads are accepted in this version.")
        
    save_path = os.path.join(settings.BASE_DIR, "documents", file.filename)
    
    # 1. Save uploaded file locally
    try:
        with open(save_path, "wb") as f:
            f.write(await file.read())
    except Exception as e:
        logger.error(f"Failed to save file: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to write file: {str(e)}")
        
    # 2. Vectorize document chunks in ChromaDB
    try:
        chunks_count = vector_store_service.add_document(save_path, file.filename)
        return DocumentUploadResponse(
            filename=file.filename,
            chunks_indexed=chunks_count
        )
    except Exception as e:
        logger.error(f"Vector indexing crashed: {e}")
        # Clean up file on failure (Resolves PE review suggestion on stray files)
        if os.path.exists(save_path):
            try:
                os.remove(save_path)
            except Exception as cleanup_err:
                logger.error(f"Failed to cleanup stray file {save_path}: {cleanup_err}")
        raise HTTPException(status_code=500, detail=f"Index embedding failed: {str(e)}")

@router.get("", response_model=List[DocumentItem])
def list_indexed_documents(api_key: str = Depends(get_api_key)):
    """Lists files currently loaded inside ChromaDB and checks actual indexed chunk sizes."""
    try:
        filenames = vector_store_service.list_documents()
        items = []
        
        for name in filenames:
            res = vector_store_service.collection.get(where={"source": name})
            chunks_count = len(res["ids"]) if res and "ids" in res else 0
            
            size_str = "Unknown"
            local_path = os.path.join(settings.BASE_DIR, "documents", name)
            if os.path.exists(local_path):
                size_bytes = os.path.getsize(local_path)
                size_str = f"{(size_bytes / (1024 * 1024)):.1f} MB" if size_bytes > 1024*1024 else f"{(size_bytes / 1024):.0f} KB"
                
            items.append(DocumentItem(
                filename=name,
                size=size_str,
                uploaded_at="2026-06-18",
                status="indexed",
                chunks=chunks_count
            ))
        return items
    except Exception as e:
        logger.error(f"Failed to list collections: {e}")
        return []

@router.delete("/{filename}")
def purge_document(filename: str, api_key: str = Depends(get_api_key)):
    """Deletes vectors in ChromaDB and clears local files."""
    logger.info(f"Request to delete document: {filename}")
    try:
        # 1. Clear vector store
        vector_store_service.delete_document(filename)
        
        # 2. Clear local file
        local_path = os.path.join(settings.BASE_DIR, "documents", filename)
        if os.path.exists(local_path):
            os.remove(local_path)
            
        return {"status": "success", "message": f"Document {filename} purged successfully."}
    except Exception as e:
        logger.error(f"Failed to purge document: {e}")
        raise HTTPException(status_code=500, detail=str(e))
