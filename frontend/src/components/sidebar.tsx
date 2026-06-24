"use client";

import React from "react";
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Cpu, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  Command,
  Database,
  Power
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({
  collapsed,
  setCollapsed,
  activeTab,
  setActiveTab,
}: SidebarProps) {
  const coreNavItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "chat", label: "Chat", icon: MessageSquare },
    { id: "documents", label: "Documents", icon: FileText },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  const configNavItems = [
    { id: "models", label: "Models", icon: Cpu },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-slate-200/80 bg-slate-50 transition-all duration-300 ease-in-out select-none shrink-0 z-10",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Brand Header */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-slate-200/80 bg-white">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 text-blue-600">
            <Command className="h-4.5 w-4.5" />
          </div>
          {!collapsed && (
            <span className="font-sans text-sm font-semibold tracking-tight text-slate-800 truncate">
              MSC <span className="text-blue-600 font-bold">AI Hub</span>
            </span>
          )}
        </div>
        
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors shadow-sm"
            title="Collapse Navigation"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {/* Core Pages */}
        {coreNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-all group relative border border-transparent",
                isActive
                  ? "bg-blue-50 border-blue-100/30 text-blue-600 font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/30"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105", isActive ? "text-blue-600" : "text-slate-500 group-hover:text-slate-800")} />
              {!collapsed && <span>{item.label}</span>}
              
              {/* Active Tab Glow Indicator */}
              {isActive && (
                <div className="absolute right-2 h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
              )}
            </button>
          );
        })}

        {/* Configuration Group */}
        <div className="pt-4 mt-4 border-t border-slate-200/60">
          {!collapsed && (
            <p className="px-3 text-[9px] font-semibold uppercase tracking-wider text-slate-400 mb-2 font-sans">
              System Settings
            </p>
          )}
          {configNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-all group relative border border-transparent",
                  isActive
                    ? "bg-blue-50 border-blue-100/30 text-blue-600 font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/30"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={cn("h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105", isActive ? "text-blue-600" : "text-slate-500 group-hover:text-slate-800")} />
                {!collapsed && <span>{item.label}</span>}
                
                {/* Active Tab Glow Indicator */}
                {isActive && (
                  <div className="absolute right-2 h-1.5 w-1.5 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Private Data Connection Status */}
      <div className={cn("px-4 py-3 border-t border-slate-200/80 bg-slate-100/20", collapsed ? "items-center" : "")}>
        {!collapsed ? (
          <div className="space-y-2 font-sans text-[11px]">
            <div className="flex items-center justify-between text-slate-500">
              <span className="tracking-wider uppercase font-semibold text-[9px]">DATA SYSTEMS</span>
              <span className="text-emerald-600 flex items-center gap-1.5 font-semibold">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                SECURE
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-slate-500">
                <span className="flex items-center gap-1.5"><Database className="h-3 w-3 text-slate-400" /> SQLite DB</span>
                <span className="font-semibold text-slate-700">Connected</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center" title="Systems Secure">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
          </div>
        )}
      </div>

      {/* Expand Navigation Button */}
      {collapsed && (
        <div className="flex justify-center p-3 border-t border-slate-200/80">
          <button
            onClick={() => setCollapsed(false)}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors shadow-sm"
            title="Expand Navigation"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Corporate User Profile */}
      <div className="p-3 border-t border-slate-200/80 bg-slate-100/40">
        <div className={cn("flex items-center gap-3", collapsed ? "justify-center" : "px-1")}>
          <div className="relative shrink-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-sans text-xs font-semibold">
              MM
            </div>
            <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 border border-white" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate font-sans">Muzammil Muzaffar</p>
              <p className="text-[10px] text-slate-500 font-sans truncate">Data Engineer</p>
            </div>
          )}
          {!collapsed && (
            <button className="text-slate-400 hover:text-slate-700 transition-colors" title="Logout">
              <Power className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
