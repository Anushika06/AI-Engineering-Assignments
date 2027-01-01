import mongoose from "mongoose";

export const MAX_FEEDBACK_LENGTH = 20000;

const schema = new mongoose.Schema(
  {
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
    draftFeedback: { type: String, required: true },
    finalFeedback: { type: String, maxlength: MAX_FEEDBACK_LENGTH },
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
    approvedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("Review", schema);
