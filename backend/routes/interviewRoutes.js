const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const interviewController = require("../controllers/interviewController");

// Recruiter schedules an interview
router.post(
  "/",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  interviewController.scheduleInterview
);

// Recruiter views all interviews they scheduled (with feedback)
router.get(
  "/recruiter",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  interviewController.getRecruiterInterviews
);

// Candidate views their own interviews
router.get(
  "/candidate",
  authMiddleware,
  roleMiddleware("candidate"),
  interviewController.getCandidateInterviews
);

// Interviewer views their assigned interviews
router.get(
  "/interviewer",
  authMiddleware,
  roleMiddleware("interviewer"),
  interviewController.getInterviewerInterviews
);

// Recruiter reschedules an interview
router.put(
  "/:id/reschedule",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  interviewController.rescheduleInterview
);

// Recruiter or assigned Interviewer updates interview status
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("recruiter", "interviewer", "admin"),
  interviewController.updateInterviewStatus
);

module.exports = router;
