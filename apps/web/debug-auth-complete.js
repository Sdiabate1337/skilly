// Diagnostic complet du système d'authentification EduProject
console.log('🔍 === DIAGNOSTIC AUTHENTIFICATION COMPLET ===');

// 1. Variables d'environnement
console.log('\n📋 1. VARIABLES D\'ENVIRONNEMENT:');
console.log('NEXT_PUBLIC_SUPABASE_URL:', process.env.NEXT_PUBLIC_SUPABASE_URL || 'MANQUANT');
console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY:', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'PRÉSENT' : 'MANQUANT');

// 2. Configuration Supabase
console.log('\n⚙️ 2. CONFIGURATION SUPABASE:');
import { supabase } from './src/utils/supabase.js';
console.log('Client Supabase créé:', !!supabase);

// 3. Test de connexion basique
console.log('\n🔗 3. TEST CONNEXION SUPABASE:');
try {
  const { data, error } = await supabase.auth.getSession();
  console.log('Session actuelle:', {
    hasSession: !!data.session,
    user: data.session?.user?.email || 'Aucun utilisateur',
    error: error?.message || 'Aucune erreur'
  });
} catch (err) {
  console.error('Erreur getSession:', err.message);
}

// 4. Test localStorage
console.log('\n💾 4. STOCKAGE LOCAL:');
if (typeof window !== 'undefined') {
  const authKeys = Object.keys(localStorage).filter(key => key.includes('supabase') || key.includes('auth'));
  console.log('Clés auth dans localStorage:', authKeys);
  
  authKeys.forEach(key => {
    const value = localStorage.getItem(key);
    console.log(`${key}:`, value ? 'PRÉSENT' : 'VIDE');
  });
} else {
  console.log('localStorage non disponible (côté serveur)');
}

// 5. Test URL callback
console.log('\n🔗 5. TEST URL CALLBACK:');
if (typeof window !== 'undefined') {
  console.log('URL actuelle:', window.location.href);
  console.log('Hash présent:', !!window.location.hash);
  if (window.location.hash) {
    console.log('Hash content:', window.location.hash.substring(0, 200) + '...');
    
    // Parse tokens
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    console.log('access_token présent:', !!hashParams.get('access_token'));
    console.log('refresh_token présent:', !!hashParams.get('refresh_token'));
    console.log('expires_at:', hashParams.get('expires_at'));
  }
}

// 6. Test manuel de création de session
console.log('\n🔧 6. TEST CRÉATION SESSION MANUELLE:');
if (typeof window !== 'undefined' && window.location.hash) {
  try {
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    
    if (accessToken && refreshToken) {
      console.log('Tentative de création de session avec tokens...');
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken
      });
      
      console.log('Résultat setSession:', {
        success: !!data.session,
        user: data.session?.user?.email,
        error: error?.message
      });
    }
  } catch (err) {
    console.error('Erreur setSession:', err.message);
  }
}

// 7. Vérification des cookies
console.log('\n🍪 7. COOKIES:');
if (typeof document !== 'undefined') {
  const cookies = document.cookie.split(';').filter(cookie => 
    cookie.includes('supabase') || cookie.includes('auth')
  );
  console.log('Cookies auth:', cookies.length > 0 ? cookies : 'Aucun cookie auth trouvé');
}

console.log('\n✅ === FIN DIAGNOSTIC ===');
