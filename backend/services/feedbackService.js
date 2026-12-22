const feedbackRepository = require("../repositories/feedbackRepository");
const interviewRepository = require("../repositories/interviewRepository");
const interviewerRepository = require("../repositories/interviewerRepository");
const applicationRepository = require("../repositories/applicationRepository");
const { notifyUser } = require("./notificationService");

const VALID_RECOMMENDATIONS = [
  "Hire",
  "Hold",
  "Reject",
];

const validateScore = (value, field) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 1 || num > 10) {
    throw new Error(`${field} must be between 1 and 10.`);
  }
  return Math.round(num);
};

const submitFeedback = async (userId, payload) => {
  const interviewer = await interviewerRepository.getInterviewerByUserId(userId);
  if (!interviewer) throw new Error("Interviewer profile not found.");

  const { interview_id, technical_score, communication_score, problem_solving_score, recommendation, comments } = payload;
  if (!interview_id) throw new Error("interview_id is required.");

  const interview = await interviewRepository.getInterviewById(interview_id);
  if (!interview) throw new Error("Interview not found.");
  if (interview.interviewer_id !== interviewer.id) {
    throw new Error("You are not authorized to submit feedback for this interview.");
  }

  const tech = validateScore(technical_score, "technical_score");
  const comm = validateScore(communication_score, "communication_score");
  const prob = validateScore(problem_solving_score, "problem_solving_score");
  const avgScore10 = Math.round(((tech + comm + prob) / 3) * 10) / 10;
  // Database check constraint `feedback_rating_check` requires rating in 1..5
  const rating5 = Math.max(1, Math.min(5, Math.round(avgScore10 / 2)));

  if (recommendation && !VALID_RECOMMENDATIONS.includes(recommendation)) {
    throw new Error("Invalid hiring recommendation.");
  }

  const existing = await feedbackRepository.getFeedbackByInterviewAndInterviewer(
    interview_id,
    interviewer.id
  );

  const record = {
    interview_id,
    interviewer_id: interviewer.id,
    technical_score: tech,
    communication_score: comm,
    problem_solving_score: prob,
    rating: rating5,
    recommendation: recommendation || "Hold",
    comments: comments || null,
  };

  const saved = existing
    ? await feedbackRepository.updateFeedback(existing.id, record)
    : await feedbackRepository.createFeedback(record);

  // Sync interview score onto application (scaled 0-100)
  const application = await applicationRepository.getApplicationById(interview.application_id);
  if (application) {
    const interviewScore100 = Math.round(avgScore10 * 10);
    const overallScore =
      application.resume_score != null
        ? Math.round((Number(application.resume_score) + interviewScore100) / 2)
        : interviewScore100;

    await applicationRepository.updateApplication(application.id, {
      interview_score: interviewScore100,
      overall_score: overallScore,
    });
  }

  // Mark interview completed if it was still scheduled/in progress
  if (["Scheduled", "Rescheduled", "In Progress"].includes(interview.status)) {
    await interviewRepository.updateInterview(interview_id, { status: "Completed" });
  }

  // Update application status to "Interview Completed" if currently "Interview Scheduled"
  if (application && application.status === "Interview Scheduled") {
    await applicationRepository.updateApplicationStatus(application.id, "Interview Completed");
  }

  // Notify recruiter that evaluation feedback has been submitted
  await notifyUser({
    user_id: interview.recruiter_id,
    type: "feedback_submitted",
    title: `Feedback submitted: ${interview.round}`,
    message: `An interviewer submitted an evaluation (Recommendation: ${record.recommendation}, Rating: ${record.rating}/5).`,
    link: "/recruiter/applications",
    entity_id: interview.id,
  });

  return saved;
};

const getMyFeedback = async (userId) => {
  const interviewer = await interviewerRepository.getInterviewerByUserId(userId);
  if (!interviewer) return [];
  const feedbacks = await feedbackRepository.getFeedbackByInterviewer(interviewer.id);
  const interviews = await interviewRepository.getInterviewsByInterviewer(interviewer.id);
  const ivMap = {};
  interviews.forEach((iv) => {
    ivMap[iv.id] = iv;
  });

  return feedbacks.map((fb) => ({
    ...fb,
    interview: ivMap[fb.interview_id] || null,
  }));
};

const getFeedbackForInterview = async (interviewId, user) => {
  const interview = await interviewRepository.getInterviewById(interviewId);
  if (!interview) throw new Error("Interview not found.");

  if (user.role === "recruiter" && interview.recruiter_id !== user.id) {
    throw new Error("You are not authorized to view feedback for this interview.");
  }
  if (user.role === "interviewer") {
    const interviewer = await interviewerRepository.getInterviewerByUserId(user.id);
    if (!interviewer || interview.interviewer_id !== interviewer.id) {
      throw new Error("You are not authorized to view feedback for this interview.");
    }
  }

  return await feedbackRepository.getFeedbackByInterviewId(interviewId);
};

module.exports = {
  submitFeedback,
  getMyFeedback,
  getFeedbackForInterview,
};
