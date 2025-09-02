import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { aiConfig, validateProjectStructure, extractJsonFromAiResponse } from '@/config/ai-prompts';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function POST(request: NextRequest) {
  try {
    // For testing, skip authentication temporarily
    let user = null;
    const authHeader = request.headers.get('authorization');
    
    if (authHeader) {
      // Extract the JWT token
      const token = authHeader.replace('Bearer ', '');
      
      // Try to verify the user with Supabase
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
      
      if (!authError && authUser) {
        user = authUser;
      }
    }
    
    // Create a mock user if no authentication
    if (!user) {
      user = { id: crypto.randomUUID() };
    }

    // Parse the request body
    const body = await request.json();
    const { theme, difficulty, course_context, preferences, rag_namespace } = body;

    // Validate required fields
    if (!theme || !difficulty) {
      return NextResponse.json(
        { error: 'Theme and difficulty are required' },
        { status: 400 }
      );
    }

    // Generate projects using OpenRouter directly
    const openRouterApiKey = process.env.OPENROUTER_API_KEY;
    console.log('🔑 OpenRouter API Key status:', openRouterApiKey ? 'FOUND' : 'NOT FOUND');
    if (!openRouterApiKey) {
      console.error('❌ OPENROUTER_API_KEY not found in environment variables');
      console.log('Please add OPENROUTER_API_KEY=your_key_here to your .env.local file');
      // Return fallback data immediately if no API key
      const fallbackProjects = [
        {
          id: `proj-${Date.now()}-fallback`,
          title: `${theme} Learning Project`,
          description: `A comprehensive project to master ${theme} skills at ${difficulty} level`,
          category: theme,
          difficulty: difficulty,
          estimated_time: difficulty === 'easy' ? '1-2 weeks' : difficulty === 'intermediate' ? '3-4 weeks' : '6-8 weeks',
          tags: [theme, 'learning', difficulty],
          phases: [
            {
              title: 'Foundation',
              description: 'Learn the basics and set up your environment',
              deliverables: ['Environment setup', 'Basic understanding'],
              estimated_duration: '3-5 days'
            },
            {
              title: 'Development',
              description: 'Build and implement the main features',
              deliverables: ['Core functionality', 'Feature implementation'],
              estimated_duration: '1-2 weeks'
            },
            {
              title: 'Refinement',
              description: 'Polish, test, and deploy your project',
              deliverables: ['Testing', 'Deployment', 'Documentation'],
              estimated_duration: '3-5 days'
            }
          ],
          skills: [theme, 'problem-solving', 'project management'],
          resources: [
            {
              title: `${theme} Getting Started Guide`,
              url: '#',
              type: 'tutorial'
            }
          ]
        }
      ];

      return NextResponse.json({
        success: true,
        projects: fallbackProjects,
        generation_id: `gen-${Date.now()}-fallback`,
        theme,
        difficulty,
        fallback: true
      });
    }

    // Generate prompt using configuration
    const prompt = aiConfig.projectGeneration(theme, difficulty);

    try {
      // Call OpenRouter API
      const openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterApiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://skilly.app',
          'X-Title': 'Skilly - AI Project Generator'
        },
        body: JSON.stringify({
          model: aiConfig.model,
          messages: [
            {
              role: 'system',
              content: aiConfig.system
            },
            {
              role: 'user',
              content: prompt
            }
          ],
          temperature: aiConfig.temperature,
          max_tokens: aiConfig.maxTokens
        })
      });

      if (!openRouterResponse.ok) {
        const errorText = await openRouterResponse.text();
        console.error('OpenRouter API error:', errorText);
        // Fall through to the fallback logic instead of returning error
        throw new Error(`OpenRouter API failed: ${errorText}`);
      }

      const openRouterData = await openRouterResponse.json();
      const generatedContent = openRouterData.choices[0]?.message?.content;

      if (!generatedContent) {
        throw new Error('No content generated by AI');
      }

      // Parse the AI response using config helper
      let projectsData;
      let cleanedContent;
      try {
        cleanedContent = extractJsonFromAiResponse(generatedContent);
        console.log('🧹 Extracted JSON:', cleanedContent.substring(0, 200) + '...');
        projectsData = JSON.parse(cleanedContent);
        
        // Validate project structure
        if (projectsData.projects && Array.isArray(projectsData.projects)) {
          projectsData.projects = projectsData.projects.filter(validateProjectStructure);
        }
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        console.error('Raw AI response:', generatedContent);
        if (cleanedContent) {
          console.error('Cleaned content that failed to parse:', cleanedContent);
        }
        // Try to use the raw AI response directly if it looks like valid JSON
        try {
          console.log('🔄 Attempting to parse raw AI response directly...');
          projectsData = JSON.parse(generatedContent);
          console.log('✅ Successfully parsed raw AI response');
        } catch (rawParseError) {
          console.log('❌ Raw parsing also failed, using fallback data');
          // Fallback to mock data if AI response is invalid
          projectsData = {
            projects: [
              {
                id: `proj-${Date.now()}-1`,
                title: `${theme} Starter Project`,
                description: `A beginner-friendly project to learn ${theme} fundamentals`,
                category: theme,
                difficulty: difficulty,
                estimated_time: difficulty === 'easy' ? '1-2 weeks' : difficulty === 'intermediate' ? '3-4 weeks' : '6-8 weeks',
                tags: [theme, 'learning', difficulty],
                isStarted: false,
                phases: [
                  {
                    title: 'Setup & Planning',
                    description: 'Set up development environment and plan the project',
                    deliverables: ['Environment setup', 'Project plan'],
                    estimated_duration: '2-3 days'
                  },
                  {
                    title: 'Implementation',
                    description: 'Build the core functionality',
                    deliverables: ['Core features', 'Testing'],
                    estimated_duration: '1-2 weeks'
                  }
                ],
                skills: [theme, 'problem-solving', 'project management'],
                resources: [
                  {
                    title: `${theme} Documentation`,
                    url: '#',
                    type: 'documentation'
                  }
                ]
              },
              {
                id: `proj-${Date.now()}-2`,
                title: `Advanced ${theme} Implementation`,
                description: `An intermediate project to deepen your ${theme} expertise`,
                category: theme,
                difficulty: difficulty,
                estimated_time: difficulty === 'easy' ? '2-3 weeks' : difficulty === 'intermediate' ? '4-5 weeks' : '8-10 weeks',
                tags: [theme, 'advanced', difficulty],
                isStarted: false,
                phases: [
                  {
                    title: 'Architecture Design',
                    description: 'Plan and design the system architecture',
                    deliverables: ['System design', 'Architecture diagram'],
                    estimated_duration: '3-5 days'
                  },
                  {
                    title: 'Advanced Implementation',
                    description: 'Implement complex features and integrations',
                    deliverables: ['Advanced features', 'Integrations'],
                    estimated_duration: '2-3 weeks'
                  }
                ],
                skills: [theme, 'system design', 'advanced programming'],
                resources: [
                  {
                    title: `Advanced ${theme} Patterns`,
                    url: '#',
                    type: 'tutorial'
                  }
                ]
              },
              {
                id: `proj-${Date.now()}-3`,
                title: `${theme} Capstone Project`,
                description: `A comprehensive project combining multiple ${theme} concepts`,
                category: theme,
                difficulty: difficulty,
                estimated_time: difficulty === 'easy' ? '3-4 weeks' : difficulty === 'intermediate' ? '5-6 weeks' : '10-12 weeks',
                tags: [theme, 'capstone', difficulty],
                isStarted: false,
                phases: [
                  {
                    title: 'Research & Planning',
                    description: 'Research requirements and plan the comprehensive solution',
                    deliverables: ['Research report', 'Project plan'],
                    estimated_duration: '1 week'
                  },
                  {
                    title: 'Full Implementation',
                    description: 'Build the complete solution with all features',
                    deliverables: ['Complete application', 'Full feature set'],
                    estimated_duration: '3-4 weeks'
                  }
                ],
                skills: [theme, 'full-stack development', 'project leadership'],
                resources: [
                  {
                    title: `${theme} Best Practices`,
                    url: '#',
                    type: 'course'
                  }
                ]
              }
            ]
          };
        }
      }

      // Save generation record to Supabase (skip for test users)
      if (user.id && !user.id.startsWith('test-user-')) {
        // First ensure user exists in users table
        const { data: existingUser, error: userCheckError } = await supabase
          .from('users')
          .select('id')
          .eq('id', user.id)
          .single();

        if (userCheckError && userCheckError.code === 'PGRST116') {
          // User doesn't exist, create them
          const { error: userCreateError } = await supabase
            .from('users')
            .insert({
              id: user.id,
              email: user.email || `user-${user.id}@example.com`,
              username: user.user_metadata?.name || `user-${user.id.slice(0, 8)}`
            });

          if (userCreateError) {
            console.error('Error creating user:', userCreateError);
          } else {
            console.log('✅ User created successfully');
          }
        }

        // Now save the generation record
        const { error: dbError } = await supabase
          .from('project_generations')
          .insert({
            user_id: user.id,
            theme,
            difficulty,
            course_context,
            preferences: preferences || '',
            generated_projects: projectsData.projects,
            created_at: new Date().toISOString()
          });

        if (dbError) {
          console.error('Database error:', dbError);
          // Continue anyway, don't fail the request
        }
      }

      // Projects will be stored in localStorage on frontend
      // Only selected projects will be saved to database when user starts them

      return NextResponse.json({
        success: true,
        projects: projectsData.projects,
        generation_id: `gen-${Date.now()}`,
        theme,
        difficulty
      });

    } catch (aiError) {
      console.error('AI generation error:', aiError);
      
      // Fallback to mock data
      const fallbackProjects = [
        {
          id: `proj-${Date.now()}-fallback`,
          title: `${theme} Learning Project`,
          description: `A comprehensive project to master ${theme} skills at ${difficulty} level`,
          category: theme,
          difficulty: difficulty,
          estimated_time: difficulty === 'easy' ? '1-2 weeks' : difficulty === 'intermediate' ? '3-4 weeks' : '6-8 weeks',
          tags: [theme, 'learning', difficulty],
          phases: [
            {
              title: 'Foundation',
              description: 'Learn the basics and set up your environment',
              deliverables: ['Environment setup', 'Basic understanding'],
              estimated_duration: '3-5 days'
            },
            {
              title: 'Development',
              description: 'Build and implement the main features',
              deliverables: ['Core functionality', 'Feature implementation'],
              estimated_duration: '1-2 weeks'
            },
            {
              title: 'Refinement',
              description: 'Polish, test, and deploy your project',
              deliverables: ['Testing', 'Deployment', 'Documentation'],
              estimated_duration: '3-5 days'
            }
          ],
          skills: [theme, 'problem-solving', 'project management'],
          resources: [
            {
              title: `${theme} Getting Started Guide`,
              url: '#',
              type: 'tutorial'
            }
          ]
        }
      ];

      return NextResponse.json({
        success: true,
        projects: fallbackProjects,
        generation_id: `gen-${Date.now()}-fallback`,
        theme,
        difficulty,
        fallback: true
      });
    }

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
