import express from "express";
import cors from "cors";
import rubrics from "./routes/rubrics.js";
import submissions from "./routes/submissions.js";
import reviews from "./routes/reviews.js";
import { errorHandler } from "./utils/errors.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5175" }));
app.use(express.json({ limit: "200kb" }));

app.use("/api/rubrics", rubrics);
app.use("/api/submissions", submissions);
app.use("/api/reviews", reviews);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

export default app;
