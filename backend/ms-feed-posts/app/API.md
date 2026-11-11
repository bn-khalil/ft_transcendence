# Feed API

HTTP API reference for the feed posts service. All example content, identifiers, and timestamps are fictional.

## Usage

- Examples use the local gateway URL `https://localhost`; no hosted API address is provided.
- Paths have no `/api` or version prefix.
- Send JSON request bodies with `Content-Type: application/json`.
- Response bodies use JSON.
- Gateway endpoints require a bearer JWT for a `USER` or `COMPANY` account. Send the token in the `Authorization` header as `Bearer YOUR_TOKEN`.

## Endpoint overview

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/posts` | List posts (paginated, newest first) | 200 |
| POST | `/posts` | Create a text post | 201 |
| GET | `/posts/:id` | Retrieve one post by UUID | 200 |
| PATCH | `/posts/:id` | Edit your own post | 200 |
| DELETE | `/posts/:id` | Delete your own post | 204 |
| POST | `/posts/:id/like` | Toggle like on a post | 201 |
| POST | `/posts/:id/comments` | Add a comment to a post | 201 |
| GET | `/posts/:id/comments` | List comments on a post (paginated) | 200 |
| PATCH | `/posts/:id/comments/:commentId` | Edit your own comment | 200 |
| DELETE | `/posts/:id/comments/:commentId` | Delete your own comment | 204 |
| POST | `/posts/:id/attachments` | Upload files to your post | 201 |

## Common error responses

All endpoints behind the gateway return these when applicable:

| Status | Meaning |
|---|---|
| 400 | Validation failed (bad UUID, invalid field, unknown property, bad cursor, out-of-range limit) |
| 401 | Missing or invalid bearer token |
| 403 | The authenticated account does not own the target post |
| 404 | Post not found (valid UUID, no matching row) |
| 502 | Feed service unavailable |

Error bodies follow the NestJS format:

```json
{
  "message": "...",
  "error": "Bad Request",
  "statusCode": 400
}
```

`message` can be a string or an array of strings when multiple validation rules fail.

---

## Post object

Every endpoint that returns post data uses this shape:

| Field | JSON type | Description |
|---|---|---|
| `id` | string | Generated UUID |
| `authorId` | string or null | Auth account UUID of the post creator; null for legacy posts |
| `authorRole` | string or null | Role at creation time (`USER` or `COMPANY`); null for legacy posts |
| `title` | string | Trimmed title, 1–100 characters |
| `content` | string | Trimmed text, 1–2,000 characters |
| `createdAt` | string | ISO 8601 timestamp (millisecond precision) |
| `updatedAt` | string | ISO 8601 timestamp |
| `likeCount` | number | Total number of likes on this post |
| `likedByMe` | boolean | Whether the authenticated viewer has liked this post |
| `commentCount` | number | Total number of comments on this post |
| `recentComments` | array | The 3 most recent comment objects (newest first); use `GET /posts/:id/comments` for more |

Example:

```json
{
  "id": "45e4d203-0f4c-49c8-b01a-a94e09a950ac",
  "authorId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
  "authorRole": "USER",
  "title": "Career update",
  "content": "I am looking for a backend internship.",
  "createdAt": "2026-11-04T10:00:00.000Z",
  "updatedAt": "2026-11-04T10:00:00.000Z",
  "likeCount": 3,
  "likedByMe": true,
  "commentCount": 5,
  "recentComments": [
    {
      "id": "c1d2e3f4-a5b6-4c7d-8e9f-0a1b2c3d4e5f",
      "postId": "45e4d203-0f4c-49c8-b01a-a94e09a950ac",
      "accountId": "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d",
      "content": "Great post!",
      "createdAt": "2026-11-04T12:00:00.000Z",
      "updatedAt": "2026-11-04T12:00:00.000Z"
    }
  ]
}
```

---

## GET /posts

Returns a paginated feed of posts, ordered newest first (`createdAt DESC`, `id DESC` as tie-breaker). Uses cursor-based (keyset) pagination — no duplicates or skipped posts, even when new posts are created between page requests.

### Query parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `limit` | integer | No | 20 | Posts per page. Min 1, max 50. |
| `cursor` | string | No | — | Opaque cursor from a previous response's `nextCursor`. Requests the next page. |
| `authorId` | UUID | No | — | Filter to posts by this author only. |

Unknown query parameters are rejected with 400.

### Response shape

```json
{
  "items": [ /* array of post objects */ ],
  "nextCursor": "eyJ0aW1lc3Rh...",
  "hasMore": true
}
```

| Field | Type | Description |
|---|---|---|
| `items` | array | Post objects for this page (up to `limit`). |
| `nextCursor` | string or null | Pass this as the `cursor` param to get the next page. `null` on the last page. |
| `hasMore` | boolean | `true` if more posts exist beyond this page. |

### Examples

First page, default size:

```sh
curl -ki https://localhost/posts \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Page of 10, filtered to one author:

