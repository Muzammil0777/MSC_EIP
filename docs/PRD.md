# Product Requirements Document (PRD)

## Product Name

MSC Copilot

## Product Vision

MSC Copilot is a private, agentic AI-powered Enterprise Intelligence Platform that enables users to interact with structured data and enterprise knowledge through natural language.

The platform combines Large Language Models (LLMs), Retrieval Augmented Generation (RAG), SQL tools, analytics, and visualizations to provide conversational access to business intelligence.

This POC demonstrates how enterprise users can obtain insights from databases and documents without manually navigating multiple systems.

---

## Problem Statement

Organizations store information across multiple systems including databases, reports, spreadsheets, and documents.

Business users spend significant time:

* Searching for information
* Generating reports
* Comparing data from multiple sources
* Understanding policies and SOPs

The goal is to provide a single conversational interface for enterprise knowledge and analytics.

---

## Objectives

### Primary Objectives

* Natural language querying of structured data
* Conversational access to documents
* Automatic chart generation
* Local LLM execution
* Demonstrate agentic workflows

### Secondary Objectives

* Multi-model support
* Tool selection visibility
* Enterprise-ready architecture

---

## Target Users

### Phase 1

* Managers
* Analysts
* Team Leads

### Future

* All employees

---

## Core Features

### Feature 1: Conversational Chat

Users can ask questions using natural language.

Example:

"Show sales trends for the last six months."

---

### Feature 2: SQL Intelligence

The agent converts user questions into SQL queries.

Example:

"Which customer generated the highest revenue?"

---

### Feature 3: Document Intelligence

The agent answers questions using uploaded PDFs.

Example:

"What is the escalation process?"

---

### Feature 4: Analytics

The system automatically generates charts and insights.

---

### Feature 5: Model Switching

Users can switch between:

* Qwen
* Llama
* DeepSeek

---

## Success Criteria

The POC is successful if a user can:

* Ask a business question
* Receive a data-backed response
* View charts automatically
* Retrieve information from documents
* Observe agent reasoning steps
