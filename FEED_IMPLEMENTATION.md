# Feed Feature — Full Implementation Reference

This document explains every feature and fix implemented on the `feature/feed` branch: **why** it was needed, **how** it was built, and **why** each technical decision was made.

---

## Architecture Overview

The feed system is split across three layers:

```
Browser (React + React Query)
        ↓  REST
ms-gateway (NestJS — public-facing API server)
        ↓  HTTP (axios)
ms-feed-posts (NestJS — internal feed microservice)
        ↓  TypeORM
PostgreSQL + MinIO (object storage)
```

The gateway is the only public entrypoint. It:
- Authenticates the user (JWT → `req.user`)
- Validates request bodies with DTOs
- Forwards requests to `ms-feed-posts` using `HttpService` (axios)
- Calls `ms-chat` for friend lists and notifications
- Calls `ms-user` via **NestJS TCP transport** for profile lookups

`ms-feed-posts` is a pure internal service — it has no authentication. The gateway proves identity by injecting `X-User-Id` and `X-User-Role` as trusted headers.

**Why this split?** It follows the project's existing microservice pattern. The feed service only knows about posts, comments, likes, and attachments. Auth, notifications, and friend resolution are gateway concerns.

---

## 1. Security Fix — COMPANY Notification Links

### Why
When a COMPANY account posted and someone liked or commented on that post, the notification link that was sent was always `/posts/:id`. On the frontend, company posts live at `/company/posts/:id`. Clicking the notification would navigate to a 404.

### How
The `posts` table has an `authorRole` column (set when a post is created from `X-User-Role`). The fix passes this value back up through the response chain so the gateway can decide which URL to build.

**In `ms-feed-posts`:**
- `likes.service.ts` → `toggleLike()` now returns `{ liked, postAuthorId, postAuthorRole }`
- `comments.service.ts` → `createComment()` now returns `{ ...comment, postAuthorId, postAuthorRole, parentCommentAuthorId }`

**In `ms-gateway`:**
```ts
// Before (always wrong for companies):
const postLink = `/posts/${id}`;

// After (correct for both):
const postLink = result.postAuthorRole === 'COMPANY'
  ? `/company/posts/${id}`
  : `/posts/${id}`;
```

### Why this approach
The feed service already had the `authorRole` on the `PostEntity`. Returning it alongside the existing response fields added zero database queries — no extra round-trip, no new API call. The gateway builds the link; the feed service just reports the data.

---

## 2. Security Fix — Content-Disposition for File Downloads

### Why
The original attachment download endpoint served all files with `Content-Disposition: inline`. This means the browser tries to **render** the file in a tab rather than downloading it. For images this is fine, but PDFs can contain embedded JavaScript that executes in the browser's PDF renderer. Videos streamed inline could also expose the user to unexpected content. This is a known browser-based attack vector (PDF XSS).

### How
In `attachments.controller.ts`, the `downloadAttachment` handler now chooses the disposition based on MIME type:

```ts
const disposition = mimeType.startsWith('image/') ? 'inline' : 'attachment';
res.set({
  'Content-Disposition': `${disposition}; filename="${encodeURIComponent(originalName)}"`,
});
```

### Why this approach
Images are safe to render inline and it gives a better UX (view in browser rather than download). Everything else — PDF, video, any future document type — forces a download. `encodeURIComponent` on the filename prevents header injection if the original filename contains special characters.

---

## 3. Security Fix — Comment Body Validation with DTOs

### Why
The gateway's comment endpoints (`POST /posts/:id/comments` and `PATCH /posts/:id/comments/:commentId`) were reading `req.body` directly and forwarding it to the feed service without validation. This meant:
- No maximum length enforcement → a client could send a 10MB comment body
- No type checking → `content` could be a number or object instead of a string
- Extra fields (e.g., `isAdmin: true`) were silently forwarded to the internal service

### How
A new DTO was created: `backend/ms-gateway/app/src/posts/create-comment.dto.ts`

```ts
export class CreateCommentDto {
  @IsString()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @MaxLength(1000)
  content: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
```

Applied to the endpoints with:
```ts
@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
body: CreateCommentDto,
```

### Why these specific decorators
- `@IsString()` — rejects numbers, arrays, objects before they reach the service
- `@Transform(...trim())` — strips leading/trailing whitespace at the gateway level so the internal service always receives clean input
- `@MaxLength(1000)` — enforces a hard cap; `1000` matches the frontend `maxLength` attribute
- `@IsUUID()` — prevents injection via `parentId`; a non-UUID string in a TypeORM `findOneBy` query would just return `null` but it's cleaner to reject early
- `whitelist: true` — strips any extra fields the DTO doesn't declare, so they never reach the feed service
- `forbidNonWhitelisted: true` — returns a 400 instead of silently dropping unknown fields, making the API contract explicit to callers

