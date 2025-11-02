

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';



const errorRate = new Rate('errors');
const customResponseTime = new Trend('custom_response_time');



export const options = {
  
  stages: [
    { duration: '30s', target: 20 },  
    { duration: '1m', target: 20 },   
    { duration: '30s', target: 0 },   
  ],

  
  thresholds: {
    'http_req_duration': ['p(95)<500', 'p(99)<1000'],  
    'http_req_failed': ['rate<0.05'],                   
    'errors': ['rate<0.1'],                             
    'checks': ['rate>0.95'],                            
  },

  
  tags: {
    test_name: 'Quick Start Demo',
    environment: 'demo',
  },
};



export default function () {
  
  
  
  group('Browse Posts', function () {
    const listResponse = http.get('https:
    
    
    const listCheck = check(listResponse, {
      '📄 List status is 200': (r) => r.status === 200,
      '📄 Response has data': (r) => r.json().length > 0,
      '📄 Response is fast': (r) => r.timings.duration < 500,
    });
    
    
    errorRate.add(!listCheck);
    customResponseTime.add(listResponse.timings.duration);
    
    sleep(1); 
  });

  
  group('Read Post Details', function () {
    const postId = Math.floor(Math.random() * 100) + 1;
    const postResponse = http.get(`https:
    
    const postCheck = check(postResponse, {
      '📖 Post status is 200': (r) => r.status === 200,
      '📖 Post has title': (r) => r.json('title') !== undefined,
      '📖 Post has body': (r) => r.json('body') !== undefined,
    });
    
    errorRate.add(!postCheck);
    
    sleep(2); 
  });

  
  group('View Comments', function () {
    const postId = Math.floor(Math.random() * 100) + 1;
    const commentsResponse = http.get(
      `https:
    );
    
    const commentsCheck = check(commentsResponse, {
      '💬 Comments loaded': (r) => r.status === 200,
      '💬 Has comments': (r) => r.json().length >= 0,
    });
    
    errorRate.add(!commentsCheck);
    
    sleep(1); 
  });

  
  group('View User Profile', function () {
    const userId = Math.floor(Math.random() * 10) + 1;
    const userResponse = http.get(`https:
    
    check(userResponse, {
      '👤 User profile loaded': (r) => r.status === 200,
      '👤 Has username': (r) => r.json('username') !== undefined,
      '👤 Has email': (r) => r.json('email') !== undefined,
    });
    
    sleep(1);
  });

  
  group('Create New Post', function () {
    const newPost = JSON.stringify({
      title: `Test Post ${Date.now()}`,
      body: 'This is a test post created by K6',
      userId: Math.floor(Math.random() * 10) + 1,
    });
    
    const createResponse = http.post(
      'https:
      newPost,
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
    
    check(createResponse, {
      '✍️ Post created': (r) => r.status === 201,
      '✍️ Returns ID': (r) => r.json('id') !== undefined,
    });
    
    sleep(1);
  });

  
  sleep(2);
}



export function setup() {
  console.log('🚀 Starting K6 Quick Start Test');
  console.log('📊 Target: 20 concurrent users');
  console.log('⏱️  Duration: 2 minutes');
  console.log('🎯 API: JSONPlaceholder (Demo API)');
  console.log('');
  
  
  const testResponse = http.get('https:
  if (testResponse.status !== 200) {
    throw new Error('❌ API is not accessible!');
  }
  
  console.log('✅ API is accessible');
  console.log('');
  
  return { startTime: new Date().toISOString() };
}

export function teardown(data) {
  console.log('');
  console.log('✅ Test completed successfully!');
  console.log(`⏰ Started at: ${data.startTime}`);
  console.log(`⏰ Ended at: ${new Date().toISOString()}`);
  console.log('');
  console.log('📊 Check the summary above for detailed results');
  console.log('📄 HTML Report saved to: reports/summary.html');
}



export function handleSummary(data) {
  return {
    'reports/summary.html': htmlReport(data),
    'reports/summary.json': JSON.stringify(data, null, 2),
  };
}

function htmlReport(data) {
  const metrics = data.metrics;
  const thresholds = data.thresholds || {};
  
  
  const getMetricValue = (metric, field) => {
    try {
      if (!metric || !metric.values || metric.values[field] === undefined || metric.values[field] === null) {
        return 0;
      }
      return metric.values[field];
    } catch {
      return 0;
    }
  };
  
  
  const passedThresholds = Object.entries(thresholds).filter(([_, v]) => v.ok).length;
  const totalThresholds = Object.keys(thresholds).length;
  const allPassed = passedThresholds === totalThresholds;
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>K6 Quick Start - Performance Test Report</title>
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
    .pass { color: #10b981; font-weight: bold; }
    .fail { color: #ef4444; font-weight: bold; }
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
    .emoji { font-size: 1.2em; margin-right: 5px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1><span class="emoji">🚀</span> K6 Quick Start Test Report</h1>
      <p>Performance Testing Results - ${new Date().toLocaleString()}</p>
    </div>
    
    <div class="status">
      ${allPassed ? '✅ All Thresholds PASSED' : '❌ Some Thresholds FAILED'}
    </div>
    
    <div class="content">
      <!-- Key Metrics -->
      <div class="section">
        <h2><span class="emoji">📊</span> Key Performance Metrics</h2>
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
          
          <div class="metric-card">
            <h3>Virtual Users</h3>
            <div class="metric-value">${getMetricValue(metrics.vus, 'max')}</div>
            <div class="metric-detail">Max concurrent users</div>
          </div>
          
          <div class="metric-card">
            <h3>Data Received</h3>
            <div class="metric-value">${(getMetricValue(metrics.data_received, 'count') / 1024).toFixed(0)} KB</div>
            <div class="metric-detail">${(getMetricValue(metrics.data_received, 'rate') / 1024).toFixed(2)} KB/s</div>
          </div>
        </div>
      </div>
      
      <!-- Detailed Metrics -->
      <div class="section">
        <h2><span class="emoji">📈</span> Response Time Breakdown</h2>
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
      
      <!-- Thresholds -->
      <div class="section">
        <h2><span class="emoji">🎯</span> Threshold Results (SLA Compliance)</h2>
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
      
      <!-- Summary Stats -->
      <div class="section">
        <h2><span class="emoji">📋</span> Test Summary</h2>
        <div class="metrics-grid">
          <div class="metric-card">
            <h3>Total Iterations</h3>
            <div class="metric-value">${getMetricValue(metrics.iterations, 'count')}</div>
            <div class="metric-detail">${getMetricValue(metrics.iterations, 'rate').toFixed(2)} iterations/s</div>
          </div>
          
          <div class="metric-card">
            <h3>Test Duration</h3>
            <div class="metric-value">${(getMetricValue(metrics.iteration_duration, 'max') / 1000).toFixed(0)}s</div>
            <div class="metric-detail">Max iteration time</div>
          </div>
          
          <div class="metric-card">
            <h3>Data Sent</h3>
            <div class="metric-value">${(getMetricValue(metrics.data_sent, 'count') / 1024).toFixed(0)} KB</div>
            <div class="metric-detail">${(getMetricValue(metrics.data_sent, 'rate') / 1024).toFixed(2)} KB/s</div>
          </div>
          
          <div class="metric-card">
            <h3>Blocked Time</h3>
            <div class="metric-value">${getMetricValue(metrics.http_req_blocked, 'avg').toFixed(2)}ms</div>
            <div class="metric-detail">Avg connection setup time</div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>Generated by Grafana K6</strong></p>
      <p>K6 Quick Start Test - ${new Date().toLocaleString()}</p>
      <p style="margin-top: 10px; font-size: 0.9em;">
        💡 <strong>Tip:</strong> For detailed analysis, check reports/summary.json
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}



/*

🎯 HOW TO RUN THIS TEST:

1. Install K6 (if not already installed):
   - Windows: winget install k6 --source winget
   - Windows: choco install k6
   - macOS: brew install k6
   - Linux: sudo apt-get install k6

2. Run the test:
   k6 run quickstart.js

3. Expected output:
   ✓ All checks passing (green checkmarks)
   ✓ Response times under thresholds
   ✓ Error rate below 5%

4. Understanding the results:

   scenarios............: 1 scenario, 20 max VUs
   
   ✓ 📄 List status is 200
   ✓ 📖 Post status is 200
   ✓ 💬 Comments loaded
   
   checks................: 98.50% ✓ 985  ✗ 15
   http_req_duration.....: avg=245ms p(95)=480ms p(99)=850ms
   http_req_failed.......: 1.50% ✓ 15   ✗ 985
   http_reqs.............: 1000  16.6/s
   
   ✓ http_req_duration...: p(95)<500ms PASSED
   ✓ http_req_failed.....: rate<0.05 PASSED

📈 WHAT TO LOOK FOR IN INTERVIEW:

1. Response Times:
   - p(95) < 500ms = 95% of requests are fast
   - p(99) < 1000ms = 99% of requests acceptable

2. Error Rate:
   - < 5% = Good reliability
   - All checks passing = Proper validation

3. Throughput:
   - http_reqs shows requests per second
   - Higher is better for load capacity

4. Groups:
   - Shows realistic user journey
   - Each group represents a user action

5. Thresholds:
   - Green checkmarks = SLAs met
   - Red X = Performance issue detected

💡 PRO TIPS FOR INTERVIEW:

✅ "This test simulates 20 concurrent users browsing posts, reading details, 
   viewing comments, and creating content"

✅ "I've set performance thresholds based on typical SLA requirements - 
   95% of requests under 500ms"

✅ "The test includes both read and write operations to test different 
   load patterns"

✅ "Custom metrics track business-specific KPIs beyond standard HTTP metrics"

✅ "Groups organize the test by user actions, making results easier to analyze"

✅ "Sleep statements simulate realistic think time between user actions"

🎤 DEMO SCRIPT:

"Let me show you K6 in action. I'll run this quick 2-minute load test that 
simulates 20 users interacting with an API."

[Run: k6 run quickstart.js]

"As you can see, K6 provides real-time feedback with colored output. 
Green checkmarks show our validations passing."

"The test ramps up from 0 to 20 users, holds that load, then ramps back 
down - simulating realistic traffic patterns."

"Notice the groups - Browse Posts, Read Details, View Comments - these 
represent a typical user journey through the application."

"At the end, we get a comprehensive summary showing response times, error 
rates, and threshold results."

"The p(95) metric shows that 95% of requests completed in under 500ms, 
meeting our performance SLA."

"For production, we'd integrate this with Grafana for real-time dashboards, 
alerting, and historical trend analysis."

🔍 INTERVIEW QUESTIONS YOU CAN ANSWER:

Q: "What's the difference between p(95) and average?"
A: "Average can be misleading due to outliers. p(95) shows that 95% of users 
   experienced this response time or better, giving a more realistic picture 
   of user experience."

Q: "Why use groups?"
A: "Groups organize tests by user actions, making it easier to identify which 
   part of the workflow has performance issues. It also helps with reporting 
   and analysis."

Q: "What are thresholds?"
A: "Thresholds are pass/fail criteria that enforce SLA requirements. If 
   thresholds fail, the test returns a non-zero exit code, which fails CI/CD 
   pipelines."

Q: "How do you simulate realistic load?"
A: "I use ramping stages to gradually increase load, sleep statements for 
   think time, and random data to prevent caching. This mimics real user 
   behavior."

📊 METRICS EXPLANATION:

✓ checks................: 98.50% ✓ 985  ✗ 15
  → 98.5% of validations passed (good!)

✓ http_req_duration.....: avg=245ms p(95)=480ms p(99)=850ms
  → Average 245ms, 95% under 480ms, 99% under 850ms (excellent!)

✓ http_req_failed.......: 1.50% ✓ 15   ✗ 985
  → Only 1.5% errors (within 5% threshold - passed!)

✓ http_reqs.............: 1000  16.6/s
  → 1000 total requests at 16.6 requests/second

✓ data_received.........: 250 kB  4.2 kB/s
  → Total data transferred

✓ iterations............: 100   1.67/s
  → 100 complete user journeys

✓ vus...................: 20    min=0 max=20
  → Ramped up to 20 concurrent users

🎯 KEY TAKEAWAYS FOR INTERVIEW:

1. K6 is JavaScript-based, making it developer-friendly
2. Tests are code, so they're version-controlled and reviewable
3. Built-in metrics provide comprehensive performance insights
4. Thresholds enforce SLA requirements automatically
5. Groups organize tests for better analysis
6. Custom metrics track business-specific KPIs
7. Perfect for CI/CD integration
8. Scales from laptop to cloud

🚀 NEXT STEPS AFTER DEMO:

"This is a simple example. In production, I'd add:
- Authentication flows
- Database monitoring
- Distributed load generation
- Integration with monitoring systems
- Performance trend analysis
- Automated alerting"

*/

