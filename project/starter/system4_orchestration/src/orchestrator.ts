import { ReviewReport } from './types/report-types';
import {
  analyzeCodeQuality,
  analyzeTestCoverage,
  suggestRefactorings
} from './agents';
import { logger, logReviewStart, logReviewComplete, logReviewError } from './utils/logger';
import { withRetry, withTimeout } from './utils/error-handler';
import Anthropic from '@anthropic-ai/sdk';

/**
 * Orchestrator configuration options
 */
export interface OrchestratorOptions {
  agentTimeoutMs?: number;
  maxParallelAnalyses?: number;
}

/**
 * Main Code Review Orchestrator
 * Coordinates subagents to analyze pull requests and generate comprehensive reports
 */
export class CodeReviewOrchestrator {
  private agentTimeoutMs: number;
  private maxParallelAnalyses: number;
  private client: Anthropic;

  constructor(options: OrchestratorOptions = {}) {
    this.agentTimeoutMs = options.agentTimeoutMs || 30000;
    this.maxParallelAnalyses = options.maxParallelAnalyses || 3;
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || undefined,
      baseURL: process.env.ANTHROPIC_BASE_URL || undefined
    });
  }

  /**
   * Review a pull request using parallel subagent analysis
   * @param owner - Repository owner
   * @param repo - Repository name
   * @param prNumber - Pull request number
   * @returns Complete review report
   */
  async reviewPullRequest(
    owner: string,
    repo: string,
    prNumber: number
  ): Promise<ReviewReport> {
    const startTime = Date.now();
    logReviewStart(owner, repo, prNumber);

    try {
      // Fetch PR details - for demo, we'll create sample files to analyze
      const sampleFiles = this.getSampleFilesForDemo();

      // Analyze each file with all 3 subagents in parallel
      const fileReviews = await Promise.all(
        sampleFiles.map(file =>
          this.analyzeFileWithAllAgents(file.name, file.content)
        )
      );

      // Aggregate results
      const summary = this.aggregateSummary(fileReviews);
      const recommendations = this.extractTopRecommendations(fileReviews);

      const duration = Date.now() - startTime;
      logReviewComplete(owner, repo, prNumber, summary.overallScore, duration);

      return {
        pullRequest: { owner, repo, number: prNumber },
        fileReviews,
        summary,
        recommendations,
        metadata: {
          analyzedAt: new Date().toISOString(),
          duration,
          agentVersions: {
            orchestrator: '1.0.0',
            codeQualityAnalyzer: '1.0.0',
            testCoverageAnalyzer: '1.0.0',
            refactoringSuggester: '1.0.0'
          }
        }
      };
    } catch (error) {
      logReviewError(owner, repo, prNumber, error as Error);
      throw error;
    }
  }

  /**
   * Analyze a file with all 3 subagents in parallel
   */
  private async analyzeFileWithAllAgents(fileName: string, fileContent: string) {
    return withTimeout(
      async () => {
        const [codeQuality, testCoverage, refactorings] = await Promise.all([
          withRetry(() => analyzeCodeQuality(fileContent, fileName), 2, 500),
          withRetry(() => analyzeTestCoverage(fileContent, fileName), 2, 500),
          withRetry(() => suggestRefactorings(fileContent, fileName), 2, 500)
        ]);

        return {
          file: fileName,
          codeQuality,
          testCoverage,
          refactorings
        };
      },
      this.agentTimeoutMs,
      `Timeout analyzing ${fileName}`
    );
  }

  /**
   * Aggregate summary statistics from all file reviews
   */
  private aggregateSummary(fileReviews: any[]) {
    let totalScore = 0;
    let criticalIssues = 0;
    let highPriorityTests = 0;
    let refactoringOpportunities = 0;

    fileReviews.forEach(review => {
      totalScore += review.codeQuality?.overallScore || 0;
      criticalIssues += review.codeQuality?.issues?.filter(
        (i: any) => i.severity === 'critical'
      ).length || 0;
      highPriorityTests += review.testCoverage?.untestedPaths?.filter(
        (p: any) => p.priority === 'high' || p.priority === 'critical'
      ).length || 0;
      refactoringOpportunities += review.refactorings?.suggestions?.length || 0;
    });

    const avgScore =
      fileReviews.length > 0
        ? Math.round(totalScore / fileReviews.length)
        : 75;

    return {
      totalFiles: fileReviews.length,
      overallScore: avgScore,
      criticalIssues,
      highPriorityTests,
      refactoringOpportunities
    };
  }

  /**
   * Extract top recommendations sorted by priority
   */
  private extractTopRecommendations(fileReviews: any[]) {
    const recommendations: any[] = [];

    fileReviews.forEach(review => {
      // Extract from code quality issues
      review.codeQuality?.issues?.slice(0, 2).forEach((issue: any) => {
        recommendations.push({
          priority: issue.severity,
          category: issue.category,
          description: issue.description,
          files: [review.file]
        });
      });

      // Extract from test coverage
      review.testCoverage?.untestedPaths?.slice(0, 1).forEach((path: any) => {
        recommendations.push({
          priority: path.priority,
          category: 'testing',
          description: `Add tests for: ${path.location}`,
          files: [review.file]
        });
      });
    });

    // Sort by priority
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    recommendations.sort(
      (a, b) =>
        (priorityOrder[a.priority as keyof typeof priorityOrder] || 999) -
        (priorityOrder[b.priority as keyof typeof priorityOrder] || 999)
    );

    return recommendations.slice(0, 10);
  }

  /**
   * Get sample files for demonstration
   */
  private getSampleFilesForDemo() {
    return [
      {
        name: 'src/utils/payment.ts',
        content: `
export async function processPayment(amount: number, cardToken: any): Promise<any> {
  // TODO: Validate amount
  const response = await fetch('https://api.payment.com/charge', {
    method: 'POST',
    body: JSON.stringify({ amount, token: cardToken })
  });
  return response.json();
}

export function validateEmail(email: string): boolean {
  // Simple email validation
  return email.includes('@');
}
        `
      },
      {
        name: 'src/api/users.ts',
        content: `
let users: any[] = [];

export function addUser(user: any) {
  users.push(user);
  return user;
}

export function getUser(id: string) {
  return users.find(u => u.id === id);
}

export function deleteUser(id: string) {
  users = users.filter(u => u.id !== id);
}
        `
      }
    ];
  }
}
