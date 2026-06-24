import uvicorn
import sys
import os

if __name__ == "__main__":
    # Ensure correct working directory context
    sys.path.append(os.path.dirname(os.path.abspath(__file__)))
    
    print("Starting MSC Enterprise Intelligence Platform Backend...")
    print("API Documentation available at: http://localhost:8000/docs")
    
    # Run uvicorn server on port 8000
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
