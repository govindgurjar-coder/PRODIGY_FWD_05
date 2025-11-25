import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { PostWithUser } from '@shared/schema';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'wouter';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

interface PostCardProps {
  post: PostWithUser;
  onLike?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
}

export default function PostCard({ post, onLike, onDelete, onClick }: PostCardProps) {
  const { user } = useAuth();
  const [showFullContent, setShowFullContent] = useState(false);
  const isOwnPost = user?.id === post.userId;
  const contentPreview = post.content.length > 300 && !showFullContent
    ? post.content.slice(0, 300) + '...'
    : post.content;

  const renderContent = () => {
    const parts = contentPreview.split(/(\s+)/);
    return parts.map((part, i) => {
      if (part.startsWith('#')) {
        return (
          <span key={i} className="text-primary font-medium">
            {part}
          </span>
        );
      }
      if (part.startsWith('@')) {
        return (
          <span key={i} className="text-primary font-medium">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <Card className="overflow-hidden hover-elevate cursor-pointer" onClick={onClick} data-testid={`card-post-${post.id}`}>
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Link href={`/profile/${post.user.username}`}>
              <a onClick={(e) => e.stopPropagation()} data-testid={`link-user-${post.user.username}`}>
                <Avatar className="w-10 h-10 ring-2 ring-primary/20">
                  <AvatarImage src={post.user.avatar || undefined} />
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-semibold">
                    {post.user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </a>
            </Link>
            <div className="flex-1 min-w-0">
              <Link href={`/profile/${post.user.username}`}>
                <a onClick={(e) => e.stopPropagation()} className="font-semibold text-sm hover:underline truncate block" data-testid={`text-username-${post.user.username}`}>
                  {post.user.name}
                </a>
              </Link>
              <p className="text-xs text-muted-foreground">
                @{post.user.username} · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>
          {isOwnPost && onDelete && (
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="text-destructive hover:text-destructive"
              data-testid={`button-delete-post-${post.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        <div className="space-y-3">
          <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {renderContent()}
            {post.content.length > 300 && !showFullContent && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowFullContent(true);
                }}
                className="text-primary hover:underline ml-1"
                data-testid="button-show-more"
              >
                Show more
              </button>
            )}
          </div>

          {post.imageUrl && (
            <div className="rounded-lg overflow-hidden">
              <img
                src={post.imageUrl}
                alt="Post image"
                className="w-full object-cover max-h-96"
                data-testid={`img-post-${post.id}`}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-6 pt-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onLike?.();
            }}
            className={post.isLiked ? 'text-red-500 hover:text-red-600' : ''}
            data-testid={`button-like-${post.id}`}
          >
            <Heart className={`w-4 h-4 mr-1.5 ${post.isLiked ? 'fill-current' : ''}`} />
            <span className="text-sm font-medium" data-testid={`text-likes-count-${post.id}`}>
              {post.likesCount}
            </span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onClick?.();
            }}
            data-testid={`button-comment-${post.id}`}
          >
            <MessageCircle className="w-4 h-4 mr-1.5" />
            <span className="text-sm font-medium" data-testid={`text-comments-count-${post.id}`}>
              {post.commentsCount}
            </span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
