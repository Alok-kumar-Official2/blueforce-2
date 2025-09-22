// Authentication Test - Try different header combinations
import { API_BASE_URL, SUPABASE_ANON_KEY } from '../config/api';
import { getToken } from './secureStore';

export const testDifferentAuthMethods = async () => {
  const token = await getToken();
  
  if (!token) {
    console.log('❌ No token available for testing');
    return;
  }

  console.log('🧪 Testing different authentication methods...');
  console.log('Token preview:', token.substring(0, 50) + '...');

  const testCases = [
    {
      name: 'Current Method (Bearer + apikey)',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'apikey': SUPABASE_ANON_KEY,
      }
    },
    {
      name: 'Only Bearer Token',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      }
    },
    {
      name: 'Token as apikey only',
      headers: {
        'Content-Type': 'application/json',
        'apikey': token,
      }
    },
    {
      name: 'Supabase Standard Headers',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'apikey': SUPABASE_ANON_KEY,
        'Prefer': 'return=representation',
      }
    },
    {
      name: 'Custom Backend Headers',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'X-API-Key': SUPABASE_ANON_KEY,
        'X-Auth-Token': token,
      }
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n🧪 Testing: ${testCase.name}`);
    
    try {
      const response = await fetch(`${API_BASE_URL}/jobseeker/profile`, {
        method: 'GET',
        headers: testCase.headers,
      });

      console.log(`   Status: ${response.status}`);
      
      if (response.ok) {
        console.log(`   ✅ SUCCESS! ${testCase.name} works!`);
        const data = await response.json();
        console.log(`   Data preview:`, Object.keys(data));
        return testCase; // Return the working method
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        console.log(`   ❌ Failed: ${errorData.message}`);
      }
    } catch (error) {
      console.log(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n❌ All authentication methods failed');
  return null;
};

// Test if the token is valid by decoding it
export const analyzeJWTToken = async () => {
  const token = await getToken();
  
  if (!token) {
    console.log('❌ No token to analyze');
    return;
  }

  try {
    console.log('🔍 JWT Token Analysis:');
    
    const parts = token.split('.');
    if (parts.length !== 3) {
      console.log('❌ Invalid JWT format');
      return;
    }

    // Decode payload
    const payload = JSON.parse(atob(parts[1]));
    
    console.log('📋 Token Claims:');
    console.log('  Issuer (iss):', payload.iss);
    console.log('  Subject (sub):', payload.sub);
    console.log('  Audience (aud):', payload.aud);
    console.log('  Role:', payload.role);
    console.log('  Email:', payload.email);
    console.log('  Expires:', new Date(payload.exp * 1000));
    console.log('  Issued:', new Date(payload.iat * 1000));
    
    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    const isExpired = payload.exp < now;
    console.log('  Is Expired:', isExpired);
    
    if (isExpired) {
      console.log('❌ Token is expired! This is why backend rejects it.');
    } else {
      console.log('✅ Token is valid and not expired');
    }
    
  } catch (error) {
    console.log('❌ Failed to decode token:', error.message);
  }
};
