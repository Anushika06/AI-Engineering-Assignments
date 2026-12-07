import { tool } from '@langchain/core/tools';
import { z } from 'zod';
import { POLICY_CATEGORIES, campusPolicies } from '../data/campusPolicies.js';

const inputSchema = z.object({
  category: z.enum(POLICY_CATEGORIES).describe('Policy area to search in.'),
  keyword: z
    .string()
    .optional()
    .describe('Optional word or short phrase to narrow the results, e.g. "late fine" or "bus pass".'),
});

const tokenise = (text) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9-]+/)
    .filter((token) => token.length >= 3);

/** Pure lookup, exported separately so it can be reasoned about without the model. */
export function findPolicies({ category, keyword }) {
  const entries = campusPolicies[category] ?? [];
  const toPublic = ({ id, title, details }) => ({ id, title, details });

  if (!keyword || !keyword.trim()) {
    return { category, matchType: 'all_entries_in_category', count: entries.length, policies: entries.map(toPublic) };
  }

  const tokens = tokenise(keyword);
  const scored = entries
    .map((entry) => {
      const haystack = `${entry.title} ${entry.keywords.join(' ')} ${entry.details}`.toLowerCase();
      const score = tokens.filter((token) => haystack.includes(token)).length;
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      category,
      keyword,
      matchType: 'none',
      count: 0,
      policies: [],
      note: 'No policy entry matches this keyword. The handbook does not cover it.',
      topicsAvailableInCategory: entries.map((entry) => entry.title),
    };
  }

  return {
    category,
    keyword,
    matchType: 'keyword',
    count: scored.length,
    policies: scored.map(({ entry }) => toPublic(entry)),
  };
}

export const lookupCampusPolicyTool = tool(async (input) => JSON.stringify(findPolicies(input)), {
  name: 'lookup_campus_policy',
  description:
    'Look up official Crestview University policy text (fees in INR, deadlines, rules) for one category: ' +
    'library, examinations, scholarships, transport, attendance or grievance. Pass an optional keyword to narrow results. ' +
    'Returns the matching policy entries, or an explicit "none" result when the handbook has nothing on the topic.',
  schema: inputSchema,
});
