import { PrismaClient } from '@prisma/client';
import { type inferAsyncReturnType } from '@trpc/server';
import { type CreateNextContextOptions } from '@trpc/server/adapters/next';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export interface Session {
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    image?: string | null;
    username?: string;
    role?: string;
  };
  expires: string;
}

export interface CreateContextOptions {
  session: Session | null;
}

/**
 * Create context for tRPC
 */
export const createTRPCContext = async (opts: CreateNextContextOptions & Partial<CreateContextOptions>) => {
  const { req, res } = opts;

  // The web app's API route passes the NextAuth session in.
  const session: Session | null = opts.session ?? null;

  return {
    session,
    prisma,
    req,
    res,
  };
};

export type Context = inferAsyncReturnType<typeof createTRPCContext>;
