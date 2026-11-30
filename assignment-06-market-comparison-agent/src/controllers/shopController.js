import { validateCompareRequest } from '../validators/shopValidator.js';
import { compareWithMarket } from '../services/shopAgentService.js';

export async function handleCompare(req, res) {
  const input = validateCompareRequest(req.body); // 400 before any model or search call
  const { text, toolsUsed, model, latencyMs } = await compareWithMarket(input);

  res.status(200).json({
    success: true,
    response: text,
    meta: { model, latencyMs, toolsUsed },
  });
}
