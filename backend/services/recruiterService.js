const recruiterRepository = require("../repositories/recruiterRepository");
const jobRepository = require("../repositories/jobRepository");
const applicationRepository = require("../repositories/applicationRepository");
const interviewRepository = require("../repositories/interviewRepository");
const interviewerRepository = require("../repositories/interviewerRepository");
const offerRepository = require("../repositories/offerRepository");

/**
 * Get All Candidates
 */
const getAllCandidates = async () => {
  const candidates = await recruiterRepository.getAllCandidates();

  return candidates.map((candidate) => ({
    id: candidate.id,
    full_name: candidate.full_name,
    college: candidate.college,
    degree: candidate.degree,
    branch: candidate.branch,
    graduation_year: candidate.graduation_year,
    skills: candidate.skills,
    status: candidate.status,
    email: candidate.users?.email || null,
    resume_score:
      candidate.resume_analysis?.[0]?.resume_score ?? null,
    recommended_role:
      candidate.resume_analysis?.[0]?.recommended_role ?? null,
  }));
};

/**
 * Get Candidate By ID
 */
const getCandidateById = async (candidateId) => {
  const candidate = await recruiterRepository.getCandidateById(candidateId);

  if (!candidate) {
    throw new Error("Candidate not found.");
  }

  return {
    id: candidate.id,
    full_name: candidate.full_name,
    phone: candidate.phone,
    college: candidate.college,
    degree: candidate.degree,
    branch: candidate.branch,
    graduation_year: candidate.graduation_year,
    experience: candidate.experience,
    skills: candidate.skills,
    status: candidate.status,

    user: {
      name: candidate.users?.name || null,
      email: candidate.users?.email || null,
    },

    analysis: candidate.resume_analysis?.[0] || null,
  };
};


const getAnalytics = async (recruiterId) => {
  const [jobs, applications, interviews, interviewers, candidates, offerRes] = await Promise.all([
    jobRepository.getAllJobsByRecruiter(recruiterId),
    applicationRepository.getApplicationsByRecruiter(recruiterId),
    interviewRepository.getInterviewsByRecruiter(recruiterId),
    interviewerRepository.getAllInterviewers(),
    recruiterRepository.getAllCandidates(),
    offerRepository.getOffersByRecruiter(recruiterId),
  ]);

  const offers = offerRes.rows || [];

  const statusCounts = applications.reduce((acc, app) => {
    const key = app.status || "Applied";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const interviewCounts = interviews.reduce((acc, iv) => {
    const key = iv.status || "Scheduled";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const upcomingInterviews = interviews.filter(
    (iv) =>
      ["Scheduled", "Rescheduled"].includes(iv.status) &&
      new Date(iv.scheduled_at).getTime() >= Date.now()
  ).length;

  const workloadMap = {};
  interviews.forEach((iv) => {
    if (!iv.interviewer_id) return;
    if (!workloadMap[iv.interviewer_id]) {
      workloadMap[iv.interviewer_id] = {
        id: iv.interviewer_id,
        name: iv.interviewer_name || "Interviewer",
        total: 0,
        completed: 0,
        upcoming: 0,
      };
    }
    workloadMap[iv.interviewer_id].total += 1;
    if (iv.status === "Completed") workloadMap[iv.interviewer_id].completed += 1;
    if (["Scheduled", "Rescheduled", "In Progress"].includes(iv.status)) {
      workloadMap[iv.interviewer_id].upcoming += 1;
    }
  });

  return {
    totalJobs: jobs.length,
    openJobs: jobs.filter((j) => j.status === "Open").length,
    totalCandidates: candidates.length,
    totalApplications: applications.length,
    shortlistedCount: statusCounts["Shortlisted"] || 0,
    selectedCount: statusCounts["Selected"] || 0,
    rejectedCount: statusCounts["Rejected"] || 0,
    interviewCompletedCount: statusCounts["Interview Completed"] || 0,
    hiredCount: (statusCounts["Hired"] || 0) + (statusCounts["Offer Accepted"] || 0),
    totalInterviews: interviews.length,
    upcomingInterviews,
    completedInterviews: interviewCounts["Completed"] || 0,
    totalInterviewers: interviewers.length,
    offersPending: offers.filter((o) => o.status === "Pending").length,
    offersAccepted: offers.filter((o) => o.status === "Accepted").length,
    offersDeclined: offers.filter((o) => o.status === "Declined").length,
    applicationsByStatus: statusCounts,
    interviewsByStatus: interviewCounts,
    interviewerWorkload: Object.values(workloadMap),
  };
};

module.exports = {
  getAllCandidates,
  getCandidateById,
  getAnalytics,
};