const offerRepository = require("../repositories/offerRepository");
const applicationRepository = require("../repositories/applicationRepository");
const candidateRepository = require("../repositories/candidateRepository");
const jobRepository = require("../repositories/jobRepository");
const supabase = require("../config/supabase");
const { notifyUser } = require("./notificationService");
const { sendOfferEmail } = require("../utils/mailer");

const tryUpdateAppStatus = async (applicationId, targetStatus, fallbackStatus = null) => {
  try {
    return await applicationRepository.updateApplicationStatus(applicationId, targetStatus);
  } catch (error) {
    if (fallbackStatus && error?.message?.includes("applications_status_check")) {
      return await applicationRepository.updateApplicationStatus(applicationId, fallbackStatus);
    }
    throw error;
  }
};

const createAndSendOffer = async (recruiterId, payload) => {
  const { application_id, compensation, currency = "INR", joining_date, details, company_name } = payload;

  if (!application_id || !compensation || !String(compensation).trim()) {
    const err = new Error("application_id and compensation are required.");
    err.statusCode = 400;
    throw err;
  }

  const application = await applicationRepository.getApplicationById(application_id);
  if (!application) {
    const err = new Error("Application not found.");
    err.statusCode = 404;
    throw err;
  }

  const job = await jobRepository.getJobById(application.job_id);
  if (!job || job.recruiter_id !== recruiterId) {
    const err = new Error("You are not authorized to send an offer for this application.");
    err.statusCode = 403;
    throw err;
  }

  if (!["Selected", "Offer Sent", "Shortlisted"].includes(application.status)) {
    const err = new Error("You can only send an offer to a selected candidate.");
    err.statusCode = 400;
    throw err;
  }

  const { data: candidateRow } = await supabase
    .from("candidates")
    .select("id, user_id, full_name, users (id, name, email)")
    .eq("id", application.candidate_id)
    .maybeSingle();

  const effectiveCompany =
    (company_name && String(company_name).trim()) ||
    job.company_name ||
    job.department ||
    null;

  const offer = await offerRepository.createOffer({
    application_id: application.id,
    job_id: job.id,
    candidate_id: application.candidate_id,
    recruiter_id: recruiterId,
    company_name: effectiveCompany,
    compensation: String(compensation).trim(),
    currency: String(currency || "INR").trim(),
    joining_date: joining_date || null,
    details: details ? String(details).trim() : null,
    status: "Pending",
  });

  // Update application status to "Offer Sent" (falls back to "Selected" if migration constraint not yet widened)
  await tryUpdateAppStatus(application.id, "Offer Sent", "Selected");

  if (candidateRow?.user_id) {
    await notifyUser({
      user_id: candidateRow.user_id,
      type: "offer_received",
      title: `Offer received for ${job.title}`,
      message: `${effectiveCompany ? `${effectiveCompany} sent you` : "You received"} a formal offer (${currency} ${compensation}). Review and respond in your Offers page.`,
      link: "/candidate/offers",
      entity_id: offer.id,
    });

    await sendOfferEmail({
      candidateEmail: candidateRow.users?.email,
      candidateName: candidateRow.full_name || candidateRow.users?.name,
      jobTitle: job.title,
      companyName: effectiveCompany,
      compensation: String(compensation).trim(),
      currency,
      joiningDate: joining_date,
      details,
    });
  }

  return offer;
};

const getRecruiterOffers = async (recruiterId) => {
  return await offerRepository.getOffersByRecruiter(recruiterId);
};

const getCandidateOffers = async (userId) => {
  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) return { rows: [], migrationRequired: false };
  return await offerRepository.getOffersByCandidate(candidate.id);
};

const respondToOffer = async (offerId, userId, decision) => {
  if (!["Accepted", "Declined"].includes(decision)) {
    const err = new Error("Decision must be 'Accepted' or 'Declined'.");
    err.statusCode = 400;
    throw err;
  }

  const candidate = await candidateRepository.getCandidateProfileByUserId(userId);
  if (!candidate) {
    const err = new Error("Candidate profile not found.");
    err.statusCode = 404;
    throw err;
  }

  const offer = await offerRepository.getOfferById(offerId);
  if (!offer) {
    const err = new Error("Offer not found.");
    err.statusCode = 404;
    throw err;
  }

  if (offer.candidate_id !== candidate.id) {
    const err = new Error("You are not authorized to respond to this offer.");
    err.statusCode = 403;
    throw err;
  }

  if (offer.status !== "Pending") {
    const err = new Error(`This offer has already been ${offer.status.toLowerCase()}.`);
    err.statusCode = 400;
    throw err;
  }

  const updated = await offerRepository.updateOfferStatus(offerId, decision);

  const nextAppStatus = decision === "Accepted" ? "Offer Accepted" : "Offer Declined";
  await tryUpdateAppStatus(offer.application_id, nextAppStatus, decision === "Accepted" ? "Selected" : "Rejected");

  const candName = offer.candidates?.full_name || offer.candidates?.users?.name || "Candidate";
  const jobTitle = offer.jobs?.title || "Position";

  // Notify recruiter
  await notifyUser({
    user_id: offer.recruiter_id,
    type: decision === "Accepted" ? "offer_accepted" : "offer_declined",
    title: `Offer ${decision}: ${jobTitle}`,
    message: `${candName} has ${decision.toLowerCase()} the formal offer for ${jobTitle}.`,
    link: "/recruiter/offers",
    entity_id: offer.id,
  });

  // Notify candidate confirmation
  await notifyUser({
    user_id: userId,
    type: decision === "Accepted" ? "offer_accepted" : "offer_declined",
    title: `Offer ${decision}`,
    message: `You ${decision.toLowerCase()} the offer for ${jobTitle}${offer.company_name ? ` at ${offer.company_name}` : ""}.`,
    link: "/candidate/offers",
    entity_id: offer.id,
  });

  return updated;
};

module.exports = {
  createAndSendOffer,
  getRecruiterOffers,
  getCandidateOffers,
  respondToOffer,
};
