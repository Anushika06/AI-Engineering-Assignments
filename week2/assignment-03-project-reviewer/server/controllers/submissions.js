import Rubric from "../models/Rubric.js";
import Submission from "../models/Submission.js";
import Review from "../models/Review.js";
import { draftReview } from "../services/review.service.js";
import { findByIdOrFail } from "../utils/validate.js";

export async function createSubmission(req, res) {
  const { rubricId, projectName, summary, codeExcerpt } = req.body ?? {};
  const rubric = await findByIdOrFail(Rubric, rubricId, "rubric");
  const submission = await Submission.create({ rubricId: rubric._id, projectName, summary, codeExcerpt });
  res.status(201).json(submission);
}

export async function listSubmissions(req, res) {
  res.json(await Submission.find().populate("rubricId", "title").sort({ createdAt: -1 }));
}

export async function createReview(req, res) {
  const submission = await findByIdOrFail(Submission, req.params.id, "submission");
  const rubric = await findByIdOrFail(Rubric, submission.rubricId.toString(), "rubric");

  const draftFeedback = await draftReview(rubric, submission);
  res.status(201).json(await Review.create({ submissionId: submission._id, draftFeedback }));
}

export async function listReviews(req, res) {
  const submission = await findByIdOrFail(Submission, req.params.id, "submission");
  res.json(await Review.find({ submissionId: submission._id }).sort({ createdAt: -1 }));
}
