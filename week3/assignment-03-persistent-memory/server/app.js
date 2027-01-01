import express from "express";
import tutor from "./routes/tutor.js";
import conversations from "./routes/conversations.js";
import { errorHandler } from "./utils/errors.js";

const app = express();
app.use(express.json({ limit: "100kb" }));
app.use("/api/tutor", tutor);
app.use("/api/conversations", conversations);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

export default app;
