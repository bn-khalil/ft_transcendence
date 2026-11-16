*This project has been created as part of the 42 curriculum by kben-tou, akella, noel-baz, yzoullik, olachgue.*

# HirePath

A professional networking and recruitment platform: a social feed, real-time chat, job offers and application tracking, for job seekers and companies.

This README describes the current implementation, the team's confirmed responsibilities, working practices and use of AI.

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

The current Compose file publishes ports 80, 443, 5432, 5434, 9000, 9001 and 9999. These ports must be free on the host; 5434 and 9001 are bound to the loopback interface.

### Configuration

Configuration lives in `.env.example` at the root of the repository. Edit that file before building: `make` copies it to `.env` on every run, overwriting any existing `.env`. Some containers read `.env.example` directly; other settings are passed through Compose environment variables. Use local development credentials and keep real credentials out of version control.

| Variable | Description |
| -------- | ----------- |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` | Credentials for the auth, user and feed databases |
| `DB_USER` / `DB_PASSWORD` | Credentials for the chat and company-jobs databases |
| `JWT_SECRET` | Secret used to sign login tokens |
| `GOOGLE_ID` / `GOOGLE_SECRET` / `GOOGLE_CALLBACK` | Google OAuth 2.0 client and callback URL |
| `MINIO_USER` / `MINIO_PASS` | Object storage credentials |
| `MINIO_URL` / `MINIO_PUBLIC_URL` | Internal and browser-facing addresses of the object storage |
| `DB_NAME` / `DB_CHAT_NAME` / `DB_CHAT_HOST` | Company-jobs and chat database names and chat database host |
| `MINIO_BUCKET_RESUMES` | Bucket used for application resumes |
| `MS_COMPANY_JOBS_URL` | Internal company-jobs API base URL |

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
| `make clean` | Stops the containers and removes Compose-managed volumes; the auth/user bind-mounted database folders remain on disk |
| `make re` | `clean`, then builds and starts again |
| `make fclean` | **Warning:** removes every Docker container, image, volume and network on the machine |

### Usage: the feed

1. Register at <http://localhost>, choose a role and complete the profile form.
2. Open the feed: `/home` for a user, `/feed` for a company.
3. Write a post, optionally attach files, and publish.
4. Like, comment and reply on any post. Open a post's own page with its timestamp link, or copy the link from the post menu.

### Usage: accounts and profiles

1. Register with email/password, or choose Google sign-in.
2. Select the User or Company role when asked and complete onboarding.
3. As a user, open `/@me/profile` to manage your profile, education, experience and skills. Account settings are available through `/settings` and `/LoginSettings`.
4. The Privacy Policy and Terms of Service are available at `/privacy-policy` and `/terms-of-service`.

### Usage: companies

1. As a company, complete `/company/onboarding`, then open `/company/dashboard`.
2. Edit company information, logo and workplace photos through `/company/settings`.
3. View the company profile at `/company/profile`; its followers shortcut appears here, not in the top bar.
4. As a job seeker, open `/companies`, search by company name and choose **View Profile**.
5. Follow or unfollow the company. Company follows are immediate; they do not require accepting a friend request.

### Usage: offers, applications and interviews

1. As a company, create an offer at `/company/offer/create` and view listings at `/company/offers`.
2. As a user, browse `/jobs`, use the search/filter controls and open an offer.
3. Submit an application with contact information and a PDF resume. Track it through `/@me/applications`.
4. As a company, open `/applications`, inspect an application and update its review stage or schedule an interview.

### Usage: connections, chat and notifications

1. Open another user's profile and send a connection request. The recipient can accept it; users can also remove connections or block/unblock someone.
2. Open `/@me/chats` to send messages and supported attachments to another user.
3. Open the notification bell to see recent activity; selecting a notification marks it read and follows its link.
4. To demonstrate live updates between two accounts, use a normal browser window and an incognito window so their login storage stays separate.

---

## Team Information

| Login | Name | Role(s) | Responsibilities |
| ----- | ---- | ------- | ---------------- |
| kben-tou | Khalil Ben Touda | PM, Developer | Offers, applications and interviews in the shared company-jobs service and their frontend pages; shared notification integration |
| akella | Amine Kella | Developer | Company management frontend and backend, company follow integration, and privacy policy and terms pages |
| noel-baz | Noreddine El Baz | PO, Developer | Chat, relationships, notification service and user-profile frontend contributions |
| yzoullik | Youssef Zoullikh | Tech Lead, Developer | Authentication and user management, including Google OAuth, profiles and onboarding integration |
| olachgue | Omar | Developer | The social feed, end to end: the `ms-feed-posts` service, the feed routes in the gateway, and the feed pages in the frontend |

The team confirmed these main responsibility areas. Shared files also contain contributions and integration fixes from other members; owning a domain does not mean writing every line in it.

---

## Project Management

| Topic | How the team worked |
| ----- | ------------------- |
| Work organisation | The project was divided by domain. Each developer owned one or more backend services together with the frontend pages that use them, so that people could work in parallel. |
| Version control | One GitHub repository. Work is done on feature branches (for example `feature/feed`) and merged into the shared `release-v0.0` branch. |
| Meetings | The team held weekly meetings. |
| Task tracking tool | GitHub Issues. |
| Communication channel | Discord. |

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
| React Hook Form + Zod | Form handling and frontend validation |
| Tremor / Recharts | Company dashboard chart |
| STOMP.js + SockJS | WebSocket client |

### Backend

| Technology | Use |
| ---------- | --- |
| NestJS (TypeScript) | Gateway, auth, user and feed services |
| Spring Boot (Java) | Chat and company-jobs services |
| TypeORM / JPA (Hibernate) | Object-relational mapping |
| Passport / JWT / bcrypt | Google login integration, signed access tokens and password hashing |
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
| A single gateway | The browser uses one HTTP API, and protected routes validate the access token before calling the relevant service. Internal application services use the Docker network. |
| NestJS for the feed | Same language as the frontend, and its module structure maps directly onto posts, comments, likes and attachments. |
| MinIO for attachments | Files up to 50 MB do not belong in PostgreSQL, and an object store keeps the feed service stateless. |
| React Query on the feed | It provides cursor-based infinite scrolling and targeted cache invalidation, which the feed relies on to stay up to date. |
| Spring Boot with JPA | The chat and recruitment domains use Java services, validation DTOs and relational entities/repositories. |
| PostGIS | Offers can store geographic points for location-based search. |
| STOMP over SockJS | Chat and notification events share a persistent connection rather than waiting for a page refresh. |
| Separate account and profile IDs | Login identity stays in Auth; user/company domain data stays in the service that owns it. |

---

## Architecture

### Overview

```text
Browser ──HTTP──> Frontend (React, port 80)
   │
   └──HTTPS──> NGINX (port 443) ──> ms-gateway (NestJS)
                                        │
                ┌───────────────────────┤
                │ TCP   ms-auth         ──> Auth PostgreSQL
                │ TCP   ms-user         ──> User PostgreSQL
                │ HTTP  ms-feed-posts    ──> Feed PostgreSQL
                │ HTTP  ms-chat         ──> Chat PostgreSQL
                └ HTTP  ms-company-jobs  ──> Company-jobs PostgreSQL/PostGIS

