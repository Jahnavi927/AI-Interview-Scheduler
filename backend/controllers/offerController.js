const offerService = require("../services/offerService");

const sendError = (res, error, fallback = 400) => {
  const status = error.statusCode || fallback;
  return res.status(status).json({
    success: false,
    message: error.message || "Request failed.",
  });
};

const createOffer = async (req, res) => {
  try {
    const offer = await offerService.createAndSendOffer(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: "Offer sent successfully.",
      data: offer,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

const getRecruiterOffers = async (req, res) => {
  try {
    const result = await offerService.getRecruiterOffers(req.user.id);
    return res.status(200).json({
      success: true,
      data: result.rows,
      migrationRequired: result.migrationRequired,
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const getCandidateOffers = async (req, res) => {
  try {
    const result = await offerService.getCandidateOffers(req.user.id);
    return res.status(200).json({
      success: true,
      data: result.rows,
      migrationRequired: result.migrationRequired,
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const respondToOffer = async (req, res) => {
  try {
    const updated = await offerService.respondToOffer(
      req.params.id,
      req.user.id,
      req.body.decision
    );
    return res.status(200).json({
      success: true,
      message: `Offer ${req.body.decision.toLowerCase()} successfully.`,
      data: updated,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = {
  createOffer,
  getRecruiterOffers,
  getCandidateOffers,
  respondToOffer,
};
