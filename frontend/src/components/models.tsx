"use client";

import React, { useState } from "react";
import { Cpu, CheckCircle2, AlertCircle, DownloadCloud, Sliders, Info, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface Model {
  id: string;
  name: string;
  size: string;
  parameters: string;
  status: "active" | "downloaded" | "not-installed" | "downloading";
  progress?: number;
  description: string;
}

interface ModelsProps {
  activeModelId: string;
  onSelectModel: (id: string) => void;
}

export default function Models({ activeModelId, onSelectModel }: ModelsProps) {
  const [modelsList, setModelsList] = useState<Model[]>([
    {
      id: "qwen",
      name: "Qwen 2.5 Coder (7B)",
      size: "4.7 GB",
      parameters: "7 Billion",
      status: "active",
      description: "State-of-the-art coding and structured query reasoning model. High precision SQL translation and tabular summaries."
    },
    {
      id: "llama",
      name: "Llama 3.1 Instruct (8B)",
      size: "4.7 GB",
      parameters: "8 Billion",
      status: "downloaded",
      description: "Highly capable conversational LLM. Optimized for retrieval augmented generation (RAG) context synthesis and report checks."
    },
    {
      id: "deepseek",
      name: "DeepSeek Coder (6.7B)",
      size: "3.8 GB",
      parameters: "6.7 Billion",
      status: "not-installed",
      description: "Ultra-efficient reasoning engine. Exceptional semantic search extraction and structured data comparison."
    }
  ]);

  const [temperature, setTemperature] = useState(0.2);
  const [maxTokens, setMaxTokens] = useState(4096);
  const [sysPrompt, setSysPrompt] = useState("You are MSC Copilot. You are a private conversational Enterprise Intelligence Assistant...");

  const handleDownload = (id: string) => {
    setModelsList(prev => prev.map(m => {
      if (m.id === id) {
        return { ...m, status: "downloading", progress: 0 };
      }
      return m;
    }));

    // Simulate download
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += 10;
      setModelsList(prev => prev.map(m => {
        if (m.id === id) {
          if (currentProgress >= 100) {
            clearInterval(interval);
            return { ...m, status: "downloaded", progress: undefined };
          }
          return { ...m, progress: currentProgress };
        }
        return m;
      }));
    }, 300);
  };

  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 font-sans">
          Local LLM Compute Console
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Select and configure private Large Language Models running on your local machine via Ollama.
        </p>
      </div>

      {/* Models Selector Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {modelsList.map((m) => {
          const isActive = m.id === activeModelId;
          return (
            <Card 
              key={m.id} 
              className={`bg-white border transition-all duration-300 flex flex-col justify-between shadow-sm ${
                isActive 
                  ? "border-blue-500 bg-blue-50/10 shadow-sm" 
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <CardHeader className="py-4 border-b border-slate-100 bg-slate-50/20">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <CardTitle className="text-sm font-semibold text-slate-700">{m.name}</CardTitle>
                    <CardDescription className="text-[10px] font-mono text-slate-400 font-semibold">
                      {m.parameters} • {m.size}
                    </CardDescription>
                  </div>
                  <Cpu className={`h-4.5 w-4.5 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                </div>
              </CardHeader>
              <CardContent className="p-4 flex-grow flex flex-col justify-between space-y-4">
                <p className="text-[11px] text-slate-600 leading-relaxed font-sans">{m.description}</p>
                
                {/* Actions */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600">
                        <CheckCircle2 className="h-3 w-3" /> Active Engine
                      </span>
                    ) : m.status === "downloaded" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                        <CheckCircle2 className="h-3 w-3" /> Standby
                      </span>
                    ) : m.status === "downloading" ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 animate-pulse">
                        <DownloadCloud className="h-3 w-3" /> Downloading ({m.progress}%)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600">
                        <AlertCircle className="h-3 w-3" /> Not Downloaded
                      </span>
                    )}
                  </div>

                  {m.status === "not-installed" ? (
                    <button
                      onClick={() => handleDownload(m.id)}
                      className="text-xs bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 font-semibold px-2.5 py-1 rounded transition-colors shadow-sm"
                    >
                      Pull Model
                    </button>
                  ) : m.status === "downloaded" ? (
                    <button
                      onClick={() => onSelectModel(m.id)}
                      className="text-xs bg-blue-600 hover:bg-blue-500 text-slate-100 font-semibold px-2.5 py-1 rounded transition-colors shadow-sm"
                    >
                      Load Model
                    </button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Configuration & Sliders */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Sliders */}
        <Card className="bg-white border border-slate-200 shadow-sm md:col-span-1">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Sliders className="h-4 w-4 text-blue-600" /> Parameter Weights
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Temp Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-500">Temperature</span>
                <span className="font-mono text-blue-600 font-semibold">{temperature}</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={temperature}
                onChange={(e) => setTemperature(parseFloat(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-500 leading-normal font-sans">
                Lower temperatures mean more deterministic, analytical queries. Recommended for SQL.
              </p>
            </div>

            {/* Context Tokens */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-sans">
                <span className="text-slate-500">Max Token Limit</span>
                <span className="font-mono text-blue-600 font-semibold">{maxTokens}</span>
              </div>
              <input
                type="range"
                min="2048"
                max="8192"
                step="512"
                value={maxTokens}
                onChange={(e) => setMaxTokens(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <p className="text-[10px] text-slate-500 leading-normal font-sans">
                Determines how much text can be read in a single retrieval operation.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* System Prompt & Instructions */}
        <Card className="bg-white border border-slate-200 shadow-sm md:col-span-2 space-y-4 p-4 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Info className="h-4 w-4 text-blue-600" /> Active System Rules
            </h3>
            <textarea
              value={sysPrompt}
              onChange={(e) => setSysPrompt(e.target.value)}
              className="w-full h-32 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs text-slate-700 font-sans focus:outline-none focus:bg-white focus:border-slate-300 transition-colors leading-relaxed mt-2"
            />
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-sans border-t border-slate-200/80 pt-3">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Enterprise Guardrails: System ensures zero remote internet transmission of sensitive data during LLM processing.</span>
          </div>
        </Card>
      </div>
    </div>
  );
}
