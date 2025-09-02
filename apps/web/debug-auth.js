// Script de débogage pour identifier l'URL de callback Supabase
console.log('🔍 URLs de callback à configurer dans Google Cloud Console :');
console.log('');

// URL de base de votre projet Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project.supabase.co';

// URL de callback Supabase pour Google OAuth
const supabaseCallback = `${supabaseUrl}/auth/v1/callback`;

console.log('1. URL de callback Supabase (à ajouter dans Google Cloud Console) :');
console.log(`   ${supabaseCallback}`);
console.log('');

// URLs de développement local
const localUrls = [
  'http://localhost:3000/auth/callback',
  'http://localhost:3001/auth/callback', 
  'http://localhost:3002/auth/callback'
];

console.log('2. URLs de développement local (optionnelles) :');
localUrls.forEach(url => console.log(`   ${url}`));
console.log('');

console.log('📋 Étapes à suivre :');
console.log('1. Allez sur Google Cloud Console');
console.log('2. Sélectionnez votre projet');
console.log('3. APIs & Services > Credentials');
console.log('4. Cliquez sur votre Client ID OAuth 2.0');
console.log('5. Dans "Authorized redirect URIs", ajoutez l\'URL Supabase ci-dessus');
console.log('6. Sauvegardez les modifications');
console.log('');
console.log('⚠️  Important : Utilisez EXACTEMENT l\'URL Supabase, pas l\'URL de votre app Next.js !');
