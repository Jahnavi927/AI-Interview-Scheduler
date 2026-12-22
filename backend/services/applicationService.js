const applicationRepository = require("../repositories/applicationRepository");
const candidateRepository = require("../repositories/candidateRepository");
const jobRepository = require("../repositories/jobRepository");
const aiRepository = require("../repositories/aiRepository");
const interviewRepository = require("../repositories/interviewRepository");
const feedbackRepository = require("../repositories/feedbackRepository");
const offerRepository = require("../repositories/offerRepository");
const supabase = require("../config/supabase");
const { notifyUser } = require("./notificationService");
const { sendHiringDecisionEmail } = require("../utils/mailer");

const VALID_STATUSES = [
  "Applied",
  "Under Review",
  "Shortlisted",
  "Interview Scheduled",
  "Interview Completed",
  "Selected",
  "Offer Sent",
  "Offer Accepted",
  "Offer Declined",
  "Hired",
  "Rejected",
  "Withdrawn",
];

/**
 * Candidate applies for a job (resolves candidate_id strictly from req.user.id)
 */
const createApplication = async (userId, payload) => {
  if (!payload.job_id) {
    throw new Error("job_id is required.");
  }

  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) {
    throw new Error("Candidate profile not found.");
  }

  const job = await jobRepository.getJobById(payload.job_id);
  if (!job) {
    throw new Error("Job not found.");
  }
  if (job.status !== "Open") {
    throw new Error("This job is no longer accepting applications.");
  }

  const existing = await applicationRepository.getApplicationByCandidateAndJob(
    candidate.id,
    job.id
  );
  if (existing) {
    throw new Error("You have already applied for this job.");
  }

  // Pull latest AI analysis if available to pre-populate score & recommendation
  const analysis = await aiRepository.getResumeAnalysis(candidate.id);

  const created = await applicationRepository.createApplication({
    candidate_id: candidate.id,
    job_id: job.id,
    status: "Applied",
    resume_url: candidate.resume_url || null,
    resume_score: analysis?.resume_score ?? null,
    ai_recommendation: analysis?.recommended_role ?? null,
    ai_summary: analysis?.summary ?? null,
    applied_at: new Date().toISOString(),
  });

  // Persistent notifications for candidate and recruiter
  const candName = candidate.full_name || "A candidate";
  await Promise.all([
    notifyUser({
      user_id: userId,
      type: "application_submitted",
      title: `Application submitted: ${job.title}`,
      message: `Your application for ${job.title} has been received by the recruitment team.`,
      link: "/candidate/applications",
      entity_id: created.id,
    }),
    notifyUser({
      user_id: job.recruiter_id,
      type: "new_application",
      title: `New application: ${job.title}`,
      message: `${candName} applied for ${job.title}.`,
      link: "/recruiter/applications",
      entity_id: created.id,
    }),
  ]);

  return created;
};

/**
 * Get Application By ID with ownership check
 */
const getApplicationById = async (applicationId, user) => {
  const application = await applicationRepository.getApplicationById(applicationId);
  if (!application) {
    throw new Error("Application not found.");
  }

  if (user.role === "candidate") {
    const candidate = await candidateRepository.getCandidateProfileByUserId(user.id);
    if (!candidate || application.candidate_id !== candidate.id) {
      throw new Error("You are not authorized to view this application.");
    }
  } else if (user.role === "recruiter") {
    const job = await jobRepository.getJobById(application.job_id);
    if (!job || job.recruiter_id !== user.id) {
      throw new Error("You are not authorized to view this application.");
    }
  }

  return application;
};

/**
 * Get logged-in candidate's own applications (enriched with interviews & offers)
 */
