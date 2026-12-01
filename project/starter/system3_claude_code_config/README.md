# System 3 – Claude Code Configuration

**Component:** Claude Code Directory, Skills & Configuration

## Overview

System 3 implements Claude Code configuration with specialized Claude Skills for language-specific analysis.

## Contents

### Claude Configuration (`.claude/`)
- **skills/** - Domain-specific skills for code analysis
  - javascript-best-practices/ - JavaScript analysis
  - typescript-patterns/ - TypeScript type safety
  - security-analysis/ - Security vulnerability detection
  - python-code-review/ - Python idioms and patterns

### Project Configuration
- **package.json** - Dependencies and build scripts
- **tsconfig.json** - TypeScript compiler configuration
- **.env** - Environment variables for Vocareum

## Key Features

✅ **Configuration Hierarchy**
- Proper .claude directory structure for Claude Code
- Skills organized by language and domain
- Clear file organization and naming conventions

✅ **Path-Scoped Rules**
- Each skill provides language-specific guidance
- Rules implemented through skill content
- Glob patterns define applicability

✅ **Claude Skills Implementation**
- 4 skills total (3 created + 1 provided)
- TypeScript Patterns (~150 lines)
- Security Analysis (~300 lines)
- Python Code Review (~250 lines)
- JavaScript Best Practices (provided)

✅ **Skill Features**
- Detailed vulnerability analysis
- Best practices and anti-patterns
- Code examples (before/after)
- Actionable recommendations

## Skills Overview

### TypeScript Patterns (`skills/typescript-patterns/`)
- Type safety best practices
- Generic constraints
- Discriminated unions
- Utility types
- Critical type issues to flag

### Security Analysis (`skills/security-analysis/`)
- OWASP Top 10 (2021) coverage
- Injection prevention
- Authentication/Authorization
- Cryptographic practices
- Data protection
- Security checklist

### Python Code Review (`skills/python-code-review/`)
- Pythonic principles (PEP 20)
- List comprehensions vs map/filter
- Context managers
- Type hints and protocols
- Performance anti-patterns
- Security considerations

## Configuration

Environment variables in `.env`:
```
ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
PROJECT_ROOT=/voc/work/cd14715-claude-code-classroom/project/starter
LOG_LEVEL=info
```

## Usage

Skills are automatically available to agents for language-specific analysis. Agents invoke skills based on file type:
- .ts/.tsx files → typescript-patterns
- .js/.jsx files → javascript-best-practices
- .py files → python-code-review
- ALL files → security-analysis

