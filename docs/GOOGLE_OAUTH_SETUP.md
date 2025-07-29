# Google OAuth with Supabase Setup Guide

## Overview
This guide explains how to set up Google OAuth for jobseekers using Supabase as the authentication provider and sending JWT tokens to your backend.

## Architecture Flow

```
Mobile App → Supabase OAuth → Google → Supabase JWT → Your Backend → App JWT
```

1. **Mobile app** initiates Google OAuth through Supabase
2. **Supabase** handles Google OAuth flow
3. **Google** authenticates user and returns to Supabase
4. **Supabase** generates JWT token
5. **Mobile app** sends Supabase JWT to your backend
6. **Your backend** verifies Supabase JWT and returns your app's JWT
7. **Mobile app** uses your app's JWT for API calls

## Required Environment Variables

Add these to your `.env` file:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google OAuth Configuration
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_google_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_ios_client_id

# Your Backend API
EXPO_PUBLIC_API_BASE_URL=https://devapi.blueforce.app
```

## Supabase Setup

### 1. Create Supabase Project
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Copy your project URL and anon key

### 2. Configure Google OAuth in Supabase
1. Go to **Authentication** → **Providers**
2. Enable **Google** provider
3. Add your Google OAuth credentials:
   - **Client ID**: Your Google Web Client ID
   - **Client Secret**: Your Google Client Secret
4. Add redirect URLs:
   - For development: `https://your-project.supabase.co/auth/v1/callback`
   - For production: `https://your-project.supabase.co/auth/v1/callback`

## Google Cloud Console Setup

### 1. Create Google OAuth Credentials
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API** and **Google OAuth2 API**
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**

### 2. Configure OAuth Consent Screen
1. Go to **OAuth consent screen**
2. Choose **External** user type
3. Fill in required information:
   - App name: "Blueforce"
   - User support email: your email
   - Developer contact: your email

### 3. Create OAuth Client IDs

#### Web Client ID (for Supabase)
- Application type: **Web application**
- Authorized redirect URIs: `https://your-project.supabase.co/auth/v1/callback`

#### Android Client ID (for mobile app)
- Application type: **Android**
- Package name: `com.blueforce.app`
- SHA-1 certificate fingerprint: (get from `expo credentials:manager`)

#### iOS Client ID (for mobile app)
- Application type: **iOS**
- Bundle ID: `com.blueforce.app`

## Backend API Endpoint

Your backend needs to implement this endpoint:

```
POST /auth/jobseeker/google-oauth
```

### Request Headers
```
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
```

### Request Body
```json
{
  "supabase_access_token": "eyJ...",
  "supabase_refresh_token": "eyJ...",
  "user_email": "user@example.com",
  "user_name": "John Doe",
  "user_avatar": "https://...",
  "provider": "google",
  "platform": "mobile"
}
```

### Response
```json
{
  "token": "your_app_jwt_token",
  "user": {
    "id": "user_id",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "jobseeker"
  },
  "message": "Authentication successful"
}
```

## Backend Implementation Example (Node.js)

```javascript
// Verify Supabase JWT and create user
app.post('/auth/jobseeker/google-oauth', async (req, res) => {
  try {
    const supabaseToken = req.headers.authorization?.replace('Bearer ', '');
    const { 
      supabase_access_token, 
      user_email, 
      user_name, 
      user_avatar 
    } = req.body;

    // Verify Supabase JWT token
    const supabaseUser = await verifySupabaseToken(supabaseToken);
    
    if (!supabaseUser || supabaseUser.email !== user_email) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    // Create or update user in your database
    const user = await createOrUpdateUser({
      email: user_email,
      name: user_name,
      avatar: user_avatar,
      provider: 'google',
      role: 'jobseeker'
    });

    // Generate your app's JWT token
    const appToken = generateJWT({
      userId: user.id,
      email: user.email,
      role: user.role
    });

    res.json({
      token: appToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Authentication failed' });
  }
});
```

## Testing

### 1. Test in Development
```bash
npx expo start
# Press 'w' to open in web browser
# Click "Sign in with Google" button
```

### 2. Test on Device
```bash
npx expo start
# Scan QR code with Expo Go app
# Test Google OAuth flow
```

## Troubleshooting

### Common Issues

1. **"OAuth error: redirect_uri_mismatch"**
   - Check that redirect URIs match in Google Console and Supabase
   - Ensure scheme matches in app.json

2. **"No session found after OAuth"**
   - Check Supabase configuration
   - Verify Google OAuth is enabled in Supabase

3. **"Backend request failed"**
   - Check API endpoint URL
   - Verify backend is running and accessible
   - Check request payload format

### Debug Logs
The implementation includes detailed console logs:
- `🔗 Redirect URI:` - Shows the redirect URI being used
- `🚀 Opening Google OAuth URL...` - OAuth flow started
- `📱 Auth result:` - Result from OAuth flow
- `✅ Google OAuth successful` - OAuth completed
- `📤 Sending token to backend...` - Backend request started
- `✅ Backend authentication successful` - Full flow completed

## Security Notes

1. **Never expose client secrets** in mobile apps
2. **Use HTTPS** for all API endpoints
3. **Validate JWT tokens** on your backend
4. **Implement token refresh** for long-lived sessions
5. **Store tokens securely** using Expo SecureStore
