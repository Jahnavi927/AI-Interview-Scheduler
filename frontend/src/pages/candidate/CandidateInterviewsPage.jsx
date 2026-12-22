import { useEffect, useState } from "react";
import { FiCalendar, FiExternalLink, FiClock } from "react-icons/fi";
import { Alert, Badge, EmptyState, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import { getCandidateInterviews } from "../../services/candidateService";
import { getErrorMessage } from "../../services/api";

export default function CandidateInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getCandidateInterviews();
        setInterviews(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <Spinner text="Loading interviews..." />;

  const upcoming = interviews.filter(
    (iv) => ["Scheduled", "Rescheduled", "In Progress"].includes(iv.status)
  );
  const history = interviews.filter(
    (iv) => !["Scheduled", "Rescheduled", "In Progress"].includes(iv.status)
  );

  const renderCard = (iv) => (
    <div key={iv.id} className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold text-[#1e1b2e]">{iv.job_title}</h3>
          <Badge status={iv.status} />
        </div>
        <p className="text-sm text-[#64607d]">
          {iv.round} · {iv.interview_type} · Interviewer: {iv.interviewer_name || "Assigned Panel"}
        </p>
        <p className="text-xs text-[#64607d] inline-flex items-center gap-2">
          <FiClock className="w-3.5 h-3.5" />
          {formatDateTime(iv.scheduled_at)} ({iv.duration_minutes} min)
        </p>
        {iv.location && <p className="text-xs text-[#64607d]">Location: {iv.location}</p>}
        {iv.notes && <p className="text-xs text-slate-600 bg-violet-50/70 px-3 py-1.5 rounded-lg mt-2">{iv.notes}</p>}
      </div>
      {iv.meeting_link && (
        <a
          href={iv.meeting_link}
          target="_blank"
          rel="noreferrer"
          className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 text-xs shrink-0"
        >
          Join Meeting <FiExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );

  return (
    <div>
      <PageHeader
        title="My Interviews"
        subtitle="View scheduled interview invitations, meeting links, and past history."
      />
      <Alert type="error" message={error} onClose={() => setError("")} />

      {interviews.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No interviews yet"
          description="When a recruiter schedules an interview, it will appear here with meeting details."
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
              Upcoming ({upcoming.length})
            </h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-[#64607d]">No upcoming interviews.</p>
            ) : (
              <div className="space-y-3">{upcoming.map(renderCard)}</div>
            )}
          </section>

          {history.length > 0 && (
            <section>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                History ({history.length})
              </h2>
              <div className="space-y-3">{history.map(renderCard)}</div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
