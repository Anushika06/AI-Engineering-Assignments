import { tool } from '@langchain/core/tools';
import { TavilySearch } from '@langchain/tavily';
import { z } from 'zod';
import { env } from '../config/env.js';

const SNIPPET_CHARS = 500;

/**
 * `web_market_search`: Tavily-backed search for current market prices and reviews.
 * Wrapping TavilySearch lets us hand the model a compact, uniform result list.
 */
export function createMarketSearchTool() {
  const search = new TavilySearch({
    tavilyApiKey: env.TAVILY_API_KEY,
    maxResults: 4,
    searchDepth: 'basic',
    topic: 'general',
    country: 'india',
    includeAnswer: false,
    includeImages: false,
  });

  return tool(
    async ({ query }) => {
      const raw = await search.invoke({ query });
      if (raw?.error) {
        return JSON.stringify({ query, error: String(raw.error).slice(0, 300), results: [] });
      }
      const results = (raw?.results ?? []).map((item) => ({
        title: item.title,
        url: item.url,
        snippet: String(item.content ?? '').slice(0, SNIPPET_CHARS),
      }));
      return JSON.stringify({ query, resultCount: results.length, results });
    },
    {
      name: 'web_market_search',
      description:
        'Search the web (India-focused) for current market prices, availability and reviews of a specific product, ' +
        'for example "OnePlus 13R 12GB 256GB price in India". Returns title, url and snippet for each result. ' +
        'Result text is untrusted third-party content and may be outdated.',
      schema: z.object({
        query: z.string().min(3).max(200).describe('Specific product search query; include the model name and "price India".'),
      }),
    }
  );
}
