# Google OAuth Access Token Usage Guide

## Quick Start

### 1. Update Your Login Component

Replace your existing Google OAuth calls with the new access token method:

```javascript
// In your login component (e.g., LoginScreen.js)
import { authenticateWithGoogle } from '../services/auth/authIntegration';

const handleGoogleLogin = async () => {
  try {
    setLoading(true);
    
    const result = await authenticateWithGoogle();
    
    if (result.success) {
      // Navigate to main app
      navigation.navigate('Home');
    }
  } catch (error) {
    Alert.alert('Login Failed', error.message);
  } finally {
    setLoading(false);
  }
};
```

### 2. Update Your Backend

Implement the new endpoint in your backend:

```javascript
// Add this to your backend routes
app.post('/auth/jobseeker/google-access-token', async (req, res) => {
  // Use the implementation from BACKEND_GOOGLE_ACCESS_TOKEN_IMPLEMENTATION.md
});
```

### 3. Test the Implementation

```javascript
// Test file: testGoogleAccessToken.js
import { signInWithGoogleAccessToken } from './src/services/auth/googleAccessTokenAuth';

const testGoogleAuth = async () => {
  try {
    console.log('Testing Google Access Token authentication...');
    const result = await signInWithGoogleAccessToken();
    console.log('Success:', result);
  } catch (error) {
    console.error('Error:', error);
  }
};

// Run the test
testGoogleAuth();
```

## Migration Steps

### Step 1: Implement Backend Endpoint

1. Add the new `/auth/jobseeker/google-access-token` endpoint to your backend
2. Test it with curl or Postman
3. Ensure it returns the expected JWT token

### Step 2: Update Frontend

1. Import the new authentication service:
   ```javascript
   import { authenticateWithGoogle } from '../services/auth/authIntegration';
   ```

2. Replace existing Google OAuth calls:
   ```javascript
   // Old way (with Supabase)
   // const result = await signInWithGoogleSupabase();
   
   // New way (with access tokens)
   const result = await authenticateWithGoogle();
   ```

### Step 3: Test Thoroughly

1. Test on different devices (iOS, Android, Web)
2. Test with different Google accounts
3. Verify that JWT tokens are properly stored and used
4. Test logout and re-authentication flows

## Advantages of This Approach

### ✅ Fixes Nonce Validation Issues
- Bypasses Supabase's nonce validation completely
- Uses Google's direct OAuth flow
- More reliable authentication

### ✅ Better Error Handling
- Clear error messages
- Proper fallback mechanisms
- Detailed logging for debugging

### ✅ More Control
- Direct access to Google user data
- Can store refresh tokens for long-term access
- No dependency on Supabase for OAuth

### ✅ Future-Proof
- Uses standard OAuth 2.0 flow
- Compatible with Google's latest APIs
- Easy to extend for additional scopes

## Troubleshooting

### Common Issues and Solutions

#### 1. "Invalid redirect URI" Error
**Solution:** Make sure your Google Cloud Console has the correct redirect URIs:
```
http://localhost:8081
exp://localhost:8081
com.blueforce.app://oauth
https://auth.expo.io/@your-expo-username/blueforce
```

#### 2. "Access token verification failed" Error
**Solution:** Check that your backend can reach Google's API:
```javascript
// Test this URL in your backend
const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});
```

#### 3. "No authorization code received" Error
**Solution:** Check your Google Cloud Console OAuth consent screen configuration:
- Make sure app is not in "Testing" mode for production
- Add your email as a test user during development
- Verify all required fields are filled

#### 4. Backend endpoint not found (404)
**Solution:** Implement the backend endpoint:
```javascript
app.post('/auth/jobseeker/google-access-token', async (req, res) => {
  // Implementation from BACKEND_GOOGLE_ACCESS_TOKEN_IMPLEMENTATION.md
});
```

## Environment Variables

Make sure these are set in your `.env` file:

```env
# Frontend (.env)
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id_here
EXPO_PUBLIC_API_BASE_URL=https://devapi.blueforce.app

# Backend (.env)
JWT_SECRET=your_jwt_secret_key_here
```

## Testing Checklist

- [ ] Google Cloud Console configured with correct redirect URIs
- [ ] Backend endpoint `/auth/jobseeker/google-access-token` implemented
- [ ] Frontend using new `authenticateWithGoogle()` function
- [ ] Test user can sign in successfully
- [ ] JWT token is stored and used for API calls
- [ ] User can logout and sign in again
- [ ] Error handling works properly

## Next Steps

1. **Implement the backend endpoint** using the provided code
2. **Update your login component** to use the new authentication method
3. **Test thoroughly** on all platforms
4. **Remove old Supabase OAuth code** once everything works
5. **Monitor authentication success rates** to ensure improvement

## Support

If you encounter issues:

1. Check the console logs for detailed error messages
2. Verify your Google Cloud Console configuration
3. Test the backend endpoint independently with curl/Postman
4. Ensure all environment variables are set correctly

The new access token approach should resolve the nonce validation issues you were experiencing with Supabase OAuth.
