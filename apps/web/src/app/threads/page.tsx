'use client';

import { useState } from 'react';
import Link from 'next/link';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, ThumbsUp, Eye, Plus } from 'lucide-react';

export default function ThreadsPage() {
  const [sort, setSort] = useState<'recent' | 'popular' | 'trending'>('recent');
  
  const { data, isLoading } = trpc.thread.getAll.useQuery({
    sort,
    limit: 20,
  });

  const threads = data?.threads ?? [];

  if (isLoading) {
    return (
      <div className="container py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">All Threads</h1>
          <p className="text-muted-foreground">Browse discussions from the community</p>
        </div>
        <Button asChild>
          <Link href="/threads/new">
            <Plus className="mr-2 h-4 w-4" />
            New Thread
          </Link>
        </Button>
      </div>

      {/* Sort Options */}
      <div className="flex gap-2 mb-6">
        {(['recent', 'popular', 'trending'] as const).map((option) => (
          <Button
            key={option}
            variant={sort === option ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSort(option)}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </Button>
        ))}
      </div>

      {/* Thread List */}
      <div className="space-y-4">
        {threads.length > 0 ? (
          threads.map((thread: any) => (
            <Card key={thread.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={thread.author?.image || undefined} />
                    <AvatarFallback>
                      {thread.author?.username?.slice(0, 2).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <Link href={`/threads/${thread.slug}`}>
                      <CardTitle className="text-lg hover:text-primary transition-colors line-clamp-2">
                        {thread.title}
                      </CardTitle>
                    </Link>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <span>{thread.author?.username}</span>
                      <span>•</span>
                      <span>{formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}</span>
                      {thread.category && (
                        <>
                          <span>•</span>
                          <Link 
                            href={`/categories/${thread.category.slug}`}
                            className="hover:text-primary"
                          >
                            {thread.category.name}
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground line-clamp-2 mb-4">
                  {thread.content?.slice(0, 200)}...
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{thread._count?.votes || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageSquare className="h-4 w-4" />
                    <span>{thread._count?.posts || 0}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    <span>{thread.viewCount || 0}</span>
                  </div>
                </div>
                {thread.tags && thread.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {thread.tags.map((tag: any) => (
                      <Badge key={tag.id} variant="secondary">
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">No threads found</p>
            <Button asChild>
              <Link href="/threads/new">Create the first thread</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}