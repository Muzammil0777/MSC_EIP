"use client";

import React from "react";
import { 
  TrendingUp, 
  FileText, 
  Users, 
  MapPin, 
  ArrowRight 
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface SuggestedCardsProps {
  onSelect: (prompt: string) => void;
}

export default function SuggestedCards({ onSelect }: SuggestedCardsProps) {
  const suggestions = [
    {
      title: "Sales Trends Analysis",
      description: "Analyze sales trends for the last six months using SQLite.",
      prompt: "Show sales trends for the last six months.",
      icon: TrendingUp,
      color: "group-hover:text-blue-600 text-blue-500",
      bgGlow: "hover:border-blue-350 hover:shadow-md",
    },
    {
      title: "SOP Leave Policy",
      description: "Ask questions about leave policies uploaded in company documents.",
      prompt: "What is the policy for short-term personal leaves in our SOP v2?",
      icon: FileText,
      color: "group-hover:text-emerald-600 text-emerald-500",
      bgGlow: "hover:border-emerald-350 hover:shadow-md",
    },
    {
      title: "Top Customers by Revenue",
      description: "Find which customer generated the highest revenue.",
      prompt: "Which customer generated the highest revenue?",
      icon: Users,
      color: "group-hover:text-amber-600 text-amber-500",
      bgGlow: "hover:border-amber-355 hover:shadow-md",
    },
    {
      title: "Regional Sales Comparison",
      description: "Compare category sales figures by target metropolitan cities.",
      prompt: "Compare our product category sales by city.",
      icon: MapPin,
      color: "group-hover:text-cyan-600 text-cyan-500",
      bgGlow: "hover:border-cyan-350 hover:shadow-md",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto w-full px-4">
      {suggestions.map((card, idx) => {
        const Icon = card.icon;
        return (
          <Card
            key={idx}
            onClick={() => onSelect(card.prompt)}
            className={`bg-white border border-slate-200 cursor-pointer transition-all duration-300 group shadow-sm ${card.bgGlow}`}
          >
            <CardContent className="p-4 flex flex-col justify-between h-28">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-xs font-semibold tracking-tight text-slate-700 uppercase group-hover:text-blue-600 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 group-hover:text-slate-600 transition-colors leading-relaxed">
                    {card.description}
                  </p>
                </div>
                <div className={`p-1.5 rounded-lg bg-slate-50 border border-slate-200 shrink-0 transition-transform duration-300 group-hover:scale-105`}>
                  <Icon className={`h-4.5 w-4.5 transition-colors duration-300 ${card.color}`} />
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[9px] font-sans font-semibold text-slate-400 group-hover:text-blue-600 transition-colors self-end mt-2">
                <span>INJECT PROMPT</span>
                <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
