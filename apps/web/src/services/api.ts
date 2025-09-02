import { createClient } from '@/utils/supabase';

interface GenerateProjectsRequest {
  theme: string;
  difficulty: 'easy' | 'intermediate' | 'advanced';
  course_context?: string;
  preferences?: Record<string, any>;
}

interface GeneratedProject {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimated_time: string;
  tags: string[];
  phases: Array<{
    title: string;
    description: string;
    deliverables: string[];
    estimated_duration: string;
  }>;
  skills: string[];
  resources?: Array<{
    title: string;
    url: string;
    type: string;
  }>;
  specifications?: {
    overview: string;
    phases: Array<{
      name: string;
      objectives: string[];
      deliverables: string[];
    }>;
    technologies: string[];
    resources: string[];
  };
}

interface GenerateProjectsResponse {
  projects: GeneratedProject[];
  generation_id: string;
  user_id: string;
  theme: string;
  difficulty: string;
  created_at: string;
}

class ApiService {
  private baseURL: string;

  constructor() {
    // Use Next.js API routes instead of external backend
    this.baseURL = process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
  }

  private async getAuthHeaders(): Promise<HeadersInit> {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Add auth header if available
    if (session?.access_token) {
      headers['Authorization'] = `Bearer ${session.access_token}`;
    }

    return headers;
  }

  async generateProjects(request: GenerateProjectsRequest): Promise<GenerateProjectsResponse> {
    try {
      console.log('🚀 Calling real backend API for project generation...');
      console.log('📝 Request:', request);

      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${this.baseURL}/api/projects/generate`, {
        method: 'POST',
        headers,
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('❌ API Error:', response.status, errorData);
        throw new Error(`API Error: ${response.status} - ${errorData.detail || response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Backend response:', data);
      
      return data;
    } catch (error) {
      console.error('❌ Project generation failed:', error);
      throw error;
    }
  }

  async getProject(projectId: string): Promise<GeneratedProject> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${this.baseURL}/api/projects/${projectId}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch project: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('❌ Failed to fetch project:', error);
      throw error;
    }
  }

  async listProjects(): Promise<{ projects: GeneratedProject[] }> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${this.baseURL}/api/projects`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch projects: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('❌ Failed to fetch projects:', error);
      throw error;
    }
  }

  async getUserProjects(): Promise<any[]> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${this.baseURL}/api/user-projects`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        if (response.status === 404) {
          // No user projects found, return empty array
          return [];
        }
        throw new Error(`Failed to fetch user projects: ${response.statusText}`);
      }

      const data = await response.json();
      return data.projects || [];
    } catch (error) {
      console.error('❌ Failed to fetch user projects:', error);
      return []; // Return empty array instead of throwing
    }
  }
}

export const apiService = new ApiService();
export type { GenerateProjectsRequest, GeneratedProject, GenerateProjectsResponse };
