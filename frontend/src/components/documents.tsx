"use client";

import React, { useState } from "react";
import { 
  FileText, 
  UploadCloud, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  AlertCircle,
  Database,
  Search,
  BookOpen
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface DocFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  status: "indexed" | "vectorizing" | "uploading" | "failed";
  progress?: number;
  chunks: number;
}

interface DocumentsProps {
  documents: DocFile[];
  onUpload: (name: string, size: string, file?: File) => void;
  onDelete: (id: string) => void;
}

export default function Documents({ documents, onUpload, onDelete }: DocumentsProps) {
  const [dragActive, setDragActive] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${(file.size / 1024).toFixed(0)} KB`;
      onUpload(file.name, sizeStr, file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeStr = file.size > 1024 * 1024 
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
        : `${(file.size / 1024).toFixed(0)} KB`;
      onUpload(file.name, sizeStr, file);
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 font-sans">
          Document Intelligence Vault
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Upload and index PDF manuals, policy SOPs, and reports into the local RAG database (ChromaDB).
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center border border-dashed rounded-xl p-8 text-center transition-all duration-300 ${
          dragActive 
            ? "border-blue-500 bg-blue-50/5 shadow-sm" 
            : "border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50/50"
        }`}
      >
        <input
          type="file"
          id="file-upload"
          accept=".pdf,.txt,.docx,.csv"
          onChange={handleFileInput}
          className="hidden"
        />
        <div className="p-3 rounded-full bg-slate-50 border border-slate-200 text-slate-400 mb-3">
          <UploadCloud className="h-6 w-6 text-blue-600" />
        </div>
        <h3 className="text-sm font-semibold text-slate-700">Drag & drop your files here</h3>
        <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-normal">
          Supports PDF, TXT, or CSV (up to 20MB). Files are analyzed and converted to embeddings locally.
        </p>
        <label
          htmlFor="file-upload"
          className="mt-4 cursor-pointer inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-slate-100 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-sm"
        >
          Select File
        </label>
      </div>

      {/* Vector Queue Grid */}
      {documents.some(doc => doc.status === "uploading" || doc.status === "vectorizing") && (
        <Card className="bg-white border border-slate-200 shadow-sm">
          <CardHeader className="py-3.5 border-b border-slate-200 bg-slate-50/50">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-600" /> Embedding & Indexing Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-3">
            {documents.filter(doc => doc.status === "uploading" || doc.status === "vectorizing").map(doc => (
              <div key={doc.id} className="space-y-1.5 p-3 rounded-lg bg-slate-50 border border-slate-200/60">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-slate-700 truncate max-w-sm flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-slate-400" /> {doc.name}
                  </span>
                  <span className="text-[10px] text-blue-600 flex items-center gap-1 font-mono font-semibold">
                    <Clock className="h-3 w-3 animate-spin" /> {doc.status === "uploading" ? "Uploading" : "Chunking & Embedding..."} ({doc.progress || 0}%)
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${doc.progress || 0}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Documents List */}
      <Card className="bg-white border border-slate-200 shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200">
          <div>
            <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" /> Indexed Knowledge Base ({documents.filter(d => d.status === "indexed").length})
            </CardTitle>
            <CardDescription className="text-xs text-slate-500 font-sans mt-0.5">
              Vector chunks are loaded and accessible by the RAG search tool during chat sessions.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-60">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search indexed files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-8 pr-3 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-slate-300 transition-colors"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {filteredDocs.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              No files found in index. Upload documents above to build your private corporate knowledge database.
            </div>
          ) : (
            <table className="w-full min-w-[600px] text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/50 text-slate-555 font-semibold select-none">
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px]">File Name</th>
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px]">Size</th>
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px]">Index Date</th>
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px]">Status</th>
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px]">Chunks</th>
                  <th className="py-3 px-4 uppercase tracking-wider text-[10px] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800 flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-slate-450" />
                      {doc.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{doc.size}</td>
                    <td className="py-3 px-4 text-slate-600">{doc.uploadedAt}</td>
                    <td className="py-3 px-4">
                      {doc.status === "indexed" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 shadow-sm">
                          <CheckCircle2 className="h-3 w-3" /> Searchable
                        </span>
                      ) : doc.status === "failed" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-rose-600 bg-rose-50 border border-rose-100 shadow-sm">
                          <AlertCircle className="h-3 w-3" /> Error
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-blue-600 bg-blue-50 border border-blue-100 animate-pulse shadow-sm">
                          <Clock className="h-3 w-3" /> Processing
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{doc.chunks}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onDelete(doc.id)}
                        className="text-slate-400 hover:text-rose-650 transition-colors p-1"
                        title="Remove file and clear vector indices"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
