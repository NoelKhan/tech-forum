import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { flattenTags, tagSelect } from './shared';

export const userRouter = router({
  /**
   * Get current user profile
   */
  me: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: ctx.session.user.id },
      include: {
        _count: {
          select: {
            threads: true,
            posts: true,
            comments: true,
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    const { password: _password, ...self } = user;
    return self;
  }),

  /**
   * Get user by ID or username
   */
  getById: publicProcedure
    .input(
      z.object({
        id: z.string().optional(),
        username: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      if (!input.id && !input.username) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Either id or username must be provided',
        });
      }

      const user = await ctx.prisma.user.findUnique({
        where: input.id ? { id: input.id } : { username: input.username },
        include: {
          _count: {
            select: {
              threads: true,
              posts: true,
              comments: true,
              followers: true,
              following: true,
            },
          },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'User not found',
        });
      }

      const { password: _password, email: _email, ...publicProfile } = user;
      return publicProfile;
    }),

  /**
   * Update user profile
   */
  update: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1).max(100).optional(),
        bio: z.string().max(500).optional(),
        avatar: z.string().url().optional(),
        website: z.string().url().optional(),
        location: z.string().max(100).optional(),
        theme: z.enum(['LIGHT', 'DARK', 'SYSTEM']).optional(),
        emailNotifications: z.boolean().optional(),
        pushNotifications: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const updatedUser = await ctx.prisma.user.update({
        where: { id: ctx.session.user.id },
        data: input,
      });

      return updatedUser;
    }),

  /**
   * Get user's threads
   */
  getThreads: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const threads = await ctx.prisma.thread.findMany({
        where: { authorId: input.userId },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        orderBy: { createdAt: 'desc' },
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
   * Get user's posts
   */
  getPosts: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        limit: z.number().min(1).max(100).default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const posts = await ctx.prisma.post.findMany({
        where: { authorId: input.userId },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        orderBy: { createdAt: 'desc' },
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
   * Follow a user
   */
  follow: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (input.userId === ctx.session.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You cannot follow yourself',
        });
      }

      const follow = await ctx.prisma.follow.create({
        data: {
          followerId: ctx.session.user.id,
          followingId: input.userId,
        },
      });

      return follow;
    }),

  /**
   * Unfollow a user
   */
  unfollow: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.follow.deleteMany({
        where: {
          followerId: ctx.session.user.id,
          followingId: input.userId,
        },
      });

      return { success: true };
    }),

  /**
   * Block a user
   */
  block: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      if (input.userId === ctx.session.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'You cannot block yourself',
        });
      }

      const block = await ctx.prisma.block.create({
        data: {
          blockerId: ctx.session.user.id,
          blockedId: input.userId,
        },
      });

      // Also remove any follow relationships
      await ctx.prisma.follow.deleteMany({
        where: {
          OR: [
            { followerId: ctx.session.user.id, followingId: input.userId },
            { followerId: input.userId, followingId: ctx.session.user.id },
          ],
        },
      });

      return block;
    }),

  /**
   * Unblock a user
   */
  unblock: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.block.deleteMany({
        where: {
          blockerId: ctx.session.user.id,
          blockedId: input.userId,
        },
      });

      return { success: true };
    }),
});
