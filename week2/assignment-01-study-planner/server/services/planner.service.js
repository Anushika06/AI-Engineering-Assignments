import { llm } from "./llm.service.js";
import { STUDY_PLANNER_SYSTEM_PROMPT, buildStudyPlannerPrompt } from "../prompts/PlanGenerationPrompt.js";

export async function generateStudyPlan(goal, days) {
  const result = await llm.invoke([
    { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
    { role: "user", content: buildStudyPlannerPrompt(goal, days) },
  ]);

  const generatedPlan = result.text?.trim();
  if (!generatedPlan) {
    throw new Error("AI returned an empty study plan");
  }
  return generatedPlan;
}
