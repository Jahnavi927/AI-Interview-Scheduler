import { Link } from "react-router-dom";

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <Link to="/" className="flex items-center gap-2.5 mb-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-500 to-cyan-500 flex items-center justify-center text-white font-display font-extrabold text-lg shadow-lg shadow-violet-500/25">
          W
        </div>
        <span className="font-display text-2xl font-extrabold tracking-tight iridescent-text">
          Wen?
        </span>
      </Link>

      <div className="w-full max-w-md glass-card rounded-3xl p-7 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-[#1e1b2e]">{title}</h1>
          {subtitle && <p className="text-sm text-[#64607d] mt-1.5">{subtitle}</p>}
        </div>
        {children}
      </div>

      <p className="text-xs text-[#64607d] mt-6">
        AI-Powered Interview Scheduling Platform
      </p>
    </div>
  );
}
