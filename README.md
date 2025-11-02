# 🚀 K6 Performance Testing Project

A comprehensive performance testing suite using [Grafana K6](https://k6.io/) for API load testing, stress testing, and performance benchmarking.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Project Structure](#project-structure)
- [Test Scenarios](#test-scenarios)
- [Running Tests](#running-tests)
- [Configuration](#configuration)
- [Reports](#reports)
- [Best Practices](#best-practices)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

This project provides a complete K6 testing framework with pre-configured test scenarios for comprehensive performance testing of APIs. It includes smoke tests, load tests, stress tests, spike tests, and soak tests.

**Target API**: JSONPlaceholder (demo REST API)  
**Framework**: Grafana K6  
**Language**: JavaScript (ES6+)

## ✨ Features

- ✅ **5 Test Scenarios**: Smoke, Load, Stress, Spike, and Soak tests
- 📊 **Custom Metrics**: Error rates, success rates, response times
- 🎯 **Performance Thresholds**: Configurable SLA monitoring
- 📈 **HTML Reports**: Beautiful test reports with visualizations
- 🔄 **Batch Requests**: Optimized parallel request handling
- 🎨 **Organized Structure**: Clean, maintainable test organization
- ⚙️ **Flexible Configuration**: JSON-based settings management

## 📦 Prerequisites

- **K6**: Version 0.45.0 or higher
- **Operating System**: Windows, macOS, or Linux
- **Optional**: Node.js (for npm scripts)

## 🛠️ Installation

### Step 1: Install K6

#### Windows (Using winget)
```powershell
winget install k6 --source winget
```

#### Windows (Using Chocolatey)
```powershell
choco install k6
```

#### macOS (Using Homebrew)
```bash
brew install k6
```

#### Linux (Debian/Ubuntu)
```bash
sudo gpg -k
sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

### Step 2: Verify Installation
```powershell
k6 version
```

### Step 3: Clone or Download Project
```powershell
# If using Git
git clone <your-repo-url>
cd performance-testing-k6

# Or simply navigate to the project directory
cd performance-testing-k6
```

## 📁 Project Structure

```
performance-testing-k6/
├── .github/
│   └── copilot-instructions.md    # AI assistant guidelines
├── tests/
│   ├── main.test.js               # Comprehensive test suite
│   ├── smoke.test.js              # Smoke tests
│   ├── load.test.js               # Load tests
│   ├── stress.test.js             # Stress tests
│   ├── spike.test.js              # Spike tests
│   └── soak.test.js               # Soak tests
├── config/
│   ├── config.js                  # JavaScript configuration
│   └── settings.json              # JSON settings
├── data/
│   ├── users.json                 # Test user data
│   └── posts.json                 # Test post data
├── reports/                       # Generated test reports (auto-created)
│   ├── summary.html
│   └── summary.json
├── scripts/                       # Utility scripts
├── package.json                   # NPM scripts and metadata
└── README.md                      # This file
```

## 🧪 Test Scenarios

### 1️⃣ Smoke Test
**Purpose**: Verify basic functionality with minimal load  
**Duration**: 1 minute  
**Virtual Users**: 1  
**Use Case**: Quick sanity check before running full tests

```powershell
npm run test:smoke
```

### 2️⃣ Load Test
**Purpose**: Test system under normal expected load  
**Duration**: 15 minutes  
**Virtual Users**: 10-20 (ramping)  
**Use Case**: Validate performance under typical traffic

```powershell
npm run test:load
```

### 3️⃣ Stress Test
**Purpose**: Find system breaking point  
**Duration**: 20 minutes  
**Virtual Users**: 20-200 (progressive increase)  
**Use Case**: Determine maximum capacity

```powershell
npm run test:stress
```

### 4️⃣ Spike Test
**Purpose**: Test sudden traffic surges  
**Duration**: 5 minutes  
**Virtual Users**: 10 → 200 → 10 (rapid spike)  
**Use Case**: Validate auto-scaling and recovery

```powershell
npm run test:spike
```

### 5️⃣ Soak Test
**Purpose**: Test stability over extended period  
**Duration**: 30 minutes (configurable to hours)  
**Virtual Users**: 50 (constant)  
**Use Case**: Find memory leaks and degradation

```powershell
npm run test:soak
```

### 6️⃣ Breakpoint Test
**Purpose**: Find absolute system breaking point  
**Duration**: 8+ minutes  
**Pattern**: Progressive arrival rate increase  
**Use Case**: Determine maximum system capacity

```powershell
npm run test:breakpoint
```

### 7️⃣ Workflow Test
**Purpose**: Test complete user journeys  
**Duration**: 5 minutes  
**Virtual Users**: 50  
**Use Case**: Validate realistic user interactions

```powershell
npm run test:workflow
```

### 8️⃣ Monitoring Test
**Purpose**: Detailed metrics collection  
**Duration**: 5 minutes  
**Virtual Users**: 30  
**Use Case**: Real-time monitoring and alerting

```powershell
npm run test:monitoring
```

### 9️⃣ Concurrent Users Test
**Purpose**: Multiple user types simultaneously  
**Duration**: 5 minutes  
**Pattern**: Light, heavy, API, and power users  
**Use Case**: Mixed workload simulation

```powershell
npm run test:concurrent
```

### 🔟 Authentication Test
**Purpose**: Test auth flows and authorized requests  
**Duration**: 3 minutes  
**Virtual Users**: 20  
**Use Case**: Login, authenticated operations, logout

```powershell
npm run test:auth
```

## 🚀 Running Tests

### Using NPM Scripts (Recommended)

```powershell
# Run all test scenarios (comprehensive suite)
npm test

# Run individual tests
npm run test:smoke
npm run test:load
npm run test:stress
npm run test:spike
npm run test:soak

# Generate detailed reports
npm run report

# Clean old reports
npm run clean
```

### Using K6 Directly

```powershell
# Run main test suite
k6 run tests/main.test.js

# Run with custom VUs and duration
k6 run --vus 10 --duration 30s tests/smoke.test.js

# Run with JSON output
k6 run --out json=reports/results.json tests/load.test.js

# Run in cloud (requires k6 cloud account)
k6 cloud tests/main.test.js
```

### Advanced Options

```powershell
# Run with environment variables
k6 run -e BASE_URL=https://api.example.com tests/main.test.js

# Run with custom thresholds
k6 run --threshold http_req_duration=p(95)<200 tests/load.test.js

# Run with specific scenario
k6 run --scenario smoke_test tests/main.test.js

# Disable colors (for CI/CD)
k6 run --no-color tests/main.test.js

# Quiet mode
k6 run --quiet tests/main.test.js
```

## ⚙️ Configuration

### Modifying Test Parameters

Edit `config/config.js` to adjust:
- Virtual users count
- Test duration
- Ramp-up/ramp-down stages
- Performance thresholds
- API endpoints

Example:
```javascript
export const config = {
  virtualUsers: {
    load: { min: 20, max: 50 }, // Increase from 10-20
  },
  duration: {
    load: '30m', // Increase from 15m
  },
};
```

### Custom Environment Variables

```powershell
# Set custom base URL
$env:BASE_URL="https://api.example.com"; k6 run tests/main.test.js

# Set custom duration
$env:TEST_DURATION="10m"; k6 run tests/load.test.js
```

### Thresholds Configuration

Edit thresholds in test files or `config/settings.json`:
```json
{
  "thresholds": {
    "response_time": {
      "p95": 500,
      "p99": 1000
    },
    "error_rate": {
      "max": 0.05
    }
  }
}
```

## 📊 Reports

### HTML Reports
After running tests, open `reports/summary.html` in a browser for detailed visualizations including:
- Request rate over time
- Response time percentiles
- Error rate trends
- Virtual user timeline
- Check success rates

### JSON Reports
`reports/summary.json` contains raw metrics data for:
- CI/CD integration
- Custom analysis
- Historical comparison
- Dashboard integration

### Console Output
K6 provides real-time metrics during test execution:
```
✓ GET /posts status is 200
✓ List has posts

checks.........................: 100.00% ✓ 1200      ✗ 0   
http_req_duration..............: avg=156ms  min=89ms  med=142ms  max=456ms  p(95)=298ms
http_reqs......................: 1200     20/s
```

## 📝 Best Practices

### Test Design
1. **Start Small**: Begin with smoke tests before running full load tests
2. **Gradual Ramp-Up**: Use stages to gradually increase load
3. **Realistic Think Time**: Add appropriate `sleep()` between requests
4. **Data Variation**: Use randomized test data to simulate real users

### Performance Optimization
1. **Batch Requests**: Use `http.batch()` for parallel requests
2. **Connection Reuse**: Keep `noConnectionReuse: false` in production tests
3. **Minimal Logging**: Reduce logging in high-load scenarios
4. **Efficient Checks**: Use specific checks instead of complex validations

### Threshold Setting
1. **Baseline First**: Run tests to establish baselines before setting thresholds
2. **Realistic SLAs**: Set achievable thresholds based on business requirements
3. **Multiple Percentiles**: Monitor p95, p99 along with averages
4. **Error Budgets**: Allow small error rates (e.g., <1%) for graceful degradation

### CI/CD Integration
```yaml
# Example GitHub Actions workflow
- name: Run K6 Load Tests
  run: k6 run --out json=results.json tests/load.test.js
  
- name: Check Thresholds
  run: |
    if [ $? -ne 0 ]; then
      echo "Performance thresholds failed!"
      exit 1
    fi
```

## 🔧 Troubleshooting

### Issue: K6 command not found
**Solution**: 
```powershell
# Reinstall K6
winget install k6 --source winget

# Add to PATH if needed
$env:Path += ";C:\Program Files\k6"
```

### Issue: High error rates
**Possible Causes**:
- API rate limiting
- Network issues
- Server overload
- Invalid test data

**Solution**: 
- Reduce virtual users
- Add longer sleep times
- Check API logs
- Verify test data

### Issue: Slow test execution
**Solution**:
- Reduce duration for initial tests
- Use smaller VU counts
- Check network connectivity
- Run from closer geographic location

### Issue: Reports not generating
**Solution**:
```powershell
# Create reports directory manually
New-Item -ItemType Directory -Path reports -Force

# Verify write permissions
Test-Path -Path ".\reports" -PathType Container
```

## 🎓 Learning Resources

- [K6 Official Documentation](https://k6.io/docs/)
- [K6 Examples](https://k6.io/docs/examples/)
- [Performance Testing Best Practices](https://k6.io/docs/testing-guides/performance-testing-best-practices/)
- [K6 Cloud](https://k6.io/cloud/)

## 📄 License

MIT License - feel free to use this project for your testing needs.

## 🤝 Contributing

Contributions welcome! Please feel free to submit pull requests or open issues.

## 📧 Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review [K6 Documentation](https://k6.io/docs/)
3. Open an issue in this repository

---

**Happy Performance Testing! 🚀**
