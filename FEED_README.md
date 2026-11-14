# Feed Feature — Full Documentation

Everything we built for the feed (posts, likes, comments) — backend microservice, gateway proxy, and React frontend.

---

## Architecture Overview

```
Browser (React)
    │
    │  HTTPS (Bearer token)
    ▼
ms-gateway (:443)          ← NestJS gateway, strips JWT, injects X-User-Id / X-User-Role headers
    │
    │  HTTP (internal docker network)
    ▼
ms-feed-posts (:3000)     ← standalone NestJS microservice
    │
    ▼
PostgreSQL (feed_posts)    ← dedicated database, port 5434
```

The gateway authenticates the request (JWT), extracts the **auth account ID** from the token as `req.user.id`, and forwards it to the feed microservice via `X-User-Id` and `X-User-Role` headers. The feed service never touches JWT — it trusts the headers from the gateway.

Both `USER` and `COMPANY` roles can access all feed endpoints.

---

## Backend — ms-feed-posts

### Database Entities

**PostEntity** (`posts` table)
| Column     | Type          | Notes                                    |
|------------|---------------|------------------------------------------|
| id         | UUID (PK)     | Auto-generated                           |
| authorId   | UUID nullable | The **auth account ID** of the creator   |
| authorRole | varchar(16)   | `"USER"` or `"COMPANY"`                  |
| content    | varchar(2000) | Post body text — NO title field          |
| createdAt  | timestamp(3)  | Auto-set on insert                       |
| updatedAt  | timestamp     | Auto-set on update                       |

Indexes: `(createdAt, id)` for cursor pagination, `(authorId)` for author filtering.

**LikeEntity** (`likes` table)
| Column    | Type          | Notes                                  |
|-----------|---------------|----------------------------------------|
| id        | UUID (PK)     |                                        |
| postId    | UUID (FK)     | CASCADE delete when post is removed    |
| accountId | UUID          | Auth account ID of the liker           |
| createdAt | timestamp(3)  |                                        |

Unique constraint: `(postId, accountId)` — one like per user per post.

**CommentEntity** (`comments` table)
| Column    | Type           | Notes                                  |
|-----------|----------------|----------------------------------------|
| id        | UUID (PK)      |                                        |
| postId    | UUID (FK)      | CASCADE delete when post is removed    |
| accountId | UUID           | Auth account ID of commenter           |
| content   | varchar(1000)  | Comment text                           |
| createdAt | timestamp(3)   |                                        |
| updatedAt | timestamp(3)   |                                        |

**AttachmentsEntity** (`attachments` table)
| Column       | Type     | Notes                             |
|--------------|----------|-----------------------------------|
| id           | UUID (PK)|                                   |
| objectKey    | string   | Unique storage key                |
| originalName | string   | Original filename                 |
| mimeType     | string   |                                   |
| size         | integer  | Bytes                             |
| createdAt    | date     |                                   |
| post         | FK       | CASCADE delete with post          |

### API Endpoints (ms-feed-posts, port 3000)

All endpoints receive identity via headers, NOT JWT:
- `X-User-Id` — the auth account UUID
- `X-User-Role` — `"USER"` or `"COMPANY"`

#### Posts

| Method   | Path            | Description                    | Auth Header Used           |
|----------|-----------------|--------------------------------|----------------------------|
| `GET`    | `/posts`        | List posts (paginated)         | `X-User-Id` as viewerId   |
| `POST`   | `/posts`        | Create a post                  | `X-User-Id` + `X-User-Role` |
| `GET`    | `/posts/:id`    | Get single post                | `X-User-Id` as viewerId   |
| `PATCH`  | `/posts/:id`    | Update own post                | `X-User-Id` for ownership  |
| `DELETE` | `/posts/:id`    | Delete own post                | `X-User-Id` for ownership  |

**GET /posts** query params:
- `limit` (1–50, default 20)
- `cursor` (opaque string for pagination)
- `authorId` (UUID, optional — filter by author)

