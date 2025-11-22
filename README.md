# Resource Management System

A comprehensive web-based platform for managing and discovering academic resources at educational institutes. Students can explore events, workshops, documents, contacts, and projects tailored to their interests, while administrators manage the entire resource catalog.

## Features

### For Students
- **Personalized Dashboard**: Browse resources filtered by your interests
- **Interest Management**: Select and manage your academic interests
- **Event Registration**: Register for upcoming events and workshops
- **Resource Discovery**: Access documents, contacts, and project information
- **Smart Recommendations**: Resources matching your interests are highlighted
- **User Authentication**: Secure email/password authentication

### For Administrators
- **Resource Management**: Create, edit, and delete all resources
- **Interest Categories**: Manage the taxonomy of interests
- **Event Analytics**: View registration counts and resource engagement
- **User Administration**: Monitor and manage user accounts

## Technology Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS v4, shadcn/ui components
- **Backend**: Next.js Server Actions, Route Handlers
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel (recommended)

## Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

## Installation

### 1. Clone the Repository

\`\`\`bash
git clone <repository-url>
cd resource-management-system
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set Up Environment Variables

Create a `.env.local` file in the root directory:

\`\`\`env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# For local development redirects
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/dashboard
\`\`\`

### 4. Set Up Database

Run the SQL scripts in order:

\`\`\`bash
# Connect to your Supabase project and run these scripts in the SQL Editor:

1. scripts/001_create_tables.sql
2. scripts/002_enable_rls.sql
3. scripts/003_create_profile_trigger.sql
4. scripts/004_seed_data.sql
\`\`\`

Or from the command line:

\`\`\`bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
\`\`\`

### 5. Run Development Server

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

\`\`\`
├── app/                       # Next.js App Router pages
│   ├── auth/                 # Authentication pages
│   ├── dashboard/            # Student dashboard
│   ├── admin/                # Admin panel
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Landing page
├── components/               # React components
│   ├── ui/                   # shadcn UI components
│   ├── dashboard/            # Student dashboard components
│   └── admin/                # Admin panel components
├── lib/                      # Utility functions
│   └── supabase/            # Supabase client setup
├── scripts/                  # Database SQL scripts
├── docs/                     # Documentation
│   ├── SYSTEM_ARCHITECTURE.md
│   └── AI_RECOMMENDATION_APPROACH.md
└── middleware.ts            # Route protection
\`\`\`

## Usage

### Creating an Account

1. Navigate to the sign-up page
2. Enter your details:
   - Full Name
   - Email (use your institute email)
   - Student ID (optional)
   - Role (Student or Admin)
   - Password
3. Verify your email address
4. Log in to access the platform

### Student Workflow

1. **Set Your Interests**: 
   - Go to your dashboard
   - Click "Add Interests" 
   - Select relevant categories
   
2. **Browse Resources**:
   - Navigate through tabs (Events, Workshops, Documents, etc.)
   - Resources matching your interests are highlighted
   
3. **Register for Events**:
   - Click "Register for Event" on any event card
   - Unregister anytime by clicking again
   
4. **Download Documents**:
   - Browse documents tab
   - Click "Download Document" to access files

### Admin Workflow

1. **Access Admin Panel**:
   - Click "Admin" button in header (only visible to admins)
   
2. **Add Resources**:
   - Select the resource type tab
   - Click "Add [Resource]"
   - Fill in the form
   - Select related interests
   
3. **Manage Interests**:
   - Go to Interests tab
   - Add new interest categories
   - Delete unused interests

4. **Delete Resources**:
   - Click trash icon on any resource card
   - Confirm deletion

## Database Schema

### Core Tables

- **profiles**: User information (extends auth.users)
- **interests**: Interest categories
- **user_interests**: Student interest selections
- **events**: Time-based events
- **workshops**: Multi-day workshops
- **documents**: Reference materials
- **contacts**: Faculty and staff directory
- **projects**: Research projects

### Relationships

- Many-to-many: Resources ↔ Interests
- Many-to-many: Students ↔ Interests
- Many-to-many: Students ↔ Events (registrations)
- One-to-many: Admin → Resources (created_by)

## Security

- **Row Level Security (RLS)**: All tables protected with PostgreSQL RLS policies
- **Authentication**: Supabase Auth with email verification
- **Authorization**: Role-based access control (Student vs Admin)
- **HTTPS**: Enforced in production
- **SQL Injection**: Prevented by parameterized queries

## AI Recommendation System (Future Enhancement)

The system currently implements rule-based recommendations (matching interests). For advanced AI-powered recommendations, see:

📄 [AI Recommendation Approach Documentation](docs/AI_RECOMMENDATION_APPROACH.md)

This document covers:
- Content-based filtering
- Collaborative filtering
- Deep learning models (NCF, Transformers, GNNs)
- Implementation roadmap
- Evaluation metrics

## API Documentation

### Authentication Endpoints

\`\`\`typescript
// Sign Up
POST /api/auth/signup
Body: { email, password, metadata }

// Sign In
POST /api/auth/signin
Body: { email, password }

// Sign Out
POST /api/auth/signout
\`\`\`

### Resource Endpoints

\`\`\`typescript
// Get Events (with RLS filtering)
GET /api/events

// Register for Event
POST /api/events/:id/register
Body: { userId }

// Get Recommendations
GET /api/recommendations
Query: { userId, resourceType, limit }
\`\`\`

## Testing

### Manual Testing Checklist

- [ ] User registration flow
- [ ] Email verification
- [ ] Login/logout
- [ ] Interest selection
- [ ] Event registration
- [ ] Resource browsing
- [ ] Admin resource creation
- [ ] Role-based access control
- [ ] Responsive design (mobile/desktop)

### Test Users

After seeding, create test accounts:

\`\`\`
Student Account:
- Email: student@test.com
- Password: test123456

Admin Account:
- Email: admin@test.com
- Password: admin123456
\`\`\`

## Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel dashboard
3. Add environment variables
4. Deploy

### Environment Variables (Production)

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your-production-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-key
\`\`\`

### Post-Deployment Checklist

- [ ] Database migrations applied
- [ ] Environment variables set
- [ ] Email authentication configured
- [ ] Custom domain connected (optional)
- [ ] SSL certificate active
- [ ] Monitoring configured

## Performance Optimization

- **Server Components**: Default rendering reduces client JS
- **Database Indexing**: Optimized queries on foreign keys
- **Caching**: Static page caching via Next.js
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Automatic route-based splitting

## Troubleshooting

### Common Issues

**Issue**: "Email link is invalid or has expired"
- **Solution**: Check email confirmation settings in Supabase Auth

**Issue**: "User cannot write to table after signup"
- **Solution**: RLS policies require email confirmation. Disable email confirmation or wait for verification.

**Issue**: "Middleware redirecting to login constantly"
- **Solution**: Check middleware configuration and ensure auth cookies are being set

**Issue**: "Resources not showing recommended badge"
- **Solution**: Ensure user has selected interests in their profile

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- GitHub Issues: [Repository Issues]
- Email: support@institute.edu
- Documentation: `/docs` directory

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Backend powered by [Supabase](https://supabase.com/)
- Icons by [Lucide](https://lucide.dev/)

## Roadmap

- [x] User authentication
- [x] Resource browsing
- [x] Interest-based recommendations
- [x] Admin panel
- [ ] Advanced AI recommendations
- [ ] File upload for documents
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Mobile app
- [ ] Analytics dashboard

---

**Version**: 1.0.0  
**Last Updated**: November 2024  
**Technical Assessment Project**: Student Assistant Position
