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

Published host ports are **80, 443, 5432, 5434, 9000, 9001 and 9999**. Ports 5434 and 9001 are loopback-only bindings. Port 9001 is published in Compose, but the current NGINX configuration has no listener on it; use the HTTPS gateway for API requests.

### 1. Clone the repository

```bash
git clone https://github.com/bn-khalil/ft_transcendence.git
cd ft_transcendence
```

### 2. Configure the environment

Edit `.env.example` at the repository root with your local development settings, then copy it:

```bash
cp .env.example .env
```

**Current Makefile behavior:** every `make` run copies `.env.example` over `.env`. The Auth/User databases and several NestJS services also read `.env.example` directly. Editing only `.env` is therefore insufficient for this setup. Do not commit real passwords, signing secrets or OAuth client secrets.

| Variables | Purpose / expected form |
| --------- | ----------------------- |
| `AUTH_DATABASE_HOST`, `USER_DATABASE_HOST` | Compose hostnames `auth_database` and `user_database`. |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Auth/User database settings; Feed shares the PostgreSQL credentials but uses its own database. |
| `DB_NAME`, `DB_CHAT_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT` | Company-jobs and Chat database settings; PostgreSQL uses internal port 5432. |
| `DB_CHAT_HOST` | Chat database Compose hostname: `db-chat`. |
| `JWT_SECRET` | Signing secret for access tokens. |
| `GOOGLE_ID`, `GOOGLE_SECRET`, `GOOGLE_CALLBACK` | Google OAuth client settings; the callback must match the registered redirect URI, normally `https://localhost/auth/google/callback`. |
| `MINIO_URL` | Internal object-storage URL, normally `http://minio:9000`. |
| `MINIO_PUBLIC_URL` | Browser-reachable object-storage URL, normally `http://localhost:9000`. |
| `MINIO_USER`, `MINIO_PASS` | Object-storage credentials. |
| `MINIO_BUCKET_RESUMES` | Bucket name for resumes and company images. |
| `MS_COMPANY_JOBS_URL` | Internal API base URL, normally `http://company-jobs-service:9001/api/v1/`. |
| `FEED_ATTACHMENTS_BUCKET` | Feed bucket; Compose currently supplies `feed-attachments` directly to the feed container. |

Other environment entries and per-service defaults are defined in `docker-compose.yml` and the service configuration files. Compose supplies the company database host and service port directly. Browser API/socket URLs also exist in frontend source; changing environment variables alone does not make remote-host deployment work.

For Google login, enable the Google OAuth client and allow your test account if the consent configuration requires it. Email/password registration remains the local login option when Google credentials are unavailable.

### 3. Build and start

```bash
docker compose config --quiet
make
```

`make` creates the Auth/User database directories, copies the environment file, builds the images and starts **14 services** in the foreground. Initial startup includes dependency installation, compilation and database initialization, so it can take several minutes.

Java images compile the services with Maven during the image build and skip tests. NestJS containers install dependencies and build before starting. The frontend container runs the Vite development server on container port 5173, mapped to host port 80.

### 4. Check startup and open the application

In another terminal:

```bash
docker compose ps
docker compose logs --tail=100 frontend ms-gateway ms-auth ms-user ms-company-jobs ms-chat ms-feed-posts
```

