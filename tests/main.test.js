

import http from 'k6/http';
import { check, group, sleep } from 'k6';
import { Rate, Trend, Counter, Gauge } from 'k6/metrics';
import { htmlReport } from "https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";



const BASE_URL = 'https://jsonplaceholder.typicode.com';


const errorRate = new Rate('errors');
const successRate = new Rate('success_rate');
const apiResponseTime = new Trend('api_response_time');
const activeUsers = new Gauge('active_users');
const totalRequests = new Counter('total_requests');


const TEST_DATA = {
  users: [
    { id: 1, name: 'Leanne Graham' },
    { id: 2, name: 'Ervin Howell' },
    { id: 3, name: 'Clementine Bauch' }
  ],
  posts: [
    { userId: 1, title: 'Performance Test Post', body: 'This is a test post for K6' }
  ]
};



export const options = {
  
  scenarios: {
    
    smoke_test: {
      executor: 'constant-vus',
      vus: 1,
      duration: '30s',
      tags: { test_type: 'smoke' },
      exec: 'smokeTest',
      startTime: '0s',
    },

    
    load_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 20 },   
        { duration: '3m', target: 20 },   
        { duration: '1m', target: 0 },    
      ],
      tags: { test_type: 'load' },
      exec: 'loadTest',
      startTime: '35s', 
    },

    
    stress_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '1m', target: 50 },   
        { duration: '2m', target: 50 },   
        { duration: '1m', target: 100 },  
        { duration: '2m', target: 100 },  
        { duration: '1m', target: 0 },    
      ],
      tags: { test_type: 'stress' },
      exec: 'stressTest',
      startTime: '6m', 
    },

    
    spike_test: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '10s', target: 5 },    
        { duration: '10s', target: 100 },  
        { duration: '30s', target: 100 },  
        { duration: '10s', target: 5 },    
        { duration: '10s', target: 0 },    
      ],
      tags: { test_type: 'spike' },
      exec: 'spikeTest',
      startTime: '14m', 
    },

    
    soak_test: {
      executor: 'constant-vus',
      vus: 30,
      duration: '5m',
      tags: { test_type: 'soak' },
      exec: 'soakTest',
      startTime: '16m', 
    },
  },

  
  thresholds: {
    
    'http_req_duration': ['p(95)<500', 'p(99)<1000'], 
    'http_req_failed': ['rate<0.05'],                  
    
    
    'errors': ['rate<0.1'],                            
    'success_rate': ['rate>0.95'],                     
    'api_response_time': ['p(95)<600'],                
    
    
    'http_req_duration{test_type:smoke}': ['p(95)<300'],
    'http_req_duration{test_type:load}': ['p(95)<500'],
    'http_req_duration{test_type:stress}': ['p(95)<1000'],
  },

  
  noConnectionReuse: false,
  userAgent: 'K6-LoadTest/1.0',
  insecureSkipTLSVerify: true,
};



export function setup() {
  console.log('🚀 Starting K6 Load Testing Suite');
  console.log(`📊 Testing: ${BASE_URL}`);
  console.log(`⏰ Test Start Time: ${new Date().toISOString()}`);
  
  
  const response = http.get(`${BASE_URL}/posts/1`);
  if (response.status !== 200) {
    throw new Error('API is not accessible!');
  }
  
  return {
    startTime: new Date().toISOString(),
    testData: TEST_DATA
  };
}

export function teardown(data) {
  console.log('✅ Test Suite Completed');
  console.log(`⏰ Test End Time: ${new Date().toISOString()}`);
  console.log(`📊 Duration: Started at ${data.startTime}`);
}




export function smokeTest() {
  group('🔥 Smoke Test - Basic Functionality', () => {
    
    const postsResponse = http.get(`${BASE_URL}/posts/1`);
    check(postsResponse, {
      'GET /posts status is 200': (r) => r.status === 200,
      'GET /posts has data': (r) => r.json('id') !== undefined,
    });

    
    const usersResponse = http.get(`${BASE_URL}/users/1`);
    check(usersResponse, {
      'GET /users status is 200': (r) => r.status === 200,
      'GET /users has name': (r) => r.json('name') !== undefined,
    });

    activeUsers.add(1);
    totalRequests.add(2);
    
    sleep(1);
  });
}


export function loadTest() {
  group('📊 Load Test - Normal Traffic', () => {
    
    
    
    const listResponse = http.get(`${BASE_URL}/posts`);
    const listCheck = check(listResponse, {
      'List posts status 200': (r) => r.status === 200,
      'List has posts': (r) => r.json().length > 0,
    });
    
    errorRate.add(!listCheck);
    successRate.add(listCheck);
    apiResponseTime.add(listResponse.timings.duration);
    
    sleep(1);
    
    
    const postId = Math.floor(Math.random() * 100) + 1;
    const postResponse = http.get(`${BASE_URL}/posts/${postId}`);
    const postCheck = check(postResponse, {
      'Get post status 200': (r) => r.status === 200,
      'Post has title': (r) => r.json('title') !== undefined,
    });
    
    errorRate.add(!postCheck);
    successRate.add(postCheck);
    
    sleep(1);
    
    
    const commentsResponse = http.get(`${BASE_URL}/posts/${postId}/comments`);
    check(commentsResponse, {
      'Comments status 200': (r) => r.status === 200,
      'Has comments': (r) => r.json().length >= 0,
    });
    
    activeUsers.add(__VU);
    totalRequests.add(3);
    
    sleep(2);
  });
}


