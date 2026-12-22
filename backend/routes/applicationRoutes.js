const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const applicationController = require("../controllers/applicationController");

// Candidate applies for a job
router.post(
  "/apply",
  authMiddleware,
  roleMiddleware("candidate"),
  applicationController.createApplication
);

// Logged-in candidate's applications
router.get(
  "/my",
  authMiddleware,
  roleMiddleware("candidate"),
  applicationController.getMyApplications
);

// Recruiter: all applications across their own jobs
router.get(
  "/recruiter/all",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  applicationController.getRecruiterApplications
);

// All applications for a specific job
router.get(
  "/job/:jobId",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  applicationController.getApplicationsByJob
);

// All applications of a candidate (ownership checked)
router.get(
  "/candidate/:candidateId",
  authMiddleware,
  roleMiddleware("candidate", "recruiter", "admin"),
  applicationController.getApplicationsByCandidate
);

// Get application by ID (ownership checked)
router.get(
  "/:id",
  authMiddleware,
  applicationController.getApplicationById
);

// Candidate updates own application
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("candidate"),
  applicationController.updateApplication
);

// Recruiter/Admin updates application status
router.patch(
  "/:id/status",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  applicationController.updateApplicationStatus
);

// Delete application (ownership checked)
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("candidate", "admin"),
  applicationController.deleteApplication
);

module.exports = router;
