# System 1 – Agentic Loop

**Component:** Agent Definitions & Prompt Engineering

## Overview

System 1 implements the agentic loop architecture with three specialized subagents that work together to analyze code.

## Contents

### Agents (`agents/`)
- **code-quality-analyzer.ts** - Analyzes code for security, performance, maintainability
- **test-coverage-analyzer.ts** - Identifies untested code paths and coverage gaps
- **refactoring-suggester.ts** - Suggests modernization and architectural improvements
- **index.ts** - Agent exports

### Prompts (`prompts/`)
- **orchestrator.prompt.ts** - Guides the main orchestration logic
- **code-quality-analyzer.prompt.ts** - Guides code quality analysis
- **test-coverage-analyzer.prompt.ts** - Guides test coverage analysis
- **refactoring-suggester.prompt.ts** - Guides refactoring suggestions
- **index.ts** - Prompt exports

### Error Handling
- **error-handler.ts** - Custom error handling with retry and timeout logic

## Key Features

✅ **Stop-Reason-Driven Agentic Loop**
- Each agent responds with structured output
- Proper loop termination based on completion criteria

✅ **Integrated Tool Definitions**
- Agents have access to Claude Skills for language-specific analysis
- Proper tool invocation patterns

✅ **Message & Conversation Management**
- Request/response cycle properly managed
- State maintained across agent invocations

✅ **Tool Execution & Response Handling**
- Synchronous agent invocation with proper error handling
- Structured output validation with Zod

✅ **Loop Continuation & Termination**
- Agents complete analysis and return results
- Orchestrator aggregates and determines completion

✅ **Error Handling**
- Retry logic with exponential backoff
- Timeout protection with Promise.race()
- Custom ReviewError class with error codes

## Usage

```typescript
import { analyzeCodeQuality, analyzeTestCoverage, suggestRefactorings } from './agents';

// Analyze a file
const codeQuality = await analyzeCodeQuality(fileContent, fileName);
const testCoverage = await analyzeTestCoverage(fileContent, fileName);
const refactorings = await suggestRefactorings(fileContent, fileName);
```

## Testing

All agents tested with Vitest framework. See `tests/orchestrator.test.ts` for comprehensive test coverage.

