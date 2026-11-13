*This project has been created as part of the 42 curriculum by <team 42 logins to confirm>.*

# HirePath — ft_transcendence

## Description

HirePath is a recruitment web application connecting candidates and companies. Candidates build professional profiles, browse offers, submit résumés, follow application progress, and exchange messages. Companies maintain a public profile, publish opportunities, review applicants, and organize interviews.

The project combines a React frontend, NestJS and Spring Boot services, PostgreSQL databases, and S3-compatible file storage. Docker Compose starts the application and its infrastructure together.

## Instructions

### Prerequisites

- Git to clone the repository.
- Docker Engine or Docker Desktop with Docker Compose v2 and a running Docker daemon.
- A browser. Google Chrome is the browser specified by the project subject.
- Available host ports 443, 5173, 5432, 9000, 9001, and 9999.
- Internet access for downloading container images and dependencies on the first build.
- GNU Make if using the provided Makefile.

The containers supply the application runtimes. Node.js 26 is used by the frontend and NestJS Dockerfiles. The Java services use Java 25 and Spring Boot 4.1.0. Local Node.js, Java, and Maven installations are optional when running through Docker.

### Configure and start

From the repository root, after cloning the repository:

```sh
mkdir -p databases/auth databases/user
cp .env.example .env
```

Review the environment settings before starting. Set your own JWT secret, database and storage credentials, and Google OAuth credentials. Google sign-in requires a registered client and a callback matching `GOOGLE_CALLBACK`.

The current Compose configuration loads `.env.example` directly for the authentication, user, and gateway services and their authentication/profile databases. It loads `.env` for the frontend and uses Compose variable substitution for other services. Keep values aligned across these sources when configuring the current setup. Keep real credentials out of version control.

Relevant variable groups:

| Variables | Purpose |
| --- | --- |
| `DB_NAME`, `DB_CHAT_NAME`, `DB_USER`, `DB_PASSWORD` | Company/jobs and chat databases |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Authentication and profile databases |
| `AUTH_DATABASE_HOST`, `USER_DATABASE_HOST` | Internal database hostnames |
| `JWT_SECRET` | Authentication token signing |
| `GOOGLE_ID`, `GOOGLE_SECRET`, `GOOGLE_CALLBACK` | Google OAuth configuration |
| `MINIO_URL`, `MINIO_PUBLIC_URL`, `MINIO_USER`, `MINIO_PASS` | Internal/public object-storage access |
| `MINIO_BUCKET_RESUMES` | Résumé bucket |
| `MS_COMPANY_JOBS_URL` | Internal company/jobs service address |

Start the complete stack:

```sh
docker compose up --build
```

For background execution:

```sh
docker compose up --build -d
docker compose ps
```

The existing `make` command also prepares directories, copies the example environment, and starts Compose. It overwrites `.env` with `.env.example` each time, so use the explicit Compose command to retain customized settings.

### Open the application

| Address | Purpose |
| --- | --- |
| http://localhost:5173 | HirePath frontend |
| https://localhost | API gateway through Nginx |
| https://localhost/nginx-health | Nginx health endpoint |
| http://localhost:9000 | S3-compatible storage API |
| http://localhost:9999 | Storage console |

Nginx generates a self-signed certificate during its image build. Visit `https://localhost` and accept the local certificate warning before using browser requests to the API. The API root itself may return a route error because it is an API endpoint.

### Basic usage

1. Register an account or use configured Google sign-in.
2. Choose a candidate or company role and complete onboarding.
3. As a candidate, complete your profile, browse offers, and apply with a résumé.
4. As a company, complete your company profile, create an offer, and review applications.
5. Use application details to follow recruitment stages and interview information.
6. Use messaging to exchange messages with other users.

The Privacy Policy is available at `/privacy-policy`, and the Terms of Service at `/terms-of-service`. Both are accessible without signing in and linked from the footer, signup, and application form.

### Stop, inspect, and rebuild

```sh
docker compose logs --tail=100
docker compose logs -f ms-company-jobs
docker compose down
docker compose up -d --build ms-company-jobs
```

`docker compose down` stops the stack while retaining named volumes. The Makefile's `clean` target uses `down -v`, which removes named volumes. Its `fclean` target attempts to remove Docker resources across the host. Read those targets before running them.

## Technical Stack

