# GitHub Deployment Guide

## 🚀 Pre-Deployment Checklist

### ✅ Files to Keep in Repository
```
✅ .env.example                    # Template for environment variables
✅ src/config/api.js               # Centralized API configuration
✅ src/config/security.js          # Security configuration
✅ src/utils/logger.js             # Production logging system
✅ sonar-project.properties        # SonarQube configuration
✅ scripts/code-quality.js         # Code quality checks
✅ docs/SECURITY.md               # Security documentation
✅ docs/PRODUCTION_CHECKLIST.md   # Production deployment guide
✅ docs/GITHUB_DEPLOYMENT.md      # This file
```

### ❌ Files Excluded from Repository (.gitignore)
```
❌ .env                           # Your actual environment variables
❌ .env.local, .env.production    # Environment-specific files
❌ *.key, *.pem, *.p12           # Certificate and key files
❌ google-services.json          # Google services configuration
❌ GoogleService-Info.plist      # iOS Google services
❌ coverage/                     # Test coverage reports
❌ .sonar/, .scannerwork/        # SonarQube analysis files
❌ dist/, build/, out/           # Build artifacts
```

## 🔧 Before Pushing to GitHub

### 1. Verify Environment Variables
```bash
# Check that .env is NOT in your repository
git status
# Should NOT show .env file

# Verify .env.example exists and is up to date
cat .env.example
```

### 2. Run Final Quality Check
```bash
# Run code quality check
node scripts/code-quality.js

# Should show:
# ✅ No hardcoded secrets found
# ✅ Environment config: ✅
```

### 3. Test Build Process
```bash
# Clear cache and test build
npx expo start --clear

# Should build successfully without errors
```

## 📤 GitHub Repository Setup

### 1. Initialize Git Repository
```bash
git init
git add .
git commit -m "Initial commit: Blueforce mobile app"
```

### 2. Create GitHub Repository
```bash
# Create repository on GitHub, then:
git remote add origin https://github.com/yourusername/blueforce-mobile.git
git branch -M main
git push -u origin main
```

### 3. Set Up Repository Secrets
In GitHub repository settings → Secrets and variables → Actions:

```
EXPO_PUBLIC_API_BASE_URL=https://api.blueforce.app
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_google_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_ios_client_id
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_ANALYTICS_TRACKING_ID=your_analytics_id
EXPO_PUBLIC_SENTRY_DSN=your_sentry_dsn
```

## 🔒 Security Best Practices

### ✅ What's Safe to Commit
- Source code files
- Configuration templates (.env.example)
- Documentation
- Build scripts
- Test files
- Public assets

### ❌ Never Commit These
- Environment variables (.env)
- API keys and secrets
- Database credentials
- Certificate files
- Personal access tokens
- Build artifacts

## 🚀 Deployment Workflows

### Development Workflow
```bash
# 1. Create feature branch
git checkout -b feature/new-feature

# 2. Make changes
# 3. Test locally
npx expo start

# 4. Run quality checks
node scripts/code-quality.js

# 5. Commit and push
git add .
git commit -m "Add new feature"
git push origin feature/new-feature

# 6. Create pull request
```

### Production Deployment
```bash
# 1. Merge to main branch
# 2. Tag release
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0

# 3. Deploy using EAS Build or Expo
npx eas build --platform all
```

## 📊 Continuous Integration

### GitHub Actions Workflow
Create `.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  quality-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install
      - run: node scripts/code-quality.js
      - run: npx expo export --platform web
```

## 🔍 Post-Deployment Verification

### 1. Repository Health Check
- [ ] .env file not visible in repository
- [ ] All secrets in GitHub repository secrets
- [ ] .env.example file present and updated
- [ ] README.md includes setup instructions

### 2. Security Verification
- [ ] No hardcoded API keys in code
- [ ] All sensitive files in .gitignore
- [ ] SonarQube analysis passes
- [ ] No credentials in commit history

### 3. Build Verification
- [ ] Fresh clone builds successfully
- [ ] Environment variables load correctly
- [ ] All features work as expected
- [ ] No missing dependencies

## 🆘 Emergency Procedures

### If Secrets Were Accidentally Committed
```bash
# 1. Immediately rotate all exposed secrets
# 2. Remove from git history
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env' \
  --prune-empty --tag-name-filter cat -- --all

# 3. Force push (DANGEROUS - coordinate with team)
git push origin --force --all
```

### If Build Fails After Deployment
```bash
# 1. Check environment variables
# 2. Verify .env.example matches required variables
# 3. Check import paths
# 4. Run local quality check
node scripts/code-quality.js
```
