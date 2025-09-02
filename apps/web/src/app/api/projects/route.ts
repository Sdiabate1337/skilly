import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// GET /api/projects - List user's projects
export async function GET(request: NextRequest) {
  try {
    // Get the user session
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Call the FastAPI backend
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000';
    const response = await fetch(`${backendUrl}/projects`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Backend error:', errorData);
      return NextResponse.json(
        { error: 'Failed to fetch projects' },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/projects - Create a new project (save started project to database)
export async function POST(request: NextRequest) {
  try {
    // Get the user session from request cookies or headers
    const authHeader = request.headers.get('authorization');
    let user = null;
    
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const { data: { user: authUser }, error: authError } = await supabase.auth.getUser(token);
      if (!authError && authUser) {
        user = authUser;
      }
    }

    // If no auth header, try to get user from session cookie
    if (!user) {
      const cookieStore = request.headers.get('cookie');
      if (cookieStore) {
        const { data: { user: sessionUser }, error: sessionError } = await supabase.auth.getUser();
        if (!sessionError && sessionUser) {
          user = sessionUser;
        }
      }
    }

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse the request body
    const body = await request.json();
    const { id, title, description, category, difficulty, estimated_time, tags, phases, skills, resources, isStarted } = body;

    // Validate required fields
    if (!title || !description || !category || !difficulty) {
      return NextResponse.json(
        { error: 'Title, description, category, and difficulty are required' },
        { status: 400 }
      );
    }

    // Only save if project is started
    if (!isStarted) {
      return NextResponse.json({ error: 'Only started projects can be saved to database' }, { status: 400 });
    }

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
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
      }
    }

    // Save project to database
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        id: id,
        user_id: user.id,
        title,
        description,
        category,
        difficulty,
        status: 'not_started',
        progress: 0,
        specifications: {
          overview: description,
          phases: phases || [],
          requirements: { tech: skills || [], infra: [] },
          evaluation: { criteria: [] }
        },
        metadata: {
          estimated_time,
          tags,
          resources,
          isStarted: true
        }
      })
      .select()
      .single();

    if (projectError) {
      console.error('Database error:', projectError);
      return NextResponse.json({ error: 'Failed to save project' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      project,
      message: 'Project started and saved successfully' 
    });

  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