Feed / Chat / Company-jobs ──> MinIO (files)
Browser ──SockJS/STOMP through NGINX/gateway──> ms-chat (live events)
```

Browser API requests enter through NGINX and the gateway. Public endpoints, such as signup and offer/company listing, do not require a token; protected handlers apply authentication and, where configured, role/ownership checks. This does not mean every endpoint has a complete ownership check. MinIO file URLs and the frontend are served separately.

| Connection | Transport | Purpose |
| ---------- | --------- | ------- |
| Gateway to `ms-auth` / `ms-user` | NestJS TCP request/reply | Account and profile operations |
| Gateway to feed / chat / company-jobs | HTTP | Posts, relationships, notifications and recruitment APIs |
| Browser to chat through NGINX/gateway | SockJS / STOMP at `/ws` | Live chat, delivery events and notifications |
| Feed / chat / company-jobs to MinIO | Object-storage API | Media, chat attachments, company images and resumes |

Each data-owning service has its own database; the gateway has none. IDs passed between services are logical references, not foreign keys between databases.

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

| Service | Tables / entities | Data and relationships |
| ------- | ----------------- | ---------------------- |
| `ms-auth` | `auth` | UUID account ID, unique username/email, password hash, role and Google-login flag. Google accounts may have no local password. |
| `ms-user` | `user`, `education`, `experience`, `skill` | A user profile has an `authId`, personal details and completion state. Education, experience and skills each belong to one user through local foreign keys with delete cascading. |
| `ms-chat` | `chat_room`, `messages`, `friends`, `notifications` | Rooms store a unique participant pair. Messages store room/sender/receiver IDs, text, file metadata and delivery state. Relationships store participant IDs/types and `PENDING`, `ACCEPTED` or `BLOCKED` state. Notifications store recipient, actor, type, message, link, creation time and read time. These IDs are stored as strings; message/room and cross-service links are resolved by application code rather than entity foreign keys. |
| `ms-company-jobs` | `company`, `offers`, `applications`, `interviews` and collection tables | A company has a unique Auth owner ID. Offers belong to a company; applications reference an offer and may reference a company. An application has at most one interview through the unique `applicant_id` foreign key. Social links, photos, offer lists and application URLs use collection tables. |

```text
Auth account ──logical owner/account link──> user profile or company profile