**Response shape (FeedPage):**
```json
{
  "items": [
    {
      "id": "uuid",
      "authorId": "uuid (auth account ID)",
      "authorRole": "USER",
      "content": "post text",
      "createdAt": "2026-11-13T...",
      "updatedAt": "2026-11-13T...",
      "likeCount": 5,
      "likedByMe": true,
      "commentCount": 3,
      "recentComments": [ /* last 3 comments */ ],
      "attachments": [
        {
          "id": "uuid",
          "originalName": "photo.jpg",
          "mimeType": "image/jpeg",
          "size": 123456,
          "url": "/posts/{postId}/attachments/{id}/download"
        }
      ]
    }
  ],
  "nextCursor": "opaque-string-or-null",
  "hasMore": true
}
```

**POST /posts** body:
```json
{ "content": "My post text (max 2000 chars)" }
```

**PATCH /posts/:id** body:
```json
{ "content": "Updated text" }
```

#### Likes

| Method | Path                  | Description           |
|--------|-----------------------|-----------------------|
| `POST` | `/posts/:id/like`    | Toggle like on/off    |

Returns `{ "liked": true }` or `{ "liked": false }`. Same user calling twice = unlike.

#### Comments

| Method   | Path                                    | Description         |
|----------|-----------------------------------------|---------------------|
| `POST`   | `/posts/:postId/comments`              | Create comment      |
| `GET`    | `/posts/:postId/comments`              | List comments (paginated) |
| `PATCH`  | `/posts/:postId/comments/:commentId`   | Update own comment  |
| `DELETE` | `/posts/:postId/comments/:commentId`   | Delete own comment  |

**POST body:** `{ "content": "comment text (max 1000 chars)" }`

**GET query params:** `limit` (1–50, default 20), `cursor`

**Response (CommentPage):**
```json
{
  "items": [
    {
      "id": "uuid",
      "postId": "uuid",
      "accountId": "uuid (auth account ID)",
      "content": "comment text",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "nextCursor": "...",
  "hasMore": false
}
```

#### Attachments

| Method | Path                                          | Description                        |
|--------|-----------------------------------------------|------------------------------------|
| `POST` | `/posts/:id/attachments`                     | Upload files (multipart/form-data) |
| `GET`  | `/posts/:id/attachments`                     | List attachments for a post        |
| `GET`  | `/posts/:id/attachments/:attachmentId/download` | Stream/download a single file   |

**Upload** — `POST /posts/:id/attachments` (multipart/form-data, field name: `files`):
- Only the post author can upload
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `video/mp4`, `application/pdf`
- Limits: 5 MB per image, 50 MB per video, 10 MB per PDF, 100 MB total per post
- Max 10 images, 2 videos per post
- Files are stored in MinIO (internal object storage, port 9000)
- Server validates actual file bytes with `file-type` library (not just the extension)

**Response shape (AttachmentResponse):**
```json
{
  "id": "uuid",
  "originalName": "photo.jpg",
  "mimeType": "image/jpeg",
  "size": 123456,
  "url": "/posts/{postId}/attachments/{id}/download"
}
```

The `url` field is a **relative path** through the gateway — the frontend prepends `https://localhost`.

**Download** — `GET /posts/:id/attachments/:attachmentId/download`:
- Streams the file directly from MinIO through the feed service and gateway
- Sets `Content-Type`, `Content-Disposition: inline`, and `Cache-Control: public, max-age=86400`

**Storage architecture:**
```
Browser  →  Gateway (pipes raw multipart stream)  →  ms-feed-posts (parses with multer)  →  MinIO
Browser  ←  Gateway (pipes stream response)       ←  ms-feed-posts (getObject from MinIO) ←  MinIO
```

The gateway does NOT parse the multipart upload — it pipes the raw request stream to the feed service using `UploadRequestStream` (a PassThrough transform). This avoids buffering large files in the gateway's memory.

### How Cursor Pagination Works

We use **keyset pagination** (not offset-based). The cursor encodes the `createdAt` timestamp and `id` of the last item. The query fetches `limit + 1` rows, checks if there's an extra row (meaning there's a next page), and returns the opaque cursor for the client to pass back.

