# TechForum API Documentation

## Overview

TechForum uses tRPC for type-safe API communication. This document provides API reference for developers.

## Authentication

All protected endpoints require authentication via NextAuth.js session.

```typescript
// Check authentication in client
import { useSession } from 'next-auth/react';

const { data: session, status } = useSession();

if (status === 'authenticated') {
  // User is signed in
}
```

## Base URL

- **Development**: `http://localhost:3000/api/trpc`
- **Production**: `https://yourdomain.com/api/trpc`

## Error Handling

tRPC errors follow this structure:

```typescript
interface TRPCError {
  message: string;
  code: 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'BAD_REQUEST' | 'INTERNAL_SERVER_ERROR';
  data?: {
    code: string;
    httpStatus: number;
    path: string;
  };
}
```

## API Endpoints

### User Endpoints

#### Get User Profile

```typescript
trpc.user.getProfile.useQuery({ username: string });
```

**Response:**

```typescript
{
  id: string;
  username: string;
  email?: string;
  image?: string;
  bio?: string;
  reputation: number;
  createdAt: Date;
  _count: {
    threads: number;
    posts: number;
    followers: number;
  }
}
```

#### Update Profile

```typescript
trpc.user.updateProfile.useMutation();
```

**Input:**

```typescript
{
  bio?: string;
  location?: string;
  website?: string;
}
```

#### Follow User

```typescript
trpc.user.follow.useMutation();
```

**Input:**

```typescript
{
  userId: string;
}
```

### Category Endpoints

#### List Categories

```typescript
trpc.category.list.useQuery();
```

**Response:**

```typescript
Array<{
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  _count: {
    threads: number;
  }
}>
```

#### Get Category Details

```typescript
trpc.category.getBySlug.useQuery({ slug: string });
```

### Thread Endpoints

#### List Threads

```typescript
trpc.thread.list.useQuery({
  categoryId?: string;
  limit?: number; // default: 20, max: 100
  cursor?: string; // for pagination
  sortBy?: 'recent' | 'popular' | 'trending';
});
```

**Response:**

```typescript
{
  items: Array<{
    id: string;
    title: string;
    slug: string;
    content: string;
    views: number;
    isPinned: boolean;
    isLocked: boolean;
    createdAt: Date;
    author: {
      username: string;
      image: string;
    };
    category: {
      name: string;
      slug: string;
      color: string;
    };
    _count: {
      posts: number;
    }
  }>;
  nextCursor?: string;
}
```

#### Get Thread Details

```typescript
trpc.thread.getBySlug.useQuery({ slug: string });
```

**Response:**

```typescript
{
  id: string;
  title: string;
  content: string;
  views: number;
  isPinned: boolean;
  isLocked: boolean;
  createdAt: Date;
  updatedAt: Date;
  author: {
    username: string;
    image: string;
    reputation: number;
  };
  category: {
    name: string;
    slug: string;
  };
  tags: Array<{
    name: string;
    slug: string;
  }>;
  posts: Array<{
    id: string;
    content: string;
    createdAt: Date;
    author: {
      username: string;
      image: string;
    };
    _count: {
      votes: number;
      comments: number;
    }
  }>;
}
```

#### Create Thread

```typescript
trpc.thread.create.useMutation();
```

**Input:**

```typescript
{
  title: string; // min: 1, max: 200
  content: string; // min: 1
  categoryId: string;
  tags?: string[]; // max: 5
}
```

#### Update Thread

```typescript
trpc.thread.update.useMutation();
```

**Input:**

```typescript
{
  id: string;
  title?: string;
  content?: string;
  tags?: string[];
}
```

#### Delete Thread

```typescript
trpc.thread.delete.useMutation();
```

**Input:**

```typescript
{
  id: string;
}
```

### Post Endpoints

#### Create Post (Reply)

```typescript
trpc.post.create.useMutation();
```

**Input:**

```typescript
{
  threadId: string;
  content: string; // min: 1
}
```

#### Update Post

```typescript
trpc.post.update.useMutation();
```

**Input:**

```typescript
{
  id: string;
  content: string;
}
```

#### Delete Post

```typescript
trpc.post.delete.useMutation();
```

**Input:**

```typescript
{
  id: string;
}
```

### Comment Endpoints

#### Create Comment

```typescript
trpc.comment.create.useMutation();
```

**Input:**

```typescript
{
  postId: string;
  content: string;
  parentId?: string; // for nested comments
}
```

### Vote Endpoints

#### Vote on Post

```typescript
trpc.vote.create.useMutation();
```

**Input:**

```typescript
{
  postId: string;
  value: 1 | -1; // 1 = upvote, -1 = downvote
}
```

#### Remove Vote

```typescript
trpc.vote.delete.useMutation();
```

**Input:**

```typescript
{
  postId: string;
}
```

### Bookmark Endpoints

#### Toggle Bookmark

```typescript
trpc.bookmark.toggle.useMutation();
```

**Input:**

