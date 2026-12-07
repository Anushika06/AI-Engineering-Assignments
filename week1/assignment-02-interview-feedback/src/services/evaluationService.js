import { createChatModel, requestSignal } from './llmClient.js';
import { env } from '../config/env.js';
import { UpstreamError } from '../middleware/errorHandler.js';
import { evaluationSchema } from '../validators/evaluationSchema.js';
import { evaluationPrompt, exampleVariables, renderEvaluationRequest } from './evaluationPrompt.js';
import { logger } from '../utils/logger.js';

const bullets = (items) => items.map((item) => `- ${item}`).join('\n');

/** Turn the structured evaluation into the readable `response` string. */
export function formatEvaluation(evaluation) {
  return [
    `Overall score: ${evaluation.overallScore}/10`,
    '',
    'Strengths:',
    bullets(evaluation.strengths),
    '',
    'Weaknesses:',
    bullets(evaluation.weaknesses),
    '',
    'Suggestions:',
    bullets(evaluation.suggestions),
    '',
    'Model answer:',
    evaluation.modelAnswer,
  ].join('\n');
}

export async function evaluateAnswer(input) {
  const startedAt = Date.now();

  // prompt (with one few-shot example) piped into a model that returns typed JSON
  const model = createChatModel({ temperature: 0.2 });
  const structured = model.withStructuredOutput(evaluationSchema, { name: 'interview_evaluation' });
  const chain = evaluationPrompt.pipe(structured);

  let raw;
  try {
    raw = await chain.invoke(
      { ...exampleVariables, request: renderEvaluationRequest(input) },
      { signal: requestSignal() }
    );
  } catch (err) {
    logger.error('Structured evaluation failed', { name: err?.name, message: String(err?.message).slice(0, 300) });
    throw new UpstreamError('The AI service failed to produce an evaluation. Please try again.', { cause: err });
  }

  // Re-check the shape so a malformed model output can never reach the client.
  const checked = evaluationSchema.safeParse(raw);
  if (!checked.success) {
    throw new UpstreamError('The AI service returned an incomplete evaluation. Please try again.');
  }
  const evaluation = { ...checked.data, overallScore: Math.round(checked.data.overallScore) };

  return {
    text: formatEvaluation(evaluation),
    evaluation,
    model: env.LLM_MODEL,
    latencyMs: Date.now() - startedAt,
  };
}
