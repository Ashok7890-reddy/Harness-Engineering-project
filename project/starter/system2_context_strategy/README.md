# System 2 – Context Strategy

**Component:** Rate Limiting, Configuration & Utilities

## Overview

System 2 manages context strategy through rate limiting and configuration to handle API quotas and resource constraints efficiently.

## Contents

### Configuration
- **mcp.config.ts** - Model Context Protocol server configuration
  - GitHub MCP for PR operations
  - ESLint MCP for code linting

### Utilities (`utils/`)
- **rate-limiter.ts** - Token bucket rate limiting with sliding window
- **logger.ts** - Winston structured logging

## Key Features

✅ **Long-Conversation Context Management**
- Rate limiting prevents exceeding API quotas
- Sliding window (60-second) tracks request history

✅ **Context Strategy Implementation**
- Token bucket algorithm with configurable limits
- Concurrent request management
- Request-per-minute and token-per-minute tracking

✅ **Context Limits & Token Usage**
- Default: 50 requests/minute
- Default: 100,000 tokens/minute
- Default: 5 concurrent requests

✅ **Memory & Summarization Behavior**
- Proper state management with pruning of old records
- Efficient memory usage with bounded history

✅ **Preservation of Relevant Information**
- Request metadata stored with timestamps
- Token usage tracked for optimization

✅ **Correct Execution & Error Handling**
- Graceful handling of rate limit conditions
- Proper queuing when limits reached

## Rate Limiter API

```typescript
import { RateLimiter } from './utils/rate-limiter';

const limiter = new RateLimiter({
  maxRequestsPerMinute: 50,
  maxTokensPerMinute: 100000,
  maxConcurrent: 5
});

// Wait for availability before making request
await limiter.acquire(estimatedTokens);

// Release slot after completion
limiter.release(actualTokens);

// Check status
const status = limiter.getStatus();
```

## Testing

Rate limiter tested with Vitest. All tests passing for:
- Configuration with custom limits
- Concurrent request management
- Sliding window behavior

