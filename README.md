*This project has been created as part of the 42 curriculum by kben-tou, akella, noel-baz, yzoullik, olachgue.*

# HirePath

A professional networking and recruitment platform: a social feed, real-time chat, job offers and application tracking, for job seekers and companies.

> **Status of this document.** The project-wide sections are complete. The detailed sections currently describe the **feed** only, written by olachgue. Every part still to be written is marked **To complete**, with the login of the team member responsible.

## Table of Contents

1. [Description](#description)
2. [Instructions](#instructions)
3. [Team Information](#team-information)
4. [Project Management](#project-management)
5. [Technical Stack](#technical-stack)
6. [Architecture](#architecture)
7. [Database Schema](#database-schema)
8. [Features List](#features-list)
9. [Modules](#modules)
10. [API Reference](#api-reference)
11. [Individual Contributions](#individual-contributions)
12. [Resources](#resources)

---

## Description

**HirePath** is a web application built for the 42 ft_transcendence project. Its goal is to connect job seekers with companies in one place: people build a profile, follow companies, apply to job offers and talk to each other, while companies publish offers and manage applicants.

The application has two roles, **User** (job seeker) and **Company** (recruiter), each with its own interface. The backend is split into six services behind a single API gateway, and the whole stack starts with one command.

### Key features

- **Social feed**: posts with images, videos and PDFs, likes, and threaded comments
- **Real-time chat and notifications** over WebSocket
- **Connections**: connect with users and follow companies
- **Job offers**: companies publish offers; users search and apply with a resume
- **Application tracking**: from review to interview to hire
- **Profiles** for users and companies
- **Sign-in** with email and password, or with Google

---

## Instructions

### Prerequisites

| Requirement | Version |
| ----------- | ------- |
| Docker | 20.10 or newer |
| Docker Compose | v2 |
| Make | any |
| Web browser | latest Google Chrome |

Ports 80, 443, 5432, 9000 and 9999 must be free on the host.

### Configuration

Configuration lives in `.env.example` at the root of the repository. Edit that file before building: `make` copies it to `.env` on every run (overwriting any existing `.env`), and the backend containers read `.env.example` directly.

| Variable | Description |
| -------- | ----------- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | Credentials for the auth, user and feed databases |
| `DB_USER` / `DB_PASSWORD` | Credentials for the chat and company-jobs databases |
| `JWT_SECRET` | Secret used to sign login tokens |
| `GOOGLE_ID` / `GOOGLE_SECRET` / `GOOGLE_CALLBACK` | Google OAuth 2.0 client and callback URL |
| `MINIO_USER` / `MINIO_PASS` | Object storage credentials |
| `MINIO_URL` / `MINIO_PUBLIC_URL` | Internal and browser-facing addresses of the object storage |

### Build and run

```bash
git clone <repository-url>
cd ft_transcendence
make
```

`make` creates the database folders, copies the configuration, builds the images and starts 14 containers. The first build takes several minutes.

| What | Address |
| ---- | ------- |
| Application | <http://localhost> |
| API | <https://localhost> (self-signed certificate) |
| Object storage console | <http://localhost:9999> |

Open <https://localhost> once and accept the self-signed certificate; otherwise the application cannot reach the API.

### Other commands

| Command | Effect |
| ------- | ------ |
| `make clean` | Stops the containers and removes the project's volumes |
| `make re` | `clean`, then builds and starts again |
| `make fclean` | **Warning:** removes every Docker container, image, volume and network on the machine |

### Usage: the feed

1. Register at <http://localhost>, choose a role and complete the profile form.
2. Open the feed: `/home` for a user, `/feed` for a company.
3. Write a post, optionally attach files, and publish.
4. Like, comment and reply on any post. Open a post's own page with its timestamp link, or copy the link from the post menu.

> **To complete — kben-tou, akella, noel-baz, yzoullik:** usage of the other parts of the application.

---

## Team Information

| Login | Name | Role(s) | Responsibilities |
| ----- | ---- | ------- | ---------------- |
| kben-tou | Khalil Ben Touda | PM, Developer | **To complete — kben-tou** |
| akella | Amine Kella | Developer | **To complete — akella** |
| noel-baz | Noreddine El Baz | PO, Developer | **To complete — noel-baz** |
| yzoullik | Youssef Zoullikh | Tech Lead, Developer | **To complete — yzoullik** |
| olachgue | Omar | Developer | The social feed, end to end: the `ms-feed-posts` service, the feed routes in the gateway, and the feed pages in the frontend |

---

## Project Management

| Topic | How the team worked |
| ----- | ------------------- |
| Work organisation | The project was divided by domain. Each developer owned one or more backend services together with the frontend pages that use them, so that people could work in parallel. |
| Version control | One GitHub repository. Work is done on feature branches (for example `feature/feed`) and merged into the shared `release-v0.0` branch. |
| Meetings | **To complete — kben-tou (PM)** |
| Task tracking tool | **To complete — kben-tou (PM)** |
| Communication channel | **To complete — kben-tou (PM)** |

---

## Technical Stack

### Frontend

| Technology | Use |
| ---------- | --- |
| React 18 + TypeScript | User interface |
| Vite | Development server and build |
| Tailwind CSS | Styling |
| React Router | Routing and role-based route guards |
| TanStack React Query | Server data, caching, infinite scrolling |
| Zustand | Client state for the signed-in user and company |
| Axios | HTTP requests |
| STOMP.js + SockJS | WebSocket client |

### Backend

| Technology | Use |
| ---------- | --- |
| NestJS (TypeScript) | Gateway, auth, user and feed services |
| Spring Boot (Java) | Chat and company-jobs services |
| TypeORM / JPA (Hibernate) | Object-relational mapping |
| MinIO | Object storage for uploaded files |
| NGINX | HTTPS termination and reverse proxy |
| Docker Compose | Runs the whole stack |

### Database

**PostgreSQL**, one instance per service (PostGIS for company-jobs).

It was chosen because the data is relational — posts have comments, comments have replies, offers have applications — and needs constraints the database can enforce, such as "one like per user per post". Giving each service its own database keeps the services independent of one another.

### Justification of the main choices

| Choice | Reason |
| ------ | ------ |
| Microservices | Five developers could build, run and restart their own service without blocking the others. |
| A single gateway | Authentication is done once, in one place; the services behind it are not reachable from outside. |
| NestJS for the feed | Same language as the frontend, and its module structure maps directly onto posts, comments, likes and attachments. |
| MinIO for attachments | Files up to 50 MB do not belong in PostgreSQL, and an object store keeps the feed service stateless. |
| React Query on the feed | It provides cursor-based infinite scrolling and targeted cache invalidation, which the feed relies on to stay up to date. |

---

## Architecture

### Overview

```text
Browser ──HTTP──> Frontend (React, port 80)
   │
   └──HTTPS──> NGINX (port 443) ──> ms-gateway (NestJS)
                                        │
        ┌──────────┬──────────┬─────────┴────┬────────────────┐
        ▼          ▼          ▼              ▼                ▼
     ms-auth    ms-user   ms-feed-posts   ms-chat      ms-company-jobs
     (NestJS)   (NestJS)    (NestJS)    (Spring Boot)   (Spring Boot)
        │          │          │    │         │    │         │    │
     Postgres   Postgres   Postgres  └──────MinIO──────────────┘
                                           Postgres       PostGIS
```

Every request enters through NGINX and the gateway. The gateway checks the login token, then calls the service that owns the data. The feed service is reached over HTTP on the internal Docker network and is never exposed to the browser.

### Project structure

```text
ft_transcendence/
├── Makefile
├── docker-compose.yml
├── .env.example
├── frontend/src/
│   ├── Pages/FeedPage/        # feed UI (olachgue)
│   └── ...                    # other pages, components, routes
└── backend/
    ├── gateway/               # NGINX configuration
    ├── ms-gateway/            # API gateway — src/posts is the feed part (olachgue)
    ├── ms-feed-posts/         # feed service (olachgue)
    ├── ms-auth/
    ├── ms-user/
    ├── ms-chat/
    └── ms-company-jobs/
```

---

## Database Schema

### Feed database

Service `ms-feed-posts`, PostgreSQL 18.

```text
posts ──1:N── attachments
  │
  ├──1:N── comments ──1:N── comments (replies, via parentId)
  │
  └──1:N── likes
```

#### Table `posts`

| Field | Type | Notes |
| ----- | ---- | ----- |
| `id` | UUID | Primary key |
| `authorId` | UUID | Account id of the author; indexed |
| `authorRole` | VARCHAR(16), nullable | `USER` or `COMPANY` |
| `content` | VARCHAR(3000) | Post text |
| `createdAt` | TIMESTAMP(3) | Indexed together with `id` for pagination |
| `updatedAt` | TIMESTAMP | Set on edit |

#### Table `attachments`

| Field | Type | Notes |
| ----- | ---- | ----- |
| `id` | UUID | Primary key |
| `post` | UUID | Foreign key to `posts`, not null, deleted with the post |
| `objectKey` | VARCHAR, unique | Location of the file in MinIO |
| `originalName` | VARCHAR(255) | File name shown to users |
| `mimeType` | VARCHAR(100) | |
| `size` | INTEGER | Bytes |
| `createdAt` | TIMESTAMP | |

#### Table `comments`

| Field | Type | Notes |
| ----- | ---- | ----- |
| `id` | UUID | Primary key |
| `postId` | UUID | Foreign key to `posts`, deleted with the post |
| `accountId` | UUID | Account id of the commenter |
| `authorRole` | VARCHAR(50), nullable | `USER` or `COMPANY` |
| `parentId` | UUID, nullable | Foreign key to `comments`; set for a reply, deleted with its parent |
| `content` | VARCHAR(1000) | |
| `createdAt` / `updatedAt` | TIMESTAMP(3) | |

#### Table `likes`

| Field | Type | Notes |
| ----- | ---- | ----- |
| `id` | UUID | Primary key |
| `postId` | UUID | Foreign key to `posts`, deleted with the post |
| `accountId` | UUID | Account id of the user who liked |
| `createdAt` | TIMESTAMP(3) | |
| — | Unique (`postId`, `accountId`) | One like per account per post |

Author and commenter ids refer to accounts stored in the auth service. They are plain UUID columns, not database foreign keys, because each service has its own database.

### Other databases

| Database | Service | Status |
| -------- | ------- | ------ |
| Auth | `ms-auth` | **To complete — yzoullik** |
| User | `ms-user` | **To complete — yzoullik** |
| Chat | `ms-chat` | **To complete — noel-baz** |
| Company-jobs | `ms-company-jobs` | **To complete — akella, kben-tou** |

---

## Features List

### Feed

Worked on by **olachgue**.

| Feature | Description |
| ------- | ----------- |
| Create a post | Text up to 3000 characters, published by a user or a company |
| Attachments | Up to 10 images (JPEG, PNG, WebP, 5 MB each), 2 MP4 videos (50 MB each) and PDFs (10 MB each), 100 MB in total per post |
| Edit and delete a post | Only by its author |
| Feed tabs | All, Friends (posts from connections) and Trending |
| Infinite scrolling | Posts load 20 at a time as the reader scrolls |
| Likes | Like or unlike a post; one like per account |
| Comments and replies | Threaded comments up to 1000 characters |
| Edit a comment | Only by its author |
| Delete a comment | By its author, or by the author of the post it is on |
| Post page | Each post has its own page at `/posts/:id`, with a "copy link" action |
| Live updates | Like and comment counters refresh when a notification arrives; a banner announces new posts |
| New-post notifications | Publishing a post notifies the author's connections |
| Like and comment notifications | The author of a post is notified |
| Notification polling fallback | Notifications are re-fetched every 30 seconds in case the WebSocket drops |
| Deleted accounts | Deleting an account removes its posts, comments, likes and attachments |
| Loading states | Skeleton placeholders while the feed loads |

### Other features

> **To complete — kben-tou, akella, noel-baz, yzoullik:** one table per area, in the same format, stating who worked on it.

---

## Modules

### Chosen modules and points

Major = 2 points, Minor = 1 point.

| # | Category | Module | Type | Points |
| - | -------- | ------ | ---- | ------ |
| 1 | Web | Framework for both frontend and backend | Major | 2 |
| 2 | Web | Real-time features using WebSockets | Major | 2 |
| 3 | Web | User interaction (chat, profiles, friends) | Major | 2 |
| 4 | Web | ORM for the database | Minor | 1 |
| 5 | Web | Notification system | Minor | 1 |
| 6 | Web | File upload and management | Minor | 1 |
| 7 | Web | Advanced search with filters, sorting and pagination | Minor | 1 |
| 8 | User Management | Standard user management and authentication | Major | 2 |
| 9 | User Management | Remote authentication with OAuth 2.0 | Minor | 1 |
| 10 | User Management | Advanced permissions system | Major | 2 |
| 11 | User Management | Organization system | Major | 2 |
| 12 | Devops | Backend as microservices | Major | 2 |
| | | **Total** | | **19** |

7 Major × 2 + 5 Minor × 1 = **19 points** (14 required).

### Module details: feed part

Written by **olachgue**. For each module the feed takes part in: why it was chosen and how the feed implements it.

#### Module 1 — Framework for frontend and backend

- **Why:** a structured framework on each side keeps a five-person codebase consistent.
- **How:** `ms-feed-posts` is a NestJS application with four modules — posts, comments, likes, attachments. The feed interface is a set of React components in `frontend/src/Pages/FeedPage`.

#### Module 2 — Real-time features using WebSockets

- **Why:** counters and comments should change without reloading the page.
- **How:** the feed listens to the notifications the application already receives over STOMP. When a like or comment notification arrives, the feed and the open comment section refetch their data. New posts are announced with a banner so the list does not jump under the reader.

#### Module 4 — ORM

- **Why:** constraints and relations are declared once, next to the code that uses them.
- **How:** four TypeORM entities, described in [Database Schema](#database-schema). Deleting a post deletes its attachments, comments and likes through cascading foreign keys. The uniqueness of a like is enforced by the database, not only by application code.

#### Module 5 — Notification system

- **Why:** authors want to know when someone reacts, and connections want to know when someone posts.
- **How:** the gateway's posts controller sends a notification to each of the author's connections when a post is created, and to the post's author on a like or a comment, for both user and company authors. Each notification links to the post's page. In the top bar, a 30-second polling fallback covers a dropped WebSocket and stops as soon as the user logs out.

#### Module 6 — File upload and management

- **Why:** posts need media, and large files should not be stored in the database.
- **How:** a file travels from the browser through NGINX and the gateway to the feed service, which stores it in the MinIO bucket `feed-attachments` and keeps only its metadata in the `attachments` table. The feed service checks the type, the size and the number of files, and that the uploader is the post's author. NGINX accepts 101 MB on the attachment route only; every other route keeps a 5 MB limit.

#### Module 7 — Advanced search with filters, sorting and pagination

- **Why:** a feed grows without limit and cannot be loaded at once.
- **How:** the feed, the comments and the replies are paginated with opaque cursors instead of page numbers, so posts published while someone is reading do not shift the pages already loaded. The All / Friends / Trending tabs filter and order the feed on the server.

#### Module 10 — Advanced permissions system

- **Why:** users and companies both use the feed, and nobody may alter someone else's content.
- **How:** the gateway passes the caller's account id and role to the feed service. The service stores the author's role with each post and comment, and refuses any edit or deletion by someone who is not the author. The single exception is deliberate: a post's author may delete comments on their own post.

#### Module 12 — Backend as microservices

- **Why:** the feed can be built, restarted and broken without affecting login, chat or job offers.
- **How:** `ms-feed-posts` has its own Dockerfile and its own PostgreSQL database. It listens only on the internal Docker network; the gateway is its only caller. It exposes `/health`, which Docker Compose uses to know when the service is ready.

### Module details: other parts

> **To complete — kben-tou, akella, noel-baz, yzoullik:** for each module you worked on, the same three items: who worked on it, why it was chosen, how it was implemented.

---

## API Reference

All routes are served by the gateway at `https://localhost` and require an `Authorization: Bearer <token>` header.

### Feed routes

| Method | Route | Purpose |
| ------ | ----- | ------- |
| GET | `/posts?tab=&cursor=&limit=` | One page of the feed |
| POST | `/posts` | Create a post |
| GET | `/posts/:id` | One post |
| PATCH | `/posts/:id` | Edit own post |
| DELETE | `/posts/:id` | Delete own post |
| DELETE | `/posts/my-data` | Remove all of the caller's feed content |
| POST | `/posts/:id/like` | Like or unlike |
| GET | `/posts/:id/comments` | One page of comments or replies |
| POST | `/posts/:id/comments` | Comment or reply |
| PATCH | `/posts/:id/comments/:commentId` | Edit own comment |
| DELETE | `/posts/:id/comments/:commentId` | Delete a comment |
| GET | `/posts/:id/attachments` | List a post's attachments |
| POST | `/posts/:id/attachments` | Upload attachments to own post |

### Other routes

> **To complete — kben-tou, akella, noel-baz, yzoullik:** routes of the other services.

---

## Individual Contributions

### olachgue - Developer

#### What I built

- **`ms-feed-posts`**: the whole service — posts, threaded comments, likes, attachments, cursor pagination, the three feed tabs, and the rules on who may edit or delete what.
- **Feed routes in `ms-gateway`**: the posts controller. It forwards requests to the feed service with the caller's identity, works out the caller's connections for the Friends tab, and sends the feed's notifications.
- **Feed frontend** (`frontend/src/Pages/FeedPage`): the feed page with its tabs, the post composer with multi-file upload and previews, the post card, the post page, the threaded comment section, and the data hooks behind them.
- **Notification polling fallback** in the top bars.
- **Fixes outside the feed**: requests firing after logout, a malformed applications URL, and build errors in the production images.

#### Challenges and how they were solved

| Challenge | Solution |
| --------- | -------- |
| **Large uploads cross three layers.** A file passes through NGINX, the gateway and the feed service, each with its own size limit, and the default limits rejected videos. | A dedicated NGINX route for attachments with a higher limit and no request buffering; the real per-type limits stay in the feed service, where the file type is known. |
| **The feed showed stale data.** After a like or a comment, cached pages kept the old counters. | The feed queries are invalidated after each change and when a notification arrives, and the post page is never served from cache. |
| **Requests kept firing during logout.** Notification polling continued after the token was removed and produced 401 errors. | Polling now checks that a token exists first. |
| **A comment could be deleted through another post.** The rule "a post's author may delete comments on their post" checked the post id given in the request, but not that the comment belonged to that post, so anyone could delete any comment by supplying the id of one of their own posts. | Reproduced against the running application with three test accounts, added the missing check, and confirmed that the request is now refused while the two legitimate deletions still work. |

### kben-tou - PM, Developer

> **To complete — kben-tou:** what you built, and the challenges you faced and how you solved them.

### akella - Developer

> **To complete — akella:** what you built, and the challenges you faced and how you solved them.

### noel-baz - PO, Developer

> **To complete — noel-baz:** what you built, and the challenges you faced and how you solved them.

### yzoullik - Tech Lead, Developer

> **To complete — yzoullik:** what you built, and the challenges you faced and how you solved them.

---

## Resources

### References

| Topic | Link |
| ----- | ---- |
| NestJS | <https://docs.nestjs.com/> |
| TypeORM | <https://typeorm.io/> |
| React | <https://react.dev/> |
| TanStack Query (infinite queries, cache invalidation) | <https://tanstack.com/query/latest> |
| MinIO | <https://min.io/docs/minio/linux/index.html> |
| PostgreSQL | <https://www.postgresql.org/docs/> |
| NGINX WebSocket proxying | <https://nginx.org/en/docs/http/websocket.html> |
| STOMP protocol | <https://stomp.github.io/stomp-specification-1.2.html> |
| Docker Compose | <https://docs.docker.com/compose/> |

> **To complete — kben-tou, akella, noel-baz, yzoullik:** references used for your parts.

### AI usage

#### olachgue: feed, gateway feed routes, this README

Claude was used as an assistant for:

| Task | Part of the project |
| ---- | ------------------- |
| Debugging | Logout requests returning 401, a broken applications URL, TypeScript build errors in the production images |
| Code review | Audit of the feed service's access rules. It found that a comment could be deleted through another post's id; the fix and its test are described under [Individual Contributions](#individual-contributions) |
| Configuration | NGINX WebSocket timeout and upload size limits |
| Documentation | Drafting this README from the source code |

Every suggestion was read, tested against the running application and adapted before being kept.

#### Other team members

> **To complete — kben-tou, akella, noel-baz, yzoullik:** how AI was used for your parts.
