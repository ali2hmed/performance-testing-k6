

import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    
    light_users: {
      executor: 'constant-vus',
      vus: 20,
      duration: '5m',
      exec: 'lightUser',
      tags: { user_type: 'light' },
    },
    
    
    heavy_users: {
      executor: 'constant-vus',
      vus: 10,
      duration: '5m',
      exec: 'heavyUser',
      tags: { user_type: 'heavy' },
    },
    
    
    api_calls: {
      executor: 'constant-arrival-rate',
      rate: 100,
      duration: '5m',
      preAllocatedVUs: 50,
      exec: 'apiUser',
      tags: { user_type: 'api' },
    },
    
    
    power_users: {
      executor: 'ramping-vus',
      startVUs: 5,
      stages: [
        { duration: '1m', target: 5 },
        { duration: '3m', target: 15 },
        { duration: '1m', target: 0 },
      ],
      exec: 'powerUser',
      tags: { user_type: 'power' },
    },
  },
  
  thresholds: {
    'http_req_duration': ['p(95)<500'],
    'http_req_duration{user_type:light}': ['p(95)<300'],
    'http_req_duration{user_type:heavy}': ['p(95)<800'],
    'http_req_duration{user_type:api}': ['p(95)<400'],
    'http_req_failed': ['rate<0.05'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';


export function lightUser() {
  const res = http.get(`${BASE_URL}/posts/1`);
  
  check(res, {
    'light user - status OK': (r) => r.status === 200,
  });
  
  sleep(3); 
}


export function heavyUser() {
  const responses = http.batch([
    ['GET', `${BASE_URL}/posts`],
    ['GET', `${BASE_URL}/users`],
    ['GET', `${BASE_URL}/comments?_limit=20`],
    ['GET', `${BASE_URL}/albums?_limit=10`],
  ]);
  
  responses.forEach((res, index) => {
    check(res, {
      [`heavy user - request ${index + 1} OK`]: (r) => r.status === 200,
    });
  });
  
  sleep(1); 
}


export function apiUser() {
  const postId = Math.floor(Math.random() * 100) + 1;
  const res = http.get(`${BASE_URL}/posts/${postId}`);
  
  check(res, {
    'api user - status OK': (r) => r.status === 200,
    'api user - fast response': (r) => r.timings.duration < 500,
  });
  
  sleep(0.5); 
}


export function powerUser() {
  
  const createPayload = JSON.stringify({
    title: `Power User Post ${Date.now()}`,
    body: 'Complex operation test',
    userId: Math.floor(Math.random() * 10) + 1,
  });
  
  const createRes = http.post(`${BASE_URL}/posts`, createPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(createRes, {
    'power user - create OK': (r) => r.status === 201,
  });
  
  sleep(1);
  
  
  const postId = Math.floor(Math.random() * 100) + 1;
  const readRes = http.get(`${BASE_URL}/posts/${postId}`);
  
  check(readRes, {
    'power user - read OK': (r) => r.status === 200,
  });
  
  sleep(1);
  
  
  const updatePayload = JSON.stringify({
    title: 'Updated by Power User',
    body: 'Updated content',
    userId: 1,
  });
  
  const updateRes = http.put(`${BASE_URL}/posts/${postId}`, updatePayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  
  check(updateRes, {
    'power user - update OK': (r) => r.status === 200,
  });
  
  sleep(2);
}

export function handleSummary(data) {
  console.log('\n=== CONCURRENT USERS TEST SUMMARY ===');
  console.log(`Total VUs: ${data.metrics.vus?.values?.max || 0}`);
  console.log(`Total Requests: ${data.metrics.http_reqs?.values?.count || 0}`);
  console.log(`Success Rate: ${((1 - (data.metrics.http_req_failed?.values?.rate || 0)) * 100).toFixed(2)}%`);
  
  return {
    'reports/concurrent-summary.json': JSON.stringify(data, null, 2),
  };
}

