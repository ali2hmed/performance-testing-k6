

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { generateReport } from '../utils/report-generator.js';

const errorRate = new Rate('errors');
const responseTime = new Trend('response_time');

export const options = {
  stages: [
    { duration: '5m', target: 50 },   
    { duration: '20m', target: 50 },  
    { duration: '5m', target: 0 },    
  ],
  thresholds: {
    http_req_duration: ['p(95)<600', 'p(99)<1200'],
    http_req_failed: ['rate<0.05'],
    errors: ['rate<0.1'],
    response_time: ['p(95)<700'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  
  group('User Session', () => {
    
    let res = http.get(BASE_URL + '/posts?_limit=20');
    let success = check(res, {
      'Browse posts OK': (r) => r.status === 200,
    });
    errorRate.add(!success);
    responseTime.add(res.timings.duration);
    sleep(2);

    
    const postId = Math.floor(Math.random() * 100) + 1;
    res = http.get(BASE_URL + '/posts/' + postId);
    success = check(res, {
      'Read post OK': (r) => r.status === 200,
      'Response time stable': (r) => r.timings.duration < 1000,
    });
    errorRate.add(!success);
    responseTime.add(res.timings.duration);
    sleep(2);

    
    const payload = JSON.stringify({
      title: 'Soak Test Post',
      body: 'Testing long-term stability',
      userId: Math.floor(Math.random() * 10) + 1,
    });

    res = http.post(BASE_URL + '/posts', payload, {
      headers: { 'Content-Type': 'application/json' },
    });
    success = check(res, {
      'Create post OK': (r) => r.status === 201,
    });
    errorRate.add(!success);
    responseTime.add(res.timings.duration);
    sleep(3);
  });
}

export function handleSummary(data) {
  return generateReport(data, 'Soak Test', 'soak');
}

