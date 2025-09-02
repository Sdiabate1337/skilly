// Core domain types for EduProject SaaS

export interface User {
  id: string;
  email: string;
  username: string;
  subscriptionTier: 'free' | 'premium';
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  category: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: number; // 0-100
  estimatedTime?: string;
  technicalComplexity?: number; // 1-10
  innovationLevel?: number; // 1-10
  skills: string[];
  specifications: ProjectSpecifications;
  metadata?: Record<string, any>;
  isStarted?: boolean; // Track if user has started this project
  createdAt: string;
  updatedAt: string;
}

export interface ProjectSpecifications {
  overview: string;
  phases: ProjectPhase[];
  requirements: ProjectRequirements;
  evaluation: ProjectEvaluation;
}

export interface ProjectPhase {
  name: string;
  objectives: string[];
  deliverables: string[];
}

export interface ProjectRequirements {
  tech: string[];
  infra: string[];
}

export interface ProjectEvaluation {
  criteria: string[];
}

export interface ProjectGeneration {
  title: ReactNode;
  description: ReactNode;
  skills: any;
  phases: any;
  category: ReactNode;
  estimated_time: ReactNode;
  tags: any;
  id: string;
  userId: string;
  theme: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  courseContext?: string;
  generatedProjects: Project[];
  generationParams: GenerationParams;
  createdAt: string;
}

export interface GenerationParams {
  preferences?: {
    duration?: 'short' | 'medium' | 'long';
    focus?: 'learning' | 'portfolio' | 'interview';
    technologies?: string[];
  };
  courseNamespace?: string;
}

export interface RAGNamespace {
  id: string;
  userId: string;
  source: 'course_pdf';
  namespace: string;
  createdAt: string;
}

// API Request/Response types
export interface GenerateProjectsRequest {
  theme: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  courseNamespace?: string;
  preferences?: {
    duration?: 'short' | 'medium' | 'long';
    focus?: 'learning' | 'portfolio' | 'interview';
    technologies?: string[];
  };
}

export interface GenerateProjectsResponse {
  projects: Project[];
  generationTime: number;
  uniquenessScores: number[];
  recommendations: string[];
  generationId: string;
}

export interface UpdateProgressRequest {
  progress: number;
  status?: 'not_started' | 'in_progress' | 'completed';
}

export interface IngestPDFResponse {
  namespace: string;
  chunks: number;
}

export interface ProjectsListResponse {
  projects: Project[];
  total: number;
}

// Error types
export interface APIError {
  message: string;
  code: string;
  details?: Record<string, any>;
}

// Theme constants
export const PROJECT_THEMES = [
  'AI/ML',
  'Distributed Systems',
  'Security',
  'Performance',
  'Web Development',
  'Mobile Development',
  'DevOps',
  'Data Engineering'
] as const;

export type ProjectTheme = typeof PROJECT_THEMES[number];

// Difficulty levels with descriptions
export const DIFFICULTY_LEVELS = {
  easy: {
    label: 'Easy',
    description: 'Perfect for beginners, focuses on fundamental concepts',
    estimatedHours: '10-20 hours'
  },
  intermediate: {
    label: 'Intermediate', 
    description: 'Builds on existing knowledge, introduces new patterns',
    estimatedHours: '20-40 hours'
  },
  advanced: {
    label: 'Advanced',
    description: 'Complex challenges requiring deep technical expertise',
    estimatedHours: '40+ hours'
  }
} as const;

export type DifficultyLevel = keyof typeof DIFFICULTY_LEVELS;
