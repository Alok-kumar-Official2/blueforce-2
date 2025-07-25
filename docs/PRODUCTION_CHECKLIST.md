# Production Deployment Checklist

## 🔒 Security & Environment

### ✅ Environment Variables
- [ ] Update `.env` with production API URLs
- [ ] Replace all placeholder values with real credentials
- [ ] Verify `.env` is in `.gitignore`
- [ ] Test all environment variables are loaded correctly

### ✅ API Configuration
- [ ] Change `EXPO_PUBLIC_API_BASE_URL` to production URL
- [ ] Update Supabase URL and keys for production
- [ ] Configure Google OAuth with production client IDs
- [ ] Set up production analytics and monitoring

### ✅ Security Settings
- [ ] Enable HTTPS enforcement
- [ ] Configure proper CORS settings
- [ ] Set up rate limiting
- [ ] Enable security headers

## 🧪 Code Quality

### ✅ Code Review
- [ ] Run `node scripts/code-quality.js`
- [ ] Fix all hardcoded secrets/URLs
- [ ] Remove all console.log statements
- [ ] Resolve all TODO/FIXME comments

### ✅ Testing
- [ ] Run all unit tests
- [ ] Perform integration testing
- [ ] Test on physical devices
- [ ] Verify offline functionality

### ✅ Performance
- [ ] Optimize bundle size
- [ ] Test app performance
- [ ] Check memory usage
- [ ] Verify smooth animations

## 📱 App Configuration

### ✅ App.json Updates
- [ ] Update app version number
- [ ] Set correct bundle identifier
- [ ] Configure proper app icons
- [ ] Set up splash screen

### ✅ Build Configuration
- [ ] Configure EAS build profiles
- [ ] Set up signing certificates
- [ ] Configure app store metadata
- [ ] Test build process

## 🚀 Deployment

### ✅ Pre-deployment
- [ ] Create production build
- [ ] Test production build thoroughly
- [ ] Backup current production version
- [ ] Prepare rollback plan

### ✅ Store Submission
- [ ] Update app store listings
- [ ] Prepare screenshots and metadata
- [ ] Submit for review
- [ ] Monitor submission status

## 📊 Monitoring

### ✅ Analytics
- [ ] Configure production analytics
- [ ] Set up error tracking (Sentry)
- [ ] Monitor app performance
- [ ] Track user engagement

### ✅ Alerts
- [ ] Set up crash alerts
- [ ] Configure performance alerts
- [ ] Monitor API health
- [ ] Track user feedback

## 🔧 Environment-Specific Changes

### Development → Production
```bash
# Update these in .env
EXPO_PUBLIC_API_BASE_URL=https://api.blueforce.app
EXPO_PUBLIC_ENABLE_ANALYTICS=true
EXPO_PUBLIC_DEBUG_MODE=false
```

### Required Production Values
- Google OAuth Client IDs (production)
- Supabase Production URL and Keys
- Analytics Tracking ID
- Sentry DSN for error tracking
- Production API endpoints

## ⚠️ Critical Checks

### Before Deployment
1. **No hardcoded secrets in code**
2. **All environment variables configured**
3. **Production API endpoints working**
4. **App tested on real devices**
5. **Error handling working properly**

### After Deployment
1. **Monitor crash reports**
2. **Check API performance**
3. **Verify user authentication**
4. **Test critical user flows**
5. **Monitor app store reviews**

## 🚨 Emergency Procedures

### If Issues Found
1. **Immediate**: Disable problematic features via feature flags
2. **Short-term**: Deploy hotfix if critical
3. **Long-term**: Root cause analysis and prevention

### Rollback Plan
1. **App Store**: Submit previous version
2. **API**: Revert to previous deployment
3. **Database**: Restore from backup if needed
4. **Users**: Communicate issues and timeline
