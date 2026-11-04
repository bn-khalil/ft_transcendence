## User preferences and ownership

- The user's work includes company profile, settings, dashboard, onboarding, shared company forms and components, `CompanyLayout`, and the company backend in `ms-company-jobs`.
- The scope now also includes **browsing companies and viewing public company profiles**, and the **company-related gateway and API integration**, including the company gateway controller/module, the necessary Nginx company routes, and the company calls in `frontend/src/network/lib/company.ts` and `frontend/src/Services/CompanyService.ts`. These files can be edited when needed for a requested company task; preserve their existing unrelated behavior and coordinate changes with teammates when appropriate.
- Teammates own auth, offers, applications, and shared `frontend/src/Services/Types.ts`. Do not edit those areas without explicit authorization. Small route import changes are allowed when necessary. Existing auth changes in the working tree are not permission to change auth further.
- The user explicitly requested restoring the old company login redirect logic. Do not silently change it or automatically implement the known login fix. Discuss any auth or routing fix with the user and the responsible teammate first.
- Explain meaningful changes simply and name the exact files. Prefer clear functions and avoid unnecessary refactoring. The user likes separate commit messages per changed file. Do not commit or push unless explicitly asked. Preserve all pre-existing edits, untracked files, and deletions.

## Current checkpoint

Checked on 2026-11-03: branch `feat/company-browse-profiles`, HEAD `79e1e64` (`fix(company): generate orange fill styles for dashboard bars`). The following is the status **before adding this handoff**; recheck it because it can change:

```text
 M backend/gateway/default
 M backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/services/Impl/CompanyServiceImpl.java
 D backend/ms-gateway/app/src/company/company.controller.spec.ts
 M backend/ms-gateway/app/src/company/company.controller.ts
 M backend/ms-gateway/app/src/company/company.module.ts
 D backend/ms-gateway/app/src/company/company.service.spec.ts
 D backend/ms-gateway/app/src/educations/educations.controller.spec.ts
 D backend/ms-gateway/app/src/educations/educations.service.spec.ts
 M docker-compose.yml
 M frontend/src/Components/Layout/CompanySideBar.tsx
 M frontend/src/Components/Layout/TopBarCompany.tsx
 M frontend/src/Pages/AuthPages/Role.tsx
 M frontend/src/Pages/AuthPages/Signin.tsx
 M frontend/src/Pages/AuthPages/Signup.tsx
 M frontend/src/Pages/CompanyPages/CompaniesPage.jsx
 M frontend/src/Pages/CompanyPages/CompanyDashboard.jsx
 M frontend/src/Pages/CompanyPages/CompanyProfile.jsx
 M frontend/src/Pages/CompanyPages/CompanyProvider.jsx
 M frontend/src/Pages/CompanyPages/PublicCompanyProfile.jsx
 M frontend/src/Pages/CompanyPages/SharedCompanyForm.jsx
 M frontend/src/Services/CompanyService.ts
 M frontend/src/network/lib/company.ts
?? COMPANY_FEATURE_TEST_REPORT.md
?? COMPANY_GATEWAY.postman_collection.json
?? COMPANY_GATEWAY_GUIDE.md
?? COMPANY_USER_SIGNIN_BUGS.md
?? Element.png
?? frontend/src/assets/auth-person.png
?? frontend/tests/company-pages.test.cjs
```

The deleted test files are existing local changes: do not restore or remove them without understanding the user's intent. In particular, the gateway guide mentions a controller test file and 23 passing tests, but that test file is currently deleted in the working tree. Treat the guide's test results as historical, not current proof. Some listed auth edits are unrelated to company work and must be preserved.

## Current company frontend

The previous handoff's TypeScript file names and component split are outdated. Current files are under `frontend/src/Pages/CompanyPages/`:

- `CompaniesPage.jsx`: company browsing, loading/error states, company cards and pagination.
- `PublicCompanyProfile.jsx`: loads a company by ID and uses the shared profile view.
- `CompanyProfile.jsx`: company profile and shared `CompanyProfileView`.
- `CompanyDashboard.jsx`: company offers and applications, including paginated reads.
- `CompanySettings.jsx`: settings and onboarding; it uses `SharedCompanyForm.jsx` and `CompanyProvider.jsx`.
- `SharedCompanyForm.jsx`: form validation and company details/social-link components.
- `CompanyProvider.jsx`: loads and shares company data.

