import { router } from './trpc';
import { userRouter } from './routers/user';
import { threadRouter } from './routers/thread';
import { postRouter } from './routers/post';
import { categoryRouter } from './routers/category';
import { commentRouter } from './routers/comment';
import { notificationRouter } from './routers/notification';
import { messageRouter } from './routers/message';

/**
 * Main application router
 * Combines all feature routers
 */
export const appRouter = router({
  user: userRouter,
  thread: threadRouter,
  post: postRouter,
  category: categoryRouter,
  comment: commentRouter,
  notification: notificationRouter,
  message: messageRouter,
});

// Export type definition of API
export type AppRouter = typeof appRouter;
