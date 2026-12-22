const interviewerService = require("../services/interviewerService");

const getProfile = async (req, res) => {
  try {
    const profile = await interviewerService.getOrCreateInterviewerProfile(req.user.id);
    return res.status(200).json({ success: true, data: profile });
  } catch (error) {
    console.error("Get Interviewer Profile Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const profile = await interviewerService.updateInterviewerProfile(req.user.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Interviewer profile updated successfully.",
      data: profile,
    });
  } catch (error) {
    console.error("Update Interviewer Profile Error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

const getAllInterviewers = async (req, res) => {
  try {
    const interviewers = await interviewerService.getAllInterviewers();
    return res.status(200).json({
      success: true,
      count: interviewers.length,
      data: interviewers,
    });
  } catch (error) {
    console.error("Get Interviewers Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllInterviewers,
};
