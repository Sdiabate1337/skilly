# EduProject SaaS Platform

AI-powered project generation platform for educational purposes. Generate unique, challenging projects tailored to your learning goals with optional course context integration.

## 🏗️ Architecture

- **Frontend**: Next.js 14 (App Router) with Clerk authentication
- **Backend**: FastAPI with OpenAI integration and PostgreSQL
- **Database**: PostgreSQL with optional pgvector for RAG
- **Authentication**: Clerk (JWT validation)
- **AI**: OpenAI GPT-4 for project generation

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+
- PostgreSQL 14+
- OpenAI API key
- Clerk account (for authentication)

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install Python dependencies for backend
cd services/project-service
pip install -r requirements.txt
cd ../..
```

### 2. Environment Setup

#### Frontend (Next.js)
```bash
cd apps/web
cp .env.example .env.local
```

Edit `.env.local` and add your Clerk keys:
- Get keys from [Clerk Dashboard](https://dashboard.clerk.com/)
- Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`

#### Backend (FastAPI)
```bash
cd services/project-service
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: Your PostgreSQL connection string
- `OPENAI_API_KEY`: Your OpenAI API key
- `CLERK_SECRET_KEY`: Same as frontend Clerk secret key

### 3. Database Setup

```bash
# Create PostgreSQL database
createdb eduproject

# Run migrations (when implemented)
cd services/project-service
alembic upgrade head
```

### 4. Start Development Servers

```bash
# Start all services (from root)
npm run dev

# Or start individually:
# Frontend
cd apps/web && npm run dev

# Backend
cd services/project-service && uvicorn app.main:app --reload
```

## 📋 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
```

### Backend (.env)
```env
DATABASE_URL=postgresql+asyncpg://localhost:5432/eduproject
OPENAI_API_KEY=sk-...
CLERK_SECRET_KEY=sk_test_...
VECTOR_DB_URL=postgresql+asyncpg://localhost:5432/eduproject
DEBUG=true
RUNTIME_ENV=development
```

## 🎯 MVP Features

### Core User Flow
1. **Authentication** - Sign up/in with Clerk
2. **Project Generation** - Select theme, difficulty, upload optional PDF
3. **Project Selection** - Choose from 3 AI-generated projects
4. **Progress Tracking** - Track completion and update status

### API Endpoints

#### Projects
- `POST /v1/projects/generate` - Generate new projects
- `GET /v1/projects` - List user projects
- `GET /v1/projects/{id}` - Get project details
- `PATCH /v1/projects/{id}/progress` - Update progress

#### RAG (Optional)
- `POST /v1/rag/ingest-pdf` - Upload course PDF for context
- `GET /v1/rag/namespaces` - List user RAG namespaces

## 🛠️ Development

### Project Structure
```
├── apps/
│   └── web/                 # Next.js frontend
├── services/
│   └── project-service/     # FastAPI backend
├── packages/
│   └── shared-types/        # Shared TypeScript types
├── AGENT.md                 # Complete MVP specification
└── README.md
```

### Available Scripts
```bash
npm run dev          # Start all services
npm run build        # Build all packages
npm run lint         # Lint all packages
npm run type-check   # Type check all packages
```

## 🔧 Configuration

### Clerk Setup
1. Create account at [Clerk](https://clerk.com/)
2. Create new application
3. Copy publishable and secret keys to environment files
4. Configure allowed origins in Clerk dashboard

### OpenAI Setup
1. Get API key from [OpenAI](https://platform.openai.com/)
2. Add to backend environment file
3. Ensure sufficient credits for GPT-4 usage

### PostgreSQL Setup
```bash
# Install PostgreSQL
brew install postgresql  # macOS
# or use Docker
docker run --name eduproject-db -e POSTGRES_DB=eduproject -p 5432:5432 -d postgres:15

# Optional: Install pgvector for RAG
# Follow pgvector installation guide
```

## 📚 Next Steps

1. Set up your environment variables with actual keys
2. Create PostgreSQL database
3. Run the development servers
4. Test the authentication flow
5. Implement project generation UI
6. Add progress tracking features

For detailed implementation guide, see [AGENT.md](./AGENT.md).

## 🤝 Contributing

This is an MVP implementation. Key areas for enhancement:
- Real vector database integration (pgvector/Pinecone)
- Advanced project uniqueness validation
- Community features (forums, chat)
- Analytics dashboard
- Payment integration

## 📄 License

MIT License - see LICENSE file for details.
