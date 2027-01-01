import { llm } from "../services/llm.service.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { STUDY_ASSISTANT_SYSTEM_PROMPT } from "../prompts/ChatSystemPrompt.js";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function generatePlan(req, res) {
  const { goalId } = req.body ?? {};
  if (typeof goalId !== "string") {
    return res.status(400).json({ error: "A valid goal ID is required" });
  }

  const goal = await StudyGoal.findById(goalId);
  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const deadline = new Date(goal.deadline);
  deadline.setUTCHours(0, 0, 0, 0);
  const days = Math.round((deadline - today) / DAY_MS) + 1;

  if (days <= 0) {
    return res.status(400).json({ error: "Study goal deadline has already passed" });
  }
  if (days > 30) {
    return res.status(400).json({ error: "AI plans currently support up to 30 days" });
  }

  const generatedPlan = await generateStudyPlan(goal, days);
  const studyPlan = await StudyPlan.create({
    goalId: goal._id,
    title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
    generatedPlan,
    source: "ai",
    tasks: [],
  });
  res.status(201).json(studyPlan);
}

export async function chat(req, res) {
  const { prompt } = req.body ?? {};
  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({ error: "A valid prompt is required" });
  }

  let response;
  try {
    const result = await llm.invoke([
      { role: "system", content: STUDY_ASSISTANT_SYSTEM_PROMPT },
      { role: "user", content: prompt.trim() },
    ]);
    response = result.text?.trim();
  } catch (err) {
    console.error("LLM error:", err.name);
  }

  if (!response) {
    return res.status(502).json({ error: "Failed to generate AI response" });
  }
  res.json({ response });
}
