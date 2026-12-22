import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiBriefcase,
  FiUsers,
  FiFileText,
  FiCalendar,
  FiArrowRight,
  FiAward,
  FiCheckCircle,
} from "react-icons/fi";
import { Alert, Badge, PageHeader, Spinner, StatCard, formatDateTime } from "../../components/UI";
import { getAnalytics, getRecruiterInterviews } from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function RecruiterOverview() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [a, iv] = await Promise.all([getAnalytics(), getRecruiterInterviews()]);
        setAnalytics(a.data.data);
        setInterviews(iv.data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading recruiter dashboard..." />;

  const upcoming = interviews.filter((i) =>
    ["Scheduled", "Rescheduled"].includes(i.status)
  );
  const pendingFeedback = interviews.filter(
    (i) => i.status !== "Cancelled" && (i.feedback?.length || 0) === 0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recruiter Dashboard"
        subtitle={`Welcome back, ${user?.name}. Live analytics across your hiring funnel.`}
        action={
          <Link to="/recruiter/jobs" className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm">
            Manage Jobs <FiArrowRight className="w-4 h-4" />
          </Link>
        }
      />
      <Alert type="error" message={error} onClose={() => setError("")} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Open Jobs"
          value={analytics?.openJobs ?? 0}
          sub={`${analytics?.totalJobs ?? 0} total posted`}
          icon={FiBriefcase}
          accent="violet"
        />
        <StatCard
          label="Applications"
          value={analytics?.totalApplications ?? 0}
          sub={`${analytics?.shortlistedCount ?? 0} shortlisted · ${analytics?.rejectedCount ?? 0} rejected`}
          icon={FiFileText}
          accent="cyan"
        />
        <StatCard
          label="Selected Candidates"
          value={analytics?.selectedCount ?? 0}
          sub={`${analytics?.offersPending ?? 0} offers pending · ${analytics?.offersAccepted ?? 0} accepted`}
          icon={FiAward}
          accent="emerald"
        />
        <StatCard
          label="Interviews"
          value={analytics?.totalInterviews ?? 0}
          sub={`${analytics?.completedInterviews ?? 0} completed · ${pendingFeedback.length} pending feedback`}
          icon={FiCalendar}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Recruitment Funnel</h2>
            <Link to="/recruiter/applications" className="text-xs font-semibold text-violet-700 hover:underline">
              Open Pipeline
            </Link>
          </div>
          {analytics?.applicationsByStatus && Object.keys(analytics.applicationsByStatus).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(analytics.applicationsByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between gap-3">
                  <div className="w-36 shrink-0">
                    <Badge status={status} />
                  </div>
                  <div className="flex-1 h-2.5 rounded-full bg-violet-100/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
                      style={{
                        width: `${Math.min(100, Math.round((count / Math.max(1, analytics.totalApplications)) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm font-bold text-[#1e1b2e] w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64607d] text-center py-6">No applications yet.</p>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Interviewer Workload</h2>
            <FiUsers className="w-4 h-4 text-violet-600" />
          </div>
          {(analytics?.interviewerWorkload || []).length === 0 ? (
            <p className="text-sm text-[#64607d] text-center py-6">No interviews assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {analytics.interviewerWorkload.map((w) => (
                <div key={w.id} className="p-3 rounded-xl bg-white/75 border border-violet-100 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#1e1b2e] truncate">{w.name}</p>
                    <p className="text-[#64607d]">
                      {w.completed} completed · {w.upcoming} upcoming
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 font-bold">
                    {w.total}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Upcoming Interviews</h2>
            <Link to="/recruiter/interviews" className="text-xs font-semibold text-violet-700 hover:underline">
              Open Calendar
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[#64607d] text-center py-6">No upcoming interviews scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((iv) => (
                <div key={iv.id} className="p-3.5 rounded-xl bg-white/75 border border-violet-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1b2e] truncate">
                      {iv.candidate_name} · {iv.job_title}
                    </p>
                    <p className="text-xs text-[#64607d]">
                      {iv.round} · {formatDateTime(iv.scheduled_at)}
                    </p>
                  </div>
                  <Badge status={iv.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Pending Feedback</h2>
            <Link to="/recruiter/interviews" className="text-xs font-semibold text-violet-700 hover:underline">
              Review All
            </Link>
          </div>
          {pendingFeedback.length === 0 ? (
            <div className="py-6 text-center text-sm text-emerald-700 inline-flex items-center justify-center gap-2 w-full">
              <FiCheckCircle className="w-4 h-4" /> All completed interviews have feedback!
            </div>
          ) : (
            <div className="space-y-3">
              {pendingFeedback.slice(0, 5).map((iv) => (
                <div key={iv.id} className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1b2e] truncate">
                      {iv.candidate_name} · {iv.round}
                    </p>
                    <p className="text-xs text-[#64607d]">Interviewer: {iv.interviewer_name}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
                    Pending
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
