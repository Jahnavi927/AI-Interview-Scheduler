const interviewRepository = require("../repositories/interviewRepository");
const applicationRepository = require("../repositories/applicationRepository");
const candidateRepository = require("../repositories/candidateRepository");
const interviewerRepository = require("../repositories/interviewerRepository");
const jobRepository = require("../repositories/jobRepository");
const feedbackRepository = require("../repositories/feedbackRepository");
const { sendInterviewInvitation } = require("../utils/mailer");
const { notifyUser } = require("./notificationService");
const supabase = require("../config/supabase");

const VALID_STATUSES = [
  "Scheduled",
  "Rescheduled",
  "In Progress",
  "Completed",
  "Cancelled",
  "No Show",
];

// Matches PostgreSQL check constraint `chk_interview_mode`
// Online requires meeting_link; Offline requires location
const normalizeInterviewMode = (rawType) => {
  const val = String(rawType || "").trim().toLowerCase();
  if (["online", "video", "virtual", "remote", "phone"].includes(val)) return "Online";
  if (["offline", "in-person", "in person", "on-site", "onsite"].includes(val)) return "Offline";
  return null;
};

const validateModeFields = (interviewType, meetingLink, location) => {
  const mode = normalizeInterviewMode(interviewType);
  if (!mode) {
    throw new Error("Invalid interview_type. Must be 'Online' or 'Offline'.");
  }
  const cleanLink = meetingLink ? String(meetingLink).trim() : null;
  const cleanLocation = location ? String(location).trim() : null;

  if (mode === "Online" && !cleanLink) {
    throw new Error("A meeting link is required for Online interviews.");
  }
  if (mode === "Offline" && !cleanLocation) {
    throw new Error("A physical location is required for Offline interviews.");
  }

  return {
    interview_type: mode,
    meeting_link: cleanLink,
    location: cleanLocation,
  };
};

const parseDbTimestamp = (val) => {
  if (!val) return NaN;
  const s = String(val);
  return new Date(/(Z|[+-]\d\d:\d\d)$/.test(s) ? s : `${s}Z`).getTime();
};

const normalizeInterviewRow = (row) => {
  if (!row) return row;
  const s = row.scheduled_at;
  return {
    ...row,
    candidate_name: row.candidate_name || row.candidate_email || "Candidate",
    scheduled_at:
      s && !/(Z|[+-]\d\d:\d\d)$/.test(String(s)) ? `${s}Z` : s,
  };
};

const hasTimeConflict = (existingList, startIso, durationMinutes) => {
  const newStart = parseDbTimestamp(startIso);
  const newEnd = newStart + Number(durationMinutes) * 60 * 1000;

  return existingList.some((item) => {
    const existingStart = parseDbTimestamp(item.scheduled_at);
    const existingEnd = existingStart + Number(item.duration_minutes || 60) * 60 * 1000;
    return newStart < existingEnd && newEnd > existingStart;
  });
};

