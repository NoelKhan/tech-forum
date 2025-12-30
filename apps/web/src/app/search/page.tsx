'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from 'date-fns';
import { Search, MessageSquare, Folder, User } from 'lucide-react';

type SearchType = 'all' | 'threads' | 'categories' | 'users';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchType, setSearchType] = useState<SearchType>('all');
  const [searchInput, setSearchInput] = useState(query);

  // Fetch threads
  const threadsQuery = trpc.thread.getAll.useQuery(
    { limit: 10 }
  );

  // Fetch categories
  const categoriesQuery = trpc.category.getAll.useQuery(undefined);

  const threads = threadsQuery.data?.threads ?? [];
  const categories = categoriesQuery.data ?? [];

  // Filter results based on search query
  const filteredThreads = threads.filter((thread: any) =>
    thread.title?.toLowerCase().includes(query.toLowerCase()) ||
    thread.content?.toLowerCase().includes(query.toLowerCase())
  );

  const filteredCategories = categories.filter((category: any) =>
    category.name?.toLowerCase().includes(query.toLowerCase()) ||
    category.description?.toLowerCase().includes(query.toLowerCase())
  );

  const isLoading = threadsQuery.isLoading || categoriesQuery.isLoading;

  return (
    <div className="container py-8">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Search</h1>
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = `/search?q=${encodeURIComponent(searchInput)}`;
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search threads, categories, users..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <Button type="submit">Search</Button>
        </form>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'threads', 'categories', 'users'] as const).map((type) => (
          <Button
            key={type}
            variant={searchType === type ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSearchType(type)}
          >
            {type === 'threads' && <MessageSquare className="mr-2 h-4 w-4" />}
            {type === 'categories' && <Folder className="mr-2 h-4 w-4" />}
            {type === 'users' && <User className="mr-2 h-4 w-4" />}
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Button>
        ))}
      </div>

      {query && (
        <p className="text-muted-foreground mb-6">
          Showing results for "{query}"
        </p>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center min-h-[200px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Threads Results */}
          {(searchType === 'all' || searchType === 'threads') && filteredThreads.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Threads ({filteredThreads.length})
              </h2>
              <div className="space-y-3">
                {filteredThreads.map((thread: any) => (
                  <Card key={thread.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <Link href={`/threads/${thread.slug}`}>
                        <CardTitle className="text-lg hover:text-primary transition-colors">
                          {thread.title}
                        </CardTitle>
                      </Link>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span>by {thread.author?.username}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(thread.createdAt), { addSuffix: true })}</span>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground line-clamp-2">
                        {thread.content?.slice(0, 150)}...
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Categories Results */}
          {(searchType === 'all' || searchType === 'categories') && filteredCategories.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Folder className="h-5 w-5" />
                Categories ({filteredCategories.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCategories.map((category: any) => (
                  <Link key={category.id} href={`/categories/${category.slug}`}>
                    <Card className="h-full hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{category.icon}</span>
                          <CardTitle className="text-lg">{category.name}</CardTitle>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground text-sm line-clamp-2">
                          {category.description}
                        </p>
                        <p className="text-sm mt-2">
                          {category._count?.threads || 0} threads
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* No Results */}
          {!isLoading && query && filteredThreads.length === 0 && filteredCategories.length === 0 && (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">No results found for "{query}"</p>
              <p className="text-sm text-muted-foreground">
                Try different keywords or browse our categories
              </p>
              <Button asChild className="mt-4">
                <Link href="/categories">Browse Categories</Link>
              </Button>
            </Card>
          )}

          {/* Empty State - No Query */}
          {!query && (
            <Card className="p-8 text-center">
              <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">Enter a search term to find threads, categories, and users</p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}