// Test geocoding functionality
import * as Location from 'expo-location';

export const testGeocoding = async () => {
  try {
    console.log('Testing geocoding for different cities...');
    
    const testCities = [
      'Mumbai, Maharashtra, India',
      'Delhi, Delhi, India', 
      'Chennai, Tamil Nadu, India',
      'Kolkata, West Bengal, India',
      'Pune, Maharashtra, India'
    ];

    for (const city of testCities) {
      try {
        console.log(`\nGeocoding: ${city}`);
        const results = await Location.geocodeAsync(city);
        
        if (results && results.length > 0) {
          const coords = results[0];
          console.log(`✅ ${city}: ${coords.latitude}, ${coords.longitude}`);
        } else {
          console.log(`❌ No results for: ${city}`);
        }
      } catch (error) {
        console.log(`❌ Error geocoding ${city}:`, error.message);
      }
    }
  } catch (error) {
    console.error('Geocoding test error:', error);
  }
};

export default testGeocoding;