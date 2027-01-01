import express from "express";
import cors from "cors";
import profiles from "./routes/profiles.js";
import practice from "./routes/practice.js";
import { errorHandler } from "./utils/errors.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5174" }));
app.use(express.json({ limit: "100kb" }));

app.use("/api/profiles", profiles);
app.use("/api/practice", practice);
app.use((req, res) => res.status(404).json({ error: "Route not found" }));
app.use(errorHandler);

export default app;
