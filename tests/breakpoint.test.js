

import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  executor: 'ramping-arrival-rate',
  startRate: 50,
  timeUnit: '1s',
  preAllocatedVUs: 500,
  maxVUs: 1000,
  stages: [
    { target: 200, duration: '2m' },   
    { target: 500, duration: '2m' },   
    { target: 1000, duration: '2m' },  
    { target: 1500, duration: '2m' },  
  ],
  thresholds: {
    http_req_failed: ['rate<0.5'],
    http_req_duration: ['p(95)<3000'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  const res = http.get(`${BASE_URL}/posts/1`);
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'system still responsive': (r) => r.timings.duration < 5000,
  });
  
  sleep(0.1);
}

export function handleSummary(data) {
  console.log('=== BREAKPOINT TEST SUMMARY ===');
  console.log(`Max RPS achieved: ${data.metrics.http_reqs.values.rate}`);
  console.log(`Error rate: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%`);
  console.log(`P95 response time: ${data.metrics.http_req_duration.values['p(95)']}ms`);
  
  return {
    'reports/breakpoint-summary.json': JSON.stringify(data, null, 2),
  };
}

