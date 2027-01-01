import InterviewProfile from "../models/InterviewProfile.js";
import AnswerReview from "../models/AnswerReview.js";
import { findByIdOrFail } from "../utils/validate.js";

export async function createProfile(req, res) {
  const { role, experienceLevel, topics } = req.body ?? {};
  const profile = await InterviewProfile.create({ role, experienceLevel, topics });
  res.status(201).json(profile);
}

export async function listProfiles(req, res) {
  res.json(await InterviewProfile.find().sort({ createdAt: -1 }));
}

export async function listReviews(req, res) {
  const profile = await findByIdOrFail(InterviewProfile, req.params.id, "profile");
  res.json(await AnswerReview.find({ profileId: profile._id }).sort({ createdAt: -1 }));
}
