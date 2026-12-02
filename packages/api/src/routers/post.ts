import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { publicUserSelect, voteValue } from './shared';

export const postRouter = router({
  /**
   * Get posts for a thread
   */
  getByThread: publicProcedure
    .input(
      z.object({
        threadId: z.string(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
        sort: z.enum(['recent', 'popular']).default('recent'),
      })
    )
    .query(async ({ ctx, input }) => {
      let orderBy: Prisma.PostOrderByWithRelationInput | Prisma.PostOrderByWithRelationInput[] = { createdAt: 'asc' };
      if (input.sort === 'popular') {
        orderBy = [{ votes: { _count: 'desc' } }, { createdAt: 'asc' }];
      }

      const posts = await ctx.prisma.post.findMany({
        where: { threadId: input.threadId },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        orderBy,
        include: {
          author: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
              role: true,
              reputation: true,
            },
          },
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (posts.length > input.limit) {
        const nextItem = posts.pop();
        nextCursor = nextItem!.id;
      }

      return {
        posts,
        nextCursor,
      };
    }),

  /**
   * Get post by ID
   */
  getById: publicProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.findUnique({
        where: { id: input.id },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
              role: true,
              reputation: true,
            },
          },
          thread: {
            select: {
              id: true,
              title: true,
              slug: true,
            },
          },
          _count: {
            select: {
              comments: true,
              votes: true,
            },
          },
        },
      });

      if (!post) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Post not found',
        });
      }

      return post;
    }),

  /**
   * Create a new post
   */
  create: protectedProcedure
    .input(
      z.object({
        threadId: z.string(),
        content: z.string().min(1).max(50000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if thread exists and is not locked
      const thread = await ctx.prisma.thread.findUnique({
        where: { id: input.threadId },
      });

      if (!thread) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Thread not found',
        });
      }

      if (thread.isLocked) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This thread is locked',
        });
      }

      const post = await ctx.prisma.post.create({
        data: {
          content: input.content,
          threadId: input.threadId,
          authorId: ctx.session.user.id,
        },
        include: {
          author: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
              role: true,
            },
          },
        },
      });

      // Update thread's lastActivityAt
      await ctx.prisma.thread.update({
        where: { id: input.threadId },
        data: { lastActivityAt: new Date() },
      });

      return post;
    }),

  /**
   * Update a post
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1).max(50000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.findUnique({
        where: { id: input.id },
        include: { thread: true },
      });

      if (!post) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Post not found',
        });
      }

      if (post.authorId !== ctx.session.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only edit your own posts',
        });
      }

      if (post.thread.isLocked) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This thread is locked',
        });
      }

      const updatedPost = await ctx.prisma.post.update({
        where: { id: input.id },
        data: {
          content: input.content,
          isEdited: true,
          editedAt: new Date(),
        },
        include: {
          author: { select: publicUserSelect },
        },
      });

      return updatedPost;
    }),

  /**
   * Delete a post
   */
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.findUnique({
        where: { id: input.id },
      });

      if (!post) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Post not found',
        });
      }

      const { user } = ctx.session;
      if (post.authorId !== ctx.session.user.id && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only delete your own posts',
        });
      }

      await ctx.prisma.post.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  /**
   * Vote on a post
   */
  vote: protectedProcedure
    .input(
      z.object({
        postId: z.string(),
        value: z.enum(['UP', 'DOWN']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const value = voteValue(input.value);
      const existingVote = await ctx.prisma.vote.findUnique({
        where: {
          userId_postId: {
            userId: ctx.session.user.id,
            postId: input.postId,
          },
        },
      });

      if (existingVote) {
        if (existingVote.value === value) {
          // Remove vote
          await ctx.prisma.vote.delete({
            where: { id: existingVote.id },
          });
          return { success: true, action: 'removed' };
        } else {
          // Update vote
          await ctx.prisma.vote.update({
            where: { id: existingVote.id },
            data: { value },
          });
          return { success: true, action: 'updated' };
        }
      } else {
        // Create new vote
        await ctx.prisma.vote.create({
          data: {
            userId: ctx.session.user.id,
            postId: input.postId,
            value,
          },
        });
        return { success: true, action: 'created' };
      }
    }),
});
