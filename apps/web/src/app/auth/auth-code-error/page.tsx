'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AuthCodeError() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900 flex items-center justify-center">
      <div className="text-center max-w-md mx-auto p-6">
        <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Erreur d'authentification
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          Une erreur s'est produite lors de la connexion avec Google. 
          Veuillez réessayer.
        </p>
        <div className="space-y-3">
          <Button 
            onClick={() => router.push('/auth/login')}
            className="w-full"
          >
            Retour à la connexion
          </Button>
          <Button 
            variant="outline"
            onClick={() => router.push('/')}
            className="w-full"
          >
            Retour à l'accueil
          </Button>
        </div>
      </div>
    </div>
  );
}
