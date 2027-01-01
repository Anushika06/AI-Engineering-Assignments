import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "200kb" }));

app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
app.use("/api/goals", goals);
app.use("/api/plans", plans);
app.use("/api/ai", ai);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

app.use((err, req, res, next) => {
  if (err.name === "ValidationError" || err.name === "CastError" || err.status === 400) {
    return res.status(400).json({ error: err.message });
  }
  console.error(err.name, err.message);
  res.status(500).json({ error: "Server error" });
});

const port = process.env.PORT || 5001;

try {
  await connectDB();
  app.listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
