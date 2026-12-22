const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const interviewerController = require("../controllers/interviewerController");

// Interviewer directory (for recruiters/admins)
router.get(
  "/",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  interviewerController.getAllInterviewers
);

// Logged-in interviewer's profile
router.get(
  "/profile",
  authMiddleware,
  roleMiddleware("interviewer"),
  interviewerController.getProfile
);

router.put(
  "/profile",
  authMiddleware,
  roleMiddleware("interviewer"),
  interviewerController.updateProfile
);

module.exports = router;
