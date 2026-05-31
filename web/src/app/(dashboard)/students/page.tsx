"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { localDb } from "@/lib/firebase-client";
import { exportToCSV } from "@/lib/utils";
import {
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  FileSpreadsheet
} from "lucide-react";

export default function StudentsDirectory() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  
  // Modals status
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [editStudent, setEditStudent] = useState<any | null>(null);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [usn, setUsn] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("Computer Science");
  const [semester, setSemester] = useState(8);
  const [cgpa, setCgpa] = useState(8.5);
  const [placementStatus, setPlacementStatus] = useState("Unplaced");

  useEffect(() => {
    setStudents(localDb.getStudents());
  }, []);

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const newStudent = {
      uid: `student_${Date.now()}`,
      usn,
      regNo: `REG${Date.now().toString().substring(6)}`,
      fullName,
      email,
      phone,
      department,
      semester: Number(semester),
      cgpa: Number(cgpa),
      placementStatus,
      attendancePct: 85.0,
      skills: ["Java", "SQL"],
      certifications: [],
      riskLevel: Number(cgpa) < 6.0 ? "High" : Number(cgpa) < 7.5 ? "Medium" : "Low",
      riskScore: Number(cgpa) < 6.0 ? 75 : Number(cgpa) < 7.5 ? 30 : 5,
      profilePhoto: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&fit=crop&q=80"
    };

    const updated = [newStudent, ...students];
    setStudents(updated);
    localDb.saveStudents(updated);
    
    // Log audit trail
    const logs = localDb.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      operatorId: "admin_dev_1",
      operatorName: "Dr. Arthur Vance",
      action: "CREATE_STUDENT_PROFILE",
      target: usn,
      timestamp: new Date().toISOString(),
      description: `Created profile for student ${fullName} (${usn})`
    };
    localDb.saveLogs([newLog, ...logs]);

    // Close and reset
    setAddModalOpen(false);
    setFullName("");
    setUsn("");
    setEmail("");
    setPhone("");
  };

  const handleDelete = (uid: string, studentUsn: string) => {
    const updated = students.filter((s) => s.uid !== uid);
    setStudents(updated);
    localDb.saveStudents(updated);

    const logs = localDb.getLogs();
    const newLog = {
      id: `log_${Date.now()}`,
      operatorId: "admin_dev_1",
      operatorName: "Dr. Arthur Vance",
      action: "DELETE_STUDENT_PROFILE",
      target: studentUsn,
      timestamp: new Date().toISOString(),
      description: `Deleted student profile with USN ${studentUsn}`
    };
    localDb.saveLogs([newLog, ...logs]);
  };

  // CSV Mock upload parsing
  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setTimeout(() => {
        const mockedBulk = [
          {
            uid: `student_bulk_1`,
            usn: "1RV22CS099",
            regNo: "REG202209099",
            fullName: "Samantha Miller",
            email: "samantha.m@edusphere.edu",
            phone: "+1 (555) 019-9941",
            department: "Computer Science",
            semester: 6,
            cgpa: 9.42,
            placementStatus: "Unplaced",
            attendancePct: 98.2,
            skills: ["Node.js", "Docker"],
            certifications: [],
            riskLevel: "Low",
            riskScore: 2.1,
            profilePhoto: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&fit=crop&q=80"
          }
        ];
        const updated = [...mockedBulk, ...students];
        setStudents(updated);
        localDb.saveStudents(updated);
        setBulkModalOpen(false);
      }, 500);
    }
  };

  const handleExport = () => {
    const headers = ["USN", "FullName", "Email", "Department", "Semester", "CGPA", "PlacementStatus"];
    const rows = filteredStudents.map(s => [s.usn, s.fullName, s.email, s.department, s.semester, s.cgpa, s.placementStatus]);
    exportToCSV("edusphere_students_roster", headers, rows);
  };

  const filteredStudents = students.filter((s) => {
    const matchSearch = s.fullName.toLowerCase().includes(search.toLowerCase()) || s.usn.toLowerCase().includes(search.toLowerCase());
    const matchDept = deptFilter === "All" || s.department === deptFilter;
    const matchStatus = statusFilter === "All" || s.placementStatus === statusFilter;
    return matchSearch && matchDept && matchStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">Student Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">View and update academic roster indices.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setBulkModalOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center gap-2 transition"
          >
            <Upload className="w-4 h-4" /> Bulk Upload
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold flex items-center gap-2 transition shadow-lg shadow-brand-600/10"
          >
            <Plus className="w-4.5 h-4.5" /> Add Student
          </button>
        </div>
      </div>

      {/* Filter and Search bars */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute inset-y-0 left-3.5 my-auto w-5 h-5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by full name or USN code..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-50 focus:outline-none focus:border-brand-500 transition duration-200"
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition"
        >
          <option value="All">All Departments</option>
          <option value="Computer Science">Computer Science</option>
          <option value="Electronics">Electronics</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-brand-500 transition"
        >
          <option value="All">All Placement Status</option>
          <option value="Placed">Placed</option>
          <option value="Unplaced">Unplaced</option>
          <option value="Applied">Applied</option>
        </select>
      </div>

      {/* Table grid */}
      <div className="glass-card overflow-hidden border border-slate-250 dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/25 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Student Info</th>
                <th className="py-4 px-6">USN</th>
                <th className="py-4 px-6">Department</th>
                <th className="py-4 px-6">Semester</th>
                <th className="py-4 px-6">CGPA</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800 text-sm">
              {filteredStudents.map((student) => (
                <tr key={student.uid} className="hover:bg-slate-100/35 dark:hover:bg-slate-900/15 transition">
                  <td className="py-4 px-6 flex items-center gap-3">
                    <img
                      src={student.profilePhoto || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&fit=crop&q=80"}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                      alt=""
                    />
                    <div>
                      <span className="block font-bold text-slate-900 dark:text-white">{student.fullName}</span>
                      <span className="block text-xs text-slate-400">{student.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-semibold text-slate-700 dark:text-slate-350">{student.usn}</td>
                  <td className="py-4 px-6 text-slate-650 dark:text-slate-400">{student.department}</td>
                  <td className="py-4 px-6 font-semibold">{student.semester}</td>
                  <td className="py-4 px-6 font-bold text-brand-500">{student.cgpa.toFixed(2)}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      student.placementStatus === "Placed"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : student.placementStatus === "Applied"
                        ? "bg-indigo-500/10 text-indigo-500"
                        : "bg-slate-500/10 text-slate-400"
                    }`}>
                      {student.placementStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        href={`/students/${student.uid}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-350 transition"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(student.uid, student.usn)}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-red-500/10 text-slate-450 hover:text-red-500 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add student modal dialog */}
      {addModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-lg rounded-2xl p-6 relative shadow-2xl">
            <button
              onClick={() => setAddModalOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-6">Create New Student</h3>
            
            <form onSubmit={handleAddStudent} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Full Name</label>
                  <input
                    type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">USN (University ID)</label>
                  <input
                    type="text" required value={usn} onChange={(e) => setUsn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Email</label>
                  <input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Phone</label>
                  <input
                    type="text" required value={phone} onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Department</label>
                  <select
                    value={department} onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Placement Status</label>
                  <select
                    value={placementStatus} onChange={(e) => setPlacementStatus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="Unplaced">Unplaced</option>
                    <option value="Placed">Placed</option>
                    <option value="Applied">Applied</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Semester</label>
                  <input
                    type="number" required value={semester} onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">CGPA</label>
                  <input
                    type="number" step="0.01" required value={cgpa} onChange={(e) => setCgpa(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-4 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold text-sm tracking-wide transition shadow-lg shadow-brand-600/10"
              >
                Create Profile
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Modal dialog */}
      {bulkModalOpen && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-md rounded-2xl p-6 relative shadow-2xl">
            <button
              onClick={() => setBulkModalOpen(false)}
              className="absolute top-4 right-4 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-4">Bulk Student Import</h3>
            <p className="text-xs text-slate-400 mb-6">Upload a CSV containing: USN, Full Name, Email, Department, and Semester fields.</p>

            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center hover:border-brand-500/50 transition relative">
              <input
                type="file"
                accept=".csv"
                onChange={handleBulkUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <span className="block text-sm font-bold text-slate-700 dark:text-slate-300">Drag file here or browse files</span>
              <span className="block text-xs text-slate-500 mt-1">Supports CSV spreadsheets up to 10MB</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