This is more efficient than OFFSET/LIMIT because:
- No need to skip N rows on each page
- Consistent results even when new posts are added between pages
- Uses the `(createdAt, id)` index directly

### Ownership / Authorization

- `createPost` — anyone authenticated (USER or COMPANY)
- `updatePost` / `deletePost` — only the author (`post.authorId === X-User-Id`)
- `toggleLike` — anyone authenticated
- `createComment` — anyone authenticated
- `updateComment` — only the commenter (`comment.accountId === X-User-Id`)
- `deleteComment` — the commenter OR the post author (`post.authorId === X-User-Id`) — post authors can moderate comments on their posts

The service throws `ForbiddenException` if a non-owner tries to edit/delete.

### Database Config

```
host: FEED_DB_HOST (default: 'localhost', in docker: 'feed-db' or similar)
port: FEED_DB_PORT (default: 5434)
user: POSTGRES_USER
pass: POSTGRES_PASSWORD
database: feed_posts
```

Configured in `app.module.ts` with TypeORM. Uses `synchronize: true` (auto-creates tables from entities).

---

## Gateway — ms-gateway (Posts Controller)

File: `backend/ms-gateway/app/src/posts/posts.controller.ts`

The gateway is a **transparent proxy** to `http://ms-feed-posts:3000/posts`. It:
1. Authenticates the request with `AuthNestGuard` (validates JWT)
2. Checks role with `RolesGuard` — allows both `USER` and `COMPANY`
3. Extracts `req.user.id` (auth account ID from JWT) and `req.user.role`
4. Forwards the request to the feed microservice with `X-User-Id` and `X-User-Role` headers
5. Returns the microservice response as-is

The gateway DTOs (`CreatePostDto`, `UpdatePostDto`) only have a `content` field — the gateway validates and strips unknown fields before forwarding.

Key detail: **the gateway strips the JWT** and sends plain headers. The feed microservice has zero knowledge of authentication — it only reads `X-User-Id` and `X-User-Role`.

---

## Frontend

### Tech Stack
- React 18 + TypeScript + Vite
- Tailwind CSS 4 + DaisyUI 5
- `@tanstack/react-query` v5 for data fetching / caching / mutations
- `axios` for HTTP requests
- `date-fns` for relative timestamps
- `lucide-react` for icons

### File Structure

```
frontend/src/
├── Services/
│   ├── FeedTypes.ts          # TypeScript interfaces matching backend responses
│   └── FeedService.ts        # Axios API functions (all feed endpoints)
├── Pages/FeedPage/
│   ├── FeedPage.tsx           # Main page: composer + post list + pagination
│   ├── PostComposer.tsx       # Create-post form with avatar and char count
│   ├── PostCard.tsx           # Single post display with author info
│   ├── PostActions.tsx        # Like, comment toggle, edit/delete menu
│   ├── CommentSection.tsx     # Comment input + comment list (max 2 preview, expandable)
│   ├── CommentItem.tsx        # Single comment with edit/delete for owner
│   ├── FeedSkeleton.tsx       # Loading placeholder skeletons
│   └── useAuthorProfile.ts   # Hook to resolve author name/image + JWT auth ID helper
│   └── useFeedQueries.ts     # All React Query hooks (queries + mutations)
```

### How Requests Flow (Frontend → Backend)

```
FeedService.ts uses apiClient (from Services/api.ts)
    │
    │  apiClient automatically adds:
    │    - Authorization: Bearer <token>
    │    - X-User-Id: <decoded from JWT>
    │
    ▼
Gateway (/posts/*) validates JWT, forwards to ms-feed-posts
```

The `apiClient` (in `Services/api.ts`) has an interceptor that:
1. Gets the JWT token from `localStorage.getItem("token")`
2. Decodes the JWT payload to extract the auth account ID
3. Attaches `Authorization: Bearer <token>` and `X-User-Id: <auth-id>` headers

### FeedTypes.ts — TypeScript Interfaces

