# Test Reports

This directory contains generated test reports from K6 performance tests.

## Report Types

### HTML Reports (`summary.html`)
Visual reports with charts and graphs showing:
- Request rate over time
- Response time distribution
- Error rates
- Virtual user timeline
- Check results

Open in a web browser to view.

### JSON Reports (`summary.json`)
Raw metrics data in JSON format for:
- CI/CD integration
- Custom analysis tools
- Historical tracking
- Dashboard integration

## Viewing Reports

### HTML Report
```powershell
# Windows
Start-Process reports/summary.html

# Or simply open in browser
.\reports\summary.html
```

### JSON Report
```powershell
# View in terminal
Get-Content reports/summary.json | ConvertFrom-Json | ConvertTo-Json -Depth 10

# Or use any JSON viewer
code reports/summary.json
```

## Report Generation

Reports are automatically generated after each test run using the `handleSummary()` function in test scripts.

To generate reports manually:
```powershell
npm run report
```

## Cleanup

To remove old reports:
```powershell
npm run clean
```

---

**Note**: This directory is auto-generated. Add `reports/` to `.gitignore` if you don't want to commit test results.