---

## 4. Feature — Clickable Comment Author Profiles

### Why
Post authors on `PostCard` were already clickable — clicking the avatar or name navigated to their profile. Comments showed the same avatar + name but they were static text with no click target. Users expected the same behaviour everywhere.

### How
In `CommentItem.tsx`:

```tsx
const navigate = useNavigate();
const author = useAuthorProfile(comment.accountId, null);
const goToProfile = () => { if (author?.profileUrl) navigate(author.profileUrl); };

// Avatar becomes a button:
<button onClick={goToProfile} className="shrink-0 cursor-pointer">
  {/* avatar image or fallback icon */}
</button>

// Name becomes a button:
<button onClick={goToProfile} className="font-medium text-gray-700 hover:underline cursor-pointer">
  {author?.name ?? comment.accountId.slice(0, 8)}
</button>
```

### Why `useNavigate` and not an `<a>` tag
`useNavigate` is React Router's programmatic navigation. Using it keeps the app as a Single Page Application — no full page reload, no flash. An `<a href>` would also work but is less idiomatic in React Router and would lose client-side state.

### Why check `author?.profileUrl` before navigating
`useAuthorProfile` resolves the profile asynchronously. If the profile hasn't loaded yet or the user has no profile, `profileUrl` is `undefined`. Clicking before it loads would call `navigate(undefined)` which throws. The guard makes it a no-op until the data is ready.

---

## 5. Feature — Reply Notifications

### Why
When user A replied to user B's comment, user B received no notification. The only notification that fired was for the **post author** (if they weren't the replier). The person whose comment was replied to had no way of knowing.

### How
The fix tracks the original commenter's ID through the data pipeline:

**In `comments.service.ts` — `createComment()`:**
```ts
let parentCommentAuthorId: string | null = null;
if (parentId) {
  const parent = await this.commentRepository.findOneBy({ id: parentId });
  if (!parent) throw new NotFoundException('Parent comment not found');
  if (parent.postId !== postId) throw new BadRequestException('...');
  if (parent.parentId !== null) throw new BadRequestException('Replies cannot be nested more than one level');
  parentCommentAuthorId = parent.accountId;
}
// ... save comment ...
return { ...toCommentResponse(savedComment), postAuthorId, postAuthorRole, parentCommentAuthorId };
```

**In the gateway — `createComment()`:**
```ts
// First notification: post author
if (result.postAuthorId && result.postAuthorId !== req.user.id) {
  // send COMMENT_POST notification
}

// Second notification: original commenter (only if different from post author and self)
if (
  result.parentCommentAuthorId &&
  result.parentCommentAuthorId !== req.user.id &&
  result.parentCommentAuthorId !== result.postAuthorId
) {
  // send REPLY_COMMENT notification
}
```

### Why the double-exclusion guard
`result.parentCommentAuthorId !== result.postAuthorId` prevents double-notifying someone who both wrote the post and wrote the comment being replied to. Without this, they'd get a `COMMENT_POST` notification AND a `REPLY_COMMENT` notification for the same event.

### Why validate nesting depth in the service
`if (parent.parentId !== null) throw BadRequest(...)` enforces a maximum reply depth of 1 at the database layer. Without this, the UI could theoretically send `parentId` pointing to a reply, creating infinite nesting. The check happens in the service (not the DTO) because knowing whether a comment is a reply requires a database lookup.

---

## 6. Feature — Friends-First Feed (All Tab)

### Why
The original "All" tab showed every post from every user in pure reverse-chronological order. If you had friends, their posts were mixed in with strangers' posts sorted only by time. The goal was to surface friends' content at the top while still showing all posts below.

### How

#### Step 1 — Gateway resolves friend IDs
When `tab=all` or `tab=friends` (or no tab), the gateway calls `ms-chat` to get the viewer's friend list, then translates profile IDs to auth IDs (because the feed stores `authorId` as the auth ID, not the profile ID):

```ts
const res = await firstValueFrom(
  this.httpService.get<string[]>(`${CHAT_FRIENDS_URL}/${userId}/users`),
);
const friendProfileIds: string[] = res.data ?? [];
const friendAuthIds = (
  await Promise.all(friendProfileIds.map(pid => this.getAuthIdFromProfileId(pid)))
).filter((id): id is string => id !== null);
params.friendIds = friendAuthIds.join(',');
```