const scheduleInterview = async (recruiterId, payload) => {
  const {
    application_id,
    interviewer_id,
    round,
    interview_type,
    scheduled_at,
    duration_minutes,
    meeting_link,
    location,
    notes,
  } = payload;

  if (!application_id || !interviewer_id || !round || !interview_type || !scheduled_at) {
    throw new Error("application_id, interviewer_id, round, interview_type and scheduled_at are required.");
  }

  const modeFields = validateModeFields(interview_type, meeting_link, location);

  const duration = Number(duration_minutes) || 60;
  if (duration < 15 || duration > 480) {
    throw new Error("duration_minutes must be between 15 and 480.");
  }

  const scheduledDate = new Date(scheduled_at);
  if (Number.isNaN(scheduledDate.getTime())) {
    throw new Error("Invalid scheduled_at date/time.");
  }

  const application = await applicationRepository.getApplicationById(application_id);
  if (!application) throw new Error("Application not found.");

  const job = await jobRepository.getJobById(application.job_id);
  if (!job || job.recruiter_id !== recruiterId) {
    throw new Error("You are not authorized to schedule an interview for this application.");
  }

  // Strictly match interviewers.id (NOT users.id)
  let interviewer = await interviewerRepository.getInterviewerById(interviewer_id);
  if (!interviewer) {
    throw new Error("Selected interviewer profile not found.");
  }

  // Conflict checks for both interviewer and candidate
  const interviewerSchedule = await interviewRepository.getActiveInterviewsByInterviewer(interviewer.id);
  if (hasTimeConflict(interviewerSchedule, scheduledDate.toISOString(), duration)) {
    throw new Error("Scheduling conflict: This interviewer already has an interview at that time.");
  }

  const candidateSchedule = await interviewRepository.getActiveInterviewsByCandidate(application.candidate_id);
  if (hasTimeConflict(candidateSchedule, scheduledDate.toISOString(), duration)) {
    throw new Error("Scheduling conflict: This candidate already has an interview at that time.");
  }

  const created = await interviewRepository.createInterview({
    application_id,
    recruiter_id: recruiterId,
    interviewer_id: interviewer.id,
    round: String(round).trim(),
    interview_type: modeFields.interview_type,
    scheduled_at: scheduledDate.toISOString(),
    duration_minutes: duration,
    meeting_link: modeFields.meeting_link,
    location: modeFields.location,
    notes: notes ? String(notes).trim() : null,
    status: "Scheduled",
  });

  // Automatically reflect status on the application
  await applicationRepository.updateApplicationStatus(application_id, "Interview Scheduled");

  const details = await interviewRepository.getInterviewDetailsById(created.id);

  // Persistent notifications to Candidate & Interviewer
  const { data: candRow } = await supabase
    .from("candidates")
    .select("user_id")
    .eq("id", application.candidate_id)
    .maybeSingle();

  await Promise.all([
    candRow?.user_id
      ? notifyUser({
          user_id: candRow.user_id,
          type: "interview_scheduled",
          title: `Interview scheduled: ${job.title}`,
          message: `Your ${String(round).trim()} (${modeFields.interview_type}) interview has been scheduled.`,
          link: "/candidate/interviews",
          entity_id: created.id,
        })
      : null,
    interviewer?.user_id
      ? notifyUser({
          user_id: interviewer.user_id,
          type: "interview_assigned",
          title: `New interview assignment: ${job.title}`,
          message: `You are assigned to conduct ${String(round).trim()} for ${details?.candidate_name || "a candidate"}.`,
          link: "/interviewer/interviews",
          entity_id: created.id,
        })
      : null,
  ]);

  // Send automated email invitations (non-blocking failure if SMTP not set)
  const emailResult = await sendInterviewInvitation({
    candidateEmail: details?.candidate_email,
    candidateName: details?.candidate_name,
    interviewerEmail: details?.interviewer_email,
    interviewerName: details?.interviewer_name,
    jobTitle: details?.job_title || job.title,
    round: String(round).trim(),
    interviewType: modeFields.interview_type,
    scheduledAt: scheduledDate.toISOString(),
    durationMinutes: duration,
    meetingLink: modeFields.meeting_link,
    location: modeFields.location,
    notes: notes ? String(notes).trim() : null,
  });

  return { interview: normalizeInterviewRow(details || created), email: emailResult };
};

const getRecruiterInterviews = async (recruiterId) => {
  const interviews = await interviewRepository.getInterviewsByRecruiter(recruiterId);
  const ids = interviews.map((i) => i.id);
  const feedbacks = await feedbackRepository.getFeedbackByInterviewIds(ids);

  const feedbackMap = {};
  feedbacks.forEach((fb) => {
    if (!feedbackMap[fb.interview_id]) feedbackMap[fb.interview_id] = [];
    feedbackMap[fb.interview_id].push(fb);
  });

  return interviews.map((iv) => ({
    ...normalizeInterviewRow(iv),
    feedback: feedbackMap[iv.id] || [],
  }));
};

const getCandidateInterviews = async (userId) => {
  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) throw new Error("Candidate profile not found.");
  const rows = await interviewRepository.getInterviewsByCandidate(candidate.id);
  return rows.map(normalizeInterviewRow);
};

const getInterviewerInterviews = async (userId) => {
  const interviewer = await interviewerRepository.getInterviewerByUserId(userId);
  if (!interviewer) return [];
  const interviews = await interviewRepository.getInterviewsByInterviewer(interviewer.id);
  const ids = interviews.map((i) => i.id);
  const feedbacks = await feedbackRepository.getFeedbackByInterviewIds(ids);

  const feedbackMap = {};
  feedbacks.forEach((fb) => {
    if (fb.interviewer_id === interviewer.id) {
      feedbackMap[fb.interview_id] = fb;
    }
  });

  return interviews.map((iv) => ({
    ...normalizeInterviewRow(iv),
    my_feedback: feedbackMap[iv.id] || null,
  }));
};

