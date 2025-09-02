-- Sample data and helper functions for EduProject SaaS

-- Insert sample project themes and categories
CREATE TABLE IF NOT EXISTS public.project_themes (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

INSERT INTO public.project_themes (name, description, icon) VALUES
('AI/ML', 'Artificial Intelligence and Machine Learning projects', '🤖'),
('Distributed Systems', 'Scalable and distributed computing systems', '🌐'),
('Security', 'Cybersecurity and information security projects', '🔒'),
('Performance', 'High-performance computing and optimization', '⚡'),
('Web Development', 'Full-stack web applications and APIs', '💻'),
('Mobile Development', 'iOS and Android mobile applications', '📱'),
('DevOps', 'Infrastructure, deployment, and automation', '🚀'),
('Data Engineering', 'Data pipelines, ETL, and analytics', '📊');

-- Create function to get user statistics
CREATE OR REPLACE FUNCTION public.get_user_stats(user_uuid UUID)
RETURNS JSON AS $$
DECLARE
    stats JSON;
BEGIN
    SELECT json_build_object(
        'total_projects', COALESCE(COUNT(p.id), 0),
        'completed_projects', COALESCE(SUM(CASE WHEN p.status = 'completed' THEN 1 ELSE 0 END), 0),
        'in_progress_projects', COALESCE(SUM(CASE WHEN p.status = 'in_progress' THEN 1 ELSE 0 END), 0),
        'average_progress', COALESCE(AVG(p.progress), 0),
        'total_generations', COALESCE((
            SELECT COUNT(*) FROM public.project_generations pg WHERE pg.user_id = user_uuid
        ), 0),
        'subscription_tier', u.subscription_tier,
        'member_since', u.created_at
    ) INTO stats
    FROM public.users u
    LEFT JOIN public.projects p ON u.id = p.user_id
    WHERE u.id = user_uuid
    GROUP BY u.id, u.subscription_tier, u.created_at;
    
    RETURN COALESCE(stats, '{}');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to get project recommendations
CREATE OR REPLACE FUNCTION public.get_project_recommendations(
    user_uuid UUID,
    theme_filter TEXT DEFAULT NULL,
    difficulty_filter difficulty_level DEFAULT NULL,
    limit_count INTEGER DEFAULT 5
)
RETURNS TABLE (
    theme VARCHAR(100),
    difficulty difficulty_level,
    estimated_projects INTEGER,
    user_completed INTEGER,
    recommendation_score FLOAT
) AS $$
BEGIN
    RETURN QUERY
    WITH user_projects AS (
        SELECT p.category, p.difficulty, COUNT(*) as completed_count
        FROM public.projects p
        WHERE p.user_id = user_uuid AND p.status = 'completed'
        GROUP BY p.category, p.difficulty
    ),
    theme_stats AS (
        SELECT 
            pt.name as theme_name,
            dl.difficulty_val,
            COALESCE(up.completed_count, 0) as user_completed_count,
            -- Estimate based on theme popularity and user level
            CASE 
                WHEN dl.difficulty_val = 'easy' THEN 10
                WHEN dl.difficulty_val = 'intermediate' THEN 15
                ELSE 8
            END as estimated_count
        FROM public.project_themes pt
        CROSS JOIN (
            SELECT unnest(ARRAY['easy'::difficulty_level, 'intermediate'::difficulty_level, 'advanced'::difficulty_level]) as difficulty_val
        ) dl
        LEFT JOIN user_projects up ON pt.name = up.category AND dl.difficulty_val = up.difficulty
        WHERE (theme_filter IS NULL OR pt.name = theme_filter)
        AND (difficulty_filter IS NULL OR dl.difficulty_val = difficulty_filter)
    )
    SELECT 
        ts.theme_name::VARCHAR(100),
        ts.difficulty_val,
        ts.estimated_count,
        ts.user_completed_count,
        -- Calculate recommendation score (higher = better recommendation)
        CASE 
            WHEN ts.user_completed_count = 0 THEN 1.0  -- New themes get high score
            ELSE (ts.estimated_count::FLOAT - ts.user_completed_count::FLOAT) / ts.estimated_count::FLOAT
        END as recommendation_score
    FROM theme_stats ts
    WHERE ts.estimated_count > ts.user_completed_count  -- Only recommend if user hasn't completed all
    ORDER BY recommendation_score DESC, ts.theme_name
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to clean up old generations (for maintenance)
CREATE OR REPLACE FUNCTION public.cleanup_old_generations(days_old INTEGER DEFAULT 30)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM public.project_generations
    WHERE created_at < NOW() - INTERVAL '1 day' * days_old;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to update user subscription
CREATE OR REPLACE FUNCTION public.update_user_subscription(
    user_uuid UUID,
    new_tier subscription_tier
)
RETURNS BOOLEAN AS $$
BEGIN
    UPDATE public.users 
    SET subscription_tier = new_tier, updated_at = NOW()
    WHERE id = user_uuid;
    
    RETURN FOUND;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create indexes on new tables
CREATE INDEX idx_project_themes_name ON public.project_themes(name);

-- Grant necessary permissions for API access
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.project_themes TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_user_stats(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_project_recommendations(UUID, TEXT, difficulty_level, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.search_embeddings(vector(1536), text, float, int) TO authenticated;
