import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { router, publicProcedure, protectedProcedure } from '../trpc';
import { publicUserSelect, voteValue } from './shared';

export const commentRouter = router({
  /**
   * Get comments for a post
   */
  getByPost: publicProcedure
    .input(
      z.object({
        postId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const comments = await ctx.prisma.comment.findMany({
        where: { postId: input.postId },
        orderBy: { createdAt: 'asc' },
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
          _count: {
            select: {
              votes: true,
            },
          },
        },
      });

      return comments;
    }),

  /**
   * Create a comment
   */
  create: protectedProcedure
    .input(
      z.object({
        postId: z.string(),
        content: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const post = await ctx.prisma.post.findUnique({
        where: { id: input.postId },
        include: { thread: true },
      });

      if (!post) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Post not found',
        });
      }

      if (post.thread.isLocked) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This thread is locked',
        });
      }

      const comment = await ctx.prisma.comment.create({
        data: {
          content: input.content,
          postId: input.postId,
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

      return comment;
    }),

  /**
   * Update a comment
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        content: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const comment = await ctx.prisma.comment.findUnique({
        where: { id: input.id },
        include: { post: { include: { thread: true } } },
      });

      if (!comment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Comment not found',
        });
      }

      if (comment.authorId !== ctx.session.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only edit your own comments',
        });
      }

      if (comment.post.thread.isLocked) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'This thread is locked',
        });
      }

      const updatedComment = await ctx.prisma.comment.update({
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

      return updatedComment;
    }),

  /**
   * Delete a comment
   */
  delete: protectedProcedure
    .input(
      z.object({
        id: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const comment = await ctx.prisma.comment.findUnique({
        where: { id: input.id },
      });

      if (!comment) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Comment not found',
        });
      }

      const user = ctx.session.user as any;
      if (comment.authorId !== ctx.session.user.id && user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'You can only delete your own comments',
        });
      }

      await ctx.prisma.comment.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),

  /**
   * Vote on a comment
   */
  vote: protectedProcedure
    .input(
      z.object({
        commentId: z.string(),
        value: z.enum(['UP', 'DOWN']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const value = voteValue(input.value);
      const existingVote = await ctx.prisma.vote.findUnique({
        where: {
          userId_commentId: {
            userId: ctx.session.user.id,
            commentId: input.commentId,
          },
        },
      });

      if (existingVote) {
        if (existingVote.value === value) {
          await ctx.prisma.vote.delete({
            where: { id: existingVote.id },
          });
          return { success: true, action: 'removed' };
        } else {
          await ctx.prisma.vote.update({
            where: { id: existingVote.id },
            data: { value },
          });
          return { success: true, action: 'updated' };
        }
      } else {
        await ctx.prisma.vote.create({
          data: {
            userId: ctx.session.user.id,
            commentId: input.commentId,
            value,
          },
        });
        return { success: true, action: 'created' };
      }
    }),
});
