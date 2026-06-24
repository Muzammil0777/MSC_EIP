import os
import chromadb
from chromadb.utils import embedding_functions
from pypdf import PdfReader
from app.core.config import settings
from app.core.logging import logger

class VectorStoreService:
    def __init__(self):
        # 1. Configure ChromaDB client: HttpClient for remote servers, PersistentClient for local
        if settings.CHROMA_HOST and settings.CHROMA_PORT:
            logger.info(f"Connecting to remote ChromaDB server at {settings.CHROMA_HOST}:{settings.CHROMA_PORT}")
            self.client = chromadb.HttpClient(
                host=settings.CHROMA_HOST,
                port=settings.CHROMA_PORT
            )
        else:
            logger.info(f"Initializing local persistent ChromaDB at {settings.CHROMA_DB_DIR}")
            self.client = chromadb.PersistentClient(path=settings.CHROMA_DB_DIR)
        
        # 2. Configure embedding engine
        if settings.EMBEDDING_PROVIDER == "openai" and settings.OPENAI_API_KEY:
            logger.info("Using OpenAI Embedding Function for ChromaDB")
            self.emb_fn = embedding_functions.OpenAIEmbeddingFunction(
                api_key=settings.OPENAI_API_KEY,
                model_name="text-embedding-3-small"
            )
        else:
            logger.info(f"Using local SentenceTransformer Embedding Function ({settings.EMBEDDING_MODEL_NAME})")
            try:
                self.emb_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
                    model_name=settings.EMBEDDING_MODEL_NAME
                )
            except Exception as e:
                logger.warning(f"Error initializing local sentence-transformers, falling back to default Chroma Embeddings: {e}")
                self.emb_fn = embedding_functions.DefaultEmbeddingFunction()

        # Initialize primary collection
        self.collection = self.client.get_or_create_collection(
            name="enterprise_knowledge",
            embedding_function=self.emb_fn
        )

    def extract_text_from_pdf(self, file_path: str) -> str:
        """Helper to extract text contents from PDF."""
        logger.info(f"Extracting text from PDF: {file_path}")
        text = ""
        try:
            reader = PdfReader(file_path)
            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        except Exception as e:
            logger.error(f"Failed to parse PDF {file_path}: {e}")
            raise e
        return text

    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> list[str]:
        """Simple, robust chunking logic."""
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunks.append(text[start:end])
            start += chunk_size - overlap
        return chunks

    def add_document(self, file_path: str, filename: str) -> int:
        """Reads, chunks, embeds, and indexes a PDF document into ChromaDB."""
        logger.info(f"Indexing document {filename}...")
        
        # 1. Extract text
        text = self.extract_text_from_pdf(file_path)
        if not text.strip():
            raise ValueError("Document contains no readable text.")
            
        # 2. Chunk text
        chunks = self.chunk_text(text)
        
        # 3. Add to ChromaDB
        ids = [f"{filename}_chunk_{i}" for i in range(len(chunks))]
        metadatas = [{"source": filename, "chunk_index": i} for i in range(len(chunks))]
        
        self.collection.add(
            documents=chunks,
            metadatas=metadatas,
            ids=ids
        )
        logger.info(f"Indexed {len(chunks)} chunks for {filename}.")
        return len(chunks)

    def query_document(self, query: str, limit: int = 3, filter_sources: list[str] = None) -> list[dict]:
        """Performs vector similarity search on indexed context."""
        logger.info(f"Searching index for: '{query}', filter_sources: {filter_sources}")
        
        where_filter = None
        if filter_sources:
            valid_sources = [s for s in filter_sources if s]
            if len(valid_sources) == 1:
                where_filter = {"source": valid_sources[0]}
            elif len(valid_sources) > 1:
                where_filter = {"source": {"$in": valid_sources}}
                
        try:
            results = self.collection.query(
                query_texts=[query],
                n_results=limit,
                where=where_filter
            )
            
            output = []
            if results and results["documents"]:
                documents = results["documents"][0]
                metadatas = results["metadatas"][0]
                distances = results["distances"][0] if "distances" in results else [0]*len(documents)
                
                for doc, meta, dist in zip(documents, metadatas, distances):
                    output.append({
                        "content": doc,
                        "source": meta.get("source", "Unknown"),
                        "chunk": meta.get("chunk_index", 0),
                        "score": round(float(dist), 4)
                    })
            return output
        except Exception as e:
            logger.error(f"Search query failed: {e}")
            return []

    def delete_document(self, filename: str):
        """Clears all vectorized chunks corresponding to a specific filename."""
        logger.info(f"Deleting document index from ChromaDB: {filename}")
        self.collection.delete(where={"source": filename})

    def list_documents(self) -> list[str]:
        """Retrieves a list of all indexed files."""
        try:
            results = self.collection.get()
            if results and results["metadatas"]:
                sources = set()
                for meta in results["metadatas"]:
                    if meta and "source" in meta:
                        sources.add(meta["source"])
                return list(sources)
        except Exception as e:
            logger.error(f"ChromaDB list_documents failed: {e}")
        return []

vector_store_service = VectorStoreService()