```sh
curl -ki 'https://localhost/posts?limit=10&authorId=a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Next page using cursor from the previous response:

```sh
curl -ki 'https://localhost/posts?limit=10&cursor=eyJ0aW1lc3Rh...' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

### Errors

| Status | Cause |
|---|---|
| 400 | `limit` out of range (< 1 or > 50), non-integer limit, invalid cursor, invalid `authorId` UUID, unknown query parameter |

---

## POST /posts

Creates a post. The author identity comes from the verified JWT — clients cannot set it.

### Request body

| Field | Required | Validation |
|---|---|---|
| `title` | Yes | String; nonempty after trimming; 1–100 characters |
| `content` | Yes | String; nonempty after trimming; 1–2,000 characters |

Leading and trailing whitespace is trimmed before validation. Whitespace-only strings, missing values, numbers, and null fail validation. Unknown properties are rejected (`forbidNonWhitelisted`). Do not send `id`, author fields, or timestamps.

```sh
curl -ki -X POST https://localhost/posts \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"title":"Career update","content":"I am looking for a backend internship."}'
```

Success: **201 Created**, with one post object.

Validation failure example:

```json
{
  "message": ["content should not be empty"],
  "error": "Bad Request",
  "statusCode": 400
}
```

For an unknown property like `authorId`: `"property authorId should not exist"`.

---

## GET /posts/:id

Retrieves a single post by its UUID.

```sh
curl -ki https://localhost/posts/45e4d203-0f4c-49c8-b01a-a94e09a950ac \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **200 OK**, with one post object.

| Status | Cause |
|---|---|
| 400 | Malformed UUID (e.g. `/posts/abc`) |
| 404 | Valid UUID but no matching post |

---

## PATCH /posts/:id

Updates your own post. Send `title`, `content`, or both. Omitted fields stay unchanged. The creation timestamp is preserved; only `updatedAt` changes.

```sh
curl -ki -X PATCH https://localhost/posts/POST_ID \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"content":"Updated post content."}'
```

### Request body

| Field | Required | Validation |
|---|---|---|
| `title` | No | String; nonempty after trimming; 1–100 characters |
| `content` | No | String; nonempty after trimming; 1–2,000 characters |

At least one field must be provided. Unknown properties are rejected.

Success: **200 OK**, with the updated post object.

| Status | Cause |
|---|---|
| 400 | Invalid UUID, empty body, unknown fields, blank text, or invalid lengths/types |
| 401 | Missing or invalid token |
| 403 | The authenticated account does not own this post |
| 404 | Post not found |

---

## DELETE /posts/:id

Permanently deletes your own post. Cascades to attachments, likes, and comments. There is no undo.

```sh
curl -ki -X DELETE https://localhost/posts/POST_ID \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **204 No Content** (empty body).

| Status | Cause |
|---|---|
| 400 | Malformed UUID |
| 401 | Missing or invalid token |
| 403 | The authenticated account does not own this post |
| 404 | Post not found |

---

## POST /posts/:id/like

Toggles the like state on a post for the authenticated user. If the user has not liked the post, it adds a like. If the user has already liked it, it removes the like. This is the only endpoint needed for the like button — one button, one endpoint.

Each account can have at most one like per post. The unique constraint is enforced at the database level.

