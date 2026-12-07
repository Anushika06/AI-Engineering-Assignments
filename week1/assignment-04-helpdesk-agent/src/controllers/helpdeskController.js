import { validateHelpdeskQuery } from '../validators/helpdeskValidator.js';
import { answerHelpdeskQuery } from '../services/helpdeskAgentService.js';

export async function handleHelpdeskQuery(req, res) {
  const input = validateHelpdeskQuery(req.body); // 400 before any model call
  const { text, toolsUsed, model, latencyMs } = await answerHelpdeskQuery(input);

  res.status(200).json({
    success: true,
    response: text,
    meta: { model, latencyMs, toolsUsed },
  });
}
