export interface DeliverableProgress {
  index: number;
  completed: boolean;
  completedAt?: string;
}

export interface PhaseProgress {
  phaseIndex: number;
  deliverables: DeliverableProgress[];
  completed: boolean;
  completedAt?: string;
  progress: number; // 0-100 for this phase
}

export interface ProjectProgress {
  projectId: string;
  phases: PhaseProgress[];
  overallProgress: number;
  lastUpdated: string;
  status: 'not_started' | 'in_progress' | 'completed';
}

export class ProgressService {
  private static STORAGE_KEY = 'project_progress';

  /**
   * Calculate progress for a specific phase based on completed deliverables
   */
  static calculatePhaseProgress(deliverables: DeliverableProgress[]): number {
    if (deliverables.length === 0) return 0;
    const completed = deliverables.filter(d => d.completed).length;
    return Math.round((completed / deliverables.length) * 100);
  }

  /**
   * Calculate overall project progress based on all phases
   */
  static calculateProjectProgress(phases: PhaseProgress[]): number {
    if (phases.length === 0) return 0;
    
    // Each phase contributes equally to overall progress
    const totalProgress = phases.reduce((sum, phase) => sum + phase.progress, 0);
    return Math.round(totalProgress / phases.length);
  }

  /**
   * Initialize progress tracking for a new project
   */
  static initializeProjectProgress(projectId: string, projectPhases: any[]): ProjectProgress {
    const phases: PhaseProgress[] = projectPhases.map((phase, phaseIndex) => {
      const deliverables: DeliverableProgress[] = phase.deliverables.map((_: any, index: number) => ({
        index,
        completed: false
      }));

      return {
        phaseIndex,
        deliverables,
        completed: false,
        progress: 0
      };
    });

    const projectProgress: ProjectProgress = {
      projectId,
      phases,
      overallProgress: 0,
      lastUpdated: new Date().toISOString(),
      status: 'not_started'
    };

    this.saveProjectProgress(projectProgress);
    return projectProgress;
  }

  /**
   * Mark a deliverable as completed/uncompleted
   */
  static toggleDeliverable(
    projectId: string, 
    phaseIndex: number, 
    deliverableIndex: number
  ): ProjectProgress | null {
    const progress = this.getProjectProgress(projectId);
    if (!progress) return null;

    const phase = progress.phases[phaseIndex];
    if (!phase) return null;

    const deliverable = phase.deliverables[deliverableIndex];
    if (!deliverable) return null;

    // Toggle deliverable completion
    deliverable.completed = !deliverable.completed;
    deliverable.completedAt = deliverable.completed ? new Date().toISOString() : undefined;

    // Recalculate phase progress
    phase.progress = this.calculatePhaseProgress(phase.deliverables);
    
    // Check if phase is completed
    phase.completed = phase.progress === 100;
    phase.completedAt = phase.completed ? new Date().toISOString() : undefined;

    // Recalculate overall progress
    progress.overallProgress = this.calculateProjectProgress(progress.phases);
    
    // Update project status
    if (progress.overallProgress === 100) {
      progress.status = 'completed';
    } else if (progress.overallProgress > 0) {
      progress.status = 'in_progress';
    } else {
      progress.status = 'not_started';
    }

    progress.lastUpdated = new Date().toISOString();

    this.saveProjectProgress(progress);
    return progress;
  }

  /**
   * Get progress for a specific project
   */
  static getProjectProgress(projectId: string): ProjectProgress | null {
    try {
      const allProgress = localStorage.getItem(this.STORAGE_KEY);
      if (!allProgress) return null;

      const progressData: { [key: string]: ProjectProgress } = JSON.parse(allProgress);
      return progressData[projectId] || null;
    } catch (error) {
      console.error('Error loading project progress:', error);
      return null;
    }
  }

  /**
   * Save progress for a specific project
   */
  static saveProjectProgress(progress: ProjectProgress): void {
    try {
      const allProgress = localStorage.getItem(this.STORAGE_KEY);
      const progressData: { [key: string]: ProjectProgress } = allProgress ? JSON.parse(allProgress) : {};
      
      progressData[progress.projectId] = progress;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progressData));
    } catch (error) {
      console.error('Error saving project progress:', error);
    }
  }

  /**
   * Get all project progress data
   */
  static getAllProjectProgress(): { [key: string]: ProjectProgress } {
    try {
      const allProgress = localStorage.getItem(this.STORAGE_KEY);
      return allProgress ? JSON.parse(allProgress) : {};
    } catch (error) {
      console.error('Error loading all project progress:', error);
      return {};
    }
  }

  /**
   * Calculate smart initial progress when user starts a project
   */
  static calculateSmartInitialProgress(projectPhases: any[]): number {
    if (!projectPhases || projectPhases.length === 0) return 0;
    
    // Give initial progress based on project setup completion
    // This represents the fact that the user has chosen and started the project
    const baseProgress = Math.min(10, Math.round(100 / (projectPhases.length * 2)));
    return baseProgress;
  }

  /**
   * Get progress statistics for dashboard
   */
  static getProgressStats(): {
    totalProjects: number;
    completedProjects: number;
    inProgressProjects: number;
    averageProgress: number;
  } {
    const allProgress = this.getAllProjectProgress();
    const projects = Object.values(allProgress);

    const completed = projects.filter(p => p.status === 'completed').length;
    const inProgress = projects.filter(p => p.status === 'in_progress').length;
    const totalProgress = projects.reduce((sum, p) => sum + p.overallProgress, 0);
    const averageProgress = projects.length > 0 ? Math.round(totalProgress / projects.length) : 0;

    return {
      totalProjects: projects.length,
      completedProjects: completed,
      inProgressProjects: inProgress,
      averageProgress
    };
  }

  /**
   * Mark an entire phase as completed
   */
  static completePhase(projectId: string, phaseIndex: number): ProjectProgress | null {
    const progress = this.getProjectProgress(projectId);
    if (!progress) return null;

    const phase = progress.phases[phaseIndex];
    if (!phase) return null;

    // Mark all deliverables as completed
    phase.deliverables.forEach(deliverable => {
      deliverable.completed = true;
      deliverable.completedAt = new Date().toISOString();
    });

    // Update phase
    phase.progress = 100;
    phase.completed = true;
    phase.completedAt = new Date().toISOString();

    // Recalculate overall progress
    progress.overallProgress = this.calculateProjectProgress(progress.phases);
    
    // Update status
    if (progress.overallProgress === 100) {
      progress.status = 'completed';
    } else {
      progress.status = 'in_progress';
    }

    progress.lastUpdated = new Date().toISOString();

    this.saveProjectProgress(progress);
    return progress;
  }
}