export function stressTest() {
  group('💪 Stress Test - High Load', () => {
    const responses = http.batch([
      ['GET', `${BASE_URL}/posts`],
      ['GET', `${BASE_URL}/users`],
      ['GET', `${BASE_URL}/comments`],
      ['GET', `${BASE_URL}/albums`],
      ['GET', `${BASE_URL}/photos?_limit=10`],
    ]);
    
    responses.forEach((response, index) => {
      const success = check(response, {
        [`Batch request ${index + 1} success`]: (r) => r.status === 200,
        [`Batch request ${index + 1} fast`]: (r) => r.timings.duration < 1000,
      });
      
      errorRate.add(!success);
      successRate.add(success);
      apiResponseTime.add(response.timings.duration);
    });
    
    activeUsers.add(__VU);
    totalRequests.add(5);
    
    sleep(0.5); 
  });
}


export function spikeTest() {
  group('⚡ Spike Test - Traffic Surge', () => {
    
    const urls = [
      `${BASE_URL}/posts/${Math.floor(Math.random() * 100) + 1}`,
      `${BASE_URL}/users/${Math.floor(Math.random() * 10) + 1}`,
      `${BASE_URL}/comments?postId=${Math.floor(Math.random() * 100) + 1}`,
    ];
    
    const responses = http.batch(urls.map(url => ['GET', url]));
    
    const allSuccess = responses.every(r => r.status === 200);
    check(responses[0], {
      'Spike - All requests successful': () => allSuccess,
      'Spike - Response time acceptable': () => 
        responses.every(r => r.timings.duration < 2000),
    });
    
    errorRate.add(!allSuccess);
    successRate.add(allSuccess);
    
    activeUsers.add(__VU);
    totalRequests.add(3);
    
    sleep(0.1); 
  });
}


export function soakTest() {
  group('🏊 Soak Test - Endurance', () => {
    
    
    
    const createPayload = JSON.stringify({
      title: 'Soak Test Post',
      body: 'Testing system stability over time',
      userId: Math.floor(Math.random() * 10) + 1,
    });
    
    const createResponse = http.post(`${BASE_URL}/posts`, createPayload, {
      headers: { 'Content-Type': 'application/json' },
    });
    
    const createCheck = check(createResponse, {
      'POST create status 201': (r) => r.status === 201,
      'POST returns id': (r) => r.json('id') !== undefined,
    });
    
    errorRate.add(!createCheck);
    successRate.add(createCheck);
    
    sleep(1);
    
    
    const readResponse = http.get(`${BASE_URL}/posts?_limit=20`);
    check(readResponse, {
      'GET list during soak': (r) => r.status === 200,
      'Response time stable': (r) => r.timings.duration < 1000,
    });
    
    activeUsers.add(__VU);
    totalRequests.add(2);
    
    sleep(2);
  });
}




export function crudTest() {
  group('📝 CRUD Operations', () => {
    
    const createPayload = JSON.stringify({
      title: 'Test Post',
      body: 'Test Body',
      userId: 1,
    });
    
    const createRes = http.post(`${BASE_URL}/posts`, createPayload, {
      headers: { 'Content-Type': 'application/json' },
    });
    
    check(createRes, {
      'CREATE: Status 201': (r) => r.status === 201,
      'CREATE: Has ID': (r) => r.json('id') !== undefined,
    });
    
    const newId = createRes.json('id');
    
    
    const readRes = http.get(`${BASE_URL}/posts/${newId}`);
    check(readRes, {
      'READ: Status 200': (r) => r.status === 200,
    });
    
    
    const updatePayload = JSON.stringify({
      title: 'Updated Title',
      body: 'Updated Body',
      userId: 1,
    });
    
    const updateRes = http.put(`${BASE_URL}/posts/${newId}`, updatePayload, {
      headers: { 'Content-Type': 'application/json' },
    });
    
    check(updateRes, {
      'UPDATE: Status 200': (r) => r.status === 200,
    });
    
    
    const deleteRes = http.del(`${BASE_URL}/posts/${newId}`);
    check(deleteRes, {
      'DELETE: Status 200': (r) => r.status === 200,
    });
    
    totalRequests.add(4);
    sleep(1);
  });
}



export function handleSummary(data) {
  return {
    'reports/summary.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
    'reports/summary.json': JSON.stringify(data),
  };
}




function getRandomTestData() {
  return {
    userId: Math.floor(Math.random() * 10) + 1,
    title: `Test Post ${Date.now()}`,
    body: `This is a test post created at ${new Date().toISOString()}`,
  };
}


function logProgress(message) {
  if (__ITER % 10 === 0) { 
    console.log(`[VU ${__VU}, Iter ${__ITER}] ${message}`);
  }
}

