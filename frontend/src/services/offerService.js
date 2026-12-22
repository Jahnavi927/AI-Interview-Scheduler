import api from "./api";

export const createOffer = (payload) => api.post("/offers", payload);
export const getRecruiterOffers = () => api.get("/offers/recruiter");
export const getCandidateOffers = () => api.get("/offers/candidate");
export const respondToOffer = (id, decision) =>
  api.patch(`/offers/${id}/respond`, { decision });
