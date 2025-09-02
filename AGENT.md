# AGENT.md — Core User Flow (MVP)

## 1) Overview
- **Goal**: Ship an end-to-end flow: Auth → Generate Projects → View/Select → Track Progress. Optional: single PDF ingestion powering RAG context for generation.
- **Frontend**: Next.js 14 (App Router) with shadcn/ui, React Query, Zustand.
- **Service**: FastAPI (Python) for generation and RAG.
- **Data**: Postgres (Neon/Railway/Supabase). Optional vector: pgvector (preferred MVP) or Pinecone.
- **AI**: OpenAI GPT-4o/GPT-4 Turbo for generation; text-embedding-3-small/large for embeddings.

## 2) Authentication (Clerk or Auth0)
- **Choice**: Clerk (fastest integration on Next.js). Auth0 if existing org standards require it.
- **Client**:
  - Protect dashboard routes under `(dashboard)`.
  - Use `middleware.ts` to enforce auth on `/app/(dashboard)`.
  - Include JWT in API calls to FastAPI (`Authorization: Bearer <token>`).
- **Server (FastAPI)**:
  - Validate JWT via Clerk JWKS or Auth0 JWKS.
  - Extract `user_id` sub for multi-tenancy.

## 3) Data Model (MVP)

### Core Tables
```sql
-- users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    subscription_tier VARCHAR(20) DEFAULT 'free' CHECK (subscription_tier IN ('free', 'premium')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- project_generations
CREATE TABLE project_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    theme VARCHAR(100) NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('easy', 'intermediate', 'advanced')),
    course_context TEXT,
    generated_projects JSONB NOT NULL,
    generation_params JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- projects
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    difficulty VARCHAR(20) CHECK (difficulty IN ('easy', 'intermediate', 'advanced')),
    category VARCHAR(50),
    status VARCHAR(20) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    specifications JSONB NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- rag_namespaces (optional MVP)
CREATE TABLE rag_namespaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    source VARCHAR(20) DEFAULT 'course_pdf' CHECK (source IN ('course_pdf')),
    namespace VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Indexes
```sql
CREATE INDEX idx_projects_user_created ON projects(user_id, created_at DESC);
CREATE INDEX idx_project_generations_user_created ON project_generations(user_id, created_at DESC);
CREATE INDEX idx_rag_namespaces_user ON rag_namespaces(user_id);
```

## 4) API Contracts (FastAPI)

**Auth**: All endpoints require Bearer token.

### Endpoints

#### POST /v1/rag/ingest-pdf (optional MVP)
- **Content-Type**: `multipart/form-data`
- **Body**: `file` (PDF, ≤10MB)
- **Returns**: `{ namespace: string, chunks: number }`

#### POST /v1/projects/generate
- **Body**:
```json
{
  "theme": "string",
  "difficulty": "easy" | "intermediate" | "advanced",
  "courseNamespace": "string?",
  "preferences": {
    "duration": "short" | "medium" | "long",
    "focus": "learning" | "portfolio" | "interview",
    "technologies": ["string"]
  }
}
```
- **Returns**:
```json
{
  "projects": [Project],
  "generationTime": "number",
  "uniquenessScores": ["number"],
  "recommendations": ["string"],
  "generationId": "string"
}
```

#### GET /v1/projects
- **Query**: pagination filters (`status?`, `category?`, `difficulty?`)
- **Returns**: `{ projects: [Project], total: number }`

#### PATCH /v1/projects/{projectId}/progress
- **Body**: `{ progress: number, status?: "not_started" | "in_progress" | "completed" }`
- **Returns**: `Project`

#### GET /v1/projects/{projectId}
- **Returns**: `Project`

### Project Schema (Response)
```typescript
interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: "easy" | "intermediate" | "advanced";
  category: string;
  progress: number;
  status: "not_started" | "in_progress" | "completed";
  estimatedTime?: string;
  technicalComplexity?: number;
  innovationLevel?: number;
  skills: string[];
  specifications: {
    overview: string;
    phases: Phase[];
    requirements: string[];
    evaluation: string[];
  };
  metadata?: Record<string, any>;
}

