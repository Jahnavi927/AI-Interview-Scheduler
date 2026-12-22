const aiService = require("../services/aiService");

/**
 * @desc Analyze Resume with Gemini AI
 * @route POST /api/ai/analyze-resume
 * @access Private (Candidate)
 */
const analyzeResume = async (req, res) => {
  try {
    const result = await aiService.analyzeResume(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Analyze Resume Error:", error.message);
    const status = error.statusCode || 500;

    return res.status(status).json({
      success: false,
      message: error.message || "Failed to analyze resume.",
    });
  }
};

/**
 * @desc Get Saved Resume Analysis
 * @route GET /api/ai/analysis
 * @access Private (Candidate)
 */
const getResumeAnalysis = async (req, res) => {
  try {
    const analysis = await aiService.getResumeAnalysis(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Resume analysis fetched successfully.",
      data: analysis,
    });
  } catch (error) {
    const status = error.statusCode || 404;

    return res.status(status).json({
      success: false,
      message: error.message || "Resume analysis not found.",
    });
  }
};

module.exports = {
  analyzeResume,
  getResumeAnalysis,
};
