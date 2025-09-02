// Script de débogage pour l'état d'authentification
console.log('🔍 DIAGNOSTIC AUTHENTIFICATION SKILLY');
console.log('=====================================');

// Vérifier les cookies Supabase
const cookies = document.cookie.split(';');
const supabaseCookies = cookies.filter(cookie => 
  cookie.includes('supabase') || 
  cookie.includes('sb-') ||
  cookie.includes('auth')
);

console.log('📝 Cookies d\'authentification trouvés:');
if (supabaseCookies.length > 0) {
  supabaseCookies.forEach(cookie => {
    console.log(`  - ${cookie.trim()}`);
  });
} else {
  console.log('  ❌ Aucun cookie d\'authentification trouvé');
}

// Vérifier le localStorage
console.log('\n💾 LocalStorage Supabase:');
const localStorageKeys = Object.keys(localStorage).filter(key => 
  key.includes('supabase') || key.includes('sb-')
);

if (localStorageKeys.length > 0) {
  localStorageKeys.forEach(key => {
    const value = localStorage.getItem(key);
    console.log(`  - ${key}:`, value ? 'Présent' : 'Vide');
  });
} else {
  console.log('  ❌ Aucune donnée Supabase dans localStorage');
}

// Vérifier l'état React du contexte d'auth
console.log('\n🔐 État du contexte d\'authentification:');
console.log('  - Vérifiez dans les React DevTools le AuthProvider');
console.log('  - Recherchez l\'état "user" dans le contexte');

console.log('\n🌐 URL actuelle:', window.location.href);
console.log('📍 Pathname:', window.location.pathname);

console.log('\n📋 ÉTAPES DE DÉBOGAGE:');
console.log('1. Ouvrez les DevTools (F12)');
console.log('2. Allez dans l\'onglet Network');
console.log('3. Cliquez sur "Voir les détails" d\'un projet');
console.log('4. Observez les requêtes et redirections');
console.log('5. Vérifiez les headers d\'authentification');

console.log('\n🔧 SOLUTIONS POSSIBLES:');
console.log('- Problème de synchronisation session client/serveur');
console.log('- Cookies Supabase expirés ou mal configurés');
console.log('- Middleware trop strict');
console.log('- Problème de domaine/CORS');