const rescheduleInterview = async (interviewId, recruiterId, payload) => {
  const interview = await interviewRepository.getInterviewById(interviewId);
  if (!interview) throw new Error("Interview not found.");
  if (interview.recruiter_id !== recruiterId) {
    throw new Error("You are not authorized to reschedule this interview.");
  }

  const newScheduledAt = payload.scheduled_at;
  const newDuration = Number(payload.duration_minutes) || interview.duration_minutes || 60;
  const newInterviewerId = payload.interviewer_id || interview.interviewer_id;

  if (!newScheduledAt) throw new Error("scheduled_at is required.");
  const scheduledDate = new Date(newScheduledAt);
  if (Number.isNaN(scheduledDate.getTime())) throw new Error("Invalid scheduled_at date/time.");

  const modeFields = validateModeFields(
    payload.interview_type || interview.interview_type,
    payload.meeting_link !== undefined ? payload.meeting_link : interview.meeting_link,
    payload.location !== undefined ? payload.location : interview.location
  );

  const interviewerSchedule = await interviewRepository.getActiveInterviewsByInterviewer(
    newInterviewerId,
    interviewId
  );
  if (hasTimeConflict(interviewerSchedule, scheduledDate.toISOString(), newDuration)) {
    throw new Error("Scheduling conflict: Interviewer is busy at the selected time.");
  }

  const application = await applicationRepository.getApplicationById(interview.application_id);
  if (application) {
    const candidateSchedule = await interviewRepository.getActiveInterviewsByCandidate(
      application.candidate_id,
      interviewId
    );
    if (hasTimeConflict(candidateSchedule, scheduledDate.toISOString(), newDuration)) {
      throw new Error("Scheduling conflict: Candidate is busy at the selected time.");
    }
  }

  await interviewRepository.updateInterview(interviewId, {
    interviewer_id: newInterviewerId,
    interview_type: modeFields.interview_type,
    scheduled_at: scheduledDate.toISOString(),
    duration_minutes: newDuration,
    meeting_link: modeFields.meeting_link,
    location: modeFields.location,
    notes: payload.notes !== undefined ? payload.notes : interview.notes,
    status: "Rescheduled",
  });

  const details = await interviewRepository.getInterviewDetailsById(interviewId);
  await sendInterviewInvitation({
    candidateEmail: details?.candidate_email,
    candidateName: details?.candidate_name,
    interviewerEmail: details?.interviewer_email,
    interviewerName: details?.interviewer_name,
    jobTitle: details?.job_title || "Interview",
    round: details?.round || interview.round,
    interviewType: modeFields.interview_type,
    scheduledAt: scheduledDate.toISOString(),
    durationMinutes: newDuration,
    meetingLink: modeFields.meeting_link,
    location: modeFields.location,
    notes: details?.notes,
    isReschedule: true,
  });

  return normalizeInterviewRow(details);
};

const updateInterviewStatus = async (interviewId, user, status) => {
  if (!VALID_STATUSES.includes(status)) {
    throw new Error("Invalid interview status.");
  }

  const interview = await interviewRepository.getInterviewById(interviewId);
  if (!interview) throw new Error("Interview not found.");

  if (user.role === "recruiter") {
    if (interview.recruiter_id !== user.id) {
      throw new Error("You are not authorized to update this interview.");
    }
  } else if (user.role === "interviewer") {
    const interviewer = await interviewerRepository.getInterviewerByUserId(user.id);
    if (!interviewer || interview.interviewer_id !== interviewer.id) {
      throw new Error("You are not authorized to update this interview.");
    }
  } else if (user.role !== "admin") {
    throw new Error("You are not authorized to update this interview.");
  }

  await interviewRepository.updateInterview(interviewId, { status });
  const updated = await interviewRepository.getInterviewDetailsById(interviewId);
  return normalizeInterviewRow(updated);
};

module.exports = {
  scheduleInterview,
  getRecruiterInterviews,
  getCandidateInterviews,
  getInterviewerInterviews,
  rescheduleInterview,
  updateInterviewStatus,
};
