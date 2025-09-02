'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/components/auth-provider';
import { LandingNavigation } from '@/components/landing-navigation';
import { apiService, type GeneratedProject as BaseGeneratedProject } from '@/services/api';
import { ProgressService } from '@/services/progressService';

// Extended type that includes frontend-specific properties
interface GeneratedProject extends BaseGeneratedProject {
  isStarted?: boolean;
  theme?: string;
  estimatedTime?: string; // Map from estimated_time
}
import { 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Target,
  ArrowRight,
  Plus,
  BarChart3,
  Calendar,
  CheckCircle2,
  Circle,
  PlayCircle,
  Sparkles
} from 'lucide-react';

interface Project {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number;
  estimatedTime: string;
  createdAt: string;
  updatedAt: string;
  theme?: string;
  isStarted?: boolean;
  phases?: any[];
}

interface UserProject {
  id: string;
  user_id: string;
  project_data: any;
  status: string;
  progress: number;
  created_at: string;
  updated_at: string;
}

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [userProjects, setUserProjects] = useState<UserProject[]>([]);
  const [generatedProjects, setGeneratedProjects] = useState<GeneratedProject[]>([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    completedProjects: 0,
    inProgressProjects: 0,
    totalHours: 0,
    thisWeekProgress: 0,
    averageProgress: 0
  });
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);

  useEffect(() => {
    console.log('🔍 Dashboard auth check:', { user: !!user, loading, userEmail: user?.email });
    
    if (!loading && !user) {
      console.log('❌ No user found, redirecting to login');
      router.push('/auth/login');
      return;
    }
    
    if (user) {
      console.log('✅ User authenticated:', user.email);
    }
  }, [user, loading, router]);

  // Load user projects from localStorage and database
  useEffect(() => {
    if (!user) return;
    
    const loadUserProjects = async () => {
      setIsLoadingProjects(true);
      try {
        // 1. Load generated projects from localStorage
        const storedProjects = localStorage.getItem('generatedProjects');
        let localGeneratedProjects: GeneratedProject[] = [];
        
        if (storedProjects) {
          const rawProjects = JSON.parse(storedProjects);
          // Map API properties to frontend properties
          localGeneratedProjects = rawProjects.map((project: any) => ({
            ...project,
            estimatedTime: project.estimatedTime || project.estimated_time || 'Non défini'
          }));
          setGeneratedProjects(localGeneratedProjects);
        }
        
        // 2. Load user projects from database
        let dbProjects: UserProject[] = [];
        try {
          dbProjects = await apiService.getUserProjects();
          setUserProjects(dbProjects);
          console.log('✅ Loaded projects from database:', dbProjects.length);
        } catch (error) {
          console.log('ℹ️ No database projects found or error loading:', error);
          setUserProjects([]);
        }
        
        // 3. Combine and transform projects for dashboard display
        const combinedProjects: Project[] = [];
        
        // Add started projects from localStorage
        localGeneratedProjects
          .filter(p => p.isStarted)
          .forEach(genProject => {
            // Check if this project exists in database
            const dbProject = dbProjects?.find(db => db.project_data?.id === genProject.id);
            
            combinedProjects.push({
              id: genProject.id,
              title: genProject.title || 'Projet sans titre',
              description: genProject.description || 'Description non disponible',
              category: genProject.category || 'Général',
              difficulty: validateDifficulty(genProject.difficulty),
              status: dbProject ? dbProject.status as any : 'in_progress',
              progress: dbProject ? dbProject.progress : calculateInitialProgress(genProject),
              estimatedTime: genProject.estimatedTime || 'Non défini',
              createdAt: dbProject ? dbProject.created_at : new Date().toISOString(),
              updatedAt: dbProject ? dbProject.updated_at : new Date().toISOString(),
              theme: genProject.theme,
              isStarted: true,
              phases: genProject.phases
            });
          });
        
        // Add database-only projects (if any)
        dbProjects?.forEach(dbProject => {
          if (!localGeneratedProjects.find(p => p.id === dbProject.project_data?.id)) {
            const projectData = dbProject.project_data;
            combinedProjects.push({
              id: dbProject.id,
              title: projectData?.title || 'Projet sans titre',
              description: projectData?.description || 'Description non disponible',
              category: projectData?.category || 'Général',
              difficulty: projectData?.difficulty || 'intermediate',
              status: dbProject.status as any,
              progress: (() => {
                const projectProgress = ProgressService.getProjectProgress(dbProject.id);
                return projectProgress ? projectProgress.overallProgress : dbProject.progress;
              })(),
              estimatedTime: projectData?.estimatedTime || 'Non défini',
              createdAt: dbProject.created_at,
              updatedAt: dbProject.updated_at
            });
          }
        });
        
        setProjects(combinedProjects);
        
        // 4. Calculate enhanced stats using ProgressService
        const progressStats = ProgressService.getProgressStats();
        const completed = combinedProjects.filter(p => p.status === 'completed').length;
        const inProgress = combinedProjects.filter(p => p.status === 'in_progress').length;
        
        // Merge with actual project progress data
        const totalProgress = combinedProjects.reduce((sum, p) => {
          const projectProgress = ProgressService.getProjectProgress(p.id);
          return sum + (projectProgress ? projectProgress.overallProgress : p.progress);
        }, 0);
        const averageProgress = combinedProjects.length > 0 ? Math.round(totalProgress / combinedProjects.length) : 0;
        
        // Calculate estimated total hours based on projects
        const estimatedHours = combinedProjects.reduce((total, project) => {
          const timeStr = project.estimatedTime.toLowerCase();
          if (timeStr.includes('semaine')) {
            const weeks = parseInt(timeStr.match(/\d+/)?.[0] || '1');
            return total + (weeks * 20); // 20 hours per week
          }
          return total + 40; // default 40 hours
        }, 0);
        
        const completedHours = Math.round((totalProgress / 100) * (estimatedHours / combinedProjects.length || 1));
        
        setStats({
          totalProjects: combinedProjects.length,
          completedProjects: completed,
          inProgressProjects: inProgress,
          totalHours: completedHours,
          thisWeekProgress: calculateWeekProgress(combinedProjects),
          averageProgress
        });
        
        console.log('📊 Dashboard stats calculated:', {
          total: combinedProjects.length,
          completed,
          inProgress,
          averageProgress
        });
        
      } catch (error) {
        console.error('❌ Error loading user projects:', error);
        // Fallback to empty state
        setProjects([]);
        setStats({
          totalProjects: 0,
          completedProjects: 0,
          inProgressProjects: 0,
          totalHours: 0,
          thisWeekProgress: 0,
          averageProgress: 0
        });
      } finally {
        setIsLoadingProjects(false);
      }
    };
    
    loadUserProjects();
  }, [user]);
  
  // Helper function to calculate intelligent progress based on project phases
  const calculateInitialProgress = (project: GeneratedProject): number => {
    // Check if we have existing progress data
    const existingProgress = ProgressService.getProjectProgress(project.id);
    if (existingProgress) {
      return existingProgress.overallProgress;
    }
    
    // For new projects, use smart initial calculation
    return ProgressService.calculateSmartInitialProgress(project.phases || []);
  };
  
  // Helper function to calculate this week's progress
  const calculateWeekProgress = (projects: Project[]): number => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const recentlyUpdated = projects.filter(p => {
      const updatedDate = new Date(p.updatedAt);
      return updatedDate > oneWeekAgo;
    });
    
    if (recentlyUpdated.length === 0) return 0;
    
    const totalProgress = recentlyUpdated.reduce((sum, p) => sum + p.progress, 0);
    return Math.round(totalProgress / recentlyUpdated.length);
  };

  // Helper function to validate difficulty level
  const validateDifficulty = (difficulty: string | undefined): 'easy' | 'intermediate' | 'advanced' => {
    if (difficulty === 'easy' || difficulty === 'intermediate' || difficulty === 'advanced') {
      return difficulty;
    }
    return 'intermediate'; // default fallback
  };

  const DIFFICULTY_CONFIG = {
    easy: { color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', label: 'Débutant', icon: '🟢' },
    intermediate: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800', label: 'Intermédiaire', icon: '🟡' },
    advanced: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800', label: 'Avancé', icon: '🔴' },
  };

  const STATUS_CONFIG = {
    completed: { color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300', label: 'Terminé', icon: CheckCircle2 },
    in_progress: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300', label: 'En cours', icon: PlayCircle },
    not_started: { color: 'bg-gray-100 text-gray-800 dark:bg-gray-800/30 dark:text-gray-300', label: 'Pas commencé', icon: Circle },
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `il y a ${diffInHours}h`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `il y a ${diffInDays}j`;
    }
  };

  if (loading || isLoadingProjects) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900">
        <LandingNavigation />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">
              {loading ? 'Chargement de votre dashboard...' : 'Synchronisation de vos projets...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900 transition-all duration-500">
      <LandingNavigation />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 lg:gap-0 mb-6 lg:mb-8">
          <div className="w-full lg:w-auto">
            <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Tableau de bord
            </h1>
            <p className="text-sm lg:text-base text-gray-600 dark:text-gray-400">
              Suivez votre progression et gérez vos projets d'apprentissage
            </p>
          </div>
          <div className="flex items-center gap-4 w-full lg:w-auto">
            <Link href="/generate" className="w-full lg:w-auto">
              <Button className="gap-2 w-full lg:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover-lift">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Nouveau projet</span>
                <span className="sm:hidden">Nouveau</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
        <Card className="glass-effect hover-lift transition-all duration-300 border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Total Projets</CardTitle>
            <div className="p-1.5 sm:p-2 bg-blue-500/10 rounded-lg">
              <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.totalProjects}</div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-tight">
              {stats.totalProjects > 0 ? `${Math.round((stats.completedProjects + stats.inProgressProjects) / stats.totalProjects * 100)}% actifs` : 'Premier projet'}
            </p>
          </CardContent>
        </Card>

        <Card className="glass-effect hover-lift transition-all duration-300 border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Terminés</CardTitle>
            <div className="p-1.5 sm:p-2 bg-emerald-500/10 rounded-lg">
              <Target className="h-3 w-3 sm:h-4 sm:w-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.completedProjects}</div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-tight">
              {stats.totalProjects > 0 ? Math.round((stats.completedProjects / stats.totalProjects) * 100) : 0}% réussite
            </p>
          </CardContent>
        </Card>

        <Card className="glass-effect hover-lift transition-all duration-300 border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">En Cours</CardTitle>
            <div className="p-1.5 sm:p-2 bg-blue-500/10 rounded-lg">
              <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 dark:text-blue-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.inProgressProjects}</div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-tight">
              Projets actifs
            </p>
          </CardContent>
        </Card>

        <Card className="glass-effect hover-lift transition-all duration-300 border-0">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">Progression</CardTitle>
            <div className="p-1.5 sm:p-2 bg-purple-500/10 rounded-lg">
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-purple-600 dark:text-purple-400" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-1">{stats.averageProgress}%</div>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-tight">
              Moyenne globale
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Projects List */}
      <Card className="glass-effect border-0 overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-blue-50/50 to-purple-50/50 dark:from-blue-900/20 dark:to-purple-900/20">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                  <BarChart3 className="h-5 w-5 text-white" />
                </div>
                Historique des Projets
              </CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400 mt-2">
                Tous vos projets générés et leur progression
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {projects.length === 0 ? (
              <div className="text-center py-16">
                <div className="relative mb-8">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full" />
                  </div>
                  <div className="relative">
                    <BookOpen className="h-16 w-16 mx-auto text-blue-500 dark:text-blue-400" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Aucun projet commencé
                </h3>
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
                  Commencez votre parcours d'apprentissage en générant votre premier projet personnalisé.
                </p>
                <Link href="/">
                  <Button className="gap-3 h-12 px-8 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover-lift">
                    <Plus className="h-5 w-5" />
                    Créer mon premier projet
                  </Button>
                </Link>
              </div>
            ) : (
              projects.map((project) => {
                const StatusIcon = STATUS_CONFIG[project.status].icon;
                return (
                  <div key={project.id} className="group relative p-4 sm:p-6 border border-gray-200/50 dark:border-gray-700/50 rounded-xl hover:bg-white/50 dark:hover:bg-gray-800/30 transition-all duration-300 hover-lift backdrop-blur-sm">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center gap-3 mb-3">
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                          <div className="p-2 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/30 dark:to-purple-900/30 rounded-lg group-hover:scale-110 transition-transform duration-300">
                            <StatusIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <Link 
                            href={`/projects/${project.id}`}
                            className="font-semibold hover:text-transparent hover:bg-gradient-to-r hover:from-purple-600 hover:to-blue-600 hover:bg-clip-text transition-all duration-300 text-base sm:text-lg text-gray-900 dark:text-white flex-1"
                          >
                            {project.title}
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                          <Badge className={`${DIFFICULTY_CONFIG[project.difficulty].color} border transition-all duration-300 text-xs`}>
                            {DIFFICULTY_CONFIG[project.difficulty].icon} {DIFFICULTY_CONFIG[project.difficulty].label}
                          </Badge>
                          <Badge className={`${STATUS_CONFIG[project.status].color} transition-all duration-300 text-xs`}>
                            {STATUS_CONFIG[project.status].label}
                          </Badge>
                          {project.theme && (
                            <Badge variant="outline" className="text-purple-600 dark:text-purple-400 border-purple-200 dark:border-purple-800 bg-purple-50/50 dark:bg-purple-900/20 text-xs">
                              {project.theme}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                        {project.description}
                      </p>
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 dark:bg-gray-800/50 px-2 sm:px-3 py-1 rounded-full">
                          <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span className="hidden sm:inline">Créé le {formatDate(project.createdAt)}</span>
                          <span className="sm:hidden">{formatDate(project.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 dark:bg-gray-800/50 px-2 sm:px-3 py-1 rounded-full">
                          <span>{project.category}</span>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 dark:bg-gray-800/50 px-2 sm:px-3 py-1 rounded-full">
                          <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                          <span>{project.estimatedTime}</span>
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 bg-gray-50 dark:bg-gray-800/50 px-2 sm:px-3 py-1 rounded-full">
                          <span className="hidden sm:inline">Mis à jour {getTimeAgo(project.updatedAt)}</span>
                          <span className="sm:hidden">{getTimeAgo(project.updatedAt)}</span>
                        </div>
                        {project.phases && (
                          <div className="flex items-center gap-1 sm:gap-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 sm:px-3 py-1 rounded-full col-span-2 sm:col-span-1">
                            <span>{project.phases.length} phases</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-4 pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                      <div className="flex items-center gap-4 w-full sm:w-auto">
                        <div className="text-center">
                          <div className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-1">{project.progress}%</div>
                          <Progress value={project.progress} className="w-24 sm:w-32 h-2 sm:h-3 bg-gray-200 dark:bg-gray-700" />
                        </div>
                      </div>
                      <Link href={`/projects/${project.id}`} className="w-full sm:w-auto">
                        <Button className="gap-2 w-full sm:w-auto bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 transition-all duration-300 hover-lift">
                          {project.status === 'completed' ? 'Revoir' : 'Continuer'}
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-8 lg:mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        <Card className="glass-effect border-2 border-dashed border-purple-200/50 dark:border-purple-800/50 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 hover-lift group">
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Nouveau défi d'apprentissage</h3>
                </div>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 leading-relaxed">
                  Découvrez un projet adapté à votre niveau pour développer de nouvelles compétences
                </p>
                <Link href="/" className="w-full sm:w-auto">
                  <Button className="gap-2 sm:gap-3 h-10 sm:h-11 px-4 sm:px-6 w-full sm:w-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 transition-all duration-300 hover-lift">
                    <Sparkles className="h-4 w-4" />
                    <span className="hidden sm:inline">Commencer</span>
                    <span className="sm:hidden">Nouveau défi</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="hidden sm:block text-purple-500/20 dark:text-purple-400/20 group-hover:text-purple-500/30 dark:group-hover:text-purple-400/30 transition-colors duration-300">
                <Plus className="h-12 w-12 lg:h-16 lg:w-16" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-effect border-0 group hover-lift transition-all duration-300">
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex-1 w-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
                    <PlayCircle className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Poursuivre l'apprentissage</h3>
                </div>
                <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 leading-relaxed">
                  Continuez à développer vos compétences sur vos projets en cours
                </p>
                {stats.inProgressProjects > 0 ? (
                  <Link href={`/projects/${projects.find(p => p.status === 'in_progress')?.id}`} className="w-full sm:w-auto">
                    <Button className="gap-2 sm:gap-3 h-10 sm:h-11 px-4 sm:px-6 w-full sm:w-auto bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 hover-lift">
                      <PlayCircle className="h-4 w-4" />
                      <span className="hidden sm:inline">Continuer</span>
                      <span className="sm:hidden">Reprendre</span>
                    </Button>
                  </Link>
                ) : (
                  <Button variant="outline" disabled className="gap-2 sm:gap-3 h-10 sm:h-11 px-4 sm:px-6 w-full sm:w-auto border-gray-300 dark:border-gray-600">
                    <PlayCircle className="h-4 w-4" />
                    <span className="hidden sm:inline">Aucun projet en cours</span>
                    <span className="sm:hidden">Aucun projet</span>
                  </Button>
                )}
              </div>
              <div className="hidden sm:block text-blue-500/20 dark:text-blue-400/20 group-hover:text-blue-500/30 dark:group-hover:text-blue-400/30 transition-colors duration-300">
                <BookOpen className="h-16 w-16" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
