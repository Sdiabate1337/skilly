'use client';

import { useState, useEffect, AwaitedReactNode, JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft,
  Clock,
  Target,
  CheckCircle2,
  Circle,
  PlayCircle,
  BookOpen,
  Trophy,
  Calendar,
  TrendingUp,
  Brain,
  Star,
  Loader2,
  Play,
  Eye,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { ProjectGeneration } from '@/packages/shared-types/src';
import { LandingNavigation } from '@/components/landing-navigation';
import { PhaseTracker } from '@/components/phase-tracker';
import { ProgressService } from '@/services/progressService';

interface ProjectPhase {
  title: string;
  description: string;
  deliverables: string[];
  estimated_duration: string;
  completed?: boolean;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [project, setProject] = useState<ProjectGeneration | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentProgress, setCurrentProgress] = useState<number>(0);

  const DIFFICULTY_CONFIG = {
    easy: { color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300', label: 'Débutant' },
    intermediate: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', label: 'Intermédiaire' },
    advanced: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', label: 'Avancé' },
  };

  useEffect(() => {
    const loadProject = () => {
      try {
        // First try to find project in generated projects list
        const storedProjects = localStorage.getItem('generatedProjects');
        if (storedProjects) {
          const projects = JSON.parse(storedProjects);
          const foundProject = projects.find((p: any) => p.id === params.id);
          if (foundProject) {
            setProject(foundProject);
            setLoading(false);
            return;
          }
        }

        // Fallback: check if it's a started project
        const startedProject = localStorage.getItem('startedProject');
        if (startedProject) {
          const projectData = JSON.parse(startedProject);
          if (projectData.id === params.id) {
            setProject(projectData);
            setLoading(false);
            return;
          }
        }

        // Last resort: fetch from API (mock data)
        fetch(`/api/projects/${params.id}`)
          .then(response => response.json())
          .then(projectData => {
            setProject(projectData);
            setLoading(false);
          })
          .catch(error => {
            console.error('Error fetching project:', error);
            setError('Impossible de charger le projet');
            setLoading(false);
          });
      } catch (error) {
        console.error('Error loading project:', error);
        setError('Impossible de charger le projet');
        setLoading(false);
      }
    };

    if (params.id) {
      loadProject();
    }
    
    setTimeout(() => setIsVisible(true), 100);
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900">
        <LandingNavigation />
        
        {/* Beautiful Loading Overlay - Same as landing page */}
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Blurred Background */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-md"></div>
          
          {/* Loading Content */}
          <div className="relative z-10 text-center">
            <div className="glass-effect rounded-3xl p-12 max-w-md mx-auto">
              {/* Animated Logo */}
              <div className="relative mb-8">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                  <BookOpen className="h-12 w-12 text-white animate-bounce" />
                </div>
                <div className="absolute inset-0 w-24 h-24 mx-auto border-4 border-blue-400/30 rounded-full animate-spin"></div>
                <div className="absolute inset-2 w-20 h-20 mx-auto border-2 border-purple-400/30 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '3s' }}></div>
              </div>
              
              {/* Loading Text */}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                <span className="gradient-text">Chargement du projet...</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                Préparation des détails de votre projet personnalisé
              </p>
              
              {/* Progress Indicators */}
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-3">
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-3 h-3 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                    <div className="w-3 h-3 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
                  </div>
                </div>
                
                {/* Loading Steps */}
                <div className="text-sm text-gray-500 dark:text-gray-400 space-y-2">
                  <div className="flex items-center justify-center gap-2 animate-pulse">
                    <Eye className="h-4 w-4 text-blue-500" />
                    <span>Chargement des détails</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 animate-pulse" style={{ animationDelay: '1s' }}>
                    <Target className="h-4 w-4 text-purple-500" />
                    <span>Préparation des phases</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 animate-pulse" style={{ animationDelay: '2s' }}>
                    <Zap className="h-4 w-4 text-emerald-500" />
                    <span>Organisation des ressources</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900">
        <LandingNavigation />
        <div className="pt-24 pb-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Projet introuvable
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-6">
                Le projet que vous recherchez n'existe pas ou a été supprimé.
              </p>
              <Button 
                onClick={() => router.push('/projects')}
                className="gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour aux projets
              </Button>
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
          <div className={`mb-12 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <div className="flex items-center gap-4 mb-6">
              <Button
                variant="ghost"
                onClick={() => router.push('/projects')}
                className="gap-2 hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Retour aux projets
              </Button>
            </div>
            
            <div className="text-center mb-6 lg:mb-8">
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4 lg:mb-6">
                <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-emerald-500 to-blue-500 rounded-full flex items-center justify-center">
                  <Star className="h-3 w-3 sm:h-4 sm:w-4 text-white" />
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-center">
                  <span className="gradient-text">{project.title}</span>
                </h1>
              </div>
              
              <p className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-4 lg:mb-6 px-4">
                {project.description}
              </p>
              
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-6 lg:mb-8 px-4">
                <Badge className={`${DIFFICULTY_CONFIG[project.difficulty as keyof typeof DIFFICULTY_CONFIG]?.color} text-xs sm:text-sm`}>
                  {DIFFICULTY_CONFIG[project.difficulty as keyof typeof DIFFICULTY_CONFIG]?.label}
                </Badge>
                <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-xs sm:text-sm">
                  {project.category}
                </Badge>
                <Badge variant="outline" className="border-emerald-200 text-emerald-700 dark:border-emerald-700 dark:text-emerald-300 text-xs sm:text-sm">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  {project.estimated_time}
                </Badge>
              </div>
              
              <Button 
                className="gap-2 h-10 sm:h-12 px-6 sm:px-8 text-sm sm:text-base w-full sm:w-auto max-w-xs bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                onClick={() => {
                  toast.success(`Projet "${project.title}" démarré !`);
                }}
              >
                <Play className="h-4 w-4 sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Commencer ce projet</span>
                <span className="sm:hidden">Commencer</span>
              </Button>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2">
              <Tabs defaultValue="overview" className="space-y-4 lg:space-y-6">
                <TabsList className="grid w-full grid-cols-4 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm h-10 sm:h-11">
                  <TabsTrigger value="overview" className="data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900/30 text-xs sm:text-sm">Vue d'ensemble</TabsTrigger>
                  <TabsTrigger value="progress" className="data-[state=active]:bg-emerald-100 dark:data-[state=active]:bg-emerald-900/30 text-xs sm:text-sm">Progression</TabsTrigger>
                  <TabsTrigger value="phases" className="data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900/30 text-xs sm:text-sm">Phases</TabsTrigger>
                  <TabsTrigger value="skills" className="data-[state=active]:bg-blue-100 dark:data-[state=active]:bg-blue-900/30 text-xs sm:text-sm">Compétences</TabsTrigger>
                </TabsList>

                <TabsContent value="progress" className="space-y-4 lg:space-y-6">
                  <PhaseTracker 
                    projectId={project.id}
                    projectPhases={project.phases || []}
                    onProgressUpdate={(progress) => {
                      setCurrentProgress(progress);
                      // Update project object for real-time UI updates
                      setProject(prev => prev ? { ...prev, progress } : null);
                    }}
                  />
                </TabsContent>

                <TabsContent value="overview" className="space-y-4 lg:space-y-6">
                  <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
                    <CardHeader className="pb-3 lg:pb-6">
                      <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
                        <Eye className="h-4 w-4 lg:h-5 lg:w-5 text-blue-500" />
                        Aperçu du projet
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-sm lg:text-base text-gray-600 dark:text-gray-300 leading-relaxed mb-4 lg:mb-6">
                        {project.description}
                      </p>
                      
                      {project.tags && project.tags.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-2 lg:mb-3 text-sm lg:text-base text-gray-900 dark:text-white">Mots-clés du projet</h4>
                          <div className="flex flex-wrap gap-2">
                            {project.tags.map((tag: string, index: number) => (
                              <span key={index} className="px-2 lg:px-3 py-1 text-xs lg:text-sm bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="phases" className="space-y-4 lg:space-y-6">
                  <div className="space-y-3 lg:space-y-4">
                    {project.phases?.map((phase: ProjectPhase, index: number) => (
                      <Card key={index} className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover-lift">
                        <CardHeader className="pb-3 lg:pb-6">
                          <CardTitle className="flex items-center gap-2 lg:gap-3 text-sm lg:text-base">
                            <div className="w-6 h-6 lg:w-8 lg:h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xs lg:text-sm">
                              {index + 1}
                            </div>
                            <span className="text-gray-900 dark:text-white leading-tight">
                              {phase.title}
                            </span>
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-300 mb-3 lg:mb-4 leading-relaxed">
                            {phase.description}
                          </p>
                          
                          <div className="space-y-3 lg:space-y-4">
                            <div>
                              <h4 className="font-medium mb-2 lg:mb-3 text-xs lg:text-sm text-gray-900 dark:text-white flex items-center gap-2">
                                <Trophy className="h-3 w-3 lg:h-4 lg:w-4 text-yellow-500" />
                                Livrables
                              </h4>
                              <ul className="space-y-1.5 lg:space-y-2">
                                {phase.deliverables.map((deliverable, delIndex) => (
                                  <li key={delIndex} className="flex items-start gap-2 text-xs lg:text-sm text-gray-600 dark:text-gray-300">
                                    <CheckCircle2 className="h-3 w-3 lg:h-4 lg:w-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                                    <span className="leading-relaxed">{deliverable}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                            
                            <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                              <Clock className="h-3 w-3 lg:h-4 lg:w-4 text-blue-500" />
                              <span className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">
                                Durée estimée: {phase.estimated_duration}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="skills" className="space-y-4 lg:space-y-6">
                  <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
                    <CardHeader className="pb-3 lg:pb-6">
                      <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
                        <Brain className="h-4 w-4 lg:h-5 lg:w-5 text-purple-500" />
                        Compétences développées
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      {project.skills && project.skills.length > 0 ? (
                        <div className="grid grid-cols-1 gap-2 lg:gap-3">
                          {project.skills.map((skill: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined, index: Key | null | undefined) => (
                            <div key={index} className="flex items-center gap-2 lg:gap-3 p-2 lg:p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                              <div className="w-1.5 h-1.5 lg:w-2 lg:h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                              <span className="text-xs lg:text-sm font-medium text-gray-700 dark:text-gray-300">{skill}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm lg:text-base text-gray-600 dark:text-gray-300">Aucune compétence spécifique définie pour ce projet.</p>
                      )}
                    </CardContent>
                  </Card>
                  
                  {(project as any).resources && (project as any).resources.length > 0 && (
                    <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5 text-emerald-500" />
                          Ressources d'apprentissage
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {(project as any).resources.map((resource: { title: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined; type: string | number | bigint | boolean | ReactElement<any, string | JSXElementConstructor<any>> | Iterable<ReactNode> | ReactPortal | Promise<AwaitedReactNode> | null | undefined; url: string | undefined; }, index: Key | null | undefined) => (
                            <div key={index} className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                              <BookOpen className="h-4 w-4 text-blue-500 mt-1 flex-shrink-0" />
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900 dark:text-white">{resource.title}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">Type: {resource.type}</p>
                                <a 
                                  href={resource.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
                                >
                                  Accéder à la ressource →
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="space-y-4 lg:space-y-6">
              <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
                <CardHeader className="pb-3 lg:pb-6">
                  <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
                    <Target className="h-4 w-4 lg:h-5 lg:w-5 text-emerald-500" />
                    Informations rapides
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 lg:space-y-4 pt-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs lg:text-sm text-gray-600 dark:text-gray-300">Difficulté</span>
                    <Badge className={`${DIFFICULTY_CONFIG[project.difficulty as keyof typeof DIFFICULTY_CONFIG]?.color} text-xs`}>
                      {DIFFICULTY_CONFIG[project.difficulty as keyof typeof DIFFICULTY_CONFIG]?.label}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs lg:text-sm text-gray-600 dark:text-gray-300">Durée estimée</span>
                    <span className="font-medium text-xs lg:text-sm text-gray-900 dark:text-white">{project.estimated_time}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs lg:text-sm text-gray-600 dark:text-gray-300">Phases</span>
                    <span className="font-medium text-xs lg:text-sm text-gray-900 dark:text-white">
                      {project.phases?.length || 0} étapes
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs lg:text-sm text-gray-600 dark:text-gray-300">Compétences</span>
                    <span className="font-medium text-xs lg:text-sm text-gray-900 dark:text-white">
                      {project.skills?.length || 0} compétences
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm">
                <CardHeader className="pb-3 lg:pb-6">
                  <CardTitle className="flex items-center gap-2 text-base lg:text-lg">
                    <Calendar className="h-4 w-4 lg:h-5 lg:w-5 text-blue-500" />
                    Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 lg:space-y-3 pt-0">
                  <Button 
                    className="w-full gap-2 h-10 lg:h-12 text-sm lg:text-base bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 transition-all duration-300"
                    onClick={() => {
                      // Initialize progress tracking if not exists
                      if (!ProgressService.getProjectProgress(project.id)) {
                        ProgressService.initializeProjectProgress(project.id, project.phases || []);
                      }
                      toast.success(`Projet "${project.title}" démarré !`);
                    }}
                  >
                    <Play className="h-4 w-4" />
                    <span className="hidden sm:inline">Commencer le projet</span>
                    <span className="sm:hidden">Commencer</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full gap-2 h-10 lg:h-12 text-sm lg:text-base hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 dark:hover:bg-blue-900/20 transition-all duration-300"
                    onClick={() => router.push('/projects')}
                  >
                    <Eye className="h-4 w-4" />
                    <span className="hidden sm:inline">Voir tous les projets</span>
                    <span className="sm:hidden">Tous les projets</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
