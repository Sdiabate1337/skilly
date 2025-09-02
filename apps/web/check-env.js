// Script pour vérifier les variables d'environnement
const fs = require('fs');
const path = require('path');

console.log('🔍 === VÉRIFICATION VARIABLES D\'ENVIRONNEMENT ===\n');

// 1. Vérifier si .env.local existe
const envLocalPath = path.join(__dirname, '.env.local');
const envLocalExists = fs.existsSync(envLocalPath);

console.log('📁 Fichier .env.local:', envLocalExists ? 'EXISTE' : 'MANQUANT');

if (envLocalExists) {
  try {
    const envContent = fs.readFileSync(envLocalPath, 'utf8');
    const lines = envContent.split('\n').filter(line => line.trim() && !line.startsWith('#'));
    
    console.log('📋 Variables trouvées:');
    lines.forEach(line => {
      const [key] = line.split('=');
      if (key) {
        console.log(`  - ${key.trim()}`);
      }
    });
    
    // Vérifier les variables critiques
    const hasSupabaseUrl = envContent.includes('NEXT_PUBLIC_SUPABASE_URL=');
    const hasSupabaseKey = envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY=');
    
    console.log('\n🎯 Variables critiques:');
    console.log('  - NEXT_PUBLIC_SUPABASE_URL:', hasSupabaseUrl ? '✅ PRÉSENT' : '❌ MANQUANT');
    console.log('  - NEXT_PUBLIC_SUPABASE_ANON_KEY:', hasSupabaseKey ? '✅ PRÉSENT' : '❌ MANQUANT');
    
  } catch (error) {
    console.error('❌ Erreur lecture .env.local:', error.message);
  }
} else {
  console.log('\n❌ Le fichier .env.local est manquant !');
  console.log('📝 Créez-le à partir de .env.local.template');
}

// 2. Vérifier les variables d'environnement du processus
console.log('\n🔧 Variables d\'environnement du processus:');
console.log('  - NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || 'NON DÉFINI');
console.log('  - NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'DÉFINI' : 'NON DÉFINI');

console.log('\n✅ === FIN VÉRIFICATION ===');
