import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Post = {
  id: string;
  content: string;
  author: {
    username: string;
    displayName: string;
    reputation: number;
  };
  votes: number;
  userVote: 'up' | 'down' | null;
  createdAt: Date;
};

type ThreadDetail = {
  id: string;
  title: string;
  content: string;
  category: {
    name: string;
    color: string;
  };
  author: {
    username: string;
    displayName: string;
    reputation: number;
  };
  votes: number;
  userVote: 'up' | 'down' | null;
  bookmarked: boolean;
  viewCount: number;
  createdAt: Date;
  posts: Post[];
};

const mockThread: ThreadDetail = {
  id: '1',
  title: 'Best GPU for 4K gaming in 2024?',
  content:
    "I'm looking to upgrade my graphics card for 4K gaming. Currently have an RTX 3070 but want something that can handle modern games at 60+ FPS. What are your recommendations? Budget is around $800.",
  category: {
    name: 'Gaming',
    color: '#ef4444',
  },
  author: {
    username: 'gamer42',
    displayName: 'Gamer 42',
    reputation: 1234,
  },
  votes: 42,
  userVote: null,
  bookmarked: false,
  viewCount: 1523,
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
  posts: [
    {
      id: 'p1',
      content:
        "RTX 4080 is great for that budget. It can handle most games at 4K 60fps, and with DLSS 3 you can hit much higher frame rates.",
      author: {
        username: 'devmaster',
        displayName: 'Dev Master',
        reputation: 2567,
      },
      votes: 28,
      userVote: 'up',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20),
    },
    {
      id: 'p2',
      content:
        "Consider the RX 7900 XT as well. Similar performance, often cheaper, and great for productivity too.",
      author: {
        username: 'tinkerer99',
        displayName: 'Tinkerer 99',
        reputation: 890,
      },
      votes: 15,
      userVote: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18),
    },
    {
      id: 'p3',
      content:
        "Wait for the next gen if you can! Nvidia 50 series should be coming soon with much better efficiency.",
      author: {
        username: 'techpro',
        displayName: 'Tech Pro',
        reputation: 445,
      },
      votes: 8,
      userVote: null,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
    },
  ],
};

const formatTime = (date: Date): string => {
  const diff = Date.now() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
};