const getMyApplications = async (userId) => {
  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) {
    throw new Error("Candidate profile not found.");
  }

  const [applications, interviews, offerRes] = await Promise.all([
    applicationRepository.getApplicationsByCandidate(candidate.id),
    interviewRepository.getInterviewsByCandidate(candidate.id),
    offerRepository.getOffersByCandidate(candidate.id),
  ]);

  const ivByApp = {};
  interviews.forEach((iv) => {
    const s = iv.scheduled_at;
    const norm = {
      ...iv,
      scheduled_at: s && !/(Z|[+-]\d\d:\d\d)$/.test(String(s)) ? `${s}Z` : s,
    };
    if (!ivByApp[iv.application_id]) ivByApp[iv.application_id] = [];
    ivByApp[iv.application_id].push(norm);
  });

  const offerByApp = {};
  (offerRes.rows || []).forEach((o) => {
    if (!offerByApp[o.application_id]) offerByApp[o.application_id] = o;
  });

  return applications.map((app) => ({
    ...app,
    interviews: ivByApp[app.id] || [],
    offer: offerByApp[app.id] || null,
  }));
};

/**
 * Get Applications By Candidate ID (ownership checked)
 */
const getApplicationsByCandidate = async (candidateId, user) => {
  if (user.role === "candidate") {
    const candidate = await candidateRepository.getCandidateProfileByUserId(user.id);
    if (!candidate || candidate.id !== candidateId) {
      throw new Error("You are not authorized to view these applications.");
    }
  }
  return await applicationRepository.getApplicationsByCandidate(candidateId);
};

/**
 * Get Applications By Job (recruiter ownership checked)
 */
const getApplicationsByJob = async (jobId, user) => {
  const job = await jobRepository.getJobById(jobId);
  if (!job) {
    throw new Error("Job not found.");
  }
  if (user.role === "recruiter" && job.recruiter_id !== user.id) {
    throw new Error("You are not authorized to view applications for this job.");
  }
  return await applicationRepository.getApplicationsByJob(jobId);
};

/**
 * Get all applications across a recruiter's jobs (enriched with interviews & feedback)
 */
const getApplicationsByRecruiter = async (recruiterId) => {
  const [applications, interviews] = await Promise.all([
    applicationRepository.getApplicationsByRecruiter(recruiterId),
    interviewRepository.getInterviewsByRecruiter(recruiterId),
  ]);

  const interviewIds = interviews.map((iv) => iv.id);
  const feedbacks = await feedbackRepository.getFeedbackByInterviewIds(interviewIds);

  const feedbackByInterview = {};
  feedbacks.forEach((fb) => {
    if (!feedbackByInterview[fb.interview_id]) feedbackByInterview[fb.interview_id] = [];
    feedbackByInterview[fb.interview_id].push(fb);
  });

  const interviewsByApp = {};
  interviews.forEach((iv) => {
    const s = iv.scheduled_at;
    const normalizedIv = {
      ...iv,
      scheduled_at: s && !/(Z|[+-]\d\d:\d\d)$/.test(String(s)) ? `${s}Z` : s,
      feedback: feedbackByInterview[iv.id] || [],
    };
    if (!interviewsByApp[iv.application_id]) interviewsByApp[iv.application_id] = [];
    interviewsByApp[iv.application_id].push(normalizedIv);
  });

  return applications.map((app) => {
    const appInterviews = interviewsByApp[app.id] || [];
    const submittedFeedbackCount = appInterviews.filter((iv) => iv.feedback.length > 0).length;
    const pendingFeedbackCount = appInterviews.filter(
      (iv) => iv.feedback.length === 0 && iv.status !== "Cancelled"
    ).length;

    return {
      ...app,
      interviews: appInterviews,
      submitted_feedback_count: submittedFeedbackCount,
      pending_feedback_count: pendingFeedbackCount,
    };
  });
};

/**
 * Update Application (candidate can only update own resume_url or withdraw)
 */
const updateApplication = async (applicationId, userId, updateData) => {
  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  const application = await applicationRepository.getApplicationById(applicationId);

  if (!application) throw new Error("Application not found.");
  if (!candidate || application.candidate_id !== candidate.id) {
    throw new Error("You are not authorized to update this application.");
  }

  const allowed = {};
  if (updateData.resume_url !== undefined) allowed.resume_url = updateData.resume_url;
  if (updateData.status === "Withdrawn") allowed.status = "Withdrawn";

  return await applicationRepository.updateApplication(applicationId, allowed);
};

/**
 * Update Application Status (recruiter/admin)
 */