User database:       user 1 ── N education / experience / skill
Company-jobs DB:     company 1 ── N offers 1 ── N applications 1 ── 0..1 interview
Chat database:       room IDs / participant IDs ──logical links──> messages and profiles
Feed database:       post 1 ── N attachments / comments / likes
```

Applications identify the candidate by the user **profile** UUID. Feed authors use the **Auth account** UUID. Relationships and notifications use user/company **profile** IDs. These IDs must not be substituted for one another. For relationships, the `USER`/`COMPANY` type determines which domain an ID belongs to.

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
| Deleted accounts | Account cleanup removes posts, comments, likes and attachment records; this does not establish that MinIO objects are also removed |
| Loading states | Skeleton placeholders while the feed loads |

### Accounts and user profiles

Main domain: **yzoullik**, with user-profile frontend contributions from **noel-baz** and shared fixes.

| Feature | Description |
| ------- | ----------- |
| Email/password login | Registration, bcrypt password hashing and JWT-based sign-in |
| Google login | OAuth callback, account lookup/creation and role selection |
| Profile onboarding | User/company role and profile completion determine the next page |
| User profile | Personal information, image, headline, location and about text |
| Profile records | Create, read, update and delete education, experience and skills |
| User search | Search users by first or last name |
| Account settings | Update username/email/password where supported; delete the account |

### Company management

Main domain: **akella**, with shared relationship and notification integrations.

| Feature | Description |
| ------- | ----------- |
| Company onboarding | Initialize the owner-linked profile and complete the company form |
| Profile settings | Edit company details, social links, logo and up to three workplace photos |
| Images | Upload/retrieve company images through the gateway and MinIO |
| Company directory | Search companies by name and browse paginated results |
| Owner/visitor views | Owners see settings and followers; visiting users see Follow/Unfollow |
| Dashboard | Offer/application totals, applications-by-day chart and offer overview |
| Company deletion | Confirmation dialog followed by company and login-account deletion requests |
| Legal pages | Privacy Policy and Terms of Service |

### Offers, applications and interviews

Main domain: **kben-tou** in the shared `ms-company-jobs` service.

| Feature | Description |
| ------- | ----------- |
| Offer publishing | Title, description, location, job type, categories, requirements, responsibilities and nice-to-haves |
| Offer discovery | Text, category and job-type filters, location parameters and pagination |
| Company listings | List and delete offers through company-facing pages |
| Applications | Submit contact details, links, additional information and a PDF resume |
| Resume access | Request a signed MinIO URL for the uploaded resume |
| Recruitment stages | Initial review, review, shortlist, interview, hired or rejected |
| Interviews | Create, view, edit and delete interview details |
| Candidate tracking | View submitted applications and their current stage |

### Relationships, chat and notifications

Main domain: **noel-baz**; notification triggers and company/feed integration are shared with **kben-tou**, **akella** and **olachgue**.

| Feature | Description |
| ------- | ----------- |
| User connections | Send/accept requests and remove a relationship |
| Blocking | Block/unblock a user and restrict chat interactions |
| Company following | Follow/unfollow without a friend-request acceptance step |
| Relationship status | Read shared friendship status with a target type |
| Direct messages | Persist messages and deliver them through STOMP |
| Conversation history | Load conversations, previous messages and pending messages |
| Chat attachments | Upload and retrieve supported files through the chat service |
| Presence and delivery | Connection presence and message-delivery events |
| Notifications | Persist events, push updates after commit, list recent items and mark them read |

---

## Modules

### Target modules and points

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

7 Major × 2 + 5 Minor × 1 = **19 target points** (14 required). This is the team's module selection, not a verified evaluation score. Each module must satisfy the complete subject requirements. In particular, the current company model has a single owner and no organization membership/admin-role system; company profiles alone do not establish that the Organization or Advanced Permissions modules qualify.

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
- **How:** a file travels from the browser through NGINX and the gateway to the feed service, which stores it in the MinIO bucket `feed-attachments` and keeps only its metadata in the `attachments` table. The feed service checks the type, the size and the number of files, and that the uploader is the post's author. NGINX accepts 101 MB on the feed attachment route, 6 MB on company-image uploads and 5 MB on the general API route.

#### Module 7 — Advanced search with filters, sorting and pagination

- **Why:** a feed grows without limit and cannot be loaded at once.
- **How:** the feed, the comments and the replies are paginated with opaque cursors instead of page numbers, so posts published while someone is reading do not shift the pages already loaded. The All / Friends / Trending tabs filter and order the feed on the server.

#### Module 10 — Advanced permissions system

- **Why:** users and companies both use the feed, and nobody may alter someone else's content.
- **How:** the gateway passes the caller's account id and role to the feed service. The service stores the author's role with each post and comment, and refuses any edit or deletion by someone who is not the author. The single exception is deliberate: a post's author may delete comments on their own post.

#### Module 12 — Backend as microservices

- **Why:** the feed can be built and restarted separately from the other services, while its integrations still depend on the gateway, storage and notification services.
- **How:** `ms-feed-posts` has its own Dockerfile and its own PostgreSQL database. It listens only on the internal Docker network; the gateway is its only caller. It exposes `/health`, which Docker Compose uses to know when the service is ready.

### Module details: other parts

| Module | Main contributors | Why / current implementation |
| ------ | ----------------- | ---------------------------- |
| Frameworks | All members | Shared structure for a multi-person project: React frontend, NestJS gateway/auth/user/feed and Spring Boot chat/company-jobs. |
| Real-time features | noel-baz; company/feed integrations by akella and olachgue | Users should receive activity without reloading. STOMP/SockJS carries chat/delivery events and user-targeted notification events. |
| User interaction | noel-baz, yzoullik, akella | Profiles, connection requests, company follows and direct chat connect the two roles. |
| ORM | All backend contributors | TypeORM entities describe Auth/User/Feed data; JPA entities/repositories describe Chat/Company-jobs data and local relationships. |
| Notifications | noel-baz, kben-tou, akella, olachgue | Persist activity before pushing it. Spring notification delivery runs after transaction commit; domain code provides event triggers and links. |
| File uploads | kben-tou, akella, noel-baz, olachgue | Store resumes and media outside relational tables using MinIO; keep object keys/URLs and metadata in service databases. |
| Search/pagination | kben-tou, akella, yzoullik, olachgue | Keep directories and listings usable as data grows: offer filters/location, company-name search, user search and paginated/cursor lists. |
| Standard user management | yzoullik; profile UI contributions by noel-baz | Separate login identity from profile details, hash passwords with bcrypt and issue JWTs for protected requests. |
| OAuth 2.0 | yzoullik | Allow Google sign-in through Passport, an OAuth callback and subsequent role/profile completion. |
| Permissions | Shared gateway/backend work | USER/COMPANY route guards, company ownership checks and feed author checks. Complete coverage and subject compliance still require verification. |
| Organization | akella | Company initialization, owner-linked profiles, settings and deletion. Membership, invitations and organization administrator roles are not implemented. |
| Microservices | All members | Separate containers and databases for Auth, User, Feed, Chat and Company-jobs, connected through the gateway over TCP/HTTP. |

---

## API Reference

The browser API base URL is `https://localhost`. Protected routes require an `Authorization: Bearer <token>` header. Signup, signin, Google login, company listing/public profiles/images and offer listing include public handlers. The tables describe routes, not a guarantee of complete ownership protection on every operation.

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