export default function ThreadDetailScreen() {
  const [thread, setThread] = React.useState(mockThread);
  const [replyText, setReplyText] = React.useState('');

  const handleVote = (direction: 'up' | 'down') => {
    setThread((prev) => ({
      ...prev,
      userVote: prev.userVote === direction ? null : direction,
      votes:
        prev.votes +
        (prev.userVote === direction
          ? direction === 'up'
            ? -1
            : 1
          : direction === 'up'
          ? prev.userVote === 'down'
            ? 2
            : 1
          : prev.userVote === 'up'
          ? -2
          : -1),
    }));
  };

  const toggleBookmark = () => {
    setThread((prev) => ({ ...prev, bookmarked: !prev.bookmarked }));
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <ScrollView style={styles.scrollView}>
        {/* Thread Header */}
        <View style={styles.threadHeader}>
          <View style={styles.categoryBadge}>
            <Text style={[styles.categoryText, { color: thread.category.color }]}>
              {thread.category.name}
            </Text>
          </View>
          <Text style={styles.threadTitle}>{thread.title}</Text>
          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              <Text style={styles.authorAvatarText}>
                {thread.author.displayName[0].toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.authorName}>{thread.author.displayName}</Text>
              <Text style={styles.authorMeta}>
                @{thread.author.username} • {thread.author.reputation} rep •{' '}
                {formatTime(thread.createdAt)}
              </Text>
            </View>
          </View>
          <Text style={styles.threadContent}>{thread.content}</Text>
          
          {/* Actions */}
          <View style={styles.actionsRow}>
            <View style={styles.voteContainer}>
              <TouchableOpacity
                onPress={() => handleVote('up')}
                style={[
                  styles.voteButton,
                  thread.userVote === 'up' && styles.voteButtonActive,
                ]}
              >
                <Ionicons
                  name="arrow-up"
                  size={20}
                  color={thread.userVote === 'up' ? '#22c55e' : '#666'}
                />
              </TouchableOpacity>
              <Text
                style={[
                  styles.voteCount,
                  thread.userVote === 'up' && styles.voteCountUp,
                  thread.userVote === 'down' && styles.voteCountDown,
                ]}
              >
                {thread.votes}
              </Text>
              <TouchableOpacity
                onPress={() => handleVote('down')}
                style={[
                  styles.voteButton,
                  thread.userVote === 'down' && styles.voteButtonActive,
                ]}
              >
                <Ionicons
                  name="arrow-down"
                  size={20}
                  color={thread.userVote === 'down' ? '#ef4444' : '#666'}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.statsContainer}>
              <Text style={styles.statText}>
                <Ionicons name="eye-outline" size={14} color="#666" />{' '}
                {thread.viewCount}
              </Text>
              <Text style={styles.statText}>
                <Ionicons name="chatbubble-outline" size={14} color="#666" />{' '}
                {thread.posts.length}
              </Text>
            </View>
            <TouchableOpacity onPress={toggleBookmark} style={styles.bookmarkButton}>
              <Ionicons
                name={thread.bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={thread.bookmarked ? '#3b82f6' : '#666'}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.shareButton}>
              <Ionicons name="share-outline" size={22} color="#666" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Replies */}
        <View style={styles.repliesSection}>
          <Text style={styles.repliesTitle}>
            {thread.posts.length} {thread.posts.length === 1 ? 'Reply' : 'Replies'}
          </Text>
          
          {thread.posts.map((post) => (
            <View key={post.id} style={styles.postCard}>
              <View style={styles.postHeader}>
                <View style={styles.postAuthorAvatar}>
                  <Text style={styles.postAuthorAvatarText}>
                    {post.author.displayName[0].toUpperCase()}
                  </Text>
                </View>
                <View style={styles.postAuthorInfo}>
                  <Text style={styles.postAuthorName}>{post.author.displayName}</Text>
                  <Text style={styles.postAuthorMeta}>
                    {post.author.reputation} rep • {formatTime(post.createdAt)}
                  </Text>
                </View>
              </View>
              <Text style={styles.postContent}>{post.content}</Text>
              <View style={styles.postActions}>
                <View style={styles.postVotes}>
                  <TouchableOpacity style={styles.postVoteButton}>
                    <Ionicons
                      name="arrow-up"
                      size={16}
                      color={post.userVote === 'up' ? '#22c55e' : '#666'}
                    />
                  </TouchableOpacity>
                  <Text
                    style={[
                      styles.postVoteCount,
                      post.userVote === 'up' && { color: '#22c55e' },
                    ]}
                  >
                    {post.votes}
                  </Text>
                  <TouchableOpacity style={styles.postVoteButton}>
                    <Ionicons
                      name="arrow-down"
                      size={16}
                      color={post.userVote === 'down' ? '#ef4444' : '#666'}
                    />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity style={styles.postReplyButton}>
                  <Ionicons name="chatbubble-outline" size={14} color="#666" />
                  <Text style={styles.postReplyText}>Reply</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Reply Input */}
      <View style={styles.replyInputContainer}>
        <TextInput
          style={styles.replyInput}
          value={replyText}
          onChangeText={setReplyText}
          placeholder="Write a reply..."
          placeholderTextColor="#999"
          multiline
        />
        <TouchableOpacity
          style={[styles.sendButton, !replyText.trim() && styles.sendButtonDisabled]}
          disabled={!replyText.trim()}
        >
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  threadHeader: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 12,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    marginBottom: 12,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
  },
  threadTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    lineHeight: 28,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  authorAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  authorMeta: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  threadContent: {
    fontSize: 15,
    color: '#444',
    lineHeight: 22,
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  voteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 4,
    marginRight: 16,
  },
  voteButton: {
    padding: 8,
  },
  voteButtonActive: {
    backgroundColor: 'transparent',
  },
  voteCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    minWidth: 30,
    textAlign: 'center',
  },
  voteCountUp: {
    color: '#22c55e',
  },
  voteCountDown: {
    color: '#ef4444',
  },
  statsContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 16,
  },
  statText: {
    fontSize: 12,
    color: '#666',
  },
  bookmarkButton: {
    padding: 8,
  },
  shareButton: {
    padding: 8,
  },
  repliesSection: {
    padding: 16,
  },
  repliesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  postAuthorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#a855f7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  postAuthorAvatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  postAuthorInfo: {
    flex: 1,
  },
  postAuthorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  postAuthorMeta: {
    fontSize: 11,
    color: '#999',
  },
  postContent: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
    marginBottom: 12,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  postVotes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postVoteButton: {
    padding: 4,
  },
  postVoteCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    minWidth: 24,
    textAlign: 'center',
  },
  postReplyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  postReplyText: {
    fontSize: 13,
    color: '#666',
  },
  replyInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  replyInput: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 14,
    marginRight: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#93c5fd',
  },
});
