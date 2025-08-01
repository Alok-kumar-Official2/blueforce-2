const { supabase } = require('../config/supabase');
const { createUserRecords } = require('../utils/userUtils');
const jwt = require('jsonwebtoken');
const fetch = require('node-fetch'); // Make sure to install: npm install node-fetch
const { v4: uuidv4 } = require('uuid'); // Make sure to install: npm install uuid

/**
 * Google OAuth with Access Token (bypasses Supabase nonce validation)
 * Add this to your existing auth controller or create a new one
 */
exports.googleAccessTokenLogin = async (req, res) => {
  try {
    const { access_token, refresh_token, user_info, platform } = req.body;

    // Validate required fields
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

    console.log('Google Access Token login attempt for:', user_info.email);

    // Step 1: Verify access token by fetching user info from Google
    const googleUserData = await verifyGoogleAccessToken(access_token);

    // Step 2: Validate that the user info matches
    if (googleUserData.email !== user_info.email) {
      return res.status(401).json({
        message: 'Token validation failed',
        error: 'User info mismatch'
      });
    }

    console.log('Google access token verified successfully for:', googleUserData.email);

    // Step 3: Check if user exists in database
    const { data: existingUser, error: userCheckError } = await supabase
      .from('users')
      .select('id, email, name, phone')
      .eq('email', googleUserData.email)
      .maybeSingle();

    if (userCheckError) {
      console.error('User check error:', userCheckError);
      return res.status(500).json({ error: 'Database error during user verification' });
    }

    let userId;
    let isNewUser = false;

    // Step 4: Create or update user
    if (!existingUser) {
      console.log('Creating new user record for Google user:', googleUserData.email);
      isNewUser = true;

      // Generate a UUID for the new user (since we're not using Supabase auth)
      userId = uuidv4();

      const { error: userInsertError } = await supabase.from('users').insert({
        id: userId,
        email: googleUserData.email,
        name: googleUserData.name,
        phone: null, // Google doesn't always provide phone
        // Add other fields as needed based on your users table schema
      });

      if (userInsertError) {
        console.error('User creation error:', userInsertError);
        
        // Handle duplicate key error
        if (userInsertError.code === '23505') {
          return res.status(409).json({
            error: 'User already exists with this email',
            details: 'An account with this email address already exists.'
          });
        }
        
        return res.status(500).json({ error: 'Failed to create user record' });
      }

      // Create associated records using your existing utility
      try {
        await createUserRecords(userId);
        console.log('User records created successfully for:', userId);
      } catch (recordError) {
        console.error('Error creating user records:', recordError);
        // Don't fail the login for this - user can complete profile later
      }

    } else {
      console.log('Existing user found:', existingUser.email);
      userId = existingUser.id;

      // Update user info if needed
      const { error: updateError } = await supabase
        .from('users')
        .update({
          name: googleUserData.name,
          // Add any other fields you want to update
        })
        .eq('id', userId);

      if (updateError) {
        console.error('User update error:', updateError);
        // Don't fail the login for this
      }
    }

    // Step 5: Generate your app's JWT token
    const appToken = jwt.sign(
      { 
        userId: userId, 
        email: googleUserData.email,
        role: 'jobseeker' 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Step 6: Set cookie and return response
    if (appToken) {
      res.cookie('token', appToken, { httpOnly: true });
    }

    res.status(200).json({
      message: 'Google OAuth login successful',
      token: appToken,
      user: {
        id: userId,
        email: googleUserData.email,
        name: googleUserData.name,
        avatar: googleUserData.picture,
        isNewUser: isNewUser
      }
    });

  } catch (err) {
    console.error('Google Access Token login error:', err);
    
    if (err.message === 'Invalid Google access token') {
      return res.status(401).json({
        message: 'Invalid Google access token',
        error: 'Token verification failed'
      });
    }
    
    res.status(500).json({
      message: 'Server error during Google OAuth',
      error: err.message
    });
  }
};

/**
 * Verify Google access token by fetching user info from Google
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
    console.error('Google token verification error:', error);
    throw new Error('Invalid Google access token');
  }
}

/**
 * Alternative implementation that creates user records manually
 * Use this if you don't have the createUserRecords utility
 */
async function createUserRecordsManually(userId) {
  try {
    // Create user_profiles record
    const { error: profileError } = await supabase.from('user_profiles').insert({
      user_id_fk: userId,
      is_active: true,
      is_verified: false,
      open_to_work: false,
      notice_period: '2 Months',
      is_profile_complete: false
    });

    if (profileError) {
      console.error('Profile creation error:', profileError);
    }

    // Create user_preferences record
    const { error: preferencesError } = await supabase.from('user_preferences').insert({
      user_id_fk: userId,
      preferred_languages: [],
      is_fluent_in_english: false,
      preferred_work_modes: [],
      preferred_work_shifts: [],
      preferred_employment_types: [],
      preferred_job_roles: []
    });

    if (preferencesError) {
      console.error('Preferences creation error:', preferencesError);
    }

    console.log('User records created manually for:', userId);
  } catch (error) {
    console.error('Error creating user records manually:', error);
    throw error;
  }
}

module.exports = {
  googleAccessTokenLogin: exports.googleAccessTokenLogin,
  verifyGoogleAccessToken,
  createUserRecordsManually
};
