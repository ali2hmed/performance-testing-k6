

import http from 'k6/http';
import { check, group, sleep } from 'k6';

export const options = {
  vus: 50,
  duration: '5m',
  thresholds: {
    'http_req_duration{workflow:user_journey}': ['p(95)<500'],
    'checks{workflow:user_journey}': ['rate>0.95'],
    'http_req_failed': ['rate<0.05'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  group('User Journey - Browse and Comment', () => {
    
    
    group('Browse Posts', () => {
      const posts = http.get(`${BASE_URL}/posts`, {
        tags: { workflow: 'user_journey', step: 'browse_posts' },
      });
      
      check(posts, {
        'Homepage loaded': (r) => r.status === 200,
        'Has posts': (r) => r.json().length > 0,
        'Response time acceptable': (r) => r.timings.duration < 500,
      });
      
      sleep(1); 
    });
    
    
    group('View Post Details', () => {
      const postId = Math.floor(Math.random() * 100) + 1;
      const post = http.get(`${BASE_URL}/posts/${postId}`, {
        tags: { workflow: 'user_journey', step: 'view_post' },
      });
      
      check(post, {
        'Post loaded': (r) => r.status === 200,
        'Has title': (r) => r.json('title') !== undefined,
        'Has body': (r) => r.json('body') !== undefined,
      });
      
      sleep(2); 
    });
    
    
    group('View Comments', () => {
      const postId = Math.floor(Math.random() * 100) + 1;
      const comments = http.get(`${BASE_URL}/posts/${postId}/comments`, {
        tags: { workflow: 'user_journey', step: 'view_comments' },
      });
      
      check(comments, {
        'Comments loaded': (r) => r.status === 200,
        'Has comments array': (r) => Array.isArray(r.json()),
      });
      
      sleep(1); 
    });
    
    
    group('Post Comment', () => {
      const postId = Math.floor(Math.random() * 100) + 1;
      const newComment = JSON.stringify({
        postId: postId,
        name: 'K6 Test User',
        email: 'test@k6.io',
        body: 'This is a test comment from K6 load testing',
      });
      
      const postComment = http.post(
        `${BASE_URL}/comments`,
        newComment,
        {
          headers: { 'Content-Type': 'application/json' },
          tags: { workflow: 'user_journey', step: 'post_comment' },
        }
      );
      
      check(postComment, {
        'Comment posted': (r) => r.status === 201,
        'Comment has ID': (r) => r.json('id') !== undefined,
      });
      
      sleep(1);
    });
    
    
    group('View User Profile', () => {
      const userId = Math.floor(Math.random() * 10) + 1;
      const user = http.get(`${BASE_URL}/users/${userId}`, {
        tags: { workflow: 'user_journey', step: 'view_profile' },
      });
      
      check(user, {
        'User profile loaded': (r) => r.status === 200,
        'Has user details': (r) => r.json('name') !== undefined,
      });
      
      sleep(1);
    });
  });
}

export function handleSummary(data) {
  return {
    'reports/workflow-summary.json': JSON.stringify(data, null, 2),
    stdout: `
=== WORKFLOW TEST RESULTS ===
Total Requests: ${data.metrics.http_reqs.values.count}
Success Rate: ${((1 - data.metrics.http_req_failed.values.rate) * 100).toFixed(2)}%
Avg Response Time: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms
P95 Response Time: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms
`,
  };
}

