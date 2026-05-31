"use client";

import React, { useState, useEffect } from "react";
import { localDb } from "@/lib/firebase-client";
import {
  DollarSign,
  Sparkles,
  Bell,
  Clock,
  ArrowRight,
  TrendingUp,
  FileSpreadsheet,
  Download,
  X,
  CreditCard,
  Receipt
} from "lucide-react";

export default function FeesDashboard() {
  const [students, setStudents] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [selectedReceipt, setSelectedReceipt] = useState<any | null>(null);

  useEffect(() => {
    setStudents(localDb.getStudents());
    setFees(localDb.getFees());
  }, []);

  // Send fee reminder notification to student
  const handleSendReminder = (studentId: string, pendingDue: number) => {
    const student = students.find((s) => s.uid === studentId);
    if (!student) return;

    const notifs = localDb.getNotifications();
    const newNotif = {
      id: `notif_${Date.now()}`,
      title: "Immediate Action Required: Outstanding Fees Balance",
      description: `Your billing statement shows a pending balance of ₹${pendingDue.toLocaleString()}. Please clear it before the end of the term.`,
      date: new Date().toISOString().split("T")[0],
      targetRole: "Student",
      targetUid: studentId
    };

    localDb.saveNotifications([newNotif, ...notifs]);

    // Audit log
    const logs = localDb.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      operatorId: "admin_dev_1",
      operatorName: "Dr. Arthur Vance",
      action: "FEE_BALANCE_REMINDER_SEND",
      target: student.usn,
      timestamp: new Date().toISOString(),
      description: `Issued pending dues notification alert to ${student.fullName}`
    };
    localDb.saveLogs([newLog, ...logs]);

    alert(`Payment reminder notification sent successfully to ${student.fullName}!`);
  };

  // Compile total collection indices
  const totalInvoiced = fees.reduce((acc, f) => acc + f.totalDue, 0);
  const totalCollected = fees.reduce((acc, f) => acc + f.amountPaid, 0);
  const totalPending = fees.reduce((acc, f) => acc + f.pendingDue, 0);

  // Compile unified lists
  const feeRoster = fees.map(f => {
    const student = students.find(s => s.uid === f.studentId);
    return {
      ...f,
      fullName: student ? student.fullName : "Unknown Student",
      usn: student ? student.usn : "N/A"
    };
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Metric totals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Total Invoiced Billing</span>
          <span className="text-3xl font-black text-slate-900 dark:text-white">₹{totalInvoiced.toLocaleString()}</span>
        </div>
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Total Collected Fees</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-500">₹{totalCollected.toLocaleString()}</span>
            <span className="text-xs font-semibold text-emerald-500">
              {((totalCollected / totalInvoiced) * 100).toFixed(1)}% Paid
            </span>
          </div>
        </div>
        <div className="glass-card p-6 border border-slate-200 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 block uppercase mb-1">Outstanding Dues</span>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-red-500">₹{totalPending.toLocaleString()}</span>
            <span className="text-xs font-semibold text-red-500">
              {((totalPending / totalInvoiced) * 100).toFixed(1)}% Outstanding
            </span>
          </div>
        </div>
      </div>

      {/* Main Billing ledger table */}
      <div className="glass-card p-6 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
          Student Financial Statements Ledger
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/25 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Student Info</th>
                <th className="py-3 px-4">Total Due</th>
                <th className="py-3 px-4">Amount Paid</th>
                <th className="py-3 px-4">Outstanding Bal</th>
                <th className="py-3 px-4">Scholarships</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {feeRoster.map((fee) => (
                <tr key={fee.studentId} className="hover:bg-slate-100/35 dark:hover:bg-slate-900/15 transition">
                  <td className="py-4 px-4">
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-white">{fee.fullName}</span>
                      <span className="block text-xs text-slate-400">USN: {fee.usn}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 font-semibold">₹{fee.totalDue.toLocaleString()}</td>
                  <td className="py-4 px-4 font-semibold text-emerald-500">₹{fee.amountPaid.toLocaleString()}</td>
                  <td className="py-4 px-4 font-semibold text-red-500">₹{fee.pendingDue.toLocaleString()}</td>
                  <td className="py-4 px-4">
                    {fee.scholarships.length > 0 ? (
                      fee.scholarships.map((s: string) => (
                        <span key={s} className="px-2 py-0.5 rounded-full bg-brand-500/5 text-brand-500 text-[10px] font-bold block w-fit">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-xs">-</span>
                    )}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end gap-1.5">
                      {fee.pendingDue > 0 && (
                        <button
                          onClick={() => handleSendReminder(fee.studentId, fee.pendingDue)}
                          className="px-3 py-1.5 rounded-lg border border-red-500/25 bg-red-500/5 text-red-500 hover:bg-red-500/10 text-xs font-bold flex items-center gap-1 transition"
                        >
                          <Bell className="w-3.5 h-3.5" /> Send Reminder
                        </button>
                      )}
                      {fee.history.length > 0 && (
                        <button
                          onClick={() => setSelectedReceipt({ ...fee.history[0], fullName: fee.fullName, usn: fee.usn })}
                          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 transition"
                        >
                          <Receipt className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoices receipt visualizer dialog */}
      {selectedReceipt && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 relative shadow-2xl space-y-6 text-slate-950 dark:text-white">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                <CreditCard className="w-5 h-5" />
              </div>
              <h4 className="font-display font-extrabold text-lg">Transaction Receipt</h4>
              <p className="text-xs text-slate-400">Payment Processed Successfully</p>
            </div>

            <div className="border-t border-b border-dashed border-slate-250 dark:border-slate-800 py-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Student Name</span>
                <span className="font-bold">{selectedReceipt.fullName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Student USN</span>
                <span className="font-bold">{selectedReceipt.usn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Receipt ID</span>
                <span className="font-mono font-bold">{selectedReceipt.receiptNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Transaction Date</span>
                <span className="font-bold">{selectedReceipt.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Payment Gateway</span>
                <span className="font-bold">{selectedReceipt.paymentMethod}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-sm font-bold">
              <span>Amount Remitted</span>
              <span className="text-emerald-500 text-lg">₹{selectedReceipt.amount.toLocaleString()}</span>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-200 font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 transition"
            >
              <Download className="w-4 h-4" /> Download PDF Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
