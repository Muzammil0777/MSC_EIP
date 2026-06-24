from typing import TypedDict, List, Dict, Any, Optional

class AgentState(TypedDict):
    # Core Inputs
    query_input: str
    model_name: str
    filter_sources: Optional[List[str]]
    
    # Architectural Routing & Telemetry
    selected_tool: Optional[str]          # "sql" | "rag" | "general"
    tool_query: Optional[str]
    tool_output: Optional[Any]
    
    # Reasoning Trace (timeline steps)
    steps: List[Dict[str, Any]]            # List of {"title": str, "detail": str, "status": str}
    
    # Enterprise Output Telemetry
    thought: Optional[str]                 # Internal reasoning summation
    confidence: Optional[str]              # Confidence assessment (percentage + explanation)
    execution_detail: Optional[str]        # SQL statement or RAG query details
    result: Optional[Dict[str, Any]]       # Raw response dictionary
    
    # Visualizations & Summaries
    answer: Optional[str]
    chart: Optional[Dict[str, Any]]        # Recharts config
    table: Optional[Dict[str, Any]]        # Tabular data rows
    recommendations: List[str]             # Proactive business recommendations
