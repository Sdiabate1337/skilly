-- Add missing preferences column to project_generations table
-- Migration created: 2025-09-02

ALTER TABLE public.project_generations 
ADD COLUMN IF NOT EXISTS preferences TEXT;
