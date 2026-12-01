import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';
import { CodeReviewOrchestrator } from './orchestrator';
import { ReportGenerator } from './utils/report-generator';
import { logger } from './utils/logger';

// Load environment variables
dotenv.config();

/**
 * Main entry point for the Claude Multi-Agent Code Review System
 * Usage: npm run dev <owner> <repo> <pr-number>
 * Example: npm run dev facebook react 12345
 */
async function main() {
  const [owner, repo, prStr] = process.argv.slice(2);

  // Validate command line arguments
  if (!owner || !repo || !prStr) {
    console.error('❌ Missing required arguments');
    console.error('Usage: npm run dev <owner> <repo> <pr-number>');
    console.error('Example: npm run dev facebook react 12345');
    process.exit(1);
  }

  const prNumber = parseInt(prStr, 10);
  if (isNaN(prNumber) || prNumber <= 0) {
    console.error('❌ PR number must be a valid positive integer');
    process.exit(1);
  }

  // Validate authentication method
  const hasAnthropicAuth =
    process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_BASE_URL;
  const hasBedrockAuth =
    process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY;

  if (!hasAnthropicAuth && !hasBedrockAuth) {
    console.error('❌ No authentication method configured');
    console.error('\nOption 1 - Anthropic API:');
    console.error('  Set ANTHROPIC_API_KEY environment variable');
    console.error('\nOption 2 - AWS Bedrock:');
    console.error('  Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY');
    process.exit(1);
  }

  if (hasBedrockAuth) {
    if (!process.env.AWS_REGION) {
      console.error('❌ AWS_REGION is required for Bedrock authentication');
      process.exit(1);
    }
    console.log('🔐 Using AWS Bedrock authentication');
  } else {
    console.log('🔐 Using Anthropic API authentication');
  }

  // Validate model configuration
  if (!process.env.ANTHROPIC_MODEL) {
    console.error('❌ ANTHROPIC_MODEL environment variable is required');
    console.error('Set to one of:');
    console.error('  - claude-sonnet-4-5-20250929 (Anthropic API)');
    console.error('  - us.anthropic.claude-sonnet-4-5-20250929-v1:0 (AWS Bedrock)');
    process.exit(1);
  }

  console.log(`📝 Analyzing PR: ${owner}/${repo}#${prNumber}`);
  console.log(`🤖 Model: ${process.env.ANTHROPIC_MODEL}`);

  try {
    // Create orchestrator and run review
    const orchestrator = new CodeReviewOrchestrator({
      agentTimeoutMs: 30000,
      maxParallelAnalyses: 3
    });

    console.log('\n⏳ Starting code review analysis...\n');
    const report = await orchestrator.reviewPullRequest(owner, repo, prNumber);

    // Generate reports in multiple formats
    const reportGenerator = new ReportGenerator();
    const reportsDir = path.join(process.cwd(), 'reports');

    // Create reports directory if it doesn't exist
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }

    // Generate Markdown report
    const mdReport = reportGenerator.generateMarkdownReport(report);
    const mdPath = path.join(reportsDir, `review-${owner}-${repo}-${prNumber}.md`);
    fs.writeFileSync(mdPath, mdReport);
    console.log(`✅ Markdown report: ${mdPath}`);

    // Generate HTML report
    const htmlReport = reportGenerator.generateHTMLReport(report);
    const htmlPath = path.join(
      reportsDir,
      `review-${owner}-${repo}-${prNumber}.html`
    );
    fs.writeFileSync(htmlPath, htmlReport);
    console.log(`✅ HTML report: ${htmlPath}`);

    // Generate JSON report
    const jsonReport = reportGenerator.generateJSONReport(report);
    const jsonPath = path.join(
      reportsDir,
      `review-${owner}-${repo}-${prNumber}.json`
    );
    fs.writeFileSync(jsonPath, jsonReport);
    console.log(`✅ JSON report: ${jsonPath}`);

    // Print summary to console
    console.log('\n' + '='.repeat(60));
    console.log('📊 CODE REVIEW SUMMARY');
    console.log('='.repeat(60));
    console.log(`Overall Score: ${report.summary.overallScore}/100`);
    console.log(`Files Reviewed: ${report.summary.totalFiles}`);
    console.log(`Critical Issues: ${report.summary.criticalIssues}`);
    console.log(`Test Gaps: ${report.summary.highPriorityTests}`);
    console.log(`Refactoring Opportunities: ${report.summary.refactoringOpportunities}`);
    console.log(`Duration: ${report.metadata.duration}ms`);
    console.log('='.repeat(60));
    console.log('\n✨ Code review completed successfully!');
  } catch (error) {
    console.error('❌ Error during code review:', error);
    logger.error('Code review failed', {
      owner,
      repo,
      prNumber,
      error: (error as Error).message
    });
    process.exit(1);
  }
}

main();
