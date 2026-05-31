"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, Shield, Cpu, Smartphone, Layers, CheckCircle2, ChevronRight, Activity, ArrowUpRight } from "lucide-react";

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState("admin");
  const [stats, setStats] = useState({ students: 0, placement: 0, satisfaction: 0 });

  // Soft animation for counter digits
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => {
        const nextStudents = prev.students < 12500 ? prev.students + 250 : 12500;
        const nextPlacement = prev.placement < 94 ? prev.placement + 2 : 94;
        const nextSatisfaction = prev.satisfaction < 98 ? prev.satisfaction + 2 : 98;
        return { students: nextStudents, placement: nextPlacement, satisfaction: nextSatisfaction };
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const features = {
    admin: {
      title: "Super Admin Control Center",
      desc: "Get deep institutional intelligence. Manage departments, oversee placement logs, inspect audit tracks, and run automated forecasting queries.",
      tags: ["Audit Logs", "Role-based Control", "Bulk CSV Parser", "SaaS Billing Details"]
    },
    faculty: {
      title: "Smart Faculty Portal",
      desc: "Register daily attendance, generate dynamic session QR codes for instant check-in, update internal grades, and inspect performance risk ratings.",
      tags: ["QR Attendance generator", "Internal Marks", "Performance forecasting", "Fuzzy Search"]
    },
    student: {
      title: "Student Growth Dashboard",
      desc: "Upload resumes, view internal subject grades, track total academic progress, calculate potential SGPA, and apply to hiring updates.",
      tags: ["Digital ID Cards", "Resume submission", "GPA Calculator", "Offline mode sync"]
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden selection:bg-brand-500 selection:text-white">
      {/* Background radial effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-gradient-to-b from-brand-900/20 via-transparent to-transparent blur-[120px] pointer-events-none -z-10" />

      {/* Header */}
      <nav className="glass-navbar sticky top-0 z-50 py-4 px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            EduSphere <span className="text-brand-500">AI</span>
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-sm font-semibold tracking-wide transition-all duration-200"
          >
            Launch Console
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-20 md:py-32 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-500/30 bg-brand-500/10 text-brand-400 text-xs font-semibold uppercase tracking-wider mb-6 animate-fade-in-up">
          <Activity className="w-3.5 h-3.5" /> Next-Gen University ERP System
        </div>
        <h1 className="font-display text-4xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-500 bg-clip-text text-transparent mb-6 leading-tight animate-fade-in-up">
          Smart Student Management Powered by Analytics
        </h1>
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up">
          A production-grade, multi-role dashboard combining Stripe-level placement statistics, Notion-style layouts, and AI performance risk forecasting.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 animate-fade-in-up items-center">
          <Link
            href="/login"
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-bold tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-brand-600/30 transition-all duration-300 hover:scale-[1.02]"
          >
            Access System Dashboard <ChevronRight className="w-5 h-5" />
          </Link>
          <a
            href="/edusphere.apk"
            download="EduSphere.apk"
            className="px-8 py-4 rounded-xl border border-brand-500/30 hover:border-brand-500 bg-brand-950/20 hover:bg-brand-900/30 text-brand-400 font-semibold tracking-wide flex items-center justify-center gap-2 transition-all duration-200"
          >
            <Smartphone className="w-5 h-5" /> Download Android App
          </a>
          <a
            href="#features"
            className="px-8 py-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/30 hover:bg-slate-900/60 font-semibold tracking-wide transition-all duration-200"
          >
            Explore Features
          </a>
        </div>
      </section>

      {/* Stats Counter Grid */}
      <section className="max-w-6xl mx-auto px-6 mb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md text-center hover:border-slate-700 transition duration-300">
            <h3 className="font-display text-4xl md:text-5xl font-black text-brand-400 mb-2">
              {stats.students.toLocaleString()}+
            </h3>
            <p className="text-slate-400 font-semibold text-sm uppercase tracking-wider">Students Enrolled</p>
          </div>
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md text-center hover:border-slate-700 transition duration-300">
            <h3 className="font-display text-4xl md:text-5xl font-black text-brand-400 mb-2">
              {stats.placement}%
            </h3>
            <p className="text-slate-400 font-semibold text-sm uppercase tracking-wider">Placement Success Rate</p>
          </div>
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/30 backdrop-blur-md text-center hover:border-slate-700 transition duration-300">
            <h3 className="font-display text-4xl md:text-5xl font-black text-brand-400 mb-2">
              {stats.satisfaction}%
            </h3>
            <p className="text-slate-400 font-semibold text-sm uppercase tracking-wider">Faculty & Parent Satisfaction</p>
          </div>
        </div>
      </section>

      {/* Feature Showcase Tabs */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-12 mb-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">Unified Ecosystem for Everyone</h2>
          <p className="text-slate-400 max-w-lg mx-auto">Explore features designed specifically to streamline administration tasks and boost academic results.</p>
        </div>

        <div className="flex justify-center gap-2 p-1.5 rounded-2xl border border-slate-800 bg-slate-900/50 max-w-md mx-auto mb-12">
          {["admin", "faculty", "student"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-semibold rounded-xl uppercase tracking-wider transition-all duration-200 ${
                activeTab === tab
                  ? "bg-brand-600 text-white shadow-md"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center p-8 md:p-12 rounded-3xl border border-slate-800 bg-slate-900/30 backdrop-blur-lg">
          <div>
            <h3 className="font-display text-2xl md:text-4xl font-extrabold mb-4">
              {features[activeTab as keyof typeof features].title}
            </h3>
            <p className="text-slate-400 leading-relaxed mb-6">
              {features[activeTab as keyof typeof features].desc}
            </p>
            <div className="grid grid-cols-2 gap-4">
              {features[activeTab as keyof typeof features].tags.map((tag, i) => (
                <div key={i} className="flex items-center gap-2 text-slate-300">
                  <CheckCircle2 className="w-5 h-5 text-brand-500 shrink-0" />
                  <span className="text-sm font-medium">{tag}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col justify-between p-6">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-500">Live Workspace Preview</span>
              <div className="flex gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
                <span className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
              </div>
            </div>
            {/* Visual content mock showing Stripe/Notion clean vibes */}
            <div className="flex-1 flex flex-col justify-center gap-4 py-4">
              <div className="h-6 w-2/3 rounded bg-slate-800 shimmer" />
              <div className="grid grid-cols-3 gap-2">
                <div className="h-16 rounded bg-brand-900/30 border border-brand-500/20 shimmer" />
                <div className="h-16 rounded bg-slate-900 border border-slate-800 shimmer" />
                <div className="h-16 rounded bg-slate-900 border border-slate-800 shimmer" />
              </div>
              <div className="h-4 w-5/6 rounded bg-slate-800 shimmer" />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-600">
              <span>Ready to deploy</span>
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </section>

      {/* Tech Architecture Grid */}
      <section className="max-w-6xl mx-auto px-6 mb-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-4">The Clean Architecture Stack</h2>
          <p className="text-slate-400 max-w-lg mx-auto">Engineered with modern tools for maximum developer velocity, offline stability, and serverless scaling.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/20 hover:border-brand-500/30 transition duration-300">
            <Layers className="w-8 h-8 text-brand-500 mb-6" />
            <h4 className="font-display text-xl font-bold mb-2">Next.js 15 App Router</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Fast server-rendered layouts, dynamic API loading routing, TypeScript safety, and Tailwind aesthetics.</p>
          </div>
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/20 hover:border-brand-500/30 transition duration-300">
            <Smartphone className="w-8 h-8 text-indigo-400 mb-6" />
            <h4 className="font-display text-xl font-bold mb-2">Flutter & Riverpod</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Elegant Material 3 components, fast cross-platform deployment, reactive providers, and offline database caching.</p>
          </div>
          <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/20 hover:border-brand-500/30 transition duration-300">
            <Shield className="w-8 h-8 text-emerald-400 mb-6" />
            <h4 className="font-display text-xl font-bold mb-2">Firebase Backend</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Granular Firestore rules matching academic hierarchies, real-time message pushes, and secure document storage.</p>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="border-t border-slate-900 py-24 text-center px-6">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold mb-6">Ready to see EduSphere AI in action?</h2>
        <p className="text-slate-400 max-w-md mx-auto mb-10 text-sm md:text-base leading-relaxed">
          Open the web portal immediately and choose from 4 preset demonstration accounts (Super Admin, Faculty, Student, Parent).
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 items-center max-w-md mx-auto">
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-bold tracking-wide transition duration-200"
          >
            Launch Demonstration System
          </Link>
          <a
            href="/edusphere.apk"
            download="EduSphere.apk"
            className="w-full sm:w-auto px-8 py-4 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/50 hover:bg-slate-900 text-slate-300 font-semibold tracking-wide flex items-center justify-center gap-2 transition duration-200"
          >
            <Smartphone className="w-5 h-5" /> Download App
          </a>
        </div>
      </section>
    </div>
  );
}
