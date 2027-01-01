import mongoose from "mongoose";

export const RUBRICS = ["conceptual", "coding"];

const schema = new mongoose.Schema(
  {
    profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    rubric: { type: String, enum: RUBRICS, default: "conceptual" },
    feedback: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("AnswerReview", schema);
