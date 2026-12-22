import { useEffect, useState } from "react";
import { FiCalendar, FiFileText, FiMessageSquare, FiStar } from "react-icons/fi";
import { Alert, Badge, EmptyState, Modal, PageHeader, Spinner, formatDateTime } from "../../components/UI";
import {
  getInterviewers,
  getRecruiterApplications,
  scheduleInterview,
  updateApplicationStatus,
} from "../../services/recruiterService";
import { getErrorMessage } from "../../services/api";

const INITIAL_SCHEDULE = {
  interviewer_id: "",
  round: "Technical Round 1",
  interview_type: "Online",
  scheduled_at: "",
  duration_minutes: 60,
  meeting_link: "",
  location: "",
  notes: "",
};

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: "success", message: "" });
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [scheduleForm, setScheduleForm] = useState(INITIAL_SCHEDULE);
  const [scheduleError, setScheduleError] = useState("");
  const [scheduling, setScheduling] = useState(false);
  const [feedbackApp, setFeedbackApp] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [appsRes, ivRes] = await Promise.all([getRecruiterApplications(), getInterviewers()]);
      setApplications(appsRes.data.data || []);
      setInterviewers(ivRes.data.data || []);
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (appId, status, label = status) => {
    setUpdatingId(appId);
    try {
      await updateApplicationStatus(appId, { status });
      setAlert({ type: "success", message: `Decision saved: ${label}.` });
      if (feedbackApp?.id === appId) {
        setFeedbackApp((prev) => (prev ? { ...prev, status } : null));
      }
      await load();
    } catch (err) {
      setAlert({ type: "error", message: getErrorMessage(err) });
    } finally {
      setUpdatingId(null);
    }
  };

  const openScheduleModal = (app) => {
    setScheduleError("");
    setScheduleTarget(app);
    const nextRoundNum = (app.interviews?.length || 0) + 1;
    setScheduleForm({
      ...INITIAL_SCHEDULE,
      round: `Technical Round ${nextRoundNum}`,
      interviewer_id: interviewers[0]?.id || "",
    });
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    setScheduleError("");
    if (!scheduleForm.interviewer_id) {
      setScheduleError("Please select an interviewer.");
      return;
    }
    if (scheduleForm.interview_type === "Online" && !scheduleForm.meeting_link.trim()) {
      setScheduleError("Meeting link is required for Online interviews.");
      return;
    }
    if (scheduleForm.interview_type === "Offline" && !scheduleForm.location.trim()) {
      setScheduleError("Location is required for Offline interviews.");
      return;
    }
    setScheduling(true);
    setAlert({ type: "success", message: "" });
    try {
      await scheduleInterview({
        application_id: scheduleTarget.id,
        interviewer_id: scheduleForm.interviewer_id,
        round: scheduleForm.round.trim(),
        interview_type: scheduleForm.interview_type,
        scheduled_at: new Date(scheduleForm.scheduled_at).toISOString(),
        duration_minutes: Number(scheduleForm.duration_minutes) || 60,
        meeting_link:
          scheduleForm.interview_type === "Online" ? scheduleForm.meeting_link.trim() : null,
        location:
          scheduleForm.interview_type === "Offline" ? scheduleForm.location.trim() : null,
        notes: scheduleForm.notes.trim() || null,
      });
      setAlert({ type: "success", message: "Interview scheduled and invitation processed!" });
      setScheduleTarget(null);
      load();
    } catch (err) {
      setScheduleError(getErrorMessage(err));
    } finally {
      setScheduling(false);
    }
  };

  const getCandidateDisplayName = (app) =>
    app?.candidates?.full_name || app?.candidates?.users?.name || app?.candidates?.users?.email || "Candidate";

  return (
    <div>
      <PageHeader
        title="Applications Review"
        subtitle="Review AI scores, inspect interviewer feedback across all rounds, and make final hiring decisions."
      />
      <Alert type={alert.type} message={alert.message} onClose={() => setAlert({ ...alert, message: "" })} />

      {loading ? (
        <Spinner text="Loading applications..." />
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FiFileText}
          title="No applications received yet"
          description="Applications submitted to your open jobs will appear here."
        />
      ) : (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-violet-50/70 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Scores</th>
                  <th className="px-5 py-3.5">Feedback</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions & Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-violet-100/70">
                {applications.map((app) => {
                  const hasInterviews = (app.interviews?.length || 0) > 0;
                  const submittedCount = app.submitted_feedback_count || 0;
                  const pendingCount = app.pending_feedback_count || 0;

                  return (
                    <tr key={app.id} className="hover:bg-white/60">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-[#1e1b2e]">
                          {getCandidateDisplayName(app)}
                        </p>
                        <p className="text-xs text-[#64607d]">{app.candidates?.users?.email}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{formatDateTime(app.applied_at)}</p>
                      </td>
                      <td className="px-5 py-4 text-[#1e1b2e]">{app.jobs?.title}</td>
                      <td className="px-5 py-4 text-xs">
                        <div className="space-y-0.5">
                          <p>AI: <span className="font-semibold text-violet-700">{app.resume_score ?? "—"}</span></p>
                          <p>Int: <span className="font-semibold text-cyan-700">{app.interview_score ?? "—"}</span></p>
                          {app.overall_score != null && (
                            <p>Avg: <span className="font-semibold text-emerald-700">{app.overall_score}</span></p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        {!hasInterviews ? (
                          <span className="text-xs text-slate-400">No rounds yet</span>
                        ) : (
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap gap-1">
                              {submittedCount > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  {submittedCount} Submitted
                                </span>
                              )}
                              {pendingCount > 0 && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                                  {pendingCount} Pending
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => setFeedbackApp(app)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:underline"
                            >
                              <FiMessageSquare className="w-3.5 h-3.5" /> View Feedback
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Badge status={app.status} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            onClick={() => openScheduleModal(app)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-violet-100 text-violet-800 hover:bg-violet-200"
                          >
                            <FiCalendar className="w-3 h-3" /> Schedule
                          </button>
                          <button
                            disabled={updatingId === app.id}
                            onClick={() => handleStatus(app.id, "Shortlisted", "Moved to Next Round")}
                            className="px-2.5 py-1 rounded-lg text-xs font-medium bg-cyan-50 text-cyan-700 hover:bg-cyan-100 disabled:opacity-50"
                          >
                            Next Round
                          </button>
                          {app.status !== "Selected" && (
                            <button
                              disabled={updatingId === app.id}
                              onClick={() => handleStatus(app.id, "Selected", "Hired (Selected)")}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                            >
                              Hire
                            </button>
                          )}
                          {app.status !== "Rejected" && (
                            <button
                              disabled={updatingId === app.id}
                              onClick={() => handleStatus(app.id, "Rejected", "Rejected")}
                              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-50 text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Interview Modal */}
      <Modal
        open={Boolean(scheduleTarget)}
        onClose={() => setScheduleTarget(null)}
        title={`Schedule Interview — ${scheduleTarget ? getCandidateDisplayName(scheduleTarget) : ""}`}
      >
        <form onSubmit={handleSchedule} className="space-y-4">
          <Alert type="error" message={scheduleError} onClose={() => setScheduleError("")} />
          {interviewers.length === 0 && (
            <Alert type="error" message="No interviewers registered yet. Ask an interviewer to create an account first." />
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">Interviewer *</label>
            <select
              required
              className="input-field"
              value={scheduleForm.interviewer_id}
              onChange={(e) => setScheduleForm({ ...scheduleForm, interviewer_id: e.target.value })}
            >
              <option value="">Select interviewer...</option>
              {interviewers.map((iv) => (
                <option key={iv.id} value={iv.id}>
                  {iv.users?.name} ({iv.department || iv.users?.email})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Round *</label>
              <input required className="input-field" value={scheduleForm.round} onChange={(e) => setScheduleForm({ ...scheduleForm, round: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Interview Mode *</label>
              <select
                className="input-field"
                value={scheduleForm.interview_type}
                onChange={(e) => setScheduleForm({ ...scheduleForm, interview_type: e.target.value })}
              >
                <option value="Online">Online</option>
                <option value="Offline">Offline</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Date & Time *</label>
              <input type="datetime-local" required className="input-field" value={scheduleForm.scheduled_at} onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_at: e.target.value })} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Duration (min)</label>
              <input type="number" min="15" max="240" className="input-field" value={scheduleForm.duration_minutes} onChange={(e) => setScheduleForm({ ...scheduleForm, duration_minutes: e.target.value })} />
            </div>
          </div>
          {scheduleForm.interview_type === "Online" ? (
            <div>
              <label className="block text-xs font-semibold mb-1.5">Meeting Link *</label>
              <input
                type="url"
                required
                className="input-field"
                placeholder="https://meet.google.com/..."
                value={scheduleForm.meeting_link}
                onChange={(e) => setScheduleForm({ ...scheduleForm, meeting_link: e.target.value })}
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold mb-1.5">Office Location *</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="HQ Floor 3, Room A"
                value={scheduleForm.location}
                onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold mb-1.5">Notes</label>
            <textarea rows={2} className="input-field" value={scheduleForm.notes} onChange={(e) => setScheduleForm({ ...scheduleForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-violet-100">
            <button type="button" onClick={() => setScheduleTarget(null)} className="px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={scheduling || interviewers.length === 0} className="btn-primary px-5 py-2 text-sm">
              {scheduling ? "Scheduling..." : "Schedule & Send Invite"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Multi-Round Interview Feedback & Final Recruiter Decision Modal */}
      <Modal
        open={Boolean(feedbackApp)}
        onClose={() => setFeedbackApp(null)}
        title={`Interview Evaluations — ${feedbackApp ? getCandidateDisplayName(feedbackApp) : ""}`}
        maxWidth="max-w-2xl"
      >
        {feedbackApp && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-violet-50/70 border border-violet-100 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-bold text-[#1e1b2e]">{feedbackApp.jobs?.title}</p>
                <p className="text-xs text-[#64607d]">
                  {getCandidateDisplayName(feedbackApp)} · {feedbackApp.candidates?.users?.email}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Current Decision:</span>
                <Badge status={feedbackApp.status} />
              </div>
            </div>

            <div className="space-y-3">
              {(feedbackApp.interviews || []).map((iv) => (
                <div key={iv.id} className="p-4 rounded-xl bg-white border border-violet-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#1e1b2e]">{iv.round}</p>
                      <p className="text-xs text-[#64607d]">
                        Interviewer: {iv.interviewer_name || "Assigned Panel"} · {formatDateTime(iv.scheduled_at)}
                      </p>
                    </div>
                    <Badge status={iv.status} />
                  </div>

                  {iv.feedback?.length > 0 ? (
                    iv.feedback.map((fb) => (
                      <div key={fb.id} className="p-3.5 rounded-xl bg-emerald-50/40 border border-emerald-100 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-600">
                            Interviewer Recommendation ({fb.interviewers?.users?.name || iv.interviewer_name}):
                          </span>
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
                          <div className="text-sm text-[#1e1b2e] bg-white/80 rounded-lg p-3 border border-violet-100/60">
                            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold mb-1">Comments</p>
                            {fb.comments}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-amber-700 bg-amber-50/70 border border-amber-100 rounded-lg px-3 py-2">
                      Pending Feedback — The assigned interviewer has not submitted an evaluation for this round yet.
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-violet-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[#64607d]">
                Final Recruiter Decision (independent of interviewer recommendation):
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  disabled={updatingId === feedbackApp.id}
                  onClick={() => handleStatus(feedbackApp.id, "Shortlisted", "Moved to Next Round")}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200 hover:bg-cyan-100"
                >
                  Move to Next Round
                </button>
                <button
                  disabled={updatingId === feedbackApp.id}
                  onClick={() => handleStatus(feedbackApp.id, "Rejected", "Rejected")}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                >
                  Reject
                </button>
                <button
                  disabled={updatingId === feedbackApp.id}
                  onClick={() => handleStatus(feedbackApp.id, "Selected", "Hired (Selected)")}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  Hire Candidate
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
