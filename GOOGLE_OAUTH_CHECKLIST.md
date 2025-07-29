# 🚀 Google OAuth Setup Checklist

## ✅ **Implementation Status**

### **Frontend Implementation** ✅ COMPLETED
- [x] Created Supabase Google OAuth service (`src/services/auth/supabaseGoogleAuth.js`)
- [x] Updated AuthContext to use Supabase OAuth
- [x] Updated app.json with correct scheme (`com.blueforce.app`)
- [x] Created test components for debugging
- [x] Updated Google Sign-In button component
- [x] Added comprehensive error handling and logging

### **Required Setup Steps** ⏳ PENDING

## 📋 **Setup Checklist**

### **1. Supabase Configuration** ❌ TODO
- [ ] Create Supabase project at [supabase.com](https://supabase.com)
- [ ] Copy project URL and anon key
- [ ] Enable Google OAuth provider in Supabase
- [ ] Configure Google OAuth settings in Supabase

### **2. Google Cloud Console Setup** ❌ TODO
- [ ] Create project in [Google Cloud Console](https://console.cloud.google.com)
- [ ] Enable Google+ API and OAuth2 API
- [ ] Configure OAuth consent screen
- [ ] Create Web Client ID (for Supabase)
- [ ] Create Android Client ID (for mobile app)
- [ ] Create iOS Client ID (for mobile app)

### **3. Environment Variables** ❌ TODO
Add these to your `.env` file:
```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google OAuth (optional for mobile testing)
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=your_google_android_client_id
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=your_google_ios_client_id

# Backend API
EXPO_PUBLIC_API_BASE_URL=https://devapi.blueforce.app
```

### **4. Backend Implementation** ❌ TODO
Your backend team needs to implement:

**Endpoint:** `POST /auth/jobseeker/google-oauth`

**Request Headers:**
```
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
```

**Request Body:**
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

**Response:**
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

## 🧪 **Testing Instructions**

### **1. Test Environment Configuration**
1. Run the app: `npx expo start`
2. Open in browser or mobile device
3. Look for "Google OAuth Test Panel" on login screen
4. Click "Test Environment Config" button
5. Check console logs for missing environment variables

### **2. Test Google OAuth Flow**
1. Ensure all environment variables are set
2. Click "Test Google OAuth" button
3. Follow the OAuth flow in browser
4. Check console logs for detailed flow information
5. Verify success/failure in the test panel

### **3. Test Backend Integration**
1. Ensure backend endpoint is implemented and running
2. Complete Google OAuth flow
3. Check if app JWT token is received
4. Verify user data is correctly returned
5. Test navigation to employee dashboard

## 🔧 **Troubleshooting**

### **Common Issues & Solutions**

#### **"Missing Supabase environment variables"**
- Check `.env` file has correct Supabase URL and anon key
- Restart Expo development server after adding env vars

#### **"OAuth error: redirect_uri_mismatch"**
- Verify redirect URIs in Google Console match Supabase settings
- Check app scheme in `app.json` matches OAuth configuration

#### **"No session found after OAuth"**
- Verify Google OAuth is enabled in Supabase dashboard
- Check Google OAuth credentials are correctly configured in Supabase

#### **"Backend request failed"**
- Verify backend endpoint `/auth/jobseeker/google-oauth` exists
- Check backend is running and accessible
- Verify request payload format matches expected structure

#### **"Invalid token" from backend**
- Backend needs to verify Supabase JWT token
- Check Supabase JWT verification implementation in backend

## 📱 **Mobile App Testing**

### **Development Testing**
```bash
# Start development server
npx expo start

# Test in web browser
Press 'w' in terminal

# Test on physical device
Scan QR code with Expo Go app
```

### **Production Testing**
```bash
# Build for testing
eas build --platform android --profile preview
eas build --platform ios --profile preview

# Test production builds
Install .apk/.ipa on device
```

## 📚 **Documentation References**

- **Setup Guide:** `docs/GOOGLE_OAUTH_SETUP.md`
- **Test Functions:** `src/test/googleOAuthTest.js`
- **Main Service:** `src/services/auth/supabaseGoogleAuth.js`
- **Test Component:** `src/components/test/GoogleOAuthTestButton.jsx`

## 🎯 **Next Steps**

1. **Immediate:** Set up Supabase project and Google OAuth credentials
2. **Backend:** Implement the required API endpoint
3. **Testing:** Use test components to verify implementation
4. **Production:** Remove test components and deploy

## 📞 **Support**

If you encounter issues:
1. Check console logs for detailed error messages
2. Use the test components to isolate problems
3. Refer to the comprehensive setup guide
4. Verify all environment variables are correctly set

---

**Status:** ✅ Frontend implementation complete, ⏳ External services setup pending
