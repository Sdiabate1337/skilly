'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, Brain, Zap } from 'lucide-react';
import { toast } from 'sonner';

const PROJECT_THEMES = [
  { value: 'AI/ML', label: 'AI/ML', icon: '🤖', description: 'Artificial Intelligence and Machine Learning' },
  { value: 'Web Development', label: 'Web Development', icon: '💻', description: 'Full-stack web applications and APIs' },
  { value: 'Mobile Development', label: 'Mobile Development', icon: '📱', description: 'iOS and Android applications' },
  { value: 'Data Engineering', label: 'Data Engineering', icon: '📊', description: 'Data pipelines and analytics' },
  { value: 'Security', label: 'Security', icon: '🔒', description: 'Cybersecurity and information security' },
  { value: 'DevOps', label: 'DevOps', icon: '🚀', description: 'Infrastructure and deployment' },
  { value: 'Performance', label: 'Performance', icon: '⚡', description: 'High-performance computing' },
  { value: 'Distributed Systems', label: 'Distributed Systems', icon: '🌐', description: 'Scalable distributed systems' },
];

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', description: '10-20 hours • Perfect for beginners', color: 'bg-green-100 text-green-800' },
  { value: 'intermediate', label: 'Intermediate', description: '20-40 hours • Some experience needed', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'advanced', label: 'Advanced', description: '40+ hours • Expert level challenges', color: 'bg-red-100 text-red-800' },
];

interface GeneratedProject {
  title: string;
  description: string;
  difficulty: string;
  category: string;
  estimated_time: string;
  technical_complexity: number;
  innovation_level: number;
  skills: string[];
  model_used: string;
  generation_time: number;
  uniqueness_score: number;
  recommendation_rank: number;
  specifications: {
    overview: string;
    phases: Array<{
      name: string;
      objectives: string[];
      deliverables: string[];
    }>;
    requirements: {
      tech: string[];
      infra: string[];
    };
    evaluation: {
      criteria: string[];
    };
  };
}

interface GenerationResponse {
  generation_id: string;
  projects: GeneratedProject[];
  metadata: {
    theme: string;
    difficulty: string;
    total_projects: number;
    generation_time: number;
    context_enhanced: boolean;
    average_uniqueness: number;
  };
}