### Authentication and user routes

| Method | Route | Purpose |
| ------ | ----- | ------- |
| POST | `/auth/signup`, `/auth/signin` | Register or obtain an access token |
| GET | `/auth/google`, `/auth/google/callback` | Start and complete Google login |
| GET | `/auth/profile` | Current account |
| POST | `/auth/updateRole`, `/auth/updateEmail`, `/auth/updateUserName`, `/auth/updatePassword` | Account settings; role changes return a new token |
| DELETE | `/auth/delete` | Account deletion and related cleanup requests |
| GET | `/users/profile` | Current user profile |
| GET | `/users/getUser/:id`, `/users/byAuth/:authId` | Profile lookup by profile ID or Auth ID |
| PATCH | `/users` | Update current user profile |
| POST | `/users/upload`, `/users/updateAbout`, `/users/searchUsers` | Profile image, about text or name search |
| POST / GET / PATCH / DELETE | `/educations`, `/experiences`, `/skills` | Profile-record operations; update/delete IDs are passed in the body |
| GET | `/educations/findByUser`, `/experiences/findByUser`, `/skills/findByUser` | Current user's records |
| GET | `/educations/findByUserId/:id`, `/experiences/findByUserId/:id`, `/skills/findByUserId/:id` | Records for a profile ID |

