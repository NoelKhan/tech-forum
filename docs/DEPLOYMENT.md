# Deployment Guide

This guide covers deploying TechForum to production environments.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL 14+ database
- Redis instance (optional but recommended)
- AWS S3 bucket or Cloudinary account
- Vercel account (for web deployment)
- EAS account (for mobile deployment)

## Environment Setup

### 1. Environment Variables

Create `.env.production` with the following:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/techforum?schema=public"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# OAuth Providers
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
DISCORD_CLIENT_ID="your-discord-client-id"
DISCORD_CLIENT_SECRET="your-discord-client-secret"

# Redis
REDIS_URL="redis://user:password@host:6379"

# File Storage
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_REGION="us-east-1"
AWS_S3_BUCKET="techforum-production"

# Real-time
PUSHER_APP_ID="your-pusher-app-id"
PUSHER_KEY="your-pusher-key"
PUSHER_SECRET="your-pusher-secret"
PUSHER_CLUSTER="us2"
NEXT_PUBLIC_PUSHER_KEY="your-pusher-key"
NEXT_PUBLIC_PUSHER_CLUSTER="us2"

# Email
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASSWORD="your-sendgrid-api-key"
EMAIL_FROM="noreply@yourdomain.com"

# Monitoring
SENTRY_DSN="your-sentry-dsn"
NEXT_PUBLIC_SENTRY_DSN="your-sentry-dsn"
```

## Web Application (Vercel)

### Option 1: Automatic Deployment

1. **Connect GitHub Repository**

   ```bash
   # Push code to GitHub
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/yourusername/techforum.git
   git push -u origin main
   ```

2. **Deploy on Vercel**

   - Visit [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Configure:
     - Framework Preset: Next.js
     - Root Directory: `apps/web`
     - Build Command: `cd ../.. && npx turbo run build --filter=web`
     - Output Directory: `.next`
   - Add environment variables from `.env.production`
   - Click "Deploy"

3. **Configure Database**

   ```bash
   # Run migrations
   npx prisma migrate deploy
   
   # Seed initial data
   npx prisma db seed
   ```

### Option 2: Manual Deployment

1. **Build the Application**

   ```bash
   npm install
   npm run build:web
   ```

2. **Deploy to Server**

   ```bash
   # Example: Deploy to DigitalOcean, AWS EC2, etc.
   rsync -avz apps/web/.next/ user@server:/var/www/techforum/
   ```

3. **Configure Nginx**

   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

4. **Start with PM2**

   ```bash
   pm2 start npm --name "techforum" -- start
   pm2 save
   pm2 startup
   ```

## Mobile Application (EAS)

### 1. Setup EAS

```bash
cd apps/mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Initialize EAS
eas build:configure
```

### 2. Configure Build

Update `eas.json`:

```json
{
  "build": {
    "production": {
      "env": {
        "EXPO_PUBLIC_API_URL": "https://yourdomain.com/api"
      },
      "android": {
        "buildType": "apk"
      },
      "ios": {
        "buildConfiguration": "Release"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./google-service-account.json",
        "track": "production"
      },
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCD123456"
      }
    }
  }
}
```

### 3. Build for Production

**iOS:**

```bash
eas build --platform ios --profile production
```

**Android:**

```bash
eas build --platform android --profile production
```

### 4. Submit to App Stores

**iOS (TestFlight):**

```bash
eas submit --platform ios
```

**Android (Google Play):**

```bash
eas submit --platform android
```

## Database Migration

### Production Migration Strategy

1. **Backup Database**

   ```bash
   pg_dump -h hostname -U username dbname > backup.sql
   ```

2. **Run Migrations**

   ```bash
   npx prisma migrate deploy
   ```

3. **Verify Migration**

   ```bash
   npx prisma studio
   ```

### Zero-Downtime Migration

For large tables, use these strategies:

1. **Additive Changes**: Add new columns with defaults
2. **Dual Writing**: Write to old and new schemas
3. **Gradual Migration**: Migrate data in batches
4. **Switch**: Update code to read from new schema
5. **Cleanup**: Remove old schema

## Redis Setup

### Managed Redis (Recommended)

- **Upstash**: Serverless Redis (free tier available)
- **Redis Cloud**: Managed by Redis Labs
- **AWS ElastiCache**: For AWS deployments

### Self-Hosted Redis

```bash
# Docker Compose
docker run -d \
  --name techforum-redis \
  -p 6379:6379 \
  redis:7-alpine