`frontend/src/Routes/AppRoutes.tsx` currently places `/companies` and `/companies/:companyId` under the signed-in USER route. The company API's list and individual read routes are public, but that does not make these frontend routes public. Company routes include `/company/onboarding`, `/company/dashboard`, `/company/profile`, and `/company/settings`. Onboarding currently renders `CompanySettings.jsx`.

The existing default workplace illustration is `frontend/src/assets/default-workplace.svg`. Default images are for display; check current code before changing how saved photo slots work. Earlier work supported clearing a single photo slot and persisting its removal.

Current `CompanyUpdateDto.java` requires a trimmed company name (3–20 characters), description (maximum 500 characters), and logo. `CompanySettings.jsx` also says these three fields are required. This supersedes the old handoff's statement that description was optional. Verify both frontend and backend validation before changing it. The shared form supports an empty founded date and rejects invalid dates.

Logout currently removes `token`, clears persisted user storage with `useUserStore.persist.clearStorage()`, and calls `window.location.replace('/')` in `CompanySettings.jsx`. The earlier browser test used mocked company data and reached home without a 404; that was not rerun when writing this handoff.

## Company backend and gateway

- Java company files are in `backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/`, notably `Controllers/CompanyController.java`, `Dtos/CompanyUpdateDto.java`, `services/CompanyService.java`, and `services/Impl/CompanyServiceImpl.java`.
- Company initialization accepts `{authId: UUID}` at the Java endpoint; owner lookup uses `/api/v1/companies/owner/{ownerId}`. The gateway initialization uses the authenticated owner.
- Uploads validate PNG/JPEG content and a 5 MB file limit. Images are stored in MinIO under company-specific random names and served through a company image endpoint. The earlier implementation deferred removal of no-longer-referenced images until after database commit and preserved references still in use; verify current code before relying on these details. Cleanup failures were logged with no automatic retry. Updating a missing company was intended to return not found.
- `frontend/src/network/lib/company.ts` sends company calls through the shared Axios client to `/company`. `frontend/src/Services/CompanyService.ts` provides compatibility functions for existing imports.
- `backend/ms-gateway/app/src/company/company.controller.ts` contains company profile, initialization, listing, detail, save, upload, image, dashboard offers, and dashboard applications routes. It translates company image references to gateway URLs and checks ownership for protected company operations. Review the current implementation and tests before changing authorization.
- `backend/gateway/default` contains the company upload body limit and a port 9001 compatibility server. Current `docker-compose.yml` exposes the Java company service internally and binds the compatibility port to `127.0.0.1:9001`; it also mounts the Nginx configuration. These are uncommitted local changes, not a reason to alter teammates' APIs.
- `COMPANY_GATEWAY_GUIDE.md` and `COMPANY_GATEWAY.postman_collection.json` contain more details and examples; their descriptions and historical results may predate subsequent edits. Check the code and Git status when they disagree.

## Known issues and test context

The earlier known sign-in race saved the COMPANY role before the asynchronous company profile finished loading. Route guards could temporarily send the user to `/unauthorized`, which has no dedicated page. A temporary route guard fix was reverted at the user's request. Do not reintroduce it silently. `COMPANY_USER_SIGNIN_BUGS.md` describes that issue and other auth findings from an earlier review; the responsible teammate should verify the current code before acting.

`COMPANY_FEATURE_TEST_REPORT.md` records earlier offer/application/interview findings for the relevant teammate. Do not automatically fix those features as part of company work.

The gateway guide reports earlier focused gateway and frontend checks and a full frontend build with unrelated TypeScript errors. `frontend/tests/company-pages.test.cjs` is present as an untracked focused test file. The old handoff also reported six photo cleanup/missing-company tests on a previous checkout. None of those results were freshly rerun while creating this handoff; check that the relevant test files still exist and run appropriate checks for future changes. Do not claim the whole frontend builds cleanly based on focused checks.

## Local setup and next session

Earlier frontend testing used `http://localhost:5173`; auth and gateway requests used `https://localhost`. Certificates, trusted local CAs, ignored `.env` files, Docker volumes, and data are machine-local and do not transfer through Git. The earlier handoff described local certificate mounts and environment changes on another checkout; do not assume this checkout has the same setup. Never copy private CA keys, delete volumes, or run `make clean` to solve credential issues without the user's authorization. An earlier Compose warning about `DB_CHAT_HOST` was outside the company task.

Start by reading this file and the current status, then ask what specific company task the user wants next if it is not already clear. The handoff itself does not transfer uncommitted code or authorize a login fix.
