import { FiX, FiAlertCircle, FiCheckCircle, FiInbox } from "react-icons/fi";

const BADGE_STYLES = {
  Open: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Closed: "bg-slate-100 text-slate-600 border-slate-200",
  Applied: "bg-violet-50 text-violet-700 border-violet-200",
  Shortlisted: "bg-cyan-50 text-cyan-700 border-cyan-200",
  "Interview Scheduled": "bg-indigo-50 text-indigo-700 border-indigo-200",
  "Interview Completed": "bg-sky-50 text-sky-700 border-sky-200",
  "Under Review": "bg-violet-50 text-violet-700 border-violet-200",
  "Offer Sent": "bg-purple-50 text-purple-700 border-purple-200",
  "Offer Accepted": "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Offer Declined": "bg-rose-50 text-rose-700 border-rose-200",
  Hired: "bg-emerald-100 text-emerald-800 border-emerald-300",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Accepted: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Declined: "bg-rose-50 text-rose-700 border-rose-200",
  Scheduled: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Rescheduled: "bg-amber-50 text-amber-700 border-amber-200",
  "In Progress": "bg-sky-50 text-sky-700 border-sky-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Selected: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
  Cancelled: "bg-rose-50 text-rose-700 border-rose-200",
  Withdrawn: "bg-slate-100 text-slate-600 border-slate-200",
  "No Show": "bg-orange-50 text-orange-700 border-orange-200",
  "Strong Hire": "bg-emerald-50 text-emerald-700 border-emerald-200",
  Hire: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Hold: "bg-amber-50 text-amber-700 border-amber-200",
  Reject: "bg-rose-50 text-rose-700 border-rose-200",
  Maybe: "bg-amber-50 text-amber-700 border-amber-200",
  "No Hire": "bg-rose-50 text-rose-700 border-rose-200",
  "Strong No Hire": "bg-red-100 text-red-800 border-red-200",
};

export function Badge({ status, children, className = "" }) {
  const label = children ?? status;
  const style = BADGE_STYLES[status] || "bg-violet-50 text-violet-700 border-violet-200";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
}

export function StatCard({ label, value, icon: Icon, accent = "violet", sub }) {
  const accents = {
    violet: "bg-violet-100/80 text-violet-700",
    cyan: "bg-cyan-100/80 text-cyan-700",
    emerald: "bg-emerald-100/80 text-emerald-700",
    amber: "bg-amber-100/80 text-amber-700",
    rose: "bg-rose-100/80 text-rose-700",
  };
  return (
    <div className="glass-card rounded-2xl p-5 flex items-start justify-between gap-3">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-[#1e1b2e] mt-1 font-display">{value}</p>
        {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
      </div>
      {Icon && (
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accents[accent] || accents.violet}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1e1b2e] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-[#64607d] mt-1">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Spinner({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[#64607d]">
      <div className="w-8 h-8 rounded-full border-3 border-violet-200 border-t-violet-600 animate-spin" />
      <p className="text-sm">{text}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon = FiInbox, title, description, action }) {
  return (
    <div className="glass-card rounded-2xl py-14 px-6 text-center">
      <div className="w-12 h-12 rounded-2xl bg-violet-100/70 text-violet-600 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-[#1e1b2e]">{title}</h3>
      {description && <p className="text-sm text-[#64607d] mt-1 max-w-md mx-auto">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Alert({ type = "error", message, onClose }) {
  if (!message) return null;
  const isSuccess = type === "success";
  return (
    <div
      className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm border mb-4 ${
        isSuccess
          ? "bg-emerald-50/90 border-emerald-200 text-emerald-800"
          : "bg-rose-50/90 border-rose-200 text-rose-800"
      }`}
    >
      {isSuccess ? (
        <FiCheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
      ) : (
        <FiAlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      )}
      <span className="flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="opacity-60 hover:opacity-100">
          <FiX className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-[#1e1b2e]/35 backdrop-blur-xs"
        onClick={onClose}
      />
      <div
        className={`relative w-full ${maxWidth} glass-card bg-white/95 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto p-6`}
      >
        <div className="flex items-center justify-between gap-4 pb-4 mb-4 border-b border-violet-100">
          <h2 className="text-lg font-bold text-[#1e1b2e]">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-violet-50 text-slate-500"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ApplicationTimeline({ status }) {
  const steps = ["Applied", "Shortlisted", "Interview Scheduled", "Interview Completed", "Selected", "Offer Sent", "Offer Accepted"];
  if (status === "Rejected" || status === "Withdrawn" || status === "Offer Declined") {
    return (
      <div className="flex items-center gap-2 text-xs">
        <Badge status="Applied">Applied</Badge>
        <span className="h-px w-5 bg-slate-200" />
        <Badge status={status} />
      </div>
    );
  }
  const activeIdx =
    status === "Hired"
      ? steps.length - 1
      : Math.max(0, steps.indexOf(status));

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1">
      {steps.map((step, idx) => {
        const done = idx <= activeIdx;
        return (
          <div key={step} className="flex items-center shrink-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  done ? "bg-gradient-to-r from-violet-600 to-cyan-500" : "bg-slate-200"
                }`}
              />
              <span
                className={`text-[11px] font-medium whitespace-nowrap ${
                  done ? "text-[#1e1b2e]" : "text-slate-400"
                }`}
              >
                {step === "Interview Scheduled" ? "Interview" : step === "Interview Completed" ? "Evaluated" : step === "Offer Accepted" ? "Accepted" : step}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <span className={`mx-1.5 h-0.5 w-4 rounded-full ${idx < activeIdx ? "bg-violet-400" : "bg-slate-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
