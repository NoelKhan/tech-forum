// Pieces the routers share, so every response shapes users, tags and votes alike.

// Fields of another user that are safe to send to any client. Never include
// password, email or moderation details here.
export const publicUserSelect = {
  id: true,
  username: true,
  name: true,
  image: true,
  role: true,
} as const;

// ThreadTag is a join table: select the tag behind each row...
export const tagSelect = {
  select: { tag: { select: { id: true, name: true, slug: true } } },
} as const;

// ...and flatten it, so clients get `thread.tags` as [{ id, name, slug }].
// The explicit return type matters: a spread of the generic T would type `tags` as both shapes at once.
export const flattenTags = <T extends { tags: { tag: { id: string; name: string; slug: string } }[] }>(
  thread: T
): Omit<T, 'tags'> & { tags: T['tags'][number]['tag'][] } => ({
  ...thread,
  tags: thread.tags.map((t) => t.tag),
});

// Nested-create input linking a new or edited thread to existing tags.
export const tagLinks = (tagIds: string[]) => tagIds.map((tagId) => ({ tag: { connect: { id: tagId } } }));

// The API takes 'UP' | 'DOWN'; votes are stored as +1 / -1 so scores can be summed.
export const voteValue = (direction: 'UP' | 'DOWN') => (direction === 'UP' ? 1 : -1);
