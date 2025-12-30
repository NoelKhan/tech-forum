'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function NewThreadPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);

  const { data: categories } = trpc.category.getAll.useQuery();

  const createThreadMutation = trpc.thread.create.useMutation({
    onSuccess: (data: any) => {
      router.push(`/threads/${data.slug}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || !title.trim() || !content.trim() || !categoryId) return;

    createThreadMutation.mutate({
      title,
      content,
      categoryId,
      tagIds: tagIds.length > 0 ? tagIds : undefined,
    });
  };

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="p-12 text-center">
          <h1 className="text-2xl font-bold mb-4">Please sign in</h1>
          <p className="mb-6 text-muted-foreground">
            You need to be signed in to create a thread
          </p>
          <Link href="/auth/signin">
            <Button>Sign In</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <h1 className="text-4xl font-bold mb-8">Create New Thread</h1>

      <Card className="p-8">
        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's on your mind?"
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
              minLength={5}
              maxLength={200}
            />
            <p className="text-sm text-muted-foreground mt-1">
              {title.length}/200 characters
            </p>
          </div>

          {/* Category */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            >
              <option value="">Select a category</option>
              {categories?.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          {/* Content */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts, ideas, or questions..."
              className="w-full p-3 border rounded-lg min-h-[300px] focus:outline-none focus:ring-2 focus:ring-primary"
              required
              minLength={10}
              maxLength={50000}
            />
            <p className="text-sm text-muted-foreground mt-1">
              {content.length}/50,000 characters
            </p>
          </div>

          {/* Guidelines */}
          <div className="mb-6 p-4 bg-muted rounded-lg">
            <h3 className="font-semibold mb-2">Posting Guidelines</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Be respectful and constructive</li>
              <li>• Stay on topic</li>
              <li>• Search before posting to avoid duplicates</li>
              <li>• Use proper formatting and clear language</li>
              <li>• Add relevant tags to help others find your thread</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-4 justify-end">
            <Link href="/threads">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={
                createThreadMutation.isPending ||
                !title.trim() ||
                !content.trim() ||
                !categoryId
              }
            >
              {createThreadMutation.isPending ? 'Creating...' : 'Create Thread'}
            </Button>
          </div>

          {/* Error Message */}
          {createThreadMutation.isError && (
            <div className="mt-4 p-4 bg-red-100 text-red-700 rounded-lg">
              Failed to create thread. Please try again.
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}
