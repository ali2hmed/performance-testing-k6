/**
 * K6 Configuration File
 * Centralized configuration for all test scenarios
 */

export const config = {
  // API Configuration
  api: {
    baseUrl: 'https://jsonplaceholder.typicode.com',
    timeout: '30s',
    userAgent: 'K6-LoadTest/1.0',
  },

  // Performance Thresholds
  thresholds: {
    smoke: {
      http_req_duration: ['p(95)<300'],
      http_req_failed: ['rate<0.01'],
    },
    load: {
      http_req_duration: ['p(95)<500', 'p(99)<1000'],
      http_req_failed: ['rate<0.05'],
    },
    stress: {
      http_req_duration: ['p(95)<1000', 'p(99)<2000'],
      http_req_failed: ['rate<0.1'],
    },
    spike: {
      http_req_duration: ['p(95)<1500'],
      http_req_failed: ['rate<0.1'],
    },
    soak: {
      http_req_duration: ['p(95)<600', 'p(99)<1200'],
      http_req_failed: ['rate<0.05'],
    },
  },

  // VU Configuration
  virtualUsers: {
    smoke: 1,
    load: { min: 10, max: 20 },
    stress: { min: 20, max: 200 },
    spike: { normal: 10, peak: 200 },
    soak: 50,
  },

  // Test Duration
  duration: {
    smoke: '1m',
    load: '15m',
    stress: '20m',
    spike: '5m',
    soak: '30m', // Can be extended to hours
  },

  // Reporting
  reporting: {
    outputDir: './reports',
    formats: ['html', 'json', 'junit'],
  },
};

export default config;
