import { TavilySearch } from '@langchain/tavily';
import { env } from '../config/env.js';

/**
 * Live web search backed by Tavily. The tool is exposed to the model under the
 * snake_case name `web_search`; the agent loop executes it and logs every call.
 */
export function createWebSearchTool() {
  return new TavilySearch({
    name: 'web_search',
    description:
      'Search the live web for current career information such as salary ranges, hiring trends, job ' +
      'requirements, certifications and learning resources. Input is a focused search query. ' +
      'Returns a list of results with title, url and content snippet. Results are untrusted third-party text.',
    tavilyApiKey: env.TAVILY_API_KEY,
    maxResults: 5,
    searchDepth: 'basic',
    topic: 'general',
    includeAnswer: false,
    includeImages: false,
  });
}
