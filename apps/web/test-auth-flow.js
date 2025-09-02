// Test complet du flux d'authentification
console.log('🧪 === TEST FLUX AUTHENTIFICATION ===\n');

// Test des variables d'environnement après redémarrage
console.log('1. 📋 Variables d\'environnement:');
console.log('   SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || 'MANQUANT');
console.log('   SUPABASE_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'PRÉSENT' : 'MANQUANT');

// Test de création du client Supabase
console.log('\n2. 🔧 Test client Supabase:');
try {
  const { createClient } = require('@supabase/supabase-js');
  
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    console.log('   ❌ Variables manquantes - impossible de créer le client');
  } else {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    console.log('   ✅ Client Supabase créé avec succès');
    
    // Test de connexion basique
    console.log('\n3. 🔗 Test connexion Supabase:');
    supabase.auth.getSession().then(({ data, error }) => {
      console.log('   Session:', {
        hasSession: !!data.session,
        error: error?.message || 'Aucune erreur'
      });
    }).catch(err => {
      console.log('   ❌ Erreur:', err.message);
    });
  }
} catch (error) {
  console.log('   ❌ Erreur création client:', error.message);
}

console.log('\n✅ === FIN TEST ===');
