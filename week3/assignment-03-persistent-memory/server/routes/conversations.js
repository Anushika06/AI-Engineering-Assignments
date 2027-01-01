import { Router } from "express";
import { listConversations, listMessages } from "../controllers/conversations.js";

const router = Router();
router.get("/", listConversations);
router.get("/:id/messages", listMessages);
export default router;
