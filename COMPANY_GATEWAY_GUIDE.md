**Company requests through the gateway**

Company browsing, profile loading, saving, image uploads, image display, and dashboard reads now use the gateway.

```text
React company page
    -> frontend/src/network/lib/company.ts
    -> https://localhost/company/...
    -> Nginx
    -> Nest company.controller.ts
    -> Java company-jobs service
    -> response returns through the same gateway
```

The browser uses `https://localhost`. The gateway uses the internal Java address `http://company-jobs-service:9001/api/v1`. These are two different steps in the request.

**Every changed file**

1. [frontend/src/network/lib/company.ts](frontend/src/network/lib/company.ts)

   This is the main frontend file for company API requests. Every function uses `axiosClient`, which already adds the token and points to the gateway. It contains profile loading, initialization, company listing, company details, saving, image upload, and both dashboard reads. Functions return the Axios response so existing pages can keep using `response.data`. Upload returns the image URL, as before. The upload parameters now have TypeScript types: a company ID string and a browser File.

2. [frontend/src/Services/CompanyService.ts](frontend/src/Services/CompanyService.ts)

   This file keeps the existing function names for pages that already import it. It calls the company API functions above instead of sending its own requests to port 9001. It keeps the same response and error formats. `getCurrentCompany()` now uses `/company/profile` instead of the old `/companies/current` address. The offer page can keep its existing `getCompanyById` import.

3. [frontend/src/Pages/CompanyPages/CompanyDashboard.jsx](frontend/src/Pages/CompanyPages/CompanyDashboard.jsx)

   The dashboard now imports `getCompanyOffers` and `getCompanyApplications` from the company API file. Its two requests go through the company gateway routes. Only these imports and calls were changed in this step. The local edits already in this page were preserved. The queries, calculations, and chart behavior were kept.

4. [backend/ms-gateway/app/src/company/company.controller.ts](backend/ms-gateway/app/src/company/company.controller.ts)

   Added two read routes for the company dashboard. Both check the token, COMPANY role, and company owner before forwarding to Java. The controller also changes company-uploaded image URLs to gateway URLs in company profiles, company lists, initialization results, saved profiles, and upload results. This lets old stored image references work through the gateway without a database migration.

   `gatewayImageUrl()` changes the known company image path from `/api/v1/companies/.../upload-image/...` to the public gateway path `/company/.../upload-image/...`. It also updates existing gateway image references to the current gateway origin. `companyWithGatewayImages()` applies that conversion to the logo and workplace photos. Empty photo slots are preserved. Unrelated external image URLs keep their own address.

   The forwarding functions still use the simple `HttpService`, `firstValueFrom`, and return pattern. Java remains responsible for company validation and saving. Custom backend error translation was not added; the controller keeps the simplified error behavior from the previous step.

5. [backend/ms-gateway/app/src/company/company.controller.spec.ts](backend/ms-gateway/app/src/company/company.controller.spec.ts)

   Added checks for dashboard pagination, owner protection, missing authentication, incorrect roles, and older company image URLs. The tests make requests to a Nest test application and replace the Java HTTP calls with controlled responses. They do not create live companies or upload files to MinIO.

6. [backend/gateway/default](backend/gateway/default)

   Added a limit only for the company image-upload URL. Nginx accepts a request body up to 6 MB there, leaving room for a 5 MB image plus multipart form information. Java still enforces the 5 MB image limit. Other routes keep their existing Nginx limits.

7. [COMPANY_GATEWAY.postman_collection.json](COMPANY_GATEWAY.postman_collection.json)

   New Postman collection with all nine company gateway routes. The file contains no real token or password. See the steps below.

8. [COMPANY_GATEWAY_GUIDE.md](COMPANY_GATEWAY_GUIDE.md)

   This new guide explains the changes, request paths, and how to use the collection.

**Company gateway routes**

| Method | Gateway path | Used for | Access |
|---|---|---|---|
| GET | `/company/profile` | Current company profile | COMPANY account |
| POST | `/company/init` | Initialize the current company | COMPANY account |
| GET | `/company` | Browse companies, with page/size/sort | Public |
| GET | `/company/:id` | Read one company | Public |
| PUT | `/company/:id` | Save the company profile | Company owner |
| POST | `/company/:id/upload-image` | Upload a logo or workplace image | Company owner |
| GET | `/company/:id/upload-image/:filename` | Display a company image | Public |
| GET | `/company/:id/offers` | Read dashboard offers | Company owner |
| GET | `/company/:id/applications` | Read dashboard applications | Company owner |

