import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import { FiCalendar, FiList, FiMessageSquare, FiStar } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import {
  getInterviewers,
  getRecruiterInterviews,
  rescheduleInterview,
  updateInterviewStatus,
} from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("list");
  const [alert, setAlert] = useState({ type: "success", message: "" });
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleError, setRescheduleError] = useState("");
  const [rescheduleForm, setRescheduleForm] = useState({
    scheduled_at: "",
    duration_minutes: 60,
    interviewer_id: "",
    interview_type: "Online",
    meeting_link: "",
    location: "",
  });
  const [feedbackTarget, setFeedbackTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [ivRes, intRes] = await Promise.all([getRecruiterInterviews(), getInterviewers()]);
      setInterviews(ivRes.data.data || []);
      setInterviewers(intRes.data.data || []);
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

  const openReschedule = (iv) => {
    setRescheduleError("");
    setRescheduleTarget(iv);
    const localDt = iv.scheduled_at
      ? new Date(new Date(iv.scheduled_at).getTime() - new Date().getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16)
      : "";
    setRescheduleForm({
      scheduled_at: localDt,
      duration_minutes: iv.duration_minutes || 60,
      interviewer_id: iv.interviewer_id || "",
      interview_type: iv.interview_type || "Online",
      meeting_link: iv.meeting_link || "",
      location: iv.location || "",
    });
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    setRescheduleError("");
    try {
      await rescheduleInterview(rescheduleTarget.id, {
        interviewer_id: rescheduleForm.interviewer_id,
        interview_type: rescheduleForm.interview_type,
        scheduled_at: new Date(rescheduleForm.scheduled_at).toISOString(),
        duration_minutes: Number(rescheduleForm.duration_minutes) || 60,
        meeting_link:
          rescheduleForm.interview_type === "Online" ? rescheduleForm.meeting_link.trim() : null,
        location:
          rescheduleForm.interview_type === "Offline" ? rescheduleForm.location.trim() : null,
      });
      setAlert({ type: "success", message: "Interview rescheduled successfully!" });
      setRescheduleTarget(null);
      load();
    } catch (err) {
      setRescheduleError(getErrorMessage(err));
    }
  };

  const calendarEvents = interviews.map((iv) => ({
    id: iv.id,
    title: `${iv.candidate_name} — ${iv.round}`,
    start: iv.scheduled_at,
    end: new Date(new Date(iv.scheduled_at).getTime() + (iv.duration_minutes || 60) * 60000).toISOString(),
    backgroundColor: iv.status === "Cancelled" ? "#f43f5e" : iv.status === "Completed" ? "#10b981" : "#7c3aed",
    borderColor: "transparent",
  }));

  return (
    <div>
      <PageHeader
        title="Interviews & Evaluations"
        subtitle="Manage your interview schedule, reschedule slots, and review interviewer feedback."
        action={
          <div className="inline-flex rounded-xl bg-white/80 border border-violet-200 p-1">
            <button
              onClick={() => setView("list")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                view === "list" ? "bg-violet-600 text-white" : "text-[#64607d]"
              }`}
            >
              <FiList className="w-3.5 h-3.5" /> List
            </button>
            <button
              onClick={() => setView("calendar")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                view === "calendar" ? "bg-violet-600 text-white" : "text-[#64607d]"
              }`}
            >
              <FiCalendar className="w-3.5 h-3.5" /> Calendar
            </button>
          </div>
        }
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {loading ? (
        <Spinner text="Loading interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={FiCalendar}
          title="No interviews scheduled yet"
          description="Go to Applications and click Schedule to book your first interview."
        />
      ) : view === "calendar" ? (
        <div className="glass-card rounded-2xl p-5">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay",
            }}
            events={calendarEvents}
            height="auto"
          />
        </div>
      ) : (
        <div className="space-y-3">
          {interviews.map((iv) => (
            <div key={iv.id} className="glass-card rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#1e1b2e]">
                    {iv.candidate_name} · {iv.job_title}
                  </h3>
                  <Badge status={iv.status} />
                </div>
                <p className="text-sm text-[#64607d]">
                  {iv.round} ({iv.interview_type}) · Interviewer: {iv.interviewer_name}
                </p>
                <p className="text-xs text-[#64607d]">
                  {formatDateTime(iv.scheduled_at)} ({iv.duration_minutes} min)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {iv.feedback?.length > 0 ? (
                  <button
                    onClick={() => setFeedbackTarget(iv)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                  >
                    <FiMessageSquare className="w-3.5 h-3.5" /> View Feedback ({iv.feedback[0].recommendation})
                  </button>
                ) : iv.status !== "Cancelled" ? (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    Pending Feedback
                  </span>
                ) : null}
                {["Scheduled", "Rescheduled"].includes(iv.status) && (
                  <>
                    <button
                      onClick={() => openReschedule(iv)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-50 text-violet-700 hover:bg-violet-100"
                    >
                      Reschedule
                    </button>
                    <button
                      onClick={() => handleStatus(iv.id, "Cancelled")}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(rescheduleTarget)} onClose={() => setRescheduleTarget(null)} title="Reschedule Interview">
        <form onSubmit={handleReschedule} className="space-y-4">
          <Alert type="error" message={rescheduleError} onClose={() => setRescheduleError("")} />
          <div>
            <label className="block text-xs font-semibold mb-1.5">Interviewer</label>
            <select
              className="input-field"
              value={rescheduleForm.interviewer_id}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, interviewer_id: e.target.value })}
            >
              {interviewers.map((int) => (
                <option key={int.id} value={int.id}>
                  {int.users?.name} ({int.department || int.users?.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Interview Mode</label>
            <select
              className="input-field"
              value={rescheduleForm.interview_type}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, interview_type: e.target.value })}
            >
              <option value="Online">Online</option>
              <option value="Offline">Offline</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">New Date & Time *</label>
            <input
              type="datetime-local"
              required
              className="input-field"
              value={rescheduleForm.scheduled_at}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, scheduled_at: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Duration (min)</label>
            <input
              type="number"
              min="15"
              className="input-field"
              value={rescheduleForm.duration_minutes}
              onChange={(e) => setRescheduleForm({ ...rescheduleForm, duration_minutes: e.target.value })}
            />
          </div>
          {rescheduleForm.interview_type === "Online" ? (
            <div>
              <label className="block text-xs font-semibold mb-1.5">Meeting Link *</label>
              <input
                type="url"
                required
                className="input-field"
                value={rescheduleForm.meeting_link}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, meeting_link: e.target.value })}
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold mb-1.5">Location *</label>
              <input
                type="text"
                required
                className="input-field"
                value={rescheduleForm.location}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, location: e.target.value })}
              />
            </div>
          )}
          <div className="flex justify-end gap-2 pt-3 border-t border-violet-100">
            <button type="button" onClick={() => setRescheduleTarget(null)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" className="btn-primary px-5 py-2 text-sm">
              Save & Notify
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={`Evaluation — ${feedbackTarget?.candidate_name || ""}`}
        maxWidth="max-w-xl"
      >
        {feedbackTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-100 text-xs space-y-1">
              <p className="text-sm font-bold text-[#1e1b2e]">
                {feedbackTarget.candidate_name} · {feedbackTarget.job_title}
              </p>
              <p className="text-[#64607d]">
                {feedbackTarget.round} · Interviewer: {feedbackTarget.interviewer_name} ·{" "}
                {formatDateTime(feedbackTarget.scheduled_at)}
              </p>
            </div>
            {(feedbackTarget.feedback || []).map((fb) => (
              <div key={fb.id} className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-100 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#1e1b2e]">
                    {fb.interviewers?.users?.name || feedbackTarget.interviewer_name || "Interviewer"}
                  </p>
                  <Badge status={fb.recommendation}>{fb.recommendation}</Badge>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-white rounded-lg p-2 border border-violet-100/70">
                    <p className="text-slate-500">Technical</p>
                    <p className="text-base font-bold text-violet-700">{fb.technical_score}/10</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-violet-100/70">
                    <p className="text-slate-500">Communication</p>
                    <p className="text-base font-bold text-cyan-700">{fb.communication_score}/10</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-violet-100/70">
                    <p className="text-slate-500">Problem Solving</p>
                    <p className="text-base font-bold text-emerald-700">{fb.problem_solving_score}/10</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-violet-100/70">
                    <p className="text-slate-500">Overall</p>
                    <p className="text-base font-bold text-amber-600 inline-flex items-center gap-1 justify-center">
                      <FiStar className="w-3.5 h-3.5" /> {fb.rating}/5
                    </p>
                  </div>
                </div>
                {fb.comments && (
                  <div className="text-sm text-[#1e1b2e] bg-white rounded-lg p-3 border border-violet-100/60">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Comments</p>
                    {fb.comments}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
