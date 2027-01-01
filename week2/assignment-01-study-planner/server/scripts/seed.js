import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import StudyGoal from "../models/StudyGoal.js";

await connectDB();

const deadline = new Date();
deadline.setUTCDate(deadline.getUTCDate() + 4);
deadline.setUTCHours(0, 0, 0, 0);

const goal = await StudyGoal.create({
  subject: "React",
  topics: ["Hooks", "Routing", "Redux"],
  deadline,
  hoursPerDay: 1.5,
  proficiency: "Beginner",
});
console.log("Seeded goal", goal.id);
await mongoose.disconnect();