| Layer | Technologies | Purpose and rationale |
| --- | --- | --- |
| Frontend | React, TypeScript/JavaScript, Vite, React Router | Reusable UI components, browser navigation, and a development server |
| Styling | Tailwind CSS | Shared utility classes for responsive layouts |
| Forms and HTTP | React Hook Form, Zod, Axios | Form handling, validation support, and authenticated API calls |
| Gateway, accounts, profiles | NestJS, TypeScript, TypeORM | Modular services and object-to-relational persistence |
| Companies, jobs, applications | Java 25, Spring Boot, Spring Data JPA/Hibernate | Transactional recruitment workflows and relational entity mapping |
| Messaging | Spring Boot, WebSockets/STOMP, SockJS | Persistent conversations with live message delivery |
| Databases | PostgreSQL; PostGIS image for company/jobs | Relationships and transactions, with spatial support for offer locations |
| Files | S3-compatible storage, currently the `pgsty/silo` image | Résumé and uploaded-file storage outside database rows |
| Deployment | Docker Compose, Nginx, OpenSSL | Service orchestration, HTTPS termination, and request routing |

### Service structure

```text
Browser → React frontend
        → Nginx → NestJS gateway → Authentication service → Auth PostgreSQL
                                → User service           → Profile PostgreSQL
                                → Company/jobs service   → Company/jobs PostgreSQL/PostGIS
                                → Chat service           → Chat PostgreSQL

Company/jobs and chat services → S3-compatible object storage
```

Identifiers link users across services. Each service owns its database. Cross-service identifiers are resolved by application logic.

## Database Schema

### Authentication database

The `Auth` entity stores a UUID primary key, unique username and email strings, a password field, a nullable role enum, and a Google-authentication boolean (`gAuth`). Source: `backend/ms-auth/app/src/auth/entities/auth.entity.ts`.

### Profile database

The `User` entity has a UUID primary key, an authentication identifier stored as a string (`authId`), contact/profile fields, an image URL, and an onboarding boolean (`isComplete`). A user has many education, experience, and skill records. Each child record has a UUID primary key and a required relationship to its user. Deleting the user cascades to these child records.

- Education records contain degree, school, date range, and description.
- Experience records contain title, company, contract, date range, location, and description.
- Skill records contain the skill name.

Entity definitions are under `backend/ms-user/app/src/`.

### Company/jobs database

The entities inherit UUID IDs and creation/update timestamps from `BaseEntity`.

| Entity | Key fields | Relationships |
| --- | --- | --- |
| Company | Owner UUID, name, description, logo URL, industry, website, onboarding boolean | One company publishes many offers |
| Offer | Title/bio/city strings, geographic point, job-type enum, expiry timestamp | Many offers belong to a company; one offer has many applications |
| Application | Candidate UUID, email/phone strings, résumé path, review-status enum, stage booleans | Belongs to an offer and company; can have one interview |
| Interview | Interview timestamp, location, notes, status enum | Required unique relationship to an application |

List-valued fields also hold offer requirements, responsibilities, categories, company links/photos, and application URLs. Source: `backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Entities/`.

### Chat database

`ChatRoom` stores a string ID, the two participant identifiers, and a creation timestamp. `Message` stores a string ID, sender and recipient identifiers, chat ID, content, timestamp, optional file information, and delivery status. Participant and chat identifiers associate messages with conversations. Source: `backend/ms-chat/src/main/java/com/ex/mschat/entity/`.

## Features List

Feature ownership below follows the team's reported division of work. Features reported by the team are included without claiming independent verification of every flow.

| Feature | Functionality | Contributor |
| --- | --- | --- |
| Job offers | Job-offer features | Khalil Bn Touda |
| Interviews | Interview features | Khalil Bn Touda |
| Shared navigation and landing page | Sidebar, top bar, and landing page | Khalil Bn Touda |
| Messaging | User messaging | Noreddine El Baz |
| Notifications | User notifications | Noreddine El Baz |
| Following | Follow and unfollow users | Noreddine El Baz |
| Registration and sign-in | Sign-in, signup, and Google authentication | Youssef Zoullikh |
| User profiles and settings | User profile, user settings, and profile form | Youssef Zoullikh |
| Posts and friend tagging | Posts and tagging friends | Omar Lachguer |
| Friend search | Search for friends | Omar Lachguer |
| Company onboarding | Company setup form and onboarding flow | Amine Kella |
| Company settings and profiles | Company settings and profile pages | Amine Kella |
| Dashboards | Company dashboard and user dashboard | Amine Kella |
| Legal pages | Privacy Policy and Terms of Service | Amine Kella |
| Applications | Résumé submission, tracking, and company review | Ownership to confirm |

## Team Information

| Team member | Role | Responsibilities |
| --- | --- | --- |
| Khalil Bn Touda | Developer | Offers, interviews, sidebar, top bar, and landing page |
| Noreddine El Baz | Developer | Messaging, notifications, follow and unfollow |
| Youssef Zoullikh | Developer | Sign-in, signup, Google authentication, user profile, user settings, and profile form |
| Omar Lachguer | Developer | Posts, friend tagging, and friend search |
| Amine Kella | Developer | Company onboarding, company settings and profile, company and user dashboards, Privacy Policy, and Terms of Service |

