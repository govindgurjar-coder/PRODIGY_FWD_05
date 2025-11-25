# Social Media - Full-Stack Web Application

## Overview

A modern social media platform built for ProDigy Infotech that enables users to create profiles, share posts with images, interact through likes and comments, follow other users, and discover trending content. The application features a distinctive blue gradient design system and provides a polished, engagement-focused user experience inspired by popular social platforms like Instagram, Twitter, and LinkedIn.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- **React 18** with TypeScript for type-safe component development
- **Vite** as the build tool and development server
- **Wouter** for lightweight client-side routing
- **TanStack React Query** for server state management, caching, and data synchronization

**UI Component System**
- **shadcn/ui** component library built on Radix UI primitives
- **Tailwind CSS** for utility-first styling with custom design tokens
- **CVA (Class Variance Authority)** for component variant management
- Components follow the "New York" style variant from shadcn/ui

**State Management Strategy**
- Authentication state managed via React Context (`AuthContext`)
- Server state cached and synchronized through React Query
- Local storage used for auth token and user session persistence
- No global client state management library (Redux/Zustand) - server state handled by React Query

**Design System**
- Blue gradient brand identity (`from-blue-500 via-blue-600 to-cyan-500`)
- Custom CSS variables for theming in both light and dark modes
- Inter font family from Google Fonts
- Consistent spacing scale using Tailwind's spacing units
- Card-based layouts with elevation effects for visual hierarchy

### Backend Architecture

**Server Framework**
- **Express.js** for REST API server
- Separate entry points for development (`index-dev.ts`) and production (`index-prod.ts`)
- Development server integrates Vite middleware for HMR and SSR
- Production server serves static build artifacts

**Authentication & Authorization**
- **JWT (JSON Web Tokens)** for stateless authentication
- Tokens expire after 30 days
- Auth middleware (`authenticateToken`) protects private routes
- Optional auth middleware (`optionalAuth`) for public endpoints with user context
- **bcrypt** for password hashing with salt rounds of 10

**API Design Pattern**
- RESTful API endpoints organized by resource (`/api/auth`, `/api/posts`, `/api/users`)
- Consistent error handling with appropriate HTTP status codes
- Request validation using Zod schemas from shared schema definitions
- Multipart form data handling via Multer for image uploads

**File Upload System**
- **Multer** middleware for handling file uploads
- Local file storage in `/uploads` directory
- File type validation (jpeg, jpg, png, gif, webp only)
- 5MB file size limit enforced at both client and server
- UUID-based filename generation to prevent collisions
- Static file serving via Express for uploaded media

### Data Storage

**Database**
- **PostgreSQL** as the primary relational database
- **Neon Database** serverless PostgreSQL hosting (via `@neondatabase/serverless`)
- Connection configured via `DATABASE_URL` environment variable

**ORM & Schema Management**
- **Drizzle ORM** for type-safe database queries
- Schema definitions in TypeScript using Drizzle's schema builder
- Shared schema file (`shared/schema.ts`) used by both client and server for type consistency
- **Zod** schemas derived from Drizzle schemas for runtime validation

**Database Schema**
- **users**: User accounts with profiles (avatar, bio, location, website, cover image)
- **posts**: User-generated content with optional images and hashtag arrays
- **comments**: Threaded or single-level comments on posts
- **likes**: Post likes with user association
- **follows**: Follower/following relationships between users
- All tables use UUID primary keys via PostgreSQL's `gen_random_uuid()`
- Cascade deletes configured for referential integrity

**Data Access Patterns**
- Storage interface (`IStorage`) defines contract for data operations
- Supports complex queries like feed generation, trending posts, and search
- Denormalized data returned for performance (e.g., `PostWithUser`, `CommentWithUser`)
- User profile data includes computed follower/following counts and follow status

### External Dependencies

**Third-Party Services**
- **Google Fonts API**: Inter font family loading
- **Neon Database**: Serverless PostgreSQL hosting and connection pooling

**Development Tools**
- **Replit Integration**: Vite plugins for cartographer and dev banner in development mode
- **Replit Runtime Error Modal**: Enhanced error overlay for debugging

**Key NPM Packages**
- `@radix-ui/*`: Unstyled, accessible UI primitives (20+ components)
- `react-hook-form`: Form state management with Zod validation via `@hookform/resolvers`
- `date-fns`: Date formatting and manipulation
- `nanoid`: Unique ID generation
- `clsx` + `tailwind-merge`: Conditional className utilities
- `cmdk`: Command palette component
- `vaul`: Drawer component primitives

**Build & Development**
- `tsx`: TypeScript execution for development server
- `esbuild`: Fast bundling for production server code
- `drizzle-kit`: Database migration and schema management CLI

**Authentication & Security**
- JWT secret configured via environment variable (defaults to development key)
- CORS and request origin validation needed for production deployment
- Input sanitization to prevent XSS attacks
- Rate limiting recommended for production (not currently implemented)

**Image Storage Considerations**
- Current implementation uses local filesystem storage
- Architecture supports migration to cloud storage (S3, Azure Blob, GCS)
- Multer can be adapted with storage engines for cloud providers
- Image URLs stored as text fields in database, supporting both local and remote URLs