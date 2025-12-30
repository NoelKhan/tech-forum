'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar } from '@/components/ui/avatar';
import {
  MessageSquare,
  Send,
  Search,
  MoreVertical,
  Trash2,
  Archive,
  Plus,
  Check,
  CheckCheck,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

// Mock conversations data - would come from API
const mockConversations = [
  {
    id: '1',
    participant: {
      id: 'user1',
      username: 'gamer42',
      displayName: 'Gamer 42',
      avatar: null,
      online: true,
    },
    lastMessage: {
      content: "Hey, did you see the new GPU benchmarks I posted?",
      sentAt: new Date(Date.now() - 1000 * 60 * 5),
      isOwnMessage: false,
    },
    unreadCount: 2,
  },
  {
    id: '2',
    participant: {
      id: 'user2',
      username: 'devmaster',
      displayName: 'Dev Master',
      avatar: null,
      online: false,
    },
    lastMessage: {
      content: "Thanks for the code review!",
      sentAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      isOwnMessage: true,
    },
    unreadCount: 0,
  },
  {
    id: '3',
    participant: {
      id: 'user3',
      username: 'tinkerer99',
      displayName: 'Tinkerer 99',
      avatar: null,
      online: true,
    },
    lastMessage: {
      content: "I'll send you the circuit diagram tomorrow",
      sentAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      isOwnMessage: false,
    },
    unreadCount: 0,
  },
];

const mockMessages = [
  {
    id: 'm1',
    content: "Hey, did you see the new GPU benchmarks I posted?",
    sentAt: new Date(Date.now() - 1000 * 60 * 5),
    senderId: 'user1',
    read: true,
  },
  {
    id: 'm2',
    content: "The RTX 4090 results are insane!",
    sentAt: new Date(Date.now() - 1000 * 60 * 4),
    senderId: 'user1',
    read: true,
  },
  {
    id: 'm3',
    content: "Yeah I saw them! Those numbers are wild. The power consumption though...",
    sentAt: new Date(Date.now() - 1000 * 60 * 3),
    senderId: 'currentUser',
    read: true,
  },
  {
    id: 'm4',
    content: "True, you'd need a beefy PSU for sure",
    sentAt: new Date(Date.now() - 1000 * 60 * 2),
    senderId: 'user1',
    read: false,
  },
];

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(
    mockConversations[0].id
  );
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const currentConversation = mockConversations.find(
    (c) => c.id === selectedConversation
  );

  const filteredConversations = mockConversations.filter((c) =>
    c.participant.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.participant.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    // Would call API to send message
    console.log('Sending message:', newMessage);
    setNewMessage('');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Messages</h1>
        <Button>
          <Plus className="w-4 h-4 mr-2" />
          New Message
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="flex h-[600px]">
          {/* Conversations List */}
          <div className="w-80 border-r flex flex-col">
            {/* Search */}
            <div className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Conversations */}
            <div className="flex-1 overflow-y-auto">
              {filteredConversations.length === 0 ? (
                <div className="p-4 text-center text-muted-foreground">
                  No conversations found
                </div>
              ) : (
                filteredConversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`w-full p-4 flex items-start gap-3 hover:bg-muted/50 transition-colors text-left ${
                      selectedConversation === conversation.id ? 'bg-muted' : ''
                    }`}
                  >
                    <div className="relative">
                      <Avatar className="w-10 h-10">
                        <div className="w-full h-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-medium">
                          {conversation.participant.username[0].toUpperCase()}
                        </div>
                      </Avatar>
                      {conversation.participant.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium truncate">
                          {conversation.participant.displayName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(conversation.lastMessage.sentAt, {
                            addSuffix: false,
                          })}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {conversation.lastMessage.isOwnMessage && 'You: '}
                        {conversation.lastMessage.content}
                      </p>
                    </div>
                    {conversation.unreadCount > 0 && (
                      <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          {currentConversation ? (
            <div className="flex-1 flex flex-col">
              {/* Chat Header */}
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <div className="w-full h-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white font-medium">
                      {currentConversation.participant.username[0].toUpperCase()}
                    </div>
                  </Avatar>
                  <div>
                    <h2 className="font-semibold">
                      {currentConversation.participant.displayName}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      @{currentConversation.participant.username}
                      {currentConversation.participant.online && (
                        <span className="text-green-500 ml-2">● Online</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <Archive className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {mockMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.senderId === 'currentUser'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                        message.senderId === 'currentUser'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm">{message.content}</p>
                      <div
                        className={`flex items-center justify-end gap-1 mt-1 text-xs ${
                          message.senderId === 'currentUser'
                            ? 'text-primary-foreground/70'
                            : 'text-muted-foreground'
                        }`}
                      >
                        <span>
                          {formatDistanceToNow(message.sentAt, { addSuffix: true })}
                        </span>
                        {message.senderId === 'currentUser' && (
                          message.read ? (
                            <CheckCheck className="w-3 h-3" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <Button type="submit" size="icon" className="rounded-full">
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </form>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4" />
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
