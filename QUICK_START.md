# 🚀 Quick Start Guide

Get TechForum running in 5 minutes!

## Prerequisites Check

```bash
node --version  # Should be 18+
npm --version   # Should be 9+
docker --version # Optional but recommended
```

## Installation

### 1. Clone & Install

```bash
git clone https://github.com/NoelKhan/tech-forum.git
cd tech-forum
npm install
```

### 2. Start Services

```bash
# With Docker (recommended)
docker-compose up -d

# Without Docker - install PostgreSQL and Redis separately
# Then update .env with your connection strings
```

### 3. Configure Environment

```bash
cp packages/db/.env.example packages/db/.env
cp apps/web/.env.example apps/web/.env.local

# Minimum required (already set in the examples):
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/techforum"
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"
```

### 4. Setup Database

```bash
cd packages/db
npm run db:generate
npm run db:push
npm run db:seed
cd ../..
```

### 5. Start Development

```bash
# Start everything
npm run dev

# Or start specific apps
npm run dev:web    # Web only (http://localhost:3000)
npm run dev:mobile # Mobile only (scan QR with Expo Go)
```

## That's It! 🎉

- **Web**: http://localhost:3000
- **Mobile**: Scan QR code with Expo Go app
- **Database GUI**: `npm run db:studio` (http://localhost:5555)

## Common Commands

```bash
# Development
npm run dev              # Start all apps
npm run build            # Build for production
npm run lint             # Lint code
npm run format           # Format code

# Database
npm run db:studio        # Open Prisma Studio
npm run db:migrate       # Create migration
npm run db:push          # Push schema changes
npm run db:seed          # Seed database

# Docker
docker-compose up -d     # Start services
docker-compose down      # Stop services
docker-compose logs -f   # View logs
```

## Project Structure

```
tech-forum/
├── apps/
│   ├── web/           # Next.js web app
│   └── mobile/        # React Native app
├── packages/
│   └── db/            # Database & Prisma
├── docs/              # Documentation
└── docker-compose.yml # Docker config
```

## Next Steps

1. **Read the docs**: Check `/docs` folder
2. **Explore the code**: Start with `apps/web/src/app/page.tsx`
3. **Run the database GUI**: `npm run db:studio`
4. **Check the mobile app**: Open Expo Go and scan QR

## Need Help?

- 📖 [Architecture](./docs/ARCHITECTURE.md)
- 🚀 [Deployment](./docs/DEPLOYMENT.md)
- 💻 [Development Guide](./docs/DEVELOPMENT.md)
- 📡 [API Reference](./docs/API.md)

## Troubleshooting

**Port 3000 in use?**

```bash
lsof -i :3000
kill -9 <PID>
```

**Database connection error?**

```bash
docker-compose up -d postgres
# Then update .env with correct DATABASE_URL
```

**Module not found?**

```bash
rm -rf node_modules package-lock.json
npm install
```

**Prisma client error?**

```bash
cd packages/db
npm run db:generate
```

## What You Get

✅ Modern forum with web + mobile apps  
✅ User authentication ready  
✅ Database schema complete  
✅ Type-safe APIs (tRPC)  
✅ Beautiful UI (TailwindCSS + shadcn/ui)  
✅ Docker setup  
✅ Comprehensive docs  
✅ Production-ready architecture

**Now start building!** 🎉
