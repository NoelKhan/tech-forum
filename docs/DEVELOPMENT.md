# Development Guide

## Getting Started

### Prerequisites

Ensure you have the following installed:

- **Node.js** 18.x or higher
- **npm** 9.x or higher
- **PostgreSQL** 14.x or higher
- **Redis** 7.x or higher (optional but recommended)
- **Git**
- **Docker & Docker Compose** (optional, for easier setup)

### Quick Start with Docker (Recommended)

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/techforum.git
   cd techforum
   ```

2. **Start services with Docker Compose**

   ```bash
   docker-compose up -d
   ```

   This starts PostgreSQL and Redis.

3. **Install dependencies**

   ```bash
   npm install
   ```

4. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Initialize database**

   ```bash
   npm run db:push
   npm run db:seed
   ```

6. **Start development servers**

   ```bash
   # Start all apps (web + mobile)
   npm run dev

   # Or start individually:
   npm run dev:web    # Web only
   npm run dev:mobile # Mobile only
   ```

7. **Access the application**

   - Web: http://localhost:3000
   - Mobile: Scan QR code with Expo Go app

### Manual Setup (Without Docker)

1. **Install PostgreSQL**

   ```bash
   # macOS
   brew install postgresql@14
   brew services start postgresql@14

   # Ubuntu/Debian
   sudo apt-get install postgresql-14
   sudo systemctl start postgresql
   ```

2. **Create database**

   ```bash
   createdb techforum
   ```

3. **Install Redis** (optional)

   ```bash
   # macOS
   brew install redis
   brew services start redis

   # Ubuntu/Debian
   sudo apt-get install redis-server
   sudo systemctl start redis
   ```

4. **Continue with steps 1, 3-7 from Docker setup**

## Project Structure

```
tech-forum/
├── apps/
│   ├── web/              # Next.js web application
│   │   ├── src/
│   │   │   ├── app/      # App router pages
│   │   │   ├── components/
│   │   │   ├── lib/      # Utilities
│   │   │   └── server/   # Server-side code
│   │   ├── public/       # Static assets
│   │   └── package.json
│   │
│   └── mobile/           # React Native mobile app
│       ├── src/
│       │   ├── screens/
│       │   ├── components/
│       │   └── utils/
│       ├── App.tsx
│       └── package.json
│
├── packages/
│   ├── db/               # Prisma schema & client
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── index.ts
│   │
│   ├── api/              # tRPC routers (future)
│   ├── types/            # Shared TypeScript types
│   └── ui/               # Shared UI components
│
├── docs/                 # Documentation
├── docker/               # Docker configurations
├── .env.example          # Environment template
├── docker-compose.yml
├── package.json          # Root package.json
└── turbo.json           # Turborepo config
```

## Development Workflow

### Running the Application

```bash
# Start all applications
npm run dev

# Start specific app
npm run dev:web
npm run dev:mobile

# Build for production
npm run build

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```

### Database Management

```bash
# Generate Prisma client
cd packages/db
npm run db:generate

# Create a migration
npm run db:migrate

# Push schema changes (dev only)
npm run db:push

# Seed database
npm run db:seed

# Open Prisma Studio (database GUI)
npm run db:studio
```

### Working with tRPC

tRPC provides end-to-end type safety. Here's how to add a new API endpoint:

1. **Create a router** (when implemented)

   ```typescript
   // packages/api/src/routers/thread.ts
   import { z } from 'zod';
   import { router, publicProcedure } from '../trpc';

   export const threadRouter = router({
     list: publicProcedure
       .input(
         z.object({
           categoryId: z.string().optional(),
           limit: z.number().min(1).max(100).default(10),
         })
       )
       .query(async ({ ctx, input }) => {
         return ctx.prisma.thread.findMany({
           where: input.categoryId ? { categoryId: input.categoryId } : {},
           take: input.limit,
           include: {
             author: true,
             category: true,
           },
         });
       }),

     create: publicProcedure
       .input(
         z.object({
           title: z.string().min(1).max(200),
           content: z.string().min(1),
           categoryId: z.string(),
         })
       )
       .mutation(async ({ ctx, input }) => {
         return ctx.prisma.thread.create({
           data: input,
         });
       }),
   });
   ```

2. **Use in client**

   ```typescript
   // Client component
   'use client';
   import { trpc } from '@/lib/trpc';

   export function ThreadList() {
     const { data, isLoading } = trpc.thread.list.useQuery({
       limit: 20,
     });

     if (isLoading) return <div>Loading...</div>;

     return (
       <div>
         {data?.map(thread => (
           <div key={thread.id}>{thread.title}</div>
         ))}
       </div>
     );
   }
   ```

### Creating New Components

#### Web Component (shadcn/ui style)

```typescript
// apps/web/src/components/ui/badge.tsx
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        outline: 'border border-input bg-background',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
```

#### Mobile Component

```typescript
// apps/mobile/src/components/ThreadCard.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface ThreadCardProps {
  title: string;
  author: string;
  category: string;
  replyCount: number;
  onPress?: () => void;
}

