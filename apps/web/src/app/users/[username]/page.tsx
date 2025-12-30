'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MessageSquare, Calendar } from 'lucide-react';

export default function UserProfilePage() {
  const params = useParams();
  const username = params.username as string;

  const user = {
    username,
    name: username.charAt(0).toUpperCase() + username.slice(1),
    avatar: null,
    bio: 'Tech enthusiast and developer',
    joinedDate: new Date('2024-01-15'),
    stats: {
      threads: 24,
      replies: 156,
      likes: 342,
    },
    recentThreads: [
      { id: '1', title: 'Getting started with Next.js 14', category: 'Web Dev', replies: 12 },
      { id: '2', title: 'Best practices for TypeScript', category: 'Programming', replies: 8 },
    ],
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatar || undefined} />
              <AvatarFallback className="text-2xl">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-muted-foreground">@{user.username}</p>
              <p className="mt-2">{user.bio}</p>
              
              <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  Joined {user.joinedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold">{user.stats.threads}</div>
              <div className="text-sm text-muted-foreground">Threads</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{user.stats.replies}</div>
              <div className="text-sm text-muted-foreground">Replies</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{user.stats.likes}</div>
              <div className="text-sm text-muted-foreground">Likes</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="threads">
        <TabsList className="w-full">
          <TabsTrigger value="threads" className="flex-1">Threads</TabsTrigger>
          <TabsTrigger value="replies" className="flex-1">Replies</TabsTrigger>
          <TabsTrigger value="likes" className="flex-1">Likes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="threads" className="mt-4">
          <div className="space-y-4">
            {user.recentThreads.map((thread) => (
              <Card key={thread.id}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold hover:text-primary cursor-pointer">
                        {thread.title}
                      </h3>
                      <Badge variant="secondary" className="mt-1">
                        {thread.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MessageSquare className="h-4 w-4" />
                      <span>{thread.replies}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="replies" className="mt-4">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No replies yet
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="likes" className="mt-4">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No liked posts yet
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