```typescript
{
  threadId: string;
}
```

#### List Bookmarks

```typescript
trpc.bookmark.list.useQuery();
```

### Notification Endpoints

#### Get Notifications

```typescript
trpc.notification.list.useQuery({
  limit?: number;
  unreadOnly?: boolean;
});
```

**Response:**

```typescript
Array<{
  id: string;
  type: 'REPLY' | 'MENTION' | 'UPVOTE' | 'FOLLOW' | 'MESSAGE' | 'SYSTEM';
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}>
```

#### Mark as Read

```typescript
trpc.notification.markAsRead.useMutation();
```

**Input:**

```typescript
{
  id: string;
}
```

#### Mark All as Read

```typescript
trpc.notification.markAllAsRead.useMutation();
```

### Search Endpoints

#### Search

```typescript
trpc.search.query.useQuery({
  query: string;
  type?: 'threads' | 'users' | 'all';
  limit?: number;
});
```

**Response:**

```typescript
{
  threads: Array<Thread>;
  users: Array<User>;
  posts: Array<Post>;
}
```

## Pagination

Use cursor-based pagination for large lists:

```typescript
const { data, fetchNextPage, hasNextPage } = trpc.thread.list.useInfiniteQuery(
  {
    limit: 20,
  },
  {
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  }
);
```

## Rate Limiting

- **Authenticated users**: 1000 requests per hour
- **Unauthenticated users**: 100 requests per hour

## WebSocket Events

Real-time updates via WebSocket:

### Subscribe to Thread

```typescript
// Client
import Pusher from 'pusher-js';

const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY, {
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
});

const channel = pusher.subscribe(`thread-${threadId}`);

channel.bind('new-post', (data) => {
  // Handle new post
});

channel.bind('post-updated', (data) => {
  // Handle post update
});
```

### Events

- `new-post`: New reply added to thread
- `post-updated`: Post edited
- `post-deleted`: Post removed
- `thread-locked`: Thread locked by moderator

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | User not authenticated |
| `FORBIDDEN` | 403 | User lacks permission |
| `NOT_FOUND` | 404 | Resource not found |
| `BAD_REQUEST` | 400 | Invalid input |
| `CONFLICT` | 409 | Resource conflict (e.g., duplicate) |
| `TOO_MANY_REQUESTS` | 429 | Rate limit exceeded |
| `INTERNAL_SERVER_ERROR` | 500 | Server error |

## Examples

### Creating a Thread

```typescript
import { trpc } from '@/lib/trpc';

function CreateThreadForm() {
  const createThread = trpc.thread.create.useMutation({
    onSuccess: (data) => {
      router.push(`/threads/${data.slug}`);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const onSubmit = (values: FormValues) => {
    createThread.mutate({
      title: values.title,
      content: values.content,
      categoryId: values.categoryId,
      tags: values.tags,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Form fields */}
    </form>
  );
}
```

### Infinite Scroll

```typescript
import { trpc } from '@/lib/trpc';

function ThreadList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = trpc.thread.list.useInfiniteQuery(
    { limit: 20 },
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  );

  return (
    <div>
      {data?.pages.map((page) =>
        page.items.map((thread) => (
          <ThreadCard key={thread.id} thread={thread} />
        ))
      )}
      
      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  );
}
```

### Optimistic Updates

```typescript
const utils = trpc.useContext();

const vote = trpc.vote.create.useMutation({
  onMutate: async (newVote) => {
    // Cancel outgoing fetches
    await utils.post.getById.cancel({ id: newVote.postId });

    // Snapshot previous value
    const previousPost = utils.post.getById.getData({ id: newVote.postId });

    // Optimistically update
    utils.post.getById.setData({ id: newVote.postId }, (old) => ({
      ...old,
      voteCount: (old?.voteCount ?? 0) + newVote.value,
    }));

    return { previousPost };
  },
  onError: (err, newVote, context) => {
    // Rollback on error
    utils.post.getById.setData({ id: newVote.postId }, context.previousPost);
  },
  onSettled: (newVote) => {
    // Refetch after success or error
    utils.post.getById.invalidate({ id: newVote.postId });
  },
});
```

## Testing API Endpoints

```typescript
// __tests__/api/thread.test.ts
import { describe, it, expect } from 'vitest';
import { appRouter } from '@/server/api/root';
import { createContext } from '@/server/api/trpc';

describe('Thread Router', () => {
  it('creates a thread', async () => {
    const ctx = await createContext({
      session: { user: { id: '1' } },
    });

    const caller = appRouter.createCaller(ctx);

    const thread = await caller.thread.create({
      title: 'Test Thread',
      content: 'Thread content',
      categoryId: 'category-1',
    });

    expect(thread.title).toBe('Test Thread');
  });
});
```

## Additional Resources

- [tRPC Documentation](https://trpc.io/docs)
- [React Query Documentation](https://tanstack.com/query/latest)
- [Zod Validation](https://zod.dev/)
