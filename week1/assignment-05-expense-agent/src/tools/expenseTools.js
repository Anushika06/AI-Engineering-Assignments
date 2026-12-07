import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { CATEGORIES, RATES_AS_OF, budgets, inrPerUnit, transactions } from '../data/ledger.js';
import { monthOf, round2, sumRupees } from './money.js';

// Every number the assistant reports is computed here, never by the model.

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD')
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Not a real calendar date');

const categoryEnum = z.enum(CATEGORIES);
const currencyCodes = Object.keys(inrPerUnit);

// ---------------------------------------------------------------- list_transactions

export function listTransactions({ category, fromDate, toDate }) {
  if (fromDate && toDate && fromDate > toDate) {
    return { error: 'fromDate must not be later than toDate.' };
  }
  const matches = transactions
    .filter((tx) => (category ? tx.category === category : true))
    .filter((tx) => (fromDate ? tx.date >= fromDate : true))
    .filter((tx) => (toDate ? tx.date <= toDate : true))
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    filters: { category: category ?? 'any', fromDate: fromDate ?? 'any', toDate: toDate ?? 'any' },
    count: matches.length,
    totalINR: sumRupees(matches.map((tx) => tx.amount)),
    transactions: matches,
  };
}

export const listTransactionsTool = tool(async (input) => JSON.stringify(listTransactions(input)), {
  name: 'list_transactions',
  description:
    'List the user\'s transactions, optionally filtered by category and/or an inclusive date range (YYYY-MM-DD). ' +
    'Returns each transaction plus the count and total in INR. The data covers September to November 2026.',
  schema: z.object({
    category: categoryEnum.optional().describe('Only include this spending category.'),
    fromDate: isoDate.optional().describe('Earliest date to include, YYYY-MM-DD.'),
    toDate: isoDate.optional().describe('Latest date to include, YYYY-MM-DD.'),
  }),
});

// ---------------------------------------------------------------- summarize_spending

export function summarizeSpending({ groupBy }) {
  const groups = new Map();
  for (const tx of transactions) {
    const key = groupBy === 'category' ? tx.category : monthOf(tx.date);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(tx.amount);
  }

  const grandTotalINR = sumRupees(transactions.map((tx) => tx.amount));
  const rows = [...groups.entries()]
    .map(([key, amounts]) => {
      const totalINR = sumRupees(amounts);
      return {
        [groupBy]: key,
        transactionCount: amounts.length,
        totalINR,
        sharePercent: round2((totalINR / grandTotalINR) * 100),
      };
    })
    .sort((a, b) => (groupBy === 'month' ? a.month.localeCompare(b.month) : b.totalINR - a.totalINR));

  return { groupBy, grandTotalINR, transactionCount: transactions.length, groups: rows };
}

export const summarizeSpendingTool = tool(async (input) => JSON.stringify(summarizeSpending(input)), {
  name: 'summarize_spending',
  description:
    'Summarise ALL spending in the ledger, grouped by category or by month. Returns totals in INR, ' +
    'transaction counts and each group\'s percentage share of overall spending.',
  schema: z.object({
    groupBy: z.enum(['category', 'month']).describe('Whether to group the totals by category or by calendar month.'),
  }),
});

// ---------------------------------------------------------------- check_budget_status

export function checkBudgetStatus({ category }) {
  const latestMonth = transactions.map((tx) => monthOf(tx.date)).sort().at(-1);
  const spentINR = sumRupees(
    transactions.filter((tx) => tx.category === category && monthOf(tx.date) === latestMonth).map((tx) => tx.amount)
  );
  const budgetINR = budgets[category];
  const percentUsed = round2((spentINR / budgetINR) * 100);

  let status = 'within_budget';
  if (spentINR > budgetINR) status = 'over_budget';
  else if (percentUsed >= 80) status = 'near_limit';

  return {
    category,
    month: latestMonth,
    budgetINR,
    spentINR,
    remainingINR: round2(budgetINR - spentINR), // negative means overspent
    percentUsed,
    status,
  };
}

export const checkBudgetStatusTool = tool(async (input) => JSON.stringify(checkBudgetStatus(input)), {
  name: 'check_budget_status',
  description:
    'Compare the most recent month\'s spending in one category against its monthly budget. Returns the budget, ' +
    'amount spent, remaining amount (negative if overspent), percent used and a status ' +
    '(within_budget, near_limit at 80% or more, or over_budget).',
  schema: z.object({
    category: categoryEnum.describe('The category to check.'),
  }),
});

// ---------------------------------------------------------------- convert_currency

export function convertCurrency({ amount, from, to }) {
  const fromRate = inrPerUnit[from];
  const toRate = inrPerUnit[to];
  const converted = (amount * fromRate) / toRate;
  return {
    amount,
    from,
    to,
    convertedAmount: round2(converted),
    rate: Number((fromRate / toRate).toFixed(6)),
    ratesAsOf: RATES_AS_OF,
    note: 'Static demonstration rates, not live market rates.',
  };
}

export const convertCurrencyTool = tool(async (input) => JSON.stringify(convertCurrency(input)), {
  name: 'convert_currency',
  description:
    `Convert an amount between currencies using a fixed rate table. Supported codes: ${currencyCodes.join(', ')}. ` +
    'Rates are static demo values, not live rates.',
  schema: z.object({
    amount: z.number().positive().describe('Amount to convert; must be greater than zero.'),
    from: z.enum(currencyCodes).describe('Currency code to convert from.'),
    to: z.enum(currencyCodes).describe('Currency code to convert to.'),
  }),
});

export const expenseTools = [
  listTransactionsTool,
  summarizeSpendingTool,
  checkBudgetStatusTool,
  convertCurrencyTool,
];