export function ThreadCard({ title, author, category, replyCount, onPress }: ThreadCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.category}>{category}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.meta}>
        by {author} • {replyCount} replies
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
  },
  category: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
    marginBottom: 6,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    color: '#666',
  },
});
```

### Adding New Pages

#### Next.js Page (App Router)

```typescript
// apps/web/src/app/categories/[slug]/page.tsx
import { prisma } from '@techforum/db';
import { notFound } from 'next/navigation';

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
  });

  if (!category) return {};

  return {
    title: `${category.name} - TechForum`,
    description: category.description,
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
    include: {
      threads: {
        take: 20,
        include: {
          author: true,
        },
      },
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <div>
      <h1>{category.name}</h1>
      {/* Render threads */}
    </div>
  );
}
```

#### React Native Screen

```typescript
// apps/mobile/src/screens/ThreadDetailScreen.tsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';

export default function ThreadDetailScreen() {
  const route = useRoute();
  const { threadId } = route.params;

  // Fetch thread data
  // const { data } = useQuery(...);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Thread Title</Text>
      {/* Render posts */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 15,
  },
});
```

## Testing

### Unit Tests

```typescript
// apps/web/src/lib/__tests__/utils.test.ts
import { describe, it, expect } from 'vitest';
import { cn } from '../utils';

describe('cn utility', () => {
  it('merges class names correctly', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz');
  });
});
```

### Component Tests

```typescript
// apps/web/src/components/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { Button } from '../ui/button';

describe('Button', () => {
  it('renders children correctly', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('applies variant styles', () => {
    render(<Button variant="destructive">Delete</Button>);
    const button = screen.getByText('Delete');
    expect(button).toHaveClass('bg-destructive');
  });
});
```

### E2E Tests

```typescript
// apps/web/e2e/thread-creation.spec.ts
import { test, expect } from '@playwright/test';

test('user can create a thread', async ({ page }) => {
  await page.goto('/');
  await page.click('text=Sign In');

  // Sign in flow
  await page.fill('[name="email"]', 'test@example.com');
  await page.fill('[name="password"]', 'password');
  await page.click('button[type="submit"]');

  // Create thread
  await page.click('text=New Discussion');
  await page.fill('[name="title"]', 'My Test Thread');
  await page.fill('[name="content"]', 'Thread content');
  await page.click('button:has-text("Post")');

  await expect(page.locator('h1')).toContainText('My Test Thread');
});
```

## Code Style & Standards

### TypeScript

- Use explicit types for function parameters and returns
- Avoid `any` type
- Use interfaces for object shapes
- Prefer `const` over `let`

### React

- Use functional components
- Prefer hooks over class components
- Keep components small and focused
- Extract reusable logic into custom hooks

### Naming Conventions

- **Components**: PascalCase (`ThreadCard.tsx`)
- **Utilities**: camelCase (`formatDate.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_UPLOAD_SIZE`)
- **Database models**: PascalCase (`User`, `Thread`)

### File Organization

```
component-name/
├── index.ts              # Public exports
├── ComponentName.tsx     # Main component
├── ComponentName.test.tsx # Tests
├── ComponentName.stories.tsx # Storybook (optional)
└── types.ts              # Component-specific types
```

## Git Workflow

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Production hotfixes

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: add user profile page
fix: resolve thread creation bug
docs: update deployment guide
style: format code with prettier
refactor: restructure auth logic
test: add tests for thread router
chore: update dependencies
```

### Pull Request Process

1. Create feature branch
2. Make changes and commit
3. Push to remote
4. Open PR with description
5. Wait for CI checks
6. Request review
7. Address feedback
8. Merge after approval

## Debugging

### Web Application

1. **Browser DevTools**: Use Chrome/Firefox DevTools
2. **VS Code Debugger**:

   ```json
   // .vscode/launch.json
   {
     "type": "node",
     "request": "launch",
     "name": "Next.js: debug server-side",
     "runtimeExecutable": "npm",
     "runtimeArgs": ["run", "dev"],
     "port": 9229
   }
   ```

3. **React DevTools**: Install browser extension

### Mobile Application

1. **React Native Debugger**: Download from GitHub
2. **Expo DevTools**: Built into Expo
3. **Flipper**: Advanced debugging tool

### Database Queries

```typescript
// Enable query logging
const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});
```

## Common Issues

### Port Already in Use

```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Database Connection Error

```bash
# Check PostgreSQL is running
brew services list  # macOS
systemctl status postgresql  # Linux

# Verify DATABASE_URL in .env
echo $DATABASE_URL
```

### Prisma Client Not Generated

```bash
cd packages/db
npm run db:generate
```

### Module Not Found

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Performance Tips

1. **Use React Query** for server state
2. **Memoize expensive computations** with `useMemo`
3. **Lazy load components** with `React.lazy()`
4. **Optimize images** with `next/image`
5. **Use Server Components** when possible
6. **Implement pagination** for large lists
7. **Add database indexes** for frequently queried columns

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Native Docs](https://reactnative.dev/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [tRPC Docs](https://trpc.io/docs)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)

## Getting Help

- Create an issue on GitHub
- Join our Discord community
- Check documentation in `/docs`
- Ask in team chat

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.
