'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LandingNavigation } from '@/components/landing-navigation';
import { 
  Search, 
  Upload, 
  Sparkles, 
  ArrowRight,
  FileText,
  Zap,
  Brain,
  Target,
  Clock,
  Star,
  ChevronDown,
  Play,
  GraduationCap,
  Eye,
  Loader2,
  RefreshCw,
  Link as LinkIcon
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth-provider';
import { apiService, type GeneratedProject } from '@/services/api';

const difficultyConfig = {
  easy: {
    projects: [
      {
        title: 'Application {theme} - Débutant',
        description: 'Créez une application simple sur le thème "{theme}" avec des fonctionnalités de base.',
        category: 'Développement Web',
        estimatedTime: '1-2 semaines',
        tags: ['HTML', 'CSS', 'JavaScript']
      },
      {
        title: 'Système {theme} - Débutant Plus',
        description: 'Développez un système interactif autour du thème "{theme}" avec interface utilisateur.',
        category: 'Frontend',
        estimatedTime: '2-3 semaines',
        tags: ['React', 'CSS', 'UI/UX']
      },
      {
        title: 'Plateforme {theme} - Débutant Pro',
        description: 'Construisez une plateforme fonctionnelle sur "{theme}" avec déploiement simple.',
        category: 'Projet Complet',
        estimatedTime: '2-4 semaines',
        tags: ['Deployment', 'Testing', 'Documentation']
      }
    ]
  },
  intermediate: {
    projects: [
      {
        title: 'Application {theme} - Intermédiaire',
        description: 'Créez une application complète sur le thème "{theme}" avec des fonctionnalités avancées.',
        category: 'Full Stack',
        estimatedTime: '3-4 semaines',
        tags: ['React', 'Node.js', 'Database']
      },
      {
        title: 'Système {theme} - Intermédiaire Plus',
        description: 'Développez un système robuste autour du thème "{theme}" avec API et base de données.',
        category: 'Backend',
        estimatedTime: '4-6 semaines',
        tags: ['API', 'Database', 'Authentication']
      },
      {
        title: 'Plateforme {theme} - Intermédiaire Pro',
        description: 'Construisez une plateforme scalable sur "{theme}" avec architecture modulaire.',
        category: 'Architecture Avancée',
        estimatedTime: '5-8 semaines',
        tags: ['Scalability', 'Security', 'Performance']
      }
    ]
  },
  advanced: {
    projects: [
      {
        title: 'Application {theme} - Avancé',
        description: 'Créez une application enterprise sur le thème "{theme}" avec une architecture complexe.',
        category: 'DevOps & Infrastructure',
        estimatedTime: '6-8 semaines',
        tags: ['Microservices', 'Docker', 'Cloud']
      },
      {
        title: 'Système {theme} - Avancé Plus',
        description: 'Développez un système distribué autour du thème "{theme}" avec haute disponibilité.',
        category: 'Solution Enterprise',
        estimatedTime: '8-12 semaines',
        tags: ['Enterprise', 'Governance', 'Compliance']
      },
      {
        title: 'Plateforme {theme} - Avancé Pro',
        description: 'Construisez une plateforme enterprise sur "{theme}" avec microservices et orchestration.',
        category: 'Expert',
        estimatedTime: '10-16 semaines',
        tags: ['Expert', 'Leadership', 'Innovation']
      }
    ]
  }
};

export default function LandingPage() {
  const router = useRouter();
  const [theme, setTheme] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'intermediate' | 'advanced'>('intermediate');
  const [isGenerating, setIsGenerating] = useState(false);
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const generateProjects = async () => {
    if (!theme.trim()) {
      toast.error('Veuillez saisir un thème pour votre projet');
      return;
    }

    // Check if user is authenticated
    if (!user) {
      toast.error('Vous devez être connecté pour générer des projets');
      router.push('/auth/login');
      return;
    }

    setIsGenerating(true);
    
    try {
      console.log('🚀 Generating projects with real backend API...');
      try {
        const response = await apiService.generateProjects({
          theme,
          difficulty,
          course_context: '',
          preferences: {}
        });

        if (response.projects && response.projects.length > 0) {
          // Store projects in localStorage for immediate access
          localStorage.setItem('generatedProjects', JSON.stringify(response.projects));
          localStorage.setItem('generationParams', JSON.stringify({ theme, difficulty }));

          toast.success(`${response.projects.length} projets générés avec succès !`);
          router.push(`/projects?theme=${encodeURIComponent(theme)}&difficulty=${difficulty}&generated=true`);
        } else {
          toast.error('Erreur lors de la génération des projets');
          setIsGenerating(false);
        }
      } catch (error) {
        toast.error('Erreur lors de la génération des projets');
        setIsGenerating(false);
      }
    } catch (error) {
      toast.error('Erreur lors de la génération des projets');
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      toast.success(`Fichier "${file.name}" ajouté`);
    }
  };

  const DIFFICULTY_CONFIG = {
    easy: { color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300', label: 'Débutant' },
    intermediate: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300', label: 'Intermédiaire' },
    advanced: { color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300', label: 'Avancé' },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-night-blue-950 dark:to-night-blue-900 transition-all duration-500">
      <LandingNavigation />
      
      {/* Hero Section */}
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
          {/* Main Content */}
          <div className={`text-center mb-16 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Floating Icons */}
            <div className="relative mb-8">
              <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-500/20 rounded-full animate-float" />
              <div className="absolute -top-2 -right-8 w-6 h-6 bg-purple-500/20 rounded-full animate-float" style={{ animationDelay: '1s' }} />
              <div className="absolute -bottom-4 left-8 w-4 h-4 bg-emerald-500/20 rounded-full animate-float" style={{ animationDelay: '2s' }} />
              
              <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
                <span className="gradient-text">De la théorie</span>{' '}
                <span className="text-gray-900 dark:text-white">à</span>
                <br />
                <span className="gradient-text">la pratique</span>{' '}
                <span className="text-gray-900 dark:text-white">en quelques clics</span>
              </h1>
            </div>
            
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              Uploadez vos supports de cours, définissez votre niveau, 
              et recevez des projets pratiques qui donnent vie à ce que vous apprenez.
            </p>

            {/* Search Interface */}
            <div className="glass-effect rounded-2xl p-8 mb-8 hover-lift">
              <div className="flex flex-col gap-6 mb-6">
                {/* Theme Input Row */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative group">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-hover:text-blue-500 transition-colors duration-200" size={20} />
                    <Input
                      type="text"
                      placeholder="Quel domaine voulez-vous maîtriser ? (ex: développement web, IA, cybersécurité)"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      className="pl-12 h-14 text-lg border-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 micro-interaction"
                    />
                  </div>
                  
                  <Button
                    onClick={handleFileUpload}
                    variant="outline"
                    className="h-14 px-6 gap-3 border-dashed border-2 hover:border-solid transition-all duration-300 micro-interaction"
                  >
                    <Upload size={20} />
                    {uploadedFile ? uploadedFile.name : 'Ajouter PDF'}
                  </Button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
                
                {/* Difficulty Selector Row */}
                <div className="flex flex-col md:flex-row gap-4 items-center">
                  <div className="flex items-center gap-3">
                    <GraduationCap className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                      Niveau de difficulté :
                    </span>
                  </div>
                  <Select value={difficulty} onValueChange={(value: 'easy' | 'intermediate' | 'advanced') => setDifficulty(value)}>
                    <SelectTrigger className="w-full md:w-64 h-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-0 focus:bg-white dark:focus:bg-gray-800 transition-all duration-300 micro-interaction">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50">
                      <SelectItem value="easy" className="cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Débutant</div>
                            <div className="text-xs text-gray-500">1-4 semaines • Concepts de base</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="intermediate" className="cursor-pointer hover:bg-amber-50 dark:hover:bg-amber-900/20">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Intermédiaire</div>
                            <div className="text-xs text-gray-500">3-8 semaines • Architecture avancée</div>
                          </div>
                        </div>
                      </SelectItem>
                      <SelectItem value="advanced" className="cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <div>
                            <div className="font-medium">Avancé</div>
                            <div className="text-xs text-gray-500">6-16 semaines • Solutions enterprise</div>
                          </div>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={generateProjects}
                disabled={!theme.trim() || isGenerating}
                className="w-full md:w-auto h-14 px-8 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 transition-all duration-300 hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Générer mes projets
                  </>
                )}
              </Button>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              {[
                { icon: Brain, title: 'Apprentissage Intelligent', desc: 'IA qui s\'adapte à votre style et rythme d\'apprentissage' },
                { icon: Target, title: 'Progression Mesurée', desc: 'Projets conçus pour développer vos compétences étape par étape' },
                { icon: Zap, title: 'Résultats Concrets', desc: 'Créez des projets réels que vous pourrez ajouter à votre portfolio' }
              ].map((feature, index) => (
                <Card key={index} className="border-0 bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover-lift micro-interaction">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-white">{feature.title}</h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">{feature.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Beautiful Loading Overlay */}
      {isGenerating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Blurred Background */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-md"></div>
          
          {/* Loading Content */}
          <div className="relative z-10 text-center">
            <div className="glass-effect rounded-3xl p-12 max-w-md mx-auto">
              {/* Animated Logo */}
              <div className="relative mb-8">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center animate-pulse">
                  <Sparkles className="h-12 w-12 text-white animate-bounce" />
                </div>
                <div className="absolute inset-0 w-24 h-24 mx-auto border-4 border-blue-400/30 rounded-full animate-spin"></div>
                <div className="absolute inset-2 w-20 h-20 mx-auto border-2 border-purple-400/30 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '3s' }}></div>
              </div>
              
              {/* Loading Text */}
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                <span className="gradient-text">Génération en cours...</span>
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-6">
                L'IA analyse <span className="font-semibold text-blue-600 dark:text-blue-400">"{theme}"</span> et crée des projets adaptés à votre niveau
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
                    <Brain className="h-4 w-4 text-blue-500" />
                    <span>Analyse du domaine "{theme}"</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 animate-pulse" style={{ animationDelay: '1s' }}>
                    <Target className="h-4 w-4 text-purple-500" />
                    <span>Adaptation au niveau {difficulty === 'easy' ? 'débutant' : difficulty === 'intermediate' ? 'intermédiaire' : 'avancé'}</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 animate-pulse" style={{ animationDelay: '2s' }}>
                    <Zap className="h-4 w-4 text-emerald-500" />
                    <span>Création de 3 projets personnalisés</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
