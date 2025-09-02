'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  Trophy, 
  Target,
  ChevronDown,
  ChevronRight,
  Play,
  CheckSquare
} from 'lucide-react';
import { ProgressService, type ProjectProgress, type PhaseProgress } from '@/services/progressService';
import { toast } from 'sonner';

interface PhaseTrackerProps {
  projectId: string;
  projectPhases: any[];
  onProgressUpdate?: (progress: number) => void;
}

export function PhaseTracker({ projectId, projectPhases, onProgressUpdate }: PhaseTrackerProps) {
  const [projectProgress, setProjectProgress] = useState<ProjectProgress | null>(null);
  const [expandedPhases, setExpandedPhases] = useState<Set<number>>(new Set([0])); // First phase expanded by default

  useEffect(() => {
    // Initialize or load existing progress
    let progress = ProgressService.getProjectProgress(projectId);
    
    if (!progress) {
      // Initialize progress for new project
      progress = ProgressService.initializeProjectProgress(projectId, projectPhases);
    }
    
    setProjectProgress(progress);
  }, [projectId, projectPhases]);

  const toggleDeliverable = (phaseIndex: number, deliverableIndex: number) => {
    const updatedProgress = ProgressService.toggleDeliverable(projectId, phaseIndex, deliverableIndex);
    if (updatedProgress) {
      setProjectProgress(updatedProgress);
      onProgressUpdate?.(updatedProgress.overallProgress);
      
      // Show appropriate toast message
      const deliverable = projectPhases[phaseIndex]?.deliverables[deliverableIndex];
      const isCompleted = updatedProgress.phases[phaseIndex]?.deliverables[deliverableIndex]?.completed;
      
      if (isCompleted) {
        toast.success(`✅ "${deliverable}" terminé !`);
        
        // Check if phase is completed
        if (updatedProgress.phases[phaseIndex]?.completed) {
          toast.success(`🎉 Phase "${projectPhases[phaseIndex]?.title}" complétée !`);
        }
        
        // Check if project is completed
        if (updatedProgress.overallProgress === 100) {
          toast.success(`🏆 Projet terminé ! Félicitations !`);
        }
      } else {
        toast.info(`Livrable "${deliverable}" marqué comme non terminé`);
      }
    }
  };

  const completePhase = (phaseIndex: number) => {
    const updatedProgress = ProgressService.completePhase(projectId, phaseIndex);
    if (updatedProgress) {
      setProjectProgress(updatedProgress);
      onProgressUpdate?.(updatedProgress.overallProgress);
      toast.success(`🎉 Phase "${projectPhases[phaseIndex]?.title}" complétée !`);
    }
  };

  const togglePhaseExpansion = (phaseIndex: number) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseIndex)) {
      newExpanded.delete(phaseIndex);
    } else {
      newExpanded.add(phaseIndex);
    }
    setExpandedPhases(newExpanded);
  };

  if (!projectProgress) {
    return (
      <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-300">Chargement du suivi de progression...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Overall Progress Card */}
      <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
        <CardHeader className="pb-3 lg:pb-4">
          <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
            <Target className="h-4 w-4 lg:h-5 lg:w-5 text-emerald-500" />
            Progression Globale
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-lg lg:text-xl font-bold text-gray-900 dark:text-white">
                {projectProgress.overallProgress}%
              </span>
              <Badge className={
                projectProgress.status === 'completed' 
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300'
                  : projectProgress.status === 'in_progress'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                  : 'bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-300'
              }>
                {projectProgress.status === 'completed' ? 'Terminé' : 
                 projectProgress.status === 'in_progress' ? 'En cours' : 'Pas commencé'}
              </Badge>
            </div>
            <Progress 
              value={projectProgress.overallProgress} 
              className="h-3 lg:h-4 bg-gray-200 dark:bg-gray-700"
            />
            <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400">
              {projectProgress.phases.filter(p => p.completed).length} / {projectProgress.phases.length} phases terminées
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Phases List */}
      <div className="space-y-3 lg:space-y-4">
        {projectPhases.map((phase, phaseIndex) => {
          const phaseProgress = projectProgress.phases[phaseIndex];
          const isExpanded = expandedPhases.has(phaseIndex);
          
          return (
            <Card 
              key={phaseIndex} 
              className={`border-0 backdrop-blur-sm transition-all duration-300 ${
                phaseProgress?.completed 
                  ? 'bg-emerald-50/80 dark:bg-emerald-900/20' 
                  : 'bg-white/60 dark:bg-gray-800/60'
              }`}
            >
              <CardHeader 
                className="pb-2 lg:pb-3 cursor-pointer hover:bg-white/50 dark:hover:bg-gray-700/30 transition-colors"
                onClick={() => togglePhaseExpansion(phaseIndex)}
              >
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 lg:gap-3 text-sm lg:text-base">
                    <div className={`w-6 h-6 lg:w-8 lg:h-8 rounded-full flex items-center justify-center text-white font-bold text-xs lg:text-sm transition-all duration-300 ${
                      phaseProgress?.completed 
                        ? 'bg-emerald-500' 
                        : phaseProgress?.progress > 0 
                        ? 'bg-blue-500' 
                        : 'bg-gray-400'
                    }`}>
                      {phaseProgress?.completed ? (
                        <CheckCircle2 className="h-3 w-3 lg:h-4 lg:w-4" />
                      ) : (
                        phaseIndex + 1
                      )}
                    </div>
                    <span className="text-gray-900 dark:text-white leading-tight">
                      {phase.title}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {phaseProgress?.progress || 0}%
                    </Badge>
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        completePhase(phaseIndex);
                      }}
                      className="h-8 w-8 p-0 hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
                      disabled={phaseProgress?.completed}
                    >
                      <CheckSquare className="h-4 w-4 text-emerald-600" />
                    </Button>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                </div>
                {phaseProgress && phaseProgress.progress > 0 && (
                  <Progress 
                    value={phaseProgress.progress} 
                    className="h-1.5 lg:h-2 mt-2 bg-gray-200 dark:bg-gray-700"
                  />
                )}
              </CardHeader>
              
              {isExpanded && (
                <CardContent className="pt-0 pb-4 lg:pb-6">
                  <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-300 mb-3 lg:mb-4 leading-relaxed">
                    {phase.description}
                  </p>
                  
                  <div className="space-y-3 lg:space-y-4">
                    <div>
                      <h4 className="font-medium mb-2 lg:mb-3 text-xs lg:text-sm text-gray-900 dark:text-white flex items-center gap-2">
                        <Trophy className="h-3 w-3 lg:h-4 lg:w-4 text-yellow-500" />
                        Livrables ({phaseProgress?.deliverables.filter(d => d.completed).length || 0}/{phase.deliverables.length})
                      </h4>
                      <div className="space-y-2">
                        {phase.deliverables.map((deliverable: string, deliverableIndex: number) => {
                          const isCompleted = phaseProgress?.deliverables[deliverableIndex]?.completed || false;
                          
                          return (
                            <div 
                              key={deliverableIndex}
                              className={`flex items-start gap-3 p-2 lg:p-3 rounded-lg border transition-all duration-200 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/30 ${
                                isCompleted 
                                  ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' 
                                  : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
                              }`}
                              onClick={() => toggleDeliverable(phaseIndex, deliverableIndex)}
                            >
                              <div className="pt-0.5">
                                {isCompleted ? (
                                  <CheckCircle2 className="h-4 w-4 lg:h-5 lg:w-5 text-emerald-500" />
                                ) : (
                                  <Circle className="h-4 w-4 lg:h-5 lg:w-5 text-gray-400" />
                                )}
                              </div>
                              <span className={`text-xs lg:text-sm leading-relaxed flex-1 ${
                                isCompleted 
                                  ? 'text-emerald-700 dark:text-emerald-300 line-through' 
                                  : 'text-gray-700 dark:text-gray-300'
                              }`}>
                                {deliverable}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                      <Clock className="h-3 w-3 lg:h-4 lg:w-4 text-blue-500" />
                      <span className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">
                        Durée estimée: {phase.estimated_duration}
                      </span>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