### Company routes

| Method | Route | Purpose |
| ------ | ----- | ------- |
| GET | `/company?name=&page=&size=` | Paginated company directory |
| GET | `/company/profile` | Company owned by the current Auth account |
| POST | `/company/init` | Initialize the current company's profile |
| GET | `/company/:id`, `/company/byOwner/:authId` | Company lookup |
| PUT / DELETE | `/company/:id` | Update/delete an owned company |
| POST | `/company/:id/upload-image` | Upload multipart field `file` |
| GET | `/company/:id/upload-image/:filename` | Retrieve a company image |
| GET | `/company/:id/offers`, `/company/:id/applications` | Company offers/applications with pagination |

### Offers, applications and interviews

| Method | Route | Purpose |
| ------ | ----- | ------- |
| GET | `/offers?search=&categories=&jobtypes=&userLon=&userLat=&page=&size=` | Search offers |
| GET / DELETE | `/offers/:id` | Read/delete an offer; details currently require the USER role |
| POST | `/offers` | Publish an offer |
| POST | `/offers/applications` | Submit a multipart application with resume |
| GET | `/user/:userId/applications` | Candidate's applications |
| GET / PATCH / DELETE | `/application/:applicationId` | Read application, update stage or delete |
| GET | `/offer/:offerId/user/:userId/application` | Application for an offer/candidate pair |
| GET | `/applications/:applicationId/resume-url` | Signed resume download URL |
| POST | `/interview/create` | Schedule an interview |
| GET | `/interview/:applicationId` | Interview lookup by application ID |
| PATCH | `/interview/:interviewId/edit` | Edit an interview; the current gateway parameter is named applicationId, but the Java endpoint expects an interview ID |
| DELETE | `/interview/:interviewId` | Delete an interview |

