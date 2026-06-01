#!/bin/bash
set -euo pipefail

echo "🚀 TechForum Setup Script"
echo "========================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop and try again."
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Start Docker services
echo "📦 Starting PostgreSQL and Redis..."
docker-compose up -d

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Docker services"
    exit 1
fi

echo "✅ Docker services started"
echo ""

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 5

# Install dependencies
echo "📚 Installing dependencies..."
echo ""

echo "Installing database package..."
cd packages/db && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install database dependencies"
    exit 1
fi
cd ../..

echo "Installing web app..."
cd apps/web && npm install --legacy-peer-deps
if [ $? -ne 0 ]; then
    echo "❌ Failed to install web dependencies"
    exit 1
fi
cd ../..

echo "Installing mobile app..."
cd apps/mobile && npm install --legacy-peer-deps
if [ $? -ne 0 ]; then
    echo "❌ Failed to install mobile dependencies"
    exit 1
fi
cd ../..

echo "Installing API package..."
cd packages/api && npm install
if [ $? -ne 0 ]; then
    echo "❌ Failed to install API dependencies"
    exit 1
fi
cd ../..

echo "✅ All dependencies installed"
echo ""

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Creating from .env.example..."
    cp .env.example .env
    echo "📝 Please edit .env file with your configuration"
fi

# Push database schema
echo "🗄️  Pushing database schema..."
cd packages/db
npx prisma db push --skip-generate
if [ $? -ne 0 ]; then
    echo "❌ Failed to push database schema"
    exit 1
fi

echo "✅ Database schema pushed"
echo ""

# Generate Prisma client
echo "🔧 Generating Prisma client..."
npx prisma generate
if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma client"
    exit 1
fi

echo "✅ Prisma client generated"
echo ""

# Seed database
echo "🌱 Seeding database..."
npm run db:seed
if [ $? -ne 0 ]; then
    echo "⚠️  Database seeding failed (this is optional)"
fi

cd ../..

echo ""
echo "🎉 Setup Complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Review and update .env file with your OAuth credentials"
echo "2. Start the development server:"
echo "   cd apps/web && npm run dev"
echo ""
echo "3. Or start the mobile app:"
echo "   cd apps/mobile && npm run dev"
echo ""
echo "Visit http://localhost:3000 for the web app"
echo ""
