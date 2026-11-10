# Feed API

HTTP API reference for creating and retrieving text posts. All example content, identifiers, and timestamps are fictional.

## Usage

- Examples use the local gateway URL `https://localhost`; no hosted API address is provided.
- Paths have no `/api` or version prefix.
- Send JSON request bodies with `Content-Type: application/json`.
- Response bodies use JSON.
- Gateway endpoints require a bearer JWT for a USER or COMPANY account. Send the token in the Authorization header as Bearer YOUR_TOKEN.
- Available operations are limited to the endpoints below. Pagination and ordering options are not currently supported.

## Endpoint overview

| Method | Path | Purpose | Success |
|---|---|---|---|
| GET | `/posts` | Retrieve all stored posts | 200 |
| POST | `/posts` | Create a text post | 201 |
| GET | `/posts/:id` | Retrieve one post by UUID | 200 |
| PATCH | `/posts/:id` | Edit your own post | 200 |

## Post response fields

| Field | JSON type | Meaning |
|---|---|---|
| `id` | string | Generated UUID identifying the post |
| `authorId` | string or null | Auth account UUID; null for older posts created before author tracking |
| `title` | string | Trimmed title, up to 20 characters |
| `content` | string | Trimmed text, up to 2,000 characters |
| `createdAt` | string | Creation timestamp serialized as an ISO 8601 date-time |
| `updatedAt` | string | Update timestamp serialized as an ISO 8601 date-time |

Example post; IDs and timestamps below are illustrative:

```json
{
  "id": "45e4d203-0f4c-49c8-b01a-a94e09a950ac",
  "title": "Career update",
  "content": "I am looking for a backend internship.",
  "createdAt": "2026-11-04T10:00:00.000Z",
  "updatedAt": "2026-11-04T10:00:00.000Z"
}
```

## GET /posts

Returns every stored post as a JSON array. No request body or query parameters are required. There is no implemented filtering, pagination, or guaranteed ordering; clients should not assume newest-first ordering.

```sh
curl -ki https://localhost/posts -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **200 OK**, with an array of post objects in the format above. When no posts exist, the response is `[]`.

## POST /posts

Creates and saves a post. The author ID comes from the verified token; clients cannot set it. The response is the saved post, including its generated ID and timestamps.

| Request field | Required | Validation |
|---|---|---|
| `title` | Yes | String; nonempty after trimming; maximum 20 characters |
| `content` | Yes | String; nonempty after trimming; maximum 2,000 characters |

Leading and trailing whitespace is removed before validation. Whitespace-only strings, missing values, numbers, and null values fail validation. Unknown properties are rejected. Do not send `id`, author fields, counts, or timestamps.

```sh
curl -ki -X POST https://localhost/posts \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"title":"Career update","content":"I am looking for a backend internship."}'
```

Success: **201 Created**, with one post object in the format above.

Validation failure: **400 Bad Request**. For example, an empty content string can produce:

```json
{
  "message": ["content should not be empty"],
  "error": "Bad Request",
  "statusCode": 400
}
```

Multiple validation failures can produce multiple messages. For an unknown property such as `authorId`, the message includes `property authorId should not exist`.

## GET /posts/:id

The `id` path parameter is required and must be a valid UUID. IDs are assigned by the service when posts are created.

```sh
curl -ki https://localhost/posts/45e4d203-0f4c-49c8-b01a-a94e09a950ac -H 'Authorization: Bearer YOUR_TOKEN'
```

Success: **200 OK**, with one post object in the format above.

A malformed ID, such as `/posts/abc`, returns **400 Bad Request** before looking up the post:

```json
{
  "message": "Validation failed (uuid is expected)",
  "error": "Bad Request",
  "statusCode": 400
}
```

A valid UUID without a matching post returns **404 Not Found**:

```json
{
  "message": "Post not found",
  "error": "Not Found",
  "statusCode": 404
}
```

## PATCH /posts/:id

Requires a bearer token for the post author. Send `title`, `content`, or both. Omitted fields remain unchanged. Text is trimmed; title has a 20-character limit and content a 2,000-character limit.

```sh
curl -ki -X PATCH https://localhost/posts/POST_ID \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"content":"Updated post content."}'
```

Returns **200** with the saved post, including its updated timestamp. The ID, author, and creation timestamp remain unchanged.

| Status | Meaning |
|---|---|
| 400 | Invalid UUID, empty body, unknown fields, null values, blank text, or invalid field lengths/types |
| 401 | Missing or invalid token |
| 403 | The account does not own the post or has an unsupported role |
| 404 | Post not found |
| 502 | Feed service unavailable |

## POST /posts/:id/attachments

Requires the post author's bearer token. Send `multipart/form-data` with one or more file parts named `files`. Let the HTTP client generate the multipart boundary.

```sh
curl -ki -X POST https://localhost/posts/POST_ID/attachments \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -F 'files=@project.png' \
  -F 'files=@portfolio.pdf'
```

Returns **201** with an array of saved attachment records. Each record includes its ID, storage key, original filename, detected MIME type, byte size, creation timestamp, and post relationship.

| Media | Formats | Per-file limit |
|---|---|---|
| Images | JPEG, PNG, WebP | 5 MiB |
| Video | MP4 | 50 MiB |
| Documents | PDF | 10 MiB |

A post supports up to 10 images, 2 videos, and 100 MiB of attachments combined. Existing attachments count toward these limits. Standalone audio is rejected. File types are detected from their contents.

The full multipart request is limited to 101 MiB, including headers; file contents are independently limited to 100 MiB. Multipart data streams through the gateway. Upload requests use a longer timeout than ordinary post requests.

| Status | Meaning |
|---|---|
| 400 | Missing files, unsupported type, invalid metadata, or exceeded post limits |
| 401 | Missing or invalid login token |
| 403 | The account does not own the post or has an unsupported role |
| 404 | Post not found |
| 413 | Multipart request or an individual file exceeds the reception limit |
| 502 | Feed service unavailable |