The friend IDs are passed as a comma-separated query param to the feed service.

#### Step 2 — Feed service uses a SQL CASE WHEN for ranking
In `posts.service.ts`, the `tab === 'all' && friendIds?.length` branch uses TypeORM's QueryBuilder with a computed `friend_rank` column:

```ts
const friendRankExpr = viewerId
  ? `CASE WHEN post.authorId IN (:...friendIds) OR post.authorId = :viewerId THEN 0 ELSE 1 END`
  : `CASE WHEN post.authorId IN (:...friendIds) THEN 0 ELSE 1 END`;

queryBuilder
  .addSelect(friendRankExpr, 'friend_rank')
  .orderBy('friend_rank', 'ASC')
  .addOrderBy('post.createdAt', 'DESC')
  .addOrderBy('post.id', 'DESC');
```

Posts by friends or the viewer itself get rank `0`; everyone else gets rank `1`. Sorted by rank first, then by time within each group.

#### Step 3 — Own posts included in friend tier
The viewer's own posts are **not** in `friendIds` (you don't follow yourself). Without the `OR post.authorId = :viewerId` clause, your own new post would appear at the bottom among strangers. Adding the viewer's ID to the rank-0 condition fixes this.

#### Step 4 — Custom cursor for friends-first pagination
Standard cursor pagination encodes `{timestamp, id}`. That works when the sort order is purely chronological. The friends-first sort has an extra sort key (`friend_rank`), so the cursor must encode it too. Without knowing the rank of the last item, the next page would use the wrong WHERE condition.

New cursor format: `{timestamp, id, isFriend}` encoded as Base64url JSON.

```ts
// Encode
export function encodeFriendFirstCursor(post, isFriend: boolean): string {
  const payload = JSON.stringify({ timestamp: post.createdAt.getTime(), id: post.id, isFriend });
  return Buffer.from(payload, 'utf8').toString('base64url');
}

// Use in WHERE clause
queryBuilder.andWhere(`(
  ${friendRankExpr} > :lastFriendRank
  OR (
    ${friendRankExpr} = :lastFriendRank
    AND (post.createdAt < :cursorTimestamp OR (post.createdAt = :cursorTimestamp AND post.id < :cursorId))
  )
)`);
```

### Why Base64url instead of plain Base64
Base64url uses `-` and `_` instead of `+` and `/`, and omits `=` padding. This means the cursor is safe to put directly in a URL query parameter without percent-encoding. Regular Base64 `+` becomes a space when decoded by URL parsers.

### Why `getRawAndEntities()` instead of `getMany()`
TypeORM's `getMany()` only returns the entity columns. The computed `friend_rank` alias is not an entity column, so it would be lost. `getRawAndEntities()` returns both the mapped entities and the raw SQL rows side-by-side, letting us read `friend_rank` from the raw row while still working with typed entity objects.

---

## 7. Feature — Friends Tab

### Why
Sometimes users want to see only their friends' posts, without non-friends mixed in.

### How
When `tab=friends`:
- Gateway resolves friend IDs the same way as the All tab
- Feed service adds a `WHERE post.authorId IN (:...friendIds)` filter
- Uses the standard `{timestamp, id}` cursor (no rank needed — all posts in this view are from friends)
- Returns an empty page immediately if `friendIds` is empty (no network call to the DB needed)

```ts
if (tab === 'friends' && (!friendIds || friendIds.length === 0)) {
  return { items: [], nextCursor: null, hasMore: false };
}
```

---

## 8. Feature — Trending Tab

### Why
Chronological feeds reward recency but not engagement. A trending tab surfaces the most-discussed posts right now, useful for discovering active conversations.

### How
The trending query runs raw SQL because TypeORM's QueryBuilder makes complex aggregation subqueries verbose:

```sql
SELECT p.id FROM posts p
LEFT JOIN (
  SELECT "postId", COUNT(*)::int AS cnt FROM likes
  WHERE "createdAt" >= $1 GROUP BY "postId"
) rl ON rl."postId" = p.id
LEFT JOIN (
  SELECT "postId", COUNT(*)::int AS cnt FROM comments
  WHERE "createdAt" >= $1 GROUP BY "postId"
) rc ON rc."postId" = p.id
WHERE p."createdAt" >= $2
ORDER BY (COALESCE(rl.cnt, 0) + COALESCE(rc.cnt, 0) * 2) DESC,
         p."createdAt" DESC, p.id DESC
LIMIT $3 OFFSET $4
```