These mirror the backend response shapes exactly:

- `FeedPost` — matches `PostResponse` from backend (includes `attachments: FeedAttachment[]`)
- `FeedComment` — matches `CommentResponse`
- `FeedAttachment` — `{ id, originalName, mimeType, size, url }`
- `FeedPage` — `{ items, nextCursor, hasMore }`
- `CommentPage` — `{ items, nextCursor, hasMore }`
- `CreatePostBody` / `UpdatePostBody` — `{ content: string }`
- `CreateCommentBody` — `{ content: string }`
- `LikeResponse` — `{ liked: boolean }`

### FeedService.ts — API Functions

Each function wraps an axios call:

| Function        | HTTP                            | Description             |
|-----------------|---------------------------------|-------------------------|
| `getFeedPosts`  | `GET /posts`                    | Paginated feed          |
| `getPost`       | `GET /posts/:id`                | Single post             |
| `createPost`    | `POST /posts`                   | Create post             |
| `updatePost`    | `PATCH /posts/:id`              | Update post             |
| `deletePost`    | `DELETE /posts/:id`             | Delete post             |
| `toggleLike`    | `POST /posts/:id/like`          | Toggle like             |
| `getComments`   | `GET /posts/:postId/comments`   | Paginated comments      |
| `createComment` | `POST /posts/:postId/comments`  | Add comment             |
| `updateComment` | `PATCH /posts/:postId/comments/:commentId` | Edit comment |
| `deleteComment` | `DELETE /posts/:postId/comments/:commentId` | Remove comment |
| `uploadAttachments` | `POST /posts/:postId/attachments` (multipart) | Upload files to post |

### useFeedQueries.ts — React Query Hooks

This is where the caching, pagination, and optimistic updates live.

**Queries:**
- `useFeedPosts(authorId?)` — `useInfiniteQuery` for the paginated feed. Fetches 20 posts per page. `getNextPageParam` reads `nextCursor` from the response.
- `usePostComments(postId, enabled)` — `useInfiniteQuery` for comments, only runs when `enabled=true` (when the comment section is expanded).

**Cache keys include auth ID** — `feedKey()` and `commentsKey()` embed `getAuthIdFromToken()` in the query key so switching accounts gives each user their own cache (prevents stale data from the previous user showing up).

**Mutations:**
- `useCreatePost()` — accepts `{ body, files? }`. Creates the post first, then uploads attachments if any. Invalidates feed cache on success.
- `useUpdatePost()` — invalidates feed cache
- `useDeletePost()` — invalidates feed cache
- `useToggleLike()` — **optimistic update**: immediately flips `likedByMe` and adjusts `likeCount` in the cache, then rolls back on error
- `useCreateComment(postId)` — invalidates both comments and feed cache (to update `commentCount`)
- `useUpdateComment(postId)` — invalidates comments cache
- `useDeleteComment(postId)` — **optimistic update**: removes the comment from cache instantly, decrements `commentCount`, removes from `recentComments`. Rolls back on error.

**How optimistic like works:**
1. `onMutate`: cancels in-flight queries, snapshots current data, flips `likedByMe` and `likeCount` in cache
2. `onError`: restores the snapshot (rollback)
3. `onSettled`: refetches feed to get server truth

### useAuthorProfile.ts — Resolving Author Names

The core challenge: `post.authorId` is the **auth account ID** (from JWT), but the user profile has a **different ID** (user entity UUID). These are two different UUIDs in two different services.

**`getAuthIdFromToken()`** — utility function that decodes the JWT payload from localStorage and extracts the auth account ID. This is the same ID stored in `post.authorId`. Note: this does NOT verify the JWT signature — it's only used for UI decisions (show/hide edit buttons). The real security is enforced server-side by the gateway's `jwtService.verifyAsync()`.

