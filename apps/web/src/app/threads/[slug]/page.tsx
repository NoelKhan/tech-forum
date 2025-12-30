'use client';

import { use } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import {
  ArrowBigUp,
  ArrowBigDown,
  Bookmark,
  Share2,
  MessageSquare,
  Eye,
  Calendar,
  Edit,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface ThreadPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function ThreadPage({ params }: ThreadPageProps) {
  const { slug } = use(params);
  const { data: session } = useSession();
  const [postContent, setPostContent] = useState('');

  const utils = trpc.useContext();

  const { data: thread, isLoading } = trpc.thread.getById.useQuery({
    slug,
  });

  const postsQuery = trpc.post.getByThread.useQuery(
    {
      threadId: thread?.id || '',
      limit: 20,
    }
  );

  const posts = thread?.id ? (postsQuery.data?.posts ?? []) : [];

  const voteMutation = trpc.thread.vote.useMutation({
    onSuccess: () => {
      utils.thread.getById.invalidate({ slug });
    },
  });

  const bookmarkMutation = trpc.thread.bookmark.useMutation({
    onSuccess: () => {
      utils.thread.getById.invalidate({ slug });
    },
  });

  const createPostMutation = trpc.post.create.useMutation({
    onSuccess: () => {
      setPostContent('');
      utils.post.getByThread.invalidate({ threadId: thread?.id });
    },
  });

  const handleVote = (value: 'UP' | 'DOWN') => {
    if (!session || !thread) return;
    voteMutation.mutate({ threadId: thread.id, value });
  };

  const handleBookmark = () => {
    if (!session || !thread) return;
    bookmarkMutation.mutate({ threadId: thread.id });
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !thread || !postContent.trim()) return;
    createPostMutation.mutate({
      threadId: thread.id,
      content: postContent,
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">Loading thread...</div>
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card className="p-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Thread not found</h1>
          <Link href="/threads">
            <Button>Back to Threads</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 mb-6 text-sm">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <span>/</span>
        <Link
          href={`/categories/${thread.category.slug}`}
          className="hover:text-primary"
          style={{ color: thread.category.color }}
        >
          {thread.category.name}
        </Link>
        <span>/</span>
        <span className="text-muted-foreground">{thread.title}</span>
      </div>

      {/* Thread Card */}
      <Card className="p-8 mb-6">
        <div className="flex gap-4">
          {/* Vote Section */}
          <div className="flex flex-col items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVote('UP')}
              disabled={!session}
            >
              <ArrowBigUp className="w-6 h-6" />
            </Button>
            <span className="font-bold text-lg">{thread._count.votes}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVote('DOWN')}
              disabled={!session}
            >
              <ArrowBigDown className="w-6 h-6" />
            </Button>
          </div>

          <div className="flex-1">
            {/* Title */}
            <h1 className="text-3xl font-bold mb-4">{thread.title}</h1>

            {/* Meta */}
            <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
              <Link
                href={`/users/${thread.author.username}`}
                className="flex items-center gap-2 hover:text-primary"
              >
                <Avatar
                  className="w-6 h-6"
                />
                <span>{thread.author.name || thread.author.username}</span>
              </Link>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(thread.createdAt).toLocaleDateString()}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                <span>{thread.views} views</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                <span>{thread._count.posts} replies</span>
              </div>
            </div>

            {/* Content */}
            <div className="prose max-w-none mb-6">{thread.content}</div>

            {/* Tags */}
            {thread.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {thread.tags.map((tag: any) => (
                  <Link
                    key={tag.id}
                    href={`/threads?tag=${tag.slug}`}
                    className="px-3 py-1 text-sm rounded-full bg-secondary hover:bg-secondary/80 transition-colors"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleBookmark}
                disabled={!session}
              >
                <Bookmark className="w-4 h-4 mr-2" />
                Bookmark
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              {session?.user.id === thread.author.id && (
                <>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Reply Form */}
      {session ? (
        <Card className="p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Post a Reply</h3>
          <form onSubmit={handleSubmitPost}>
            <textarea
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Write your reply..."
              className="w-full p-4 border rounded-lg min-h-[120px] focus:outline-none focus:ring-2 focus:ring-primary"
              required
            />
            <div className="flex justify-end mt-4">
              <Button type="submit" disabled={createPostMutation.isPending}>
                {createPostMutation.isPending ? 'Posting...' : 'Post Reply'}
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card className="p-6 mb-6 text-center">
          <p className="mb-4">Please sign in to post a reply</p>
          <Link href="/auth/signin">
            <Button>Sign In</Button>
          </Link>
        </Card>
      )}

      {/* Posts */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold mb-4">
          {thread._count.posts} {thread._count.posts === 1 ? 'Reply' : 'Replies'}
        </h2>
        {posts.map((post: any) => (
          <Card key={post.id} className="p-6">
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-2">
                <Link href={`/users/${post.author.username}`}>
                  <Avatar className="w-10 h-10" />
                </Link>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Link
                    href={`/users/${post.author.username}`}
                    className="font-semibold hover:text-primary"
                  >
                    {post.author.name || post.author.username}
                  </Link>
                  <span className="text-sm text-muted-foreground">
                    {new Date(post.createdAt).toLocaleString()}
                  </span>
                  {post.isEdited && (
                    <span className="text-xs text-muted-foreground">(edited)</span>
                  )}
                </div>
                <div className="prose max-w-none">{post.content}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Load More Posts */}
      {posts.length >= 20 && (
        <div className="text-center mt-6">
          <Button variant="outline">
            Load More Replies
          </Button>
        </div>
      )}
    </div>
  );
}