```sh
curl -ki -X POST https://localhost/posts/POST_ID/like \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

### Response

```json
{
  "liked": true
}
```

| Field | Type | Description |
|---|---|---|
| `liked` | boolean | `true` if the post is now liked by the caller, `false` if the like was removed. |

Success: **201 Created**.

### Errors

| Status | Cause |
|---|---|
| 400 | Malformed post UUID |
| 401 | Missing or invalid token |
| 404 | Post not found |

---

## Comment object

Returned by comment endpoints and inside `recentComments` on post objects.

| Field | JSON type | Description |
|---|---|---|
| `id` | string | Generated UUID |
| `postId` | string | UUID of the parent post |
| `accountId` | string | UUID of the comment author |
| `content` | string | Trimmed text, 1–1,000 characters |
| `createdAt` | string | ISO 8601 timestamp (millisecond precision) |
| `updatedAt` | string | ISO 8601 timestamp |

---

## POST /posts/:id/comments

Adds a comment to a post. The author identity comes from the verified JWT.

### Request body

| Field | Required | Validation |
|---|---|---|
| `content` | Yes | String; nonempty after trimming; 1–1,000 characters |

Leading and trailing whitespace is trimmed before validation.

```sh
curl -ki -X POST https://localhost/posts/POST_ID/comments \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"content":"Great post!"}'
```

Success: **201 Created**, with one comment object.

| Status | Cause |
|---|---|
| 400 | Empty or whitespace-only content, exceeds 1,000 characters |
| 401 | Missing or invalid token |
| 404 | Post not found |

---

## GET /posts/:id/comments

Returns a paginated list of comments on a post, ordered newest first. Uses cursor-based pagination.

### Query parameters

| Parameter | Type | Required | Default | Description |
|---|---|---|---|---|
| `limit` | integer | No | 20 | Comments per page. Min 1, max 50. |
| `cursor` | string | No | — | Opaque cursor from a previous response's `nextCursor`. |

### Response shape

```json
{
  "items": [ /* array of comment objects */ ],
  "nextCursor": "eyJ0aW1lc3Rh...",
  "hasMore": true
}
```

```sh
curl -ki 'https://localhost/posts/POST_ID/comments?limit=10' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **200 OK**.

| Status | Cause |
|---|---|
| 400 | `limit` out of range, invalid cursor |
| 404 | Post not found |

---

## PATCH /posts/:id/comments/:commentId

Updates your own comment. Only `content` can be changed.

### Request body

| Field | Required | Validation |
|---|---|---|
| `content` | Yes | String; nonempty after trimming; 1–1,000 characters |

```sh
curl -ki -X PATCH https://localhost/posts/POST_ID/comments/COMMENT_ID \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"content":"Updated comment."}'
```

Success: **200 OK**, with the updated comment object.

| Status | Cause |
|---|---|
| 400 | Empty content, exceeds 1,000 characters |
| 401 | Missing or invalid token |
| 403 | The authenticated account does not own this comment |
| 404 | Comment not found |

---

## DELETE /posts/:id/comments/:commentId

Permanently deletes your own comment. There is no undo.

```sh
curl -ki -X DELETE https://localhost/posts/POST_ID/comments/COMMENT_ID \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **204 No Content** (empty body).

| Status | Cause |
|---|---|
| 400 | Malformed UUID |
| 401 | Missing or invalid token |
| 403 | The authenticated account does not own this comment |
| 404 | Comment not found |

---

## POST /posts/:id/attachments

Uploads files to your own post. Send `multipart/form-data` with one or more file parts named `files`. Let the HTTP client generate the multipart boundary.

```sh
curl -ki -X POST https://localhost/posts/POST_ID/attachments \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -F 'files=@project.png' \
  -F 'files=@portfolio.pdf'
```

Returns **201** with an array of saved attachment records. Each record includes its ID, storage key, original filename, detected MIME type, byte size, creation timestamp, and post relationship.

### Limits

| Media | Formats | Per-file limit |
|---|---|---|
| Images | JPEG, PNG, WebP | 5 MiB |
| Video | MP4 | 50 MiB |
| Documents | PDF | 10 MiB |

A post supports up to 10 images, 2 videos, and 100 MiB of attachments combined. Existing attachments count toward these limits. Standalone audio is rejected. File types are detected from content, not extension.

The full multipart request is limited to 101 MiB including headers; file contents are independently limited to 100 MiB. Upload requests use a longer timeout than ordinary post requests.

| Status | Cause |
|---|---|
| 400 | Missing files, unsupported type, invalid metadata, or exceeded post limits |
| 401 | Missing or invalid token |
| 403 | The authenticated account does not own this post |
| 404 | Post not found |
| 413 | Multipart request or individual file exceeds the size limit |
