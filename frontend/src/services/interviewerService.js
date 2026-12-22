import api from "./api";

export const getInterviewerProfile = () => api.get("/interviewers/profile");
export const updateInterviewerProfile = (payload) =>
  api.put("/interviewers/profile", payload);

export const getAssignedInterviews = () => api.get("/interviews/interviewer");
export const updateInterviewStatus = (id, status) =>
  api.patch(`/interviews/${id}/status`, { status });

export const submitFeedback = (payload) => api.post("/feedback", payload);
export const getMyFeedback = () => api.get("/feedback/my");