**`useAuthorProfile(authorId, authorRole)`** hook:
- **Current user** (authorId matches JWT auth ID): returns name and image from Zustand stores (`useUserStore` for USER, `useCompanyStore` for COMPANY). This has full name + profile image.
- **Other USER posts**: calls `GET /users/byAuth/:authId` — a gateway endpoint we added that uses `{ cmd: 'profile' }` (finds by authId) — returns full profile with firstname, lastname, and image.
- **Other COMPANY posts**: calls `GET /company/byOwner/:authId` — calls `/companies/owner/:authId` internally — returns company name and logo.
- **Fallback**: if either lookup fails, falls back to `GET /auth/getUser/:id` for username only.

The hook uses React Query with 5-minute `staleTime` to cache profile lookups.

### ID Mismatch — Critical Concept

This is the trickiest part of the whole feed feature:

```
Auth Service (ms-auth)         User Service (ms-user)
┌──────────────────┐          ┌──────────────────────┐
│ id: "abc-123"    │ ←──────→ │ id: "xyz-789"        │
│ username: "omar" │          │ authId: "abc-123"    │
│ email: ...       │          │ firstname: "Omar"    │
│ role: "USER"     │          │ lastname: "..."      │
└──────────────────┘          │ image: "..."         │
                              └──────────────────────┘
```

- **Auth account ID** (`abc-123`): what the JWT contains, what `X-User-Id` sends, what `post.authorId` stores
- **User profile ID** (`xyz-789`): a separate UUID in the user service, linked via `authId` column

The Zustand store (`useUserStore`) stores `user.id = "xyz-789"` (the profile UUID), NOT the auth ID.

So for ownership checks (is this my post?), we compare `post.authorId` against the **JWT auth ID**, not `user.id`:
```typescript
const authId = getAuthIdFromToken();
const isOwner = post.authorId === authId;  // correct
// NOT: post.authorId === user.id          // wrong — different IDs!
```

This comparison is used in `PostCard.tsx`, `PostActions.tsx`, and `CommentItem.tsx`.

### Component Breakdown

**FeedPage.tsx** — The main container:
- Renders `PostComposer` at top
- Calls `useFeedPosts()` for the infinite query
- Flattens all pages into a single posts array
- Shows loading skeleton, error state with retry, or empty state
- "Load more" button at bottom when `hasNextPage` is true

**PostComposer.tsx** — Create post form:
- Shows current user's avatar (from Zustand store — uses `company.logoUrl` for COMPANY role)
- Colored ring: orange for USER, blue for COMPANY
- Textarea with 2000 char limit and counter
- **File attachment picker** (Paperclip icon): accepts images (jpeg/png/webp), videos (mp4), PDFs
  - Max 10 files per post
  - Shows thumbnail previews for images, file-type icons for videos/PDFs
  - Remove button on each file (X on hover)
  - File count indicator (e.g. "3/10 files")
