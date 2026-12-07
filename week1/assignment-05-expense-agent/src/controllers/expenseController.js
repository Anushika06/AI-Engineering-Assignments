import { validateExpenseChat } from '../validators/expenseValidator.js';
import { chatAboutExpenses } from '../services/expenseAgentService.js';

export async function handleExpenseChat(req, res) {
  const input = validateExpenseChat(req.body); // 400 before any model call
  const { text, toolsUsed, model, latencyMs } = await chatAboutExpenses(input);

  res.status(200).json({
    success: true,
    response: text,
    meta: { model, latencyMs, toolsUsed },
  });
}
