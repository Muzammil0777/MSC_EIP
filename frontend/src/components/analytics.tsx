"use client";

import React, { useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, Play, Database, Table, HelpCircle } from "lucide-react";

// Pre-defined demo dataset
const monthlySales = [
  { name: "Jan", revenue: 840000, orders: 120 },
  { name: "Feb", revenue: 950000, orders: 140 },
  { name: "Mar", revenue: 1100000, orders: 165 },
  { name: "Apr", revenue: 1020000, orders: 155 },
  { name: "May", revenue: 1250000, orders: 190 },
  { name: "Jun", revenue: 1420000, orders: 210 },
];

const categoryDistribution = [
  { name: "Enterprise SaaS", value: 450000 },
  { name: "Hardware Systems", value: 300000 },
  { name: "Cloud Compute", value: 250000 },
  { name: "Consulting Services", value: 150000 },
];

const cityRevenue = [
  { name: "Mumbai", value: 520000 },
  { name: "Bangalore", value: 480000 },
  { name: "Delhi", value: 350000 },
  { name: "Chennai", value: 290000 },
  { name: "Hyderabad", value: 210000 },
];

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

const queryTemplates = [
  {
    id: "q1",
    title: "Sales Trends (Last 6 Months)",
    sql: "SELECT strftime('%m', order_date) as month, SUM(revenue) as total_revenue, COUNT(id) as total_orders FROM sales GROUP BY month ORDER BY month DESC LIMIT 6;",
    chartType: "line",
    data: monthlySales,
    keys: { x: "name", y: "revenue", label: "Revenue (INR)" },
    tableHeaders: ["Month", "Total Revenue (INR)", "Total Orders"],
    tableRows: [
      ["Jun 2026", "1,420,000", "210"],
      ["May 2026", "1,250,000", "190"],
      ["Apr 2026", "1,020,000", "155"],
      ["Mar 2026", "1,100,000", "165"],
      ["Feb 2026", "950,000", "140"],
      ["Jan 2026", "840,000", "120"],
    ]
  },
  {
    id: "q2",
    title: "Regional Sales Distribution",
    sql: "SELECT city, SUM(revenue) as total_revenue FROM sales GROUP BY city ORDER BY total_revenue DESC;",
    chartType: "bar",
    data: cityRevenue,
    keys: { x: "name", y: "value", label: "Revenue (INR)" },
    tableHeaders: ["City", "Total Revenue (INR)", "Market Share"],
    tableRows: [
      ["Mumbai", "520,000", "28.1%"],
      ["Bangalore", "480,000", "25.9%"],
      ["Delhi", "350,000", "18.9%"],
      ["Chennai", "290,000", "15.7%"],
      ["Hyderabad", "210,000", "11.4%"],
    ]
  },
  {
    id: "q3",
    title: "Revenue by Product Category",
    sql: "SELECT category, SUM(revenue) as category_revenue FROM products JOIN sales ON products.id = sales.product_id GROUP BY category;",
    chartType: "pie",
    data: categoryDistribution,
    keys: { x: "name", y: "value", label: "Revenue" },
    tableHeaders: ["Category", "Total Revenue (INR)", "Percentage"],
    tableRows: [
      ["Enterprise SaaS", "450,000", "39.1%"],
      ["Hardware Systems", "300,000", "26.1%"],
      ["Cloud Compute", "250,000", "21.7%"],
      ["Consulting Services", "150,000", "13.1%"],
    ]
  }
];

