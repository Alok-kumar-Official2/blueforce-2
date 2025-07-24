# Deployment Guide

This guide covers how to deploy the Blueforce mobile application to various platforms.

## Prerequisites

- Expo CLI installed globally
- Expo account (for EAS Build)
- Apple Developer Account (for iOS)
- Google Play Console Account (for Android)

## Environment Setup

### 1. Install EAS CLI

```bash
npm install -g @expo/eas-cli
```

### 2. Login to Expo

```bash
eas login
```

### 3. Configure EAS

```bash
eas build:configure
```

This will create an `eas.json` file in your project root.

## Build Configuration

### eas.json Example

```json
{
  "cli": {
    "version": ">= 3.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview"
    },
    "production": {
      "channel": "production"
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCD123456"
      },
      "android": {
        "serviceAccountKeyPath": "./path/to/service-account-key.json",
        "track": "production"
      }
    }
  }
}
```

## Building

### Development Build

For internal testing and development:

```bash
# iOS
eas build --platform ios --profile development

# Android
eas build --platform android --profile development

# Both platforms
eas build --platform all --profile development
```

### Preview Build

For stakeholder review and testing:

```bash
# iOS
eas build --platform ios --profile preview

# Android
eas build --platform android --profile preview
```

### Production Build

For app store submission:

```bash
# iOS
eas build --platform ios --profile production

# Android
eas build --platform android --profile production
```

## Environment Variables

Set environment variables for different build profiles:

```bash
# Set environment variables
eas secret:create --scope project --name API_BASE_URL --value "https://api.blueforce.app"
eas secret:create --scope project --name GOOGLE_WEB_CLIENT_ID --value "your-client-id"
```

## App Store Submission

### iOS App Store

1. **Prepare App Store Connect**
   - Create app record in App Store Connect
   - Configure app information, pricing, and availability
   - Add app screenshots and metadata

2. **Build and Submit**
   ```bash
   # Build for production
   eas build --platform ios --profile production
   
   # Submit to App Store
   eas submit --platform ios --profile production
   ```

3. **Review Process**
   - Monitor submission status in App Store Connect
   - Respond to any review feedback
   - Release when approved

### Google Play Store

1. **Prepare Google Play Console**
   - Create app in Google Play Console
   - Configure store listing
   - Set up content rating and pricing

2. **Build and Submit**
   ```bash
   # Build for production
   eas build --platform android --profile production
   
   # Submit to Google Play
   eas submit --platform android --profile production
   ```

3. **Release Management**
   - Use internal testing track first
   - Promote to closed testing, then open testing
   - Finally promote to production

## Over-the-Air Updates

Use Expo Updates for quick fixes and feature updates:

### 1. Configure Updates

In `app.config.js`:

```javascript
export default {
  expo: {
    // ... other config
    updates: {
      url: "https://u.expo.dev/[your-project-id]"
    },
    runtimeVersion: {
      policy: "sdkVersion"
    }
  }
};
```

### 2. Publish Updates

```bash
# Publish to preview channel
eas update --channel preview --message "Bug fixes and improvements"

# Publish to production channel
eas update --channel production --message "New features and bug fixes"
```

## Monitoring and Analytics

### 1. Error Tracking

Configure Sentry for error tracking:

```bash
npm install @sentry/react-native
```

### 2. Analytics

Set up analytics tracking:

```bash
npm install expo-analytics-amplitude
# or
npm install @react-native-firebase/analytics
```

## CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/build.yml`:

```yaml
name: Build and Deploy

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm test
      
      - name: Setup EAS
        uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}
      
      - name: Build app
        run: eas build --platform all --non-interactive
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check build logs in EAS dashboard
   - Verify all dependencies are compatible
   - Ensure environment variables are set correctly

2. **Submission Rejections**
   - Review App Store/Play Store guidelines
   - Check app metadata and screenshots
   - Ensure proper permissions are declared

3. **Update Issues**
   - Verify runtime version compatibility
   - Check update channel configuration
   - Monitor update adoption rates

### Support Resources

- [Expo Documentation](https://docs.expo.dev/)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play Policy](https://play.google.com/about/developer-content-policy/)
