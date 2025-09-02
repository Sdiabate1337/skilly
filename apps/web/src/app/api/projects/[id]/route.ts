import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id;
    
    // Projects are now stored in localStorage on frontend
    // This API provides fallback mock data for project details
    let mockProject;
    
    if (projectId.startsWith('proj-')) {
      // This looks like a real generated project ID, create a comprehensive mock
      mockProject = {
        id: projectId,
        title: 'Build a Modern Web Dashboard',
        description: 'Create a comprehensive web dashboard with real-time data visualization, user authentication, and responsive design. This project will teach you modern web development practices using React, TypeScript, and popular libraries.',
        category: 'Web Development',
        difficulty: 'intermediate',
        estimated_time: '4-6 weeks',
        tags: ['react', 'typescript', 'dashboard', 'data visualization'],
        phases: [
          {
            title: 'Project Setup & Architecture',
            description: 'Set up the development environment, configure TypeScript, and establish the project architecture with proper folder structure.',
            deliverables: ['React + TypeScript setup', 'ESLint and Prettier configuration', 'Project folder structure', 'Git repository initialization'],
            estimated_duration: '1 week'
          },
          {
            title: 'Authentication & User Management',
            description: 'Implement user authentication system with login, registration, and protected routes.',
            deliverables: ['Login/Register forms', 'JWT authentication', 'Protected route components', 'User profile management'],
            estimated_duration: '1.5 weeks'
          },
          {
            title: 'Dashboard Core Features',
            description: 'Build the main dashboard interface with navigation, layout, and core components.',
            deliverables: ['Responsive navigation', 'Dashboard layout', 'Sidebar component', 'Header with user menu'],
            estimated_duration: '1.5 weeks'
          },
          {
            title: 'Data Visualization & Charts',
            description: 'Integrate charts and data visualization components to display analytics and metrics.',
            deliverables: ['Chart components', 'Data fetching logic', 'Real-time updates', 'Interactive visualizations'],
            estimated_duration: '2 weeks'
          }
        ],
        skills: ['React', 'TypeScript', 'CSS/SCSS', 'Data Visualization', 'API Integration', 'Responsive Design'],
        resources: [
          {
            title: 'React Documentation',
            url: 'https://react.dev',
            type: 'documentation'
          },
          {
            title: 'TypeScript Handbook',
            url: 'https://www.typescriptlang.org/docs/',
            type: 'documentation'
          },
          {
            title: 'Chart.js Documentation',
            url: 'https://www.chartjs.org/docs/',
            type: 'documentation'
          },
          {
            title: 'Modern React Tutorial',
            url: 'https://react.dev/learn',
            type: 'tutorial'
          }
        ]
      };
    } else {
      // Generic fallback project
      mockProject = {
        id: projectId,
        title: `Learning Project: ${projectId}`,
        description: `This is a comprehensive learning project designed to help you master new skills and build practical experience. The project includes hands-on exercises, real-world applications, and step-by-step guidance.`,
        category: 'General Development',
        difficulty: 'intermediate',
        estimated_time: '3-4 weeks',
        tags: ['learning', 'practice', 'development'],
        phases: [
          {
            title: 'Foundation & Setup',
            description: 'Establish the groundwork and set up your development environment.',
            deliverables: ['Environment setup', 'Basic project structure', 'Initial configuration'],
            estimated_duration: '1 week'
          },
          {
            title: 'Core Implementation',
            description: 'Build the main features and functionality of the project.',
            deliverables: ['Core features', 'Main functionality', 'User interface'],
            estimated_duration: '2 weeks'
          },
          {
            title: 'Polish & Deployment',
            description: 'Refine the project and prepare it for deployment.',
            deliverables: ['Testing and debugging', 'Performance optimization', 'Deployment setup'],
            estimated_duration: '1 week'
          }
        ],
        skills: ['Problem Solving', 'Software Development', 'Project Management'],
        resources: [
          {
            title: 'Developer Documentation',
            url: 'https://developer.mozilla.org',
            type: 'documentation'
          },
          {
            title: 'Learning Resources',
            url: 'https://github.com',
            type: 'tutorial'
          }
        ]
      };
    }
    
    return NextResponse.json(mockProject);
  } catch (error) {
    console.error('Failed to fetch project:', error);
    return NextResponse.json(
      { error: 'Failed to fetch project' },
      { status: 500 }
    );
  }
}