### Relationships, chat and notifications

| Method | Route | Purpose |
| ------ | ----- | ------- |
| GET | `/friends/friendship?targetId=&targetType=` | Relationship state; use `targetType=COMPANY` for company follows |
| POST / PUT | `/friends/request`, `/friends/accept` | Send/accept a user connection request |
| DELETE | `/friends/unfollow` | Remove a user relationship |
| POST / DELETE | `/friends/followCompany`, `/friends/unfollowCompany` | Follow/unfollow a company; body contains `targetId` |
| POST / PUT | `/friends/block`, `/friends/unblock` | Block/unblock a user |
| GET | `/friends/followers` | Current profile's connections/followers |
| GET | `/chat/conversations`, `/chat/pending`, `/chat/messages/:otherUserId` | Conversations, pending messages and history |
| POST / GET | `/chat/upload`, `/chat/files/:fileName` | Chat attachment upload/retrieval |
| GET | `/chat/presence/:userId` | Presence lookup |
| GET / POST | `/notifications` | List/create notifications |
| PATCH | `/notifications/:id/read` | Mark a notification read |
Connect the SockJS client to `/ws` and provide the JWT in the STOMP `Authorization` connect header. Publish chat messages to `/app/chat` and delivery acknowledgements to `/app/chat.delivered`. User chat clients subscribe to `/topic/messages.PROFILE_ID`; notification clients subscribe to `/user/queue/notifications`.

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

#### Main implementation

- **Offers:** Spring Boot offer entities, DTOs, repositories/services and gateway routes, plus offer creation, search, detail and company-listing pages.
- **Applications:** multipart application submission, contact details, resume storage/download URLs, candidate lists and company review pages.
- **Interviews:** scheduling and editing interview details linked to an application, with recruitment-stage updates.
- **Search:** offer text/category/job-type filters, location parameters and pagination.
- **Shared integration:** notification triggers and company-followers UI contributions. These build on the chat/notification service rather than replacing it.

#### Technical challenges handled in the implementation

| Challenge | Implementation |
| --------- | -------------- |
| Offers have structured data and geographic information. | JPA entities, collection tables for list fields and a PostGIS point for location. |
| Applications include files as well as form fields. | Forward multipart data through the gateway, store the resume in MinIO and retain its object path in the application. |
| A candidate progresses through several recruitment stages. | Store the review status and expose it through candidate and company application views; interviews reference an application. |
| Offer form limits differed from persistence limits. | Align the offer title limit at 160 characters and validate the 500-character offer list entries. Application-field limits remain a separate concern. |

The company profile domain in this shared service belongs to akella; offers, applications and interviews belong to kben-tou.

### akella - Developer

#### What I built

My main responsibility is the **company-management part of HirePath**, from the React pages through the NestJS gateway to the company domain in the Spring Boot service. The `ms-company-jobs` service is shared with the offers and recruitment work; my responsibility is its company domain.

