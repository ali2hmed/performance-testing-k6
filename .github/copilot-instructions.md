# K6 Performance Testing Project - Copilot Instructions

## Project Overview
This is a K6 performance testing project for API load testing, stress testing, and performance benchmarking.

## Technology Stack
- **Testing Framework**: K6 (Grafana k6)
- **Language**: JavaScript (ES6+)
- **API Target**: JSONPlaceholder (demo API)
- **Reporting**: HTML reports, JSON summaries

## Project Structure
- `tests/` - Test scripts organized by type
- `config/` - Configuration files
- `reports/` - Test execution reports
- `scripts/` - Utility scripts
- `data/` - Test data files

## Coding Standards
- Use ES6 modules and modern JavaScript features
- Follow k6 best practices for metrics and thresholds
- Include comprehensive checks in all test scenarios
- Document test scenarios with clear comments
- Use meaningful variable and function names

## Testing Guidelines
- **Smoke Tests**: Minimal load to verify functionality
- **Load Tests**: Normal expected traffic patterns
- **Stress Tests**: Push system to breaking point
- **Spike Tests**: Sudden traffic surges
- **Soak Tests**: Extended duration for stability

## Performance Thresholds
- 95th percentile response time < 500ms
- 99th percentile response time < 1000ms
- Error rate < 5%
- Success rate > 95%

## Common Commands
- Run all tests: `k6 run tests/main.test.js`
- Run specific scenario: Use k6 options
- Generate reports: Reports auto-generated in `/reports`

## Dependencies
- K6 runtime (installed via package manager)
- No npm dependencies required for basic k6 tests