- **Score formula:** `likes_last_48h + (comments_last_48h × 2)` — comments weighted 2× because they indicate deeper engagement than a one-click like
- **48-hour window** for activity counts — catches hot posts without being too narrow
- **7-day eligibility window** (`createdAt >= sevenDaysAgo`) — prevents ancient posts from resurfacing just because someone digs them up
- **Offset-based pagination** — trending scores change between requests (new likes/comments constantly shift the ranking), so keyset pagination on a stable sort key is not meaningful here. Offset pagination accepts the minor inconsistency in exchange for simplicity.

### Why offset instead of keyset for trending
Keyset pagination works when the sort key is stable and unique between requests (e.g., `createdAt`). An engagement score recalculated every request is neither stable nor unique. Using an offset cursor simply says "give me items 20–40" — simpler to implement and correct enough for a trending feed where approximate order is acceptable.

---

## 9. Feature — Server-Side Orphaned Post Cleanup

### Why
The upload flow for posts with attachments is:
1. Create the post (saves to DB, returns a post ID with no attachments yet)
2. Upload the files to the post ID

If the user closes the browser tab between steps 1 and 2, the post exists in the database with zero attachments — an empty "ghost" post visible to everyone. The client-side `deletePost` call that was supposed to handle this never fires when the tab closes.

### How

#### `cleanupOrphanedPost` in `AttachmentsService`
```ts
async cleanupOrphanedPost(postId: string): Promise<void> {
  try {
    const count = await this.attachmentsRepository.count({ where: { post: { id: postId } } });
    if (count === 0) {
      await this.postsRepository.delete({ id: postId });
      this.logger.log(`Deleted orphaned post ${postId} after failed attachment upload`);
    }
  } catch (err) {
    this.logger.error(`Failed to cleanup orphaned post ${postId}`, err);
  }
}
```

The check `count === 0` is essential: if a first batch of files uploaded successfully and a second batch fails, the post should NOT be deleted — it already has valid attachments.

#### `AttachmentCleanupInterceptor`
A NestJS interceptor placed on the upload endpoint. It wraps the entire request handling in an RxJS pipeline and calls cleanup on any error:

```ts
@Injectable()
export class AttachmentCleanupInterceptor implements NestInterceptor {
  constructor(private readonly attachmentsService: AttachmentsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const postId = req.params?.postId;

    return next.handle().pipe(
      catchError((err) =>
        from(
          postId ? this.attachmentsService.cleanupOrphanedPost(postId) : Promise.resolve()
        ).pipe(switchMap(() => throwError(() => err))),
      ),
    );
  }
}
```

Applied as the **outermost** interceptor:
```ts
@UseInterceptors(AttachmentCleanupInterceptor, FilesInterceptor('files', ...))
```

### Why the interceptor must be outermost (first in the array)
In NestJS, interceptors listed in `@UseInterceptors(A, B)` wrap each other like this:

```
A's before → B's before → handler → B's after → A's after
A's catchError → B's catchError → handler errors
```

`FilesInterceptor` (multer) is the one that actually buffers the uploaded files. If it's outermost, its `catchError` runs first — but it doesn't have cleanup logic. By putting `AttachmentCleanupInterceptor` first, our cleanup wraps everything including multer's own errors (e.g., file too large, wrong Content-Type).

### Why `from(...).pipe(switchMap(() => throwError(() => err)))`
Cleanup is an async operation (`cleanupOrphanedPost` returns a Promise). Inside an RxJS `catchError`, you must return an `Observable`. `from(promise)` converts the Promise to an Observable. After cleanup completes, `switchMap(() => throwError(() => err))` re-emits the original error — so the client still gets the correct error response (400, 403, etc.), not a silent success.

---

## 10. Cursor Pagination — General Design

All three feed modes use **cursor-based pagination** (also called keyset pagination), not offset pagination. Here is why and how.

### Why cursor, not offset
Offset pagination (`LIMIT 20 OFFSET 40`) has a classic problem: if a new post is inserted between page 1 and page 2 fetches, every item shifts by 1 — the first item of page 2 was already the last of page 1, causing a duplicate. Cursor pagination anchors the query to a specific row, so new insertions don't affect pagination correctness.

### How cursors are encoded
Every cursor is a **Base64url-encoded JSON object**. The JSON payload differs per sort mode:

| Tab | Cursor payload |
|-----|---------------|
| All (no friends) | `{timestamp, id}` |
| Friends tab | `{timestamp, id}` |
| All (friends-first) | `{timestamp, id, isFriend}` |
| Trending | `{offset}` |

The WHERE clause for the standard cursor:
```sql
(post.createdAt < :cursorTimestamp)
OR (post.createdAt = :cursorTimestamp AND post.id < :cursorId)
```

