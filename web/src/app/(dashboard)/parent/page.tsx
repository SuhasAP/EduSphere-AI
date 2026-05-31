"use client";

import React, { useState, useEffect } from "react";
import { localDb } from "@/lib/firebase-client";
import {
  User,
  Sparkles,
  Mail,
  DollarSign,
  CalendarCheck,
  Award,
  Bell,
  MessageSquare,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

export default function ParentDashboard() {
  const [child, setChild] = useState<any | null>(null);
  const [fees, setFees] = useState<any | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Parent matches with child "student_cs_1" (Alex Rivera)
    const studentList = localDb.getStudents();
    const childProfile = studentList.find(s => s.uid === "student_cs_1");
    if (childProfile) {
      setChild(childProfile);
      
      const feeList = localDb.getFees();
      setFees(feeList.find(f => f.studentId === childProfile.uid) || null);
    }

    // Filter relevant notifications
    const notifList = localDb.getNotifications();
    const filtered = notifList.filter(n => n.targetUid === "student_cs_1" || n.targetRole === "All" || n.targetRole === "Student");
    setNotifications(filtered);
  }, []);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSending(true);

    setTimeout(() => {
      setSending(false);
      setMessage("");
      
      // Log audit log
      const logs = localDb.getLogs();
      const newLog = {
        id: `log_${Date.now()}`,
        operatorId: "parent_cs_1",
        operatorName: "Marcus Rivera (Parent)",
        action: "SEND_FACULTY_MESSAGE",
        target: "faculty_cs_1",
        timestamp: new Date().toISOString(),
        description: `Sent feedback inquiry to Prof. Sarah Connor`
      };
      localDb.saveLogs([newLog, ...logs]);

      alert("Inquiry message successfully transmitted to faculty registrar.");
    }, 600);
  };

  if (!child) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Overview stats cards for Child */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={child.profilePhoto}
              className="w-12 h-12 rounded-full object-cover shrink-0"
              alt=""
            />
            <div>
              <span className="block text-xs text-slate-400 font-bold uppercase">Linked Student Account</span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">{child.fullName}</span>
              <span className="text-xs text-slate-500 font-semibold">USN: {child.usn} | Semester {child.semester}</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-850">
            <Link
              href={`/students/${child.uid}`}
              className="text-xs font-bold text-brand-500 hover:underline flex items-center gap-1"
            >
              View Full Report Card & Attendance history <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Child attendance</span>
            <CalendarCheck className="w-5 h-5 text-brand-500" />
          </div>
          <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">{child.attendancePct}%</h3>
          <p className="text-[10px] text-emerald-500 font-bold mt-1">Status: Regular Attendance</p>
        </div>

        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-slate-500 uppercase">Outstanding Bills</span>
            <DollarSign className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="font-display text-2xl font-black text-slate-900 dark:text-white">
            ₹{fees ? fees.pendingDue.toLocaleString() : 0}
          </h3>
          <p className={`text-[10px] font-bold mt-1 ${fees && fees.pendingDue > 0 ? "text-red-500 animate-pulse" : "text-emerald-500"}`}>
            {fees && fees.pendingDue > 0 ? "Dues Pending" : "Fees fully cleared"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Child performance notifications */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Academic Notifications</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-900 space-y-3.5">
            {notifications.map((notif) => (
              <div key={notif.id} className="pt-3.5 first:pt-0 text-xs">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-slate-900 dark:text-white">{notif.title}</span>
                  <span className="text-slate-400 font-semibold">{notif.date}</span>
                </div>
                <p className="text-slate-505 dark:text-slate-400 leading-relaxed">{notif.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Messaging box to professors */}
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <MessageSquare className="w-5 h-5 text-brand-500" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Inquire with Faculty</h3>
          </div>
          <p className="text-xs text-slate-400">
            Submit formal queries directly to Prof. Sarah Connor (CS Department Head) regarding academic metrics.
          </p>

          <form onSubmit={handleSendMessage} className="space-y-4">
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Draft your query details..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-50 focus:outline-none focus:border-brand-500 transition duration-200 text-xs"
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-xs tracking-wider uppercase transition shadow-md"
            >
              {sending ? "Sending..." : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
