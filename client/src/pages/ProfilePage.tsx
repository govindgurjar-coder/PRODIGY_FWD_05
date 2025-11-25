import { useQuery, useMutation } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { UserProfile, PostWithUser } from '@shared/schema';
import Navigation from '@/components/Navigation';
import PostCard from '@/components/PostCard';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Link as LinkIcon, Calendar, UserPlus, UserMinus, Edit } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateProfileSchema } from '@shared/schema';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import CommentSection from '@/components/CommentSection';
import type { CommentWithUser } from '@shared/schema';

export default function ProfilePage() {
  const [, params] = useRoute('/profile/:username');
  const { user: currentUser } = useAuth();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostWithUser | null>(null);

  const { data: profile, isLoading: profileLoading } = useQuery<UserProfile>({
    queryKey: ['/api/users', params?.username],
    enabled: !!params?.username,
  });

  const { data: posts, isLoading: postsLoading } = useQuery<PostWithUser[]>({
    queryKey: ['/api/users', params?.username, 'posts'],
    enabled: !!params?.username,
  });

  const { data: comments } = useQuery<CommentWithUser[]>({
    queryKey: ['/api/posts', selectedPost?.id, 'comments'],
    enabled: !!selectedPost,
  });

  const isOwnProfile = currentUser?.username === params?.username;

  const form = useForm({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: profile?.name || '',
      bio: profile?.bio || '',
      location: profile?.location || '',
      website: profile?.website || '',
    },
  });

  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest('POST', `/api/users/${userId}/follow`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', params?.username] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('PATCH', '/api/users/profile', data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', params?.username] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      
      // Update stored user data
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const updatedUser = { ...currentUser, ...data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      setEditDialogOpen(false);
    },
  });

  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('POST', `/api/posts/${postId}/like`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', params?.username, 'posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return await apiRequest('DELETE', `/api/posts/${postId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', params?.username, 'posts'] });
      setSelectedPost(null);
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/posts', selectedPost?.id, 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users', params?.username, 'posts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/feed'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts/trending'] });
    },
  });

  if (profileLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-6">
          <Skeleton className="w-full h-48 rounded-xl mb-4" />
          <Skeleton className="w-32 h-32 rounded-full mx-auto -mt-16 mb-4" />
          <Skeleton className="h-8 w-48 mx-auto mb-2" />
          <Skeleton className="h-4 w-32 mx-auto" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold mb-2">User not found</h1>
          <p className="text-muted-foreground">The user you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-card rounded-xl overflow-hidden mb-6">
          <div className="relative">
            <div className="w-full h-48 bg-gradient-to-r from-blue-500 via-blue-600 to-cyan-500">
              {profile.coverImage && (
                <img src={profile.coverImage} alt="Cover" className="w-full h-full object-cover" />
              )}
            </div>
            <Avatar className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-32 h-32 ring-4 ring-background">
              <AvatarImage src={profile.avatar || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-4xl font-bold">
                {profile.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="pt-20 pb-6 px-6 text-center space-y-4">
            <div>
              <h1 className="text-2xl font-bold" data-testid="text-profile-name">{profile.name}</h1>
              <p className="text-muted-foreground" data-testid="text-profile-username">@{profile.username}</p>
            </div>

            {profile.bio && (
              <p className="text-sm max-w-2xl mx-auto" data-testid="text-profile-bio">{profile.bio}</p>
            )}

            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground flex-wrap">
              {profile.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-1">
                  <LinkIcon className="w-4 h-4" />
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                <span>Joined {formatDistanceToNow(new Date(profile.createdAt), { addSuffix: true })}</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-6 text-sm">
              <div>
                <span className="font-bold" data-testid="text-posts-count">{profile.postsCount}</span>{' '}
                <span className="text-muted-foreground">Posts</span>
              </div>
              <div>
                <span className="font-bold" data-testid="text-followers-count">{profile.followersCount}</span>{' '}
                <span className="text-muted-foreground">Followers</span>
              </div>
              <div>
                <span className="font-bold" data-testid="text-following-count">{profile.followingCount}</span>{' '}
                <span className="text-muted-foreground">Following</span>
              </div>
            </div>

            {isOwnProfile ? (
              <Button
                onClick={() => {
                  form.reset({
                    name: profile.name,
                    bio: profile.bio || '',
                    location: profile.location || '',
                    website: profile.website || '',
                  });
                  setEditDialogOpen(true);
                }}
                variant="outline"
                data-testid="button-edit-profile"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            ) : (
              <Button
                onClick={() => followMutation.mutate(profile.id)}
                disabled={followMutation.isPending}
                className={profile.isFollowing ? '' : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'}
                variant={profile.isFollowing ? 'outline' : 'default'}
                data-testid="button-follow"
              >
                {profile.isFollowing ? (
                  <>
                    <UserMinus className="w-4 h-4 mr-2" />
                    Unfollow
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Follow
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Posts</h2>
          {postsLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl p-4 space-y-3">
                <Skeleton className="h-20 w-full" />
              </div>
            ))
          ) : posts && posts.length > 0 ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onLike={() => likeMutation.mutate(post.id)}
                onDelete={isOwnProfile ? () => deletePostMutation.mutate(post.id) : undefined}
                onClick={() => setSelectedPost(post)}
              />
            ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl">
              <p className="text-muted-foreground">No posts yet</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit((data) => updateProfileMutation.mutate(data))} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea {...field} data-testid="input-edit-bio" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-location" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-edit-website" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2 justify-end">
                <Button type="button" variant="outline" onClick={() => setEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedPost} onOpenChange={() => setSelectedPost(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          {selectedPost && (
            <div className="p-6 space-y-4">
              <PostCard
                post={selectedPost}
                onLike={() => likeMutation.mutate(selectedPost.id)}
                onDelete={isOwnProfile ? () => deletePostMutation.mutate(selectedPost.id) : undefined}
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
