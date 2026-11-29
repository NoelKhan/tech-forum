import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'gaming' },
      update: {},
      create: {
        name: 'Gaming',
        slug: 'gaming',
        description: 'Discuss all things gaming - PC, console, mobile, and more!',
        icon: '🎮',
        color: '#6366f1',
        order: 1,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'development' },
      update: {},
      create: {
        name: 'Development',
        slug: 'development',
        description: 'Programming, web dev, app dev, and software engineering',
        icon: '💻',
        color: '#10b981',
        order: 2,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'hardware' },
      update: {},
      create: {
        name: 'Hardware & Tinkering',
        slug: 'hardware',
        description: 'PC building, electronics, IoT, and DIY projects',
        icon: '🔧',
        color: '#f59e0b',
        order: 3,
      },
    }),
    prisma.category.upsert({
      where: { slug: 'general' },
      update: {},
      create: {
        name: 'General Discussion',
        slug: 'general',
        description: 'Off-topic discussions and community chat',
        icon: '💬',
        color: '#8b5cf6',
        order: 4,
      },
    }),
  ]);

  console.log(`✅ Created ${categories.length} categories`);

  // Create tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: 'javascript' },
      update: {},
      create: { name: 'JavaScript', slug: 'javascript', color: '#f7df1e' },
    }),
    prisma.tag.upsert({
      where: { slug: 'typescript' },
      update: {},
      create: { name: 'TypeScript', slug: 'typescript', color: '#3178c6' },
    }),
    prisma.tag.upsert({
      where: { slug: 'react' },
      update: {},
      create: { name: 'React', slug: 'react', color: '#61dafb' },
    }),
    prisma.tag.upsert({
      where: { slug: 'nextjs' },
      update: {},
      create: { name: 'Next.js', slug: 'nextjs', color: '#000000' },
    }),
    prisma.tag.upsert({
      where: { slug: 'pcbuild' },
      update: {},
      create: { name: 'PC Building', slug: 'pcbuild', color: '#ff6b6b' },
    }),
    prisma.tag.upsert({
      where: { slug: 'fps' },
      update: {},
      create: { name: 'FPS', slug: 'fps', color: '#ff6347' },
    }),
    prisma.tag.upsert({
      where: { slug: 'rpg' },
      update: {},
      create: { name: 'RPG', slug: 'rpg', color: '#9b59b6' },
    }),
  ]);

  console.log(`✅ Created ${tags.length} tags`);

  // Create achievements
  const achievements = await Promise.all([
    prisma.achievement.upsert({
      where: { slug: 'welcome' },
      update: {},
      create: {
        name: 'Welcome Aboard',
        slug: 'welcome',
        description: 'Joined the TechForum community',
        icon: '👋',
        points: 10,
        category: 'general',
      },
    }),
    prisma.achievement.upsert({
      where: { slug: 'first-post' },
      update: {},
      create: {
        name: 'First Post',
        slug: 'first-post',
        description: 'Created your first post',
        icon: '✍️',
        points: 25,
        category: 'contribution',
      },
    }),
    prisma.achievement.upsert({
      where: { slug: 'helpful' },
      update: {},
      create: {
        name: 'Helpful',
        slug: 'helpful',
        description: 'Received 10 upvotes',
        icon: '⭐',
        points: 50,
        category: 'reputation',
      },
    }),
    prisma.achievement.upsert({
      where: { slug: 'contributor' },
      update: {},
      create: {
        name: 'Active Contributor',
        slug: 'contributor',
        description: 'Created 50 posts',
        icon: '🔥',
        points: 100,
        category: 'contribution',
      },
    }),
  ]);

  console.log(`✅ Created ${achievements.length} achievements`);

  // Demo account for local use: demo@techforum.dev / techforum-demo
  await prisma.user.upsert({
    where: { email: 'demo@techforum.dev' },
    update: {},
    create: {
      email: 'demo@techforum.dev',
      username: 'demo',
      name: 'Demo User',
      // bcrypt hash of "techforum-demo"
      password: '$2b$10$5S8t/rEHdqkfoXRVSUW3YuLuIWBo1dyDF.zWj2S7YhtZmj0OKfmK.',
    },
  });
  console.log('✅ Demo account: demo@techforum.dev / techforum-demo');

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
