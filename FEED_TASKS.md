# Feed implementation tasks

Work on branch `feature/feed`. Implement the service in `backend/ms-feed-posts/`.
This is a learning checklist: complete one milestone, verify its completion criteria, then continue. No implementation code is included here.

## Starting point and proposed scope

The feed directory currently contains only an empty Dockerfile. There is no feed service registered in Docker Compose and no feed API or page wired into the application.

Confirmed framework and transport: NestJS with standard HTTP controllers. Build and test the service directly first; gateway integration is deferred. Planned persistence: TypeORM + a dedicated PostgreSQL database.

Confirmed access rules: only authenticated accounts with role `USER` or `COMPANY` can read and create posts. Both roles share the feed. Anonymous visitors and accounts without either role cannot access it. Enforce authentication and role checks in the feed service; frontend route protection alone is insufficient.

First release: authenticated candidates and companies can publish text posts, browse a shared chronological feed, and edit or delete their own posts. Add likes and comments after that works. Images and a personalized feed are later milestones.

Confirmed content and deletion rules: posts contain text only, with no media uploads yet. Deleting a post permanently removes its comments and likes as well. Initially, show all posts; prioritize connections' and friends' posts in a later iteration.

## 1. Define the rules before building

- [x] Confirm the service technology: NestJS.
- [x] Confirm initial transport: HTTP; defer gateway configuration.
- [x] Define who can publish and read posts: authenticated `USER` and `COMPANY` accounts only; both roles can do both.
- [ ] Set a post length limit. Suggested default: 1–3,000 characters after trimming whitespace.
- [x] Define initial content support: text-only posts, with media deferred.
- [ ] Define how the UI preserves line breaks and renders text safely.
- [x] Decide deletion behavior: permanent deletion with dependent comments and likes removed.
- [x] Define initial feed scope: show all posts; prioritize connections' and friends' posts later.
- [ ] Confirm initial ordering. Suggested default: newest first.
- [ ] Record these decisions in a short README inside the service directory.

**Done when:** you can describe what the first release includes and the behavior of invalid or unauthorized requests.

## 2. Create the service skeleton

- [x] Scaffold a NestJS application under `backend/ms-feed-posts/app/`, matching the other NestJS service directories.
- [x] Choose TypeScript for the feed service source, using the existing NestJS compiler and decorators.
- [ ] Add configuration, TypeORM/PostgreSQL support, and validation.
- [ ] Separate startup, configuration, posts module, controller, service, DTOs, and entities.
- [x] Configure a standard HTTP listener and `/health` endpoint on port `3001`.
- [ ] Read database connection settings from environment variables. Add variable names and placeholder values to `.env.example` without overwriting your `.env`.
- [ ] Make startup fail clearly when required configuration is missing.

**Done when:** the service starts, connects to its own database, and its health endpoint responds.

### 2A. TypeScript startup checkpoint

The service now uses TypeScript. The JavaScript/Babel conversion tasks have been replaced by this checklist.

- [x] Create `src/app.module.ts` with an exported module class and register the controller.
- [x] Create `src/app.controller.ts` exposing GET `/health` with an `OK` response.
- [x] Create `src/main.ts` with HTTP on `3001`, bound to `0.0.0.0`.
- [x] Set the CLI generation language to TypeScript.
- [ ] Run `nvm use 26` before invoking the installed NestJS CLI.
- [ ] Run `npm run build` and confirm `dist/main.js` exists.
- [ ] Run `npm run start:dev` and request `http://localhost:3001/health`.
- [ ] Verify the built app starts with `npm run start:prod` after stopping the development process.
- [ ] Update the generated end-to-end test to check `/health` rather than the removed default `/` route.
- [ ] Document commands, ports, and HTTP transport in the service README.

**Stop here for review:** keep posts, persistence, likes, and comments for the next milestones.

## 3. Add Docker and database wiring

- [ ] Implement `backend/ms-feed-posts/Dockerfile` and add a `.dockerignore` that excludes dependencies, generated output, and secrets.
- [ ] Add a feed database service and persistent volume to `docker-compose.yml` on `tranceNet`.
- [ ] Add the feed application service on `tranceNet`; wait for its database health check before startup.
- [ ] Add an application health check and defer gateway startup dependencies until integration.
- [ ] Keep database ports internal; publish the feed HTTP port for direct local development.
- [ ] Choose one environment-file convention for the new service; note that existing services currently mix `.env` and `.env.example`.
- [ ] Verify the image contains the full NestJS project configuration and can start without a source bind mount.
- [ ] Verify data survives a normal container restart.

**Done when:** Docker Compose can start the feed and its database, and both become healthy.

## 4. Design identity and persistence

- [ ] Use the authenticated account ID from the verified JWT as the canonical post owner ID.
- [ ] Document that an auth account ID, candidate profile ID, and company ID are different identifiers in this project.
- [ ] Define post fields: UUID, author auth ID, author role, text content, creation timestamp, and update timestamp.
- [ ] Keep the feed database independent: do not create foreign keys into another service's database.
- [ ] Add indexes for chronological listing and author-specific listing, including a deterministic ID tie-breaker.
- [ ] Add database migrations and document how to run them. Avoid depending on automatic schema synchronization for deployment.
- [ ] Decide how author names, avatars, and profile links are resolved. Suggested first version: HTTP lookups using the user/company APIs, with a fallback for unavailable or deleted profiles.
- [ ] Resolve repeated authors in batches or once per unique author per page; avoid one remote lookup per post.

**Done when:** migrations build the schema, and post ownership remains correct for both candidate and company accounts.

