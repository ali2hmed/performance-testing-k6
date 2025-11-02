

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Counter } from 'k6/metrics';
import { generateReport } from '../utils/report-generator.js';

const errorRate = new Rate('errors');
const failedRequests = new Counter('failed_requests');

export const options = {
  stages: [
    { duration: '2m', target: 20 },   
    { duration: '3m', target: 50 },   
    { duration: '3m', target: 100 },  
    { duration: '3m', target: 150 },  
    { duration: '3m', target: 200 },  
    { duration: '2m', target: 0 },    
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000', 'p(99)<2000'],
    http_req_failed: ['rate<0.1'],
    errors: ['rate<0.15'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  
  const responses = http.batch([
    ['GET', BASE_URL + '/posts'],
    ['GET', BASE_URL + '/users'],
    ['GET', BASE_URL + '/comments'],
    ['GET', BASE_URL + '/albums'],
  ]);

  responses.forEach((res, index) => {
    const success = check(res, {
      'Request successful': (r) => r.status === 200,
      'Request within limits': (r) => r.timings.duration < 2000,
    });
    
    if (!success) {
      errorRate.add(1);
      failedRequests.add(1);
    } else {
      errorRate.add(0);
    }
  });

  sleep(0.5); 
}

export function handleSummary(data) {
  return generateReport(data, 'Stress Test', 'stress');
}

