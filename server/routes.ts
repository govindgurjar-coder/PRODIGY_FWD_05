import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { generateToken, authenticateToken, optionalAuth, type AuthRequest } from "./middleware/auth";
import { upload } from "./middleware/upload";
import { insertUserSchema, insertPostSchema, insertCommentSchema, updateProfileSchema } from "@shared/schema";
import express from "express";
import path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // ==================== AUTH ROUTES ====================
  
  // Register
  app.post('/api/auth/register', async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);

      // Check if username or email already exists
      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: 'Username already taken' });
      }

      const existingEmail = await storage.getUserByEmail(validatedData.email);
      if (existingEmail) {
        return res.status(400).json({ message: 'Email already registered' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);

      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Generate token
      const token = generateToken(user.id);

      // Don't send password back
      const { password, ...userWithoutPassword } = user;

      res.status(201).json({
        user: userWithoutPassword,
        token,
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input', errors: error.errors });
      }
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Login
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({ message: 'Username and password required' });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = generateToken(user.id);
      const { password: _, ...userWithoutPassword } = user;

      res.json({
        user: userWithoutPassword,
        token,
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // ==================== USER ROUTES ====================

  // Get user profile
  app.get('/api/users/:username', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { username } = req.params;
      const profile = await storage.getUserProfile(username, req.userId);

      if (!profile) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { password, ...profileWithoutPassword } = profile;
      res.json(profileWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Update user profile
  app.patch('/api/users/profile', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const validatedData = updateProfileSchema.parse(req.body);
      const updatedUser = await storage.updateUser(req.userId!, validatedData);

      if (!updatedUser) {
        return res.status(404).json({ message: 'User not found' });
      }

      const { password, ...userWithoutPassword } = updatedUser;
      res.json(userWithoutPassword);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input', errors: error.errors });
      }
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Follow/Unfollow user
  app.post('/api/users/:userId/follow', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.userId!;

      if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
      }

      if (userId === currentUserId) {
        return res.status(400).json({ message: 'Cannot follow yourself' });
      }

      const userToFollow = await storage.getUser(userId);
      if (!userToFollow) {
        return res.status(404).json({ message: 'User not found' });
      }

      const isFollowing = await storage.isFollowing(currentUserId, userId);

      if (isFollowing) {
        await storage.unfollowUser(currentUserId, userId);
        res.json({ message: 'Unfollowed successfully', isFollowing: false });
      } else {
        try {
          await storage.followUser(currentUserId, userId);
          res.json({ message: 'Followed successfully', isFollowing: true });
        } catch (error: any) {
          if (error.message === 'Already following this user') {
            return res.status(400).json({ message: error.message });
          }
          throw error;
        }
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Server error' });
    }
  });

  // Get user's posts
  app.get('/api/users/:username/posts', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { username } = req.params;
      const posts = await storage.getUserPosts(username, req.userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // ==================== POST ROUTES ====================

  // Create post
  app.post('/api/posts', authenticateToken, upload.single('image'), async (req: AuthRequest, res) => {
    try {
      const { content, hashtags } = req.body;

      // Parse hashtags if it's a string
      let parsedHashtags: string[] | undefined;
      if (hashtags) {
        try {
          parsedHashtags = JSON.parse(hashtags);
        } catch {
          parsedHashtags = [hashtags];
        }
      }

      // Extract hashtags from content
      const hashtagsFromContent = content.match(/#[\w]+/g)?.map((tag: string) => tag.substring(1));
      const allHashtags = [...new Set([...(parsedHashtags || []), ...(hashtagsFromContent || [])])];

      const imageUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

      const validatedData = insertPostSchema.parse({
        content,
        imageUrl,
        hashtags: allHashtags.length > 0 ? allHashtags : undefined,
      });

      const post = await storage.createPost({
        ...validatedData,
        userId: req.userId!,
      });

      const postWithUser = await storage.getPostWithUser(post.id, req.userId);
      res.status(201).json(postWithUser);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input', errors: error.errors });
      }
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Get feed
  app.get('/api/posts/feed', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const posts = await storage.getFeed(req.userId!);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Get trending posts
  app.get('/api/posts/trending', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const posts = await storage.getTrendingPosts(req.userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Search posts
  app.get('/api/posts/search/:query', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { query } = req.params;
      const posts = await storage.searchPosts(query, req.userId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Delete post
  app.delete('/api/posts/:postId', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      const deleted = await storage.deletePost(postId, req.userId!);

      if (!deleted) {
        return res.status(404).json({ message: 'Post not found or unauthorized' });
      }

      res.json({ message: 'Post deleted successfully' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  // ==================== INTERACTION ROUTES ====================

  // Like/Unlike post
  app.post('/api/posts/:postId/like', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      
      if (!postId) {
        return res.status(400).json({ message: 'Post ID is required' });
      }

      const post = await storage.getPost(postId);

      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      const isLiked = await storage.isPostLikedByUser(postId, req.userId!);

      if (isLiked) {
        await storage.unlikePost(postId, req.userId!);
        res.json({ message: 'Post unliked', isLiked: false });
      } else {
        try {
          await storage.likePost(postId, req.userId!);
          res.json({ message: 'Post liked', isLiked: true });
        } catch (error: any) {
          if (error.message === 'Post already liked') {
            return res.status(400).json({ message: error.message });
          }
          throw error;
        }
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message || 'Server error' });
    }
  });

  // Add comment
  app.post('/api/posts/:postId/comments', authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      const post = await storage.getPost(postId);

      if (!post) {
        return res.status(404).json({ message: 'Post not found' });
      }

      const validatedData = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment({
        ...validatedData,
        postId,
        userId: req.userId!,
      });

      // Get comment with user info
      const user = await storage.getUser(req.userId!);
      const commentWithUser = {
        ...comment,
        user: {
          id: user!.id,
          username: user!.username,
          name: user!.name,
          avatar: user!.avatar,
        },
      };

      res.status(201).json(commentWithUser);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: 'Invalid input', errors: error.errors });
      }
      res.status(500).json({ message: 'Server error' });
    }
  });

  // Get post comments
  app.get('/api/posts/:postId/comments', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const { postId } = req.params;
      const comments = await storage.getPostComments(postId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
