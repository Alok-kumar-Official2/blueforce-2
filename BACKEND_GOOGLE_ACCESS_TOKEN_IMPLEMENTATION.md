# Backend Google Access Token Implementation

## Overview
This document provides the backend implementation for handling Google access tokens instead of ID tokens to bypass Supabase nonce validation issues.

## Required Endpoint

### **POST /auth/jobseeker/google-access-token**

This endpoint receives a Google access token from the mobile app, verifies it by fetching user info from Google, and returns your application's JWT token.

## Request Format

### Headers
```
Content-Type: application/json
```

### Body
```json
{
  "access_token": "ya29.a0AfH6SMC...",
  "refresh_token": "1//04...",
  "user_info": {
    "id": "123456789",
    "email": "user@gmail.com",
    "name": "John Doe",
    "picture": "https://lh3.googleusercontent.com/...",
    "verified_email": true
  },
  "platform": "mobile"
}
```

## Response Format

### Success Response (200)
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

### Error Response (400/401/500)
```json
{
  "message": "Error description",
  "error": "Detailed error information"
}
```

## Backend Implementation

### Node.js/Express Example

```javascript
const express = require('express');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch'); // or axios

app.post('/auth/jobseeker/google-access-token', async (req, res) => {
  try {
    const { access_token, refresh_token, user_info, platform } = req.body;

    if (!access_token) {
      return res.status(400).json({
        message: 'Access token is required',
        error: 'Missing access_token in request body'
      });
    }

    if (!user_info || !user_info.email) {
      return res.status(400).json({
        message: 'User info is required',
        error: 'Missing user_info in request body'
      });
    }

    // Step 1: Verify access token by fetching user info from Google
    const googleUserData = await verifyGoogleAccessToken(access_token);

    // Step 2: Validate that the user info matches
    if (googleUserData.email !== user_info.email) {
      return res.status(401).json({
        message: 'Token validation failed',
        error: 'User info mismatch'
      });
    }

    // Step 3: Create or update user in database
    let user = await User.findOne({ email: googleUserData.email });
    
    if (!user) {
      // Create new user
      user = await User.create({
        email: googleUserData.email,
        name: googleUserData.name,
        avatar: googleUserData.picture,
        provider: 'google',
        googleId: googleUserData.id,
        role: 'jobseeker',
        emailVerified: googleUserData.verified_email,
        googleAccessToken: access_token,
        googleRefreshToken: refresh_token,
      });
    } else {
      // Update existing user
      user.name = googleUserData.name;
      user.avatar = googleUserData.picture;
      user.lastLogin = new Date();
      user.googleAccessToken = access_token;
      if (refresh_token) {
        user.googleRefreshToken = refresh_token;
      }
      await user.save();
    }

    // Step 4: Generate your app's JWT token
    const appToken = jwt.sign(
      { 
        userId: user._id, 
        email: user.email,
        role: user.role 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Step 5: Return success response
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
    console.error('Google Access Token OAuth error:', error);
    
    if (error.message === 'Invalid Google access token') {
      return res.status(401).json({
        message: 'Invalid Google access token',
        error: 'Token verification failed'
      });
    }
    
    res.status(500).json({
      message: 'Internal server error',
      error: 'Authentication failed'
    });
  }
});

/**
 * Verify Google access token by fetching user info
 */
async function verifyGoogleAccessToken(accessToken) {
  try {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error('Invalid Google access token');
    }

    const userData = await response.json();
    
    return {
      id: userData.id,
      email: userData.email,
      name: userData.name,
      picture: userData.picture,
      verified_email: userData.verified_email,
    };
  } catch (error) {
    throw new Error('Invalid Google access token');
  }
}
```

### Python/Flask Example

