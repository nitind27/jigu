# ProERP - Advanced SaaS ERP System for Educational Institutions

## Project Structure Overview

```
proerp/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── (auth)/                   # Authentication routes
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── forgot-password/
│   │   ├── (dashboard)/              # Protected dashboard routes
│   │   │   ├── admin/                # Super Admin Dashboard
│   │   │   ├── institution/          # Institution Admin Dashboard
│   │   │   ├── faculty/              # Faculty Dashboard
│   │   │   ├── student/              # Student Dashboard
│   │   │   └── parent/               # Parent Dashboard
│   │   ├── api/                      # API Routes
│   │   │   ├── auth/
│   │   │   ├── students/
│   │   │   ├── faculty/
│   │   │   ├── attendance/
│   │   │   ├── exams/
│   │   │   ├── fees/
│   │   │   └── reports/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/                   # Reusable UI Components
│   │   ├── ui/                       # Base UI components
│   │   ├── forms/                    # Form components
│   │   ├── charts/                   # Chart components
│   │   ├── modals/                   # Modal components
│   │   └── layout/                   # Layout components
│   ├── lib/                          # Utility libraries
│   │   ├── auth.ts                   # Authentication utilities
│   │   ├── database.ts               # Database connection
│   │   ├── utils.ts                  # General utilities
│   │   ├── validations.ts            # Form validations
│   │   └── constants.ts              # Application constants
│   ├── hooks/                        # Custom React hooks
│   ├── store/                        # State management (Zustand)
│   ├── types/                        # TypeScript type definitions
│   └── middleware.ts                 # Next.js middleware
├── database/
│   ├── migrations/                   # Database migrations
│   ├── seeds/                        # Database seeders
│   └── schema.sql                    # Database schema
├── docs/                             # Documentation
│   ├── api/                          # API documentation
│   ├── deployment/                   # Deployment guides
│   └── user-manual/                  # User manuals
├── docker/                           # Docker configurations
├── scripts/                          # Build and deployment scripts
└── tests/                            # Test files
```

## Technology Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MySQL with Prisma ORM
- **Authentication**: NextAuth.js with JWT
- **State Management**: Zustand
- **UI Components**: Shadcn/ui
- **Charts**: Recharts
- **File Upload**: Uploadthing
- **Email**: Resend
- **Deployment**: Docker, Vercel/AWS

## Key Features

1. **Multi-Tenant SaaS Architecture**
2. **Role-Based Access Control (RBAC)**
3. **AI-Powered Features**
4. **Real-time Notifications**
5. **Comprehensive Reporting**
6. **Mobile Responsive Design**