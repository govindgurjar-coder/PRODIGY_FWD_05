import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { PostWithUser } from '@shared/schema';
import PostComposer from '@/components/PostComposer';
import PostCard from '@/components/PostCard';
import Navigation from '@/components/Navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useLocation } from 'wouter';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useState } from 'react';
import CommentSection from '@/components/CommentSection';
import type { CommentWithUser } from '@shared/schema';

export default function HomePage() {
  const [, setLocation] = useLocation();
  const [selectedPost, setSelectedPost] = useState<PostWithUser | null>(null);

  const { data: posts, isLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/posts/feed'],
  });

  const { data: comments } = useQuery<CommentWithUser[]>({
    queryKey: ['/api/posts', selectedPost?.id, 'comments'],
    enabled: !!selectedPost,
  });

  const createPostMutation = useMutation({
    mutationFn: async ({ content, image }: { content: string; image: File | null }) => {
      const formData = new FormData();
      formData.append('content', content);
      if (image) {
        formData.append('image', image);
      }
      
      const token = localStorage.getItem('token');
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create post');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('POST', `/api/posts/${postId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('DELETE', `/api/posts/${postId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      setSelectedPost(null);
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', selectedPost?.id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <PostComposer
          onSubmit={(content, image) => createPostMutation.mutate({ content, image })}
          isLoading={createPostMutation.isPending}
        />

        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl p-4 space-y-3">
                <div className="flex gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <Skeleton className="h-20 w-full" />
                <div className="flex gap-4">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
            ))
          ) : posts && posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={() => likeMutation.mutate(post.id)}
                onDelete={() => deletePostMutation.mutate(post.id)}
                onClick={() => setSelectedPost(post)}
              />
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No posts yet. Start following people or create your first post!</p>
            </div>
          )}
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
