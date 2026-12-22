import api from "./api";

export const getCandidateProfile = () => api.get("/candidate/profile");
export const updateCandidateProfile = (payload) => api.put("/candidate/profile", payload);

export const uploadResume = (file) => {
  const formData = new FormData();
  formData.append("resume", file);
  return api.post("/candidate/resume", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getResumeUrl = () => api.get("/candidate/resume");

export const analyzeResume = () => api.post("/ai/analyze-resume");
export const getResumeAnalysis = () => api.get("/ai/analysis");

export const getOpenJobs = (params = {}) => api.get("/jobs/open", { params });
export const getJobById = (id) => api.get(`/jobs/${id}`);

export const applyForJob = (job_id) => api.post("/applications/apply", { job_id });
export const getMyApplications = () => api.get("/applications/my");
export const withdrawApplication = (id) =>
  api.put(`/applications/${id}`, { status: "Withdrawn" });

export const getCandidateInterviews = () => api.get("/interviews/candidate");
