# Social Media Design Guidelines

## Design Approach
**Reference-Based Approach**: Drawing inspiration from Instagram (visual feed), Twitter (interaction patterns), and LinkedIn (profile structure) while maintaining unique blue gradient branding identity.

## Core Design Principles
1. **Modern Social Experience**: Card-based layouts with emphasis on visual content and clean typography
2. **Blue Gradient Identity**: Distinctive branding through gradient square and circle motifs
3. **Engagement-First**: Visual hierarchy that promotes interaction (likes, comments, follows)

## Typography
- **Primary Font**: Inter or DM Sans via Google Fonts
- **Headings**: 600-700 weight, sizes from text-2xl to text-4xl
- **Body**: 400-500 weight, text-sm to text-base
- **Usernames**: 600 weight for emphasis, text-sm
- **Timestamps**: 400 weight, text-xs to text-sm, muted treatment

## Layout System
**Spacing Units**: Consistent use of Tailwind units 2, 4, 6, 8, 12, 16, 20, 24 for:
- Card padding: p-4 to p-6
- Section spacing: space-y-4 to space-y-6
- Container margins: mx-auto with max-w-4xl to max-w-6xl
- Grid gaps: gap-4 to gap-6

## Brand Elements

### Blue Gradient System
- **Primary Gradient**: `from-blue-500 via-blue-600 to-cyan-500` (45deg angle)
- **Accent Gradient**: `from-blue-400 to-cyan-400`
- **Application**:
  - Square logo (navigation header)
  - Circle avatar frames (profile pictures)
  - CTA buttons and active states
  - Notification badges
  - Loading states

### Logo Usage
- **Square Icon**: 32px-48px in header, gradient-filled square with rounded corners (rounded-lg)
- **Circle Motif**: Avatar frames, notification indicators, action button accents

## Component Library

### Navigation
- **Top Bar**: Fixed header with logo (left), search bar (center), user menu + notifications (right)
- **Height**: h-16
- **Shadow**: subtle shadow-sm

### Feed Layout
- **Container**: max-w-2xl centered for main feed, max-w-6xl for explore grid
- **Post Cards**: 
  - Rounded-xl borders
  - shadow-sm with hover:shadow-md transition
  - White background
  - p-4 to p-6 padding
  - space-y-3 for internal elements

### Post Card Structure
1. **Header**: Avatar (rounded-full, 40px-48px) + username + timestamp (flex layout)
2. **Content**: Text content with hashtag highlighting
3. **Media**: Full-width images with aspect-ratio-square or aspect-video
4. **Actions Bar**: Like, comment, share icons (flex with gap-6)
5. **Engagement**: Like count, comment count with subtle text

### Profile Layout
- **Cover Image**: aspect-ratio 3:1, gradient or user image
- **Avatar**: Large circular (w-32 h-32), positioned overlapping cover (-mt-16)
- **Info Section**: Bio, location, website, follower counts
- **Tabs**: Posts, Media, Likes navigation

### Forms & Inputs
- **Post Composer**: 
  - Textarea with min-height
  - Image/video upload zone with preview
  - Tag input field
  - Gradient submit button
- **Auth Forms**: 
  - Centered card layout (max-w-md)
  - Stacked input fields with space-y-4
  - Gradient CTA buttons
  - Social auth options

### Discovery & Explore
- **Grid Layout**: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- **Trending Section**: Highlighted posts with engagement metrics
- **Search Bar**: Prominent with filter chips below
- **User Cards**: Avatar + name + follow button in compact card

### Notifications
- **Dropdown Panel**: max-h-96 with overflow-y-auto
- **Items**: Avatar + message + timestamp, unread highlighted with gradient accent
- **Actions**: Mark all read, filter options

## Interactive Elements

### Buttons
- **Primary**: Gradient background, white text, rounded-lg, px-4 py-2
- **Secondary**: Transparent with gradient border, gradient text
- **Icon Buttons**: Hover states with subtle scale transform
- **Over Images**: Backdrop-blur-sm with semi-transparent background

### Engagement Indicators
- **Like Button**: Heart icon with fill animation
- **Comment Icon**: Speech bubble with count badge
- **Follow Button**: Toggle between "Follow" (gradient) and "Following" (outlined)

### Animations
**Minimal & Purposeful**:
- Card hover: subtle scale and shadow change
- Like animation: heart fill with micro bounce
- Notification badge: subtle pulse
- Loading states: gradient shimmer effect

## Images

### Hero Section
**Not applicable** - Social media feed is primary landing experience. Replace traditional hero with:
- Immediate feed for logged-in users
- Or welcome splash with gradient background + value proposition for logged-out users

### Image Requirements
1. **User Avatars**: Circular frames with gradient borders for verified/active users
2. **Post Media**: Supports aspect-ratio-square, aspect-video, or natural (max-h)
3. **Cover Images**: 3:1 aspect ratio for profiles
4. **Empty States**: Illustrative graphics for no posts/followers/notifications

### Image Placements
- Profile covers (banner)
- Post content (inline, full-width within cards)
- User avatars (navigation, posts, comments, profiles)
- Background patterns (subtle gradient mesh for auth pages)

## Responsive Behavior
- **Mobile** (base): Single column feed, collapsible navigation, bottom tab bar
- **Tablet** (md:): Two-column explore grid, expanded sidebar
- **Desktop** (lg:): Three-column explore, persistent sidebar navigation, max-w constraints

## Accessibility
- Keyboard navigation for all interactive elements
- Alt text for all images
- ARIA labels for icon-only buttons
- Focus states with gradient ring
- Sufficient contrast ratios throughout