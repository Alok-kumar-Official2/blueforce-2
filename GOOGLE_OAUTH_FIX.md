# 🔧 Google OAuth "Authorization Error" Fix

## 🚨 **Current Issue**
You're getting "Access blocked: Authorization Error" with "Error 400: invalid_request" from Google OAuth.

## 🔍 **Root Cause**
This error occurs due to:
1. **Redirect URI mismatch** in Google Cloud Console
2. **OAuth consent screen not properly configured**
3. **App not verified** for production use

## ✅ **Step-by-Step Fix**

### **Step 1: Configure Google Cloud Console**

#### **1.1 OAuth Consent Screen**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **OAuth consent screen**
4. Choose **External** user type
5. Fill in required fields:
   ```
   App name: Blueforce
   User support email: your-email@example.com
   Developer contact information: your-email@example.com
   ```
6. **Add test users** (important for development):
   - Click **Add Users**
   - Add your email: `alokbca1998@gmail.com`
   - Add any other test emails you want to use

#### **1.2 Create OAuth Client ID**
1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client IDs**
3. Choose **Web application**
4. Name: `Blueforce Mobile App`
5. **Authorized redirect URIs** - Add these URIs:
   ```
   http://localhost:8081
   https://auth.expo.io/@your-expo-username/blueforce
   com.blueforce.app://oauth
   ```

### **Step 2: Update Your .env File**

Replace the placeholder with your real Google Client ID:

```env
# Replace this:
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=your_google_web_client_id_here

# With your real Client ID (looks like this):
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
```

### **Step 3: Alternative OAuth Implementation**

Since you're getting redirect URI issues, let me create a simpler OAuth flow using Expo's built-in Google authentication:

#### **Install Required Package**
```bash
npx expo install expo-auth-session expo-crypto
```

#### **Updated OAuth Service**
I'll create a more compatible OAuth implementation that works better with Expo.

### **Step 4: Test with Development Settings**

For development testing:
1. **Add your email as a test user** in Google Cloud Console
2. **Use localhost redirect URI**: `http://localhost:8081`
3. **Test in web browser first** before mobile

### **Step 5: Common Redirect URIs for Expo**

Add these redirect URIs to your Google OAuth client:

**For Development:**
```
http://localhost:8081
exp://localhost:8081
exp://192.168.0.7:8081
```

**For Production:**
```
https://auth.expo.io/@your-expo-username/blueforce
com.blueforce.app://oauth
```

## 🛠 **Quick Fix Implementation**

Let me create an improved OAuth service that handles these issues better.

## 📱 **Testing Steps**

1. **Configure Google Cloud Console** with correct redirect URIs
2. **Add your email as test user**
3. **Update .env with real Client ID**
4. **Test the OAuth flow**

## 🔍 **Debug Information**

From your logs, the current redirect URI is: `exp://192.168.0.7:8081`

Make sure this exact URI is added to your Google OAuth client's authorized redirect URIs.

## ⚠️ **Important Notes**

1. **Test Users**: During development, only emails added as "test users" can sign in
2. **Redirect URIs**: Must match exactly (including protocol and port)
3. **Client ID**: Must be the Web Client ID, not Android/iOS Client ID
4. **Consent Screen**: Must be properly configured with all required fields

## 🎯 **Expected Result**

After fixing these issues, you should see:
- Google sign-in page loads properly
- No "Access blocked" error
- Successful authentication and redirect back to app
- ID token received and sent to backend

Would you like me to create the improved OAuth implementation now?
