import api from "./api";

export const getAnalytics = () => api.get("/recruiter/analytics");
export const getCandidates = () => api.get("/recruiter/candidates");
export const getCandidateById = (id) => api.get(`/recruiter/candidate/${id}`);

export const getRecruiterJobs = () => api.get("/jobs");
export const createJob = (payload) => api.post("/jobs", payload);
export const updateJob = (id, payload) => api.put(`/jobs/${id}`, payload);
export const closeJob = (id) => api.delete(`/jobs/${id}`);

export const getRecruiterApplications = () => api.get("/applications/recruiter/all");
export const getApplicationsByJob = (jobId) => api.get(`/applications/job/${jobId}`);
export const updateApplicationStatus = (id, payload) =>
  api.patch(`/applications/${id}/status`, payload);

export const getInterviewers = () => api.get("/interviewers");

export const getRecruiterInterviews = () => api.get("/interviews/recruiter");
export const scheduleInterview = (payload) => api.post("/interviews", payload);
export const rescheduleInterview = (id, payload) =>
  api.put(`/interviews/${id}/reschedule`, payload);
export const updateInterviewStatus = (id, status) =>
  api.patch(`/interviews/${id}/status`, { status });

export const getFeedbackForInterview = (interviewId) =>
  api.get(`/feedback/interview/${interviewId}`);
