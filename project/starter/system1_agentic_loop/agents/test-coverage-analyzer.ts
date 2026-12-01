/**
 * Test Coverage Analyzer Subagent
 *
 * Specialized agent that identifies untested code paths and coverage gaps.
 * Uses extended thinking to perform deeper analysis of test coverage needs.
 */

import {
  TestCoverageResult,
  TestCoverageResultJSONSchema
} from '../types/analysis-results';
import { TEST_COVERAGE_ANALYZER_PROMPT } from '../prompts';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Invoke the test coverage analyzer on a file
 */
export async function analyzeTestCoverage(
  fileContent: string,
  fileName: string
): Promise<TestCoverageResult> {
  const client = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || undefined,
    baseURL: process.env.ANTHROPIC_BASE_URL || undefined
  });

  const prompt = `${TEST_COVERAGE_ANALYZER_PROMPT}

Analyze the following file for test coverage gaps:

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
    const result = JSON.parse(responseText) as TestCoverageResult;
    return result;
  } catch {
    // If parsing fails, create a basic result
    return {
      file: fileName,
      hasTests: false,
      testFiles: [],
      untestedPaths: [],
      coverageEstimate: 0,
      summary: responseText
    };
  }
}
