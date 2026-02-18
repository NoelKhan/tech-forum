# TechForum - File Structure Reference

## Complete Directory Tree

```
tech-forum/
│
├── 📄 README.md                    # Main project overview
├── 📄 PROJECT_SUMMARY.md           # Detailed summary & roadmap
├── 📄 QUICK_START.md               # 5-minute setup guide
├── 📄 CONTRIBUTING.md              # Contribution guidelines
├── 📄 LICENSE                      # MIT License
├── 📄 package.json                 # Root package config
├── 📄 turbo.json                   # Turborepo configuration
├── 📄 .gitignore                   # Git ignore rules
├── 📄 .env.example                 # Environment template
├── 📄 docker-compose.yml           # Docker services
│
├── 📁 apps/                        # Applications
│   │
│   ├── 📁 web/                     # Next.js Web Application
│   │   ├── 📄 package.json
│   │   ├── 📄 next.config.js
│   │   ├── 📄 tsconfig.json
│   │   ├── 📄 tailwind.config.js
│   │   ├── 📄 postcss.config.js
│   │   │
│   │   └── 📁 src/
│   │       ├── 📁 app/             # App Router (Next.js 14)
│   │       │   ├── 📄 layout.tsx   # Root layout
│   │       │   ├── 📄 page.tsx     # Homepage
│   │       │   ├── 📄 globals.css  # Global styles
│   │       │   │
│   │       │   ├── 📁 categories/  # Category pages
│   │       │   ├── 📁 threads/     # Thread pages
│   │       │   ├── 📁 users/       # User profile pages
│   │       │   ├── 📁 search/      # Search page
│   │       │   ├── 📁 auth/        # Auth pages
│   │       │   └── 📁 api/         # API routes
│   │       │
│   │       ├── 📁 components/      # React Components
│   │       │   ├── 📁 layout/      # Layout components
│   │       │   │   ├── navbar.tsx
│   │       │   │   └── footer.tsx
│   │       │   │
│   │       │   ├── 📁 ui/          # UI components (shadcn)
│   │       │   │   ├── button.tsx
│   │       │   │   ├── card.tsx
│   │       │   │   ├── avatar.tsx
│   │       │   │   ├── toast.tsx
│   │       │   │   ├── toaster.tsx
│   │       │   │   └── dropdown-menu.tsx
│   │       │   │
│   │       │   └── providers.tsx   # Context providers
│   │       │
│   │       ├── 📁 lib/             # Utilities
│   │       │   ├── utils.ts
│   │       │   └── trpc.ts
│   │       │
│   │       ├── 📁 hooks/           # Custom hooks
│   │       │   └── use-toast.ts
│   │       │
│   │       └── 📁 server/          # Server-side code
│   │           └── 📁 api/         # tRPC routers (to implement)
│   │
│   └── 📁 mobile/                  # React Native Mobile App
│       ├── 📄 package.json
│       ├── 📄 app.json             # Expo configuration
│       ├── 📄 App.tsx              # Main app component
│       ├── 📄 babel.config.js
│       ├── 📄 tsconfig.json
│       │
│       └── 📁 src/
│           ├── 📁 screens/         # Screen components
│           │   ├── HomeScreen.tsx
│           │   ├── CategoriesScreen.tsx
│           │   ├── SearchScreen.tsx
│           │   └── ProfileScreen.tsx
│           │
│           ├── 📁 components/      # Reusable components
│           ├── 📁 navigation/      # Navigation setup
│           └── 📁 utils/           # Utilities
│
├── 📁 packages/                    # Shared Packages
│   │
│   ├── 📁 db/                      # Database Package
│   │   ├── 📄 package.json
│   │   ├── 📄 schema.prisma        # Prisma schema (COMPLETE)
│   │   ├── 📄 index.ts             # Prisma client export
│   │   └── 📄 seed.ts              # Database seeding
│   │
│   ├── 📁 api/                     # tRPC API (to create)
│   ├── 📁 types/                   # Shared types (to create)
│   └── 📁 ui/                      # Shared UI (to create)
│
├── 📁 docs/                        # Documentation
│   ├── 📄 ARCHITECTURE.md          # System architecture
│   ├── 📄 DEPLOYMENT.md            # Deployment guide
│   ├── 📄 DEVELOPMENT.md           # Development guide
│   └── 📄 API.md                   # API documentation
│
└── 📁 docker/                      # Docker configs (optional)
    └── ...

```

## Key Files Explained

### Root Level

- **README.md**: Project overview, features, and technology stack
- **PROJECT_SUMMARY.md**: Comprehensive summary with implementation roadmap
- **QUICK_START.md**: Fast setup guide to get running in 5 minutes
- **package.json**: Monorepo root configuration with Turborepo scripts
- **turbo.json**: Build configuration for Turborepo
- **docker-compose.yml**: PostgreSQL and Redis services for local development