## 5. Implement basic post operations

- [ ] Create DTOs and define HTTP routes for creating, reading, updating, deleting, and listing posts.
- [ ] Create posts using identity from a JWT verified by the feed service, never an author ID supplied in the browser's request body.
- [ ] Reject missing, whitespace-only, and oversized content.
- [ ] Return a single post by ID; define behavior for malformed IDs and missing posts.
- [ ] Allow only the owner to edit or delete a post. Enforce ownership and authentication in the feed service.
- [ ] Preserve creation time and update the modification time on edits.
- [ ] Return explicit response DTOs rather than exposing database entities directly.
- [ ] Define how account deletion will affect existing posts, even if cleanup is deferred.

**Done when:** account A can manage its posts, while account B cannot edit or delete them, even with a forged request body.

## 6. Implement feed pagination

- [ ] List posts in descending creation-time order, with descending ID as the tie-breaker.
- [ ] Use cursor pagination based on both ordering fields. Suggested default page size: 20; maximum: 50.
- [ ] Return items, a next cursor, and whether more results exist.
- [ ] Validate cursor format and page size; reject invalid input predictably.
- [ ] Add author filtering if profile-specific post lists are needed.

**Done when:** loading consecutive pages produces no duplicate posts, including when timestamps match or new posts arrive between requests.

## 7. Secure and document the HTTP API

- [ ] Implement HTTP controllers for listing, reading, creating, updating, and deleting posts in the feed service.
- [ ] Verify existing account JWTs in the feed service using compatible signing configuration. Do not trust decoded tokens without verification.
- [ ] Allow only authenticated `USER` and `COMPANY` accounts on post routes; leave the health endpoint public.
- [ ] Obtain author identity from the verified token, discarding client-supplied ownership fields.
- [ ] Define consistent HTTP errors for validation, missing authentication, forbidden access, and missing resources.
- [ ] Document methods, paths, request/response fields, and errors in the service README.
- [ ] Later: configure HTTP forwarding in the existing gateway when integration is needed; TCP is not required.

**Done when:** the secured feed HTTP API works directly, without a gateway dependency.

## 8. Verify the first backend milestone

- [ ] Test valid post creation and whitespace/length validation.
- [ ] Test that anonymous requests fail and forged author IDs cannot change ownership.
- [ ] Test that both `USER` and `COMPANY` can read and create posts, and accounts with missing or unsupported roles are rejected.
- [ ] Test owner versus non-owner updates and deletion.
- [ ] Test cursor ordering, equal timestamps, empty feeds, and invalid cursors.
- [ ] Test missing posts and database failures through the feed HTTP API.
- [ ] Run at least one integration test using PostgreSQL to verify persistence, migrations, and ordering.
- [ ] Manually exercise the feed HTTP API directly with two separate accounts.

**Done when:** text posts and the chronological feed work end to end through the API. Reach this checkpoint before adding more features.

## 9. Add likes

- [ ] Define a like record tied to a post and the authenticated account ID.
- [ ] Add a unique constraint on the post/account pair so concurrent requests cannot create duplicate likes.
- [ ] Expose explicit like and unlike operations with idempotent behavior.
- [ ] Include like count and whether the current viewer liked the post in feed responses without per-post database queries.
- [ ] Remove likes when their post is deleted.
- [ ] Test repeated requests, concurrent duplicate likes, and liking a missing post.

**Done when:** repeating like/unlike requests keeps counts correct and each account has at most one like per post.

## 10. Add comments

- [ ] Start with flat comments: UUID, post ID, author auth ID, content, and timestamps.
- [ ] Define comment length limits and validate trimmed content.
- [ ] Add create, paginated list, edit, and delete HTTP endpoints in the feed service.
- [ ] Restrict comment edits/deletion to the comment author; document any additional permissions before adding them.
- [ ] Include comment counts in post responses and remove comments when their post is deleted.
- [ ] Test ownership, pagination, missing posts, and dependent deletion.

**Done when:** authenticated accounts can discuss posts and cannot modify another author's comments.

## 11. Connect the frontend

- [ ] Add a feed API module using one existing authenticated Axios client; keep base URL and token handling consistent.
- [ ] Add a feed page with a post composer, post list, author details, and timestamps.
- [ ] Wire the candidate `/dashboard` placeholder to the feed if that matches your intended navigation. Decide separately how companies reach it, since their dashboard already has content.
- [ ] Add loading, empty, error, retry, and load-more states.
- [ ] Add owner-only edit/delete controls and handle server rejection even if controls are hidden.
- [ ] Add likes and comments after their backend milestones pass.
- [ ] Prevent accidental duplicate submissions and preserve composer text when publishing fails.
- [ ] Check mobile layout, keyboard access, and safe plain-text rendering.

**Done when:** candidate and company accounts can complete the supported feed flows from the UI, and refreshing preserves published data.

## 12. Optional work after the core feed

- [ ] Add image uploads using the existing MinIO-compatible storage, with a feed-specific bucket or prefix, file limits, ownership checks, and cleanup for unused uploads.
- [ ] Prioritize connections' and friends' posts using relationships owned by `ms-chat`. Decide whether other posts remain visible, and define block visibility and service-failure behavior before integrating it.
- [ ] Add reporting/moderation rules and posting rate limits.
- [ ] Add request tracing and operational logging without recording JWTs or sensitive post payloads.
- [ ] Consider live updates only after normal HTTP feed loading and pagination work reliably.

## First task to do now

Complete milestone 1, then scaffold milestone 2. Keep the first implementation focused on creating and listing text posts; use the completion criteria above to review your progress before expanding it.
