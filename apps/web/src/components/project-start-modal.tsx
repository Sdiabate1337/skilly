'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle, Play } from 'lucide-react';

interface ProjectStartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  projectTitle: string;
}

export function ProjectStartModal({ isOpen, onClose, onConfirm, projectTitle }: ProjectStartModalProps) {
  const [isStarting, setIsStarting] = useState(false);

  const handleConfirm = async () => {
    setIsStarting(true);
    await onConfirm();
    setIsStarting(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Confirmer le choix du projet
          </DialogTitle>
          <DialogDescription className="text-left space-y-3">
            <p>
              Vous êtes sur le point de commencer le projet <span className="font-semibold text-gray-900 dark:text-white">"{projectTitle}"</span>.
            </p>
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
              <p className="text-amber-800 dark:text-amber-200 text-sm">
                ⚠️ <strong>Attention :</strong> En choisissant ce projet, les autres projets générés seront définitivement perdus et ne pourront plus être récupérés.
              </p>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Êtes-vous sûr de vouloir continuer avec ce projet ?
            </p>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isStarting}
          >
            Annuler
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isStarting}
            className="bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700"
          >
            {isStarting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Démarrage...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Commencer ce projet
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
