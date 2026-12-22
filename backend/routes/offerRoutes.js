const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const offerController = require("../controllers/offerController");

router.post(
  "/",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  offerController.createOffer
);

router.get(
  "/recruiter",
  authMiddleware,
  roleMiddleware("recruiter", "admin"),
  offerController.getRecruiterOffers
);

router.get(
  "/candidate",
  authMiddleware,
  roleMiddleware("candidate"),
  offerController.getCandidateOffers
);

router.patch(
  "/:id/respond",
  authMiddleware,
  roleMiddleware("candidate"),
  offerController.respondToOffer
);

module.exports = router;
