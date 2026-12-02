import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { flattenTags, publicUserSelect, tagLinks, tagSelect, voteValue } from './shared';

export const threadRouter = router({
  /**
   * Get all threads with pagination and filtering
   */
  getAll: publicProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
        categoryId: z.string().optional(),
        tagId: z.string().optional(),
        sort: z.enum(['recent', 'popular', 'trending']).default('recent'),
      })
    )
    .query(async ({ ctx, input }) => {
      const whereClause: Prisma.ThreadWhereInput = {
        isPinned: false,
        isLocked: false,
      };

      if (input.categoryId) {
        whereClause.categoryId = input.categoryId;
      }

      if (input.tagId) {
        whereClause.tags = {
          some: {
            tagId: input.tagId,
          },
        };
      }

      let orderBy: Prisma.ThreadOrderByWithRelationInput | Prisma.ThreadOrderByWithRelationInput[] = {
        createdAt: 'desc',
      };
      if (input.sort === 'popular') {
        orderBy = { views: 'desc' };
      } else if (input.sort === 'trending') {
        orderBy = [{ votes: { _count: 'desc' } }, { createdAt: 'desc' }];
      }

      const threads = await ctx.prisma.thread.findMany({
        where: whereClause,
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
            },
          },
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              color: true,
            },
          },
          tags: tagSelect,
          _count: {
            select: {
              posts: true,
              votes: true,
              bookmarks: true,
            },
          },
        },
      });

      let nextCursor: string | undefined = undefined;
      if (threads.length > input.limit) {
        const nextItem = threads.pop();
        nextCursor = nextItem!.id;
      }

      return {
        threads: threads.map(flattenTags),
        nextCursor,
      };
    }),

  /**
   * Get thread by ID or slug
   */
  getById: publicProcedure
    .input(
      z.object({
        id: z.string().optional(),
        slug: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!input.id && !input.slug) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Either id or slug must be provided',
        });
      }

      const thread = await ctx.prisma.thread.findUnique({
        where: input.id ? { id: input.id } : { slug: input.slug },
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
          category: {
            select: {
              id: true,
              name: true,
              slug: true,
              color: true,
              description: true,
            },
          },
          tags: tagSelect,
          _count: {
            select: {
              posts: true,
              votes: true,
              bookmarks: true,
            },
          },
        },
      });

      if (!thread) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Thread not found',
        });
      }

      // Increment view count
      await ctx.prisma.thread.update({
        where: { id: thread.id },
        data: { views: { increment: 1 } },
      });

      return flattenTags(thread);
    }),

  /**
   * Create a new thread
   */
  create: protectedProcedure
    .input(
      z.object({
        title: z.string().min(5).max(200),
        content: z.string().min(10).max(50000),
        categoryId: z.string(),
        tagIds: z.array(z.string()).max(5).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Generate slug from title
      const slug =
        input.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') +
        '-' +
        Math.random().toString(36).substring(2, 9);

      const thread = await ctx.prisma.thread.create({
        data: {
          title: input.title,
          content: input.content,
          slug,
          authorId: ctx.session.user.id,
          categoryId: input.categoryId,
          tags: input.tagIds ? { create: tagLinks(input.tagIds) } : undefined,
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
          category: true,
          tags: tagSelect,
        },
      });

      return flattenTags(thread);
    }),

  /**
   * Update a thread
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        title: z.string().min(5).max(200).optional(),
        content: z.string().min(10).max(50000).optional(),
        categoryId: z.string().optional(),
        tagIds: z.array(z.string()).max(5).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const thread = await ctx.prisma.thread.findUnique({
        where: { id: input.id },
      });

      if (!thread) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Thread not found',
        });
      }

      if (thread.authorId !== ctx.session.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only edit your own threads',
        });
      }

      const updatedThread = await ctx.prisma.thread.update({
        where: { id: input.id },
        data: {
          title: input.title,
          content: input.content,
          categoryId: input.categoryId,
          tags: input.tagIds ? { deleteMany: {}, create: tagLinks(input.tagIds) } : undefined,
          isEdited: true,
          editedAt: new Date(),
        },
        include: {
          author: { select: publicUserSelect },
          category: true,
          tags: tagSelect,
        },
      });

      return flattenTags(updatedThread);
    }),

  /**
   * Delete a thread
   */
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const thread = await ctx.prisma.thread.findUnique({
        where: { id: input.id },
      });

      if (!thread) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Thread not found',
        });
      }

      const { user } = ctx.session;
      if (thread.authorId !== ctx.session.user.id && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only delete your own threads',
        });
      }

      await ctx.prisma.thread.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  /**
   * Vote on a thread
   */
  vote: protectedProcedure
    .input(
      z.object({
        threadId: z.string(),
        value: z.enum(['UP', 'DOWN']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const value = voteValue(input.value);
      const existingVote = await ctx.prisma.vote.findUnique({
        where: {
          userId_threadId: {
            userId: ctx.session.user.id,
            threadId: input.threadId,
          },
        },
      });

      if (existingVote) {
        if (existingVote.value === value) {
          // Remove vote if clicking same button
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
            threadId: input.threadId,
            value,
          },
        });
        return { success: true, action: 'created' };
      }
    }),

  /**
   * Bookmark a thread
   */
  bookmark: protectedProcedure
    .input(
      z.object({
        threadId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const existingBookmark = await ctx.prisma.bookmark.findUnique({
        where: {
          userId_threadId: {
            userId: ctx.session.user.id,
            threadId: input.threadId,
          },
        },
      });

      if (existingBookmark) {
        await ctx.prisma.bookmark.delete({
          where: { id: existingBookmark.id },
        });
        return { success: true, action: 'removed' };
      } else {
        await ctx.prisma.bookmark.create({
          data: {
            userId: ctx.session.user.id,
            threadId: input.threadId,
          },
        });
        return { success: true, action: 'created' };
      }
    }),
});
