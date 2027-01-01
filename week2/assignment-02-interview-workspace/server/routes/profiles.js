import { Router } from "express";
import { createProfile, listProfiles, listReviews } from "../controllers/profiles.js";

const router = Router();
router.route("/").get(listProfiles).post(createProfile);
router.get("/:id/reviews", listReviews);
export default router;
