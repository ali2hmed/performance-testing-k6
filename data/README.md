# Test Data Files

This directory contains test data used by K6 performance tests.

## Files

### `users.json`
Sample user data for testing user-related endpoints:
```json
{
  "id": 1,
  "username": "testuser1",
  "email": "user1@example.com",
  "role": "user"
}
```

### `posts.json`
Sample post data for testing content creation:
```json
{
  "title": "Sample Post",
  "body": "Post content",
  "userId": 1,
  "tags": ["test", "example"]
}
```

## Using Test Data in Scripts

### Import JSON Data
```javascript
import users from '../data/users.json';

export default function () {
  const randomUser = users[Math.floor(Math.random() * users.length)];
  // Use randomUser in your test
}
```

### Generate Dynamic Data
```javascript
import { randomItem } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';
import posts from '../data/posts.json';

export default function () {
  const post = randomItem(posts);
  const payload = JSON.stringify({
    ...post,
    timestamp: Date.now()
  });
  // Use payload in POST request
}
```

## Best Practices

1. **Keep Data Realistic**: Use data that mimics production scenarios
2. **Sufficient Variety**: Include enough variations to avoid caching
3. **Data Size**: Keep files manageable (<10MB for version control)
4. **Sensitive Data**: Never commit real user data or credentials
5. **Parameterization**: Use environment-specific data when needed

## Adding New Data

1. Create a new `.json` file in this directory
2. Format data as an array or object
3. Import in your test scripts
4. Document the structure in this README