export default function Analytics() {
  const [selectedQuery, setSelectedQuery] = useState(queryTemplates[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [runCompleted, setRunCompleted] = useState(true);

  const handleRunQuery = (query: typeof queryTemplates[0]) => {
    setIsRunning(true);
    setRunCompleted(false);
    setSelectedQuery(query);
    setTimeout(() => {
      setIsRunning(false);
      setRunCompleted(true);
    }, 800);
  };

  return (
    <div className="flex-grow overflow-y-auto bg-slate-50/40 p-6 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-xl font-bold tracking-tight text-slate-800 font-sans">
          Conversational Analytics Engine
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Explore structured enterprise intelligence. Drill down on sales trends, customer shares, and category distributions.
        </p>
      </div>

      {/* Main Charts Row */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Sales Line Chart */}
        <Card className="bg-white border border-slate-200 shadow-sm md:col-span-2">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <LineIcon className="h-4 w-4 text-blue-600" /> Revenue Growth Trend
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#475569" fontSize={11} />
                <YAxis stroke="#475569" fontSize={11} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
                  labelStyle={{ color: "#334155" }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  name="Monthly Revenue (INR)" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Share Pie Chart */}
        <Card className="bg-white border border-slate-200 shadow-sm">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <PieIcon className="h-4 w-4 text-blue-600" /> Revenue by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6 h-60 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryDistribution}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }}
                  formatter={(value) => `INR ${(Number(value)).toLocaleString()}`}
                />
                <Legend 
                  layout="horizontal" 
                  align="center"
                  verticalAlign="bottom"
                  wrapperStyle={{ fontSize: 10, paddingBottom: 5 }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* SQL Query Sandbox Area */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Selector Panel */}
        <Card className="bg-white border border-slate-200 shadow-sm md:col-span-1">
          <CardHeader className="py-4 border-b border-slate-200 bg-slate-50/30">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-blue-600" /> Query Playfield
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            <p className="text-[11px] text-slate-500 px-2 py-1 leading-relaxed">
              Select a query mapping scenario to test the conversational SQL generation backend:
            </p>
            {queryTemplates.map((q) => (
              <button
                key={q.id}
                onClick={() => handleRunQuery(q)}
                className={`w-full text-left p-3 rounded-lg text-xs font-medium border transition-all flex items-center justify-between ${
                  selectedQuery.id === q.id
                    ? "bg-blue-50 border-blue-100/60 text-blue-600 shadow-sm font-semibold"
                    : "bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                <span>{q.title}</span>
                <Play className="h-3.5 w-3.5" />
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Output Panel */}
        <Card className="bg-white border border-slate-200 shadow-sm md:col-span-2 flex flex-col min-h-80">
          <CardHeader className="py-3 border-b border-slate-200 bg-slate-50/30 flex flex-row items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Database className="h-4 w-4 text-blue-600" /> Generated SQL & Execution Results
            </CardTitle>
            <span className="text-[10px] font-mono text-slate-400 font-semibold">ENGINE: SQL-AGENT-v1</span>
          </CardHeader>
          <CardContent className="p-4 flex-1 flex flex-col space-y-4">
            {/* SQL Query block */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 font-mono text-[11px] text-blue-600 whitespace-pre-wrap leading-relaxed select-all">
              {selectedQuery.sql}
            </div>

            {/* Run states */}
            {isRunning ? (
              <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-500 text-xs">
                <span className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mb-2" />
                Querying corporate SQLite database...
              </div>
            ) : runCompleted ? (
              <div className="grid gap-6 md:grid-cols-2">
                {/* Data Table */}
                <div className="border border-slate-200 rounded-lg overflow-hidden shadow-sm bg-white">
                  <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
                    <Table className="h-3.5 w-3.5 text-blue-500" /> Data Rows
                  </div>
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-555 font-semibold bg-slate-50/50">
                        {selectedQuery.tableHeaders.map((header, idx) => (
                          <th key={idx} className="py-2 px-3">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedQuery.tableRows.map((row, rowIdx) => (
                        <tr key={rowIdx} className="hover:bg-slate-50/30">
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx} className="py-2 px-3 text-slate-700">{cell}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Render Small Recharts visualization of the Query */}
                <div className="border border-slate-200 rounded-lg p-3 flex flex-col h-56 justify-center shadow-sm bg-white">
                  <div className="text-[10px] font-semibold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider mb-3 select-none">
                    <BarChart3 className="h-3.5 w-3.5 text-blue-600" /> Visual Output
                  </div>
                  
                  <div className="flex-1 min-h-0 w-full">
                    {selectedQuery.chartType === "line" && (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={selectedQuery.data as any[]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey={selectedQuery.keys.x} stroke="#475569" fontSize={9} />
                          <YAxis stroke="#475569" fontSize={9} tickFormatter={(v) => `${v / 1000}k`} />
                          <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} />
                          <Line type="monotone" dataKey={selectedQuery.keys.y} name={selectedQuery.keys.label} stroke="#3b82f6" strokeWidth={1.5} dot={{ r: 3 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                    
                    {selectedQuery.chartType === "bar" && (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={selectedQuery.data as any[]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis dataKey={selectedQuery.keys.x} stroke="#475569" fontSize={9} />
                          <YAxis stroke="#475569" fontSize={9} tickFormatter={(v) => `${v / 1000}k`} />
                          <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} />
                          <Bar dataKey={selectedQuery.keys.y} name={selectedQuery.keys.label} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}

                    {selectedQuery.chartType === "pie" && (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={selectedQuery.data as any[]}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={50}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {selectedQuery.data.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
