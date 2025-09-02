// Test direct avec dotenv
require('dotenv').config({ path: '.env.local' });

console.log('🧪 === TEST AVEC DOTENV ===\n');

console.log('Variables après dotenv:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || 'UNDEFINED');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'DEFINED' : 'UNDEFINED');

if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.log('\n✅ Variables chargées - Test client Supabase...');
  
  try {
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
          debug: true
        }
      }
    );
    
    console.log('✅ Client Supabase créé avec succès');
    console.log('URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
    
  } catch (error) {
    console.error('❌ Erreur création client:', error.message);
  }
} else {
  console.log('\n❌ Variables toujours manquantes');
}

console.log('\n✅ === FIN TEST ===');
