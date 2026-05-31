"use client";

import React, { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { getAuthUser, logoutUser, AuthUser } from "@/lib/firebase-client";
import {
  Sparkles,
  LayoutDashboard,
  Users,
  CalendarCheck,
  GraduationCap,
  Briefcase,
  DollarSign,
  UserCheck,
  BrainCircuit,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  Bell
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [syncKey, setSyncKey] = useState(0);

  // Authenticate session on client side
  useEffect(() => {
    const authUser = getAuthUser();
    if (!authUser) {
      router.push("/login");
    } else {
      setUser(authUser);
    }
  }, [router]);

  // Handle Dark mode DOM manipulation
  useEffect(() => {
    const root = window.document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [dark]);

  // Listen to remote database updates and trigger a reactive state update
  useEffect(() => {
    const handleUpdate = () => {
      setSyncKey((prev) => prev + 1);
    };
    window.addEventListener("localdb_update", handleUpdate);
    return () => window.removeEventListener("localdb_update", handleUpdate);
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleLogout = () => {
    logoutUser();
    router.push("/login");
  };

  // Define sidebar navigation items based on role-based permission access
  const allNavItems = [
    { name: "Overview", path: "/admin", icon: LayoutDashboard, roles: ["Super Admin", "Department Admin"] },
    { name: "Students", path: "/students", icon: Users, roles: ["Super Admin", "Department Admin", "Faculty"] },
    { name: "Attendance", path: "/attendance", icon: CalendarCheck, roles: ["Super Admin", "Department Admin", "Faculty", "Student"] },
    { name: "Academics", path: "/academics", icon: GraduationCap, roles: ["Super Admin", "Department Admin", "Faculty", "Student"] },
    { name: "Placements", path: "/placements", icon: Briefcase, roles: ["Super Admin", "Department Admin", "Faculty", "Student"] },
    { name: "Fees & Dues", path: "/fees", icon: DollarSign, roles: ["Super Admin", "Department Admin", "Student"] },
    { name: "AI Insights", path: "/ai-insights", icon: BrainCircuit, roles: ["Super Admin", "Department Admin", "Faculty"] },
    { name: "Parent Desk", path: "/parent", icon: UserCheck, roles: ["Parent", "Super Admin"] },
  ];

  const allowedNavItems = allNavItems.filter((item) => item.roles.includes(user.role));

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-800 text-slate-300">
      {/* Brand logo */}
      <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-800 shrink-0">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-bold text-lg text-white">EduSphere AI</span>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {allowedNavItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== "/admin" && pathname.startsWith(item.path));
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition duration-150 ${
                isActive
                  ? "bg-brand-600 text-white shadow-md shadow-brand-600/10"
                  : "hover:bg-slate-800/60 hover:text-slate-100"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logged in User Card */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/30 flex flex-col gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-900/40 text-brand-400 flex items-center justify-center font-bold text-sm uppercase shrink-0 border border-brand-500/10">
            {user.displayName.substring(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-white truncate">{user.displayName}</span>
            <span className="block text-xs text-slate-500 truncate uppercase tracking-wider font-semibold">
              {user.role}
            </span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-xs font-semibold text-slate-400 hover:text-red-400 transition"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition duration-300">
      {/* Desktop Sidebar (Permanent) */}
      <div className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        <SidebarContent />
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Mobile Drawer Panel */}
      <div
        className={`lg:hidden fixed top-0 bottom-0 left-0 w-64 z-50 transform transition duration-200 ease-in-out ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </div>

      {/* Right Column Layout wrapper */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 px-4 md:px-8 border-b border-slate-200 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md flex items-center justify-between sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <h2 className="font-display font-bold text-lg md:text-xl text-slate-900 dark:text-white capitalize">
              {pathname.substring(1).replace("-", " ") || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={() => setDark(!dark)}
              className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notification alert widget */}
            <button className="p-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
            </button>
          </div>
        </header>

        {/* Dynamic page contents */}
        <main key={syncKey} className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
