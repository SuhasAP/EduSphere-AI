"use client";

import React, { useState, useEffect } from "react";
import { localDb } from "@/lib/firebase-client";
import {
  Briefcase,
  Sparkles,
  Building,
  CheckCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Award,
  Search,
  FileSpreadsheet
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";

export default function PlacementsDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [placements, setPlacements] = useState<any[]>([]);
  const [jobSearch, setJobSearch] = useState("");

  useEffect(() => {
    setStudents(localDb.getStudents());
    setPlacements(localDb.getPlacements());
  }, []);

  const openJobs = [
    {
      id: "job_1",
      company: "Stripe",
      logo: "💳",
      position: "Frontend UI/UX Engineer",
      location: "San Francisco / Remote",
      minCgpa: 8.5,
      skills: ["React", "TypeScript", "Tailwind CSS"],
      salary: "$140,000"
    },
    {
      id: "job_2",
      company: "Google",
      logo: "🔍",
      position: "Associate Machine Learning Engineer",
      location: "Bengaluru / In-Office",
      minCgpa: 9.0,
      skills: ["Python", "TensorFlow", "PyTorch"],
      salary: "₹32 LPA"
    },
    {
      id: "job_3",
      company: "Linear",
      logo: "⚙️",
      position: "Software Engineer - Systems",
      location: "New York / Hybrid",
      minCgpa: 8.0,
      skills: ["Rust", "TypeScript", "SQL"],
      salary: "$150,000"
    }
  ];

  // Calculate metrics
  const totalApplied = openJobs.length;
  const placementRate = students.length > 0 ? ((students.filter(s => s.placementStatus === "Placed").length / students.length) * 100).toFixed(1) : "0";

  // Recharts application metrics
  const placementStatsData = [
    { name: "Applied", Count: 14 },
    { name: "Interviewing", Count: 8 },
    { name: "Offer Extended", Count: 4 },
    { name: "Rejected", Count: 3 }
  ];

  const handleApply = (jobId: string, minCgpa: number) => {
    // Check if logged in student meets requirement
    const activeStudent = students.find(s => s.uid === "student_cs_1");
    if (!activeStudent) return;

    if (activeStudent.cgpa < minCgpa) {
      alert(`Application Rejected: You do not meet the minimum CGPA requirement of ${minCgpa} for this role.`);
      return;
    }

    // Add to placement list
    const updatedPlacements = [...placements];
    const userIndex = updatedPlacements.findIndex(p => p.studentId === activeStudent.uid);

    const newApp = {
      company: openJobs.find(j => j.id === jobId)?.company || "Unknown",
      position: openJobs.find(j => j.id === jobId)?.position || "Unknown",
      date: new Date().toISOString().split("T")[0],
      status: "Applied",
      interviewRound: "Awaiting Assessment"
    };

    if (userIndex > -1) {
      updatedPlacements[userIndex].applications.unshift(newApp);
    } else {
      updatedPlacements.unshift({
        studentId: activeStudent.uid,
        applications: [newApp]
      });
    }

    setPlacements(updatedPlacements);
    localDb.savePlacements(updatedPlacements);

    // Audit logs entry
    const logs = localDb.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      operatorId: activeStudent.uid,
      operatorName: activeStudent.fullName,
      action: "JOB_APPLICATION_SUBMIT",
      target: activeStudent.usn,
      timestamp: new Date().toISOString(),
      description: `Submitted job application for ${newApp.position} at ${newApp.company}`
    };
    localDb.saveLogs([newLog, ...logs]);

    alert(`Successfully applied to ${newApp.company}!`);
  };

  // Compile active applicant tracking rows
  const activeApplications = placements.flatMap(p => {
    const student = students.find(s => s.uid === p.studentId);
    return p.applications.map((app: any) => ({
      ...app,
      fullName: student ? student.fullName : "Unknown",
      usn: student ? student.usn : "N/A"
    }));
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Corporate Placement Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-black">{placementRate}%</span>
            <span className="text-xs font-semibold text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> +2.5% YoY
            </span>
          </div>
        </div>
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Active Job Listings</span>
          <span className="text-4xl font-black">{openJobs.length}</span>
        </div>
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Total Submissions Checked</span>
          <span className="text-4xl font-black">{activeApplications.length}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Open Job Listings */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Active Corporate Openings</h3>
            <div className="relative w-full md:w-64">
              <Search className="absolute inset-y-0 left-3 my-auto w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search jobs..."
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border-none text-xs focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            {openJobs.filter(j => j.company.toLowerCase().includes(jobSearch.toLowerCase()) || j.position.toLowerCase().includes(jobSearch.toLowerCase())).map((job) => (
              <div key={job.id} className="p-5 border border-slate-200 dark:border-slate-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-brand-500/25 transition">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-2xl shadow-sm">
                    {job.logo}
                  </div>
                  <div>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white">{job.position}</span>
                    <span className="block text-xs font-semibold text-slate-500">{job.company} • {job.location}</span>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-950 text-[10px] font-bold">
                        Min GPA: {job.minCgpa}
                      </span>
                      {job.skills.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded-full bg-brand-500/5 text-brand-500 text-[10px] font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center md:flex-col md:items-end justify-between md:justify-center gap-4">
                  <span className="font-bold text-slate-900 dark:text-white">{job.salary}</span>
                  <button
                    onClick={() => handleApply(job.id, job.minCgpa)}
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs tracking-wide transition shadow"
                  >
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analytics Application Funnel */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Recruitment Funnel</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={placementStatsData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "8px", color: "#fff" }} />
                <Bar dataKey="Count" fill="#818cf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Active Candidate Applications Tracker */}
      <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
          Interview Progression Loops
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/25 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Candidate</th>
                <th className="py-3 px-4">Corporate Role</th>
                <th className="py-3 px-4">Applied Date</th>
                <th className="py-3 px-4">Interview Phase</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {activeApplications.map((app, i) => (
                <tr key={i} className="hover:bg-slate-100/35 dark:hover:bg-slate-900/15 transition">
                  <td className="py-4 px-4">
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-white">{app.fullName}</span>
                      <span className="block text-xs text-slate-400">USN: {app.usn}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-semibold">{app.position} at {app.company}</td>
                  <td className="py-4 px-4 text-slate-500">{app.date}</td>
                  <td className="py-4 px-4 text-xs font-bold uppercase tracking-wider text-brand-500">
                    {app.interviewRound}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      app.status === "Offer Extended"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : app.status === "Rejected"
                        ? "bg-red-500/10 text-red-500"
                        : "bg-amber-500/10 text-amber-500"
                    }`}>
                      {app.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
