import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5005;

try {
  await connectDB();
  app.listen(port, () => console.log("Tutor API on", port));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
