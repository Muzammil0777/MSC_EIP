"use client";

import React, { useRef, useEffect, useState } from "react";
import { 
  Paperclip,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Table as TableIcon,
  BarChart3,
  FileText,
  Command,
  AlertCircle
} from "lucide-react";
import SuggestedCards from "./suggested-cards";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart as RechartsBarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";

export interface MessageStep {
  title: string;
  detail?: string;
  status: "success" | "pending" | "info" | "error";
}

export interface MessageChart {
  type: "line" | "bar" | "pie";
  data: any[];
  keys: { x: string; y: string; label: string };
}

export interface MessageTable {
  headers: string[];
  rows: string[][];
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  attachment?: {
    name: string;
    size: string;
  };
  attachments?: {
    name: string;
    size: string;
  }[];
  steps?: MessageStep[];
  chart?: MessageChart;
  table?: MessageTable;
  confidence?: string;
  thought?: string;
  tool_used?: string;
  execution_detail?: string;
  recommendations?: string[];
}

function parseMarkdown(text: string) {
  if (!text) return null;
  const lines = text.split("\n");
  const parsedNodes: React.ReactNode[] = [];
  
  let inList = false;
  let listItems: React.ReactNode[] = [];
  
  const parseInlineStyles = (content: string): React.ReactNode[] => {
    const parts: React.ReactNode[] = [];
    let remaining = content;
    const regex = /(\*\*.*?\*\*|`.*?`)/;
    let keyIdx = 0;
    
    while (remaining) {
      const match = remaining.match(regex);
      if (!match) {
        parts.push(<span key={`text-${keyIdx++}`}>{remaining}</span>);
        break;
      }
      
      const matchIndex = match.index ?? 0;
      if (matchIndex > 0) {
        parts.push(<span key={`text-${keyIdx++}`}>{remaining.substring(0, matchIndex)}</span>);
      }
      
      const token = match[0];
      if (token.startsWith("**") && token.endsWith("**")) {
        const innerText = token.slice(2, -2);
        parts.push(<strong key={`bold-${keyIdx++}`} className="font-bold text-slate-900">{innerText}</strong>);
      } else if (token.startsWith("`") && token.endsWith("`")) {
        const innerText = token.slice(1, -1);
        parts.push(
          <code key={`code-${keyIdx++}`} className="bg-slate-100 border border-slate-200 px-1 py-0.5 rounded font-mono text-[11px] text-blue-600">
            {innerText}
          </code>
        );
      }
      
      remaining = remaining.substring(matchIndex + token.length);
    }
    
    return parts;
  };

  const flushList = (key: string) => {
    if (listItems.length > 0) {
      parsedNodes.push(
        <ul key={`${key}-list`} className="list-disc pl-5 space-y-1 my-2 text-slate-700 font-sans">
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  lines.forEach((line, idx) => {
    const key = `line-${idx}`;
    const trimmed = line.trim();

    if (trimmed.startsWith("### ")) {
      flushList(key);
      const content = trimmed.substring(4);
      parsedNodes.push(
        <h3 key={key} className="text-sm font-bold text-slate-850 mt-4 mb-2 first:mt-0 font-sans tracking-wide">
          {parseInlineStyles(content)}
        </h3>
      );
    } else if (trimmed.startsWith("#### ")) {
      flushList(key);
      const content = trimmed.substring(5);
      parsedNodes.push(
        <h4 key={key} className="text-xs font-bold text-slate-700 mt-3 mb-1 first:mt-0 font-sans">
          {parseInlineStyles(content)}
        </h4>
      );
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      inList = true;
      const content = trimmed.substring(2);
      listItems.push(
        <li key={`li-${idx}`} className="leading-relaxed">
          {parseInlineStyles(content)}
        </li>
      );
    } else if (trimmed === "") {
      flushList(key);
      parsedNodes.push(<div key={key} className="h-2" />);
    } else {
      if (inList) {
        flushList(key);
      }
      parsedNodes.push(
        <p key={key} className="my-1.5 leading-relaxed text-slate-655 font-sans text-xs">
          {parseInlineStyles(line)}
        </p>
      );
    }
  });

  if (inList && listItems.length > 0) {
    parsedNodes.push(
      <ul key="final-list" className="list-disc pl-5 space-y-1 my-2 text-slate-700 font-sans">
        {listItems}
      </ul>
    );
  }

  return <div className="space-y-1">{parsedNodes}</div>;
}

function TypewriterText({ text, speed = 8 }: { text: string; speed?: number }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    setDisplayedText("");
    let i = 0;
    const interval = setInterval(() => {
      setDisplayedText(text.substring(0, i + 1));
      i++;
      if (i >= text.length) {
        clearInterval(interval);
      }
    }, speed);
    return () => clearInterval(interval);
  }, [text, speed]);

  return parseMarkdown(displayedText);
}

interface ChatWindowProps {
  messages: Message[];
  onSelectPrompt: (prompt: string, attachments?: { name: string; size: string }[]) => void;
  isStreaming?: boolean;
}

const COLORS = ["#8E7958", "#1B4D3E", "#2E3A4E", "#8B5C5C", "#6E5B4F"];

export default function ChatWindow({ messages, onSelectPrompt, isStreaming }: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [openReasoning, setOpenReasoning] = useState<{ [key: string]: boolean }>({});
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const toggleReasoning = (msgId: string) => {
    setOpenReasoning(prev => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 flex flex-col scrollbar-thin scrollbar-track-slate-100 scrollbar-thumb-slate-200">
      
      {messages.length === 0 ? (
        /* Empty State: Welcome Greeting and Suggested Cards */
        <div className="flex-grow flex flex-col justify-center py-12 px-4 max-w-4xl mx-auto w-full space-y-8 select-none">
          
          <div className="border border-slate-200/80 bg-white rounded-2xl p-6 shadow-sm max-w-2xl mx-auto w-full space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100 text-blue-600">
                <Command className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold tracking-tight text-slate-800">
                  MSC Copilot Workspace
                </h2>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                  <span className="font-semibold text-slate-600">SQLite ACTIVE</span>
                  <span>•</span>
                  <span className="font-semibold text-slate-600">RAG READY</span>
                </div>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-200 pt-4">
              Ask business intelligence questions, retrieve leave policy SOPs, or visualize regional sales charts. Your queries are translated to SQL operations and run locally for complete data privacy.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[9px] font-sans font-semibold">
              <div className="bg-slate-50 border border-slate-200/60 p-2 rounded text-slate-600">
                <span className="text-slate-400 block font-sans">WORKSPACE</span>
                <span className="text-slate-700">Strategy & Ops</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-2 rounded text-slate-600">
                <span className="text-slate-400 block font-sans">SQL DATABASE</span>
                <span className="text-emerald-600 flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-emerald-500" />
                  CONNECTED
                </span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-2 rounded text-slate-600">
                <span className="text-slate-400 block font-sans">RAG CORP FILES</span>
                <span className="text-blue-600">CHROMA DB</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-2 rounded text-slate-600">
                <span className="text-slate-400 block font-sans">LLM INFRA</span>
                <span className="text-cyan-600">LOCAL OLLAMA</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-[10px] text-slate-500 tracking-wider font-semibold uppercase text-center">
              Suggested Scenarios
            </p>
            <SuggestedCards onSelect={onSelectPrompt} />
          </div>

        </div>
      ) : (
        /* Chat History State */
        <div className="flex-grow p-6 space-y-6 max-w-4xl mx-auto w-full">
          
          {messages.map((message, idx) => {
            const isUser = message.role === "user";
            const isLatestAssistantMsg = !isUser && idx === messages.length - 1;
            const isReasoningOpen = openReasoning[message.id] ?? false;

            return (
              <div
                key={message.id}
                className={`flex gap-4 items-start ${isUser ? "justify-end" : "justify-start"}`}
              >
                {/* Assistant Initials Avatar */}
                {!isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-sans text-xs font-semibold select-none shadow-sm">
                    CP
                  </div>
                )}

                {/* Message Content Container */}
                <div className={`space-y-1.5 max-w-[85%] ${isUser ? "text-right" : "text-left"}`}>
                  
                  {/* Bubble Header */}
                  <div className={`flex items-center gap-2 text-[10px] text-slate-500 ${isUser ? "justify-end" : "justify-start"}`}>
                    <span className="font-semibold text-slate-500">
                      {isUser ? "You" : "MSC Copilot"}
                    </span>
                    <span>•</span>
                    <span>{message.timestamp}</span>
                    {!isUser && message.confidence && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 shadow-sm">
                          {message.confidence}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Message Bubble Body */}
                  <div className="space-y-4">
                    {/* User attachments inline preview */}
                    {message.attachments && message.attachments.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mb-2 justify-end">
                        {message.attachments.map((att, attIdx) => (
                          <div key={attIdx} className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs text-blue-600 shadow-sm">
                            <FileText className="h-4 w-4 text-blue-500" />
                            <span className="font-medium">{att.name} ({att.size})</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      message.attachment && (
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs w-max text-blue-600 mb-2 shadow-sm ml-auto">
                          <FileText className="h-4 w-4 text-blue-500" />
                          <span className="font-medium">{message.attachment.name} ({message.attachment.size})</span>
                        </div>
                      )
                    )}

                    {/* Collapsible Reasoning Log Trace */}
                    {!isUser && message.steps && message.steps.length > 0 && (
                      <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 shadow-sm">
                        <button
                          onClick={() => toggleReasoning(message.id)}
                          className="w-full flex items-center justify-between px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500 bg-slate-100 hover:bg-slate-200/50 transition-colors"
                        >
                          <span className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                            Agent Reasoning Chain
                          </span>
                          {isReasoningOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                        
                        {isReasoningOpen && (
                          <div className="p-3 space-y-2 font-mono text-[10px] bg-white border-t border-slate-200 divide-y divide-slate-100">
                            {message.steps.map((step, sIdx) => (
                              <div key={sIdx} className="pt-1.5 first:pt-0">
                                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                                  {step.status === "error" ? (
                                    <AlertCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                                  ) : (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                  )}
                                  <span>{step.title}</span>
                                </div>
                                {step.detail && (
                                  <pre className="mt-1 bg-slate-50 border border-slate-200 rounded p-2 text-blue-600 overflow-x-auto select-all leading-normal max-w-full">
                                    {step.detail}
                                  </pre>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Main Text Content */}
                    {message.content && (
                      <div
                        className={`rounded-xl p-4 text-sm leading-relaxed shadow-sm ${
                          isUser
                            ? "bg-blue-600 text-white border-transparent"
                            : "text-slate-800 bg-white border border-slate-200"
                        }`}
                      >
                        {isLatestAssistantMsg ? (
                          <TypewriterText text={message.content} />
                        ) : (
                          parseMarkdown(message.content)
                        )}
                      </div>
                    )}
                    {/* Recommended Follow-up Questions */}
                    {!isUser && message.recommendations && message.recommendations.length > 0 && (
                      <div className="space-y-2 select-none pt-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Suggested Follow-up Questions
                        </div>
                        <div className="flex flex-wrap gap-2 justify-start">
                          {message.recommendations.map((question, qIdx) => (
                            <button
                              key={qIdx}
                              onClick={() => onSelectPrompt && onSelectPrompt(question, message.attachments)}
                              className="bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 text-slate-700 text-xs font-semibold py-1.5 px-3.5 rounded-full transition-all shadow-sm text-left hover:scale-[1.01] cursor-pointer"
                            >
                              {question}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Inline SQL Table Outputs */}
                    {!isUser && message.table && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
                        <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                          <TableIcon className="h-3.5 w-3.5 text-blue-600" /> Query Results Data
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50/50">
                                {message.table.headers.map((header, idx) => (
                                  <th key={idx} className="py-2.5 px-3.5">{header}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {message.table.rows.map((row, rowIdx) => (
                                <tr key={rowIdx} className="hover:bg-slate-50/50 transition-colors">
                                  {row.map((cell, cellIdx) => (
                                    <td key={cellIdx} className="py-2.5 px-3.5 text-slate-700">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Inline Recharts Visualization */}
                    {!isUser && message.chart && (
                      <div className="border border-slate-200 rounded-xl p-4 bg-white h-64 flex flex-col justify-end shadow-sm">
                        <div className="text-[10px] font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider mb-4 select-none">
                          <BarChart3 className="h-3.5 w-3.5 text-blue-600" /> Automatic Visual Generation
                        </div>
                        
                        <div className="w-full h-[180px] min-w-0">
                          {mounted && message.chart.type === "line" && (
                            <ResponsiveContainer width="100%" height="100%">
                              <LineChart data={message.chart.data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey={message.chart.keys.x} stroke="#475569" fontSize={10} />
                                <YAxis stroke="#475569" fontSize={10} tickFormatter={(v) => `${v / 1000}k`} />
                                <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} labelStyle={{ color: "#334155" }} />
                                <Line type="monotone" dataKey={message.chart.keys.y} name={message.chart.keys.label} stroke="#8E7958" strokeWidth={2} dot={{ r: 4 }} />
                              </LineChart>
                            </ResponsiveContainer>
                          )}

                          {mounted && message.chart.type === "bar" && (
                            <ResponsiveContainer width="100%" height="100%">
                              <RechartsBarChart data={message.chart.data}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey={message.chart.keys.x} stroke="#475569" fontSize={10} />
                                <YAxis stroke="#475569" fontSize={10} tickFormatter={(v) => `${v / 1000}k`} />
                                <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} labelStyle={{ color: "#334155" }} />
                                <Bar dataKey={message.chart.keys.y} name={message.chart.keys.label} fill="#2E3A4E" radius={[4, 4, 0, 0]} />
                              </RechartsBarChart>
                            </ResponsiveContainer>
                          )}

                          {mounted && message.chart.type === "pie" && (
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={message.chart.data}
                                  cx="50%"
                                  cy="50%"
                                  innerRadius={40}
                                  outerRadius={60}
                                  paddingAngle={3}
                                  dataKey={message.chart.keys.y}
                                >
                                  {message.chart.data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} />
                              </PieChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* User Initials Avatar */}
                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-sans text-xs font-semibold select-none shadow-sm">
                    SJ
                  </div>
                )}
              </div>
            );
          })}
          
          {/* Stream Cursor Loader */}
          {isStreaming && (
            <div className="flex gap-4 items-start justify-start">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 border border-slate-200 text-slate-500 shadow-sm">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-slate-200 border-t-blue-600 animate-spin" />
              </div>
              <div className="space-y-1 bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 bg-blue-600 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
          
          <div ref={bottomRef} />
        </div>
      )}

    </div>
  );
}
