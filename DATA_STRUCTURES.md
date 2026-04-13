# Local Data Structures

This document maps the most important local, database-like structures in the codebase.

The project does not use a server database in these areas. Instead, it relies on:
- static TypeScript data
- browser `localStorage`
- React state
- typed collections like `Array`, `Set`, and `Record`

## Arrays

### [lib/data.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\data.ts)
- `businesses: Business[]`
  - Primary seed dataset for the marketplace.
- `categories: Category[]`
  - Lightweight category list used for discovery UI.
- `products: ProductOrService[]`
  - Per-business product collection.
- `services: ProductOrService[]`
  - Per-business service collection.
- `reviews: Review[]`
  - Seed review collection attached to each business.
- `images: string[]`
  - Image paths for products, services, and businesses.

### [lib/auth-store.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\auth-store.ts)
- `getAllUsers(): User[]`
  - Reads the stored user array from `localStorage`.
- `const users = authStore.getAllUsers()`
  - In-memory user list used for lookup, creation, and verification.

### [hooks/use-reviews.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-reviews.ts)
- `const [reviews, setReviews] = useState<Review[]>([])`
  - React state holding visible reviews for one business.
- `const allReviews: StoredReview[] = stored ? JSON.parse(stored) : []`
  - Full review array loaded from `localStorage`.
- `const businessReviews = allReviews.filter(...).map(...)`
  - Derived array containing only one business's UI-facing reviews.
- `allReviews.push(newStoredReview)`
  - Appends a new stored review record before persistence.

### [app/page.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\app\page.tsx)
- `const [businessesWithReviews, setBusinessesWithReviews] = useState(businesses)`
  - Live business array combining seed data and stored user reviews.
- `const [userReviews, setUserReviews] = useState<Array<{ ... }>>([])`
  - User-specific review history for reports.
- `const allStoredReviews = stored ? JSON.parse(stored) : []`
  - Full stored review array loaded from browser storage.
- `const combinedReviews = [...userReviews, ...business.reviews]`
  - Merged array of stored and seed reviews.
- `const featuredBusinesses = businessesWithReviews.sort(...).slice(0, 5)`
  - Derived array for the featured section.

## Sets

### [hooks/use-bookmarks.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-bookmarks.ts)
- `parseStoredBookmarks(stored: string | null): Set<string>`
  - Parses persisted bookmark data into a typed set.
- `const [bookmarks, setBookmarks] = useState<Set<string>>(new Set<string>())`
  - In-memory bookmark collection keyed by business ID.
- `return new Set<string>(parsed.filter(...))`
  - Rebuilds a clean set from stored JSON array data.
- `const next = new Set(prev)`
  - Copies the existing set before add/remove updates.

### [app/page.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\app\page.tsx)
- `const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())`
  - Tracks which business cards have expanded review sections.
- `const next = new Set(prev)`
  - Used when toggling expanded review state.

### [components/report-modal.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\components\report-modal.tsx)
- `const reviewedBusinessIds = [...new Set(userReviews.map((r) => r.businessId))]`
  - Deduplicates business IDs from the user's review history.

## Records

### [app/page.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\app\page.tsx)
- `const CATEGORY_COLORS: Record<Category, string>`
  - Typed key-value map from category name to badge color classes.

### [components/report-modal.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\components\report-modal.tsx)
- `const CATEGORY_COLORS: Record<string, string>`
  - Category-to-style map for report UI.
- `const CHART_COLORS: Record<string, string>`
  - Category-to-hex-color map for charts.
- `userReviews.reduce<Record<string, typeof userReviews>>((acc, review) => ...)`
  - Groups reviews by `businessId`.
- `bookmarkedBusinesses.reduce<Record<string, number>>((acc, b) => ...)`
  - Counts bookmarks by category.
- `userReviews.reduce<Record<string, number>>((acc, review) => ...)`
  - Counts reviews by category.

## Interfaces And Type Definitions

### [lib/data.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\data.ts)
- `type Category`
  - Union type describing valid business categories.
- `interface Review`
  - Base review shape used throughout the UI.
- `interface ProductOrService`
  - Shared structure for product and service entries.
- `interface Business`
  - Main business record schema.

### [lib/auth-store.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\auth-store.ts)
- `interface User`
  - Stored user account shape.
- `interface Session`
  - Stored auth session shape.

### [hooks/use-reviews.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-reviews.ts)
- `interface StoredReview extends Review`
  - Review record with storage-only metadata like `businessId` and `timestamp`.

## Generics

### [hooks/use-bookmarks.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-bookmarks.ts)
- `Set<string>`
  - Typed bookmark ID collection.
- `useState<Set<string>>`
  - React state generic for bookmark storage.

### [hooks/use-reviews.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-reviews.ts)
- `useState<Review[]>`
  - React state generic for business reviews.
- `StoredReview[]`
  - Typed array of persisted review records.

### [lib/auth-store.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\auth-store.ts)
- `User[]`
  - Typed array of stored users.
- `Session | null`
  - Nullable session return type for browser auth state.
- `User | undefined`
  - Lookup return type for email-based user queries.

### [app/page.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\app\page.tsx)
- `Record<Category, string>`
  - Typed category color mapping.
- `useState<Set<string>>`
  - React state generic for expanded review IDs.
- `useState<Array<{ businessId: string; user: string; comment: string; stars: number; timestamp: number }>>`
  - React state generic for per-user stored review history.

### [components/report-modal.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\components\report-modal.tsx)
- `Record<string, string>`
  - Typed color/style lookup objects.
- `reduce<Record<string, typeof userReviews>>`
  - Typed review grouping accumulator.
- `reduce<Record<string, number>>`
  - Typed counting accumulator for analytics.

## Storage-Like Objects

### [lib/auth-store.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\auth-store.ts)
- `authStore`
  - Object acting like a local data access layer for users and session state.

## Classes

### Important Files Reviewed
- No core app-defined classes were found in the main local data files.
- The app favors functions, interfaces, arrays, sets, and object literals instead.

## Summary By File

### [lib/data.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\data.ts)
- Main schema definitions
- Main seed arrays
- Core business dataset

### [lib/auth-store.ts](c:\Users\16367\Downloads\CommunityCartFBLA\lib\auth-store.ts)
- Local user/session persistence
- Typed auth records
- Array-backed browser storage

### [hooks/use-bookmarks.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-bookmarks.ts)
- Bookmark persistence
- `Set<string>` usage
- JSON array to set conversion

### [hooks/use-reviews.ts](c:\Users\16367\Downloads\CommunityCartFBLA\hooks\use-reviews.ts)
- Review persistence
- Stored review metadata
- Business-specific array filtering

### [app/page.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\app\page.tsx)
- Aggregates seed data with stored reviews
- Tracks expanded items with a set
- Maintains user review history for reports

### [components/report-modal.tsx](c:\Users\16367\Downloads\CommunityCartFBLA\components\report-modal.tsx)
- Derived analytics structures
- `Record`-based grouping and counting
- Deduplication with `Set`
