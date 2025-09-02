/**
 * Configuration for AI prompts used in project generation
 */

export interface PromptConfig {
  system: string;
  projectGeneration: (theme: string, difficulty: string) => string;
  projectCustomization: (project: any, customization: string) => string;
  projectExpansion: (project: any, area: string) => string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export const aiConfig: PromptConfig = {
  // System prompt for the AI assistant
  system: `You are an expert educational content creator and project designer. 
Your role is to generate practical, engaging learning projects that help students develop real-world skills.

Key principles:
- Focus on hands-on, project-based learning
- Provide clear, actionable deliverables
- Include realistic time estimates
- Suggest relevant resources and tools
- Structure projects in logical phases
- Always respond with valid JSON only, no additional text or explanations`,

  // Project generation prompt template
  projectGeneration: (theme: string, difficulty: string) => `
Generate 3 educational projects for the theme "${theme}" at ${difficulty} difficulty level.

Requirements:
- Each project should be practical and hands-on
- Include clear learning objectives
- Provide estimated completion time based on difficulty:
  * Easy: 1-2 weeks (5-15 hours)
  * Intermediate: 3-4 weeks (20-40 hours)  
  * Advanced: 6-8 weeks (50-80 hours)
- List required skills and technologies
- Break down into phases with specific deliverables
- Include relevant resources with real URLs when possible
- Ensure projects are progressively challenging within the difficulty level

Return ONLY a JSON object with this exact structure:
{
  "projects": [
    {
      "id": "unique-project-id",
      "title": "Project Title",
      "description": "Detailed project description (2-3 sentences)",
      "category": "${theme}",
      "difficulty": "${difficulty}",
      "estimated_time": "X hours/days/weeks",
      "tags": ["tag1", "tag2", "tag3"],
      "phases": [
        {
          "title": "Phase Title",
          "description": "Phase description",
          "deliverables": ["deliverable1", "deliverable2"],
          "estimated_duration": "X hours/days"
        }
      ],
      "skills": ["skill1", "skill2", "skill3"],
      "resources": [
        {
          "title": "Resource Title",
          "url": "https://example.com",
          "type": "documentation|tutorial|video|course"
        }
      ]
    }
  ]
}`,

  // Project customization prompt
  projectCustomization: (project: any, customization: string) => `
Based on the existing project "${project.title}", modify it according to this customization request: "${customization}"

Original project:
${JSON.stringify(project, null, 2)}

Requirements:
- Keep the core learning objectives intact
- Adapt the project structure to incorporate the requested changes
- Update phases, deliverables, and resources accordingly
- Maintain realistic time estimates
- Ensure the difficulty level remains appropriate

Return ONLY a JSON object with the updated project structure using the same format as the original.`,

  // Project expansion prompt
  projectExpansion: (project: any, area: string) => `
Expand the existing project "${project.title}" by adding more depth to the "${area}" aspect.

Original project:
${JSON.stringify(project, null, 2)}

Requirements:
- Add additional phases or expand existing ones related to ${area}
- Include more detailed deliverables and milestones
- Suggest advanced features or extensions
- Add relevant resources and learning materials
- Update time estimates to reflect the expanded scope

Return ONLY a JSON object with the expanded project structure using the same format as the original.`,

  // OpenRouter model configuration
  model: "meta-llama/llama-3.1-8b-instruct",
  temperature: 0.7,
  maxTokens: 4000
};

// Validation function for generated projects
export function validateProjectStructure(project: any): boolean {
  const requiredFields = ['id', 'title', 'description', 'category', 'difficulty', 'estimated_time', 'tags', 'phases', 'skills', 'resources'];
  
  for (const field of requiredFields) {
    if (!project[field]) {
      console.warn(`Missing required field: ${field}`);
      return false;
    }
  }

  // Validate phases structure
  if (!Array.isArray(project.phases) || project.phases.length === 0) {
    console.warn('Phases must be a non-empty array');
    return false;
  }

  for (const phase of project.phases) {
    if (!phase.title || !phase.description || !Array.isArray(phase.deliverables)) {
      console.warn('Invalid phase structure');
      return false;
    }
  }

  return true;
}

// Helper function to clean AI response
export function extractJsonFromAiResponse(content: string): string {
  let cleanedContent = content.trim();
  
  // Remove markdown code blocks first
  if (cleanedContent.startsWith('```json')) {
    cleanedContent = cleanedContent.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleanedContent.startsWith('```')) {
    cleanedContent = cleanedContent.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  
  // Try to extract JSON from the response using more robust regex
  const jsonMatch = cleanedContent.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    let jsonStr = jsonMatch[0];
    
    // Fix common JSON issues
    // Remove trailing commas before closing brackets/braces
    jsonStr = jsonStr.replace(/,(\s*[}\]])/g, '$1');
    
    // Fix unescaped quotes in strings
    jsonStr = jsonStr.replace(/([^\\])"([^"]*)"([^,}\]:\s])/g, '$1"$2\\"$3');
    
    // Remove any trailing incomplete content
    let braceCount = 0;
    let validJsonEnd = -1;
    
    for (let i = 0; i < jsonStr.length; i++) {
      if (jsonStr[i] === '{') braceCount++;
      if (jsonStr[i] === '}') {
        braceCount--;
        if (braceCount === 0) {
          validJsonEnd = i;
          break;
        }
      }
    }
    
    if (validJsonEnd > -1) {
      jsonStr = jsonStr.substring(0, validJsonEnd + 1);
    }
    
    return jsonStr;
  }
  
  return cleanedContent;
}
