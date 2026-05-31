"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { localDb } from "@/lib/firebase-client";
import {
  Award,
  Sparkles,
  BookOpen,
  Plus,
  ArrowUpRight,
  Calculator,
  UserCheck
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

export default function AcademicsManager() {
  const [students, setStudents] = useState<any[]>([]);
  const [academics, setAcademics] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [subjectCode, setSubjectCode] = useState("CS601");
  const [internal, setInternal] = useState(40);
  const [external, setExternal] = useState(80);

  useEffect(() => {
    setStudents(localDb.getStudents());
    setAcademics(localDb.getAcademics());
  }, []);

  const handlePostGrades = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) {
      alert("Please select a student record.");
      return;
    }

    const studentObj = students.find((s) => s.uid === selectedStudent);
    if (!studentObj) return;

    const dbAcademics = [...academics];
    const matchIndex = dbAcademics.findIndex((a) => a.studentId === selectedStudent);

    const subjectObj = {
      name: subjectCode === "CS601" ? "Distributed Systems" : "Machine Learning",
      internalMarks: Number(internal),
      externalMarks: Number(external),
      attendance: 90.0
    };

    if (matchIndex > -1) {
      dbAcademics[matchIndex].subjects[subjectCode] = subjectObj;
      // Re-calculate GPA
      const subs = Object.values(dbAcademics[matchIndex].subjects) as any[];
      const gpa = (subs.reduce((acc, s) => acc + (s.internalMarks + s.externalMarks) / 15, 0) / subs.length);
      dbAcademics[matchIndex].gpa = parseFloat(gpa.toFixed(2));
    } else {
      dbAcademics.unshift({
        studentId: selectedStudent,
        semester: 6,
        subjects: {
          [subjectCode]: subjectObj
        },
        gpa: parseFloat(((internal + external) / 15).toFixed(2)),
        cgpa: studentObj.cgpa,
        rank: 99
      });
    }

    // Sort by CGPA and update ranks
    const sorted = [...dbAcademics].sort((a, b) => b.gpa - a.gpa);
    sorted.forEach((item, index) => {
      item.rank = index + 1;
    });

    setAcademics(sorted);
    localDb.saveAcademics(sorted);

    // Audit Log
    const logs = localDb.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      operatorId: "faculty_cs_1",
      operatorName: "Prof. Sarah Connor",
      action: "POST_STUDENT_GRADES",
      target: studentObj.usn,
      timestamp: new Date().toISOString(),
      description: `Uploaded grades for subject ${subjectCode} to ${studentObj.fullName}`
    };
    localDb.saveLogs([newLog, ...logs]);

    alert("Academic registers posted and class ranks regenerated!");
  };

  // Recharts Chart dataset: average scores comparison
  const averagesData = [
    { subject: "Distributed Systems", Internals: 41, Externals: 84 },
    { subject: "Machine Learning", Internals: 39, Externals: 78 }
  ];

  // Ranks Roster
  const ranksRoster = [...academics]
    .map(a => {
      const student = students.find(s => s.uid === a.studentId);
      return {
        ...a,
        fullName: student ? student.fullName : "Unknown Student",
        usn: student ? student.usn : "N/A",
        department: student ? student.department : "N/A"
      };
    })
    .sort((a, b) => a.rank - b.rank);

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Grades Input Console */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-5 h-5 text-brand-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Post Academic Grades</h3>
          </div>
          <form onSubmit={handlePostGrades} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Select Student</label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="">-- Choose Profile --</option>
                {students.map((s) => (
                  <option key={s.uid} value={s.uid}>
                    {s.fullName} ({s.usn})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-400 font-semibold mb-1">Subject Module</label>
              <select
                value={subjectCode}
                onChange={(e) => setSubjectCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="CS601">Distributed Systems (CS601)</option>
                <option value="CS602">Machine Learning (CS602)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Internals (Max 50)</label>
                <input
                  type="number"
                  max={50}
                  value={internal}
                  onChange={(e) => setInternal(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                />
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Externals (Max 100)</label>
                <input
                  type="number"
                  max={100}
                  value={external}
                  onChange={(e) => setExternal(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs tracking-wider uppercase transition shadow-md"
            >
              Post Scores
            </button>
          </form>
        </div>

        {/* Recharts Grades Breakdown */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Subject Grades Comparison</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={averagesData}>
                <XAxis dataKey="subject" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "none", borderRadius: "8px", color: "#fff" }} />
                <Legend verticalAlign="top" height={36} />
                <Bar dataKey="Internals" fill="#0e8df2" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Externals" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Class Standings Rank List */}
      <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Class Standings & Ranks</h3>
              <p className="text-xs text-slate-400">Ranks calculated dynamically based on current semester GPA indices</p>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/25 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Rank</th>
                <th className="py-3.5 px-4">Student Info</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Sem SGPA</th>
                <th className="py-3.5 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {ranksRoster.map((item) => (
                <tr key={item.studentId} className="hover:bg-slate-100/35 dark:hover:bg-slate-900/15 transition">
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                      item.rank === 1
                        ? "bg-amber-500/15 text-amber-500"
                        : item.rank === 2
                        ? "bg-slate-300/15 text-slate-400"
                        : "bg-slate-100 dark:bg-slate-900 text-slate-500"
                    }`}>
                      #{item.rank}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-white">{item.fullName}</span>
                      <span className="block text-xs text-slate-400">USN: {item.usn}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">{item.department}</td>
                  <td className="py-3.5 px-4 font-bold text-indigo-500">{item.gpa.toFixed(2)}</td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/students/${item.studentId}`}
                      className="text-xs font-bold text-brand-500 hover:underline inline-flex items-center gap-0.5"
                    >
                      Inspect Profile <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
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