const updateApplicationStatus = async (applicationId, user, payload) => {
  const application = await applicationRepository.getApplicationById(applicationId);
  if (!application) throw new Error("Application not found.");

  if (user.role === "recruiter") {
    const job = await jobRepository.getJobById(application.job_id);
    if (!job || job.recruiter_id !== user.id) {
      throw new Error("You are not authorized to update this application.");
    }
  }

  if (!VALID_STATUSES.includes(payload.status)) {
    throw new Error("Invalid application status.");
  }

  const extra = {};
  if (payload.recruiter_notes !== undefined) extra.recruiter_notes = payload.recruiter_notes;
  if (payload.recruiter_rating !== undefined) extra.recruiter_rating = payload.recruiter_rating;

  const updated = await applicationRepository.updateApplicationStatus(
    applicationId,
    payload.status,
    extra
  );

  // Fire persistent notification + email for important hiring decisions
  try {
    const [jobRes, candRes] = await Promise.all([
      jobRepository.getJobById(application.job_id),
      supabase
        .from("candidates")
        .select("id, user_id, full_name, users (id, name, email)")
        .eq("id", application.candidate_id)
        .maybeSingle(),
    ]);
    const cand = candRes.data;
    const job = jobRes;
    const candName = cand?.full_name || cand?.users?.name || "Candidate";
    const companyName = job?.company_name || job?.department || null;

    if (cand?.user_id && ["Shortlisted", "Selected", "Rejected", "Hired"].includes(payload.status)) {
      const titleMap = {
        Shortlisted: `Shortlisted for ${job?.title || "a role"}`,
        Selected: `Congratulations! Selected for ${job?.title || "a role"}`,
        Hired: `You're hired for ${job?.title || "a role"}!`,
        Rejected: `Update on your ${job?.title || "role"} application`,
      };
      const msgMap = {
        Shortlisted: `Great news! You've been shortlisted / moved to the next round for ${job?.title || "this role"}.`,
        Selected: `Congratulations, ${candName}! You've been selected for ${job?.title || "this position"}${companyName ? ` at ${companyName}` : ""}. Your recruiter will contact you regarding next steps and offer details.`,
        Hired: `Welcome aboard! Your hiring process for ${job?.title || "this position"} is now complete.`,
        Rejected: `Thank you for your interest in ${job?.title || "this position"}. Unfortunately, the team will not be moving forward at this stage.`,
      };

      await notifyUser({
        user_id: cand.user_id,
        type: `application_${payload.status.toLowerCase()}`,
        title: titleMap[payload.status],
        message: msgMap[payload.status],
        link: "/candidate/applications",
        entity_id: application.id,
      });

      if (payload.status === "Selected" || payload.status === "Rejected") {
        await sendHiringDecisionEmail({
          candidateEmail: cand.users?.email,
          candidateName: candName,
          jobTitle: job?.title || "Position",
          companyName,
          decision: payload.status,
        });
      }
    }

    if (payload.status === "Selected" && user?.id) {
      await notifyUser({
        user_id: user.id,
        type: "candidate_selected",
        title: `Candidate selected: ${candName}`,
        message: `You selected ${candName} for ${job?.title || "this role"}. Ready to create and send a formal offer.`,
        link: "/recruiter/offers",
        entity_id: application.id,
      });
    }
  } catch (err) {
    console.warn("Post-decision notification warning:", err.message);
  }

  return updated;
};

/**
 * Delete / Withdraw Application
 */
const deleteApplication = async (applicationId, user) => {
  const application = await applicationRepository.getApplicationById(applicationId);
  if (!application) throw new Error("Application not found.");

  if (user.role === "candidate") {
    const candidate = await candidateRepository.getCandidateProfileByUserId(user.id);
    if (!candidate || application.candidate_id !== candidate.id) {
      throw new Error("You are not authorized to delete this application.");
    }
  }

  return await applicationRepository.deleteApplication(applicationId);
};

module.exports = {
  createApplication,
  getApplicationById,
  getMyApplications,
  getApplicationsByCandidate,
  getApplicationsByJob,
  getApplicationsByRecruiter,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
};