| Area | My contribution |
| ---- | --------------- |
| Company onboarding and settings | A shared form for completing and editing the company profile: name, description, logo, website, industry, employee count, founding date, social links and workplace photos. |
| Company profiles | The company's own profile and the profile shown to visiting users. Owners see settings and a followers button; visiting users see Follow/Unfollow instead. The followers button appears on the owner profile, not in the company top bar. |
| Browse companies | Company cards, search by name and pagination, with links to each company profile. |
| Company dashboard | Offer and application totals, an applications-by-day chart and an offer overview, using the existing offers and applications APIs. |
| Company backend | Company initialization, lookup, updates, validation, persistence, image upload/retrieval and company deletion. The gateway checks the COMPANY role and ownership for protected company operations. |
| Company images | Upload logos and workplace photos to MinIO and save their URLs with the company profile. |
| Following integration | Connect the company Follow/Unfollow button to the relationship endpoints provided by my teammate and load the saved status through the shared friendship endpoint with `targetType=COMPANY`. Company following does not require a pending friend request. |
| Live company notifications | Adapt the shared socket connection to support company notification sessions, reusing the existing notification system. |
| Routing | Protect company pages before loading the company profile, redirect visitors with the wrong role, and prevent completed companies from returning to onboarding. |
| Account deletion | Add a confirmation dialog and connect company deletion to deletion of the login account. These are separate requests in the current implementation. |
| Legal pages | Add the Privacy Policy and Terms of Service pages at `/privacy-policy` and `/terms-of-service`. |

#### How the company flow works

1. After company registration, the backend links a company profile to the Auth account through `ownerId`.
2. The company completes onboarding. The profile is saved in the company database, and its completion state is reflected in the frontend store.
3. Company pages load profile data into Zustand. The dashboard also reads offers and applications from the recruitment APIs.
4. A job seeker browses companies, opens a profile and follows or unfollows it through the existing relationship service.
5. The company receives live notification updates through the shared STOMP/SockJS connection.

The company database uses JPA/Hibernate entities and repositories. `Company.ownerId` refers to an account in the separate Auth database; it is an application-level link, not a database foreign key across services. Company images are stored in MinIO, while profile fields and image URLs are stored in PostgreSQL/PostGIS.

#### Challenges and how they were solved

| Challenge | Solution |
| --------- | -------- |
| A USER could reach the company profile loader by entering a company URL. | Put the role guard before `CompanyProvider`, keeping access redirects in the routes and profile loading in the provider. |
| Company onboarding must be available to incomplete companies but closed after completion. | Check the role before loading company data, then use the completion guards to select onboarding or the dashboard. |
| The relationship system distinguishes users from companies. | Reuse the teammate's follow/unfollow routes and pass `targetType=COMPANY` when checking friendship status. |
| Company notifications need a live socket even though companies do not use the user-to-user chat flow. | Connect the company session using the company profile ID and keep user chat-message subscriptions separate. |
| Visitors saw an owner-only followers shortcut, and owners saw it twice. | Show it only on the owner's company profile and remove the duplicate from the company top bar. |

#### Scope and shared work

Authentication and OAuth, the general layouts/sidebar/top bars, user profiles, the chat and relationship services, the feed, and the offers/application/interview systems are teammate-owned areas. My company pages use those systems, and I made targeted integration fixes where needed; I did not build those entire modules. My presentation responsibility is **Core Features & Modules**, which covers the wider product as well as my own implementation.

### noel-baz - PO, Developer

#### Main implementation

- **`ms-chat`:** direct messages, conversation rooms, message history, attachment support, pending-message delivery and presence.
- **Relationships:** user connection requests, acceptance, removal, blocking/unblocking and company follow/unfollow operations.
- **Notifications:** stored notification events, recipient-specific listing/read state and live delivery through Spring messaging, with shared integration changes from other members.
- **Gateway/frontend:** chat and relationship routes, the shared chat provider, messaging/connection screens and user-profile frontend contributions.

#### Technical challenges handled in the implementation

