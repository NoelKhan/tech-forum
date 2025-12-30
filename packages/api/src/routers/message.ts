import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';

export const messageRouter = router({
  // Get all conversations (grouped by sender/receiver)
  getConversations: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(50).optional().default(20),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      // Get messages where user is sender or receiver
      const messages = await ctx.prisma.directMessage.findMany({
        where: {
          OR: [
            { senderId: ctx.session.user.id },
            { receiverId: ctx.session.user.id },
          ],
        },
        orderBy: { createdAt: 'desc' },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            },
          },
          receiver: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            },
          },
        },
      });

      // Group by conversation partner
      const conversationMap = new Map();
      for (const message of messages) {
        const partnerId = message.senderId === ctx.session.user.id 
          ? message.receiverId 
          : message.senderId;
        const partner = message.senderId === ctx.session.user.id 
          ? message.receiver 
          : message.sender;

        if (!conversationMap.has(partnerId)) {
          conversationMap.set(partnerId, {
            partnerId,
            partner,
            lastMessage: message,
            unreadCount: 0,
          });
        }

        if (!message.isRead && message.receiverId === ctx.session.user.id) {
          const conv = conversationMap.get(partnerId);
          conv.unreadCount++;
        }
      }

      return {
        conversations: Array.from(conversationMap.values()).slice(0, input.limit),
      };
    }),

  // Get messages with a specific user
  getMessages: protectedProcedure
    .input(
      z.object({
        partnerId: z.string(),
        limit: z.number().min(1).max(100).optional().default(50),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const messages = await ctx.prisma.directMessage.findMany({
        where: {
          OR: [
            { senderId: ctx.session.user.id, receiverId: input.partnerId },
            { senderId: input.partnerId, receiverId: ctx.session.user.id },
          ],
        },
        take: input.limit + 1,
        cursor: input.cursor ? { id: input.cursor } : undefined,
        orderBy: { createdAt: 'asc' },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            },
          },
        },
      });

      let nextCursor: typeof input.cursor | undefined = undefined;
      if (messages.length > input.limit) {
        const nextItem = messages.pop();
        nextCursor = nextItem!.id;
      }

      return {
        messages,
        nextCursor,
      };
    }),

  // Send message
  send: protectedProcedure
    .input(
      z.object({
        receiverId: z.string(),
        content: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Check if user is blocked
      const block = await ctx.prisma.block.findFirst({
        where: {
          OR: [
            { blockerId: input.receiverId, blockedId: ctx.session.user.id },
            { blockerId: ctx.session.user.id, blockedId: input.receiverId },
          ],
        },
      });

      if (block) {
        throw new Error('Cannot send message to this user');
      }

      const message = await ctx.prisma.directMessage.create({
        data: {
          senderId: ctx.session.user.id,
          receiverId: input.receiverId,
          content: input.content,
        },
        include: {
          sender: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            },
          },
          receiver: {
            select: {
              id: true,
              username: true,
              name: true,
              image: true,
            },
          },
        },
      });

      // Create notification for receiver
      await ctx.prisma.notification.create({
        data: {
          userId: input.receiverId,
          type: 'MESSAGE',
          title: 'New Message',
          message: `${ctx.session.user.name || (ctx.session.user as any).username || 'Someone'} sent you a message`,
          link: `/messages`,
        },
      });

      return message;
    }),

  // Mark messages as read
  markAsRead: protectedProcedure
    .input(
      z.object({
        partnerId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.directMessage.updateMany({
        where: {
          senderId: input.partnerId,
          receiverId: ctx.session.user.id,
          isRead: false,
        },
        data: { isRead: true },
      });

      return { success: true };
    }),

  // Get unread message count
  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const count = await ctx.prisma.directMessage.count({
      where: {
        receiverId: ctx.session.user.id,
        isRead: false,
      },
    });

    return { count };
  }),

  // Delete message
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const message = await ctx.prisma.directMessage.findUnique({
        where: { id: input.id },
      });

      if (!message || message.senderId !== ctx.session.user.id) {
        throw new Error('Not authorized to delete this message');
      }

      await ctx.prisma.directMessage.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});
