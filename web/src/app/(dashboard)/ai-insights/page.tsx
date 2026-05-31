"use client";

import React, { useState, useEffect } from "react";
import { localDb } from "@/lib/firebase-client";
import { parseSmartSearch, getAttendanceInsights } from "@/lib/mock-ai";
import {
  Brain,
  Sparkles,
  Search,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Clock,
  HelpCircle,
  Activity,
  Award,
  ChevronRight
} from "lucide-react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";

export default function AiInsightsDesk() {
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const sList = localDb.getStudents();
    setStudents(sList);
    setAttendance(localDb.getAttendance());
    // Seed default results
    setResults(sList);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      setResults(students);
      setSearched(false);
      return;
    }
    const filtered = parseSmartSearch(query, students);
    setResults(filtered);
    setSearched(true);
  };

  const handleSuggestion = (suggestedText: string) => {
    setQuery(suggestedText);
    const filtered = parseSmartSearch(suggestedText, students);
    setResults(filtered);
    setSearched(true);
  };

  // Recharts Chart Dataset: simulated student retention/graduation path forecasting
  const retentionForecastData = [
    { year: "Sem 1", Retention: 100 },
    { year: "Sem 2", Retention: 98 },
    { year: "Sem 3", Retention: 96 },
    { year: "Sem 4", Retention: 95 },
    { year: "Sem 5", Retention: 94 },
    { year: "Sem 6 (Current)", Retention: 94 },
    { year: "Sem 7 Forecast", Retention: 93.8 },
    { year: "Sem 8 Forecast", Retention: 93.5 }
  ];

  const attendanceInsightText = getAttendanceInsights(attendance);

  return (
    <div className="space-y-8 pb-12">
      {/* Upper header */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-tr from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 text-brand-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5" /> AI NLP Compiler Enabled
          </div>
          <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight">AI Insights & Natural Search</h1>
          <p className="text-slate-400 text-sm md:text-base max-w-2xl leading-relaxed">
            Query student indices using conversational syntax, view predictive analytics risk rates, or inspect graduation curves.
          </p>
        </div>
      </div>

      {/* Smart NLP Search Bar */}
      <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute inset-y-0 left-3.5 my-auto w-5.5 h-5.5 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type query: 'unplaced students with CGPA > 8' or 'show CS students with high risk'..."
            className="w-full pl-12 pr-28 py-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-50 focus:outline-none focus:border-brand-500 transition duration-200 text-sm"
          />
          <button
            type="submit"
            className="absolute inset-y-1.5 right-1.5 px-5 py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-lg text-xs tracking-wider uppercase transition shadow"
          >
            Query
          </button>
        </form>

        {/* Suggestion tags */}
        <div className="space-y-2">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Example queries:</span>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              "Find cs students with cgpa > 8 who are unplaced",
              "Show high risk students in Computer Science",
              "Show unplaced students with high cgpa"
            ].map((text) => (
              <button
                key={text}
                onClick={() => handleSuggestion(text)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition"
              >
                "{text}"
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Split Roster Results vs Retention Forecast Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Results grid */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {searched ? `Found ${results.length} Matches` : "All Roster Indices"}
            </h3>
            {searched && (
              <button
                onClick={() => { setQuery(""); setResults(students); setSearched(false); }}
                className="text-xs font-semibold text-slate-400 hover:text-slate-950 dark:hover:text-white"
              >
                Reset Filter
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-900 max-h-[360px] overflow-y-auto pr-2 space-y-3">
            {results.length > 0 ? (
              results.map((student) => (
                <div key={student.uid} className="flex items-center justify-between pt-3 first:pt-0">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.profilePhoto}
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                      alt=""
                    />
                    <div>
                      <span className="block text-sm font-bold text-slate-900 dark:text-white">{student.fullName}</span>
                      <span className="block text-xs text-slate-400">USN: {student.usn} | GPA: {student.cgpa}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      student.riskLevel === "High"
                        ? "bg-red-500/10 text-red-500"
                        : student.riskLevel === "Medium"
                        ? "bg-amber-500/10 text-amber-500"
                        : "bg-emerald-500/10 text-emerald-500"
                    }`}>
                      {student.riskLevel} Risk
                    </span>
                    <Link
                      href={`/students/${student.uid}`}
                      className="p-1 rounded border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 text-slate-400 text-xs">
                No matching students found on current query parameters.
              </div>
            )}
          </div>
        </div>

        {/* Predictive charts */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-6">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Retention & Cohort Forecast</h3>
            <p className="text-xs text-slate-400">Estimated graduation retention rate over terms</p>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={retentionForecastData}>
                <XAxis dataKey="year" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis domain={[90, 100]} stroke="#94a3b8" fontSize={9} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "8px", color: "#fff" }} />
                <Area type="monotone" dataKey="Retention" stroke="#6366f1" strokeWidth={2} fillOpacity={0.1} fill="#6366f1" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs space-y-1.5 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-brand-500 font-bold">
              <Activity className="w-3.5 h-3.5" /> Telemetry Summary:
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              {attendanceInsightText}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
