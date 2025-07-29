// Quick verification script for Google OAuth configuration
import { GOOGLE_WEB_CLIENT_ID } from './src/config/api.js';

console.log('🔍 Verifying Google OAuth Configuration...');
console.log('');

// Check Client ID format
const clientId = GOOGLE_WEB_CLIENT_ID;
console.log('📋 Client ID:', clientId);

// Validate format
const isValidFormat = /^\d+-[a-zA-Z0-9]+\.apps\.googleusercontent\.com$/.test(clientId);
const hasHttpPrefix = clientId.startsWith('http://') || clientId.startsWith('https://');
const hasCorrectSuffix = clientId.endsWith('.apps.googleusercontent.com');

console.log('');
console.log('✅ Validation Results:');
console.log('  - Valid format:', isValidFormat ? '✅ YES' : '❌ NO');
console.log('  - No HTTP prefix:', !hasHttpPrefix ? '✅ YES' : '❌ NO (REMOVE HTTP PREFIX)');
console.log('  - Correct suffix:', hasCorrectSuffix ? '✅ YES' : '❌ NO');
console.log('');

if (isValidFormat && !hasHttpPrefix && hasCorrectSuffix) {
  console.log('🎉 Google OAuth configuration is CORRECT!');
  console.log('   You should now be able to sign in with Google.');
} else {
  console.log('❌ Google OAuth configuration has issues:');
  if (hasHttpPrefix) {
    console.log('   - Remove http:// or https:// prefix from Client ID');
  }
  if (!hasCorrectSuffix) {
    console.log('   - Client ID should end with .apps.googleusercontent.com');
  }
  if (!isValidFormat) {
    console.log('   - Client ID format should be: numbers-letters.apps.googleusercontent.com');
  }
}

console.log('');
console.log('📝 Expected format: 1234567890-abcdefghijklmnop.apps.googleusercontent.com');
console.log('📝 Your format:    ', clientId);
