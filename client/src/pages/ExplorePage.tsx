import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { PostWithUser } from '@shared/schema';
import Navigation from '@/components/Navigation';
import PostCard from '@/components/PostCard';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, TrendingUp, Hash, Compass } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import CommentSection from '@/components/CommentSection';
import type { CommentWithUser } from '@shared/schema';

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState<PostWithUser | null>(null);

  const { data: trendingPosts, isLoading: trendingLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/posts/trending'],
  });

  const { data: searchResults, isLoading: searchLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/posts/search', searchQuery],
    enabled: searchQuery.length > 0,
  });

  const { data: comments } = useQuery<CommentWithUser[]>({
    queryKey: ['/api/posts', selectedPost?.id, 'comments'],
    enabled: !!selectedPost,
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('POST', `/api/posts/${postId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/search'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('DELETE', `/api/posts/${postId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/search'] });
      setSelectedPost(null);
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', selectedPost?.id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/search'] });
    },
  });

  const popularHashtags = trendingPosts
    ? Array.from(
        new Set(
          trendingPosts.flatMap((post) => post.hashtags || [])
        )
      ).slice(0, 10)
    : [];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
            <Compass className="w-8 h-8 text-primary" />
            Explore
          </h1>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search posts by hashtags or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 h-12 text-base bg-muted/50"
              data-testid="input-explore-search"
            />
          </div>

          <Tabs defaultValue="trending" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="trending" data-testid="tab-trending">
                <TrendingUp className="w-4 h-4 mr-2" />
                Trending
              </TabsTrigger>
              <TabsTrigger value="hashtags" data-testid="tab-hashtags">
                <Hash className="w-4 h-4 mr-2" />
                Popular Hashtags
              </TabsTrigger>
            </TabsList>

            <TabsContent value="trending" className="space-y-4">
              {searchQuery ? (
                <>
                  <h2 className="text-xl font-semibold mb-4">
                    Search Results for "{searchQuery}"
                  </h2>
                  {searchLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="bg-card rounded-xl p-4 space-y-3">
                          <Skeleton className="h-20 w-full" />
                        </div>
                      ))}
                    </div>
                  ) : searchResults && searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {searchResults.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          onLike={() => likeMutation.mutate(post.id)}
                          onDelete={() => deletePostMutation.mutate(post.id)}
                          onClick={() => setSelectedPost(post)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-card rounded-xl">
                      <p className="text-muted-foreground">No posts found matching "{searchQuery}"</p>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <h2 className="text-xl font-semibold mb-4">Trending Posts</h2>
                  {trendingLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="bg-card rounded-xl p-4 space-y-3">
                          <Skeleton className="h-20 w-full" />
                        </div>
                      ))}
                    </div>
                  ) : trendingPosts && trendingPosts.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {trendingPosts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          onLike={() => likeMutation.mutate(post.id)}
                          onDelete={() => deletePostMutation.mutate(post.id)}
                          onClick={() => setSelectedPost(post)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-card rounded-xl">
                      <p className="text-muted-foreground">No trending posts yet</p>
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="hashtags">
              <h2 className="text-xl font-semibold mb-4">Popular Hashtags</h2>
              {popularHashtags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {popularHashtags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-base px-4 py-2 cursor-pointer hover-elevate"
                      onClick={() => setSearchQuery(tag)}
                      data-testid={`badge-hashtag-${tag}`}
                    >
                      #{tag}
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-card rounded-xl">
                  <p className="text-muted-foreground">No hashtags yet</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          {selectedPost && (
            <div className="p-6 space-y-4">
              <PostCard
                post={selectedPost}
                onLike={() => likeMutation.mutate(selectedPost.id)}
                onDelete={() => deletePostMutation.mutate(selectedPost.id)}
              />
              <CommentSection
                comments={comments || []}
                onAddComment={(content) => addCommentMutation.mutate({ postId: selectedPost.id, content })}
                isLoading={addCommentMutation.isPending}
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
