import { useEffect, useState } from "react";
import { FiCalendar, FiExternalLink, FiMessageSquare } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import {
  getAssignedInterviews,
  submitFeedback,
  updateInterviewStatus,
} from "../../services/interviewerService";
import { getErrorMessage } from "../../services/api";

const DEFAULT_FEEDBACK = {
  technical_score: 7,
  communication_score: 7,
  problem_solving_score: 7,
  recommendation: "Hire",
  comments: "",
};

export default function InterviewerInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "success", message: "" });
  const [feedbackTarget, setFeedbackTarget] = useState(null);
  const [fbForm, setFbForm] = useState(DEFAULT_FEEDBACK);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getAssignedInterviews();
      setInterviews(data.data || []);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      await updateInterviewStatus(id, status);
      setAlert({ type: "success", message: `Interview marked as ${status}.` });
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    }
  };

  const openFeedback = (iv) => {
    setFeedbackTarget(iv);
    if (iv.my_feedback) {
      setFbForm({
        technical_score: iv.my_feedback.technical_score ?? 7,
        communication_score: iv.my_feedback.communication_score ?? 7,
        problem_solving_score: iv.my_feedback.problem_solving_score ?? 7,
        recommendation: iv.my_feedback.recommendation || "Hire",
        comments: iv.my_feedback.comments || "",
      });
    } else {
      setFbForm(DEFAULT_FEEDBACK);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitFeedback({
        interview_id: feedbackTarget.id,
        ...fbForm,
        technical_score: Number(fbForm.technical_score),
        communication_score: Number(fbForm.communication_score),
        problem_solving_score: Number(fbForm.problem_solving_score),
      });
      setAlert({ type: "success", message: "Evaluation submitted successfully!" });
      setFeedbackTarget(null);
      load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Assigned Interviews"
        subtitle="Join scheduled sessions, update interview status, and submit candidate feedback."
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {loading ? (
        <Spinner text="Loading assigned interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No interviews assigned"
          description="Interviews assigned to you by recruiters will appear here."
        />
      ) : (
        <div className="space-y-4">
          {interviews.map((iv) => (
            <div key={iv.id} className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#1e1b2e]">
                    {iv.candidate_name} · {iv.job_title}
                  </h3>
                  <Badge status={iv.status} />
                  {iv.my_feedback && <Badge status={iv.my_feedback.recommendation}>{iv.my_feedback.recommendation}</Badge>}
                </div>
                <p className="text-sm text-[#64607d]">
                  {iv.candidate_email} {iv.phone ? `· ${iv.phone}` : ""}
                </p>
                <p className="text-xs text-[#64607d]">
                  {iv.round} ({iv.interview_type}) · {formatDateTime(iv.scheduled_at)} ({iv.duration_minutes} min)
                </p>
                {iv.notes && <p className="text-xs text-slate-600 bg-violet-50/70 px-3 py-1.5 rounded-lg mt-2">{iv.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {iv.meeting_link && (
                  <a
                    href={iv.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-100"
                  >
                    Join <FiExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {iv.status === "Scheduled" && (
                  <button
                    onClick={() => handleStatus(iv.id, "In Progress")}
                    className="px-3 py-2 rounded-xl text-xs font-medium bg-sky-50 text-sky-700 hover:bg-sky-100"
                  >
                    Start
                  </button>
                )}
                {["Scheduled", "Rescheduled", "In Progress"].includes(iv.status) && (
                  <button
                    onClick={() => handleStatus(iv.id, "Completed")}
                    className="px-3 py-2 rounded-xl text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  >
                    Mark Complete
                  </button>
                )}
                {iv.status !== "Cancelled" && (
                  <button
                    onClick={() => openFeedback(iv)}
                    className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    <FiMessageSquare className="w-3.5 h-3.5" />
                    {iv.my_feedback ? "Edit Feedback" : "Submit Feedback"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={`Evaluate ${feedbackTarget?.candidate_name || ""}`}
      >
        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Technical (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                className="input-field"
                value={fbForm.technical_score}
                onChange={(e) => setFbForm({ ...fbForm, technical_score: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Communication (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                className="input-field"
                value={fbForm.communication_score}
                onChange={(e) => setFbForm({ ...fbForm, communication_score: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Problem Solving (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                className="input-field"
                value={fbForm.problem_solving_score}
                onChange={(e) => setFbForm({ ...fbForm, problem_solving_score: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Hiring Recommendation</label>
            <select
              className="input-field"
              value={fbForm.recommendation}
              onChange={(e) => setFbForm({ ...fbForm, recommendation: e.target.value })}
            >
              <option value="Hire">Hire</option>
              <option value="Hold">Hold</option>
              <option value="Reject">Reject</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Evaluation Comments</label>
            <textarea
              rows={4}
              className="input-field"
              placeholder="Summarize strengths, gaps, and key observations..."
              value={fbForm.comments}
              onChange={(e) => setFbForm({ ...fbForm, comments: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-violet-100">
            <button type="button" onClick={() => setFeedbackTarget(null)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary px-5 py-2 text-sm">
              {submitting ? "Saving..." : "Submit Evaluation"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
