import "dotenv/config";
import app from "./app.js";

const port = process.env.PORT || 5004;
app.listen(port, () => console.log(`Tutor API on ${port}, memory mode: ${process.env.MEMORY_MODE || "array"}`));
