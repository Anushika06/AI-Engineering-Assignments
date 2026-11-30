import { validateEvaluateRequest } from '../validators/interviewValidator.js';
import { evaluateAnswer } from '../services/evaluationService.js';

export async function handleEvaluate(req, res) {
  const input = validateEvaluateRequest(req.body); // 400 before any model call
  const { text, evaluation, model, latencyMs } = await evaluateAnswer(input);

  res.status(200).json({
    success: true,
    response: text,
    evaluation,
    meta: { model, latencyMs },
  });
}
