"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { localDb } from "@/lib/firebase-client";
import { parseSmartSearch, analyzeStudentRisk } from "@/lib/mock-ai";
import {
  Users,
  Award,
  AlertTriangle,
  FileSpreadsheet,
  Clock,
  Sparkles,
  TrendingUp,
  Brain,
  ShieldCheck,
  ChevronRight,
  TrendingDown
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from "recharts";

export default function AdminDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load local state databases
    setStudents(localDb.getStudents());
    setLogs(localDb.getLogs());
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl shimmer border border-slate-200 dark:border-slate-800" />
          ))}
        </div>
        <div className="h-96 rounded-3xl shimmer border border-slate-200 dark:border-slate-800" />
      </div>
    );
  }

  // Calculate metrics
  const totalStudents = students.length;
  const placedCount = students.filter((s) => s.placementStatus === "Placed").length;
  const placementRate = totalStudents > 0 ? ((placedCount / totalStudents) * 100).toFixed(1) : "0";
  const averageCgpa = (students.reduce((acc, s) => acc + s.cgpa, 0) / totalStudents).toFixed(2);
  const averageAttendance = (students.reduce((acc, s) => acc + s.attendancePct, 0) / totalStudents).toFixed(1);

  // Compute AI Risk Levels
  const riskList = students.map(s => ({
    ...s,
    risk: analyzeStudentRisk(s)
  })).filter(s => s.risk.level === "High" || s.risk.level === "Medium");

  // Recharts Data Sets
  const departmentData = [
    { name: "Computer Science", value: students.filter(s => s.department === "Computer Science").length },
    { name: "Electronics", value: students.filter(s => s.department === "Electronics").length },
    { name: "Information Science", value: 4 }, // Add minor placeholders for display
  ];

  const academicHistoryData = [
    { semester: "Sem 1", averageGpa: 7.2 },
    { semester: "Sem 2", averageGpa: 7.5 },
    { semester: "Sem 3", averageGpa: 7.8 },
    { semester: "Sem 4", averageGpa: 8.1 },
    { semester: "Sem 5", averageGpa: 8.3 },
    { semester: "Sem 6", averageGpa: parseFloat(averageCgpa) }
  ];

  const feeRevenueData = [
    { month: "Jan", revenue: 140000 },
    { month: "Feb", revenue: 220000 },
    { month: "Mar", revenue: 310000 },
    { month: "Apr", revenue: 280000 },
    { month: "May", revenue: 390000 }
  ];

  const COLORS = ["#0e8df2", "#6366f1", "#10b981"];

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-indigo-700 text-white relative overflow-hidden shadow-xl shadow-brand-500/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider mb-3">
              <Brain className="w-3.5 h-3.5" /> Dashboard Intelligence Active
            </div>
            <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-tight mb-2">EduSphere AI Console</h1>
            <p className="text-white/80 text-sm md:text-base max-w-xl">
              Welcome back, administrator. Review overall department stats, check student placement cycles, or parse natural language queries in the AI tab.
            </p>
          </div>
          <div className="flex gap-3 shrink-0">
            <Link
              href="/ai-insights"
              className="px-5 py-3 rounded-xl bg-white hover:bg-slate-50 text-brand-600 font-bold text-sm tracking-wide shadow transition"
            >
              Ask AI Agent
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Stats counters grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Total Enrolled</span>
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <h3 className="font-display text-3xl font-black text-slate-900 dark:text-white">{totalStudents}</h3>
          <p className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" /> +4.2% Growth
          </p>
        </div>

        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Avg Class GPA</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-500 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <h3 className="font-display text-3xl font-black text-slate-900 dark:text-white">{averageCgpa}</h3>
          <p className="text-xs text-slate-500 font-semibold mt-1">Out of 10.0 scale</p>
        </div>

        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Attendance Rate</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <h3 className="font-display text-3xl font-black text-slate-900 dark:text-white">{averageAttendance}%</h3>
          <p className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" /> +1.2% this month
          </p>
        </div>

        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Placed Ratio</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <h3 className="font-display text-3xl font-black text-slate-900 dark:text-white">{placementRate}%</h3>
          <p className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" /> target: 95%
          </p>
        </div>
      </div>

      {/* Visual Analytics charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance history line chart */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Academic Performance Trend</h3>
              <p className="text-xs text-slate-400">Class average GPA trajectory over past six semesters</p>
            </div>
            <div className="w-3 h-3 rounded-full bg-indigo-500" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={academicHistoryData}>
                <defs>
                  <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="semester" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[5.0, 10.0]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "12px", color: "#fff" }} />
                <Area type="monotone" dataKey="averageGpa" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorGpa)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department share pie chart */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Department Enrollments</h3>
            <p className="text-xs text-slate-400">Student enrollment distribution across departments</p>
          </div>
          <div className="h-44 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "8px", color: "#fff" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {departmentData.map((d, index) => (
              <div key={d.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />
                  <span className="text-slate-500 font-semibold">{d.name}</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk alerts & Audit trail panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI risk alerts */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">AI-Flagged Academic Risks</h3>
              <p className="text-xs text-slate-400">Students marked high/medium risk based on attendance and performance models</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-900 max-h-72 overflow-y-auto pr-2 space-y-3">
            {riskList.map((student) => (
              <div key={student.uid} className="flex items-center justify-between pt-3 first:pt-0">
                <div>
                  <span className="block text-sm font-bold text-slate-900 dark:text-white">{student.fullName}</span>
                  <span className="block text-xs text-slate-400">USN: {student.usn} | Sem: {student.semester}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    student.risk.level === "High"
                      ? "bg-red-500/10 text-red-500"
                      : "bg-amber-500/10 text-amber-500"
                  }`}>
                    {student.risk.level} Risk ({student.risk.score}%)
                  </span>
                  <Link
                    href={`/students/${student.uid}`}
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit logs trail */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Audit Logs Trail</h3>
              <p className="text-xs text-slate-400">Immutable records of institutional actions and score updates</p>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-900 max-h-72 overflow-y-auto pr-2 space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="pt-3 first:pt-0 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-900 dark:text-white">{log.operatorName}</span>
                  <span className="text-slate-400">{new Date(log.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-slate-500 dark:text-slate-400">{log.description}</p>
                <div className="mt-1 flex items-center gap-1.5 text-[10px] uppercase font-bold text-brand-500 bg-brand-500/5 dark:bg-brand-500/15 w-fit px-1.5 py-0.5 rounded">
                  <Clock className="w-3 h-3" /> {log.action}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
