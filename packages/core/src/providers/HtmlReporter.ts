import { IReporter } from '../interfaces/IReporter';
import { TestResult } from '../entities/TestResult';
import { ProbeConfig } from '../config/schema';
import * as fs from 'fs';
import * as path from 'path';

export class HtmlReporter implements IReporter {
  constructor(private config: ProbeConfig) {}

  async report(result: TestResult): Promise<void> {
    if (!fs.existsSync(this.config.reportDir)) {
      fs.mkdirSync(this.config.reportDir, { recursive: true });
    }

    const reportPath = path.join(this.config.reportDir, `report-${result.id}.html`);
    
    const stepsHtml = result.steps.map((step, index) => {
      const statusClass = step.success ? 'step-pass' : 'step-fail';
      const screenshotHtml = step.screenshot 
        ? `<div class="step-screenshot" onclick="openModal('${path.basename(step.screenshot)}')">
             <img src="${path.basename(step.screenshot)}" alt="Step Screenshot" />
             <div class="screenshot-overlay">Click to Enlarge</div>
           </div>`
        : '';
        
      return `
        <div class="step-card ${statusClass}">
          <div class="step-header">
            <span class="step-badge">${index + 1}</span>
            <span class="step-action">${step.action}</span>
            <span class="step-duration">${step.duration}ms</span>
          </div>
          <div class="step-body">
            <p><strong>Parameters:</strong> <code>${JSON.stringify(step.params)}</code></p>
            ${step.error ? `<p class="step-error"><strong>Error:</strong> ${step.error}</p>` : ''}
            ${step.healed ? `<p class="step-healed">✨ Selector auto-healed successfully!</p>` : ''}
            ${screenshotHtml}
          </div>
        </div>
      `;
    }).join('');

    const issuesHtml = result.issues.map((issue) => {
      return `
        <div class="issue-card severity-${issue.severity}">
          <div class="issue-header">
            <span class="issue-severity-badge">${issue.severity.toUpperCase()}</span>
            <span class="issue-step">Step ${issue.stepOrder || 'N/A'}</span>
          </div>
          <div class="issue-body">
            <p>${issue.description}</p>
            ${issue.selector ? `<p><strong>Selector:</strong> <code>${issue.selector}</code></p>` : ''}
          </div>
        </div>
      `;
    }).join('');

    const aiInsightsHtml = result.aiReasoning.map((insight) => {
      return `<li>${insight}</li>`;
    }).join('');

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Probe Test Report — ${result.flowName || 'Autonomous Run'}</title>
  <style>
    :root {
      --bg-dark: #0f172a;
      --card-bg: rgba(30, 41, 59, 0.7);
      --border-color: rgba(255, 255, 255, 0.08);
      --text-main: #f8fafc;
      --text-sub: #94a3b8;
      --success: #10b981;
      --fail: #ef4444;
      --warn: #f59e0b;
      --primary: #6366f1;
    }
    
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    
    body {
      background-color: var(--bg-dark);
      color: var(--text-main);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      padding: 2rem;
      min-height: 100vh;
    }
    
    header {
      backdrop-filter: blur(12px);
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    h1 {
      font-size: 1.8rem;
      font-weight: 700;
      background: linear-gradient(to right, #818cf8, #c084fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 0.5rem;
    }
    
    .status-summary {
      display: flex;
      gap: 1.5rem;
    }
    
    .summary-card {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      text-align: center;
      min-width: 100px;
    }
    
    .summary-card .value {
      font-size: 1.8rem;
      font-weight: 700;
    }
    
    .summary-card.passed .value { color: var(--success); }
    .summary-card.failed .value { color: var(--fail); }
    .summary-card.healed .value { color: var(--warn); }
    
    .dashboard-grid {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
    }
    
    @media (max-width: 1024px) {
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
    }
    
    section {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
    }
    
    h2 {
      font-size: 1.3rem;
      margin-bottom: 1.5rem;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 0.5rem;
    }
    
    .step-card {
      background: rgba(15, 23, 42, 0.4);
      border-left: 4px solid var(--primary);
      border-top: 1px solid var(--border-color);
      border-right: 1px solid var(--border-color);
      border-bottom: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 1.2rem;
      margin-bottom: 1rem;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    
    .step-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }
    
    .step-card.step-pass { border-left-color: var(--success); }
    .step-card.step-fail { border-left-color: var(--fail); }
    
    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.8rem;
    }
    
    .step-badge {
      background: var(--primary);
      color: #fff;
      font-weight: 700;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
    }
    
    .step-pass .step-badge { background: var(--success); }
    .step-fail .step-badge { background: var(--fail); }
    
    .step-action {
      font-weight: 600;
      margin-left: 0.8rem;
      flex-grow: 1;
    }
    
    .step-duration {
      font-size: 0.85rem;
      color: var(--text-sub);
    }
    
    .step-body code {
      background: rgba(0, 0, 0, 0.3);
      padding: 0.2rem 0.4rem;
      border-radius: 4px;
      font-family: monospace;
      font-size: 0.9rem;
    }
    
    .step-error {
      color: var(--fail);
      margin-top: 0.5rem;
      font-size: 0.9rem;
    }
    
    .step-healed {
      color: var(--warn);
      margin-top: 0.5rem;
      font-size: 0.9rem;
    }
    
    .step-screenshot {
      margin-top: 1rem;
      position: relative;
      max-width: 300px;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      border: 1px solid var(--border-color);
    }
    
    .step-screenshot img {
      width: 100%;
      display: block;
    }
    
    .screenshot-overlay {
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.2s;
      color: #fff;
      font-weight: 600;
    }
    
    .step-screenshot:hover .screenshot-overlay {
      opacity: 1;
    }
    
    .issue-card {
      background: rgba(15, 23, 42, 0.4);
      border-left: 4px solid var(--warn);
      border-radius: 8px;
      padding: 1rem;
      margin-bottom: 1rem;
    }
    
    .issue-card.severity-critical { border-left-color: var(--fail); }
    .issue-card.severity-high { border-left-color: var(--fail); }
    .issue-card.severity-low { border-left-color: var(--primary); }
    
    .issue-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.85rem;
    }
    
    .issue-severity-badge {
      font-weight: 700;
    }
    
    ul {
      list-style-position: inside;
      line-height: 1.6;
    }
    
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0, 0, 0, 0.9);
      align-items: center;
      justify-content: center;
    }
    
    .modal-content {
      max-width: 90%;
      max-height: 90%;
      border-radius: 12px;
      border: 1px solid var(--border-color);
    }
    
    .close-modal {
      position: absolute;
      top: 20px; right: 30px;
      color: #fff;
      font-size: 2rem;
      cursor: pointer;
    }
  </style>
