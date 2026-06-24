from unittest.mock import patch

# Standard test credentials matching default fallback value in deps.py
HEADERS = {"X-API-Key": "msc_eip_secret_key_2026"}

def test_api_health_check(client):
    """Verify health endpoint resolves correctly (unprotected)."""
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "database" in data
    assert "chroma" in data

def test_api_models_endpoint(client):
    """Verify models endpoint returns supported models list."""
    response = client.get("/api/v1/models", headers=HEADERS)
    assert response.status_code == 200
    models = response.json()
    assert isinstance(models, list)
    assert all(isinstance(m, str) for m in models)

def test_api_documents_list_empty(client):
    """Verify empty document collection returns empty list."""
    response = client.get("/api/v1/documents", headers=HEADERS)
    assert response.status_code == 200
    docs = response.json()
    assert isinstance(docs, list)

@patch("app.services.agent.graph.OllamaClient.call_llm")
def test_api_chat_interaction(mock_call_llm, client):
    """Verify chat endpoint executes LangGraph nodes and formats response payload."""
    mock_call_llm.return_value = "This is a mock response summarized from records."
    
    chat_payload = {
        "message": "Give me a summary of client transactions.",
        "model": "qwen"
    }
    response = client.post("/api/v1/chat", json=chat_payload, headers=HEADERS)
    assert response.status_code == 200
    data = response.json()
    assert "answer" in data
    assert "steps" in data
    assert len(data["steps"]) > 0
    assert "confidence" in data
    assert "thought" in data
    assert "tool_used" in data
    assert "execution_detail" in data
    assert "recommendations" in data

@patch("app.services.agent.graph.vector_store_service.query_document")
@patch("app.services.agent.graph.OllamaClient.call_llm")
def test_api_chat_with_filters(mock_call_llm, mock_query_document, client):
    """Verify chat endpoint forwards filter_sources and calls query_document with filters."""
    mock_call_llm.return_value = "This is a mock response with filtering."
    mock_query_document.return_value = [
        {"content": "Match from Backend.pdf", "source": "Backend.pdf", "chunk": 0, "score": 0.1}
    ]
    
    chat_payload = {
        "message": "summarise this file",
        "model": "qwen",
        "filter_sources": ["Backend.pdf"]
    }
    response = client.post("/api/v1/chat", json=chat_payload, headers=HEADERS)
    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "This is a mock response with filtering."
    
    # Assert query_document was called with filter_sources
    mock_query_document.assert_called_once_with("summarise this file", limit=5, filter_sources=["Backend.pdf"])

@patch("app.services.agent.graph.vector_store_service.query_document")
@patch("app.services.agent.graph.OllamaClient.call_llm")
def test_api_chat_with_filters_no_keywords(mock_call_llm, mock_query_document, client):
    """Verify query with attachments but no RAG keywords still routes to RAG tool."""
    mock_call_llm.return_value = "Mock answer for follow-up question."
    mock_query_document.return_value = [
        {"content": "Pedagogical validity details", "source": "CA-LLM.pdf", "chunk": 0, "score": 0.1}
    ]
    
    chat_payload = {
        "message": "How does it ensure validity?",
        "model": "qwen",
        "filter_sources": ["CA-LLM.pdf"]
    }
    response = client.post("/api/v1/chat", json=chat_payload, headers=HEADERS)
    assert response.status_code == 200
    data = response.json()
    assert data["tool_used"] == "rag"
    mock_query_document.assert_called_once_with("How does it ensure validity?", limit=5, filter_sources=["CA-LLM.pdf"])
