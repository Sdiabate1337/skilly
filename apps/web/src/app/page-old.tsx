'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Sparkles, 
  Upload,
  Search,
  FileText,
  Clock,
  Target,
  ArrowRight,
  Loader2,
  BookOpen,
  Code,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface GeneratedProject {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  estimatedTime: string;
  skills: string[];
  phases: {
    name: string;
    duration: string;
    objectives: string[];
  }[];
}

export default function LandingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedProjects, setGeneratedProjects] = useState<GeneratedProject[]>([]);
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Mock auth state

  const DIFFICULTY_CONFIG = {
    easy: { color: 'bg-green-100 text-green-800 border-green-200', label: 'Débutant', icon: '🟢' },
    intermediate: { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Intermédiaire', icon: '🟡' },
    advanced: { color: 'bg-red-100 text-red-800 border-red-200', label: 'Avancé', icon: '🔴' },
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf') {
        setUploadedFile(file);
        toast.success(`Fichier "${file.name}" téléchargé avec succès`);
      } else {
        toast.error('Veuillez télécharger un fichier PDF uniquement');
      }
    }
  };

  const handleGenerate = async () => {
    if (!searchQuery.trim()) {
      toast.error('Veuillez entrer un thème pour votre projet');
      return;
    }

    // Check authentication
    if (!isAuthenticated) {
      toast.error('Vous devez être connecté pour générer des projets');
      // Redirect to login
      router.push('/auth/login');
      return;
    }

    setIsGenerating(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Mock generated projects
      const mockProjects: GeneratedProject[] = [
        {
          id: '1',
          title: `Application ${searchQuery} - Niveau Débutant`,
          description: `Créez une application complète sur le thème "${searchQuery}" avec des fonctionnalités de base et une interface utilisateur intuitive.`,
          category: 'Développement Web',
          difficulty: 'easy',
          estimatedTime: '2-3 semaines',
          skills: ['HTML/CSS', 'JavaScript', 'API REST'],
          phases: [
            { name: 'Conception', duration: '3 jours', objectives: ['Wireframes', 'Maquettes', 'Architecture'] },
            { name: 'Développement', duration: '10 jours', objectives: ['Frontend', 'Backend', 'Base de données'] },
            { name: 'Tests & Déploiement', duration: '4 jours', objectives: ['Tests unitaires', 'Déploiement', 'Documentation'] }
          ]
        },
        {
          id: '2',
          title: `Système ${searchQuery} - Niveau Intermédiaire`,
          description: `Développez un système avancé autour du thème "${searchQuery}" avec des fonctionnalités complexes et une architecture scalable.`,
          category: 'Développement Full-Stack',
          difficulty: 'intermediate',
          estimatedTime: '4-6 semaines',
          skills: ['React/Vue', 'Node.js', 'Base de données', 'Docker'],
          phases: [
            { name: 'Analyse & Design', duration: '5 jours', objectives: ['Analyse des besoins', 'Architecture système', 'Design patterns'] },
            { name: 'Développement Core', duration: '15 jours', objectives: ['API avancée', 'Interface complexe', 'Intégrations'] },
            { name: 'Optimisation & Déploiement', duration: '8 jours', objectives: ['Performance', 'Sécurité', 'CI/CD'] }
          ]
        },
        {
          id: '3',
          title: `Plateforme ${searchQuery} - Niveau Avancé`,
          description: `Construisez une plateforme enterprise sur "${searchQuery}" avec microservices, haute disponibilité et monitoring avancé.`,
          category: 'Architecture & DevOps',
          difficulty: 'advanced',
          estimatedTime: '8-12 semaines',
          skills: ['Microservices', 'Kubernetes', 'Monitoring', 'Cloud'],
          phases: [
            { name: 'Architecture Enterprise', duration: '7 jours', objectives: ['Microservices design', 'Infrastructure as Code', 'Sécurité avancée'] },
            { name: 'Développement Distribué', duration: '25 jours', objectives: ['Services découplés', 'Event sourcing', 'CQRS'] },
            { name: 'Production & Monitoring', duration: '10 jours', objectives: ['Observabilité', 'Auto-scaling', 'Disaster recovery'] }
          ]
        }
      ];
      
      setGeneratedProjects(mockProjects);
      toast.success('3 projets générés avec succès !');
    } catch (error) {
      toast.error('Erreur lors de la génération des projets');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleProjectClick = (projectId: string) => {
    router.push(`/projects/${projectId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section - Google-like */}
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              EduProject
            </h1>
          </div>
          <p className="text-xl text-gray-600 mb-8">
            Générez des projets personnalisés avec l'IA pour accélérer votre apprentissage
          </p>
        </div>

        {/* Search Interface */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6 mb-8">
          <div className="space-y-4">
            {/* Main Search Input */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Décrivez votre thème de projet (ex: e-commerce, IA, blockchain...)" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-4 text-lg border-2 border-gray-200 focus:border-purple-500 rounded-xl"
                onKeyPress={(e) => e.key === 'Enter' && handleGenerate()}
              />
            </div>

            {/* File Upload & Generate Button */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf"
                  className="hidden"
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-2 border-2 border-dashed border-gray-300 hover:border-purple-400"
                >
                  <Upload className="h-4 w-4" />
                  {uploadedFile ? uploadedFile.name : 'Télécharger PDF (optionnel)'}
                </Button>
                {uploadedFile && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <FileText className="h-4 w-4" />
                    <span>PDF téléchargé</span>
                  </div>
                )}
              </div>
              
              <Button 
                onClick={handleGenerate}
                disabled={isGenerating || !searchQuery.trim()}
                className="px-8 py-4 text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                    Génération...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 mr-2" />
                    Générer des projets
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Generated Projects Results */}
        {generatedProjects.length > 0 && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-semibold mb-2">Projets générés pour vous</h2>
              <p className="text-gray-600">Cliquez sur un projet pour voir les détails complets</p>
            </div>
            
            <div className="grid gap-6">
              {generatedProjects.map((project) => (
                <Card 
                  key={project.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-purple-200"
                  onClick={() => handleProjectClick(project.id)}
                >
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900 hover:text-purple-600 transition-colors">
                            {project.title}
                          </h3>
                          <Badge className={`${DIFFICULTY_CONFIG[project.difficulty].color} border`}>
                            {DIFFICULTY_CONFIG[project.difficulty].icon} {DIFFICULTY_CONFIG[project.difficulty].label}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3 leading-relaxed">
                          {project.description}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{project.estimatedTime}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Code className="h-4 w-4" />
                            <span>{project.category}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Target className="h-4 w-4" />
                            <span>{project.phases.length} phases</span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
                    </div>
                    
                    {/* Skills Preview */}
                    <div className="flex flex-wrap gap-2">
                      {project.skills.slice(0, 4).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                      {project.skills.length > 4 && (
                        <Badge variant="secondary" className="text-xs">
                          +{project.skills.length - 4} autres
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {generatedProjects.length === 0 && !isGenerating && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Prêt à commencer ?</h3>
            <p className="text-gray-600">
              Entrez un thème qui vous intéresse et laissez l'IA créer des projets personnalisés pour vous
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
