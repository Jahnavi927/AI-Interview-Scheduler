import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiFileText, FiAward, FiCalendar } from "react-icons/fi";
import {
  Alert,
  ApplicationTimeline,
  Badge,
  EmptyState,
  PageHeader,
  Spinner,
  formatDateTime,
} from "../../components/UI";
import { getMyApplications, withdrawApplication } from "../../services/candidateService";
import { getErrorMessage } from "../../services/api";

export default function CandidateApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "success", message: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getMyApplications();
      setApplications(data.data || []);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleWithdraw = async (id) => {
    try {
      await withdrawApplication(id);
      setAlert({ type: "success", message: "Application withdrawn." });
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    }
  };

  return (
    <div>
      <PageHeader
        title="My Applications"
        subtitle="Track your live application timeline, interview history, and hiring decisions."
        action={
          <Link to="/candidate/jobs" className="btn-primary px-4 py-2 text-sm inline-flex">
            Browse More Jobs
          </Link>
        }
      />
      <Alert
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({ ...alert, message: "" })}
      />

      {loading ? (
        <Spinner text="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No applications yet"
          description="Browse open roles and submit your first application."
          action={
            <Link to="/candidate/jobs" className="btn-primary px-4 py-2 text-sm inline-flex">
              Find jobs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isSelected = ["Selected", "Offer Sent", "Offer Accepted", "Hired"].includes(app.status);
            const orgName = app.jobs?.company_name || app.jobs?.department || null;

            return (
              <div
                key={app.id}
                className={`glass-card rounded-2xl p-5 sm:p-6 space-y-4 ${
                  isSelected ? "border-emerald-200 bg-gradient-to-br from-emerald-50/50 via-white/85 to-cyan-50/40" : ""
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#1e1b2e]">
                        {app.jobs?.title || "Job Role"}
                      </h3>
                      <Badge status={app.status} />
                    </div>
                    <p className="text-xs text-[#64607d] mt-1">
                      {[orgName, app.jobs?.location, app.jobs?.employment_type].filter(Boolean).join(" · ") || "—"} · Applied {formatDateTime(app.applied_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {app.resume_score != null && (
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100">
                        AI Score: {app.resume_score}/100
                      </span>
                    )}
                    {["Applied", "Shortlisted"].includes(app.status) && (
                      <button
                        onClick={() => handleWithdraw(app.id)}
                        className="text-xs font-medium text-rose-600 hover:underline px-2 py-1"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>

                {/* Visual Application Timeline */}
                <div className="pt-1">
                  <ApplicationTimeline status={app.status} />
                </div>

                {/* Hiring Announcement Banner */}
                {isSelected && (
                  <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-sm text-emerald-900">
                      <FiAward className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">You&apos;ve been selected for {app.jobs?.title}!</p>
                        <p className="text-xs text-emerald-800/90 mt-0.5">
                          The recruitment team selected you for this position. Check your Offers page for formal offer details and next steps.
                        </p>
                      </div>
                    </div>
                    <Link
                      to="/candidate/offers"
                      className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shrink-0 text-center"
                    >
                      View Offers
                    </Link>
                  </div>
                )}

                {/* Interview Rounds History */}
                {app.interviews?.length > 0 && (
                  <div className="pt-2 border-t border-violet-100/70">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 inline-flex items-center gap-1.5">
                      <FiCalendar className="w-3.5 h-3.5" /> Interview History ({app.interviews.length})
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {app.interviews.map((iv) => (
                        <div key={iv.id} className="p-3 rounded-xl bg-white/80 border border-violet-100 flex items-center justify-between gap-2 text-xs">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#1e1b2e] truncate">{iv.round}</p>
                            <p className="text-[#64607d]">{formatDateTime(iv.scheduled_at)} · {iv.interview_type}</p>
                          </div>
                          <Badge status={iv.status} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