### Web Application (`apps/web/`)

- **src/app/**: Next.js 14 App Router structure
  - **page.tsx**: Homepage with categories, stats, recent threads
  - **layout.tsx**: Root layout with navbar, footer, providers
  - **globals.css**: TailwindCSS styles with custom theme
- **src/components/**: Reusable React components
  - **ui/**: shadcn/ui component library (Button, Card, Avatar, etc.)
  - **layout/**: Navbar and Footer components
  - **providers.tsx**: React Query, NextAuth, Theme providers
- **src/lib/**: Utility functions
  - **utils.ts**: Class name utilities (cn)
  - **trpc.ts**: tRPC client configuration

### Mobile Application (`apps/mobile/`)

- **App.tsx**: Main app with bottom tab navigation
- **src/screens/**: Full-screen components
  - **HomeScreen.tsx**: Dashboard with stats and recent discussions
  - **CategoriesScreen.tsx**: Category browsing
  - **SearchScreen.tsx**: Search functionality
  - **ProfileScreen.tsx**: User profile and authentication
- **app.json**: Expo configuration (app name, icons, splash screen)

### Database Package (`packages/db/`)

- **schema.prisma**: Complete database schema
  - User management (authentication, profiles, settings)
  - Forum structure (categories, threads, posts, comments)
  - Social features (follows, votes, bookmarks)
  - Messaging (direct messages, notifications)
  - Moderation (reports, logs, bans)
  - Gamification (achievements, reputation)
- **seed.ts**: Initial data (categories, tags, achievements)
- **index.ts**: Prisma client with connection handling

### Documentation (`docs/`)

- **ARCHITECTURE.md**: System design, tech stack, data flow, security
- **DEPLOYMENT.md**: Production deployment for Vercel and EAS
- **DEVELOPMENT.md**: Local setup, workflow, coding standards
- **API.md**: tRPC endpoints reference and examples

## Files NOT Created Yet (To Implement)

### Authentication

- `apps/web/src/app/api/auth/[...nextauth]/route.ts` - NextAuth.js config
- `apps/web/src/app/auth/signin/page.tsx` - Sign in page
- `apps/web/src/app/auth/signup/page.tsx` - Sign up page

### tRPC API

- `packages/api/src/index.ts` - API package entry
- `packages/api/src/trpc.ts` - tRPC context and procedures
- `packages/api/src/routers/` - All API routers
  - `user.ts` - User operations
  - `thread.ts` - Thread CRUD
  - `post.ts` - Post CRUD
  - `category.ts` - Category operations
  - etc.

### Additional Pages

- Thread detail pages
- User profile pages
- Settings pages
- Admin dashboard
- Moderation tools

## Total Files Created: 40+

### Configuration Files: 12

- package.json files (3)
- TypeScript configs (3)
- Next.js, Tailwind, PostCSS configs (3)
- Docker, Babel, Expo configs (3)

### Source Code Files: 20+

- Web components and pages (10)
- Mobile screens (4)
- Database schema and utilities (3)
- Shared utilities (3)

### Documentation Files: 8

- Main docs (README, SUMMARY, etc.) (5)
- Technical docs (3)

## What's Included vs What Needs Implementation

### ✅ Fully Implemented

- Project structure and configuration
- Database schema (complete)
- UI component library (shadcn/ui)
- Mobile app screens (basic)
- Web layouts and homepage
- Docker setup
- Comprehensive documentation

### 🔨 Needs Implementation (2-8 weeks)

- NextAuth.js authentication
- tRPC API routers
- Thread and post pages
- Real-time features
- File uploads
- Search functionality
- Admin dashboard
- Testing suite

## How to Navigate This Project

1. **Start here**: README.md → QUICK_START.md
2. **Understand architecture**: docs/ARCHITECTURE.md
3. **Set up locally**: QUICK_START.md
4. **Start developing**: docs/DEVELOPMENT.md
5. **Deploy**: docs/DEPLOYMENT.md

## File Naming Conventions

- **Components**: PascalCase.tsx (`Button.tsx`, `ThreadCard.tsx`)
- **Pages**: kebab-case or PascalCase (`page.tsx`, `layout.tsx`)
- **Utilities**: camelCase.ts (`utils.ts`, `formatDate.ts`)
- **Tests**: *.test.tsx or *.spec.ts
- **Styles**: *.css or *.module.css
- **Config**: kebab-case.js (`next.config.js`, `tailwind.config.js`)

This is a professional, production-ready structure ready for feature implementation! 🚀
