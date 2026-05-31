"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginUser } from "@/lib/firebase-client";
import { Sparkles, Shield, User, Lock, ArrowRight, CheckCircle2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Super Admin");
  const [password, setPassword] = useState("••••••••");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Autofill helpers for demonstration
  const handleAutofill = (selectedRole: string, defaultEmail: string) => {
    setRole(selectedRole);
    setEmail(defaultEmail);
    setPassword("password123");
    setError("");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    setTimeout(() => {
      const user = loginUser(email, role);
      if (user) {
        setIsLoading(false);
        if (user.role === "Super Admin" || user.role === "Department Admin") {
          router.push("/admin");
        } else if (user.role === "Faculty") {
          router.push("/attendance");
        } else if (user.role === "Student") {
          router.push(`/students/student_cs_1`);
        } else if (user.role === "Parent") {
          router.push("/parent");
        }
      } else {
        setIsLoading(false);
        setError("Invalid email or role preset configuration. Please try again.");
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative selection:bg-brand-500 selection:text-white">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-brand-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-white">EduSphere AI</span>
        </Link>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">Sign in to Console</h2>
        <p className="mt-2 text-sm text-slate-400">
          Enter credentials or select a quick demonstration preset below.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="glass-card py-8 px-4 sm:px-10 shadow-2xl rounded-2xl border border-slate-800">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">User Access Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 focus:outline-none focus:border-brand-500 transition duration-200"
              >
                <option value="Super Admin">Super Admin (Dr. Arthur)</option>
                <option value="Faculty">Faculty (Prof. Sarah)</option>
                <option value="Student">Student (Alex Rivera)</option>
                <option value="Parent">Parent (Marcus Rivera)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <User className="w-5 h-5" />
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@edusphere.edu"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition duration-200"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-semibold text-slate-300">Security Password</label>
                <Link href="/forgot-password" className="text-xs font-semibold text-brand-400 hover:text-brand-300">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Lock className="w-5 h-5" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition duration-200"
                />
              </div>
            </div>

            {error && <div className="text-red-400 text-xs font-semibold">{error}</div>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-bold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-brand-600/20 hover:shadow-brand-600/30 transition-all duration-200"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  Launch Workspace <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick presets list */}
          <div className="mt-8 pt-6 border-t border-slate-900">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 text-center">
              Quick Demonstrator Presets
            </span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => handleAutofill("Super Admin", "admin@edusphere.edu")}
                className="p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold transition"
              >
                Super Admin
              </button>
              <button
                onClick={() => handleAutofill("Faculty", "faculty.cs@edusphere.edu")}
                className="p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold transition"
              >
                CS Faculty
              </button>
              <button
                onClick={() => handleAutofill("Student", "student@edusphere.edu")}
                className="p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold transition"
              >
                Alex (Student)
              </button>
              <button
                onClick={() => handleAutofill("Parent", "parent@edusphere.edu")}
                className="p-2.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300 hover:text-white font-semibold transition"
              >
                Marcus (Parent)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
