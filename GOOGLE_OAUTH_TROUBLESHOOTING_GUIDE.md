# Google OAuth Not Working - Troubleshooting Guide

## 🔍 **Issues Identified in Your Setup**

Based on your code analysis, here are the main issues preventing Google OAuth from working:

### 1. **Backend Endpoint Missing** ❌
- Your frontend calls `/auth/jobseeker/google-access-token`
- But this endpoint doesn't exist in your backend yet

### 2. **GoogleSignInButton Using Wrong Method** ❌
- Your `GoogleSignInButton.jsx` was using old implementation
- Fixed: Now uses the new access token method

### 3. **Environment Configuration** ⚠️
- Missing Google Client Secret (needed for token exchange)
- Redirect URIs might not be configured correctly

## 🚀 **Step-by-Step Fix**

### ✅ **Step 1: Add Backend Endpoint (CRITICAL)**

1. **Copy the controller file** to your backend:
   - Take `backend-google-access-token-controller.js` 
   - Place it in your backend's `controllers/` directory
   - Rename to `googleAccessTokenController.js`

2. **Add the route** to your backend routes:
   ```javascript
   // In your auth routes file (e.g., routes/auth.js)
   const { googleAccessTokenLogin } = require('../controllers/googleAccessTokenController');
   
   // Add this route
   router.post('/auth/jobseeker/google-access-token', googleAccessTokenLogin);
   ```

3. **Install dependencies** in your backend:
   ```bash
   npm install node-fetch@2 uuid jsonwebtoken
   ```

### ✅ **Step 2: Test Backend Endpoint**

Test with curl to verify it works:
```bash
curl -X POST https://devapi.blueforce.app/auth/jobseeker/google-access-token \
  -H "Content-Type: application/json" \
  -d '{
    "access_token": "test_token",
    "user_info": {
      "email": "test@example.com",
      "name": "Test User"
    }
  }'
```

Expected: Should return 401 error (token validation failed) - this means endpoint exists!

### ✅ **Step 3: Update Environment Variables**

Add to your backend `.env`:
```env
JWT_SECRET=your_jwt_secret_key_here
```

### ✅ **Step 4: Test Frontend Integration**

1. **Add debug screen** to your app (temporary):
   ```javascript
   // In your main navigation or a test screen
   import GoogleOAuthDebugScreen from '../components/debug/GoogleOAuthDebugScreen';
   
   // Add this screen to test
   <GoogleOAuthDebugScreen />
   ```

2. **Run the debug tests**:
   - Open the debug screen
   - Click "Run Full Debug"
   - Check console logs for issues

### ✅ **Step 5: Fix Google Cloud Console Configuration**

1. **Go to Google Cloud Console** → APIs & Services → Credentials
2. **Edit your OAuth 2.0 Client ID**
3. **Add these Authorized Redirect URIs**:
   ```
   exp://localhost:8082
   exp://192.168.0.8:8082
   http://localhost:8082
   https://auth.expo.io/@your-expo-username/blueforce
   com.blueforce.app://oauth
   ```

## 🧪 **Testing Your Fix**

### Test 1: Backend Endpoint
```bash
# Should return 401 (endpoint exists but token invalid)
curl -X POST https://devapi.blueforce.app/auth/jobseeker/google-access-token \
  -H "Content-Type: application/json" \
  -d '{"access_token": "test"}'
```

### Test 2: Frontend Debug
1. Add `GoogleOAuthDebugScreen` to your app
2. Run debug tests
3. Check all items show ✅

### Test 3: Actual Google OAuth
1. Use the updated `GoogleSignInButton`
2. Try signing in with Google
3. Check console logs for success/error messages

## 🔧 **Common Issues & Solutions**

### Issue: "Backend endpoint not found (404)"
**Solution**: Add the backend endpoint using the provided controller

### Issue: "Invalid Google access token"
**Solution**: This is expected during testing - means endpoint works!

### Issue: "Authorization Error" from Google
**Solution**: 
- Check redirect URIs in Google Cloud Console
- Add your email as test user
- Verify client ID is correct

### Issue: "Network request failed"
**Solution**: 
- Check API_BASE_URL in .env
- Verify backend is running
- Test backend endpoint with curl

## 📱 **Updated Component Usage**

Your `GoogleSignInButton` is now fixed. Use it like this:

```javascript
import GoogleSignInButton from '../components/common/GoogleSignInButton';

const LoginScreen = () => {
  const handleGoogleSuccess = (result) => {
    console.log('Google login successful:', result);
    // Navigate to main app
    navigation.navigate('MainTabs');
  };

  const handleGoogleError = (error) => {
    console.error('Google login failed:', error);
  };

  return (
    <View>
      <GoogleSignInButton 
        onSuccess={handleGoogleSuccess}
        onError={handleGoogleError}
        title="Sign in with Google"
      />
    </View>
  );
};
```

## 🎯 **Expected Results After Fix**

1. **Backend endpoint responds** (even with 401 for invalid tokens)
2. **Debug screen shows all ✅**
3. **Google OAuth opens browser** and redirects back
4. **User gets authenticated** and JWT token is saved
5. **No more nonce validation errors**

## 📞 **Next Steps**

1. **Implement backend endpoint** (highest priority)
2. **Test with debug screen**
3. **Try actual Google OAuth**
4. **Remove debug screen** once working

## 🆘 **If Still Not Working**

Run the debug screen and share the console output. The debug tests will identify exactly what's missing:

```javascript
// Add this to any screen temporarily
import { runAllDebugTests } from '../test/googleOAuthDebug';

// Run this and share the console output
runAllDebugTests().then(results => {
  console.log('Debug results:', results);
});
```

The most likely issue is that you haven't added the backend endpoint yet. Once you add `/auth/jobseeker/google-access-token` to your backend, Google OAuth should work perfectly!
