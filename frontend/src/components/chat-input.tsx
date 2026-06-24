"use client";

import React, { useRef, useState, useEffect } from "react";
import { 
  Paperclip, 
  Send, 
  Database,
  X,
  FileText
} from "lucide-react";

interface DocFile {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
  status: string;
  chunks: number;
}

interface ChatInputProps {
  onSendMessage: (text: string, attachments?: { name: string; size: string }[]) => void;
  inputValue: string;
  setInputValue: (val: string) => void;
  activeModelName: string;
  isStreaming?: boolean;
  onUploadFile?: (name: string, size: string, file: File) => Promise<void>;
  documents: DocFile[];
}

export default function ChatInput({
  onSendMessage,
  inputValue,
  setInputValue,
  activeModelName,
  isStreaming,
  onUploadFile,
  documents
}: ChatInputProps) {
  const [attachments, setAttachments] = useState<{ name: string; size: string }[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
    }
  }, [inputValue]);

  const handleSend = () => {
    if ((!inputValue.trim() && attachments.length === 0) || isStreaming) return;
    onSendMessage(inputValue, attachments.length > 0 ? attachments : undefined);
    setInputValue("");
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleToggleFile = (fileName: string) => {
    setSelectedFiles(prev => 
      prev.includes(fileName)
        ? prev.filter(name => name !== fileName)
        : [...prev, fileName]
    );
  };

  const handleModalFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      alert("Only PDF files are supported for document indexing.");
      return;
    }

    const sizeStr = file.size > 1024 * 1024 
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
      : `${(file.size / 1024).toFixed(0)} KB`;

    if (onUploadFile) {
      setUploadingFile(true);
      try {
        await onUploadFile(file.name, sizeStr, file);
        // Automatically select the newly uploaded file
        setSelectedFiles(prev => [...prev, file.name]);
      } catch (err) {
        console.error("Upload failed:", err);
      } finally {
        setUploadingFile(false);
      }
    } else {
      setSelectedFiles(prev => [...prev, file.name]);
    }

    if (modalFileInputRef.current) {
      modalFileInputRef.current.value = "";
    }
  };

  const handleConfirmAttachments = () => {
    // Map selected filenames back to their details
    const newAttachments = selectedFiles.map(fileName => {
      // Find file in documents list
      const doc = documents.find(d => d.name === fileName);
      return {
        name: fileName,
        size: doc ? doc.size : "Index Pending"
      };
    });
    setAttachments(newAttachments);
    setIsModalOpen(false);
  };

  const handleOpenModal = () => {
    if (isStreaming) return;
    // Pre-select files that are already attached
    setSelectedFiles(attachments.map(att => att.name));
    setIsModalOpen(true);
  };

  const estimatedTokens = Math.ceil(inputValue.length / 4);

  return (
    <div className="border-t border-slate-200 bg-white p-4 w-full relative">
      <div className="max-w-4xl mx-auto space-y-3">
        
        {/* Attachment & Model details line */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Active Model Indicator */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-lg shadow-sm">
            <Database className="h-3.5 w-3.5 text-blue-600" />
            <span className="font-semibold text-[11px]">{activeModelName}</span>
          </div>

          {/* Token usage context info */}
          <div className="text-[10px] text-slate-500 font-sans">
            Context usage: <span className="text-slate-700 font-semibold">{estimatedTokens}</span> / <span className="text-slate-500">8,192</span> tokens
          </div>
        </div>

        {/* Input Text Area Box */}
        <div className="relative flex flex-col w-full bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:bg-white focus-within:border-slate-300 transition-all shadow-inner">
          
          {/* Multiple Attachments Preview Card */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3 mx-3">
              {attachments.map((att, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-blue-50 border border-blue-100 text-blue-650 px-2.5 py-1 rounded-lg text-xs shadow-sm">
                  <Paperclip className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                  <span className="font-medium truncate max-w-[200px]">{att.name} ({att.size})</span>
                  <button 
                    onClick={() => setAttachments(prev => prev.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-slate-650 ml-1 transition-colors"
                    title="Remove context attachment"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end px-3 py-2.5">
            {/* Attachment Pin Button - Opens Custom Modal */}
            <button
              onClick={handleOpenModal}
              disabled={isStreaming}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:text-slate-650 hover:bg-slate-200/50 transition-colors disabled:opacity-50"
              title="Add documents to chat context"
            >
              <Paperclip className="h-4.5 w-4.5" />
            </button>

            {/* Input Box */}
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isStreaming}
              placeholder="Ask a question about sales, top customers, or SOP policies..."
              className="flex-grow max-h-[180px] min-h-[36px] bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none resize-none font-sans py-2 px-3 leading-relaxed disabled:opacity-50"
            />

            {/* Submit Send Button */}
            <button
              onClick={handleSend}
              disabled={(!inputValue.trim() && attachments.length === 0) || isStreaming}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all ${
                (inputValue.trim() || attachments.length > 0) && !isStreaming
                  ? "bg-blue-600 border-blue-500 text-slate-100 hover:bg-blue-500 shadow-sm"
                  : "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed"
              }`}
              title="Execute search"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Attachments Selection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-sans select-none animate-fadeIn">
          <div className="bg-white border border-slate-200 rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh] animate-slideUp">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
              <div>
                <h2 className="text-sm font-bold text-slate-850">Attach Context Documents</h2>
                <p className="text-[10px] text-slate-400 mt-0.5">Select files to scope the RAG queries.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-4 flex-1 overflow-y-auto space-y-4 max-h-[350px]">
              
              {/* Existing Uploaded Files List */}
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Indexed Files Vault</span>
                
                {documents.length === 0 ? (
                  <p className="text-xs text-slate-500 italic p-6 bg-slate-50 border border-slate-200 border-dashed rounded-xl text-center">
                    No documents indexed yet. Upload a PDF file below to start.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    {documents.map((doc) => {
                      const isSelected = selectedFiles.includes(doc.name);
                      return (
                        <div 
                          key={doc.id} 
                          onClick={() => handleToggleFile(doc.name)}
                          className={`flex items-center justify-between p-3 text-xs cursor-pointer transition-colors hover:bg-slate-50/60 ${
                            isSelected ? "bg-blue-50/20" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input 
                              type="checkbox" 
                              checked={isSelected}
                              readOnly
                              className="rounded border-slate-350 text-blue-600 focus:ring-blue-500 h-3.5 w-3.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-700 truncate">{doc.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{doc.size} • {doc.uploadedAt} • {doc.chunks || 0} chunks</p>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                            doc.status === "indexed" 
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                              : "bg-blue-50 text-blue-600 border border-blue-100 animate-pulse"
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              
              {/* Upload New File Trigger */}
              <div className="pt-2">
                <input 
                  type="file" 
                  ref={modalFileInputRef} 
                  onChange={handleModalFileChange} 
                  accept=".pdf" 
                  className="hidden" 
                />
                <button
                  onClick={() => modalFileInputRef.current?.click()}
                  disabled={uploadingFile}
                  className="w-full flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 border-dashed hover:border-slate-350 hover:bg-slate-100/50 text-slate-600 text-xs font-semibold py-3 px-4 rounded-xl transition-all disabled:opacity-50"
                >
                  {uploadingFile ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin" />
                      <span>Indexing document...</span>
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 text-slate-500" />
                      <span>Upload & Index New PDF</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 flex items-center justify-end gap-3 bg-slate-50/50">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold py-2 px-4 rounded-lg transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmAttachments}
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2 px-4 rounded-lg transition-all shadow-sm flex items-center gap-1.5"
              >
                <span>Attach Selected</span>
                {selectedFiles.length > 0 && (
                  <span className="bg-blue-700 text-white rounded-full h-4.5 min-w-[18px] px-1 flex items-center justify-center text-[10px] font-bold">
                    {selectedFiles.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
