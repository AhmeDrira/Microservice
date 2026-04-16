# LearnHub - E-Learning Platform

## Overview
LearnHub is a modern, comprehensive e-learning platform built with React, TypeScript, and Tailwind CSS. The application features a microservices-inspired architecture with multiple integrated services providing a seamless user experience.

## Design System

### Color Palette
- **Primary**: #4F46E5 (Indigo) - Main brand color for CTAs and highlights
- **Secondary**: #06B6D4 (Cyan) - Accent color for secondary actions
- **Accent**: #F59E0B (Amber) - Special highlights and notifications
- **Success**: Green shades for positive actions
- **Error**: Red shades for warnings and errors

### Design Principles
- Clean, modern SaaS dashboard aesthetic
- Soft shadows and rounded corners (12px+)
- Smooth micro-interactions and hover effects
- Fully responsive (desktop-first, mobile adaptive)
- Consistent 8px grid system for spacing

## Architecture

### Technology Stack
- **React 18** - UI library
- **TypeScript** - Type safety
- **React Router 7** - Client-side routing
- **Tailwind CSS v4** - Utility-first styling
- **Recharts** - Data visualization
- **Motion** (Framer Motion) - Animations
- **Lucide React** - Icon library
- **Sonner** - Toast notifications
- **date-fns** - Date manipulation

### Project Structure
```
/src
  /app
    /components
      /layout        # Sidebar, Navbar, MainLayout
      /figma         # Figma imported components
      /ui            # Reusable UI components
    /pages           # All application pages
    routes.tsx       # Route configuration
    App.tsx          # Main app component
  /styles
    fonts.css        # Font imports
    theme.css        # Design tokens and theme
    tailwind.css     # Tailwind directives
    index.css        # Global styles
```

## Features & Services

### 1. Dashboard
- Overview cards with key metrics (Courses, Quizzes, Events, Products)
- Interactive charts (Line, Area, Pie charts)
- Recent activity feed across all services
- Real-time statistics

### 2. Course Service
**Pages**: CoursesPage, CourseDetailsPage, CreateCoursePage

**Features**:
- Course catalog with grid layout
- Detailed course view with curriculum
- Video preview placeholder
- Instructor information
- Course creation/editing forms
- Enrollment tracking
- Price and duration display
- Level badges (Beginner, Intermediate, Advanced)

### 3. Quiz Service
**Pages**: QuizPage, QuizBuilderPage, QuizPlayerPage

**Features**:
- Quiz listing with statistics
- Interactive quiz builder
  - Multiple question types (single choice, multiple choice, text)
  - Dynamic answer management
  - Correct answer marking
- Quiz player with:
  - Step-by-step navigation
  - Progress tracking
  - Timer functionality
  - Results screen with score
- Pass/fail logic based on passing score

### 4. Event Service
**Pages**: EventsPage, EventDetailsPage, CreateEventPage

**Features**:
- Event listing (grid and calendar views)
- Monthly calendar with event markers
- Event registration tracking
- Capacity management
- Date range picker
- Location management
- Free and paid events
- Event image uploads

### 5. Marketplace
**Pages**: MarketplacePage, ProductDetailsPage, CartPage, OrdersPage

**Features**:
- Product catalog with search and filters
- Product details with image gallery
- Shopping cart with quantity management
- Order summary and checkout
- Order history with download receipts
- Stock status tracking
- Product reviews and ratings
- Pricing and discount display

### 6. Forum
**Pages**: ForumPage, PostDetailsPage

**Features**:
- Discussion thread listing
- Post creation with categories and tags
- Voting system (upvote/downvote)
- Comment system
- Post status (Active, Solved, Closed)
- View and engagement metrics
- Rich text content
- User avatars and roles

### 7. Notifications
**Pages**: NotificationsPage

**Features**:
- Notification center with filtering
- Read/unread status management
- Multiple notification types
- Timestamp display
- Mark as read functionality
- Delete notifications
- Icon-based categorization

### 8. Settings
**Pages**: SettingsPage

**Sections**:
- **Profile**: Personal information, avatar upload, bio
- **Notifications**: Email and push notification preferences
- **Security**: Password change, 2FA setup
- **Billing**: Payment methods, billing history
- **Preferences**: Language, timezone, theme selection

## Layout Components

### Sidebar
- Collapsible navigation
- Active route highlighting with motion indicator
- Icon-based menu items
- Smooth expand/collapse animation

### Navbar
- Global search bar
- Shopping cart indicator with badge
- Notifications dropdown with unread count
- User profile dropdown with quick actions

### MainLayout
- Responsive layout with dynamic sidebar width
- Consistent padding and spacing
- Smooth transitions

