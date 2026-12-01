/**
 * Code Quality Analyzer Subagent
 *
 * Specialized agent that reviews code for security, performance, and best practices.
 * Uses Claude Skills to provide domain-specific analysis.
 */

import {
  CodeQualityResult
} from '../types/analysis-results';
import { CODE_QUALITY_ANALYZER_PROMPT } from '../prompts';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Invoke the code quality analyzer on a file
 */
export async function analyzeCodeQuality(
  fileContent: string,
  fileName: string
): Promise<CodeQualityResult> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || undefined,
    baseURL: process.env.ANTHROPIC_BASE_URL || undefined
  });

  const prompt = `${CODE_QUALITY_ANALYZER_PROMPT}

Analyze the following file for code quality issues:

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

  // Parse as JSON (Claude should return structured JSON when prompted)
  try {
    const result = JSON.parse(responseText) as CodeQualityResult;
    return result;
  } catch {
    // If parsing fails, create a basic result with the response
    return {
      file: fileName,
      issues: [],
      overallScore: 50,
      summary: responseText
    };
  }
}
