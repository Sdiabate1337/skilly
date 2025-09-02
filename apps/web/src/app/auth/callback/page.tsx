'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/utils/supabase';

export default function AuthCallback() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('🔄 Processing OAuth callback...');
        
        // Get the current URL to check for tokens
        const currentUrl = window.location.href;
        console.log('📍 Current URL:', currentUrl);
        
        // Check if we have tokens in the URL hash
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        
        console.log('🔑 Tokens found:', { 
          hasAccessToken: !!accessToken, 
          hasRefreshToken: !!refreshToken 
        });

        if (accessToken) {
          // Manual session creation from hash tokens
          console.log('🔧 Creating session from tokens...');
          
          const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken || '',
          });

          if (sessionError) {
            console.error('❌ Session creation error:', sessionError);
            throw sessionError;
          }

          console.log('✅ Session created successfully:', sessionData);
          
          // Verify session persistence
          const { data: { session }, error: getSessionError } = await supabase.auth.getSession();
          
          if (getSessionError) {
            console.error('❌ Session verification error:', getSessionError);
            throw getSessionError;
          }

          if (session) {
            console.log('✅ Session verified and persisted:', {
              userId: session.user.id,
              email: session.user.email,
              expiresAt: session.expires_at
            });
            
            setStatus('success');
            
            // Redirect to landing page after successful authentication
            setTimeout(() => {
              router.push('/');
            }, 2000);
          } else {
            throw new Error('Session not found after creation');
          }
        } else {
          // Fallback: Let Supabase handle the callback automatically
          console.log('🔄 No tokens in hash, letting Supabase handle callback...');
          
          const { data, error } = await supabase.auth.getSession();
          
          if (error) {
            console.error('❌ Supabase callback error:', error);
            throw error;
          }

          if (data.session) {
            console.log('✅ Session found via Supabase callback:', data.session.user.email);
            setStatus('success');
            
            setTimeout(() => {
              router.push('/');
            }, 2000);
          } else {
            throw new Error('No session found after OAuth callback');
          }
        }
      } catch (err: any) {
        console.error('❌ Auth callback failed:', err);
        setStatus('error');
        setError(err.message || 'Authentication failed');
        
        // Redirect to login with error after 3 seconds
        setTimeout(() => {
          router.push('/auth/login?error=callback_failed');
        }, 3000);
      }
    };

    // Small delay to ensure URL is fully loaded
    const timer = setTimeout(handleAuthCallback, 100);
    
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          {status === 'loading' && (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-900">
                Completing authentication...
              </h2>
              <p className="text-gray-600 mt-2">
                Please wait while we sign you in.
              </p>
            </>
          )}
          
          {status === 'success' && (
            <>
              <div className="rounded-full h-12 w-12 bg-green-100 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                Authentication successful!
              </h2>
              <p className="text-gray-600 mt-2">
                Redirecting to the landing page...
              </p>
            </>
          )}
          
          {status === 'error' && (
            <>
              <div className="rounded-full h-12 w-12 bg-red-100 mx-auto mb-4 flex items-center justify-center">
                <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900">
                Authentication failed
              </h2>
              <p className="text-gray-600 mt-2">
                {error || 'Something went wrong during authentication.'}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Redirecting to login page...
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
