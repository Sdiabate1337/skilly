import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
    debug: true,
    storage: {
      getItem: (key) => {
        if (typeof window !== 'undefined') {
          return window.localStorage.getItem(key);
        }
        return null;
      },
      setItem: (key, value) => {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, value);
        }
      },
      removeItem: (key) => {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(key);
        }
      }
    }
  }
});

// Export createClient function for API service
export const createClient = () => supabase;

// Auth helper functions
export const signInWithGoogle = async () => {
  console.log('🔧 Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
  console.log('🔧 Callback URL:', `${window.location.origin}/auth/callback`);
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      }
    }
  });
  
  if (error) {
    console.error('❌ Supabase OAuth error:', error);
    throw error;
  }
  
  console.log('✅ OAuth initiated successfully:', data);
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  
  if (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      // Handle session missing error gracefully
      if (error.message.includes('Auth session missing')) {
        console.log('No active session found');
        return null;
      }
      console.error('Error getting current user:', error);
      return null;
    }
    
    return user;
  } catch (error) {
    console.log('Session not available yet');
    return null;
  }
};

export const getSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      if (error.message.includes('Auth session missing')) {
        console.log('No active session found');
        return null;
      }
      console.error('Error getting session:', error);
      return null;
    }
    
    return session;
  } catch (error) {
    console.log('Session not available yet');
    return null;
  }
};
