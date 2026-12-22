import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiUser,
  FiBriefcase,
  FiFileText,
  FiCalendar,
  FiUsers,
  FiLogOut,
  FiMenu,
  FiX,
  FiMessageSquare,
  FiCpu,
  FiAward,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "../components/NotificationBell";

const NAV_BY_ROLE = {
  candidate: [
    { to: "/candidate", label: "Overview", icon: FiHome, end: true },
    { to: "/candidate/jobs", label: "Browse Jobs", icon: FiBriefcase },
    { to: "/candidate/applications", label: "Applications", icon: FiFileText },
    { to: "/candidate/interviews", label: "Interviews", icon: FiCalendar },
    { to: "/candidate/offers", label: "Offers", icon: FiAward },
    { to: "/candidate/resume", label: "Resume & AI", icon: FiCpu },
    { to: "/candidate/profile", label: "Profile", icon: FiUser },
  ],
  recruiter: [
    { to: "/recruiter", label: "Dashboard", icon: FiHome, end: true },
    { to: "/recruiter/jobs", label: "Jobs", icon: FiBriefcase },
    { to: "/recruiter/applications", label: "Applications", icon: FiFileText },
    { to: "/recruiter/candidates", label: "Candidates", icon: FiUsers },
    { to: "/recruiter/interviews", label: "Interviews", icon: FiCalendar },
    { to: "/recruiter/offers", label: "Offers", icon: FiAward },
    { to: "/recruiter/interviewers", label: "Interviewers", icon: FiMessageSquare },
  ],
  interviewer: [
    { to: "/interviewer", label: "Overview", icon: FiHome, end: true },
    { to: "/interviewer/interviews", label: "My Interviews", icon: FiCalendar },
    { to: "/interviewer/feedback", label: "Submitted Feedback", icon: FiMessageSquare },
    { to: "/interviewer/profile", label: "Profile", icon: FiUser },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-500 flex items-center justify-center text-white font-display font-extrabold text-base shadow-md shadow-violet-500/25">
            W
          </div>
          <div>
            <span className="font-display text-xl font-extrabold iridescent-text block leading-none">
              Wen?
            </span>
            <span className="text-[11px] uppercase tracking-wider text-[#64607d] font-medium capitalize">
              {user?.role} Portal
            </span>
          </div>
        </div>
        <button
          className="lg:hidden p-1.5 rounded-lg hover:bg-violet-100 text-slate-600"
          onClick={() => setSidebarOpen(false)}
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-gradient-to-r from-violet-600/12 to-cyan-500/10 text-violet-700 border border-violet-200/70 shadow-xs"
                  : "text-[#64607d] hover:bg-white/70 hover:text-[#1e1b2e]"
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-violet-100/80">
        <div className="flex items-center gap-3 mb-3 px-1">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-200 to-cyan-200 text-violet-900 font-semibold text-sm flex items-center justify-center shrink-0">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1e1b2e] truncate">{user?.name}</p>
            <p className="text-xs text-[#64607d] truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <FiLogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 glass-card border-r border-white/80 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1e1b2e]/30 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white/95 backdrop-blur-xl shadow-2xl h-full z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 glass-card px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between border-b border-white/80">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-violet-100/70 text-[#1e1b2e]"
            >
              <FiMenu className="w-5 h-5" />
            </button>
            <span className="lg:hidden font-display text-lg font-extrabold iridescent-text">Wen?</span>
            <span className="hidden lg:inline-block text-xs font-medium text-[#64607d]">
              Wen? AI-Powered Recruitment Workspace
            </span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <span className="hidden sm:inline-flex text-xs font-medium px-2.5 py-1 rounded-full bg-violet-100/80 text-violet-700 capitalize">
              {user?.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
