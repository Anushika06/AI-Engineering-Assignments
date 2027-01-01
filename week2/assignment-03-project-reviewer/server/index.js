import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5003;

try {
  await connectDB();
  app.listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Database startup failed:", err.name);
  process.exit(1);
}
