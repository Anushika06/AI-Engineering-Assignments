import { askModel } from "./llm.service.js";
import { buildSystemPrompt, buildSubmissionPrompt } from "../prompts/reviewer.js";

export function draftReview(rubric, submission) {
  return askModel(buildSystemPrompt(rubric), buildSubmissionPrompt(submission));
}