| Challenge | Implementation |
| --------- | -------------- |
| Chat operations need the authenticated profile identity. | Authenticate STOMP connections and derive the sender from the connected principal rather than trusting a supplied sender ID. |
| User connections and company follows have different behavior. | Keep participant types in the relationship key; user requests start pending, while company follows are accepted immediately. |
| Live delivery must not announce a notification before it is saved. | Save the notification inside a transaction and publish to the recipient after commit. |
| A recipient may be disconnected when a message arrives. | Persist messages and fetch pending messages when the recipient reconnects; send delivery acknowledgements. |

Company and feed event triggers are shared integrations. The main chat, relationship and notification domain belongs to noel-baz; other members contributed triggers and UI integration.

### yzoullik - Tech Lead, Developer

#### Main implementation

- **`ms-auth`:** account registration/login, unique account credentials, bcrypt password hashing, Google account handling and account settings/deletion.
- **Authentication gateway:** JWT issuance, protected-route guards and Google OAuth start/callback routes.
- **`ms-user`:** user profiles and education, experience and skill entities, accessed through NestJS TCP messages from the gateway; several members contributed profile fixes.
- **Frontend integration:** authentication, role selection, onboarding and persisted login/profile state, with shared changes from other members.

#### Technical challenges handled in the implementation

| Challenge | Implementation |
| --------- | -------------- |
| Credentials and public profile information belong to different domains. | Store accounts in Auth and link user profiles through `authId`; keep profile IDs distinct from account IDs. |
| Passwords must not be stored as readable text. | Hash local passwords with bcrypt and compare hashes during sign-in. |
| Google users may not have a local password or a selected role. | Track Google accounts with `gAuth`, issue a JWT after the OAuth callback and let the frontend request role/profile completion. |
| Frontend routes differ by role and completion state. | Use persisted user state and route guards to direct users to the relevant home or onboarding page; company routing includes akella's integration changes. |

The main authentication and user-management domain belongs to yzoullik. Shared frontend pages and profile features also include contributions from other members.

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

Additional documentation for the implemented stack:

| Topic | Link |
| ----- | ---- |
| Spring Boot | <https://docs.spring.io/spring-boot/> |
| Spring Data JPA | <https://docs.spring.io/spring-data/jpa/reference/> |
| Spring WebSocket/STOMP | <https://docs.spring.io/spring-framework/reference/web/websocket/stomp.html> |
| React Router | <https://reactrouter.com/> |
| Zustand | <https://zustand.docs.pmnd.rs/> |
| Zod | <https://zod.dev/> |
| PostGIS | <https://postgis.net/documentation/> |

These are documentation links for the technologies present in the repository, not a claim that every member personally consulted every reference.

### AI usage

#### Team use

The team used AI to understand the theory behind the project in depth and to debug complex problems. This includes asking for explanations of concepts and code behavior, interpreting errors and investigating possible causes of failures. This shared use applies to kben-tou, akella, noel-baz, yzoullik and olachgue; additional known uses are documented below.

#### olachgue: feed, gateway feed routes, this README

Claude was used as an assistant for:

| Task | Part of the project |
| ---- | ------------------- |
| Debugging | Logout requests returning 401, a broken applications URL, TypeScript build errors in the production images |
| Code review | Audit of the feed service's access rules. It found that a comment could be deleted through another post's id; the fix and its test are described under [Individual Contributions](#individual-contributions) |
| Configuration | NGINX WebSocket timeout and upload size limits |
| Documentation | Drafting this README from the source code |

Every suggestion was read, tested against the running application and adapted before being kept.

#### akella: company management and documentation

Codex was used to explain the company flow and technology choices, review and simplify company code, debug company routing and notification integration, identify edge cases, draft commit messages and write documentation. Accepted edits were kept separate from proposed changes; the author decides which changes to commit. AI assistance also included reviewing shared project code. Its suggestions and module-point estimates are not proof that a feature passes evaluation.
