# GitHub Actions Workflows

This directory contains GitHub Actions workflows for automated CI/CD, testing, and deployment of the BasedDB package.

## Workflows Overview

### 1. CI/CD Pipeline (`ci-cd.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main`
- Release publication

**Jobs:**
- **Test Suite**: Runs tests across Node.js versions (16.x, 18.x, 20.x)
- **Build Package**: Compiles TypeScript and validates build artifacts
- **Publish to NPM**: Publishes package when a release is created
- **Security Audit**: Scans for vulnerabilities
- **Dependency Review**: Reviews dependency changes in PRs

### 2. Automated Release (`release.yml`)

**Triggers:**
- Push to `main` with changes to source files
- Manual workflow dispatch

**Features:**
- Automatic version bumping based on commit messages
- Changelog generation
- GitHub release creation
- Semantic versioning support

**Version Bumping Logic:**
- `feat:` commits → minor version bump
- `fix:` commits → patch version bump
- `breaking:` commits → major version bump
- Default → patch version bump

### 3. Dependency Management (`dependencies.yml`)

**Triggers:**
- Weekly schedule (Mondays at 9 AM UTC)
- Manual workflow dispatch

**Features:**
- Automatic dependency updates
- Security vulnerability scanning
- Outdated package detection

### 4. Code Quality (`code-quality.yml`)

**Triggers:**
- Push to `main` or `develop`
- Pull requests to `main`

**Jobs:**
- **Linting**: ESLint and Prettier checks
- **Type Checking**: TypeScript compilation without emit
- **Test Coverage**: Coverage reports and Codecov integration

## Required Secrets

To use these workflows, you need to configure the following secrets in your GitHub repository:

### NPM Publishing
- `NPM_TOKEN`: NPM authentication token for publishing packages

### Security Scanning (Optional)
- `SNYK_TOKEN`: Snyk API token for vulnerability scanning

## Setup Instructions

### 1. Configure NPM Token

1. Go to [npmjs.com](https://www.npmjs.com) and create an account
2. Generate an access token with "Automation" type
3. Add the token as `NPM_TOKEN` secret in your GitHub repository:
   - Go to Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `NPM_TOKEN`
   - Value: Your NPM token

### 2. Configure Branch Protection (Recommended)

1. Go to Settings → Branches
2. Add a rule for the `main` branch:
   - Require status checks to pass before merging
   - Require branches to be up to date before merging
   - Select the required status checks:
     - `Test Suite`
     - `Build Package`
     - `Code Quality`

### 3. Enable Codecov (Optional)

1. Sign up at [codecov.io](https://codecov.io)
2. Connect your GitHub repository
3. The workflow will automatically upload coverage reports

## Workflow Customization

### Adding New Test Environments

To add more Node.js versions for testing, modify the matrix in `ci-cd.yml`:

```yaml
strategy:
  matrix:
    node-version: [16.x, 18.x, 20.x, 21.x]  # Add new versions here
```

### Customizing Release Logic

Modify the version bumping logic in `release.yml`:

```yaml
# Add custom commit message patterns
if echo "$COMMITS" | grep -qE "^(docs|chore):"; then
  RELEASE_TYPE="patch"
fi
```

### Adding New Quality Checks

Extend the `code-quality.yml` workflow:

```yaml
- name: Run custom quality check
  run: npm run custom-check
```

## Troubleshooting

### Common Issues

1. **NPM Publishing Fails**
   - Check that `NPM_TOKEN` is correctly set
   - Ensure the package version is higher than the current published version
   - Verify the package name is available on NPM

2. **Tests Fail on Different Node Versions**
   - Check if your code uses Node.js version-specific features
   - Update the `engines` field in `package.json` if needed

3. **Workflow Not Triggering**
   - Verify the trigger conditions match your branch names
   - Check if the workflow file is in the correct location (`.github/workflows/`)

### Debug Mode

To enable debug logging, add this to any workflow step:

```yaml
- name: Debug step
  run: echo "Debug info"
  env:
    ACTIONS_STEP_DEBUG: true
```

## Contributing

When adding new workflows or modifying existing ones:

1. Test changes in a separate branch first
2. Update this README if you add new workflows
3. Ensure all workflows follow the same naming conventions
4. Add appropriate error handling and fallbacks
