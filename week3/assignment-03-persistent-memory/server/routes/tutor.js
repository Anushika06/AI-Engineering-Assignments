import { Router } from "express";
import { chat, clear } from "../controllers/tutor.js";

const router = Router();
router.post("/chat", chat);
router.delete("/conversations/:id", clear);
export default router;
