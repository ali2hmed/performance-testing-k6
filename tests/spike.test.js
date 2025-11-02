

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { generateReport } from '../utils/report-generator.js';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '30s', target: 10 },   
    { duration: '30s', target: 200 },  
    { duration: '2m', target: 200 },   
    { duration: '30s', target: 10 },   
    { duration: '1m', target: 0 },     
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000', 'p(99)<3000'],
    http_req_failed: ['rate<0.15'],
    errors: ['rate<0.2'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  const responses = http.batch([
    ['GET', BASE_URL + '/posts'],
    ['GET', BASE_URL + '/users'],
    ['GET', BASE_URL + '/comments?_limit=10'],
  ]);

  const allSuccess = responses.every(r => r.status === 200);
  check(responses[0], {
    'All spike requests successful': () => allSuccess,
    'Response times acceptable': () => 
      responses.every(r => r.timings.duration < 3000),
  });

  errorRate.add(!allSuccess);

  sleep(0.1); 
}

export function handleSummary(data) {
  return generateReport(data, 'Spike Test', 'spike');
}

