

import http from 'k6/http';
import { check, sleep } from 'k6';
import { generateReport } from '../utils/report-generator.js';

export const options = {
  vus: 1,
  duration: '1m',
  thresholds: {
    http_req_duration: ['p(95)<300'],
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  
  const endpoints = [
    '/posts/1',
    '/users/1',
    '/comments/1',
  ];

  endpoints.forEach((endpoint) => {
    const res = http.get(BASE_URL + endpoint);
    check(res, {
      [endpoint + ' - status is 200']: (r) => r.status === 200,
      [endpoint + ' - response time OK']: (r) => r.timings.duration < 500,
    });
  });

  sleep(1);
}

export function handleSummary(data) {
  return generateReport(data, 'Smoke Test', 'smoke');
}

