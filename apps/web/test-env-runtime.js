// Test des variables d'environnement au runtime
console.log('🧪 === TEST VARIABLES RUNTIME ===\n');

console.log('Variables d\'environnement Next.js:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || 'UNDEFINED');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'DEFINED' : 'UNDEFINED');

// Test de création du client Supabase
if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  console.log('\n✅ Variables disponibles - Test client Supabase...');
  
  try {
    const { createClient } = require('@supabase/supabase-js');
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    
    console.log('✅ Client Supabase créé avec succès');
    
    // Test de base
    supabase.auth.getSession().then(({ data, error }) => {
      console.log('Session test:', {
        hasSession: !!data.session,
        error: error?.message || 'Aucune erreur'
      });
    });
    
  } catch (error) {
    console.error('❌ Erreur création client:', error.message);
  }
} else {
  console.log('\n❌ Variables manquantes - impossible de tester Supabase');
}

console.log('\n✅ === FIN TEST ===');
