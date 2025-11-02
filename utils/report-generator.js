/**
 * Shared HTML Report Generator for K6 Tests
 * This utility generates beautiful HTML and JSON reports for all K6 tests
 * 
 * Usage:
 * import { generateReport } from '../utils/report-generator.js';
 * export function handleSummary(data) {
 *   return generateReport(data, 'Test Name', 'test-name');
 * }
 */

/**
 * Generate HTML and JSON reports
 * @param {Object} data - K6 summary data
 * @param {string} testName - Display name for the test (e.g., "Smoke Test")
 * @param {string} filePrefix - File prefix for reports (e.g., "smoke" -> smoke-summary.html)
 * @returns {Object} - Object with report paths and content
 */
export function generateReport(data, testName, filePrefix = 'test') {
  return {
    [`reports/${filePrefix}-summary.html`]: generateHTML(data, testName),
    [`reports/${filePrefix}-summary.json`]: JSON.stringify(data, null, 2),
  };
}

/**
 * Safely get metric value with null checks
 * @param {Object} metric - Metric object from K6 data
 * @param {string} field - Field name to extract
 * @returns {number} - Metric value or 0 if not found
 */
function getMetricValue(metric, field) {
  try {
    if (!metric || !metric.values || metric.values[field] === undefined || metric.values[field] === null) {
      return 0;
    }
    return metric.values[field];
  } catch {
    return 0;
  }
}

/**
 * Generate HTML report
 * @param {Object} data - K6 summary data
 * @param {string} testName - Display name for the test
 * @returns {string} - HTML content
 */
function generateHTML(data, testName) {
  const metrics = data.metrics;
  const thresholds = data.thresholds || {};
  
  const passedThresholds = Object.entries(thresholds).filter(([_, v]) => v.ok).length;
  const totalThresholds = Object.keys(thresholds).length;
  const allPassed = totalThresholds > 0 && passedThresholds === totalThresholds;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${testName} - K6 Performance Report BY Ali QA</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      min-height: 100vh;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.3);
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 40px;
      text-align: center;
    }
    .header h1 { font-size: 2.5em; margin-bottom: 10px; }
    .header p { font-size: 1.2em; opacity: 0.9; }
    .status {
      background: ${allPassed ? '#10b981' : '#ef4444'};
      color: white;
      padding: 20px;
      text-align: center;
      font-size: 1.5em;
      font-weight: bold;
    }
    .content { padding: 40px; }
    .section { margin-bottom: 40px; }
    .section h2 { 
      color: #667eea;
      font-size: 1.8em;
      margin-bottom: 20px;
      border-bottom: 3px solid #667eea;
      padding-bottom: 10px;
    }
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    .metric-card {
      background: #f8fafc;
      border-radius: 8px;
      padding: 20px;
      border-left: 4px solid #667eea;
    }
    .metric-card h3 {
      color: #475569;
      font-size: 0.9em;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 10px;
    }
    .metric-value {
      font-size: 2em;
      font-weight: bold;
      color: #1e293b;
      margin-bottom: 5px;
    }
    .metric-detail {
      color: #64748b;
      font-size: 0.9em;
    }
    .threshold-table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .threshold-table th {
      background: #667eea;
      color: white;
      padding: 15px;
      text-align: left;
      font-weight: 600;
    }
    .threshold-table td {
      padding: 15px;
      border-bottom: 1px solid #e2e8f0;
    }
    .threshold-table tr:last-child td { border-bottom: none; }
    .threshold-table tr:hover { background: #f8fafc; }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.85em;
      font-weight: 600;
    }
    .badge-pass { background: #d1fae5; color: #065f46; }
    .badge-fail { background: #fee2e2; color: #991b1b; }
    .footer {
      background: #f8fafc;
      padding: 30px;
      text-align: center;
      color: #64748b;
      border-top: 1px solid #e2e8f0;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚀 ${testName}</h1>
      <p>K6 Performance Test Report - ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="status">
      ${totalThresholds === 0 ? '⚠️ No Thresholds Defined' : (allPassed ? '✅ All Thresholds PASSED' : '❌ Some Thresholds FAILED')}
    </div>
    
    <div class="content">
      <div class="section">
        <h2>📊 Key Performance Metrics</h2>
        <div class="metrics-grid">
          <div class="metric-card">
            <h3>HTTP Requests</h3>
            <div class="metric-value">${getMetricValue(metrics.http_reqs, 'count')}</div>
            <div class="metric-detail">${getMetricValue(metrics.http_reqs, 'rate').toFixed(2)} req/s</div>
          </div>
          
          <div class="metric-card">
            <h3>Response Time (p95)</h3>
            <div class="metric-value">${getMetricValue(metrics.http_req_duration, 'p(95)').toFixed(0)}ms</div>
            <div class="metric-detail">Avg: ${getMetricValue(metrics.http_req_duration, 'avg').toFixed(0)}ms</div>
          </div>
          
          <div class="metric-card">
            <h3>Success Rate</h3>
            <div class="metric-value">${(getMetricValue(metrics.checks, 'rate') * 100).toFixed(1)}%</div>
            <div class="metric-detail">${getMetricValue(metrics.checks, 'passes')} passed / ${getMetricValue(metrics.checks, 'fails')} failed</div>
          </div>
          
          <div class="metric-card">
            <h3>Error Rate</h3>
            <div class="metric-value">${(getMetricValue(metrics.http_req_failed, 'rate') * 100).toFixed(2)}%</div>
            <div class="metric-detail">${getMetricValue(metrics.http_req_failed, 'passes')} errors</div>
          </div>
        </div>
      </div>
      
      <div class="section">
        <h2>📈 Response Time Breakdown</h2>
        <table class="threshold-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th>Min</th>
              <th>Avg</th>
              <th>Median</th>
              <th>p(95)</th>
              <th>p(99)</th>
              <th>Max</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Request Duration</strong></td>
              <td>${getMetricValue(metrics.http_req_duration, 'min').toFixed(2)}ms</td>
              <td>${getMetricValue(metrics.http_req_duration, 'avg').toFixed(2)}ms</td>
              <td>${getMetricValue(metrics.http_req_duration, 'med').toFixed(2)}ms</td>
              <td>${getMetricValue(metrics.http_req_duration, 'p(95)').toFixed(2)}ms</td>
              <td>${getMetricValue(metrics.http_req_duration, 'p(99)').toFixed(2)}ms</td>
              <td>${getMetricValue(metrics.http_req_duration, 'max').toFixed(2)}ms</td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="section">
        <h2>🎯 Threshold Results</h2>
        <table class="threshold-table">
          <thead>
            <tr>
              <th>Threshold</th>
              <th>Status</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(thresholds).map(([name, result]) => `
              <tr>
                <td><strong>${name}</strong></td>
                <td>
                  <span class="badge ${result.ok ? 'badge-pass' : 'badge-fail'}">
                    ${result.ok ? '✅ PASS' : '❌ FAIL'}
                  </span>
                </td>
                <td>${result.ok ? 'Threshold met successfully' : 'Threshold violation detected'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>Generated by Grafana K6</strong></p>
      <p>${testName} - ${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>
  `.trim();
}
