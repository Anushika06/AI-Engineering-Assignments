import { validateCareerInsights } from '../validators/careerValidator.js';
import { researchCareer } from '../services/careerAgentService.js';

export async function handleCareerInsights(req, res) {
  const input = validateCareerInsights(req.body); // 400 before any model or search call
  const { text, toolsUsed, model, latencyMs } = await researchCareer(input);

  res.status(200).json({
    success: true,
    response: text,
    meta: { model, latencyMs, toolsUsed },
  });
}
