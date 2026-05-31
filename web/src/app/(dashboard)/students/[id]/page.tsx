"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { localDb } from "@/lib/firebase-client";
import { analyzeStudentRisk, forecastPerformance } from "@/lib/mock-ai";
import { exportToPDF } from "@/lib/utils";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  Award,
  AlertOctagon,
  Sparkles,
  TrendingUp,
  Brain,
  ShieldCheck,
  GraduationCap,
  CloudUpload,
  Download,
  BookOpen
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

export default function StudentProfile() {
  const params = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any | null>(null);
  const [academics, setAcademics] = useState<any | null>(null);
  const [resumeUploaded, setResumeUploaded] = useState(false);

  useEffect(() => {
    const studentId = params.id as string;
    const studentList = localDb.getStudents();
    const matchedStudent = studentList.find(s => s.uid === studentId);
    
    if (matchedStudent) {
      setStudent(matchedStudent);
      const academicList = localDb.getAcademics();
      const matchedAcademics = academicList.find(a => a.studentId === studentId);
      setAcademics(matchedAcademics || null);
    }
  }, [params.id]);

  if (!student) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center space-y-4">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-semibold text-slate-400">Loading Student Ledger...</span>
      </div>
    );
  }

  // AI Calculations
  const riskAnalysis = analyzeStudentRisk(student);
  const forecast = forecastPerformance(student);

  // Chart Forecast data set
  const chartData = [
    { name: "Current CGPA", gpa: student.cgpa },
    { name: "Sem +1 Forecast", gpa: forecast.projectedSemesterGpa[0] },
    { name: "Sem +2 Forecast", gpa: forecast.projectedSemesterGpa[1] },
    { name: "Sem +3 Forecast", gpa: forecast.projectedSemesterGpa[2] }
  ];

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResumeUploaded(true);
      
      // Update local storage
      const students = localDb.getStudents();
      const updated = students.map(s => s.uid === student.uid ? { ...s, placementStatus: "Applied" } : s);
      localDb.saveStudents(updated);
      setStudent({ ...student, placementStatus: "Applied" });
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Back link */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Return to Directory
      </button>

      {/* Main Student Header Card */}
      <div className="glass-card p-6 md:p-8 border border-slate-200 dark:border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <img
              src={student.profilePhoto}
              className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-brand-500/20"
              alt=""
            />
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
                {student.fullName}
              </h1>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                USN: {student.usn} | Program: {student.program}
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="px-2.5 py-0.5 rounded-full bg-brand-500/10 text-brand-500 text-xs font-bold">
                  {student.department}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-900 text-xs font-bold">
                  Sem {student.semester}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportToPDF}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center gap-2 hover:bg-slate-50 transition"
            >
              <Download className="w-4 h-4" /> Download Report
            </button>
            <div className="relative">
              <input
                type="file"
                accept=".pdf"
                onChange={handleResumeUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <button className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold flex items-center gap-2 hover:bg-brand-500 transition shadow">
                <CloudUpload className="w-4.5 h-4.5" /> {resumeUploaded ? "Resume Attached" : "Upload Resume"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Profile Stats & Academics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info Column */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-6">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
            Contact & Address Details
          </h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <span className="block text-xs font-semibold text-slate-400">Email Address</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{student.email}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-5 h-5 text-slate-400" />
              <div>
                <span className="block text-xs font-semibold text-slate-400">Phone Number</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{student.phone}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-5 h-5 text-slate-400" />
              <div>
                <span className="block text-xs font-semibold text-slate-400">Residential Address</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">{student.address}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Calendar className="w-5 h-5 text-slate-400" />
              <div>
                <span className="block text-xs font-semibold text-slate-400">Date of Birth & Blood Group</span>
                <span className="text-slate-700 dark:text-slate-300 font-medium">
                  {student.dob} | {student.bloodGroup}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Performance forecasting */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-brand-500" />
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">AI Academic GPA Forecasting</h3>
                <p className="text-xs text-slate-400">SGPA projections for subsequent semesters based on current attendance</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded">
              Confidence {forecast.confidenceLevel}%
            </span>
          </div>

          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[4.0, 10.0]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "8px", color: "#fff" }} />
                <Area type="monotone" dataKey="gpa" stroke="#38a9fa" strokeWidth={2} fillOpacity={0.1} fill="#38a9fa" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Risk and Grades Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Alerts */}
        <div className={`glass-card p-6 border p-6 space-y-6 ${
          riskAnalysis.level === "High"
            ? "border-red-500/25 bg-red-500/[0.02]"
            : riskAnalysis.level === "Medium"
            ? "border-amber-500/25 bg-amber-500/[0.02]"
            : "border-slate-200 dark:border-slate-800"
        }`}>
          <div className="flex items-center gap-2">
            <AlertOctagon className={`w-5 h-5 ${riskAnalysis.level === "High" ? "text-red-500" : "text-amber-500"}`} />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">AI Risk Analytics</h3>
          </div>
          <div className="space-y-4">
            <div>
              <span className="text-xs text-slate-400 font-semibold block uppercase">Calculated Score</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black">{riskAnalysis.score}%</span>
                <span className={`text-xs font-bold uppercase tracking-wider ${
                  riskAnalysis.level === "High" ? "text-red-500" : "text-amber-500"
                }`}>
                  {riskAnalysis.level} RISK
                </span>
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-400 font-semibold block mb-1">Key Factors:</span>
              <ul className="space-y-1 text-xs text-slate-500 list-disc pl-4">
                {riskAnalysis.factors.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
            <div className="p-3 bg-slate-100 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
              <span className="font-bold text-slate-900 dark:text-white block mb-1">Recommendation:</span>
              <p className="text-slate-400 leading-relaxed">{riskAnalysis.recommendation}</p>
            </div>
          </div>
        </div>

        {/* Academic Marks list */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-6">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
            Academic Performance Details (Sem {student.semester})
          </h3>
          {academics ? (
            <div className="divide-y divide-slate-150 dark:divide-slate-800">
              {Object.keys(academics.subjects).map((code) => {
                const sub = academics.subjects[code];
                return (
                  <div key={code} className="py-4 flex justify-between items-center first:pt-0">
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-white">{sub.name} ({code})</span>
                      <span className="block text-xs text-slate-400">Attendance: {sub.attendance}%</span>
                    </div>
                    <div className="text-right">
                      <span className="block text-sm font-bold text-brand-500">
                        Internals: {sub.internalMarks}/50 | Externals: {sub.externalMarks}/100
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              No course registries available for this semester.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
