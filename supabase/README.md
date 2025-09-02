# Supabase Database Setup for EduProject SaaS

This directory contains the database schema and migration files for the EduProject SaaS platform.

## 🚀 Quick Setup

### 1. Create Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose your organization
4. Enter project name: `eduproject-saas`
5. Enter database password (save this!)
6. Select region closest to your users
7. Click "Create new project"

### 2. Enable Required Extensions

In your Supabase dashboard:

1. Go to **Database** → **Extensions**
2. Enable the following extensions:
   - `uuid-ossp` (for UUID generation)
   - `vector` (for pgvector embeddings)

### 3. Run Database Migrations

#### Option A: Using Supabase Dashboard (Recommended for MVP)

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of each migration file in order:
   - `20250901000001_initial_schema.sql`
   - `20250901000002_sample_data.sql`
3. Click "Run" for each migration

#### Option B: Using Supabase CLI (For Production)

```bash
# Install Supabase CLI
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

### 4. Get Your Environment Variables

In your Supabase dashboard, go to **Settings** → **API**:

- **Project URL**: `https://your-project-ref.supabase.co`
- **Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- **Service Role Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` (keep secret!)

Go to **Settings** → **API** → **JWT Settings**:
- **JWT Secret**: Used for token verification in backend

### 5. Update Environment Files

Update your environment files with the Supabase credentials:

#### Frontend (`apps/web/.env.local`):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Backend (`services/project-service/.env`):
```env
DATABASE_URL=postgresql://postgres:your_password@db.your-project-ref.supabase.co:5432/postgres
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
SUPABASE_JWT_SECRET=your_jwt_secret_here
```

## 📊 Database Schema Overview

### Core Tables

- **`users`**: User profiles (extends Supabase auth.users)
- **`projects`**: User-generated projects with progress tracking
- **`project_generations`**: History of AI project generations
- **`rag_namespaces`**: RAG context namespaces for course materials
- **`embeddings`**: Vector embeddings for RAG functionality
- **`project_themes`**: Available project themes and categories

### Key Features

- **Row Level Security (RLS)**: Users can only access their own data
- **Automatic user creation**: New users automatically get a profile
- **Vector search**: pgvector integration for RAG functionality
- **Performance indexes**: Optimized for common query patterns
- **Audit trails**: Automatic timestamps and update tracking

### Helper Functions

- `get_user_stats(user_id)`: Get user statistics and progress
- `get_project_recommendations(user_id, theme, difficulty)`: AI-powered recommendations
- `search_embeddings(query_vector, namespace)`: Vector similarity search
- `cleanup_old_generations(days)`: Maintenance function for old data

## 🔒 Security Features

- **Row Level Security**: Enabled on all user tables
- **JWT Authentication**: Supabase handles auth tokens
- **API Key Protection**: Service role key for backend operations
- **User Isolation**: Each user can only access their own data

## 🧪 Testing the Setup

After running the migrations, you can test the setup:

1. **Check tables exist**:
   ```sql
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public';
   ```

2. **Test user creation** (will happen automatically on first signup):
   ```sql
   SELECT * FROM auth.users LIMIT 1;
   SELECT * FROM public.users LIMIT 1;
   ```

3. **Test vector extension**:
   ```sql
   SELECT vector_dims('[1,2,3]'::vector);
   ```

## 🚨 Important Notes

- **Backup your JWT secret**: You'll need it for backend authentication
- **Keep service role key secret**: Never expose in frontend code
- **Enable RLS**: All tables have Row Level Security enabled
- **Vector dimensions**: Configured for OpenAI text-embedding-3-small (1536 dimensions)

## 📝 Migration Files

1. **`20250901000001_initial_schema.sql`**: Core database schema
   - Creates all tables with proper relationships
   - Sets up indexes and constraints
   - Configures Row Level Security
   - Adds triggers for automatic timestamps

2. **`20250901000002_sample_data.sql`**: Sample data and helper functions
   - Inserts project themes
   - Creates utility functions
   - Sets up permissions

## 🔧 Troubleshooting

### Common Issues:

1. **Vector extension not found**: Enable the `vector` extension in Supabase dashboard
2. **Permission denied**: Check RLS policies and ensure user is authenticated
3. **Connection issues**: Verify DATABASE_URL format and credentials
4. **Migration errors**: Run migrations in order and check for syntax errors

### Getting Help:

- [Supabase Documentation](https://supabase.com/docs)
- [pgvector Documentation](https://github.com/pgvector/pgvector)
- Check the Supabase dashboard logs for detailed error messages
