"use client";

import React from "react";
import { Settings as SettingsIcon, Database, Link, Power, ShieldCheck, RefreshCw, Layers } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SettingsProps {
  backendUrl: string;
  setBackendUrl: (url: string) => void;
  sandboxMode: boolean;
  setSandboxMode: (mode: boolean) => void;
  onClearCache: () => void;
}

export default function Settings({
  backendUrl,
  setBackendUrl,
  sandboxMode,
  setSandboxMode,
  onClearCache
}: SettingsProps) {
  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 font-sans flex items-center gap-2">
          <SettingsIcon className="h-5 w-5 text-blue-600" /> Platform Configuration
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure API keys, local ports, database endpoints, and system telemetry triggers.
        </p>
      </div>

      {/* Settings Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Core Settings */}
        <Card className="bg-white border border-slate-200 shadow-sm">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Link className="h-4 w-4 text-blue-600" /> API Connections
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            {/* Backend URL Input */}
            <div className="space-y-1.5">
              <label className="text-xs text-slate-500 font-sans">FastAPI Gateway URL</label>
              <input
                type="text"
                value={backendUrl}
                onChange={(e) => setBackendUrl(e.target.value)}
                placeholder="http://localhost:8000/api/v1"
                className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs text-slate-700 font-mono focus:outline-none focus:bg-white focus:border-slate-350 transition-all shadow-sm"
              />
            </div>

            {/* Sandbox Mode Toggle (Disabled to force live Ollama connection) */}
            <div className="hidden items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="space-y-0.5 max-w-[80%]">
                <span className="text-xs font-semibold text-slate-700 block">Offline Sandbox Mode</span>
                <span className="text-[10px] text-slate-500 leading-normal font-sans block">
                  Simulates backend streams, SQL tool pipelines, and ChromaDB uploads. Useful for offline demos.
                </span>
              </div>
              <button
                onClick={() => setSandboxMode(false)}
                className="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-slate-300"
              >
                <span className="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out translate-x-0" />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Database Schemas & Reset */}
        <Card className="bg-white border border-slate-200 shadow-sm">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Database className="h-4 w-4 text-blue-600" /> Database Integration Specs
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4 flex flex-col justify-between h-full min-h-48">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-sans">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>SQLite DB tables verified:</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-2 py-1.5 rounded text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>customers (100 rows)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-2 py-1.5 rounded text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>sales (10,000 rows)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-2 py-1.5 rounded text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>products (50 rows)</span>
                </div>
                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 px-2 py-1.5 rounded text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>purchase_orders (1k)</span>
                </div>
              </div>
            </div>

            {/* Clear memory buttons */}
            <div className="flex gap-3 pt-3 border-t border-slate-200">
              <button
                onClick={onClearCache}
                className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold py-1.5 rounded-lg transition-all shadow-sm"
              >
                <RefreshCw className="h-3 w-3" /> Clear Chat Memory
              </button>
              <button
                onClick={() => {
                  if (confirm("Reset connection ports to standard SQLite configs?")) {
                    setBackendUrl("http://localhost:8000/api/v1");
                    setSandboxMode(false);
                  }
                }}
                className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-slate-200 hover:border-slate-350 text-slate-500 hover:text-slate-700 text-xs font-semibold py-1.5 rounded-lg transition-all shadow-sm"
              >
                <Power className="h-3 w-3" /> Factory Reset
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tech Stack Info Banner */}
      <Card className="bg-white border border-slate-200 shadow-sm p-4">
        <div className="flex items-start gap-3 text-xs">
          <Layers className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1 font-sans">
            <h4 className="font-semibold text-slate-700">MSC Copilot Stack Specifications</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-2xl">
              Next.js 16 (App Router) • React 19 • TailwindCSS v4 • Lucide Icons • Recharts Integration • Vector search queries mapped to ChromaDB and semantic SQL models.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
