

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend, Rate, Counter, Gauge } from 'k6/metrics';


const customWaitingTime = new Trend('custom_waiting_time');
const errorRate = new Rate('custom_error_rate');
const successRate = new Rate('custom_success_rate');
const requestCounter = new Counter('custom_requests');
const activeConnections = new Gauge('active_connections');
const timeToFirstByte = new Trend('time_to_first_byte');

export const options = {
  vus: 30,
  duration: '5m',
  thresholds: {
    'custom_waiting_time': ['p(95)<400', 'p(99)<800'],
    'custom_error_rate': ['rate<0.05'],
    'custom_success_rate': ['rate>0.95'],
    'time_to_first_byte': ['p(95)<200'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  const start = Date.now();
  
  
  activeConnections.add(__VU);
  
  const res = http.get(`${BASE_URL}/posts`);
  
  
  const duration = Date.now() - start;
  customWaitingTime.add(duration);
  timeToFirstByte.add(res.timings.waiting);
  requestCounter.add(1);
  
  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'response size > 0': (r) => r.body.length > 0,
    'valid JSON': (r) => {
      try {
        JSON.parse(r.body);
        return true;
      } catch (e) {
        return false;
      }
    },
  });
  
  
  successRate.add(success);
  errorRate.add(!success);
  
  
  if (res.timings.duration > 1000) {
    console.warn(`⚠️ Slow request detected: ${res.timings.duration}ms`);
  }
  
  sleep(1);
}

export function handleSummary(data) {
  const summary = {
    timestamp: new Date().toISOString(),
    duration: data.state.testRunDurationMs,
    metrics: {
      total_requests: data.metrics.custom_requests?.values?.count || 0,
      error_rate: ((data.metrics.custom_error_rate?.values?.rate || 0) * 100).toFixed(2) + '%',
      success_rate: ((data.metrics.custom_success_rate?.values?.rate || 0) * 100).toFixed(2) + '%',
      avg_response_time: (data.metrics.custom_waiting_time?.values?.avg || 0).toFixed(2) + 'ms',
      p95_response_time: (data.metrics.custom_waiting_time?.values['p(95)'] || 0).toFixed(2) + 'ms',
      p99_response_time: (data.metrics.custom_waiting_time?.values['p(99)'] || 0).toFixed(2) + 'ms',
      ttfb_p95: (data.metrics.time_to_first_byte?.values['p(95)'] || 0).toFixed(2) + 'ms',
    },
    thresholds: {
      passed: Object.keys(data.metrics)
        .filter(key => data.metrics[key].thresholds)
        .every(key => {
          const metric = data.metrics[key];
          return !metric.thresholds || Object.values(metric.thresholds).every(t => t.ok);
        }),
    },
  };
  
  console.log('\n=== MONITORING TEST SUMMARY ===');
  console.log(JSON.stringify(summary, null, 2));
  
  return {
    'reports/monitoring-summary.json': JSON.stringify(summary, null, 2),
  };
}