The dashboard routes forward only the existing read requests. General offer creation/editing/deletion, applying, application decisions, and interviews remain in their owners' features. Their service files were not edited. The company dashboard now uses its own gateway reads.

**Use the Postman collection**

1. Import `COMPANY_GATEWAY.postman_collection.json` into Postman.
2. Open the collection variables. Keep `baseUrl` as `https://localhost`, or set it to your gateway address.
3. Sign in with an existing company account. Put its token in `companyToken`, without the word `Bearer`.
4. Send **Get my company profile**. Its response script fills `companyId` and `companyProfile` with the current company data.
5. Browse companies, read the profile, and read dashboard offers/applications.
6. For **Upload a company image**, open Body > form-data and choose a PNG or JPEG for the `file` field. The response script fills `imageUrl` and `imageFilename`.
7. Send **Read the uploaded image** to display that file through the gateway.
8. To save changes, edit the JSON in the `companyProfile` collection variable, then send **Save my company profile**. The variable starts as a copy of your current fields. The current Java DTO requires name, logo, and description. Uploading a file alone does not save it as the logo; put the returned `imageUrl` into `logoUrl` when that is what you want to save.

Initialization is optional. It uses the owner from the verified token, so the browser does not send an `authId` body. Public requests in the collection do not require authentication.

**Check in the browser**

Open Developer Tools > Network. Check company browsing, a company profile, saving settings, an image upload, image display, and the company dashboard. Company backend requests should use the gateway origin and the `/company` paths above. They should not call port 9001 directly. Default SVG illustrations are normal frontend assets.

**Company page fixes after the readiness review**

- [SharedCompanyForm.jsx](frontend/src/Pages/CompanyPages/SharedCompanyForm.jsx): replaced the undefined `z.foundedDate` with `z.iso.date()`. Founded date can be empty or a real date such as `2024-02-29`. Invalid dates produce a form error instead of a crash.
- [CompaniesPage.jsx](frontend/src/Pages/CompanyPages/CompaniesPage.jsx) and [PublicCompanyProfile.jsx](frontend/src/Pages/CompanyPages/PublicCompanyProfile.jsx): put the loading/error JSX inside `return (...)`, so those messages are displayed. The company card also uses the proper `article` tag instead of `dev`. Existing explanatory comments were preserved.
- [CompanyDashboard.jsx](frontend/src/Pages/CompanyPages/CompanyDashboard.jsx): fetches every offer and application page through the company gateway API, in batches of 100. The chart now counts the complete application result. If a later page fails, it shows the dashboard error message.
- [CompanyProvider.jsx](frontend/src/Pages/CompanyPages/CompanyProvider.jsx): added type comments for the context so TypeScript knows the company fields exist. The provider waits for company data before rendering its children, and `useCompany` gives a clear error if called outside the provider.
- [CompanySideBar.tsx](frontend/src/Components/Layout/CompanySideBar.tsx): removed an unused React import. It now reads company data through the corrected context type.
- [TopBarCompany.tsx](frontend/src/Components/Layout/TopBarCompany.tsx): reads `state.user.username` through the user selector and removes an unused React import. The auth store was not edited.
- [company-pages.test.cjs](frontend/tests/company-pages.test.cjs): new regression checks for valid/invalid dates, loading/error messages, complete dashboard pagination, later-page failures, and the account name in the company header. The tests use the installed Zod resolver and React renderer with controlled data. All 15 pass.

Run the page tests in the existing frontend container:

```sh
docker exec frontend node --test tests/company-pages.test.cjs
```

The latest full frontend build reports no company-specific errors. It still fails on existing errors in other frontend areas, so the entire application is not build-clean.

**Validation completed for this change**

- All 23 focused company gateway tests passed.
- The gateway TypeScript check passed.
- Scoped frontend TypeScript checks passed for the two company API modules.
- All eight main company API functions and all three compatibility functions used the gateway origin and correct paths in a check with the real Axios client and controlled responses. Token headers, sort parameters, upload bytes, return formats, and compatibility error formats were checked.
- The collection passed validation against the official [Postman v2.1 collection schema](https://schema.postman.com/collection/json/v2.1.0/draft-07/collection.json). Its nine requests use the gateway and its response scripts parse.
- The Nginx configuration passed `nginx -t`.

These are focused API and configuration checks. They do not mean that the full frontend build or all pages were checked. No live profile was changed and no live image was uploaded during verification.

On a different machine, start or rebuild the project services so the gateway code and Nginx config come from this version. HTTPS certificates remain part of that machine's local setup.