| Service | Local address |
| ------- | ------------- |
| Frontend / landing page | [http://localhost](http://localhost) |
| HTTPS API and socket entry point | [https://localhost](https://localhost) |
| NGINX health endpoint | [https://localhost/nginx-health](https://localhost/nginx-health) |
| Object-storage API | [http://localhost:9000](http://localhost:9000) |
| Object-storage console | [http://localhost:9999](http://localhost:9999) |

NGINX generates a self-signed certificate during its image build. For this local environment, open `https://localhost/nginx-health` in the browser and accept the local certificate warning before signing in. A successful health response is `healthy`; it confirms NGINX is reachable, not that every backend dependency is ready. The frontend itself is opened over HTTP on port 80.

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
| `make fclean` | Machine-wide Docker cleanup: attempts to remove all containers, images, volumes and networks, including unrelated projects. |

### Troubleshooting

| Symptom | Check |
| ------- | ----- |
| `ERR_CONNECTION_REFUSED` | Confirm services are running and host ports 80/443 are free. Inspect the relevant container's logs. |
| Page loads but API/socket requests fail | Check the local HTTPS certificate, gateway startup, configured URLs and socket connection. |
| Google login fails | Check client ID/secret, allowed test users and the exact callback URL. |
| Upload fails | Check storage credentials, bucket access and the route's upload limit; Feed and general API limits differ. |
| Changes to environment settings have no effect | Remember the Makefile overwrite and direct `.env.example` consumers; recreate affected containers after configuration changes. |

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

Publish text or attach supported media, like/unlike posts, add comments/replies and open a dedicated post page from its timestamp or copied link. The feed offers All, Friends and Trending views.

User settings are available at `/settings` and `/LoginSettings`. Company settings include a confirmation dialog for company/account deletion. Public legal pages are `/privacy-policy` and `/terms-of-service`. Selecting a notification marks it read and follows its link.

## Team Information

| Login | Name | Assigned roles | Responsibilities |
| ----- | ---- | -------------- | ---------------- |
| kben-tou | Khalil Ben Touda | Project Manager, Developer | Offers, applications, interviews and their frontend/API integration; contributions to shared notifications and company-followers UI. |
| akella | Amine Kella | Developer | Company management frontend/backend, company following/notification integration, company routing and legal pages. |
| noel-baz | Noreddine El Baz | Product Owner, Developer | Chat, relationships and notification service; messaging, connection and user-profile frontend contributions. |
| yzoullik | Youssef Zoullikh | Tech Lead, Developer | Authentication and user management, Google OAuth, user-profile backend and authentication/onboarding integration. |
| olachgue | Omar | Developer | Social feed service, gateway feed routes and feed frontend; feed notifications, upload integration and shared fixes. |

These are the team's confirmed main responsibility areas. Shared services, layouts and integration files have contributions from several people. A domain assignment does not mean that one member wrote every line in it.

## Project Management

| Topic | Team practice |
| ----- | ------------- |
| Task distribution | Divide work by domain, connecting backend work with the relevant frontend. Company management and recruitment share `ms-company-jobs`. |
| Task tracking | GitHub Issues. |
| Meetings | Weekly meetings. |
| Communication | Discord. |
| Version control | Feature branches and pull requests in one GitHub repository; integration into `release-v0.0`. |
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
    browser[Browser] -->|HTTP :80| frontend[React / Vite]
    browser -->|HTTPS :443 and socket| nginx[NGINX]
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
| `posts` | `id`, `authorId uuid`; `authorRole varchar(16)`; `content varchar(3000)`; `createdAt`, `updatedAt timestamp` | PK `id`; author and creation/id indexes. Author ID refers to Auth. |
| `comments` | `id`, `postId`, `accountId`, `parentId uuid`; `authorRole varchar(50)`; `content varchar(1000)`; `createdAt`, `updatedAt timestamp` | Post FK and optional parent-comment FK; delete cascades. |
| `likes` | `id`, `postId`, `accountId uuid`; `createdAt timestamp` | Post FK; UQ `(postId, accountId)` prevents duplicate likes. |
| `attachments` | `id`, `postId uuid`; `objectKey varchar`; `originalName varchar(255)`; `mimeType varchar(100)`; `size integer`; `createdAt timestamp` | Post FK with delete cascade; UQ object key. Size is in bytes. |

### Identity boundaries

- **Auth account ID:** credentials and JWT identity; also feed authors, commenters and likes.
- **User profile ID:** applications' candidate IDs, user relationships and direct chat.
- **Company profile ID:** company ownership domain, offers, company follows and company notification recipients.

`user.authId` and `company.owner_id` link profiles to the Auth account through application code. There are no database FKs between services. Some IDs have different SQL types even when they refer to the same UUID-shaped value. Cascade deletion of attachment metadata does not itself remove files from object storage.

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
| Offer publishing/listing | Job details, categories, requirements, responsibilities, nice-to-haves and deletion. | kben-tou |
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
| Media | JPEG/PNG/WebP images, MP4 video and PDF attachments with previews. | olachgue |
| Feed tabs/loading | All, Friends and Trending; cursor pagination and loading states. | olachgue |
| Likes | Toggle a like with one like per account/post. | olachgue |
| Comments/replies | Threaded text up to 1000 characters; author editing and permitted deletion. | olachgue |
| Post links | Dedicated post page, timestamp navigation and copy-link action. | olachgue |
| Live refresh | Re-fetch affected feed data on activity and announce new posts with a banner. | olachgue |
| Notifications/cleanup | Notify authors/connections and remove feed records during account cleanup. | olachgue |

Feed limits are 10 images per post (5 MiB each), 2 videos (50 MiB each), PDF files up to 10 MiB each and 100 MiB total attachments per post. The NGINX feed-attachment request limit is 101 MiB. Company-image uploads have a 6 MiB proxy limit, while their Java multipart limit is 5 MiB; the general API proxy limit is 5 MiB.

## Modules

### Selection and point calculation

Major modules count as **2 points** and Minor modules as **1 point**. This is the team's selected scope, not an awarded score. “Present” describes code support; it does not certify every subject criterion or edge case.

| # | Category | Chosen module | Type | Points | Implementation status |
| - | -------- | ------------- | ---- | ------ | --------------------- |
| 1 | Web | Framework for both frontend and backend | Major | 2 | Present |
| 2 | Web | Real-time features using WebSockets | Major | 2 | Present |
| 3 | Web | User interaction: chat, profiles and friends | Major | 2 | Present |
| 4 | Web | ORM for the database | Minor | 1 | Present |
| 5 | Web | Notification system | Minor | 1 | Present |
| 6 | Web | File upload and management | Minor | 1 | Present; cleanup gaps remain |
| 7 | Web | Advanced search, filters, sorting and pagination | Minor | 1 | Present; check full subject criteria |
| 8 | User Management | Standard user management and authentication | Major | 2 | Present |
| 9 | User Management | Remote authentication with OAuth 2.0 | Minor | 1 | Present; requires Google configuration |
| 10 | User Management | Advanced permissions system | Major | 2 | Partial; role/ownership checks are not complete advanced permission management |
| 11 | User Management | Organization system | Major | 2 | Partial; single-owner company management, no membership/admin system |
| 12 | Devops | Backend as microservices | Major | 2 | Present |
| | | **Selected total** | | **19** | **Target, subject to evaluation** |

**Calculation:** 7 Major × 2 + 5 Minor × 1 = **19 target points**. Excluding the two partial Major modules leaves **15 potential points**, still subject to the evaluator checking the remaining modules. The project's stated target minimum is 14 points. No custom “Module of choice” is claimed.

### Justification, implementation and contributors

| # | Why this module was chosen | How it is implemented | Contributors |
| - | -------------------------- | --------------------- | ------------ |
| 1 | Structure the frontend and backend work across a team. | React pages; NestJS modules/controllers/providers; Spring Boot services and DTOs. | All five members |
| 2 | Deliver activity without reloading a page. | STOMP/SockJS chat, delivery events and recipient notification subscriptions. | noel-baz; integrations by akella, kben-tou, olachgue |
| 3 | Make HirePath a professional network as well as a job board. | User/company profiles, connection requests, company follows and direct chat. | yzoullik, noel-baz, akella |
| 4 | Map relational data and local constraints in the application. | TypeORM in Auth/User/Feed; JPA/Hibernate in Chat/Company-jobs. | All five members |
| 5 | Tell people about relevant activity. | Persisted events, read timestamps, page links and post-commit socket delivery. | noel-baz, kben-tou, akella, olachgue |
| 6 | Support resumes, branding and shared media. | MinIO SDK uploads, object metadata/keys, signed URLs and per-domain validation. | kben-tou, akella, noel-baz, olachgue |
| 7 | Keep growing directories and listings usable. | Offer keyword/type/category/location search and ordering; company name search; page/cursor-based loading. | kben-tou, akella, yzoullik, olachgue |
| 8 | Provide persistent accounts and professional profiles. | Bcrypt credentials, JWT login, settings, profile records and onboarding. | yzoullik; profile UI by noel-baz; company integration by akella |
| 9 | Offer an alternative to local passwords. | Passport Google login/callback and account/role completion. | yzoullik |
| 10 | Restrict actions by identity, role and ownership. | USER/COMPANY guards, company owner checks and feed author checks; full advanced-permission criteria remain unfulfilled/unverified. | yzoullik, akella, olachgue; shared gateway work |
| 11 | Give businesses a dedicated account and profile. | Owner-linked company onboarding, settings, dashboard and deletion; no organization invitations, member management or administrator role. | akella; recruitment integration by kben-tou |
| 12 | Separate domain services and data ownership. | Five domain containers/databases behind one gateway, using TCP/HTTP and Docker networking. | All five members |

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

- **Access control:** some offer/application/interview handlers enforce login or role without complete record-ownership checks. Frontend route guards do not replace backend ownership validation.
- **Organization/permissions scope:** company profiles have a single owner. Organization membership, invitations and administrator-role management are not implemented; the related Major-module claims remain partial.
- **Cross-service recovery:** signup/profile initialization and company/login-account deletion span separate requests. A failure can leave partial state; cleanup is not a distributed transaction.
- **Validation consistency:** application description/URL limits differ between the frontend and current database, phone formatting differs between validators, and future-only interview validation can reject historical completion updates.
- **Storage cleanup:** deleting SQL attachment records does not guarantee object deletion. There is no separate company photo-delete endpoint/control in the current version.
- **Local deployment:** browser URLs and allowed socket origins contain localhost values; remote access requires coordinated URL, origin and OAuth changes. HTTP frontend delivery and a self-signed API certificate are development choices.
- **Demo data:** Company-jobs currently seeds 20 generated offers on each service start, so restarts can add sample records again.
- **Build reproducibility:** npm dependency ranges and some image tags are unpinned. Java image builds skip tests; a successful build is not proof that every user flow or module passes evaluation.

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
| akella | Theory explanations, code review/simplification, debugging, edge-case investigation, commit-message drafting and documentation, using Codex. | Company pages/backend, routing, follow/notification integration and this README; additional project-wide review. |
| noel-baz | Theory explanations and debugging complex problems. | Chat, relationships, notifications and related frontend flows. |
| yzoullik | Theory explanations and debugging complex problems. | Authentication, OAuth, user management and onboarding. |
| olachgue | Claude assistance with debugging, access-rule review, configuration and documentation. | Feed, gateway feed routes, upload/NGINX integration, notification-name/logout fixes and the original feed README material. |

For the feed, the recorded examples include investigating a comment-deletion ownership bug, cache refresh after notifications and upload limits across NGINX/gateway/service layers. For company work, examples include role/onboarding guards, distinguishing company profile IDs from account IDs, and connecting company notification sockets.

AI assistance does not establish correct behavior or evaluation compliance. The retained implementation, explanations and final module claims remain the team's responsibility. This README was regenerated with Codex from the repository, checked database metadata, existing contribution notes and the team's confirmed responsibilities and working practices.
