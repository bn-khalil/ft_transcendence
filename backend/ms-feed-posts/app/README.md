# ms-feed-posts

Feed service for ft_transcendence. Lets authenticated `USER` and `COMPANY` accounts publish
text posts, browse a shared chronological feed, and edit or delete their own posts. Built with
NestJS + TypeORM over a dedicated PostgreSQL database, and MinIO for post attachments.

The full HTTP reference (request/response fields, errors, curl examples) lives in [`API.md`](./API.md).

## Decisions (first release)

- **Framework / transport:** NestJS with standard HTTP controllers.
- **Access:** only authenticated `USER` or `COMPANY` accounts may read and create posts. Both roles
  share one feed. Authentication is enforced upstream by the gateway, which verifies the JWT and
  role, then forwards the author identity to this service.
- **Identity:** the author is taken from the verified token, never from the request body. The gateway
  passes it as the `X-User-Id` header (auth account UUID) and `X-User-Role` (`USER` / `COMPANY`).
  This service rejects a create/update/delete whose `X-User-Id` is not a UUID.
- **Content:** each post has a `title` (1–100 chars, trimmed) and `content` (1–2,000 chars, trimmed).
  Whitespace-only, missing, non-string, and oversized values are rejected. Unknown properties are
  rejected (`forbidNonWhitelisted`).
- **Ownership:** only the author may edit or delete a post (checked in this service, not just the UI).
  Creation time is preserved on edit; the update time changes.
- **Ordering:** the feed is returned newest-first — `createdAt DESC`, with `id DESC` as a
  deterministic tie-breaker.
- **Deletion:** permanent. Deleting a post cascades to its attachments (and, later, its likes and
  comments).
- **Responses:** endpoints return explicit response objects (see `posts/posts.response.ts`), not raw
  database entities.
- **Attachments:** images (JPEG/PNG/WebP), MP4 video, and PDF, validated by content and stored in
  MinIO. Limits and behavior are documented in `API.md`.

## Identity note

Three different identifiers exist in this project and must not be confused: the **auth account ID**
(what this service stores as `authorId`), the **candidate/user profile ID**, and the **company ID**.
The feed keeps its own database and holds **no foreign keys** into other services' databases.

## Ports and routes

- Listens on HTTP **`3000`** (see `src/main.ts`).
- `GET /health` → `{ "status": "ok" }` (public; used by the Docker healthcheck).
- Post routes live under `/posts` — see `API.md`.
- The port is **not** published to the host; the service is reached only in-cluster by the gateway
  (`http://ms-feed-posts:3000`).

## Environment

Connection settings come from the environment (set in `docker-compose.yml`):

| Variable | Purpose |
|---|---|
| `FEED_DB_HOST`, `FEED_DB_PORT` | Postgres host/port |
| `POSTGRES_USER`, `POSTGRES_PASSWORD` | Postgres credentials (database `feed_posts`) |
| `MINIO_ENDPOINT`, `MINIO_PORT`, `MINIO_USE_SSL` | MinIO connection |
| `MINIO_USER`, `MINIO_PASS` | MinIO credentials |
| `FEED_ATTACHMENTS_BUCKET` | Bucket for post attachments |

> Schema is currently created with TypeORM `synchronize: true` (development convenience).
> Migrations are a planned follow-up before any production deployment.

## Commands

```bash
npm install
npm run start:dev      # watch mode (used by the container)
npm run build          # emit dist/
npm run start:prod     # run built app (node dist/main)
npm run test           # unit tests
npm run test:e2e       # e2e (health endpoint)
npm run lint
```

## Docker

Started via the root `docker-compose.yml` as `ms-feed-posts`, with its own Postgres
(`db-feed-posts`) on `tranceNet`. A healthcheck polls `GET /health`. Data persists in the
`feed_database` volume across normal restarts.