- Submit on button click or Ctrl+Enter
- Flow: creates post first → uploads attachments to the new post ID → invalidates feed
- Content and files preserved on failure (doesn't clear until success)
- Disables submit while mutation is pending (prevents duplicates)

**PostCard.tsx** — Post display:
- Resolves author name/image with `useAuthorProfile(post.authorId, post.authorRole)`
- Colored ring on avatar: orange for USER (`ring-global`), blue for COMPANY (`ring-blue-500`)
- **Clickable author name/avatar** — navigates to their profile page (uses `profileUrl` from `useAuthorProfile`)
- Relative time with `formatDistanceToNow` (e.g. "5 minutes ago")
- "(edited)" indicator when `updatedAt > createdAt` by >1 second
- **Attachment gallery** (if post has attachments):
  - Images: responsive grid (1/2/3 columns), clickable to open full size
  - Videos: native `<video>` player with controls
  - PDFs/docs: download link with file name, size, and download icon
- Inline edit mode with textarea + Save/Cancel
- `PostActions` and expandable `CommentSection` below

**PostActions.tsx** — Action bar:
- Like button with heart icon (filled orange when liked), count
- Comment toggle button with count
- Three-dot menu (only for post owner) with Edit and Delete
- Delete confirmation modal with "Cancel" / "Delete" buttons
- Click-outside-to-close on the dropdown menu

**CommentSection.tsx** — Comments area:
- Input field with send button (submit on Enter)
- Shows max **2 comments** by default from `post.recentComments`
- "View all X comments" button that expands to load full paginated comments
- When expanded, "Load more comments" button for cursor pagination
- After creating a comment, auto-expands if collapsed

**CommentItem.tsx** — Single comment:
- Author name from `useAuthorProfile`
- Relative timestamp + "(edited)" indicator
- Owner gets Edit (inline textarea) and Delete buttons
- Non-owners see just the comment text

**FeedSkeleton.tsx** — Loading state:
- 3 animated placeholder cards matching PostCard layout
- Gray pulsing bars for avatar, name, text lines, actions

### Routing

Both USER and COMPANY roles access the feed:

```
USER:    /home       → FeedPage (inside UserLayout)
COMPANY: /company/home → FeedPage (inside CompanyLayout)
```

Added in `AppRoutes.tsx`. The sidebar nav items were updated in `NavItems.tsx`:
- USER sidebar: "Home" pointing to `/home`
- COMPANY sidebar: "Feed" pointing to `/company/home`

### React Query Setup

We added `QueryClientProvider` wrapping the app in `App.tsx`:
```tsx
const queryClient = new QueryClient();
// ...
<QueryClientProvider client={queryClient}>
  <AppRoutes />
</QueryClientProvider>
```

`@tanstack/react-query` v5 was already installed but had no provider — we set it up.

### Styling

- Tailwind CSS 4 with project theme colors: `--color-global: #f97316` (orange), `--color-global-hover: #ea580c`
- Used as `bg-global`, `text-global`, `hover:bg-global-hover` etc.
- Cards use `bg-white border border-gray-200` (no rounded corners matching the project style)
- Responsive: `max-w-2xl mx-auto` centers the feed, works at phone width
- DaisyUI available but we stuck with Tailwind utilities for this feature

---

## Quick Reference — What To Say If Asked

**"How does the feed work?"**
> The feed is a standalone NestJS microservice (ms-feed-posts) with its own PostgreSQL database. The gateway proxies all `/posts/*` requests to it, stripping the JWT and forwarding the user identity via `X-User-Id` and `X-User-Role` headers. Both USER and COMPANY roles can create posts, like, and comment.

**"How is pagination implemented?"**
> Cursor-based (keyset) pagination. The cursor encodes the last item's `createdAt` timestamp and `id`. The backend fetches `limit + 1` rows to check for a next page. On the frontend, `useInfiniteQuery` from React Query manages the pages and exposes `fetchNextPage` / `hasNextPage`.

**"How do likes work?"**
> Toggle endpoint — `POST /posts/:id/like`. If you haven't liked it, it creates a like. If you already liked it, it removes the like. Returns `{ liked: boolean }`. Frontend uses optimistic updates — the heart fills immediately and count changes, then syncs with server.

**"Why is the author ID from JWT different from the user profile ID?"**
> The auth service and user service have separate UUIDs. The user entity has both `id` (its own PK) and `authId` (linking to the auth account). The feed stores the auth account ID as `authorId`. The Zustand store saves the user profile's `id`, not the auth ID. So for ownership checks, we decode the auth ID from the JWT token and compare that.

**"How do you show the author's name on posts?"**
> For the current user: we use the Zustand store which has their full name and image. For other USER posts: we call `GET /users/byAuth/:authId` — a gateway endpoint we added that calls the user service's `{ cmd: 'profile' }` (finds by authId) — returns full profile with firstname, lastname, and image. For COMPANY posts: we call `GET /company/byOwner/:authId` — calls `/companies/owner/:authId` internally — returns company name and logo. Fallback: `GET /auth/getUser/:id` for username only.

**"What validation exists?"**
> Backend: DTOs use class-validator — content is trimmed, required, max 2000 chars (posts) / 1000 chars (comments). Gateway validates with `ValidationPipe` and strips unknown fields. UUID params are validated with `ParseUUIDPipe`. Frontend: textarea has `maxLength`, submit is disabled when empty or pending.
