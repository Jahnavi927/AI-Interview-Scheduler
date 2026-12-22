const feedbackService = require("../services/feedbackService");

const sendError = (res, error, fallback = 400) => {
  const msg = error.message || "Request failed.";
  const status = msg.includes("not authorized")
    ? 403
    : msg.includes("not found")
      ? 404
      : fallback;
  return res.status(status).json({ success: false, message: msg });
};

const submitFeedback = async (req, res) => {
  try {
    const feedback = await feedbackService.submitFeedback(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully.",
      data: feedback,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

const getMyFeedback = async (req, res) => {
  try {
    const list = await feedbackService.getMyFeedback(req.user.id);
    return res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const getFeedbackForInterview = async (req, res) => {
  try {
    const list = await feedbackService.getFeedbackForInterview(
      req.params.interviewId,
      req.user
    );
    return res.status(200).json({ success: true, count: list.length, data: list });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = {
  submitFeedback,
  getMyFeedback,
  getFeedbackForInterview,
};
