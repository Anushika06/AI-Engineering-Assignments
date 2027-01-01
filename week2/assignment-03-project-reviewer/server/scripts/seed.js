import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import Rubric from "../models/Rubric.js";
import { mockRubric } from "./mockRubric.js";

await connectDB();
const rubric = await Rubric.create(mockRubric);
console.log("Seeded rubric", rubric.id);
await mongoose.disconnect();
