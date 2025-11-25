import {
  type User,
  type InsertUser,
  type Post,
  type InsertPost,
  type Comment,
  type InsertComment,
  type Like,
  type Follow,
  type PostWithUser,
  type CommentWithUser,
  type UserProfile,
  type UpdateProfile,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: UpdateProfile): Promise<User | undefined>;
  getUserProfile(username: string, currentUserId?: string): Promise<UserProfile | undefined>;
  
  // Post methods
  createPost(post: InsertPost & { userId: string }): Promise<Post>;
  getPost(id: string): Promise<Post | undefined>;
  getPostWithUser(id: string, currentUserId?: string): Promise<PostWithUser | undefined>;
  getUserPosts(username: string, currentUserId?: string): Promise<PostWithUser[]>;
  getFeed(userId: string): Promise<PostWithUser[]>;
  getTrendingPosts(currentUserId?: string): Promise<PostWithUser[]>;
  searchPosts(query: string, currentUserId?: string): Promise<PostWithUser[]>;
  deletePost(id: string, userId: string): Promise<boolean>;
  
  // Comment methods
  createComment(comment: InsertComment & { postId: string; userId: string }): Promise<Comment>;
  getPostComments(postId: string): Promise<CommentWithUser[]>;
  
  // Like methods
  likePost(postId: string, userId: string): Promise<Like>;
  unlikePost(postId: string, userId: string): Promise<boolean>;
  isPostLikedByUser(postId: string, userId: string): Promise<boolean>;
  getPostLikesCount(postId: string): Promise<number>;
  
  // Follow methods
  followUser(followerId: string, followingId: string): Promise<Follow>;
  unfollowUser(followerId: string, followingId: string): Promise<boolean>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;
  getFollowersCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;
  getFollowingIds(userId: string): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private posts: Map<string, Post>;
  private comments: Map<string, Comment>;
  private likes: Map<string, Like>;
  private follows: Map<string, Follow>;

  constructor() {
    this.users = new Map();
    this.posts = new Map();
    this.comments = new Map();
    this.likes = new Map();
    this.follows = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      bio: null,
      location: null,
      website: null,
      avatar: null,
      coverImage: null,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: UpdateProfile): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated: User = { ...user, ...updates };
    this.users.set(id, updated);
    return updated;
  }

  async getUserProfile(username: string, currentUserId?: string): Promise<UserProfile | undefined> {
    const user = await this.getUserByUsername(username);
    if (!user) return undefined;

    const postsCount = Array.from(this.posts.values()).filter((p) => p.userId === user.id).length;
    const followersCount = await this.getFollowersCount(user.id);
    const followingCount = await this.getFollowingCount(user.id);
    const isFollowing = currentUserId ? await this.isFollowing(currentUserId, user.id) : false;

    return {
      ...user,
      postsCount,
      followersCount,
      followingCount,
      isFollowing,
    };
  }

  // Post methods
  async createPost(post: InsertPost & { userId: string }): Promise<Post> {
    const id = randomUUID();
    const newPost: Post = {
      id,
      userId: post.userId,
      content: post.content,
      imageUrl: post.imageUrl || null,
      hashtags: post.hashtags || null,
      createdAt: new Date(),
    };
    this.posts.set(id, newPost);
    return newPost;
  }

  async getPost(id: string): Promise<Post | undefined> {
    return this.posts.get(id);
  }

  async getPostWithUser(id: string, currentUserId?: string): Promise<PostWithUser | undefined> {
    const post = this.posts.get(id);
    if (!post) return undefined;

    const user = await this.getUser(post.userId);
    if (!user) return undefined;

    const likesCount = await this.getPostLikesCount(post.id);
    const commentsCount = Array.from(this.comments.values()).filter((c) => c.postId === post.id).length;
    const isLiked = currentUserId ? await this.isPostLikedByUser(post.id, currentUserId) : false;

    return {
      ...post,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        avatar: user.avatar,
      },
      likesCount,
      commentsCount,
      isLiked,
    };
  }

  async getUserPosts(username: string, currentUserId?: string): Promise<PostWithUser[]> {
    const user = await this.getUserByUsername(username);
    if (!user) return [];

    const userPosts = Array.from(this.posts.values())
      .filter((p) => p.userId === user.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const postsWithUser = await Promise.all(
      userPosts.map((post) => this.getPostWithUser(post.id, currentUserId))
    );

    return postsWithUser.filter((p): p is PostWithUser => p !== undefined);
  }

  async getFeed(userId: string): Promise<PostWithUser[]> {
    const followingIds = await this.getFollowingIds(userId);
    const feedPostIds = [userId, ...followingIds];

    const feedPosts = Array.from(this.posts.values())
      .filter((p) => feedPostIds.includes(p.userId))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const postsWithUser = await Promise.all(
      feedPosts.map((post) => this.getPostWithUser(post.id, userId))
    );

    return postsWithUser.filter((p): p is PostWithUser => p !== undefined);
  }

  async getTrendingPosts(currentUserId?: string): Promise<PostWithUser[]> {
    const allPosts = Array.from(this.posts.values());

    const postsWithEngagement = await Promise.all(
      allPosts.map(async (post) => {
        const likesCount = await this.getPostLikesCount(post.id);
        const commentsCount = Array.from(this.comments.values()).filter((c) => c.postId === post.id).length;
        return {
          post,
          engagement: likesCount + commentsCount * 2,
        };
      })
    );

    const sortedPosts = postsWithEngagement
      .sort((a, b) => b.engagement - a.engagement)
      .map((p) => p.post)
      .slice(0, 20);

    const postsWithUser = await Promise.all(
      sortedPosts.map((post) => this.getPostWithUser(post.id, currentUserId))
    );

    return postsWithUser.filter((p): p is PostWithUser => p !== undefined);
  }

  async searchPosts(query: string, currentUserId?: string): Promise<PostWithUser[]> {
    const lowerQuery = query.toLowerCase();
    const matchingPosts = Array.from(this.posts.values())
      .filter((post) => {
        const contentMatch = post.content.toLowerCase().includes(lowerQuery);
        const hashtagMatch = post.hashtags?.some((tag) => tag.toLowerCase().includes(lowerQuery.replace('#', '')));
        return contentMatch || hashtagMatch;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    const postsWithUser = await Promise.all(
      matchingPosts.map((post) => this.getPostWithUser(post.id, currentUserId))
    );

    return postsWithUser.filter((p): p is PostWithUser => p !== undefined);
  }

  async deletePost(id: string, userId: string): Promise<boolean> {
    const post = this.posts.get(id);
    // Enforce ownership check
    if (!post || post.userId !== userId) return false;

    this.posts.delete(id);
    
    // Delete associated comments and likes
    Array.from(this.comments.entries()).forEach(([commentId, comment]) => {
      if (comment.postId === id) {
        this.comments.delete(commentId);
      }
    });
    
    Array.from(this.likes.entries()).forEach(([likeId, like]) => {
      if (like.postId === id) {
        this.likes.delete(likeId);
      }
    });

    return true;
  }

  // Comment methods
  async createComment(comment: InsertComment & { postId: string; userId: string }): Promise<Comment> {
    const id = randomUUID();
    const newComment: Comment = {
      id,
      postId: comment.postId,
      userId: comment.userId,
      content: comment.content,
      createdAt: new Date(),
    };
    this.comments.set(id, newComment);
    return newComment;
  }

  async getPostComments(postId: string): Promise<CommentWithUser[]> {
    const postComments = Array.from(this.comments.values())
      .filter((c) => c.postId === postId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    const commentsWithUser = await Promise.all(
      postComments.map(async (comment) => {
        const user = await this.getUser(comment.userId);
        if (!user) return null;

        return {
          ...comment,
          user: {
            id: user.id,
            username: user.username,
            name: user.name,
            avatar: user.avatar,
          },
        };
      })
    );

    return commentsWithUser.filter((c): c is CommentWithUser => c !== null);
  }

  // Like methods
  async likePost(postId: string, userId: string): Promise<Like> {
    // Check if post exists
    const post = await this.getPost(postId);
    if (!post) {
      throw new Error('Post not found');
    }

    // Check if already liked - prevent duplicates
    const existing = Array.from(this.likes.values()).find(
      (like) => like.postId === postId && like.userId === userId
    );

    if (existing) {
      throw new Error('Post already liked');
    }

    const id = randomUUID();
    const like: Like = {
      id,
      postId,
      userId,
      createdAt: new Date(),
    };
    this.likes.set(id, like);
    return like;
  }

  async unlikePost(postId: string, userId: string): Promise<boolean> {
    const likeToRemove = Array.from(this.likes.entries()).find(
      ([, like]) => like.postId === postId && like.userId === userId
    );

    if (likeToRemove) {
      this.likes.delete(likeToRemove[0]);
      return true;
    }

    return false;
  }

  async isPostLikedByUser(postId: string, userId: string): Promise<boolean> {
    return Array.from(this.likes.values()).some(
      (like) => like.postId === postId && like.userId === userId
    );
  }

  async getPostLikesCount(postId: string): Promise<number> {
    return Array.from(this.likes.values()).filter((like) => like.postId === postId).length;
  }

  // Follow methods
  async followUser(followerId: string, followingId: string): Promise<Follow> {
    // Prevent self-follow
    if (followerId === followingId) {
      throw new Error('Cannot follow yourself');
    }

    // Check if user to follow exists
    const userToFollow = await this.getUser(followingId);
    if (!userToFollow) {
      throw new Error('User not found');
    }

    // Check if already following - prevent duplicates
    const existing = Array.from(this.follows.values()).find(
      (follow) => follow.followerId === followerId && follow.followingId === followingId
    );

    if (existing) {
      throw new Error('Already following this user');
    }

    const id = randomUUID();
    const follow: Follow = {
      id,
      followerId,
      followingId,
      createdAt: new Date(),
    };
    this.follows.set(id, follow);
    return follow;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<boolean> {
    const followToRemove = Array.from(this.follows.entries()).find(
      ([, follow]) => follow.followerId === followerId && follow.followingId === followingId
    );

    if (followToRemove) {
      this.follows.delete(followToRemove[0]);
      return true;
    }

    return false;
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return Array.from(this.follows.values()).some(
      (follow) => follow.followerId === followerId && follow.followingId === followingId
    );
  }

  async getFollowersCount(userId: string): Promise<number> {
    return Array.from(this.follows.values()).filter((follow) => follow.followingId === userId).length;
  }

  async getFollowingCount(userId: string): Promise<number> {
    return Array.from(this.follows.values()).filter((follow) => follow.followerId === userId).length;
  }

  async getFollowingIds(userId: string): Promise<string[]> {
    return Array.from(this.follows.values())
      .filter((follow) => follow.followerId === userId)
      .map((follow) => follow.followingId);
  }
}

export const storage = new MemStorage();
