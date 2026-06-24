"use client";

import React, { useState } from "react";
import { 
  Database, 
  FileText, 
  Search,
  ArrowRight,
  Cpu
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardProps {
  onSearchQuery: (query: string) => void;
  documentCount: number;
  activeModelName: string;
}

export default function Dashboard({ 
  onSearchQuery, 
  documentCount, 
  activeModelName 
}: DashboardProps) {
  const [searchInput, setSearchInput] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    onSearchQuery(searchInput);
  };

  const quickPrompts = [
    {
      title: "Quarterly Revenue Breakdown",
      desc: "Retrieve and compare revenue metrics across Bangalore, Mumbai, and Chennai.",
      prompt: "Compare our product category sales by city."
    },
    {
      title: "Leave Allocation SOP",
      desc: "Verify short-term personal leave policy rules from the company handbook.",
      prompt: "What is the policy for short-term personal leaves in our SOP v2?"
    },
    {
      title: "Top-Performing Client",
      desc: "Identify customer accounts returning the highest revenue inside the database.",
      prompt: "Which customer generated the highest revenue?"
    }
  ];

  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 p-6 space-y-8 max-w-4xl mx-auto w-full select-none">
      
      {/* Greeting Banner */}
      <div className="space-y-1.5 pt-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 font-sans">
          Good morning, Muzammil.
        </h1>
        <p className="text-sm text-slate-500 font-sans">
          Search enterprise databases and policy guidelines.
        </p>
      </div>

      {/* Large Central Search Input */}
      <form onSubmit={handleSearchSubmit} className="relative w-full max-w-2xl">
        <Search className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search SQLite database, corporate PDFs, or ask business queries..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full bg-white border border-slate-200 focus:border-slate-300 rounded-xl py-3 pl-11 pr-24 text-sm text-slate-800 placeholder-slate-400 focus:outline-none transition-all shadow-sm"
        />
        <button
          type="submit"
          disabled={!searchInput.trim()}
          className="absolute right-2 top-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-slate-100 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-colors shadow-sm flex items-center gap-1"
        >
          Search <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Quick Summary Metadata Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* SQL status */}
        <Card className="bg-white border border-slate-200/80 shadow-sm">
          <CardHeader className="p-4 flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 font-sans">
              Structured Database
            </CardTitle>
            <Database className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-md font-bold text-slate-800">sqlite://sales.db</div>
            <p className="text-[10px] text-emerald-600 mt-1 font-semibold flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected (5 Tables)
            </p>
          </CardContent>
        </Card>

        {/* Documents Status */}
        <Card className="bg-white border border-slate-200/80 shadow-sm">
          <CardHeader className="p-4 flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 font-sans">
              Document Retrieval (RAG)
            </CardTitle>
            <FileText className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-md font-bold text-slate-800">{documentCount} PDF Manuals</div>
            <p className="text-[10px] text-blue-600 mt-1 font-semibold">
              ChromaDB Collection Active
            </p>
          </CardContent>
        </Card>

        {/* LLM Status */}
        <Card className="bg-white border border-slate-200/80 shadow-sm">
          <CardHeader className="p-4 flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 font-sans">
              Active LLM Compute
            </CardTitle>
            <Cpu className="h-4 w-4 text-cyan-600" />
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-md font-bold text-slate-800 truncate">{activeModelName}</div>
            <p className="text-[10px] text-cyan-600 mt-1 font-semibold">
              Local Ollama Node
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Suggested Quick Prompts Grid */}
      <div className="space-y-4 pt-4 border-t border-slate-200/80">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Suggested business questions
        </h3>
        
        <div className="grid gap-4 sm:grid-cols-3">
          {quickPrompts.map((item, idx) => (
            <Card
              key={idx}
              onClick={() => onSearchQuery(item.prompt)}
              className="bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all duration-300 group flex flex-col justify-between"
            >
              <CardContent className="p-4 flex flex-col justify-between h-32">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-normal font-sans">
                    {item.desc}
                  </p>
                </div>
                
                <div className="flex items-center gap-1 text-[9px] font-semibold text-slate-400 group-hover:text-blue-600 transition-colors pt-2 select-none">
                  <span>Query Database</span>
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

    </div>
  );
}
