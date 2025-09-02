// Debug spécifique pour comprendre le problème de session storage
require('dotenv').config({ path: '.env.local' });

console.log('🔍 === DEBUG SESSION STORAGE ===\n');

const { createClient } = require('@supabase/supabase-js');

// Créer le client avec la même config que l'app
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
      debug: true,
      storage: {
        getItem: (key) => {
          console.log(`📥 Storage getItem called for: ${key}`);
          if (typeof localStorage !== 'undefined') {
            const value = localStorage.getItem(key);
            console.log(`   Value: ${value ? 'FOUND' : 'NULL'}`);
            return value;
          }
          console.log('   localStorage not available');
          return null;
        },
        setItem: (key, value) => {
          console.log(`📤 Storage setItem called for: ${key}`);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem(key, value);
            console.log('   ✅ Stored successfully');
          } else {
            console.log('   ❌ localStorage not available');
          }
        },
        removeItem: (key) => {
          console.log(`🗑️ Storage removeItem called for: ${key}`);
          if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(key);
            console.log('   ✅ Removed successfully');
          } else {
            console.log('   ❌ localStorage not available');
          }
        }
      }
    }
  }
);

console.log('Client créé, attente des logs...');

// Simuler une vérification de session
setTimeout(async () => {
  console.log('\n🔄 Test getSession...');
  try {
    const { data, error } = await supabase.auth.getSession();
    console.log('Résultat:', {
      hasSession: !!data.session,
      error: error?.message
    });
  } catch (err) {
    console.error('Erreur:', err.message);
  }
}, 2000);

// Garder le process ouvert pour voir les logs
setTimeout(() => {
  console.log('\n✅ === FIN DEBUG ===');
  process.exit(0);
}, 5000);
