# 🚨 URGENT: Backend Google OAuth Implementation Required

## 📋 **Current Status**
- ✅ **Frontend Google OAuth**: WORKING PERFECTLY
- ✅ **ID Token Generation**: SUCCESS
- ❌ **Backend Endpoint**: MISSING (404 Error)

## 🎯 **Required Backend Implementation**

### **Endpoint to Implement**
```
POST /auth/jobseeker/google-login
```

### **Request Format**
```json
{
  "id_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjY4M...",
  "platform": "web"
}
```

### **Expected Response**
```json
{
  "token": "your_app_jwt_token_here",
  "user": {
    "id": "user_id",
    "email": "user@example.com", 
    "name": "User Name",
    "role": "jobseeker",
    "avatar": "https://profile-pic-url"
  },
  "message": "Authentication successful"
}
```

## 🔧 **Implementation Steps**

### **1. Install Google Auth Library**

**Node.js:**
```bash
npm install google-auth-library
```

**Python:**
```bash
pip install google-auth
```

### **2. Verify ID Token**

**Node.js Example:**
```javascript
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function verifyGoogleToken(idToken) {
  try {
    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    return {
      googleId: payload.sub,
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      emailVerified: payload.email_verified,
    };
  } catch (error) {
    throw new Error('Invalid Google ID token');
  }
}
```

### **3. Complete Endpoint Implementation**

```javascript
app.post('/auth/jobseeker/google-login', async (req, res) => {
  try {
    const { id_token, platform } = req.body;

    if (!id_token) {
      return res.status(400).json({
        message: 'ID token is required',
        error: 'Missing id_token in request body'
      });
    }

    // Step 1: Verify Google ID token
    const googleUserData = await verifyGoogleToken(id_token);

    // Step 2: Create or update user in database
    let user = await User.findOne({ email: googleUserData.email });
    
    if (!user) {
      // Create new user
      user = await User.create({
        email: googleUserData.email,
        name: googleUserData.name,
        avatar: googleUserData.picture,
        provider: 'google',
        googleId: googleUserData.googleId,
        role: 'jobseeker',
        emailVerified: googleUserData.emailVerified,
      });
    } else {
      // Update existing user
      user.name = googleUserData.name;
      user.avatar = googleUserData.picture;
      user.lastLogin = new Date();
      await user.save();
    }

    // Step 3: Generate your app's JWT token
    const appToken = jwt.sign(
      { 
        userId: user._id, 
        email: user.email,
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Step 4: Return success response
    res.json({
      token: appToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
      },
      message: 'Authentication successful'
    });

  } catch (error) {
    console.error('Google OAuth error:', error);
    
    if (error.message === 'Invalid Google ID token') {
      return res.status(401).json({
        message: 'Invalid Google ID token',
        error: 'Token verification failed'
      });
    }
    
    res.status(500).json({
      message: 'Internal server error',
      error: 'Authentication failed'
    });
  }
});
```

## 🔑 **Environment Variables Required**

Add to your backend `.env`:
```env
GOOGLE_CLIENT_ID=1077220915596-2d7vvrpn87dc3dgi0g1h8s6too22a1am.apps.googleusercontent.com
JWT_SECRET=your_jwt_secret_key_here
```

## 🧪 **Testing the Endpoint**

### **Test with curl:**
```bash
curl -X POST https://devapi.blueforce.app/auth/jobseeker/google-login \
  -H "Content-Type: application/json" \
  -d '{
    "id_token": "REAL_ID_TOKEN_FROM_FRONTEND",
    "platform": "web"
  }'
```

### **Expected Success Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@gmail.com",
    "name": "John Doe", 
    "role": "jobseeker",
    "avatar": "https://lh3.googleusercontent.com/..."
  },
  "message": "Authentication successful"
}
```

## ⚠️ **Security Considerations**

1. **Always verify the ID token** - Never trust it without verification
2. **Check the audience (aud)** - Must match your Google Client ID
3. **Validate token expiration** - Check the `exp` claim
4. **Use HTTPS only** - Never send tokens over HTTP
5. **Implement rate limiting** - Prevent brute force attacks
6. **Log authentication attempts** - For security monitoring

## 🚀 **Priority: HIGH**

This endpoint is **CRITICAL** for Google OAuth to work. The frontend is ready and working perfectly, but users cannot complete the login flow without this backend endpoint.

## 📞 **Contact**

Once implemented, test with the mobile app and confirm the endpoint is working correctly.

## 🎯 **Current Frontend Status**

The frontend will:
1. ✅ Get Google ID token successfully
2. ✅ Send it to `/auth/jobseeker/google-login`
3. ❌ Receive 404 error (endpoint missing)
4. 🧪 Fall back to mock response for testing

**Remove the mock response once the real endpoint is implemented!**
