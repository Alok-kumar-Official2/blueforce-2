import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://dpumbbgcubbcbhruoubp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRwdW1iYmdjdWJiY2JocnVvdWJwIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MDQyMzU4OSwiZXhwIjoyMDY1OTk5NTg5fQ.bUderTpIoUNTXLVjj2m-9EpJGvLNsgXN4R-VTNGZmN0'
;
console.log('Supabase initialized ✅');

 const supabase = createClient(supabaseUrl, supabaseAnonKey, {
   
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export default supabase;