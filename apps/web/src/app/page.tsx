import Link from 'next/link';
import { ArrowRight, TrendingUp, Users, MessageSquare, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { prisma } from '../../../../packages/db';

export const dynamic = 'force-dynamic';

async function getStats() {
  try {
    const [userCount, threadCount, postCount, categories] = await Promise.all([
      prisma.user.count(),
      prisma.thread.count(),
      prisma.post.count(),
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' },
        include: {
          _count: {
            select: { threads: true },
          },
        },
      }),
    ]);

    return { userCount, threadCount, postCount, categories };
  } catch (error) {
    console.error('Error fetching stats:', error);
    return { userCount: 0, threadCount: 0, postCount: 0, categories: [] };
  }
}

async function getRecentThreads() {
  try {
    return await prisma.thread.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { username: true, image: true },
        },
        category: {
          select: { name: true, slug: true, icon: true, color: true },
        },
        _count: {
          select: { posts: true },
        },
      },
    });
  } catch (error) {
    console.error('Error fetching recent threads:', error);
    return [];
  }
}

export default async function HomePage() {
  const { userCount, threadCount, postCount, categories } = await getStats();
  const recentThreads = await getRecentThreads();

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-background to-secondary/20 py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-4 text-center">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none">
                Welcome to <span className="text-primary">TechForum</span>
              </h1>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                The ultimate community for gamers, developers, and tinkerers. Share knowledge, connect, and grow
                together.
              </p>
            </div>
            <div className="flex gap-4">
              <Button size="lg" asChild>
                <Link href="/categories">
                  Browse Forums <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/signup">Join Community</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 sm:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{userCount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Active community members</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Discussions</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{threadCount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Topics to explore</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Posts</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{postCount.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Total contributions</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight">Explore Categories</h2>
            <p className="text-muted-foreground">Find the perfect place for your discussions</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link key={category.id} href={`/categories/${category.slug}`}>
                <Card className="h-full transition-colors hover:bg-accent">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{category.icon}</span>
                      <CardTitle className="text-xl">{category.name}</CardTitle>
                    </div>
                    <CardDescription className="line-clamp-2">{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {category._count.threads} {category._count.threads === 1 ? 'thread' : 'threads'}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Threads */}
      <section className="border-t bg-secondary/20 py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Recent Discussions</h2>
              <p className="text-muted-foreground">Latest topics from the community</p>
            </div>
            <Button variant="outline" asChild>
              <Link href="/threads">View All</Link>
            </Button>
          </div>
          <div className="space-y-4">
            {recentThreads.length > 0 ? (
              recentThreads.map((thread) => (
                <Card key={thread.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <Link href={`/threads/${thread.slug}`} className="hover:underline">
                          <CardTitle className="text-xl">{thread.title}</CardTitle>
                        </Link>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                            style={
                              thread.category.color
                                ? { backgroundColor: `${thread.category.color}20`, color: thread.category.color }
                                : undefined
                            }
                          >
                            <span>{thread.category.icon}</span>
                            {thread.category.name}
                          </span>
                          <span>•</span>
                          <span>by {thread.author.username}</span>
                          <span>•</span>
                          <span>{thread._count.posts} replies</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Sparkles className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-lg font-medium">No discussions yet</p>
                  <p className="text-sm text-muted-foreground">Be the first to start a conversation!</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-16">
        <div className="container px-4 md:px-6">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold tracking-tight">Why Join TechForum?</h2>
            <p className="text-muted-foreground">Everything you need in a modern community platform</p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>🎮 Gaming Hub</CardTitle>
                <CardDescription>
                  Discuss your favorite games, share strategies, find teammates, and stay updated on the latest releases
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>💻 Developer Community</CardTitle>
                <CardDescription>
                  Get help with code, share projects, learn new technologies, and collaborate with other developers
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>🔧 Hardware & DIY</CardTitle>
                <CardDescription>
                  Build PCs, tinker with electronics, share your projects, and get advice from experienced builders
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>⚡ Real-time Updates</CardTitle>
                <CardDescription>
                  Instant notifications for replies, mentions, and activity on your favorite threads
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>🏆 Reputation System</CardTitle>
                <CardDescription>
                  Earn reputation points, unlock achievements, and climb the leaderboards by contributing
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>🔒 Safe & Moderated</CardTitle>
                <CardDescription>
                  Active moderation team ensures a respectful, helpful, and spam-free community environment
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
