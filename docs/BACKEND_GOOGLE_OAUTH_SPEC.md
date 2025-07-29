# Backend Google OAuth Specification

## Overview
This document specifies the backend endpoint required for Google OAuth authentication with ID token verification.

## Required Endpoint

### **POST /auth/jobseeker/google-login**

This endpoint receives a Google ID token from the mobile app, verifies it, and returns your application's JWT token.

## Request Format

### Headers
```
Content-Type: application/json
```

### Body
```json
{
  "id_token": "eyJhbGciOiJSUzI1NiIsImtpZCI6IjY4M...",
  "platform": "mobile"
}
```

### Fields
- **id_token** (string, required): Google ID token received from OAuth flow
- **platform** (string, optional): Platform identifier ("mobile", "web", etc.)

## Response Format

### Success Response (200)
```json
{
  "token": "your_app_jwt_token_here",
  "user": {
    "id": "user_id_in_your_system",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "jobseeker",
    "avatar": "https://lh3.googleusercontent.com/..."
  },
  "message": "Authentication successful"
}
```

### Error Response (400/401/500)
```json
{
  "message": "Invalid ID token",
  "error": "Token verification failed"
}
```

## Backend Implementation Guide

### 1. Verify Google ID Token

Use Google's token verification library for your backend language:

#### Node.js Example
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
      email: payload.email,
      name: payload.name,
      picture: payload.picture,
      googleId: payload.sub,
      emailVerified: payload.email_verified,
    };
  } catch (error) {
    throw new Error('Invalid Google ID token');
  }
}
```

#### Python Example
```python
from google.auth.transport import requests
from google.oauth2 import id_token

def verify_google_token(id_token_string):
    try:
        idinfo = id_token.verify_oauth2_token(
            id_token_string, 
            requests.Request(), 
            GOOGLE_CLIENT_ID
        )
        
        return {
            'email': idinfo['email'],
            'name': idinfo['name'],
            'picture': idinfo['picture'],
            'google_id': idinfo['sub'],
            'email_verified': idinfo['email_verified'],
        }
    except ValueError:
        raise Exception('Invalid Google ID token')
```

### 2. Create or Update User

After verifying the token, create or update the user in your database:

```javascript
async function createOrUpdateUser(googleUserData) {
  // Check if user exists by email or Google ID
  let user = await User.findOne({
    $or: [
      { email: googleUserData.email },
      { googleId: googleUserData.googleId }
    ]
  });

  if (user) {
    // Update existing user
    user.name = googleUserData.name;
    user.avatar = googleUserData.picture;
    user.lastLogin = new Date();
    await user.save();
  } else {
    // Create new user
    user = new User({
      email: googleUserData.email,
      name: googleUserData.name,
      avatar: googleUserData.picture,
      googleId: googleUserData.googleId,
      role: 'jobseeker',
      emailVerified: googleUserData.emailVerified,
      provider: 'google',
      createdAt: new Date(),
      lastLogin: new Date(),
    });
    await user.save();
  }

  return user;
}
```

### 3. Generate JWT Token

Generate your application's JWT token:

```javascript
const jwt = require('jsonwebtoken');

function generateAppToken(user) {
  const payload = {
    userId: user._id,
    email: user.email,
    role: user.role,
    provider: 'google',
  };

  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '24h', // or your preferred expiration
  });
}
```

### 4. Complete Endpoint Implementation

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
    const user = await createOrUpdateUser(googleUserData);

    // Step 3: Generate your app's JWT token
    const appToken = generateAppToken(user);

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
    
    if (error.message.includes('Invalid Google ID token')) {
      return res.status(401).json({
        message: 'Invalid Google ID token',
        error: 'Token verification failed'
      });
    }

    res.status(500).json({
      message: 'Authentication failed',
      error: 'Internal server error'
    });
  }
});
```

## Environment Variables Required

Your backend needs these environment variables:

```env
GOOGLE_CLIENT_ID=your_google_web_client_id
JWT_SECRET=your_jwt_secret_key
```

## Security Notes

1. **Always verify the ID token** using Google's official libraries
2. **Check the audience (aud)** claim matches your client ID
3. **Validate token expiration** (exp claim)
4. **Use HTTPS** for all endpoints
5. **Implement rate limiting** to prevent abuse
6. **Log authentication attempts** for security monitoring

## Testing

You can test the endpoint using curl:

```bash
curl -X POST https://your-api.com/auth/jobseeker/google-login \
  -H "Content-Type: application/json" \
  -d '{
    "id_token": "eyJhbGciOiJSUzI1NiIs...",
    "platform": "mobile"
  }'
```

## Error Handling

Common error scenarios:

1. **Invalid ID token**: Return 401 with clear message
2. **Expired token**: Return 401 with expiration message  
3. **Wrong audience**: Return 401 with audience mismatch message
4. **Database errors**: Return 500 with generic message
5. **Missing fields**: Return 400 with validation message

## Flow Summary

```
Mobile App → Google OAuth → Google ID Token → Your Backend → Verify Token → Create/Update User → Generate JWT → Return to App
```

This is much simpler than the Supabase flow and gives you direct control over the authentication process.
