import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiCalendar, FiCheckCircle, FiClock, FiMessageSquare, FiArrowRight } from "react-icons/fi";
import { Badge, PageHeader, Spinner, StatCard, formatDateTime } from "../../components/UI";
import { getAssignedInterviews, getMyFeedback } from "../../services/interviewerService";
import { useAuth } from "../../context/AuthContext";

export default function InterviewerOverview() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [iv, fb] = await Promise.allSettled([getAssignedInterviews(), getMyFeedback()]);
        if (iv.status === "fulfilled") setInterviews(iv.value.data.data || []);
        if (fb.status === "fulfilled") setFeedback(fb.value.data.data || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading interviewer dashboard..." />;

  const upcoming = interviews.filter((i) => ["Scheduled", "Rescheduled", "In Progress"].includes(i.status));
  const pendingFeedback = interviews.filter((i) => !i.my_feedback && i.status !== "Cancelled");

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.name}`}
        subtitle="Manage your assigned interviews and submit structured candidate evaluations."
        action={
          <Link to="/interviewer/interviews" className="btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-sm">
            My Interviews <FiArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Assigned Total" value={interviews.length} icon={FiCalendar} accent="violet" />
        <StatCard label="Upcoming" value={upcoming.length} icon={FiClock} accent="cyan" />
        <StatCard label="Pending Feedback" value={pendingFeedback.length} icon={FiMessageSquare} accent="amber" />
        <StatCard label="Submitted Evaluations" value={feedback.length} icon={FiCheckCircle} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#1e1b2e]">Next Assigned Interviews</h2>
            <Link to="/interviewer/interviews" className="text-xs font-semibold text-violet-700 hover:underline">
              View all
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-[#64607d] text-center py-6">No upcoming interviews assigned.</p>
          ) : (
            <div className="space-y-3">
              {upcoming.slice(0, 5).map((iv) => (
                <div key={iv.id} className="p-3.5 rounded-xl bg-white/75 border border-violet-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1b2e] truncate">
                      {iv.candidate_name} — {iv.job_title}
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
            <h2 className="text-base font-bold text-[#1e1b2e]">Pending Feedback Reminders</h2>
            <Link to="/interviewer/interviews" className="text-xs font-semibold text-amber-700 hover:underline">
              Submit now
            </Link>
          </div>
          {pendingFeedback.length === 0 ? (
            <p className="text-sm text-emerald-700 text-center py-6">All assigned evaluations are submitted!</p>
          ) : (
            <div className="space-y-3">
              {pendingFeedback.slice(0, 5).map((iv) => (
                <div key={iv.id} className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1e1b2e] truncate">
                      {iv.candidate_name} — {iv.round}
                    </p>
                    <p className="text-xs text-[#64607d]">{iv.job_title}</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 shrink-0">
                    Action Needed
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