This handles ties: if two posts were saved in the same millisecond (possible in tests), the UUID tiebreaker (`id <`) keeps the order stable.

### Why `limit + 1` trick
The service fetches `limit + 1` rows instead of exactly `limit`. If the result has more than `limit` rows, `hasMore = true` and the extra item is discarded. This avoids a separate `COUNT(*)` query to check if more pages exist — count queries are expensive on large tables.

---

## 11. Notification Architecture

### How notifications work
The gateway sends notifications **fire-and-forget** via HTTP POST to `ms-chat`. Errors are silently ignored:

```ts
private sendNotification(recipientId, actorId, type, message, link): void {
  firstValueFrom(
    this.httpService.post(CHAT_NOTIFICATIONS_URL, { ... })
  ).catch(() => { /* non-critical */ });
}
```

### Why fire-and-forget
Notifications are a secondary concern. If `ms-chat` is temporarily down, it should not make a like or comment fail. The user's primary action (the like, the comment) has already been persisted in the feed service. The notification is best-effort.

### Notification types used
| Event | Type | Sent to |
|-------|------|---------|
| Someone likes your post | `LIKE_POST` | Post author |
| Someone comments on your post | `COMMENT_POST` | Post author |
| Someone replies to your comment | `REPLY_COMMENT` | Comment author |

### Profile ID vs Auth ID
The notification system in `ms-chat` uses **profile IDs** as recipient identifiers. The feed service stores **auth IDs** (JWT subject). The gateway bridges this gap with two helper methods:
- `getUserProfileId(authId)` — calls `ms-user` via RabbitMQ, returns the profile ID
- `getAuthIdFromProfileId(profileId)` — reverse lookup for friend ID translation

---

## 12. File Upload Pipeline

### How the gateway proxies multipart uploads
Multipart file uploads cannot be simply forwarded as a JSON body. The gateway streams the raw multipart request directly to the feed service:

```ts
const upload = new UploadRequestStream();
req.once('aborted', () => upload.destroy(new BadRequestException('Upload interrupted')));
req.pipe(upload);
const response = this.httpService.post(FEED_URL_ATTACHMENTS, upload, {
  headers: { 'Content-Type': req.headers['content-type'], ... },
});
```

`UploadRequestStream` is a passthrough stream with a size cap. If `Content-Length` exceeds the limit, the gateway rejects it before even reading the body — this protects against out-of-memory attacks.

### Why not buffer the files in the gateway
Buffering means the gateway holds the entire upload in memory before forwarding. For large video files this could exhaust the gateway's memory and slow down all other users' requests on the same process. Streaming passes the bytes through immediately with minimal memory overhead.

### File validation in the feed service
The feed service uses [`file-type`](https://github.com/sindresorhus/file-type) to detect MIME type from the file's magic bytes, not the `Content-Type` header or filename extension. This prevents a malicious user from renaming a `.exe` to `.jpg` and uploading it.

```ts
const type = await fileTypeFromBuffer(buffer);
if (!type) throw new BadRequestException('Unsupported file type');
```

---

## Files Changed Summary

| File | What changed |
|------|-------------|
| `ms-feed-posts/.../likes/likes.service.ts` | Returns `postAuthorRole` for notification routing |
| `ms-feed-posts/.../comments/comments.service.ts` | Returns `postAuthorRole` + `parentCommentAuthorId` |
| `ms-feed-posts/.../posts/posts.service.ts` | Added friends-first + friends tab + trending tab query branches |
| `ms-feed-posts/.../posts/posts.cursor.ts` | Added `encodeFriendFirstCursor`, `decodeFriendFirstCursor`, `encodeOffsetCursor`, `decodeOffsetCursor` |
| `ms-feed-posts/.../attachments/attachments.controller.ts` | Fixed Content-Disposition; applied cleanup interceptor as outermost |
| `ms-feed-posts/.../attachments/attachments.service.ts` | Added `cleanupOrphanedPost` |
| `ms-feed-posts/.../attachments/attachment-cleanup.interceptor.ts` | **NEW** — cleanup interceptor |
| `ms-feed-posts/.../attachments/attachments.module.ts` | Registered `AttachmentCleanupInterceptor` as provider |
| `ms-gateway/.../posts/posts.controller.ts` | Friend ID resolution; correct notification links; reply notifications |
| `ms-gateway/.../posts/create-comment.dto.ts` | **NEW** — validated comment DTO |
| `frontend/.../FeedPage/CommentItem.tsx` | Clickable avatar + name → user profile |