export default function GeneratePage() {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    theme: '',
    difficulty: '',
    courseContext: '',
    duration: '',
    focus: '',
    technologies: '',
  });
  const [generatedProjects, setGeneratedProjects] = useState<GeneratedProject[]>([]);
  const [generationMetadata, setGenerationMetadata] = useState<any>(null);

  const handleGenerate = async () => {
    if (!formData.theme || !formData.difficulty) {
      toast.error('Please select both theme and difficulty level');
      return;
    }

    setIsGenerating(true);
    
    try {
      const preferences = {
        duration: formData.duration || undefined,
        focus: formData.focus || undefined,
        technologies: formData.technologies ? formData.technologies.split(',').map(t => t.trim()) : undefined,
      };

      const response = await fetch('/api/projects/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          theme: formData.theme,
          difficulty: formData.difficulty,
          course_context: formData.courseContext || undefined,
          preferences: Object.keys(preferences).length > 0 ? preferences : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate projects');
      }

      const data: GenerationResponse = await response.json();
      setGeneratedProjects(data.projects);
      setGenerationMetadata(data.metadata);
      
      toast.success(`Generated ${data.projects.length} unique projects in ${data.metadata.generation_time.toFixed(1)}s!`);
    } catch (error) {
      console.error('Generation error:', error);
      toast.error('Failed to generate projects. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateProject = async (project: GeneratedProject) => {
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: project.title,
          description: project.description,
          category: project.category,
          difficulty: project.difficulty,
          estimated_time: project.estimated_time,
          specifications: project.specifications,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create project');
      }

      const createdProject = await response.json();
      toast.success('Project added to your workspace!');
      router.push(`/projects/${createdProject.id}`);
    } catch (error) {
      console.error('Create project error:', error);
      toast.error('Failed to create project. Please try again.');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-purple-600" />
          Generate Projects
        </h1>
        <p className="text-lg text-muted-foreground">
          Create unique, educational projects tailored to your learning goals using AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Generation Form */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Project Parameters
              </CardTitle>
              <CardDescription>
                Configure your project generation preferences
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Theme Selection */}
              <div className="space-y-2">
                <Label htmlFor="theme">Theme *</Label>
                <Select value={formData.theme} onValueChange={(value: string) => setFormData(prev => ({ ...prev, theme: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a theme" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_THEMES.map((theme) => (
                      <SelectItem key={theme.value} value={theme.value}>
                        <div className="flex items-center gap-2">
                          <span>{theme.icon}</span>
                          <div>
                            <div className="font-medium">{theme.label}</div>
                            <div className="text-xs text-muted-foreground">{theme.description}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Difficulty Selection */}
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty Level *</Label>
                <Select value={formData.difficulty} onValueChange={(value: string) => setFormData(prev => ({ ...prev, difficulty: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select difficulty" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTY_LEVELS.map((level) => (
                      <SelectItem key={level.value} value={level.value}>
                        <div className="flex items-center gap-2">
                          <Badge className={level.color}>{level.label}</Badge>
                          <div className="text-sm text-muted-foreground">{level.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Course Context */}
              <div className="space-y-2">
                <Label htmlFor="courseContext">Course Context (Optional)</Label>
                <Textarea
                  id="courseContext"
                  placeholder="Describe your course or learning context..."
                  value={formData.courseContext}
                  onChange={(e) => setFormData(prev => ({ ...prev, courseContext: e.target.value }))}
                  rows={3}
                />
              </div>

              {/* Preferences */}
              <div className="space-y-4">
                <Label className="text-sm font-medium">Preferences (Optional)</Label>
                
                <div className="space-y-2">
                  <Label htmlFor="duration" className="text-xs">Duration</Label>
                  <Input
                    id="duration"
                    placeholder="e.g., 2-3 weeks"
                    value={formData.duration}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="focus" className="text-xs">Focus Area</Label>
                  <Input
                    id="focus"
                    placeholder="e.g., practical implementation"
                    value={formData.focus}
                    onChange={(e) => setFormData(prev => ({ ...prev, focus: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="technologies" className="text-xs">Preferred Technologies</Label>
                  <Input
                    id="technologies"
                    placeholder="e.g., React, Python, Docker"
                    value={formData.technologies}
                    onChange={(e) => setFormData(prev => ({ ...prev, technologies: e.target.value }))}
                  />
                </div>
              </div>

              <Button 
                onClick={handleGenerate} 
                disabled={isGenerating || !formData.theme || !formData.difficulty}
                className="w-full"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating Projects...
                  </>
                ) : (
                  <>
                    <Zap className="mr-2 h-4 w-4" />
                    Generate Projects
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Generated Projects */}
        <div className="lg:col-span-2">
          {generationMetadata && (
            <div className="mb-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Generation Complete!</h3>
                      <p className="text-sm text-muted-foreground">
                        {generationMetadata.total_projects} projects • {generationMetadata.generation_time.toFixed(1)}s • 
                        {(generationMetadata.average_uniqueness * 100).toFixed(0)}% unique
                      </p>
                    </div>
                    <Badge variant="secondary">
                      {generationMetadata.context_enhanced ? 'Enhanced' : 'Standard'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {generatedProjects.length > 0 ? (
            <div className="space-y-6">
              {generatedProjects.map((project, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{project.title}</CardTitle>
                        <CardDescription className="text-base">
                          {project.description}
                        </CardDescription>
                      </div>
                      <Badge className="ml-4">
                        Rank #{project.recommendation_rank}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Badge variant="outline">{project.difficulty}</Badge>
                      <Badge variant="outline">{project.estimated_time}</Badge>
                      <Badge variant="outline">
                        Complexity: {project.technical_complexity}/10
                      </Badge>
                      <Badge variant="outline">
                        Innovation: {project.innovation_level}/10
                      </Badge>
                      <Badge variant="outline">
                        {(project.uniqueness_score * 100).toFixed(0)}% unique
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-4">
                      {/* Skills */}
                      <div>
                        <h4 className="font-medium mb-2">Skills You'll Learn</h4>
                        <div className="flex flex-wrap gap-1">
                          {project.skills.slice(0, 6).map((skill, skillIndex) => (
                            <Badge key={skillIndex} variant="secondary" className="text-xs">
                              {skill}
                            </Badge>
                          ))}
                          {project.skills.length > 6 && (
                            <Badge variant="secondary" className="text-xs">
                              +{project.skills.length - 6} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Phases */}
                      <div>
                        <h4 className="font-medium mb-2">Development Phases</h4>
                        <div className="text-sm text-muted-foreground">
                          {project.specifications.phases.length} phases: {' '}
                          {project.specifications.phases.slice(0, 3).map(phase => phase.name).join(', ')}
                          {project.specifications.phases.length > 3 && '...'}
                        </div>
                      </div>

                      {/* Technologies */}
                      <div>
                        <h4 className="font-medium mb-2">Technologies</h4>
                        <div className="flex flex-wrap gap-1">
                          {project.specifications.requirements.tech.slice(0, 4).map((tech, techIndex) => (
                            <Badge key={techIndex} variant="outline" className="text-xs">
                              {tech}
                            </Badge>
                          ))}
                          {project.specifications.requirements.tech.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{project.specifications.requirements.tech.length - 4} more
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-4 border-t">
                        <div className="text-xs text-muted-foreground">
                          Generated by {project.model_used} in {project.generation_time.toFixed(1)}s
                        </div>
                        <Button onClick={() => handleCreateProject(project)}>
                          Add to Workspace
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="h-96 flex items-center justify-center">
              <CardContent className="text-center">
                <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Ready to Generate</h3>
                <p className="text-muted-foreground">
                  Select your theme and difficulty to generate unique educational projects
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
