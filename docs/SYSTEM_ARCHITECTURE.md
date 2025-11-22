# System Architecture

## Overview

The Resource Management System is built using a modern, scalable architecture leveraging Next.js 16, Supabase (PostgreSQL + Auth), and a component-based UI design system.

## Technology Stack

### Frontend
- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **UI Components**: Radix UI + shadcn/ui
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Date Handling**: date-fns

### Backend
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **API**: Next.js Server Actions & Route Handlers
- **ORM**: Direct SQL via Supabase Client (no ORM)

### Infrastructure
- **Hosting**: Vercel (recommended)
- **Database**: Supabase Cloud
- **File Storage**: Supabase Storage (for future file uploads)

## System Components

### 1. Authentication Layer

\`\`\`
┌─────────────────────────────────────────┐
│         Authentication Flow             │
├─────────────────────────────────────────┤
│  1. User Registration (Sign Up)         │
│     ↓                                    │
│  2. Email Verification                   │
│     ↓                                    │
│  3. Profile Auto-Creation (Trigger)      │
│     ↓                                    │
│  4. Session Management (Middleware)      │
│     ↓                                    │
│  5. Protected Routes                     │
└─────────────────────────────────────────┘
\`\`\`

**Components**:
- `lib/supabase/client.ts`: Browser client for client-side auth
- `lib/supabase/server.ts`: Server client for SSR and API routes
- `middleware.ts`: Token refresh and route protection
- `app/auth/*`: Login, sign-up, verification pages

### 2. Database Schema

\`\`\`
auth.users (Supabase managed)
    ↓
profiles (public)
    ├── user_interests ──→ interests
    ├── event_registrations ──→ events
    └── workshop_registrations ──→ workshops

events
    └── event_interests ──→ interests

workshops
    └── workshop_interests ──→ interests

documents
    └── document_interests ──→ interests

contacts
    └── contact_interests ──→ interests

projects
    └── project_interests ──→ interests
\`\`\`

**Key Tables**:
- **profiles**: User information and roles
- **interests**: Categorization taxonomy
- **events/workshops**: Time-based resources
- **documents**: Reference materials
- **contacts**: Faculty and staff directory
- **projects**: Research and collaboration opportunities

### 3. Row Level Security (RLS)

All tables use PostgreSQL RLS for data access control:

\`\`\`sql
-- Students can view all resources
CREATE POLICY "view_all" ON events FOR SELECT USING (true);

-- Only admins can create/update/delete resources
CREATE POLICY "admin_modify" ON events 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Users can manage their own data
CREATE POLICY "own_data" ON user_interests
  FOR ALL USING (auth.uid() = user_id);
\`\`\`

### 4. Application Architecture

\`\`\`
┌──────────────────────────────────────────────┐
│              Browser/Client                  │
├──────────────────────────────────────────────┤
│  React Components (Client & Server)          │
│    ├── Pages (app/*/page.tsx)               │
│    ├── Components (components/*)             │
│    └── UI Primitives (components/ui/*)       │
├──────────────────────────────────────────────┤
│  Next.js App Router                          │
│    ├── Server Components (default)           │
│    ├── Client Components ('use client')      │
│    ├── Server Actions                        │
│    └── Route Handlers (app/api/*)           │
├──────────────────────────────────────────────┤
│  Middleware Layer                            │
│    ├── Auth Token Refresh                    │
│    ├── Session Validation                    │
│    └── Route Protection                      │
├──────────────────────────────────────────────┤
│  Supabase Client Layer                       │
│    ├── Browser Client (client.ts)           │
│    └── Server Client (server.ts)            │
├──────────────────────────────────────────────┤
│  Supabase Backend                            │
│    ├── PostgreSQL Database                   │
│    ├── Auth Service                          │
│    ├── Row Level Security                    │
│    └── Real-time Subscriptions (optional)    │
└──────────────────────────────────────────────┘
\`\`\`

### 5. Data Flow Patterns

#### Pattern A: Server-Side Rendering (SSR)

\`\`\`typescript
// app/dashboard/page.tsx
export default async function DashboardPage() {
  // Server Component - runs on server
  const supabase = await createClient(); // server client
  
  // Fetch data on server
  const { data: events } = await supabase
    .from('events')
    .select('*');
  
  // Render with data
  return <EventsList events={events} />;
}
\`\`\`

#### Pattern B: Client-Side Interactivity

\`\`\`typescript
// components/interests-manager.tsx
"use client"; // Client Component

export function InterestsManager() {
  const supabase = createClient(); // browser client
  const [data, setData] = useState([]);
  
  useEffect(() => {
    // Fetch data on client
    loadData();
  }, []);
  
  const handleUpdate = async () => {
    // Mutate data from client
    await supabase.from('user_interests').insert({...});
  };
  
  return <div>...</div>;
}
\`\`\`

#### Pattern C: Server Actions

\`\`\`typescript
// app/dashboard/page.tsx
export default async function Page() {
  const handleSignOut = async () => {
    "use server"; // Server Action
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/auth/login');
  };
  
  return <form action={handleSignOut}>...</form>;
}
\`\`\`

### 6. User Roles & Permissions

\`\`\`
┌─────────────┬──────────────────────────────────┐
│   Role      │   Permissions                    │
├─────────────┼──────────────────────────────────┤
│  Student    │  - View all resources            │
│             │  - Register for events/workshops │
│             │  - Manage own interests          │
│             │  - Update own profile            │
├─────────────┼──────────────────────────────────┤
│  Admin      │  - All student permissions       │
│             │  - Create/edit/delete resources  │
│             │  - Manage interests taxonomy     │
│             │  - View analytics (future)       │
└─────────────┴──────────────────────────────────┘
\`\`\`

### 7. Recommendation Engine

**Current Implementation**: Rule-based interest matching

\`\`\`typescript
// Sort algorithm
resources.sort((a, b) => {
  const aMatches = a.interests.some(
    interest => userInterests.includes(interest)
  );
  const bMatches = b.interests.some(
    interest => userInterests.includes(interest)
  );
  
  if (aMatches && !bMatches) return -1;
  if (!aMatches && bMatches) return 1;
  return 0;
});
\`\`\`

**Future Enhancement**: AI-powered recommendations (see AI_RECOMMENDATION_APPROACH.md)

### 8. Performance Optimizations

- **Server Components**: Default rendering mode reduces client-side JS
- **Caching**: Next.js automatic caching for static content
- **Database Indexing**: Indexes on foreign keys and frequently queried columns
- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js Image component for optimized images

### 9. Security Measures

1. **Authentication**: Supabase Auth with JWT tokens
2. **Authorization**: Row Level Security (RLS) policies
3. **CSRF Protection**: Built into Next.js Server Actions
4. **SQL Injection**: Prevented by Supabase parameterized queries
5. **XSS Protection**: React's automatic escaping
6. **HTTPS**: Enforced in production

### 10. Scalability Considerations

**Current Scale**: Handles 1,000-10,000 users efficiently

**Scaling Strategies**:
- **Database**: Connection pooling via Supabase
- **Caching**: Redis for session and recommendation caching
- **CDN**: Static assets served via Vercel Edge Network
- **Load Balancing**: Automatic via Vercel
- **Database Replication**: Read replicas for heavy queries

## Deployment Architecture

\`\`\`
┌─────────────────────────────────────────────┐
│           Internet                          │
└──────────────────┬──────────────────────────┘
                   │
    ┌──────────────▼──────────────┐
    │   Vercel Edge Network       │
    │   (CDN + Load Balancer)     │
    └──────────────┬──────────────┘
                   │
    ┌──────────────▼──────────────┐
    │   Next.js Application       │
    │   (Serverless Functions)    │
    └──────┬────────────┬──────────┘
           │            │
    ┌──────▼──────┐  ┌─▼──────────────┐
    │  Supabase   │  │  Vercel Blob   │
    │  (Database  │  │  (File Storage)│
    │   + Auth)   │  │  (Optional)    │
    └─────────────┘  └────────────────┘
\`\`\`

## File Structure

\`\`\`
resource-management-system/
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Landing page
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── sign-up/page.tsx
│   │   └── verify-email/page.tsx
│   ├── dashboard/page.tsx      # Student dashboard
│   └── admin/page.tsx          # Admin panel
├── components/
│   ├── ui/                     # shadcn components
│   ├── dashboard/              # Student features
│   └── admin/                  # Admin features
├── lib/
│   ├── supabase/
│   │   ├── client.ts          # Browser client
│   │   ├── server.ts          # Server client
│   │   └── middleware.ts       # Auth middleware
│   └── utils.ts               # Utility functions
├── scripts/
│   ├── 001_create_tables.sql
│   ├── 002_enable_rls.sql
│   ├── 003_create_profile_trigger.sql
│   └── 004_seed_data.sql
├── docs/
│   ├── AI_RECOMMENDATION_APPROACH.md
│   └── SYSTEM_ARCHITECTURE.md
├── middleware.ts              # Route protection
└── next.config.mjs           # Next.js config
\`\`\`

## Conclusion

The system architecture prioritizes security, scalability, and developer experience. By leveraging Next.js 16's App Router and Supabase's integrated backend services, we achieve a robust, production-ready application with minimal infrastructure overhead.
