# API_SPEC.md

## Base URL

/api/v1

---

## POST /chat

Description:

Processes natural language queries.

Request

{
"message": "...",
"model": "qwen3"
}

Response

{
"answer": "...",
"chart": {},
"tool_used": "sql"
}

---

## POST /documents/upload

Upload enterprise documents.

---

## GET /documents

Returns indexed documents.

---

## GET /models

Returns available LLMs.

Response

[
"qwen3",
"llama3",
"deepseek"
]

---

## POST /analytics/query

Returns structured analytics response.

---

## GET /health

Application health check.
