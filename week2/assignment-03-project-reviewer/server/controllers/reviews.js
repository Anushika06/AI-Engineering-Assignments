import Review, { MAX_FEEDBACK_LENGTH } from "../models/Review.js";
import Submission from "../models/Submission.js";
import { findByIdOrFail, requireText } from "../utils/validate.js";
import { HttpError } from "../utils/errors.js";

export async function approveReview(req, res) {
  const finalFeedback = requireText(req.body?.finalFeedback, "finalFeedback", MAX_FEEDBACK_LENGTH);
  const review = await findByIdOrFail(Review, req.params.id, "review");

  // Matching on status keeps two simultaneous approvals from both succeeding.
  const approved = await Review.findOneAndUpdate(
    { _id: review._id, status: "draft" },
    { finalFeedback, status: "approved", approvedAt: new Date() },
    { new: true }
  );
  if (!approved) {
    throw new HttpError(409, "This review has already been approved");
  }

  await Submission.updateOne({ _id: approved.submissionId }, { status: "reviewed" });
  res.json(approved);
}
