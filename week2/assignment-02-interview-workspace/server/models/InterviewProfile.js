import mongoose from "mongoose";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const schema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 100 },
    experienceLevel: { type: String, enum: LEVELS, required: true },
    topics: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      validate: {
        validator: (topics) => topics.length > 0 && topics.length <= 10 && topics.every(Boolean),
        message: "Provide between 1 and 10 non-empty topics",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("InterviewProfile", schema);
