import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";
import { generateStudyPlan } from "../services/planner.service.js";
import { countStudyDays, dayRangeError } from "../utils/studyDays.js";

const MAX_PLAN_LENGTH = StudyPlan.schema.path("generatedPlan").options.maxlength;

function isGoalId(value) {
  return typeof value === "string" && mongoose.isObjectIdOrHexString(value);
}

export async function previewPlan(req, res) {
  const { goalId } = req.body ?? {};
  if (!isGoalId(goalId)) {
    return res.status(400).json({ error: "A valid goal ID is required" });
  }

  const goal = await StudyGoal.findById(goalId);
  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }

  const days = countStudyDays(goal.deadline);
  const rangeError = dayRangeError(days);
  if (rangeError) {
    return res.status(400).json({ error: rangeError });
  }

  let generatedPlan;
  try {
    generatedPlan = await generateStudyPlan(goal, days);
  } catch (err) {
    console.error("LLM error:", err.name);
    return res.status(502).json({ error: "Failed to generate a study plan" });
  }

  res.json({
    goalId: goal.id,
    days,
    availableHours: days * goal.hoursPerDay,
    goalVersion: goal.updatedAt.toISOString(),
    previewId: randomUUID(),
    generatedPlan,
  });
}

export async function confirmPlan(req, res) {
  const { goalId, goalVersion, generatedPlan, previewId } = req.body ?? {};
  if (!isGoalId(goalId)) {
    return res.status(400).json({ error: "A valid goal ID is required" });
  }
  if (typeof goalVersion !== "string" || !goalVersion) {
    return res.status(400).json({ error: "goalVersion from the preview is required" });
  }
  if (typeof generatedPlan !== "string" || !generatedPlan.trim()) {
    return res.status(400).json({ error: "The plan text cannot be empty" });
  }
  if (generatedPlan.length > MAX_PLAN_LENGTH) {
    return res.status(400).json({ error: `The plan text cannot exceed ${MAX_PLAN_LENGTH} characters` });
  }
  if (previewId !== undefined && (typeof previewId !== "string" || previewId.length > 100)) {
    return res.status(400).json({ error: "Invalid previewId" });
  }

  const goal = await StudyGoal.findById(goalId);
  if (!goal) {
    return res.status(404).json({ error: "Study goal not found" });
  }
  if (goal.updatedAt.toISOString() !== goalVersion) {
    return res.status(409).json({ error: "The goal changed after this preview. Generate a new preview." });
  }

  const rangeError = dayRangeError(countStudyDays(goal.deadline));
  if (rangeError) {
    return res.status(400).json({ error: rangeError });
  }

  try {
    const plan = await StudyPlan.create({
      goalId: goal._id,
      title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
      generatedPlan,
      previewId,
      source: "ai",
      tasks: [],
    });
    res.status(201).json(plan);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: "This preview has already been saved" });
    }
    throw err;
  }
}