```python
import requests
import jwt
from flask import Flask, request, jsonify
from datetime import datetime, timedelta

@app.route('/auth/jobseeker/google-access-token', methods=['POST'])
def google_access_token_auth():
    try:
        data = request.get_json()
        access_token = data.get('access_token')
        refresh_token = data.get('refresh_token')
        user_info = data.get('user_info')
        platform = data.get('platform')

        if not access_token:
            return jsonify({
                'message': 'Access token is required',
                'error': 'Missing access_token in request body'
            }), 400

        if not user_info or not user_info.get('email'):
            return jsonify({
                'message': 'User info is required',
                'error': 'Missing user_info in request body'
            }), 400

        # Step 1: Verify access token
        google_user_data = verify_google_access_token(access_token)

        # Step 2: Validate user info
        if google_user_data['email'] != user_info['email']:
            return jsonify({
                'message': 'Token validation failed',
                'error': 'User info mismatch'
            }), 401

        # Step 3: Create or update user
        user = create_or_update_user(google_user_data, access_token, refresh_token)

        # Step 4: Generate JWT token
        app_token = jwt.encode({
            'userId': str(user.id),
            'email': user.email,
            'role': user.role,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, app.config['JWT_SECRET'], algorithm='HS256')

        # Step 5: Return response
        return jsonify({
            'token': app_token,
            'user': {
                'id': str(user.id),
                'email': user.email,
                'name': user.name,
                'role': user.role,
                'avatar': user.avatar,
            },
            'message': 'Authentication successful'
        })

    except Exception as error:
        print(f'Google Access Token OAuth error: {error}')
        
        if str(error) == 'Invalid Google access token':
            return jsonify({
                'message': 'Invalid Google access token',
                'error': 'Token verification failed'
            }), 401
        
        return jsonify({
            'message': 'Internal server error',
            'error': 'Authentication failed'
        }), 500

def verify_google_access_token(access_token):
    try:
        response = requests.get(
            'https://www.googleapis.com/oauth2/v2/userinfo',
            headers={'Authorization': f'Bearer {access_token}'}
        )
        
        if not response.ok:
            raise Exception('Invalid Google access token')
        
        user_data = response.json()
        
        return {
            'id': user_data['id'],
            'email': user_data['email'],
            'name': user_data['name'],
            'picture': user_data['picture'],
            'verified_email': user_data['verified_email'],
        }
    except Exception:
        raise Exception('Invalid Google access token')
```

## Environment Variables Required

Add to your backend `.env`:
```env
JWT_SECRET=your_jwt_secret_key_here
```

Note: You don't need `GOOGLE_CLIENT_ID` for this approach since we're verifying the access token by calling Google's API directly.

## Advantages of Access Token Approach

1. **No Nonce Validation**: Bypasses Supabase nonce validation issues
2. **Direct Verification**: Verifies tokens by calling Google's API directly
3. **More Reliable**: Less prone to validation errors
4. **Refresh Capability**: Can store refresh tokens for long-term access
5. **Simpler Backend**: No need for Google auth libraries

## Testing the Endpoint

### Test with curl:
```bash
curl -X POST https://devapi.blueforce.app/auth/jobseeker/google-access-token \
  -H "Content-Type: application/json" \
  -d '{
    "access_token": "ya29.a0AfH6SMC...",
    "refresh_token": "1//04...",
    "user_info": {
      "id": "123456789",
      "email": "user@gmail.com",
      "name": "John Doe",
      "picture": "https://lh3.googleusercontent.com/...",
      "verified_email": true
    },
    "platform": "mobile"
  }'
```

## Security Notes

1. **Always verify access tokens** by calling Google's userinfo API
2. **Validate user info consistency** between token and provided data
3. **Store refresh tokens securely** for token renewal
4. **Use HTTPS** for all endpoints
5. **Implement rate limiting** to prevent abuse
6. **Log authentication attempts** for security monitoring

## Migration from ID Token to Access Token

To migrate your existing implementation:

1. **Update frontend** to use the new `googleAccessTokenAuth.js` service
2. **Implement new backend endpoint** `/auth/jobseeker/google-access-token`
3. **Test thoroughly** with the new flow
4. **Gradually migrate users** from old to new authentication method
5. **Remove old Supabase OAuth** implementation once migration is complete
