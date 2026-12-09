*This project has been created as part of the 42 curriculum by kben-tou, akella, noel-baz, yzoullik, olachgue.*

# HirePath

A professional networking and recruitment platform for job seekers and companies, built with React, NestJS and Spring Boot.

## Table of Contents

1. [Description](#description)
2. [Instructions](#instructions)
3. [Usage](#usage)
4. [Team Information](#team-information)
5. [Project Management](#project-management)
6. [Technical Stack](#technical-stack)
7. [Architecture](#architecture)
8. [Database Schema](#database-schema)
9. [Features List](#features-list)
10. [Modules](#modules)
11. [API Reference](#api-reference)
12. [Individual Contributions](#individual-contributions)
13. [Known Limitations](#known-limitations)
14. [Resources](#resources)

## Description

**HirePath** brings professional profiles, social interaction and recruitment into one application. Its goal is to help job seekers discover companies and opportunities, while giving companies a place to present their business and manage applicants.

The application has two roles:

- **User:** builds a professional profile, connects with people, follows companies, publishes posts, chats and applies for jobs.
- **Company:** completes a company profile, publishes posts and job offers, receives notifications, reviews applications and manages interviews.

### Key features

- Email/password registration and Google OAuth sign-in.
- User profiles with education, experience and skills; company profiles with branding and workplace photos.
- Company browsing, offer search, filters, location-based ordering and pagination.
- Resume upload, application tracking, recruitment stages and interview scheduling.
- User connection requests, blocking, and immediate company follow/unfollow.
- Direct chat, attachments, presence, delivery acknowledgements and live notifications.
- A social feed with media, likes, threaded comments, replies and dedicated post pages.
- Company dashboard, account settings, Privacy Policy and Terms of Service pages.

The backend consists of **five domain services plus one API gateway**, with a separate database for each domain service. The repository provides a Docker Compose development environment. Implemented features and remaining gaps are distinguished below; module selection is not a guarantee of evaluation points.

## Instructions

### Prerequisites

| Requirement | Details |
| ----------- | ------- |
| Git | Git 2.x; access to this repository is required to clone it. |
| Docker Engine or Docker Desktop | A running Docker daemon able to build Linux containers. |
| Docker Compose | The plugin that provides `docker compose`; the legacy `docker-compose` command is not used. |
| GNU Make | Make 4.x for the root Makefile. |
| Browser | A current Chromium-based browser, such as Chrome or Brave. |
| Network | Internet access for images, npm/Maven dependencies and Google OAuth. |

The local documentation check used Docker Engine **29.9.3**, Compose **5.7.1**, Git **2.47.3** and GNU Make **4.4.1**. These are observed versions, not established minimum versions.

Node.js, Java, Maven and PostgreSQL do not need to be installed on the host for the Docker workflow. Images use Node.js **26**, Java **25**, PostgreSQL **18** for Auth/User/Feed, PostgreSQL **15** for Chat and PostgreSQL **15 + PostGIS 3.3** for Company-jobs. The PostGIS service requests `linux/amd64`; other host architectures need compatible emulation.

Published host ports are **5173** (frontend), **5174** (HTTPS API and sockets), **9000** (object-storage API) and **9999** (object-storage console). Domain services and databases communicate on the Docker network; their container ports are not published to the host.

### 1. Clone the repository

```bash
git clone https://github.com/bn-khalil/ft_transcendence.git
cd ft_transcendence
```

### 2. Configure the environment

Copy the repository template, then put your local development settings in the ignored `.env` file:

```bash
cp .env.example .env
```

Keep `.env.example` free of credentials. Compose reads `.env`, and `make` preserves that file. Use fresh credentials: values that appeared in Git history must be rotated in any environment that still uses them.

| Variables | Purpose / expected form |
| --------- | ----------------------- |
| `AUTH_DATABASE_HOST`, `USER_DATABASE_HOST` | Compose hostnames `auth_database` and `user_database`. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Auth/User database settings; Feed shares the PostgreSQL credentials but uses its own database. |
| `DB_NAME`, `DB_CHAT_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT` | Company-jobs and Chat database settings; PostgreSQL uses internal port 5432. |
| `DB_CHAT_HOST` | Chat database Compose hostname: `db-chat`. |
| `JWT_SECRET` | Signing secret for access tokens. Generate a fresh random value with `openssl rand -hex 32`. Never reuse a value that has appeared in Git history. |
| `GOOGLE_ID`, `GOOGLE_SECRET`, `GOOGLE_CALLBACK` | Google OAuth settings. The callback must match the gateway URI registered in Google, normally `https://localhost:5174/auth/google/callback` in development. |
| `FRONTEND_ORIGIN` | Browser origin allowed by the chat WebSocket endpoint and used for the OAuth return, normally `http://localhost:5173` in development. Set it to the exact public origin in production, including the scheme. |
| `VITE_API_URL` | Browser-facing gateway URL. Stored in the frontend at build time. Leave it unset when frontend and gateway share an origin. |
| `MINIO_URL` | Internal object-storage URL, normally `http://minio:9000`. |
| `MINIO_PUBLIC_URL` | Browser-reachable object-storage URL, normally `http://localhost:9000`. |
| `MINIO_USER`, `MINIO_PASS` | Object-storage credentials. |
| `MINIO_BUCKET_RESUMES` | Bucket name for resumes and company images. |
| `MS_COMPANY_JOBS_URL` | Internal API base URL, normally `http://company-jobs-service:9001/api/v1/`. |
| `FEED_ATTACHMENTS_BUCKET` | Feed bucket; Compose currently supplies `feed-attachments` directly to the feed container. |
| `HIREPATH_SEED_DEMO_OFFERS` | Defaults to `false`. Set to `true` for an isolated local demo with an empty database. |

Other environment entries and per-service defaults are defined in `docker-compose.yml` and the service configuration files. Compose supplies the company database host and service port directly.

Set `GOOGLE_ID`, `GOOGLE_SECRET` and `GOOGLE_CALLBACK` before starting the gateway. It initializes the Google strategy at startup, including for sessions that use email and password. To sign in with Google, use a registered OAuth client and allow your test account if the consent configuration requires it.

`JWT_SECRET` is validated at gateway startup: the gateway refuses to start if it is missing or shorter than 32 characters. Generate it with `openssl rand -hex 32` and keep it only in the ignored `.env`.

### 3. Build and start

```bash
docker compose config --quiet
make
```

`make` creates the Auth/User database directories, builds the images and starts **14 services** in the foreground. Initial startup includes dependency installation, compilation and database initialization, so it can take several minutes.

Java images compile the services with Maven during the image build and skip tests. NestJS containers install dependencies and build before starting. The frontend container runs the Vite development server on port 5173, mapped to the same host port. NGINX listens on container port 443, mapped to host port 5174.

### 4. Check startup and open the application

In another terminal:

```bash
docker compose ps
docker compose logs --tail=100 frontend ms-gateway ms-auth ms-user ms-company-jobs ms-chat ms-feed-posts
```

| Service | Local address |
| ------- | ------------- |
| Frontend / landing page | [http://localhost:5173](http://localhost:5173) |
| HTTPS API and socket entry point | [https://localhost:5174](https://localhost:5174) |
| NGINX health endpoint | [https://localhost:5174/nginx-health](https://localhost:5174/nginx-health) |
| Object-storage API | [http://localhost:9000](http://localhost:9000) |
| Object-storage console | [http://localhost:9999](http://localhost:9999) |

NGINX generates a self-signed certificate during its image build. For this local environment, open `https://localhost:5174/nginx-health` in the browser and accept the local certificate warning before signing in. A successful health response is `healthy`; it confirms NGINX is reachable, not that every backend dependency is ready. Open the frontend at `http://localhost:5173`; port 5174 serves API requests rather than the landing page.

### Production frontend

```bash
docker build --target production --build-arg VITE_API_URL=https://api.example.com -t hirepath-frontend ./frontend
```

The production image serves the compiled frontend on port 80. Put it behind the host’s HTTPS reverse proxy. For same-origin deployment, omit the build argument and route API and WebSocket requests to the gateway at that origin. Keep SPA route fallback enabled for direct links like `/job/:id` and `/company/dashboard`. Configure the gateway’s `FRONTEND_ORIGIN`, Google callback URI, browser-reachable object-storage origin, and WebSocket upgrade forwarding before validating the deployed environment.

Use a clean production database with demo seeding disabled. The seeding switch controls startup behavior and leaves content already present in a database in place. Verify sign-in, uploads, a direct route reload, and two-account chat through the public HTTPS proxy before opening the service to users.

### Compilation and shutdown

After the stack is running, compile the frontend without changing its source:

```bash
docker compose exec -T frontend npm run build
```

Use these lifecycle commands deliberately:

| Command | Effect |
| ------- | ------ |
| `docker compose stop` | Stop services while retaining containers and stored data. |
| `docker compose up -d` | Start in the background using the current configuration/images. |
| `docker compose down` | Remove the project's containers/network while retaining named data volumes. |
| `make clean` | Run `docker compose down -v`; named data volumes are removed, while Auth/User database bind folders remain on disk. |
| `make re` | Run `make clean`, then rebuild/start; named-volume data is reset. |
| `make fclean` | Avoid on a shared machine. This target attempts to remove Docker containers, images, volumes and networks across the whole host. Use `docker compose down` to stop only HirePath. |

### Troubleshooting

| Symptom | Check |
| ------- | ----- |
| `ERR_CONNECTION_REFUSED` | Confirm services are running, use frontend port 5173/API port 5174 and check for port conflicts. Inspect the relevant container's logs. |
| Page loads but API/socket requests fail | Check the local HTTPS certificate, gateway startup, configured URLs and socket connection. |
| Gateway exits at startup | Check `docker compose logs ms-gateway`. `JWT_SECRET` must be set and at least 32 characters; the Google OAuth variables must also be present because the strategy is initialized at boot. |
| Google login fails | Check client ID/secret, allowed test users and the exact callback URL. |
| Upload fails | Check storage credentials, bucket access and the route's upload limit; Feed and general API limits differ. |
| Changes to environment settings have no effect | Check the ignored `.env` and recreate affected containers. Existing databases may also require a database-side credential update. |

## Usage

Use a normal browser window and an incognito window to demonstrate two accounts. Two normal tabs share login storage.

### Job seeker journey

1. Register or use Google login, select the User role when asked and complete onboarding.
2. Open `/@me/profile` to maintain profile information, education, experience and skills.
3. Open `/companies`, search for a company and select **View Profile**. Follow or unfollow it immediately; no acceptance is needed.
4. Open `/jobs`, apply filters, view an offer and apply with contact information and a PDF resume.
5. Track the application through `/@me/applications` and its details page.
6. Use `/home` for the feed, other users' profiles for connection actions and `/@me/chats` for direct messages.

### Company journey

1. Register as Company, complete `/company/onboarding` and enter `/company/dashboard`.
2. Edit company details, logo, social links and workplace photos through `/company/settings`.
3. Open `/company/profile` to view the owner profile and its followers shortcut. Visiting users see Follow/Unfollow instead of owner controls.
4. Publish an offer at `/company/offer/create` and manage listings at `/company/offers`.
5. Open `/applications`, inspect a candidate's application, update its stage and schedule an interview.
6. Use `/feed` for posts and the notification bell for activity. Company sessions use live notifications; direct user-to-user chat is a separate flow.

### Feed, settings and legal pages

Publish text or attach supported media, like/unlike posts, add comments/replies and click a post card to open its dedicated page. The feed offers All, Friends and Trending views.

User settings are available at `/settings` and `/LoginSettings`. Company settings include a confirmation dialog for company/account deletion. Public legal pages are `/privacy-policy` and `/terms-of-service`. Selecting a notification marks it read and follows its link.

## Team Information

| Login | Assigned roles | Responsibilities |
| ----- | -------------- | ---------------- |
| kben-tou | Project Manager, Developer | Offers, applications, interviews and their frontend/API integration; contributions to shared notifications and company-followers UI. |
| akella | Developer | Company management frontend/backend, company following/notification integration, company routing and legal pages. |
| noel-baz | Product Owner, Developer | Chat, relationships and notification service; messaging, connection and user-profile frontend contributions. |
| yzoullik | Tech Lead, Developer | Authentication and user management, Google OAuth, user-profile backend and authentication/onboarding integration. |
| olachgue | Developer | Social feed service, gateway feed routes and feed frontend; feed notifications, upload integration and shared fixes. |

These are the team's confirmed main responsibility areas. Shared services, layouts and integration files have contributions from several people. A domain assignment does not mean that one member wrote every line in it.

## Project Management

| Topic | Team practice |
| ----- | ------------- |
| Task distribution | Divide work by domain, connecting backend work with the relevant frontend. Company management and recruitment share `ms-company-jobs`. |
| Task tracking | GitHub Issues. |
| Meetings | Weekly meetings. |
| Communication | Discord. |
| Version control | Feature branches and pull requests in one GitHub repository; integration into `main` (release branches were used during earlier milestones). |
| Integration | Agree on API routes and identity types between domains, then connect shared flows such as company following, recruitment and notifications. |

## Technical Stack

Versions below come from repository manifests/image tags, not the latest upstream releases. npm ranges and unpinned image tags may resolve to newer versions within their allowed ranges.

### Frontend

| Technology | Version / role |
| ---------- | -------------- |
| React + TypeScript/JavaScript | React 18.3; TypeScript 6; component-based pages with some JSX files. |
| Vite + Tailwind CSS | Vite 8 and Tailwind 4; development/build tooling and styling. |
| React Router | Version 7; nested routes, layouts and role/completion guards. |
| Zustand | Version 5; persisted current-user and company state. |
| TanStack React Query | Version 5; feed queries, caching and cursor-based loading. |
| Axios | Browser HTTP calls to the gateway. |
| React Hook Form + Zod | Form handling and frontend input validation. |
| STOMP.js + SockJS | Shared socket connection, chat and notification subscriptions. |
| Tremor / Recharts | Company dashboard chart. |
| Lucide / React Icons / date-fns | Icons and date presentation. |

### Backend, data and infrastructure

| Technology | Version / role |
| ---------- | -------------- |
| NestJS | Version 11 in Gateway/Auth/User and 12 in Feed manifests; TypeScript controllers, providers, modules and guards. |
| Spring Boot | Version 4.1.0 with Java 25; Chat and Company-jobs services. |
| TypeORM | NestJS domain entities, repositories and PostgreSQL mappings. |
| Spring Data JPA / Hibernate | Java persistence, relationships and repositories; Hibernate Spatial for geographic fields. |
| Passport, JWT, bcrypt | Google OAuth integration, signed access tokens and hashed local passwords. |
| PostgreSQL | Separate relational databases for Auth, User, Feed and Chat. |
| PostgreSQL + PostGIS | Company-jobs database with `geometry(Point,4326)` offer locations. |
| MinIO client SDKs / S3-compatible storage | Files outside the relational database; the Compose service named `minio` currently runs `pgsty/silo:latest`. |
| NGINX + OpenSSL | Local HTTPS termination, API reverse proxy and socket forwarding. |
| Docker Compose + Make | Multi-service startup, networking, volumes and builds. |

### Major technical choices

| Choice | Justification and trade-off |
| ------ | --------------------------- |
| React and shared components | Reuse forms, layouts and common controls while maintaining separate User/Company journeys. Client state still needs synchronization with server data. |
| NestJS and Spring Boot | Keep the team's TypeScript and Java domains in their existing frameworks, using explicit APIs between them. This adds two build/tooling environments. |
| Microservices and one gateway | Separate domain ownership and deployment units, with one browser API entry point. Cross-service failures and cleanup need coordination. |
| PostgreSQL | Profiles, offers, applications and posts have relational data and benefit from constraints, joins and transactions. |
| One database per domain service | Keep service persistence boundaries explicit. Cross-service IDs cannot be enforced with ordinary local foreign keys. |
| PostGIS | Store geographic offer positions and support distance-aware search. |
| Object storage | Keep resumes and media out of SQL rows; store file keys/URLs and metadata instead. Database and object deletion are separate operations. |
| STOMP/SockJS | Deliver chat and notification events without waiting for a page reload. Reconnect and rejected-message handling remain important. |
| React Query and Zustand | Use server-query caching for the feed and small persisted stores for session/profile state. |

## Architecture

```mermaid
flowchart LR
    browser[Browser] -->|HTTP :5173| frontend[React / Vite]
    browser -->|HTTPS :5174 and socket| nginx[NGINX]
    nginx --> gateway[NestJS API gateway]
    gateway -->|TCP| auth[ms-auth]
    gateway -->|TCP| user[ms-user]
    gateway -->|HTTP| feed[ms-feed-posts]
    gateway -->|HTTP and STOMP proxy| chat[ms-chat]
    gateway -->|HTTP| company[ms-company-jobs]
    auth --> authdb[(Auth PostgreSQL)]
    user --> userdb[(User PostgreSQL)]
    feed --> feeddb[(Feed PostgreSQL)]
    chat --> chatdb[(Chat PostgreSQL)]
    company --> companydb[(Company-jobs PostGIS)]
    feed --> storage[S3-compatible object storage]
    chat --> storage
    company --> storage
```

The gateway has no database. Its protected handlers validate a JWT and apply role/ownership checks where implemented; public handlers include registration and company/offer listing. Auth and User expose NestJS TCP request/reply handlers. Feed, Chat and Company-jobs expose internal HTTP APIs. Socket traffic is forwarded through the gateway to Chat. Files may also be retrieved through signed object-storage URLs.

This diagram shows the main browser-to-domain paths. Services also coordinate actions such as profile creation and notification delivery; separate containers do not make those workflows independent of failures.

### Repository structure

```text
ft_transcendence/
├── README.md
├── Makefile
├── docker-compose.yml
├── .env.example
├── frontend/src/
│   ├── Pages/                  # Auth, user, company, offer, application, feed, chat, public pages
│   ├── Components/             # Layouts and reusable controls
│   ├── Routes/                 # Nested routes and access/completion guards
│   ├── context/                # Shared chat/message state
│   ├── network/                # API client and request helpers
│   └── Services/               # Additional API services, types and validation schemas
└── backend/
    ├── gateway/                # NGINX, not the NestJS gateway
    ├── ms-gateway/app/src/      # Browser HTTP API and service integration
    ├── ms-auth/app/src/         # Accounts and credentials
    ├── ms-user/app/src/         # User profiles and profile records
    ├── ms-feed-posts/app/src/   # Posts, comments, likes, attachments
    ├── ms-chat/src/             # Chat, relationships, notifications
    └── ms-company-jobs/src/     # Companies, offers, applications, interviews
```

## Database Schema

Each domain service owns a separate database. The following schema summarizes current entities and checked local column types. UUID-shaped IDs in Chat are stored as `varchar`, not PostgreSQL `uuid`. `PK` means primary key, `FK` means a foreign key within the same database, and `UQ` means unique. Dates shown as `timestamp` have no time zone; Chat's `Instant` fields use `timestamptz`.

### Relationships

```text
User DB:
  user 1 ── N education
       1 ── N experience
       1 ── N skill

Company-jobs DB:
  company 1 ── N offers 1 ── N applications 1 ── 0..1 interviews
     │                            │
     ├── N company_photo_urls     └── N application_urls
     └── N company_social_links
  offers 1 ── N offer_categories / offer_requirements / offer_resposibilities / offer_additions
  applications also have an optional company FK.

Feed DB:
  posts 1 ── N attachments / likes / comments
  comments 1 ── N replies (comments.parentId)

Chat DB (application-level links, not entity FKs):
  chat_room IDs ──> messages.chat_room_id
  user/company profile IDs ──> friends and notifications
  user profile IDs ──> room participants and message sender/receiver
```

Offers can have a nullable company association in the current entity; the diagram shows the usual recruitment flow. Each interview must reference one application, with a unique `applicant_id`. The spelling `offer_resposibilities` is the actual collection-table name.

### Auth database — `ms-auth`

Entity source: `backend/ms-auth/app/src/auth/entities/`.

| Table | Key fields and data types | Relationships / constraints |
| ----- | ------------------------- | --------------------------- |
| `auth` | `id uuid`; `username`, `email`, `password varchar`; `role auth_role_enum`; `gAuth boolean` | PK `id`; UQ username/email. Role is USER or COMPANY and may be unset during Google onboarding. Password stores a bcrypt hash for local accounts. |

### User database — `ms-user`

Entity sources: `backend/ms-user/app/src/{users,educations,experiences,skills}/entities/`.

| Table | Key fields and data types | Relationships / constraints |
| ----- | ------------------------- | --------------------------- |
| `user` | `id uuid`; `authId`, `firstname`, `lastname`, `image`, `number`, `gender`, `headline`, `location`, `about varchar`; `date timestamp`; `isComplete boolean` | PK `id`. `authId` is a logical reference to Auth, stored as varchar. |
| `education` | `id uuid`; `degree`, `school`, `about varchar`; `from`, `to timestamp`; `user uuid` | FK `user` to user profile; delete cascade. |
| `experience` | `id uuid`; `title`, `company`, `contract`, `location`, `about varchar`; `from`, `to timestamp`; `user uuid` | FK `user` to user profile; delete cascade. Company here is free text, not a company-domain FK. |
| `skill` | `id uuid`; `name varchar`; `user uuid` | FK `user` to user profile; delete cascade. |

### Company-jobs database — `ms-company-jobs`

Entity source: `backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Entities/`. All four main entities inherit `id uuid` (PK), `created_at timestamp` and `updated_at timestamp` from `BaseEntity`.

| Table | Key fields and data types | Relationships / constraints |
| ----- | ------------------------- | --------------------------- |
| `company` | `owner_id uuid`; `name`, `industry`, `employees`, `founded_date varchar(255)`; `description`, `bio`, `logo_url`, `url text`; `is_complete boolean` | UQ owner ID; logical link to Auth, not a cross-database FK. Founded date is stored as text and validated by the DTO. |
| `offers` | `company_id uuid`; `offer_title varchar(160)`; `offer_bio text`; `offer_city_name`, `offer_job_type varchar(255)`; `offer_location geometry(Point,4326)`; `offer_ends_at timestamp` | Company FK; applications reference an offer. Job type is stored as a string enum. |
| `applications` | `offer_id`, `company_id`, `user_id uuid`; `application_email`, `application_phone`, `full_name`, `description`, `resume_storage_path`, `review_process varchar(255)`; `is_hired`, `is_in_review`, `is_in_short_list`, `is_in_interview`, `is_rejected boolean` | Required offer FK, optional company FK; candidate user ID is a logical cross-service link. Removing an application cascades to its interview. |
| `interviews` | `applicant_id uuid`; `interview_date timestamp`; `location`, `notes`, `status varchar(255)` | Required UQ application FK; at most one interview per application. |
| `company_photo_urls` | `company_id uuid`, `photo_urls text` | Company FK; workplace-photo URLs. |
| `company_social_links` | `company_id uuid`, `social_links text` | Company FK; social links. |
| `application_urls` | `application_id uuid`, `application_urls varchar(255)` | Application FK; portfolio/profile links. |
| `offer_categories` | `offer_id uuid`, `offer_categories varchar(255)` | Offer FK; string category enums. |
| `offer_requirements` | `offer_id uuid`, `offer_requirements varchar(500)` | Offer FK; requirements list. |
| `offer_resposibilities` | `offer_id uuid`, `offer_responsibilities varchar(500)` | Offer FK; responsibilities list. |
| `offer_additions` | `offer_id uuid`, `offer_additions varchar(500)` | Offer FK; nice-to-haves list. |

Review stages are `INIT_REVIEW`, `IN_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `HIRED` and `REJECTED`. Interview status is a separate enum. PostGIS also creates extension-maintained objects such as `spatial_ref_sys`; these are not recruitment-domain tables.

### Chat database — `ms-chat`

Entity source: `backend/ms-chat/src/main/java/com/ex/mschat/entity/`.

| Table | Key fields and data types | Relationships / constraints |
| ----- | ------------------------- | --------------------------- |
| `chat_room` | `id`, `participant_one_id`, `participant_two_id varchar(255)`; `created_at timestamptz` | PK `id`; UQ participant pair. Participant IDs refer to user profiles. |
| `messages` | `id`, `chat_room_id`, `sender_id`, `reciver_id`, `file_url`, `file_type varchar(255)`; `content varchar(4000)`; `created_at timestamptz`; `delivered boolean` | PK `id`; room/profile references are stored strings resolved by application code. `reciver_id` is the current column spelling. |
| `friends` | `id`, `relationship_key`, `follower_id`, `followed_id`, `follower_type`, `followed_type`, `blocked_by_id`, `status varchar(255)`; `created_at timestamptz` | PK `id`; UQ relationship key includes participant IDs/types. State: PENDING, ACCEPTED or BLOCKED. |
| `notifications` | `id`, `recipient_id`, `actor_id`, `type varchar(255)`; `message`, `link varchar(1000)`; `created_at`, `read_at timestamptz` | PK `id`; null read time means unread. Recipient/actor IDs are logical profile references. |

### Feed database — `ms-feed-posts`

Entity sources: `backend/ms-feed-posts/app/src/{posts,comments,likes,attachments}/`.

| Table | Key fields and data types | Relationships / constraints |
| ----- | ------------------------- | --------------------------- |
| `posts` | `id`, `authorId uuid`; `authorRole varchar(16)`; `content varchar(3000)`; `isDraft boolean`; `createdAt`, `updatedAt timestamp` | PK `id`; author and creation/id indexes. Author ID refers to Auth. Textless posts start as drafts and are hidden until the first attachment uploads. |
| `comments` | `id`, `postId`, `accountId`, `parentId uuid`; `authorRole varchar(50)`; `content varchar(1000)`; `createdAt`, `updatedAt timestamp` | Post FK and optional parent-comment FK; delete cascades. |
| `likes` | `id`, `postId`, `accountId uuid`; `createdAt timestamp` | Post FK; UQ `(postId, accountId)` prevents duplicate likes. |
| `attachments` | `id`, `postId uuid`; `objectKey varchar`; `originalName varchar(255)`; `mimeType varchar(100)`; `size integer`; `createdAt timestamp` | Post FK with delete cascade; UQ object key. Size is in bytes. |

### Identity boundaries

- **Auth account ID:** credentials and JWT identity; also feed authors, commenters and likes.
- **User profile ID:** applications' candidate IDs, user relationships and direct chat.
- **Company profile ID:** company ownership domain, offers, company follows and company notification recipients.

`user.authId` and `company.owner_id` link profiles to the Auth account through application code. There are no database FKs between services. Some IDs have different SQL types even when they refer to the same UUID-shaped value. Feed post deletion now removes attachment objects from object storage; a plain SQL cascade would remove only the metadata.

## Features List

The contributor column identifies main implementation responsibility and significant integrations, not exclusive authorship. These are implemented capabilities; remaining limitations are listed separately.

### Accounts and profiles

| Feature | Functionality | Main contributors |
| ------- | ------------- | ----------------- |
| Local registration/login | Unique username/email, bcrypt passwords and JWT access tokens. | yzoullik |
| Google sign-in | OAuth callback, account creation/lookup and role selection. | yzoullik |
| Onboarding and navigation | Route users by role and profile-completion state. | yzoullik; akella for company guards |
| User profile | Personal details, photo, headline, location and about text. | yzoullik, noel-baz |
| Education, experience, skills | Add, edit, list and remove profile records. | yzoullik, noel-baz |
| Account settings/deletion | Username/email/password updates where supported and account cleanup. | yzoullik; shared cleanup by olachgue and akella |
| User search | Search by first or last name; open profile pages. | yzoullik, noel-baz |
| Shared navigation and help | Landing page, role-specific layouts and an expandable Help Center FAQ. | kben-tou; shared layout integration by other members |

### Companies and recruitment

| Feature | Functionality | Main contributors |
| ------- | ------------- | ----------------- |
| Company onboarding/settings | Shared form, company validation, saved completion state and owner-linked profile. | akella |
| Branding/contact | Logo, up to three workplace photos, website and social links; image upload/retrieval. | akella |
| Company directory | Name search, pagination and visitor profile pages. | akella |
| Owner profile | Settings and followers shortcut; visitor view shows Follow/Unfollow. | akella; followers screen contributions by kben-tou |
| Company dashboard | Offer/application totals, weekday application chart and offer overview. | akella; recruitment data APIs by kben-tou |
| Company/account deletion | Confirmation dialog, company deletion and separate login-account deletion. | akella; shared service cleanup |
| Offer management | Publish, view, edit and delete job offers with job details, categories, requirements and responsibilities. | kben-tou |
| Offer discovery | Text/category/job-type filters, geographic ordering and pagination. | kben-tou |
| Candidate applications | Multipart form, contact details, portfolio links, PDF resume and application tracking. | kben-tou |
| Company review | Read applications, request resume URLs and update recruitment stages. | kben-tou |
| Interviews | Schedule, view, edit and delete application-linked interviews. | kben-tou |
| Legal pages | Privacy Policy and Terms of Service. | akella |

### Relationships, chat and notifications

| Feature | Functionality | Main contributors |
| ------- | ------------- | ----------------- |
| User connections | Send/accept requests, inspect relationship status and remove connections. | noel-baz |
| Blocking | Block/unblock users and restrict messaging. | noel-baz |
| Company follows | Immediate follow/unfollow; shared status lookup with target type COMPANY. | noel-baz; akella frontend/status integration |
| Direct chat | Stored text messages, conversation history, cursor loading and pending-message retrieval. | noel-baz |
| Chat attachments | Upload files and check access/ownership when sending or retrieving them. | noel-baz |
| Presence/delivery | Profile presence and recipient delivery acknowledgements. | noel-baz |
| Notification service | Store events, list recent items, count unread items, mark read and push after commit. | noel-baz; shared changes by kben-tou |
| Domain notifications | Connection/follow and recruitment/feed activity linked to the relevant page. | noel-baz, kben-tou, akella, olachgue |
| Company live sessions | Authenticate company sockets and reuse the notification subscription. | akella; shared Chat/Feed integration |
| Polling fallback | Re-fetch notification lists every 30 seconds, checking for a token. | olachgue |

### Social feed

| Feature | Functionality | Main contributors |
| ------- | ------------- | ----------------- |
| Publish/edit/delete | Text up to 3000 characters; edits/deletion restricted to the author. | olachgue |
| Draft publishing | A textless post stays hidden as a draft until its first attachment uploads; a failed first upload removes the empty draft. | olachgue |
| Media | JPEG/PNG/WebP images, MP4 video and PDF attachments with previews and MIME type validation; maximum 10 files per post. | olachgue |
| Feed tabs/loading | All, Friends and Trending; cursor pagination and loading states. | olachgue |
| Likes | Toggle a like with one like per account/post. | olachgue |
| Comments/replies | Threaded text up to 1000 characters; author editing and permitted deletion. | olachgue |
| Post links | Clickable post cards, dedicated post page and copy-link action. | olachgue |
| Live refresh | Re-fetch affected feed data on activity and announce new posts with a banner. | olachgue |
| Notifications/cleanup | Notify authors/connections, remove feed records during account cleanup, and delete attachment objects when a post is removed. | olachgue |

Feed limits are 10 files per post in total, including up to 10 images (5 MiB each), 2 videos (50 MiB each) and PDF files up to 10 MiB each, with 100 MiB total attachments per post. The NGINX feed-attachment request limit is 101 MiB. Company-image uploads have a 6 MiB proxy limit, while their Java multipart limit is 5 MiB; the general API proxy limit is 5 MiB.

## Modules

### Selection and point calculation

The base plan is exactly **14 required points** from standard modules. The remaining **5 points** are bonus modules, within the subject's 5-point bonus cap. A Major is worth **2 points**, a Minor **1 point**, and incomplete or rejected modules earn **0 points**. Bonus points only count after the base 14 is fully functional and any proposed custom module is accepted.

| # | Category | Chosen module | Type | Points | Plan | Implementation status |
| - | -------- | ------------- | ---- | ------ | ---- | --------------------- |
| 1 | Web | Frontend framework | Minor | 1 | Base | Present: React pages and shared components. |
| 2 | Web | Backend framework | Minor | 1 | Base | Present: NestJS and Spring Boot services. |
| 3 | Web | Real-time features using WebSockets | Major | 2 | Base | Present: chat, notification delivery, connection state and reconnection. |
| 4 | Web | User interaction: chat, profiles and friends | Major | 2 | Base | Present: messaging, profile views and connection management. |
| 5 | Web | ORM for the database | Minor | 1 | Base | Present: TypeORM and JPA/Hibernate. |
| 6 | Web | Custom-made design system | Minor | 1 | Base | Present: shared colors, typography, icons and at least 10 reusable components, listed below. |
| 7 | Web | Advanced search, filters, sorting and pagination | Minor | 1 | Base | Present: offer filters, relevance/distance/date ordering and pagination. |
| 8 | Web | File upload and management | Minor | 1 | Bonus | Partial: uploads, previews, progress, MIME/size validation and post-deletion object cleanup exist; individual attachment deletion and secure browser-facing storage are incomplete. Not counted until complete. |
| 9 | User Management | Standard user management and authentication | Major | 2 | Base | Present: account settings, profiles, avatars, friends and online status. |
| 10 | User Management | Remote authentication with OAuth 2.0 | Minor | 1 | Base | Present: Google sign-in; requires valid OAuth configuration and a working callback. |
| 11 | Modules of choice | Company recruitment activity dashboard | Minor | 1 | Bonus | Implemented company dashboard; proposed custom Minor, pending acceptance. This is not the standard user-activity module. |
| 12 | Devops | Backend as microservices | Major | 2 | Base | Present: five domain services, separate databases and explicit TCP/HTTP interfaces. |
| 13 | Modules of choice | Company and recruitment management | Major | 2 | Bonus | Implemented recruitment workflow; proposed custom Major, pending acceptance. |
| 14 | Modules of choice | Social feed | Minor | 1 | Bonus | Implemented feed; proposed custom Minor, pending acceptance. |
| | | **Base total** | **4 Major + 6 Minor** | **14** | **Required** | All base modules are implemented and should be demonstrated. |
| | | **Bonus planned** | **1 Major + 3 Minor** | **5** | **Bonus** | File management, the company dashboard, the recruitment Major and the feed require completion or acceptance. |
| | | **Planned total** | **5 Major + 9 Minor** | **19** | **14 base + 5 bonus** | Only fully functional and accepted modules count. |


### Justification, implementation and contributors

| # | Why this module was chosen | How it is implemented | Contributors |
| - | -------------------------- | --------------------- | ------------ |
| 1 | Build separate User/Company journeys from reusable UI. | React pages, nested layouts, forms and shared controls. | All five members |
| 2 | Structure domain APIs and business logic. | NestJS controllers/providers and Spring Boot controllers/services/DTOs. | All five members |
| 3 | Deliver activity without reloading a page. | STOMP/SockJS chat, delivery events, recipient notification subscriptions and client reconnection. | noel-baz; integrations by akella, kben-tou, olachgue |
| 4 | Make HirePath a professional network as well as a job board. | User profiles, connection requests, acceptance/removal, friends lists and direct chat. | yzoullik, noel-baz; company integration by akella |
| 5 | Map relational data and local constraints in the application. | TypeORM in Auth/User/Feed; JPA/Hibernate in Chat/Company-jobs. | All five members |
| 6 | Keep forms, navigation and content cards consistent. | Tailwind theme colors/fonts, shared controls/cards and Lucide/React Icons; component inventory below. | All five members |
| 7 | Keep growing directories and listings usable. | Offer keyword/category/job-type filters, relevance/distance/date ordering and pagination; company name search. | kben-tou; company search by akella |
| 8 | Support resumes, branding and shared media. | MinIO SDK uploads, object metadata/keys, signed URLs, type/size validation, previews and feed post-deletion object cleanup; individual attachment deletion and secure browser-facing storage remain incomplete. | kben-tou, akella, noel-baz, olachgue |
| 9 | Provide persistent accounts and professional profiles. | Bcrypt credentials, JWT login, settings, profile records, avatars, friends and presence lookup. | yzoullik; profile UI by noel-baz; company integration by akella |
| 10 | Offer an alternative to local passwords. | Passport Google login/callback and account/role completion. | yzoullik |
| 11 | Help a company understand its recruitment activity. | Offer/application totals, applications grouped by weekday and a recent-offers overview in `CompanyDashboard.jsx`. Proposed custom Minor; it is not the standard user-activity module. | akella; recruitment data APIs by kben-tou |
| 12 | Separate domain services and data ownership. | Five domain containers/databases behind one gateway, using TCP/HTTP and Docker networking. | All five members |
| 13 | Connect company management to a complete recruitment workflow. | Company profile lifecycle, offer publication, candidate applications, review stages, interviews and hiring/rejection views. Proposed custom Major; requires acceptance. | akella: company domain; kben-tou: offers, applications and interviews; shared Auth/User integration by yzoullik. |
| 14 | Let users and companies share professional updates and discuss them. | Author-managed posts, likes, threaded comments/replies, All/Friends/Trending views, draft media posts and cursor pagination. Proposed custom Minor; requires acceptance. | olachgue |

### Custom Major: company and recruitment management

**Purpose:** support both sides of recruitment, from creating a company profile to recording a hiring decision. This is the team's proposed custom Major, rather than a claim for the subject's standard Organization system.

The workflow is:

**Company registration and onboarding → offer publication → candidate application and resume → review → shortlist → interview → hire or reject.**

The implementation connects:

- **Company management:** owner-linked profiles, onboarding, settings, branding, directory pages and account/company deletion.
- **Offers:** companies can publish and edit vacancies with job details, categories, requirements, location and closing date.
- **Applications:** candidate contact information, resume references and an offer/company association.
- **Review:** persisted stages `INIT_REVIEW`, `IN_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `HIRED` and `REJECTED`, exposed through candidate and company views.
- **Interviews:** an application-linked record with schedule, location, notes and status.

**Why Major scope is proposed:** the feature coordinates four related domain entities, several review states, two different user journeys, database relationships and frontend/API integration. Its value is the recruitment workflow itself. Authentication, uploads, search, real-time messaging and analytics are supporting modules and are not additional reasons to count those same features twice.

**Contributors:** akella implemented the company domain and company pages; kben-tou implemented offers, applications, interviews and their review screens. Shared authentication/profile integration belongs to yzoullik, while relationship and notification infrastructure belongs to noel-baz.

**Demonstration:** create a company and offer, apply using a separate User account, open the submitted application as the company, save review-stage changes, schedule an interview and verify that the candidate can read the saved result. Use disposable records for deletion demonstrations. The access-control, validation and cross-service cleanup limitations below remain relevant to acceptance of this module.

Organization invitations, adding/removing members and organization administrators are outside this custom scope and are not implemented. They would be required to claim the standard Organization module instead. The proposed custom Major still needs evaluator acceptance.

### Custom Minor: social feed

The feed adds professional publishing and discussion through posts, likes, threaded comments/replies and All/Friends/Trending views with cursor pagination. Authors can edit/delete their content, and database constraints prevent duplicate likes for the same account and post.

**Contributor:** olachgue implemented the feed service, gateway routes and frontend. This custom Minor covers publishing, discussion and feed organization. The selected file management, real-time and ORM modules have their own criteria.

**Demonstration:** publish a post, like it and add a reply from another account, compare the feed tabs, then edit/delete content as its author. The proposed custom Minor requires evaluator acceptance.

### Design-system evidence

Shared tokens in `frontend/src/index.css` define violet brand accents, midnight navigation, neutral surfaces, and semantic status colors. Bricolage Grotesque is used for headings and Instrument Sans for interface text. Common components live in `frontend/src/Components/Common`, with icons supplied by Lucide and React Icons. Examples of at least 10 reusable components used by the application are:

| Component | Role |
| --------- | ---- |
| `Button` | Shared primary action styling. |
| `Checkbox` | Selection controls for filters. |
| `FilterSection` | Reusable filter groups. |
| `PaginationComponent` | Page navigation for result lists. |
| `DatePicker` | Date selection for forms. |
| `TextArea` | Labeled text input with limits and validation feedback. |
| `ConfirmationDialog` | Confirmation before destructive actions. |
| `OfferCard` | Offer results shown to candidates. |
| `OfferCompanyCard` | Company-side offer summaries and actions. |
| `ApplicationCard` | Candidate application summaries. |

These components support the design-system claim; the demonstration should also show consistent colors, typography, icons and responsive behavior across the pages using them.

### Custom Minor: company recruitment activity dashboard (proposed)

This proposed **custom Minor** covers the company hiring overview. The dashboard uses the recruitment API for listing and application totals, application trends over 14 or 30 days, and current pipeline stages. Recruiters can scope activity to a job, see listings approaching their deadlines, and open the list of applications awaiting review.

**Why custom/Minor scope:** the dashboard is implemented but reports company recruitment activity, not general per-user activity. It does not provide configurable date ranges, exports or user-level history. If evaluators do not accept the custom scope, this module is not claimed; the base 14 points do not depend on it.

### Mandatory requirements and evaluation walkthrough

These requirements apply to the project as a whole and do not add module points.

Before evaluation, use fresh credentials that have never appeared in Git history and verify HTTPS for browser-facing API, socket and file traffic. The current local setup still exposes HTTP frontend/object-storage URLs, so the HTTPS row below is a known compliance gap. Rehearse the hiring workflow with two company accounts and a candidate, including access to applications and résumés and completion of a past interview.

| Requirement | Implementation / demonstration |
| ----------- | ------------------------------ |
| Web application with frontend, backend and database | React frontend, NestJS/Spring Boot services and PostgreSQL per domain; see Technical Stack. |
| Git, commit messages and team distribution | Feature branches, pull requests and commits from all five members; keep messages descriptive and be ready to explain who changed what. |
| Single-command deployment | `make` creates the database directories, builds the images and runs `docker compose up`; `docker compose config --quiet` validates the Compose file. |
| Credentials and `.env` | Local secrets live in the ignored `.env`; `.env.example` is placeholder-only. The gateway refuses to start without a valid `JWT_SECRET`. |
| Form and input validation | React Hook Form and Zod on the frontend; NestJS `class-validator` DTOs and Spring Boot DTO validation on the backend. Verify each form demonstrated during evaluation. |
| Chrome and browser console | Use the latest stable Chrome. Open DevTools and confirm the demonstrated flows produce no application errors or warnings in the console. |
| Responsive and accessible UI | Tailwind responsive layouts and shared components are used across the main pages. Full WCAG 2.1 AA is not claimed; verify labels, keyboard focus and screen-reader behavior for the flows you demonstrate. |
| HTTPS for browser-facing traffic | API and socket traffic use HTTPS through NGINX with a self-signed local certificate. The Vite dev server and public object-storage URLs are still HTTP in this local setup; see Known Limitations. |
| Team organization and contributions | Explain the roles in Team Information, domain ownership in Individual Contributions, GitHub Issues, Discord coordination and weekly meetings. Each member should explain their own implementation and its integration. |
| Privacy Policy and Terms of Service | Open the public footer links to `/privacy-policy` and `/terms-of-service`. Verify that both pages are accessible without login and contain project-specific information about accounts, applications, uploaded content and service use. Empty or inadequate legal pages can cause rejection. |
| Simultaneous users | Use separate browser profiles or a normal and private window so login storage is isolated. Keep both accounts active during messaging, follows and recruitment actions. |
| Concurrent actions | Use two test users to like/comment on the same test post, then refresh both views. Check counters, persisted records and ownership boundaries; do not assume separate service containers prove concurrency safety. |
| Real-time behavior | Send a message or follow a company while the recipient is connected. Check delivery without refreshing. Disconnect/reconnect the client and verify restored subscriptions, pending-message retrieval and stored notifications. |
| Claimed module functionality | Demonstrate each selected module against every relevant subject criterion. Partial modules and a proposed custom scope must not be presented as already awarded points. |

For recruitment, keep a Company session and a User session open together: publish an offer, submit an application, save a review decision and reload the candidate view to check persistence. A second Company account should be denied access to records it does not own; any failure is an access-control defect to resolve before claiming complete protection.

## API Reference

The browser API base URL is `https://localhost:5174`. Protected routes require an `Authorization: Bearer <token>` header. Signup, signin, Google login, company listing/public profiles/images and offer listing include public handlers. The tables describe routes, not a guarantee of complete ownership protection on every operation.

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
| GET | `/auth/getUser/:id` | Account lookup |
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
| **The feed showed stale data.** After a like or a comment, cached pages kept the old counters. | Invalidate feed queries after changes and notification events; the dedicated post query uses zero stale/cache-retention time. |
| **Requests kept firing during logout.** Notification polling continued after the token was removed and produced 401 errors. | Polling now checks that a token exists first. |
| **A comment could be deleted through another post.** The rule "a post's author may delete comments on their post" checked the post id given in the request, but not that the comment belonged to that post, so anyone could delete any comment by supplying the id of one of their own posts. | Reproduced against the running application with three test accounts, added the missing check, and confirmed that the request is now refused while the two legitimate deletions still work. |

### kben-tou - PM, Developer

#### Main implementation

- **Offers:** Spring Boot offer entities, DTOs, repositories/services and gateway routes, plus offer creation, search, detail and company-listing pages.
- **Applications:** multipart application submission, contact details, resume storage/download URLs, candidate lists and company review pages.
- **Interviews:** scheduling and editing interview details linked to an application, with recruitment-stage updates.
- **Search:** offer text/category/job-type filters, location parameters and pagination.
- **Shared integration:** notification triggers and company-followers UI contributions. These build on the chat/notification service rather than replacing it.
- **Shared frontend:** contributions to the landing page, layouts and Help Center FAQ page.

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


## Known Limitations

This is a development project. The following points describe current behavior rather than completed fixes:

- **Hiring access control:** company hiring lists require the verified company ID, and application, CV and interview handlers check ownership. Verify these boundaries with separate company and candidate accounts before evaluation.
- **Roles and organization scope:** each company profile has one owner. Company and recruitment management is proposed as a custom Major focused on the hiring workflow.
- **Module coverage:** the base 14 standard modules are implemented. The five bonus points are proposed or pending: file management, the company recruitment dashboard (custom Minor), the recruitment Major and the feed Minor. Custom modules require evaluator acceptance; incomplete modules earn no points.
- **Cross-service recovery:** signup/profile initialization and company/login-account deletion span separate requests. A failure can leave partial state; cleanup is not a distributed transaction.
- **Validation consistency:** some formatted phone numbers pass the application form and fail the API format check. The future-date validator can also reject status updates to past interviews.
- **Storage cleanup:** feed post deletion now removes attachment objects from object storage. Company images are removed during company deletion, but there is no separate company-photo delete control; other orphaned-object paths may remain.
- **Local deployment:** browser URLs and allowed socket origins contain localhost values; remote access requires coordinated URL, origin and OAuth changes. The frontend dev server and public object-storage URLs are HTTP, and the API uses a self-signed certificate locally; this is not a fully HTTPS deployment. See the HTTPS row in the mandatory requirements table.
- **Demo data:** Company-jobs can seed sample offers when the offer table is empty.
- **Build reproducibility:** npm dependency ranges and some image tags are unpinned. Java image builds skip tests, the frontend lint baseline is not enforced as a release gate, and a successful build is not proof that every user flow or module passes evaluation.

## Resources

### Documentation and classic references

| Topic | Reference | Relevant project area |
| ----- | --------- | --------------------- |
| React | [React documentation](https://react.dev/) | Shared components and frontend pages |
| Routing | [React Router documentation](https://reactrouter.com/) | Nested routes, layouts and navigation |
| Frontend state | [Zustand documentation](https://zustand.docs.pmnd.rs/) | Persisted account/company state |
| Server queries | [TanStack Query documentation](https://tanstack.com/query/latest) | Feed fetching, caching and pagination |
| Validation | [Zod documentation](https://zod.dev/) | Frontend schemas |
| NestJS | [NestJS documentation](https://docs.nestjs.com/) | Gateway, Auth, User and Feed services |
| TypeORM | [TypeORM documentation](https://typeorm.io/) | TypeScript entities, relations and repositories |
| Spring Boot | [Spring Boot documentation](https://docs.spring.io/spring-boot/) | Chat and Company-jobs applications |
| JPA | [Spring Data JPA reference](https://docs.spring.io/spring-data/jpa/reference/) | Java persistence |
| WebSocket messaging | [Spring STOMP reference](https://docs.spring.io/spring-framework/reference/web/websocket/stomp.html) and [STOMP 1.2 specification](https://stomp.github.io/stomp-specification-1.2.html) | Chat and notifications |
| SQL | [PostgreSQL manuals](https://www.postgresql.org/docs/) | Relational data, constraints and transactions |
| Geographic data | [PostGIS documentation](https://postgis.net/documentation/) | Offer location fields and search |
| Object storage | [MinIO Java SDK](https://github.com/minio/minio-java) and [JavaScript SDK](https://github.com/minio/minio-js) | Resumes, company images, chat and feed attachments |
| Reverse proxy | [NGINX WebSocket proxying](https://nginx.org/en/docs/http/websocket.html) | HTTPS/socket forwarding |
| Containers | [Docker Compose documentation](https://docs.docker.com/compose/) | Services, networking, configuration and volumes |

These links document the technologies used; they do not imply every team member personally consulted every reference. Versioned manifests in the repository determine the project's dependencies, even when upstream documentation defaults to a newer release.

### AI usage

The team used AI to **understand theory in depth and debug complex problems**, including explanations of concepts/code behavior, interpreting errors and investigating possible causes. The following table connects the declared usage to tasks and project areas.

| Member / scope | Tasks supported by AI | Parts of the project |
| -------------- | --------------------- | -------------------- |
| kben-tou | Theory explanations and debugging complex problems. | Offers, applications, interviews and their integrations. |
| akella | Theory explanations, code review/simplification, debugging, edge-case investigation and documentation. | Company pages/backend, routing, follow/notification integration and this README; additional project-wide review. |
| noel-baz | Theory explanations and debugging complex problems. | Chat, relationships, notifications and related frontend flows. |
| yzoullik | Theory explanations and debugging complex problems. | Authentication, OAuth, user management and onboarding. |
| olachgue | Debugging, access-rule review, configuration and documentation. | Feed, gateway feed routes, upload/NGINX integration, notification-name/logout fixes and the original feed README material. |

For the feed, the recorded examples include investigating a comment-deletion ownership bug, cache refresh after notifications and upload limits across NGINX/gateway/service layers. For company work, examples include role/onboarding guards, distinguishing company profile IDs from account IDs, and connecting company notification sockets.

AI assistance does not establish correct behavior or evaluation compliance. The retained implementation, explanations and final module claims remain the team's responsibility.
