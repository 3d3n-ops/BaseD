---
name: Bug report
about: Create a report to help us improve
title: '[BUG] '
labels: bug
assignees: ''
---

**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '....'
3. Scroll down to '....'
4. See error

**Expected behavior**
A clear and concise description of what you expected to happen.

**Code example**
```typescript
// Please provide a minimal code example that reproduces the issue
const db = new BasedDB({
  name: 'test-db',
  stores: [
    {
      name: 'test-store',
      keyPath: 'id',
      autoIncrement: true
    }
  ]
});

// Your code here
```

**Environment:**
 - OS: [e.g. Windows 10, macOS 12.0, Ubuntu 20.04]
 - Browser: [e.g. Chrome 95, Firefox 94, Safari 15]
 - Node.js version: [e.g. 16.14.0]
 - BasedDB version: [e.g. 1.0.0]

**Additional context**
Add any other context about the problem here.

**Error messages**
If applicable, paste any error messages or stack traces here.
