import pytest
import os
import sys
from unittest.mock import MagicMock

# Create mocked vector store service
mock_vector_store = MagicMock()
mock_vector_store.list_documents.return_value = ["test_file.pdf"]
mock_vector_store.collection.get.return_value = {"ids": ["chunk_0", "chunk_1"]}
mock_vector_store.query_document.return_value = [
    {"content": "This is sample retrieved policy text.", "source": "SOP_v2_Leave_Guidelines.pdf", "chunk": 0, "score": 0.1}
]

# Mock the module in sys.modules to return the mocked service attribute
mock_module = MagicMock()
mock_module.vector_store_service = mock_vector_store
sys.modules['app.services.vector_store'] = mock_module

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from fastapi.testclient import TestClient

# Add backend directory to system path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import Base, get_db
from app.main import app

# Setup mock test database in memory
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="session", autouse=True)
def setup_db():
    """Build in-memory database schema."""
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def db_session():
    """Provide scoped test database session context."""
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)
    
    yield session
    
    session.close()
    transaction.rollback()
    connection.close()

@pytest.fixture(scope="function")
def client(db_session):
    """Provide API TestClient with database overrides."""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass
            
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
