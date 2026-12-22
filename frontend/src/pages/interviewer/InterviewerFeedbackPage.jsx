import { useEffect, useState } from "react";
import { FiMessageSquare } from "react-icons/fi";
import { Alert, Badge, EmptyState, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import { getMyFeedback } from "../../services/interviewerService";
import { getErrorMessage } from "../../services/api";

export default function InterviewerFeedbackPage() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getMyFeedback();
        setList(data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <PageHeader
        title="Submitted Feedback"
        subtitle="Review all candidate evaluations you have submitted."
      />
      <Alert type="error" message={error} onClose={() => setError("")} />

      {loading ? (
        <Spinner text="Loading submitted feedback..." />
      ) : list.length === 0 ? (
        <EmptyState
          icon={FiMessageSquare}
          title="No evaluations submitted yet"
          description="Submit feedback from the My Interviews page after completing an interview."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {list.map((fb) => (
            <div key={fb.id} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[#1e1b2e]">
                    {fb.interview?.candidate_name || "Candidate"}
                  </h3>
                  <p className="text-xs text-[#64607d]">
                    {fb.interview?.job_title} · {fb.interview?.round}
                  </p>
                </div>
                <Badge status={fb.recommendation}>{fb.recommendation}</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-violet-50/70 rounded-xl p-2">
                  <p className="text-slate-500">Technical</p>
                  <p className="font-bold text-violet-700 text-sm">{fb.technical_score}/10</p>
                </div>
                <div className="bg-cyan-50/70 rounded-xl p-2">
                  <p className="text-slate-500">Comm.</p>
                  <p className="font-bold text-cyan-700 text-sm">{fb.communication_score}/10</p>
                </div>
                <div className="bg-emerald-50/70 rounded-xl p-2">
                  <p className="text-slate-500">Problem</p>
                  <p className="font-bold text-emerald-700 text-sm">{fb.problem_solving_score}/10</p>
                </div>
              </div>
              {fb.comments && <p className="text-sm text-[#1e1b2e]">{fb.comments}</p>}
              <p className="text-[11px] text-slate-400">Submitted {formatDateTime(fb.created_at)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
