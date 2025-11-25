import { useState } from 'react';
import { Send } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import type { CommentWithUser } from '@shared/schema';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '@/lib/auth';
import { Link } from 'wouter';

interface CommentSectionProps {
  comments: CommentWithUser[];
  onAddComment: (content: string) => void;
  isLoading?: boolean;
}

export default function CommentSection({ comments, onAddComment, isLoading }: CommentSectionProps) {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment('');
    }
  };

  return (
    <div className="space-y-4">
      <Separator />
      
      <div className="space-y-4">
        <h3 className="font-semibold text-sm">Comments ({comments.length})</h3>
        
        {user && (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Avatar className="w-8 h-8">
              <AvatarImage src={user.avatar || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-xs">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 flex gap-2">
              <Input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                disabled={isLoading}
                data-testid="input-comment"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!newComment.trim() || isLoading}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                data-testid="button-submit-comment"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No comments yet. Be the first to comment!
            </p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex gap-3" data-testid={`comment-${comment.id}`}>
                <Link href={`/profile/${comment.user.username}`}>
                  <a data-testid={`link-commenter-${comment.user.username}`}>
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={comment.user.avatar || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-xs">
                        {comment.user.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </a>
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="bg-muted rounded-lg p-3">
                    <Link href={`/profile/${comment.user.username}`}>
                      <a className="font-semibold text-sm hover:underline" data-testid={`text-commenter-name-${comment.user.username}`}>
                        {comment.user.name}
                      </a>
                    </Link>
                    <p className="text-sm mt-1 break-words" data-testid={`text-comment-content-${comment.id}`}>
                      {comment.content}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 px-3">
                    {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
