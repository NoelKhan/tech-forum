import { z } from 'zod';
import { router, publicProcedure, adminProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

export const categoryRouter = router({
  /**
   * Get all categories
   */
  getAll: publicProcedure.query(async ({ ctx }) => {
    const categories = await ctx.prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: {
            threads: true,
          },
        },
      },
    });

    return categories;
  }),

  /**
   * Get category by ID or slug
   */
  getById: publicProcedure
    .input(z.object({
      id: z.string().optional(),
      slug: z.string().optional(),
    }))
    .query(async ({ ctx, input }) => {
      if (!input.id && !input.slug) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Either id or slug must be provided',
        });
      }

      const category = await ctx.prisma.category.findUnique({
        where: input.id ? { id: input.id } : { slug: input.slug },
        include: {
          _count: {
            select: {
              threads: true,
            },
          },
        },
      });

      if (!category) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Category not found',
        });
      }

      return category;
    }),

  /**
   * Create a category (admin only)
   */
  create: adminProcedure
    .input(z.object({
      name: z.string().min(1).max(50),
      description: z.string().max(200).optional(),
      color: z.string().regex(/^#[0-9A-F]{6}$/i),
      icon: z.string().optional(),
      order: z.number().int().min(0).default(0),
    }))
    .mutation(async ({ ctx, input }) => {
      const slug = input.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const category = await ctx.prisma.category.create({
        data: {
          name: input.name,
          slug,
          description: input.description,
          color: input.color,
          icon: input.icon,
          order: input.order,
        },
      });

      return category;
    }),

  /**
   * Update a category (admin only)
   */
  update: adminProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().min(1).max(50).optional(),
      description: z.string().max(200).optional(),
      color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(),
      icon: z.string().optional(),
      order: z.number().int().min(0).optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const category = await ctx.prisma.category.update({
        where: { id: input.id },
        data: {
          name: input.name,
          description: input.description,
          color: input.color,
          icon: input.icon,
          order: input.order,
        },
      });

      return category;
    }),

  /**
   * Delete a category (admin only)
   */
  delete: adminProcedure
    .input(z.object({
      id: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.category.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});