```

## File Storage Setup

### AWS S3

1. **Create S3 Bucket**

   ```bash
   aws s3 mb s3://techforum-production
   ```

2. **Configure CORS**

   ```json
   {
     "CORSRules": [{
       "AllowedOrigins": ["https://yourdomain.com"],
       "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
       "AllowedHeaders": ["*"],
       "MaxAgeSeconds": 3000
     }]
   }
   ```

3. **Create IAM User**

   - Attach policy: AmazonS3FullAccess
   - Generate access keys

### Cloudinary (Alternative)

1. Sign up at [cloudinary.com](https://cloudinary.com)
2. Get API credentials from dashboard
3. Add to environment variables

## Monitoring Setup

### Sentry

1. **Create Sentry Project**

   - Visit [sentry.io](https://sentry.io)
   - Create new project (Next.js)
   - Copy DSN

2. **Configure Sentry**

   ```bash
   npm install @sentry/nextjs
   npx @sentry/wizard -i nextjs
   ```

3. **Add to Environment**

   ```bash
   SENTRY_DSN="your-sentry-dsn"
   ```

### Vercel Analytics

Already included with Vercel deployment. View analytics in Vercel dashboard.

## SSL/TLS Certificate

### Vercel (Automatic)

SSL is automatically provisioned for custom domains.

### Manual (Let's Encrypt)

```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## Performance Optimization

### 1. Enable Caching

```javascript
// next.config.js
const nextConfig = {
  headers: async () => [
    {
      source: '/api/:path*',
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, s-maxage=10, stale-while-revalidate=59',
        },
      ],
    },
  ],
};
```

### 2. CDN Configuration

- Configure Vercel Edge Network (automatic)
- Or use Cloudflare CDN:
  - Add site to Cloudflare
  - Update nameservers
  - Enable caching rules

### 3. Database Connection Pooling

```typescript
// Prisma with connection pooling
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});
```

Use PgBouncer for production:

```bash
DATABASE_URL="postgresql://user:password@pgbouncer:6432/techforum"
```

## Backup Strategy

### Automated Database Backups

```bash
# Cron job for daily backups
0 2 * * * pg_dump -h hostname -U username dbname | gzip > /backups/techforum-$(date +\%Y\%m\%d).sql.gz
```

### Backup Retention

- Daily backups: Keep for 7 days
- Weekly backups: Keep for 4 weeks
- Monthly backups: Keep for 12 months

## Rollback Procedure

### Application Rollback

**Vercel:**

1. Go to Deployments
2. Find previous working deployment
3. Click "Promote to Production"

**Manual:**

```bash
git revert HEAD
git push
```

### Database Rollback

```bash
# Restore from backup
psql -h hostname -U username dbname < backup.sql

# Or use Prisma
npx prisma migrate resolve --rolled-back "migration_name"
```

## Health Checks

### API Health Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  const health = {
    status: 'healthy',
    database: await checkDatabase(),
    redis: await checkRedis(),
    timestamp: new Date().toISOString(),
  };
  
  return Response.json(health);
}
```

### Monitoring

```bash
# Setup monitoring with UptimeRobot or similar
curl https://yourdomain.com/api/health
```

## Troubleshooting

### Common Issues

1. **Build Fails**

   - Check Node version (must be 18+)
   - Clear `.next` and `node_modules`, reinstall

2. **Database Connection Issues**

   - Verify DATABASE_URL format
   - Check firewall rules
   - Ensure SSL is configured if required

3. **NextAuth Errors**

   - Verify NEXTAUTH_URL matches deployment URL
   - Check OAuth redirect URIs

4. **Mobile App Crashes**

   - Check EAS build logs
   - Verify API_URL is correct
   - Test on physical device

## Post-Deployment Checklist

- [ ] All environment variables configured
- [ ] Database migrations run successfully
- [ ] SSL certificate active
- [ ] DNS records updated
- [ ] Error monitoring active (Sentry)
- [ ] Analytics configured
- [ ] Backup system running
- [ ] Health checks passing
- [ ] Mobile app submitted to stores
- [ ] Documentation updated
- [ ] Team notified

## Support

For deployment issues:

- Check [Vercel Documentation](https://vercel.com/docs)
- Review [EAS Documentation](https://docs.expo.dev/eas/)
- Contact support: support@techforum.com
