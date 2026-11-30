import { validateSupportQuery } from '../validators/supportValidator.js';
import { answerSupportQuery } from '../services/supportService.js';

export async function handleSupportQuery(req, res) {
  const input = validateSupportQuery(req.body); // 400 before any model call
  const { text, model, latencyMs } = await answerSupportQuery(input);

  res.status(200).json({
    success: true,
    response: text,
    meta: { model, latencyMs },
  });
}
