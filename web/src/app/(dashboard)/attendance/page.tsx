"use client";

import React, { useState, useEffect, useRef } from "react";
import { localDb } from "@/lib/firebase-client";
import { getAttendanceInsights } from "@/lib/mock-ai";
import {
  Calendar,
  Users,
  QrCode,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  UserCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export default function AttendanceManager() {
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [subject, setSubject] = useState("Cloud Computing (CS801)");
  const [selectedSem, setSelectedSem] = useState(8);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  });
  const [qrToken, setQrToken] = useState("");
  const [activeSession, setActiveSession] = useState(false);
  const [sessionSecs, setSessionSecs] = useState(60);

  const dateInputRef = useRef<HTMLInputElement>(null);

  const triggerDatePicker = () => {
    if (dateInputRef.current) {
      try {
        dateInputRef.current.showPicker();
      } catch (e) {
        dateInputRef.current.focus();
      }
    }
  };

  // Local form registries
  const [recordState, setRecordState] = useState<{ [uid: string]: "Present" | "Absent" | "Late" }>({});

  // Formats a local Date object to YYYY-MM-DD
  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Parses a YYYY-MM-DD string into a local Date object (at 00:00:00 local time)
  const safeGetDate = (dateStr: any) => {
    if (!dateStr) return new Date();
    if (dateStr instanceof Date) return dateStr;
    if (typeof dateStr === "string") {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const d = new Date(year, month, day);
        if (!isNaN(d.getTime())) return d;
      }
    }
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  useEffect(() => {
    const sList = localDb.getStudents();
    setStudents(sList);
    setAttendance(localDb.getAttendance());
  }, []);

  // Update records state based on selected date & subject & attendance logs
  useEffect(() => {
    const states: { [uid: string]: "Present" | "Absent" | "Late" } = {};
    // Default all students to "Present"
    students.forEach(s => {
      states[s.uid] = "Present";
    });
    // Overlay status from saved attendance records matching selected date and subject
    attendance.forEach(record => {
      if (record.date === selectedDate && record.subject === subject) {
        states[record.studentId] = record.status;
      }
    });
    setRecordState(states);
  }, [selectedDate, subject, attendance, students]);

  // Timer simulation for dynamic QR
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (activeSession) {
      timer = setInterval(() => {
        setSessionSecs((prev) => {
          if (prev <= 1) {
            setQrToken(`TOKEN-${subject.substring(0, 5)}-${Math.random().toString(36).substring(4, 9).toUpperCase()}`);
            return 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeSession, subject]);

  const handleStartSession = () => {
    setQrToken(`TOKEN-${subject.substring(0, 5)}-${Math.random().toString(36).substring(4, 9).toUpperCase()}`);
    setActiveSession(true);
    setSessionSecs(60);
  };

  const handleToggleState = (uid: string, state: "Present" | "Absent" | "Late") => {
    setRecordState(prev => ({ ...prev, [uid]: state }));
  };

  const handleSaveAttendance = () => {
    const logs = localDb.getLogs();
    const newLogs: any[] = [];
    
    // Clean old records for matching students, date, and subject first
    const studentUids = students.map(s => s.uid);
    const dbAttendance = attendance.filter(
      item => !(studentUids.includes(item.studentId) && item.date === selectedDate && item.subject === subject)
    );

    Object.keys(recordState).forEach(uid => {
      const student = students.find(s => s.uid === uid);
      if (student) {
        dbAttendance.unshift({
          studentId: uid,
          date: selectedDate,
          subject,
          status: recordState[uid],
          facultyId: "faculty_cs_1",
          timestamp: new Date().toISOString()
        });

        newLogs.push({
          id: `log_${Date.now()}_${uid}`,
          operatorId: "faculty_cs_1",
          operatorName: "Prof. Sarah Connor",
          action: "RECORD_ATTENDANCE",
          target: student.usn,
          timestamp: new Date().toISOString(),
          description: `Logged ${recordState[uid]} for ${student.fullName} on ${selectedDate}`
        });
      }
    });

    setAttendance(dbAttendance);
    localDb.saveAttendance(dbAttendance);
    localDb.saveLogs([...newLogs, ...logs]);

    alert("Class attendance records stored successfully!");
  };

  const insights = getAttendanceInsights(attendance);

  const handleNavigateWeek = (daysOffset: number) => {
    const current = safeGetDate(selectedDate);
    current.setDate(current.getDate() + daysOffset);
    setSelectedDate(formatLocalDate(current));
  };

  const getWeekDays = (selectedDateStr: string) => {
    const baseDate = safeGetDate(selectedDateStr);
    const dayOfWeek = baseDate.getDay();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() - dayOfWeek + i);
      days.push(d);
    }
    return days;
  };

  const weekDays = getWeekDays(selectedDate);

  const getWeekMonthYear = () => {
    if (weekDays.length < 7) return "";
    const first = safeGetDate(weekDays[0]);
    const last = safeGetDate(weekDays[6]);
    try {
      if (first.getMonth() === last.getMonth()) {
        return first.toLocaleDateString("en-US", { month: "long", year: "numeric" });
      } else if (first.getFullYear() === last.getFullYear()) {
        return `${first.toLocaleDateString("en-US", { month: "short" })} - ${last.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
      } else {
        return `${first.toLocaleDateString("en-US", { month: "short", year: "numeric" })} - ${last.toLocaleDateString("en-US", { month: "short", year: "numeric" })}`;
      }
    } catch (e) {
      return "";
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Top Banner Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Course detail selectors */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Active Register Details</h3>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-400 font-semibold mb-1">Assigned Subject</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="Cloud Computing (CS801)">Cloud Computing (CS801)</option>
                <option value="Internet of Things (CS802)">Internet of Things (CS802)</option>
                <option value="Natural Language Processing (CS803)">Natural Language Processing (CS803)</option>
                <option value="Cyber Security & Forensics (CS804)">Cyber Security & Forensics (CS804)</option>
                <option value="Distributed Systems (CS601)">Distributed Systems (CS601)</option>
                <option value="Machine Learning (CS602)">Machine Learning (CS602)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Target Semester</label>
                <select
                  value={selectedSem}
                  onChange={(e) => setSelectedSem(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white"
                >
                  <option value={8}>Semester 8</option>
                  <option value={6}>Semester 6</option>
                  <option value={4}>Semester 4</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Selected Date</label>
                <div className="relative">
                  <input
                    type="date"
                    ref={dateInputRef}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="pointer-events-none absolute w-0 h-0 opacity-0"
                    tabIndex={-1}
                  />
                  <button
                    type="button"
                    onClick={triggerDatePicker}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-900 transition"
                  >
                    <span className="font-semibold text-xs text-slate-700 dark:text-slate-200">
                      {safeGetDate(selectedDate).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}
                    </span>
                    <Calendar className="w-4 h-4 text-brand-500 hover:text-brand-400 transition" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Attendance Insights */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-brand-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">AI Attendance Insights</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed mb-4">
            {insights}
          </p>
          <div className="flex gap-4 border-t border-slate-200 dark:border-slate-800 pt-3 text-[10px] uppercase font-bold text-slate-500">
            <span>Low Threshold Alert: CS602</span>
          </div>
        </div>

        {/* QR Scanner trigger */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <QrCode className="w-5 h-5 text-indigo-400" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Interactive QR Session</h3>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed">
            Initialize a real-time secure QR portal to project on class display. Students scan on their mobile devices to sign check-ins instantly.
          </p>
          <button
            onClick={handleStartSession}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 text-white font-bold text-xs tracking-wider uppercase transition shadow-md"
          >
            Launch QR Display
          </button>
        </div>
      </div>

      {/* Main workspace layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Roster Registration Sheet */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Active Student Roster</h3>
            <button
              onClick={handleSaveAttendance}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs tracking-wide transition shadow"
            >
              Commit Attendance Registry
            </button>
          </div>

          {/* 7-Day Calendar Bar */}
          <div className="bg-slate-50/50 dark:bg-slate-900/10 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Weekly Attendance Registry Calendar</span>
              <span className="text-xs font-extrabold text-brand-500 bg-brand-500/10 px-2.5 py-1 rounded-full">{getWeekMonthYear()}</span>
            </div>
            
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavigateWeek(-7)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition shrink-0"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              
              <div className="grid grid-cols-7 gap-2 flex-1 select-none">
                {weekDays.map((date) => {
                  const dateStr = formatLocalDate(date);
                  const isSelected = dateStr === selectedDate;
                  const isToday = dateStr === formatLocalDate(new Date());
                  const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
                  const dayNum = date.getDate();
                  
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => setSelectedDate(dateStr)}
                      className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center border transition ${
                        isSelected
                          ? "bg-gradient-to-r from-brand-600 to-indigo-600 border-brand-500 text-white shadow-lg shadow-brand-500/20"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <span className="text-[10px] uppercase font-semibold tracking-wider opacity-85">{dayName}</span>
                      <span className="text-sm font-black mt-0.5">{dayNum}</span>
                      {isToday && !isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-1" />
                      )}
                    </button>
                  );
                })}
              </div>
              
              <button
                type="button"
                onClick={() => handleNavigateWeek(7)}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition shrink-0"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-900 max-h-[500px] overflow-y-auto pr-2 space-y-3.5">
            {students.filter(s => s.semester === selectedSem || (selectedSem === 8 && s.semester === 6) || (selectedSem === 6 && s.semester === 8)).map((student) => (
              <div key={student.uid} className="flex items-center justify-between pt-3.5 first:pt-0">
                <div className="flex items-center gap-3">
                  <img
                    src={student.profilePhoto}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                    alt=""
                  />
                  <div>
                    <span className="block text-sm font-bold text-slate-900 dark:text-white">{student.fullName}</span>
                    <span className="block text-xs text-slate-400">USN: {student.usn} | Section {student.section}</span>
                  </div>
                </div>
                {/* Check buttons */}
                <div className="flex gap-1">
                  {(["Present", "Absent", "Late"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleToggleState(student.uid, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        recordState[student.uid] === st
                          ? st === "Present"
                            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                            : st === "Absent"
                            ? "bg-red-500/10 border-red-500/30 text-red-500"
                            : "bg-amber-500/10 border-amber-500/30 text-amber-500"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic QR Check-in Monitor */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center">
          {activeSession ? (
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-brand-500 bg-brand-500/10 px-2 py-0.5 rounded animate-pulse">
                Session Active
              </span>
              {/* Vector Generated QR Mock */}
              <div className="w-48 h-48 bg-white border border-slate-200 rounded-2xl flex items-center justify-center p-3 relative shadow-inner">
                {/* Render vector maze matching a QR */}
                <svg className="w-full h-full text-slate-900" viewBox="0 0 100 100">
                  <path fill="currentColor" d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z" />
                  <path fill="currentColor" d="M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z" />
                  <path fill="currentColor" d="M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z" />
                  <path fill="currentColor" d="M35,10 h10 v10 h-10 z M50,15 h10 v10 h-10 z M35,45 h15 v10 h-15 z" />
                  <path fill="currentColor" d="M55,50 h15 v10 h-15 z M75,45 h15 v10 h-15 z" />
                  <path fill="currentColor" d="M40,75 h10 v15 h-10 z M60,80 h15 v10 h-15 z" />
                  <circle cx="50" cy="50" r="8" fill="#0e8df2" />
                </svg>
              </div>
              <div className="space-y-2">
                <span className="block text-sm font-extrabold font-display truncate text-slate-850 dark:text-slate-100">
                  {qrToken}
                </span>
                <span className="block text-xs text-slate-400">Updates in {sessionSecs} seconds</span>
              </div>
              <button
                onClick={() => setActiveSession(false)}
                className="text-xs font-semibold text-red-500 hover:text-red-400"
              >
                Terminate Session
              </button>
            </div>
          ) : (
            <div className="py-12 space-y-4">
              <QrCode className="w-12 h-12 text-slate-500 mx-auto" />
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Start QR Session</h4>
                <p className="text-xs text-slate-500 max-w-[200px] mx-auto mt-1 leading-relaxed">
                  Project a dynamic check-in code on your smartboard for the class.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
