'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Clock, 
  Target, 
  BookOpen,
  ArrowLeft,
  Eye,
  Play,
  Brain,
  Star,
  Loader2,
  Plus
} from 'lucide-react';
import { toast } from 'sonner';
import { ProjectGeneration, ProjectPhase } from '@/packages/shared-types/src';
import { LandingNavigation } from '@/components/landing-navigation';
import { ProjectStartModal } from '@/components/project-start-modal';
import { ProgressService } from '@/services/progressService';

export default function ProjectsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [projects, setProjects] = useState<ProjectGeneration[]>([]);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [showStartModal, setShowStartModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  
  const theme = searchParams.get('theme');
  const difficulty = searchParams.get('difficulty');
  const isGenerated = searchParams.get('generated') === 'true';

  useEffect(() => {
    const loadProjects = () => {
      try {
        // Always try to load generated projects from localStorage first
        const storedProjects = localStorage.getItem('generatedProjects');
        const storedParams = localStorage.getItem('generationParams');
        
        if (storedProjects && storedParams) {
          const projects = JSON.parse(storedProjects);
          const params = JSON.parse(storedParams);
          
          // Check if any project has been started
          const hasStartedProject = projects.some((p: any) => p.isStarted === true);
          
          if (!hasStartedProject) {
            // No project started yet, show all generated projects
            // Ensure all projects have isStarted: false
            const projectsWithStatus = projects.map((p: any) => ({
              ...p,
              isStarted: p.isStarted || false
            }));
            setProjects(projectsWithStatus);
            setLoading(false);
            return;
          } else {
            // A project has been started, show only started projects or redirect to dashboard
            const startedProjects = projects.filter((p: any) => p.isStarted === true);
            setProjects(startedProjects);
            setLoading(false);
            return;
          }
        }

        // Fallback: check URL params for generated projects
        if (isGenerated && theme && difficulty) {
          // No stored projects but URL indicates generation - show empty state
          setProjects([]);
        }
      } catch (error) {
        console.error('Failed to load projects from localStorage:', error);
      }
      setLoading(false);
    };

    loadProjects();
    setTimeout(() => setIsVisible(true), 100);
  }, [theme, difficulty, isGenerated]);

  const DIFFICULTY_CONFIG = {
    easy: { color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300', label: 'Débutant' },
    intermediate: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', label: 'Intermédiaire' },
    advanced: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', label: 'Avancé' },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900">
        <LandingNavigation />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full mb-6 animate-pulse">
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Chargement de vos projets...
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Préparation de votre espace d'apprentissage personnalisé
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900 transition-all duration-500">
      <LandingNavigation />
      
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
          {/* Header */}
          <div className={`mb-8 lg:mb-12 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="flex items-center gap-4 mb-4 lg:mb-6">
              <Button
                variant="ghost"
                onClick={() => router.push('/')}
                className="gap-2 hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300 text-sm lg:text-base"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Retour à l'accueil</span>
                <span className="sm:hidden">Retour</span>
              </Button>
            </div>
            
            <div className="text-center px-4">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 mb-4 lg:mb-6">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-full flex items-center justify-center">
                  <Star className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-center">
                  <span className="gradient-text">Vos projets</span>{' '}
                  <span className="text-gray-900 dark:text-white">personnalisés</span>
                </h1>
              </div>
              
              {theme && (
                <div className="flex flex-wrap items-center justify-center gap-2 mb-3 lg:mb-4">
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-xs sm:text-sm">
                    {theme}
                  </Badge>
                  {difficulty && (
                    <Badge className={`${DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.color} text-xs sm:text-sm`}>
                      {DIFFICULTY_CONFIG[difficulty as keyof typeof DIFFICULTY_CONFIG]?.label}
                    </Badge>
                  )}
                </div>
              )}
              
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                Projets générés spécialement pour votre niveau et vos objectifs d'apprentissage
              </p>
            </div>
          </div>

          {/* Projects Grid */}
          {projects.length > 0 ? (
            <div className="grid gap-4 lg:gap-6">
              {projects.map((project, index) => (
                <Card 
                  key={project.id} 
                  className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover-lift micro-interaction opacity-0 animate-slide-up" 
                  style={{ 
                    animationDelay: `${index * 0.2}s`, 
                    animationFillMode: 'forwards' 
                  }}
                >
                  <CardContent className="p-4 sm:p-6 lg:p-8">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-4 lg:mb-6">
                      <div className="flex-1">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                          <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 dark:text-white">
                            {project.title}
                          </h3>
                          <Badge variant="outline" className="text-xs border-orange-200 text-orange-700 dark:border-orange-700 dark:text-orange-300 w-fit">
                            {project.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 leading-relaxed mb-4 lg:mb-6">
                          {project.description} 
                        </p>
                        
                        {/* Skills Preview */}
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Brain className="h-4 w-4 lg:h-5 lg:w-5 text-blue-500" />
                            <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Compétences développées :</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 sm:gap-2">
                            {project.skills?.slice(0, 4).map((skill: string, skillIndex: number) => (
                              <span key={skillIndex} className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                        
                        {/* Phases Preview */}
                        <div className="mb-4 lg:mb-6">
                          <div className="flex items-center gap-2 mb-2">
                            <Target className="h-4 w-4 lg:h-5 lg:w-5 text-emerald-500" />
                            <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Phases du projet :</span>
                          </div>
                          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            {project.phases?.slice(0, 2).map((phase: ProjectPhase) => phase.name).join(', ')}{project.phases && project.phases.length > 2 ? ` + ${project.phases.length - 2} autres` : ''}
                          </span>
                        </div>
                      </div>    
                    </div>
                    
                    <div className="flex flex-wrap gap-2 sm:gap-3 mb-4 lg:mb-6">
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 px-2 sm:px-3 py-1 text-xs sm:text-sm">
                        {project.category}
                      </Badge>
                      <Badge variant="outline" className="border-emerald-200 text-emerald-700 dark:border-emerald-700 dark:text-emerald-300 px-2 sm:px-3 py-1 text-xs sm:text-sm">
                        <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                        {project.estimated_time}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-6 lg:mb-8">
                      {project.tags?.map((tag: string, tagIndex: number) => (
                        <span key={tagIndex} className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                          {tag}
                        </span>
                      ))}
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <Button
                        onClick={() => {
                          router.push(`/projects/${project.id}`);
                        }}
                        className="w-full sm:flex-1 h-10 sm:h-12 text-sm sm:text-base bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        <span className="hidden sm:inline">Voir les détails</span>
                        <span className="sm:hidden">Détails</span>
                      </Button>
                      <Button 
                        variant="outline" 
                        className="gap-2 w-full sm:w-auto h-10 sm:h-12 px-4 sm:px-6 text-sm sm:text-base hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700 dark:hover:bg-emerald-900/20 transition-all duration-300 hover:scale-105"
                        onClick={() => {
                          // Initialize progress tracking when starting a project
                          if (!ProgressService.getProjectProgress(project.id)) {
                            ProgressService.initializeProjectProgress(project.id, project.phases || []);
                          }
                          setSelectedProject(project);
                          setShowStartModal(true);
                        }}
                      >
                        <Play className="h-4 w-4 sm:h-5 sm:w-5" />
                        Commencer
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Aucun projet trouvé
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Retournez à l'accueil pour générer de nouveaux projets
              </p>
              <Button 
                onClick={() => router.push('/')}
                className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour à l'accueil
              </Button>
            </div>
          )}

          {/* Call to Action */}
          {projects.length > 0 && (
            <div className="mt-12 lg:mt-16 text-center opacity-0 animate-fade-in px-4" style={{ animationDelay: `${projects.length * 0.2 + 0.5}s`, animationFillMode: 'forwards' }}>
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 mb-4 lg:mb-6">
                Envie d'explorer d'autres domaines ?
              </p>
              <Button 
                variant="outline" 
                onClick={() => router.push('/')}
                className="gap-2 h-10 sm:h-12 px-4 sm:px-6 text-sm sm:text-base w-full sm:w-auto max-w-xs hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 dark:hover:bg-blue-900/20 transition-all duration-300 hover:scale-105"
              >
                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Générer de nouveaux projets</span>
                <span className="sm:hidden">Nouveaux projets</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Project Start Confirmation Modal */}
      <ProjectStartModal
        isOpen={showStartModal}
        onClose={() => {
          setShowStartModal(false);
          setSelectedProject(null);
        }}
        onConfirm={async () => {
          if (selectedProject) {
            // Mark project as started in the projects array
            const storedProjects = localStorage.getItem('generatedProjects');
            if (storedProjects) {
              const projects = JSON.parse(storedProjects);
              const updatedProjects = projects.map((p: any) => ({
                ...p,
                isStarted: p.id === selectedProject.id ? true : false
              }));
              
              // Update localStorage with started project
              localStorage.setItem('generatedProjects', JSON.stringify(updatedProjects));
              
              // Save started project to database
              try {
                const startedProject = updatedProjects.find((p: any) => p.isStarted);
                if (startedProject) {
                  // Get auth token from localStorage
                  const authToken = localStorage.getItem('sb-kbpkumscloegfjtvaugo-auth-token');
                  let token = null;
                  
                  if (authToken) {
                    const authData = JSON.parse(authToken);
                    token = authData.access_token;
                  }
                  
                  const response = await fetch('/api/projects', {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': token ? `Bearer ${token}` : '',
                    },
                    body: JSON.stringify(startedProject)
                  });
                  
                  if (!response.ok) {
                    console.error('Failed to save project to database');
                  } else {
                    console.log('✅ Project saved to database successfully');
                  }
                }
              } catch (error) {
                console.error('Error saving project to database:', error);
              }
            }
            
            // Show success message
            toast.success(`Projet "${selectedProject.title}" démarré avec succès !`);
            
            // Navigate to project detail page
            router.push(`/projects/${selectedProject.id}`);
            
            // Close modal
            setShowStartModal(false);
            setSelectedProject(null);
          }
        }}
        projectTitle={selectedProject?.title || ''}
      />
    </div>
  );
}
