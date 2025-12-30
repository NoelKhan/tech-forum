import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '@/server/api/root';
import { prisma } from '@/server/api/trpc';
import { TRPCError } from '@trpc/server';

const handler = (req: Request) =>
    fetchRequestHandler({
        endpoint: '/api/trpc',
        req,
        router: appRouter,
        createContext: async () => {
            return {
                session: null,
                prisma,
                req: undefined as any,
                res: undefined as any,
            };
        },
        onError:
            process.env.NODE_ENV === 'development'
                ? ({ path, error }: { path: string | undefined; error: TRPCError }) => {
                    console.error(
                        `❌ tRPC failed on ${path ?? '<no-path>'}:`,
                        error.message
                    );
                }
                : undefined,
    });

export { handler as GET, handler as POST };