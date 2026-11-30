/** Flatten a LangChain message `content` (string or array of parts) into plain text. */
export function extractText(content) {
  if (typeof content === 'string') {
    return content.trim();
  }
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.type === 'text' ? part.text ?? '' : ''))
      .join('')
      .trim();
  }
  return '';
}
