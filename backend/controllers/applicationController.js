const applicationService = require("../services/applicationService");

const sendError = (res, error, fallback = 400) => {
  const msg = error.message || "Request failed.";
  const status = msg.includes("not authorized")
    ? 403
    : msg.includes("not found")
      ? 404
      : fallback;
  return res.status(status).json({ success: false, message: msg });
};

const createApplication = async (req, res) => {
  try {
    const application = await applicationService.createApplication(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      data: application,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await applicationService.getMyApplications(req.user.id);
    res.status(200).json({
      success: true,
      message: "Applications fetched successfully.",
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getRecruiterApplications = async (req, res) => {
  try {
    const applications = await applicationService.getApplicationsByRecruiter(req.user.id);
    res.status(200).json({
      success: true,
      message: "Applications fetched successfully.",
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    sendError(res, error, 500);
  }
};

const getApplicationById = async (req, res) => {
  try {
    const application = await applicationService.getApplicationById(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Application fetched successfully.",
      data: application,
    });
  } catch (error) {
    sendError(res, error, 404);
  }
};

const getApplicationsByCandidate = async (req, res) => {
  try {
    const applications = await applicationService.getApplicationsByCandidate(
      req.params.candidateId,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Applications fetched successfully.",
      data: applications,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const getApplicationsByJob = async (req, res) => {
  try {
    const applications = await applicationService.getApplicationsByJob(
      req.params.jobId,
      req.user
    );
    res.status(200).json({
      success: true,
      message: "Applications fetched successfully.",
      data: applications,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateApplication = async (req, res) => {
  try {
    const application = await applicationService.updateApplication(
      req.params.id,
      req.user.id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Application updated successfully.",
      data: application,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const application = await applicationService.updateApplicationStatus(
      req.params.id,
      req.user,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      data: application,
    });
  } catch (error) {
    sendError(res, error);
  }
};

const deleteApplication = async (req, res) => {
  try {
    await applicationService.deleteApplication(req.params.id, req.user);
    res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
    });
  } catch (error) {
    sendError(res, error);
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getRecruiterApplications,
  getApplicationById,
  getApplicationsByCandidate,
  getApplicationsByJob,
  updateApplication,
  updateApplicationStatus,
  deleteApplication,
};
