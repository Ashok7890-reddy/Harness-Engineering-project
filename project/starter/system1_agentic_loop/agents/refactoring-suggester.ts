/**
 * Refactoring Suggester Subagent
 *
 * Specialized agent that identifies modernization opportunities and architectural improvements.
 */

import {
  RefactoringSuggestion,
  RefactoringSuggestionJSONSchema
} from '../types/analysis-results';
import { REFACTORING_SUGGESTER_PROMPT } from '../prompts';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Invoke the refactoring suggester on a file
 */
export async function suggestRefactorings(
  fileContent: string,
  fileName: string
): Promise<RefactoringSuggestion> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || undefined,
    baseURL: process.env.ANTHROPIC_BASE_URL || undefined
  });

  const prompt = `${REFACTORING_SUGGESTER_PROMPT}

Analyze the following file and suggest refactorings:

File: ${fileName}

\`\`\`
${fileContent}
\`\`\``;

  const response = await client.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5-20250929',
    max_tokens: 2048,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  // Extract the response text
  let responseText = '';
  const content = response.content[0];
  if (content && 'text' in content) {
    responseText = content.text || '';
  }

  // Parse as JSON
  try {
    const result = JSON.parse(responseText) as RefactoringSuggestion;
    return result;
  } catch {
    // If parsing fails, create a basic result
    return {
      file: fileName,
      suggestions: [],
      summary: responseText
    };
  }
}
