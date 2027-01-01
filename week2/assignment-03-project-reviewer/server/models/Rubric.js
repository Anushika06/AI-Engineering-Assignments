import mongoose from "mongoose";

const criterionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const schema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    assignmentInstructions: { type: String, required: true, trim: true, maxlength: 5000 },
    criteria: {
      type: [criterionSchema],
      validate: {
        validator: (criteria) => criteria.length > 0 && criteria.length <= 10,
        message: "Provide between 1 and 10 criteria",
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Rubric", schema);
