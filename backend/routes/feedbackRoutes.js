const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const feedbackController = require("../controllers/feedbackController");

// Interviewer submits or updates feedback for an assigned interview
router.post(
  "/",
  authMiddleware,
  roleMiddleware("interviewer"),
  feedbackController.submitFeedback
);

// Interviewer views their previously submitted feedback
router.get(
  "/my",
  authMiddleware,
  roleMiddleware("interviewer"),
  feedbackController.getMyFeedback
);

// Recruiter/Interviewer/Admin views feedback for a specific interview
router.get(
  "/interview/:interviewId",
  authMiddleware,
  roleMiddleware("recruiter", "interviewer", "admin"),
  feedbackController.getFeedbackForInterview
);

module.exports = router;
