// Re-export tRPC utilities for the web app
// These are local definitions to avoid module resolution issues

import { PrismaClient } from '@prisma/client';
import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { ZodError } from 'zod';
import { type NextApiRequest, type NextApiResponse } from 'next';

// Prisma client
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Session type
export interface Session {
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    username?: string;
    role?: string;
  };
  expires: string;
}

// Context
export interface CreateContextOptions {
  session: Session | null;
}

export const createTRPCContext = async (opts: Partial<CreateContextOptions> = {}) => {
  return {
    session: opts.session ?? null,
    prisma,
  };
};

export type Context = Awaited<ReturnType<typeof createTRPCContext>>;

// Initialize tRPC
const t = initTRPC.context<Context>().create({
  transformer: superjson,
  errorFormatter({ shape, error }) {
    return {
      ...shape,
      data: {
        ...shape.data,
        zodError:
          error.cause instanceof ZodError ? error.cause.flatten() : null,
      },
    };
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session || !ctx.session.user) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      ...ctx,
      session: ctx.session,
    },
  });
});

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  const user = ctx.session.user;
  if (user.role !== 'ADMIN' && user.role !== 'MODERATOR') {
    throw new TRPCError({ code: 'FORBIDDEN' });
  }
  return next({ ctx });
});