</head>
<body>

  <header>
    <div>
      <h1>Probe Test Report</h1>
      <p style="color: var(--text-sub);">Run ID: \${result.id} | Mode: <strong>\${result.mode.toUpperCase()}</strong></p>
    </div>
    <div class="status-summary">
      <div class="summary-card passed">
        <div class="value">\${result.summary.passed}</div>
        <div class="label" style="color: var(--text-sub);">Passed</div>
      </div>
      <div class="summary-card failed">
        <div class="value">\${result.summary.failed}</div>
        <div class="label" style="color: var(--text-sub);">Failed</div>
      </div>
      <div class="summary-card healed">
        <div class="value">\${result.summary.healed}</div>
        <div class="label" style="color: var(--text-sub);">Healed</div>
      </div>
    </div>
  </header>

  <div class="dashboard-grid">
    <main>
      <section>
        <h2>Execution Steps</h2>
        <div class="steps-container">
          \${stepsHtml || '<p style="color: var(--text-sub);">No steps recorded.</p>'}
        </div>
      </section>
    </main>

    <aside>
      <section>
        <h2>Detected Issues</h2>
        <div class="issues-container">
          \${issuesHtml || '<p style="color: var(--success);">✨ No issues detected!</p>'}
        </div>
      </section>

      <section>
        <h2>AI Insights & Reasoning</h2>
        <ul>
          \${aiInsightsHtml || '<p style="color: var(--text-sub);">No insights generated.</p>'}
        </ul>
      </section>
    </aside>
  </div>

  <div id="imageModal" class="modal" onclick="closeModal()">
    <span class="close-modal">&times;</span>
    <img class="modal-content" id="modalImg">
  </div>

  <script>
    function openModal(src) {
      document.getElementById('imageModal').style.display = 'flex';
      document.getElementById('modalImg').src = src;
    }
    
    function closeModal() {
      document.getElementById('imageModal').style.display = 'none';
    }
  </script>
</body>
</html>
    `;

    fs.writeFileSync(reportPath, htmlContent, 'utf-8');
  }
}
