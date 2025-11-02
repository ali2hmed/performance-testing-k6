# Utility Scripts

This directory contains helper scripts and utilities for K6 performance testing.

## Available Scripts

(Add custom utility scripts here as needed)

## Examples

### Generate Test Data Script
```javascript
// generate-data.js
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

export function generateUsers(count) {
  const users = [];
  for (let i = 0; i < count; i++) {
    users.push({
      id: i + 1,
      username: `user_${randomString(8)}`,
      email: `user${i}@example.com`,
    });
  }
  return users;
}
```

### CI/CD Integration Script
```powershell
# run-tests.ps1
# Run all tests and collect results

Write-Host "Starting K6 Test Suite..." -ForegroundColor Green

# Run smoke test
Write-Host "Running Smoke Test..." -ForegroundColor Cyan
k6 run tests/smoke.test.js
if ($LASTEXITCODE -ne 0) {
  Write-Host "Smoke test failed!" -ForegroundColor Red
  exit 1
}

# Run load test
Write-Host "Running Load Test..." -ForegroundColor Cyan
k6 run tests/load.test.js
if ($LASTEXITCODE -ne 0) {
  Write-Host "Load test failed!" -ForegroundColor Red
  exit 1
}

Write-Host "All tests completed successfully!" -ForegroundColor Green
```

## Usage

Add your custom scripts here and document them in this README.
