'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/theme-toggle';
import { signInWithGoogle } from '@/utils/supabase';
import { 
  Sparkles, 
  ArrowLeft,
  Chrome,
  Loader2,
  Shield,
  Zap,
  BookOpen,
  Brain,
  Star,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    
    try {
      console.log('🚀 Starting Google OAuth login...');
      const result = await signInWithGoogle();
      console.log('📝 OAuth result:', result);
      toast.success('Redirection vers Google...');
      // The redirect will be handled by Supabase
    } catch (error: any) {
      console.error('❌ Login error:', error);
      toast.error(error.message || 'Erreur lors de la connexion');
      setIsLoading(false);
    }
  };

  const handleBackToHome = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900 transition-all duration-500 flex items-center justify-center p-4">
      {/* Floating Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-xl animate-float" />
        <div className="absolute top-40 right-20 w-24 h-24 bg-purple-500/10 rounded-full blur-xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-32 left-1/4 w-40 h-40 bg-emerald-500/10 rounded-full blur-xl animate-float" style={{ animationDelay: '4s' }} />
        <div className="absolute bottom-20 right-10 w-28 h-28 bg-pink-500/10 rounded-full blur-xl animate-float" style={{ animationDelay: '1s' }} />
      </div>

      {/* Theme Toggle - Top Right */}
      <div className="absolute top-6 right-6 z-10">
        <ThemeToggle />
      </div>

      <div className={`w-full max-w-lg relative z-10 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={handleBackToHome}
          className="mb-8 gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white micro-interaction"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour à l'accueil
        </Button>

        {/* Main Login Card */}
        <Card className="border-0 glass-effect shadow-2xl hover-lift">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-300">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold gradient-text">
                    Skilly
                  </h1>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Développez vos compétences</p>
                </div>
              </div>
              
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                Prêt à progresser ?
              </h2>
              <p className="text-gray-600 dark:text-gray-300 text-lg">
                Connectez-vous et commencez votre parcours d'apprentissage personnalisé
              </p>
            </div>

 

            {/* Google Login Button */}
            <Button
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full h-14 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 gap-3 text-lg font-medium shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:hover:scale-100 micro-interaction"
            >
              {isLoading ? (
                <>
                  <div className="w-6 h-6 border-2 border-gray-400 border-t-gray-900 dark:border-t-white rounded-full animate-spin" />
                  Connexion en cours...
                </>
              ) : (
                <>
                  <Chrome className="h-6 w-6 text-blue-500" />
                  Continuer avec Google
                </>
              )}
            </Button>

            {/* Security Badge */}
            <div className="flex items-center justify-center gap-2 mt-6 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800">
              <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                Connexion sécurisée SSL
              </span>
            </div>

            {/* Privacy Notice */}
            <div className="text-center mt-6">
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                En vous connectant, vous acceptez nos{' '}
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline transition-colors">
                  Conditions d'utilisation
                </a>{' '}
                et notre{' '}
                <a href="#" className="text-blue-600 dark:text-blue-400 hover:underline transition-colors">
                  Politique de confidentialité
                </a>
              </p>
            </div>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}