## Key UI Patterns

### Cards
- Rounded corners (16-24px)
- Subtle shadows
- Hover effects with scale/shadow changes
- Consistent padding

### Buttons
- Primary: Indigo gradient
- Secondary: Border with hover fill
- Ghost: Transparent with hover background
- Icon buttons with proper touch targets

### Forms
- Labeled inputs with clear hierarchy
- Floating labels where appropriate
- Validation states
- Helper text and error messages
- File upload zones with drag & drop

### Empty States
- Centered layout
- Icon representation
- Clear messaging
- Call-to-action buttons

### Loading States
- Skeleton screens (can be added)
- Smooth transitions
- Progress indicators

## Animations

### Motion Library Integration
- Page transitions
- List item stagger animations
- Hover and tap interactions
- Layout animations (sidebar collapse)
- Smooth opacity and position changes

### Key Animation Patterns
- **Fade in + Slide up**: List items, cards
- **Layout animations**: Sidebar width changes
- **Stagger children**: Dashboard cards, notification lists
- **Hover scale**: Cards, buttons
- **Progress bars**: Quiz completion, event capacity

## Responsive Design

### Breakpoints
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

### Mobile Adaptations
- Collapsible sidebar → Bottom navigation (can be enhanced)
- Stacked layouts instead of grids
- Touch-friendly tap targets (min 44px)
- Simplified navigation
- Responsive tables and cards

## Data Structure Examples

### Course
```typescript
{
  id: number
  title: string
  description: string
  price: number
  duration: string
  rating: number
  students: number
  image: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  category: string
}
```

### Quiz
```typescript
{
  id: number
  title: string
  description: string
  questions: Question[]
  duration: string
  passingScore: number
  difficulty: string
  category: string
}

interface Question {
  id: string
  content: string
  type: 'single' | 'multiple' | 'text'
  answers: Answer[]
}
```

### Event
```typescript
{
  id: number
  name: string
  description: string
  type: string
  dateDebut: Date
  dateFin: Date
  lieu: string
  capaciteMax: number
  enrolled: number
  prix: number
}
```

### Product
```typescript
{
  id: number
  name: string
  description: string
  price: number
  stockQuantity: number
  imageUrl: string
  status: 'Available' | 'Low Stock' | 'Out of Stock'
  rating: number
  sales: number
}
```

### Forum Post
```typescript
{
  id: number
  title: string
  content: string
  category: string
  tags: string[]
  author: string
  votes: number
  comments: number
  views: number
  status: 'Active' | 'Solved' | 'Closed'
  createdAt: Date
}
```

## Best Practices Implemented

### Code Organization
- Feature-based file structure
- Consistent naming conventions
- Type safety with TypeScript
- Reusable components

### Performance
- Lazy loading with React Router (can be added)
- Optimized images with proper sizing
- Minimal re-renders with proper state management
- Debounced search inputs (can be added)

### Accessibility
- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance
- Focus indicators

### User Experience
- Loading states for async operations
- Error handling with user-friendly messages
- Toast notifications for actions
- Confirmation dialogs for destructive actions
- Empty states with clear CTAs

## Future Enhancements

### Backend Integration
- Connect to Spring Boot microservices
- Real-time updates with WebSockets
- Authentication and authorization
- API error handling

### Additional Features
- Advanced search with filters
- User profile pages
- Course progress tracking
- Certificate generation
- Live chat support
- Video player integration
- File upload/download
- Analytics dashboard
- Admin panel

### Performance Optimizations
- Code splitting
- Image optimization and lazy loading
- Virtual scrolling for long lists
- Service worker for offline support
- Caching strategies

### Accessibility Improvements
- Screen reader optimization
- Keyboard shortcuts
- High contrast mode
- Font size controls
- RTL support

## Development Guidelines

### Adding New Pages
1. Create page component in `/src/app/pages`
2. Add route in `/src/app/routes.tsx`
3. Add navigation item in Sidebar if needed
4. Implement responsive design
5. Add proper TypeScript types

### Styling Conventions
- Use Tailwind utility classes
- Follow the 8px spacing grid
- Use design system colors
- Maintain consistent border radius
- Apply hover/focus states

### State Management
- Local state with useState for component-specific data
- Context API for shared state (can be added)
- React Router for URL state
- Form state with react-hook-form (already installed)

## Resources

### Design Inspiration
- Coursera
- Udemy
- Notion
- Stripe Dashboard

### Documentation
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [React Router](https://reactrouter.com)
- [Recharts](https://recharts.org)
- [Motion](https://motion.dev)

---

Built with ❤️ for modern e-learning experiences.
