

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { generateReport } from '../utils/report-generator.js';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '2m', target: 10 },   
    { duration: '5m', target: 10 },   
    { duration: '2m', target: 20 },   
    { duration: '5m', target: 20 },   
    { duration: '2m', target: 0 },    
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'],
    http_req_failed: ['rate<0.05'],
    errors: ['rate<0.1'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  group('Load Test Scenario', () => {
    
    let res = http.get(BASE_URL + '/posts');
    let success = check(res, {
      'List posts status 200': (r) => r.status === 200,
      'List has data': (r) => r.json().length > 0,
    });
    errorRate.add(!success);
    sleep(1);

    
    const postId = Math.floor(Math.random() * 100) + 1;
    res = http.get(BASE_URL + '/posts/' + postId);
    success = check(res, {
      'Get post status 200': (r) => r.status === 200,
    });
    errorRate.add(!success);
    sleep(1);

    
    res = http.get(BASE_URL + '/posts/' + postId + '/comments');
    success = check(res, {
      'Comments status 200': (r) => r.status === 200,
    });
    errorRate.add(!success);
    sleep(1);
  });
}

export function handleSummary(data) {
  return generateReport(data, 'Load Test', 'load');
}

