const interviewService = require("../services/interviewService");

const sendError = (res, error, fallback = 400) => {
  const msg = error.message || "Request failed.";
  const status = msg.includes("not authorized")
    ? 403
    : msg.includes("not found")
      ? 404
      : msg.includes("conflict")
        ? 409
        : fallback;
  return res.status(status).json({ success: false, message: msg });
};

const scheduleInterview = async (req, res) => {
  try {
    const result = await interviewService.scheduleInterview(req.user.id, req.body);
    return res.status(201).json({
      success: true,
      message: "Interview scheduled successfully.",
      data: result.interview,
      email: result.email,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

const getRecruiterInterviews = async (req, res) => {
  try {
    const interviews = await interviewService.getRecruiterInterviews(req.user.id);
    return res.status(200).json({ success: true, count: interviews.length, data: interviews });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const getCandidateInterviews = async (req, res) => {
  try {
    const interviews = await interviewService.getCandidateInterviews(req.user.id);
    return res.status(200).json({ success: true, count: interviews.length, data: interviews });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const getInterviewerInterviews = async (req, res) => {
  try {
    const interviews = await interviewService.getInterviewerInterviews(req.user.id);
    return res.status(200).json({ success: true, count: interviews.length, data: interviews });
  } catch (error) {
    return sendError(res, error, 500);
  }
};

const rescheduleInterview = async (req, res) => {
  try {
    const interview = await interviewService.rescheduleInterview(
      req.params.id,
      req.user.id,
      req.body
    );
    return res.status(200).json({
      success: true,
      message: "Interview rescheduled successfully.",
      data: interview,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

const updateInterviewStatus = async (req, res) => {
  try {
    const interview = await interviewService.updateInterviewStatus(
      req.params.id,
      req.user,
      req.body.status
    );
    return res.status(200).json({
      success: true,
      message: "Interview status updated successfully.",
      data: interview,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

module.exports = {
  scheduleInterview,
  getRecruiterInterviews,
  getCandidateInterviews,
  getInterviewerInterviews,
  rescheduleInterview,
  updateInterviewStatus,
};
