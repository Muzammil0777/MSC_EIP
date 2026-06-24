from fastapi import APIRouter, HTTPException, Depends
from app.schemas.api import ChatRequest, ChatResponse
from app.services.agent.graph import agent_graph
from app.core.logging import logger
from app.api.deps import get_api_key

router = APIRouter()

MODEL_MAPPINGS = {
    "qwen": "qwen2.5-coder:7b",
    "llama": "llama3.1",
    "deepseek": "deepseek-r1:1.5b",
    "qwen3": "qwen2.5-coder:7b", # frontend API spec fallback
    "llama3": "llama3.1"
}

@router.post("", response_model=ChatResponse)
async def chat_interaction(request: ChatRequest, api_key: str = Depends(get_api_key)):
    """Processes natural language questions, executes LangGraph reasoning, and outputs structured analytical data."""
    logger.info(f"Received chat request: '{request.message}' using model {request.model}")
    
    # Map model keyword to active Ollama model name
    model_name = MODEL_MAPPINGS.get(request.model.lower(), "qwen2.5-coder:7b")
    
    # Initialize LangGraph state dict
    initial_state = {
        "query_input": request.message,
        "model_name": model_name,
        "filter_sources": request.filter_sources,
        "selected_tool": None,
        "tool_query": None,
        "tool_output": None,
        "steps": [],
        "answer": None,
        "chart": None,
        "table": None
    }
    
    try:
        # Run compiled LangGraph state workflow asynchronously
        result_state = await agent_graph.ainvoke(initial_state)
        
        return ChatResponse(
            answer=result_state.get("answer") or "Could not formulate an answer.",
            confidence=result_state.get("confidence") or "85% - General AI memory reference",
            thought=result_state.get("thought") or "Standard inference routing.",
            tool_used=result_state.get("selected_tool") or "general",
            execution_detail=result_state.get("execution_detail") or "Local LLM direct generation lookup",
            result=result_state.get("result"),
            chart=result_state.get("chart"),
            table=result_state.get("table"),
            steps=result_state.get("steps"),
            recommendations=result_state.get("recommendations") or []
        )
    except Exception as e:
        logger.error(f"LangGraph execution crashed: {e}")
        raise HTTPException(status_code=500, detail=f"Agent workflow error: {str(e)}")
