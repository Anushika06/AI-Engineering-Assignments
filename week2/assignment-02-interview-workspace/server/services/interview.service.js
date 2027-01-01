import { askModel } from "./llm.service.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt } from "../prompts/interviewer.js";
import { evaluatorSystemPrompt, buildEvaluationPrompt } from "../prompts/evaluator.js";

export function generateQuestions(profile, questionCount) {
  return askModel(INTERVIEWER_SYSTEM_PROMPT, buildQuestionPrompt(profile, questionCount));
}

export function evaluateAnswer(profile, question, answer, rubric) {
  return askModel(evaluatorSystemPrompt(rubric), buildEvaluationPrompt(profile, question, answer));
}