Official 42 logins are still needed for the first line of this README. Product Owner, Project Manager, and Technical Lead assignments must be added according to the team's agreed roles.

## Project Management

Git tracks the code and commit history. The repository has a root `todo` file and separate frontend/backend service directories.

Before submission, the team must record its actual task-assignment process, meeting/review cadence, project-management tools, and communication channels here. These details cannot be established from source code alone.

## Modules

The subject requires at least 14 points, with 2 points per Major module and 1 per Minor module. The final selected modules and their owners must be confirmed by the team.

The following mapping identifies relevant implementation areas for that review. Completion must be demonstrated against every requirement of the selected module.

| Subject module | Type | Points | Implementation evidence / demonstration |
| --- | --- | --- | --- |
| Frameworks for frontend and backend | Major | 2 | React, NestJS, and Spring Boot |
| Real-time features | Major | 2 | STOMP/WebSocket chat; demonstrate delivery and reconnect behavior |
| ORM | Minor | 1 | TypeORM and Spring Data JPA/Hibernate entity mappings |
| Remote authentication with OAuth 2.0 | Minor | 1 | Google authentication; demonstrate with configured credentials |
| Backend as microservices | Major | 2 | Gateway, auth, profiles, company/jobs, and chat services with separate databases |

These entries total 8 potential points. The table does not establish the team's final selection or a validated score. Add the remaining selected modules, their implementation details, justification, and contributors after checking the subject. Profile/chat functionality alone does not establish the full User Interaction module, which also requires a friends system.

## Individual Contributions

### Khalil Bn Touda

Implemented job-offer and interview features. Built the sidebar, top bar, and landing page used to navigate and introduce the application.

### Noreddine El Baz

Implemented messaging and notifications, together with follow and unfollow functionality between users.

### Youssef Zoullikh

Implemented sign-in, signup, and Google authentication. Built the user profile, user settings, and the profile form.

### Omar Lachguer

Implemented posts, friend tagging, and the friend search system.

### Amine Kella

Implemented company onboarding, company settings, and company profiles. Built the company and user dashboards and added the Privacy Policy and Terms of Service pages.

Each member should add a specific implementation challenge and how they resolved it before submission. Module ownership should be confirmed alongside the final module selection.

## Verification and Known Limitations

A useful manual evaluation flow is:

1. Register separate candidate and company accounts in independent browser sessions.
2. Publish an offer and have two different candidates apply to it.
3. Check that both applications and their résumés belong to the correct users.
4. Check application stages and interview information from both roles.
5. Exchange messages between connected sessions and verify history after refreshing.
6. Open both legal pages while logged out and refresh their URLs.

Concurrent application creation and full simultaneous-user behavior still require verification. These checks describe the expected behavior to test.

During the legal-page work, the frontend bundled successfully with Vite and the company/jobs service compiled in Docker. The full frontend `npm run build` reported TypeScript errors in existing files, including `ConversationSidebar.tsx`. Recheck the current build before evaluation.

Useful existing checks:

```sh
docker compose exec frontend npm run build
docker compose exec frontend node --test tests/company-pages.test.cjs
```

## Repository Structure

```text
frontend/                   React application and frontend checks
backend/gateway/            Nginx HTTPS and proxy configuration
backend/ms-gateway/         NestJS API gateway
backend/ms-auth/            Authentication service
backend/ms-user/            Candidate profile service
backend/ms-company-jobs/    Company, offer, application, interview services
backend/ms-chat/            Messaging service
databases/                  Local bind-mounted auth/profile database directories
docker-compose.yml         Services, networking, storage, and exposed ports
Makefile                   Startup and cleanup shortcuts
.env.example               Environment template
frontend/subject.pdf        Project subject and evaluation requirements
```

## Resources

- [Project subject](frontend/subject.pdf) — mandatory requirements, modules, and README checklist.
- [React documentation](https://react.dev/learn) — components and state.
- [React Router documentation](https://reactrouter.com/) — application routing.
- [Vite documentation](https://vite.dev/guide/) — frontend development and bundling.
- [Tailwind CSS documentation](https://tailwindcss.com/docs) — styling.
- [NestJS documentation](https://docs.nestjs.com/) — TypeScript services and gateways.
- [TypeORM documentation](https://typeorm.io/) — TypeScript database mapping.
- [Spring Boot documentation](https://docs.spring.io/spring-boot/index.html) — Java services.
- [Spring Data JPA documentation](https://docs.spring.io/spring-data/jpa/reference/) — relational persistence.
- [PostgreSQL documentation](https://www.postgresql.org/docs/) — database operations and transactions.
- [Docker Compose documentation](https://docs.docker.com/compose/) — container orchestration.
- [STOMP.js documentation](https://stomp-js.github.io/) — browser messaging client.