interface Phase {
  name: string;
  objectives: string[];
  deliverables: string[];
}
```

## 5) Generation Pipeline (Service)

### Steps:
1. **Context gather**: pull top-k chunks from RAG if `courseNamespace` provided.
2. **Template + prompt**: theme, difficulty, preferences, user profile light context.
3. **LLM call**: generate N=3 candidate projects; include structured JSON schema.
4. **Validate**: JSON schema validation; minimal rules (title length, phases ≥ 3, skills not empty).
5. **Uniqueness**: simple local hash against last 50 generations (and/or embedding cosine threshold if embeddings available).
6. **Persist** generation row; return results to client.

### RAG (Optional MVP):
- **Extract** PDF text (pypdf/pdfminer.six), split with RecursiveCharacterTextSplitter (1k/200).
- **Embed** with OpenAI embeddings.
- **Store embeddings**:
  - **Option A (MVP preferred)**: pgvector table: `(id, user_id, namespace, content, embedding vector)`.
  - **Option B**: Pinecone index per environment; namespace per user.
- **Query** top-k chunks on `/generate` request.

## 6) Frontend Flow (Next.js)

### Route Groups:
- `(auth)/login`, `register`
- `(dashboard)/projects`, `/projects/[id]`

### State:
- **Auth**: Clerk provider; `getToken()` for API.
- **Data fetching**: React Query.
- **Local UI**: Zustand for selections and transient UI state.

### Screens:

#### 1) Project Generation
- Theme cards, Difficulty slider.
- Optional PDF uploader (shows "Added context" tag once uploaded).
- Generate button → POST `/projects/generate` → show loading progress steps.
- Results grid: 3 ProjectCards with select CTA; comparison modal optional.

#### 2) Project Detail
- Overview, phases timeline, requirements checklist, resources.
- "Start project" → creates a Project row (if not persisted yet).
- Progress tracker: slider or step buttons; PATCH progress.

#### 3) Projects List
- Shows user's projects; filter by status/difficulty.

## 7) Security
- JWT validation in FastAPI via JWKS.
- File validation: accept PDF only, limit size 10MB, virus scan optional (defer).
- Prompt safety: prepend minimal safety system message and content filters (OpenAI moderation optional MVP).

## 8) Observability
- **Logging**: structured logs (uvicorn + loguru), request IDs.
- **Metrics**: simple statsd or OpenTelemetry export later.
- **Frontend**: Sentry (browser) for errors; capture failed API interactions.

## 9) Rate Limiting and Caching
- Rate limit project generation per user (e.g., 5/min) via Redis (Upstash) or simple in-memory during MVP.
- Cache: short-lived cache of identical generate requests (hash of inputs) for 5 minutes.

## 10) Environment Variables
```bash
# Frontend (Next.js)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_API_URL=

# Backend (FastAPI)
OPENAI_API_KEY=
DATABASE_URL=
VECTOR_DB_URL=
PINECONE_API_KEY=
PINECONE_INDEX=
RUNTIME_ENV=development

# Optional
REDIS_URL=
SENTRY_DSN=
```

## 11) Example Sequences

### A) Generate Projects (without PDF)
1. User → Next.js: choose theme/difficulty
2. Next.js → FastAPI POST `/v1/projects/generate` (Bearer token)
3. FastAPI: validate JWT → gather minimal context → LLM → validate JSON → store generation → return candidates
4. Next.js: show 3 cards → user selects → create Project row (if needed) → navigate to detail.

### B) Generate with PDF (optional)
1. Next.js → POST `/v1/rag/ingest-pdf` (file)
2. FastAPI: extract text → split → embed → store → return namespace
3. Next.js → POST `/v1/projects/generate` with `courseNamespace`
4. Remainder as above.

### C) Update Progress
1. Next.js → PATCH `/v1/projects/{id}/progress` `{ progress, status? }`
2. FastAPI: auth → optimistic check on `updated_at` (optional) → persist → return updated project
3. Next.js: invalidate query and update UI.

## 12) Validation and Error Handling
- **400**: invalid input (theme/difficulty mismatch, file type/size).
- **401/403**: token missing/invalid.
- **429**: rate limit exceeded (surface retry-after).
- **500**: LLM or embedding failures—return friendly message with requestId for support.

## 13) Minimal Prompts

### System Prompt (Generation)
```
You are an expert curriculum designer. Produce 3 unique, challenging software projects following the JSON schema. Tailor to theme, difficulty, and preferences. Use concise, actionable specs and list concrete deliverables.
```

### User Prompt (Example)
```
Theme: Distributed Systems | Difficulty: Intermediate | Focus: Portfolio | Technologies: Go, gRPC, Postgres.
Context (optional): Top-5 retrieved chunks from the user's course materials.
```

## 14) JSON Schema (LLM Output)
```json
{
  "projects": [
    {
      "title": "string",
      "description": "string",
      "difficulty": "easy|intermediate|advanced",
      "category": "string",
      "estimatedTime": "string",
      "technicalComplexity": "number (1-10)",
      "innovationLevel": "number (1-10)",
      "skills": ["string"],
      "specifications": {
        "overview": "string",
        "phases": [
          {
            "name": "string",
            "objectives": ["string"],
            "deliverables": ["string"]
          }
        ],
        "requirements": {
          "tech": ["string"],
          "infra": ["string"]
        },
        "evaluation": {
          "criteria": ["string"]
        }
      }
    }
  ]
}
```

## 15) Deployment (MVP)
- **Web**: Vercel
- **API**: Fly.io/Render
- **DB**: Neon/Railway
- **Domains/Secrets**: set envs; add CORS to allow web origin.

## 16) Cut Scope for Speed
- No admin dashboard, no community, no analytics dashboards.
- RAG is optional; ship without if time-constrained.
- SSE/WebSocket not needed for MVP; standard HTTP is fine.

## 17) Checklist (MVP)
- [ ] Auth wired (Clerk/Auth0) with protected dashboard routes.
- [ ] DB + migrations for users/projects/project_generations.
- [ ] POST /projects/generate with LLM + validation + persistence.
- [ ] Projects list and detail views (cards + detail page).
- [ ] Progress update endpoint and UI control.
- [ ] Optional: /rag/ingest-pdf and top-k retrieval in generation.
- [ ] Basic rate limiting and error handling.
- [ ] Deploy web + API + DB; confirm end-to-end.
