"use client";

import React, { useState, useEffect } from "react";
import Sidebar from "@/components/sidebar";
import Dashboard from "@/components/dashboard";
import ChatWindow, { Message, MessageStep } from "@/components/chat-window";
import ChatInput from "@/components/chat-input";
import Documents, { DocFile } from "@/components/documents";
import Analytics from "@/components/analytics";
import Models from "@/components/models";
import Settings from "@/components/settings";
import { ArrowLeft, RefreshCw } from "lucide-react";

const MODEL_NAMES: { [key: string]: string } = {
  qwen: "Qwen 2.5 Coder (7B)",
  llama: "Llama 3.1 Instruct (8B)",
  deepseek: "DeepSeek Coder (6.7B)"
};

export default function Home() {
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [inputValue, setInputValue] = useState("");
  const [activeModel, setActiveModel] = useState("qwen");
  const [sandboxMode, setSandboxMode] = useState(false);
  const [backendUrl, setBackendUrl] = useState("http://localhost:8000/api/v1");
  const [isStreaming, setIsStreaming] = useState(false);

  // Pre-loaded PDF files for RAG
  const [documents, setDocuments] = useState<DocFile[]>([
    {
      id: "doc-1",
      name: "SOP_v2_Leave_Guidelines.pdf",
      size: "1.4 MB",
      uploadedAt: "2026-06-17",
      status: "indexed",
      chunks: 24
    },
    {
      id: "doc-2",
      name: "Corporate_Operations_Handbook.pdf",
      size: "2.8 MB",
      uploadedAt: "2026-06-18",
      status: "indexed",
      chunks: 48
    }
  ]);

  const [messages, setMessages] = useState<Message[]>([]);

  // Load documents from backend if sandboxMode is false
  useEffect(() => {
    if (!sandboxMode) {
      const fetchDocs = async () => {
        try {
          const res = await fetch(`${backendUrl}/documents`, {
            headers: {
              "X-API-Key": "msc_eip_secret_key_2026"
            }
          });
          if (res.ok) {
            const data = await res.json();
            const formatted = data.map((doc: any, idx: number) => ({
              id: `backend-doc-${idx}-${doc.filename}`,
              name: doc.filename,
              size: doc.size,
              uploadedAt: doc.uploaded_at,
              status: doc.status,
              chunks: doc.chunks
            }));
            setDocuments(formatted);
          }
        } catch (err) {
          console.error("Error loading documents from backend:", err);
        }
      };
      fetchDocs();
    }
  }, [sandboxMode, backendUrl]);

  // Simulation engine for Friday demo queries
  const simulateResponse = (text: string, attachment?: { name: string; size: string }) => {
    setIsStreaming(true);
    const query = text.toLowerCase();
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    setTimeout(() => {
      let steps: MessageStep[] = [];
      let responseText = "";
      let chartPayload = undefined;
      let tablePayload = undefined;
      let confidence = "85% - General AI memory reference";
      let recommendations = [
        "Specify relational tables to drill down on transactional metrics.",
        "Upload secondary policy PDFs to index them in the ChromaDB document vault."
      ];

      if (query.includes("sales trends") || query.includes("last six months") || query.includes("sales trend")) {
        steps = [
          { title: "Analyzing operational query intent", status: "success" },
          { 
            title: "Translating natural language to SQLite dialect", 
            status: "success", 
            detail: "SELECT strftime('%m', order_date) as month, SUM(revenue) as total_revenue, COUNT(id) as total_orders FROM sales GROUP BY month ORDER BY month DESC LIMIT 6;" 
          },
          { 
            title: "Querying sqlite://sales.db", 
            status: "success", 
            detail: "Execution time: 42ms. Returned 6 rows. Columns: month, total_revenue, total_orders" 
          }
        ];
        responseText = "Here is the sales trend analysis over the past six months. We observe a peak revenue of 1.42M INR in June, continuing our steady recovery trend since our January baseline of 840k.";
        chartPayload = {
          type: "line" as const,
          data: [
            { name: "Jan", value: 840000 },
            { name: "Feb", value: 950000 },
            { name: "Mar", value: 1100000 },
            { name: "Apr", value: 1020000 },
            { name: "May", value: 1250000 },
            { name: "Jun", value: 1420000 }
          ],
          keys: { x: "name", y: "value", label: "Revenue (INR)" }
        };
        tablePayload = {
          headers: ["Month", "Revenue (INR)", "Orders"],
          rows: [
            ["Jun 2026", "1,420,000", "210"],
            ["May 2026", "1,250,000", "190"],
            ["Apr 2026", "1,020,000", "155"],
            ["Mar 2026", "1,100,000", "165"],
            ["Feb 2026", "950,000", "140"],
            ["Jan 2026", "840,000", "120"]
          ]
        };
        confidence = "98% - Verified SQLite database query execution";
        recommendations = [
          "Monitor June seasonality patterns to ensure sufficient inventory is allocated.",
          "Drill down on cities returning high transaction counts like Mumbai to optimize local sales campaigns."
        ];
      } else if (query.includes("customer") && (query.includes("highest revenue") || query.includes("top customer") || query.includes("ranking"))) {
        steps = [
          { title: "Analyzing intent", status: "success" },
          { 
            title: "SQL translation", 
            status: "success", 
            detail: "SELECT customer_name, SUM(revenue) as total_revenue FROM sales JOIN customers ON sales.customer_id = customers.id GROUP BY customer_name ORDER BY total_revenue DESC LIMIT 5;" 
          },
          { 
            title: "Executing DB search", 
            status: "success", 
            detail: "sqlite://sales.db: Returned top 5 accounts." 
          }
        ];
        responseText = "Based on our transactional database records, TechCorp is our highest revenue generating account, contributing 4.2M INR, closely followed by GlobalIndustries.";
        chartPayload = {
          type: "bar" as const,
          data: [
            { name: "TechCorp", value: 4200000 },
            { name: "GlobalInd", value: 3100000 },
            { name: "AlphaLog", value: 2400000 },
            { name: "OmniCorp", value: 1800000 },
            { name: "ApexSaaS", value: 1200000 }
          ],
          keys: { x: "name", y: "value", label: "Total Revenue (INR)" }
        };
        tablePayload = {
          headers: ["Customer Account", "Total Revenue (INR)", "Region"],
          rows: [
            ["TechCorp", "4,200,000", "Mumbai"],
            ["GlobalIndustries", "3,100,000", "Bangalore"],
            ["AlphaLogistics", "2,400,000", "Delhi"],
            ["OmniCorporation", "1,800,000", "Chennai"],
            ["ApexSaaS Solutions", "1,200,000", "Hyderabad"]
          ]
        };
        confidence = "95% - High confidence structured database match";
        recommendations = [
          "Analyze TechCorp's high SaaS product utilization to trigger a custom account expansion.",
          "Schedule a relationship review meeting with GlobalIndustries to prevent subscription churn."
        ];
      } else if (query.includes("leave") || query.includes("sop") || query.includes("policy") || query.includes("guidelines")) {
        steps = [
          { title: "Analyzing conversational query intent", status: "success" },
          { 
            title: "Querying ChromaDB vector database index", 
            status: "success", 
            detail: "Vector collection: corporate_knowledge. Vector count: 72. Found high-affinity match in SOP_v2_Leave_Guidelines.pdf." 
          },
          { 
            title: "Extracting relevant document semantic snippets", 
            status: "success", 
            detail: "[Page 4, Para 3]: 'Employees may request up to 3 consecutive business days of personal leave per quarter, subject to manager approval logged in HR tool at least 48 hours prior.'" 
          }
        ];
        responseText = "According to Section 4.3 of our SOP_v2_Leave_Guidelines.pdf, employees are allocated up to 3 consecutive business days for short-term personal leaves. All leave requests must be submitted through the portal at least 48 hours prior and approved by your direct supervisor.";
        confidence = "92% - Strong affinity vector database match (SOP Leave Guidelines)";
        recommendations = [
          "Ensure all short-term leave requests are submitted at least 48 hours prior to start date.",
          "Log leave approvals in the corporate HR manager workflow portal."
        ];
      } else if (query.includes("file") || query.includes("document") || query.includes("pdf") || query.includes("summarize") || query.includes("about")) {
        const lastDoc = documents[documents.length - 1];
        const docName = lastDoc ? lastDoc.name : "I4C2026_CONSTRAINT-AWARE LARGE LANGUAGE.pdf";
        steps = [
          { title: "Analyzing conversational query intent", status: "success" },
          { 
            title: "Querying ChromaDB vector database index", 
            status: "success", 
            detail: `Vector collection: enterprise_knowledge. Vector count: 48. Found high-affinity matches in ${docName}.` 
          },
          { 
            title: "Extracting relevant document semantic snippets", 
            status: "success", 
            detail: "[Page 1, Para 1]: 'This research presents a constraint-aware framework for large language models, enabling compliance with strict token rules, prompt formatting, and structural safety parameters.'" 
          }
        ];
        responseText = `Based on the context retrieved from **${docName}**, the document presents a Constraint-Aware framework for Large Language Models. It describes architectures and decoding algorithms that enforce strict token, format, and logical constraints during generation (e.g. JSON schemes, safety policies, or length limits) without degrading semantic fluency.`;
        confidence = `95% - High similarity vector database match (${docName})`;
        recommendations = [
          "Evaluate integration guidelines for configuring constraint decoding schemas in LLM APIs.",
          "Review performance overhead metrics when enforcing multi-token schema constraints."
        ];
      } else if (query.includes("compare") || query.includes("sales by city") || query.includes("sales by category")) {
        steps = [
          { title: "Analyzing intent", status: "success" },
          { 
            title: "Translating to SQLite query", 
            status: "success", 
            detail: "SELECT city, SUM(revenue) FROM sales GROUP BY city ORDER BY SUM(revenue) DESC;" 
          },
          { title: "Executing query", status: "success" }
        ];
        responseText = "Comparing sales distributions across metropolitan hubs, Mumbai leads overall revenue, contributing 520k INR (28.1% of market share), with Bangalore following closely at 480k.";
        chartPayload = {
          type: "pie" as const,
          data: [
            { name: "Mumbai", value: 520000 },
            { name: "Bangalore", value: 480000 },
            { name: "Delhi", value: 350000 },
            { name: "Chennai", value: 290000 },
            { name: "Hyderabad", value: 210000 }
          ],
          keys: { x: "name", y: "value", label: "Revenue" }
        };
        tablePayload = {
          headers: ["Metropolitan Hub", "Revenue (INR)", "Distribution"],
          rows: [
            ["Mumbai", "520,000", "28.1%"],
            ["Bangalore", "480,000", "25.9%"],
            ["Delhi", "350,000", "18.9%"],
            ["Chennai", "290,000", "15.7%"],
            ["Hyderabad", "210,000", "11.4%"]
          ]
        };
        confidence = "98% - Verified SQLite database query execution";
        recommendations = [
          "Review category demand differences to restructure SaaS license pricing models.",
          "Examine regional metrics to optimize resource scaling for metropolitan hubs."
        ];
      } else {
        steps = [
          { title: "Routing query to Local LLM node", status: "success" },
          { title: "Executing general inference on " + MODEL_NAMES[activeModel], status: "success" }
        ];
        responseText = "I am MSC Copilot, your private Enterprise Intelligence Assistant. I am currently running " + MODEL_NAMES[activeModel] + " locally. You can ask me queries to search our SQLite sales database or extract facts from uploaded PDF policies.";
      }

      const newAssistantMsg: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: "assistant",
        content: responseText,
        timestamp,
        steps,
        chart: chartPayload,
        table: tablePayload,
        confidence,
        recommendations,
        attachments: attachment ? [attachment] : undefined
      };

      setMessages(prev => [...prev, newAssistantMsg]);
      setIsStreaming(false);
    }, 1200);
  };

  const handleSendMessage = async (
    text: string, 
    attachments?: { name: string; size: string }[] | { name: string; size: string }
  ) => {
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    let finalAttachments: { name: string; size: string }[] = [];
    if (attachments) {
      if (Array.isArray(attachments)) {
        finalAttachments = attachments;
      } else {
        finalAttachments = [attachments];
      }
    }

    const newUserMsg: Message = {
      id: `msg-${Date.now()}-user`,
      role: "user",
      content: text,
      timestamp,
      attachments: finalAttachments.length > 0 ? finalAttachments : undefined,
      attachment: finalAttachments.length > 0 ? finalAttachments[0] : undefined
    };

    setMessages(prev => [...prev, newUserMsg]);
    setActiveTab("chat"); // Redirect to chat view to see output

    if (sandboxMode) {
      simulateResponse(text, newUserMsg.attachment);
    } else {
      setIsStreaming(true);
      try {
        const response = await fetch(`${backendUrl}/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": "msc_eip_secret_key_2026"
          },
          body: JSON.stringify({
            message: text,
            model: activeModel,
            filter_sources: finalAttachments.length > 0 ? finalAttachments.map(a => a.name) : undefined
          })
        });

        if (!response.ok) {
          throw new Error(`Server returned code ${response.status}`);
        }

        const data = await response.json();

        const newAssistantMsg: Message = {
          id: `msg-${Date.now()}-assistant`,
          role: "assistant",
          content: data.answer || "Could not formulate an answer.",
          timestamp,
          steps: data.steps || [],
          chart: data.chart || undefined,
          table: data.table || undefined,
          confidence: data.confidence,
          thought: data.thought,
          tool_used: data.tool_used,
          execution_detail: data.execution_detail,
          recommendations: data.recommendations,
          attachments: finalAttachments.length > 0 ? finalAttachments : undefined
        };

        setMessages(prev => [...prev, newAssistantMsg]);
      } catch (err: any) {
        console.error("Backend connection error:", err);
        const errorAssistantMsg: Message = {
          id: `msg-${Date.now()}-assistant`,
          role: "assistant",
          content: `Connection Error: Failed to communicate with FastAPI gateway at ${backendUrl}. Make sure the backend server is running and Ollama/database is reachable.\n\nDetail: ${err.message}`,
          timestamp,
          steps: [
            { title: "Query routing to FastAPI failed", status: "error", detail: err.message }
          ]
        };
        setMessages(prev => [...prev, errorAssistantMsg]);
      } finally {
        setIsStreaming(false);
      }
    }
  };

  const handleDashboardSearch = (query: string) => {
    handleSendMessage(query);
  };

  // Helper to append a system success message when a document is indexed via chat
  const appendSystemUploadMessage = (name: string, size: string, chunks: number) => {
    const timestamp = new Date().toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    
    const newAssistantMsg: Message = {
      id: `msg-${Date.now()}-assistant`,
      role: "assistant",
      content: `I have successfully uploaded, parsed, and indexed **${name}** (${size}) into ChromaDB. There are now **${chunks}** semantic vector chunks stored in our \`enterprise_knowledge\` collection.\n\nYou can now ask natural language questions about the guidelines or policies inside this file!`,
      timestamp,
      steps: [
        { title: "Secure file payload upload success", status: "success" },
        { title: "PDF text extraction completed", status: "success" },
        { title: "Semantic overlap chunking completed", status: "success", detail: `Chunk Size: 1000 chars\nOverlap: 200 chars\nTotal Chunks: ${chunks}` },
        { title: "Writing vector embeddings to ChromaDB collection", status: "success" }
      ],
      confidence: "100% - Secure RAG Index updated successfully"
    };
    
    setMessages(prev => [...prev, newAssistantMsg]);
  };

  // Document upload simulation & integration
  const handleUploadDocument = (name: string, size: string, file?: File, isChatUpload?: boolean): Promise<void> => {
    return new Promise((resolve, reject) => {
      const fileId = `doc-${Date.now()}`;
      const newFile: DocFile = {
        id: fileId,
        name,
        size,
        uploadedAt: new Date().toISOString().split("T")[0],
        status: "uploading",
        progress: 0,
        chunks: 0
      };

      setDocuments(prev => [...prev, newFile]);

      if (sandboxMode || !file) {
        // Simulate progress upload and chunking
        let progress = 0;
        const interval = setInterval(() => {
          progress += 20;
          setDocuments(prev => prev.map(d => {
            if (d.id === fileId) {
              if (progress >= 100) {
                clearInterval(interval);
                const chunksCount = Math.floor(Math.random() * 30) + 10;
                if (isChatUpload) {
                  appendSystemUploadMessage(name, size, chunksCount);
                }
                resolve();
                return { 
                  ...d, 
                  status: "indexed", 
                  progress: undefined, 
                  chunks: chunksCount
                };
              }
              return { 
                ...d, 
                status: progress < 50 ? "uploading" : "vectorizing", 
                progress 
              };
            }
            return d;
          }));
        }, 400);
      } else {
        // Real upload to backend
        const performUpload = async () => {
          try {
            const formData = new FormData();
            formData.append("file", file);
            
            // Update state to show we are embedding
            setDocuments(prev => prev.map(d => {
              if (d.id === fileId) {
                return { ...d, status: "vectorizing", progress: 50 };
              }
              return d;
            }));

            const response = await fetch(`${backendUrl}/documents/upload`, {
              method: "POST",
              headers: {
                "X-API-Key": "msc_eip_secret_key_2026"
              },
              body: formData
            });

            if (!response.ok) {
              throw new Error(`Upload failed with code ${response.status}`);
            }

            const data = await response.json();

            setDocuments(prev => prev.map(d => {
              if (d.id === fileId) {
                return { 
                  ...d, 
                  status: "indexed", 
                  progress: undefined, 
                  chunks: data.chunks_indexed 
                };
              }
              return d;
            }));

            if (isChatUpload) {
              appendSystemUploadMessage(name, size, data.chunks_indexed);
            }
            resolve();
          } catch (err: any) {
            console.error("Document upload error:", err);
            setDocuments(prev => prev.map(d => {
              if (d.id === fileId) {
                return { ...d, status: "failed", progress: undefined };
              }
              return d;
            }));
            alert(`Failed to upload document to backend: ${err.message}`);
            reject(err);
          }
        };
        performUpload();
      }
    });
  };

  const handleDeleteDocument = async (id: string) => {
    const docToDelete = documents.find(d => d.id === id);
    if (!docToDelete) return;

    if (sandboxMode) {
      setDocuments(prev => prev.filter(d => d.id !== id));
    } else {
      try {
        const response = await fetch(`${backendUrl}/documents/${docToDelete.name}`, {
          method: "DELETE",
          headers: {
            "X-API-Key": "msc_eip_secret_key_2026"
          }
        });
        if (response.ok) {
          setDocuments(prev => prev.filter(d => d.id !== id));
        } else {
          alert(`Failed to delete document from backend: ${response.statusText}`);
        }
      } catch (err: any) {
        console.error("Failed to delete document:", err);
        alert(`Connection error: ${err.message}`);
      }
    }
  };

  const handleClearCache = () => {
    setMessages([]);
    alert("Chat memory successfully purged.");
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 text-slate-900 overflow-hidden font-sans antialiased">
      {/* Navigation Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Panel Viewport */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative bg-white">
        {activeTab === "dashboard" && (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Header info bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Strategy & Analytics Workspace</span>
            </div>
            
            <Dashboard 
              onSearchQuery={handleDashboardSearch}
              documentCount={documents.filter(d => d.status === "indexed").length}
              activeModelName={MODEL_NAMES[activeModel]}
            />
          </div>
        )}

        {activeTab === "chat" && (
          <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
            {/* Top Navigation / Clear Bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <div>
                <h1 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Copilot Workspace
                </h1>
              </div>
              
              <button
                onClick={handleClearCache}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-[10px] text-slate-600 hover:text-slate-800 px-2.5 py-1 rounded transition-colors font-semibold uppercase shadow-sm"
                title="Clear conversational logs"
              >
                Clear History
              </button>
            </div>

            {/* Chat History View */}
            <ChatWindow 
              messages={messages} 
              onSelectPrompt={handleSendMessage}
              isStreaming={isStreaming}
            />

            {/* Chat Input controls */}
            <ChatInput
              onSendMessage={handleSendMessage}
              inputValue={inputValue}
              setInputValue={setInputValue}
              activeModelName={MODEL_NAMES[activeModel]}
              isStreaming={isStreaming}
              onUploadFile={async (name, size, file) => {
                await handleUploadDocument(name, size, file, true);
              }}
              documents={documents}
            />
          </div>
        )}

        {activeTab === "documents" && (
          <div className="flex-grow flex flex-col min-h-0">
            {/* Header info bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Documents Vault</span>
            </div>
            <Documents
              documents={documents}
              onUpload={handleUploadDocument}
              onDelete={handleDeleteDocument}
            />
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="flex-grow flex flex-col min-h-0">
            {/* Header info bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Analytics Dashboard</span>
            </div>
            <Analytics />
          </div>
        )}

        {activeTab === "models" && (
          <div className="flex-grow flex flex-col min-h-0">
            {/* Header info bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Model Configuration</span>
            </div>
            <Models
              activeModelId={activeModel}
              onSelectModel={setActiveModel}
            />
          </div>
        )}

        {activeTab === "settings" && (
          <div className="flex-grow flex flex-col min-h-0">
            {/* Header info bar */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200/80 shrink-0">
              <span className="text-xs font-semibold text-slate-500">Platform Settings</span>
            </div>
            <Settings
              backendUrl={backendUrl}
              setBackendUrl={setBackendUrl}
              sandboxMode={sandboxMode}
              setSandboxMode={setSandboxMode}
              onClearCache={handleClearCache}
            />
          </div>
        )}
      </main>
    </div>
  );
}
