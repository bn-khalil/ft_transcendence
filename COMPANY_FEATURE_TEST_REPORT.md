**Offers, applications, interviews, and hiring: teammate bug report**

Date: 1 November 2026.
Local branch checked: `release-v0.0`. Commit: `44363e6`.

This file covers the teammate's work:

- Creating, listing, editing, and deleting offers.
- Users applying to offers.
- Reviewing applications and changing their status.
- Scheduling interviews and making hiring decisions.

These notes use the earlier checks from this session. The browser tests used a separate Firefox profile and fake API answers. The interview-date and phone rules were also checked against the live backend with invalid data or missing test IDs. No real offer, application, interview, or account was changed.

Problems 1 to 9 include browser or API checks. Problems 10 to 13 were found by reading the code and need a check with test accounts. No application code was edited or pushed.

**Before checking**

Open `http://localhost:5173`. Use your own test accounts and test records. Press `F12` to open DevTools. Use Network to see requests and responses. Turn off request blocking and slow network settings after each test.

**1. A past interview date blocks the final decision**

**Where:** Company application details, Hiring Progress.

**How to check:**

1. Open a test application with an interview date that has already passed.
2. Open Hiring Progress and continue toward the final hiring decision.
3. Check the interview update response in Network.

**Problem:** The backend returns 400: `Interview date must be in the future`. It also rejects that old date when the requested interview status is `COMPLETED`.

**Why:** The same `@Future` rule is used when scheduling an interview and when updating it later. A completed interview normally has a past date.

**Correct result:** Keep the real interview date and allow the company to complete the interview and make a hiring decision. Check future dates when scheduling or rescheduling.

**Test:** Browser behavior checked with fake answers. The past-date rejection for `COMPLETED` was also confirmed against the live backend.

**Files:** [InterviewDto.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Dtos/InterviewDto.java#L20), [ApplicationProcess.tsx](frontend/src/Sections/ApplicationSections/ApplicationProcess.tsx#L41).

**2. Saving an existing interview can erase its notes**

**How to check:**

1. Save a future interview with notes, for example `Bring your portfolio`.
2. Reopen the application and open Hiring Progress.
3. Look at the notes input.
4. Continue without changing the notes and inspect the update request.

**Problem:** The input is empty. The update sends `notes: ""`, which replaces the saved notes.

**Why:** The page loads the saved date and location into the form, but does not load the saved notes.

**Correct result:** Show and keep the saved notes until the company changes or removes them.

**Test:** Confirmed in Firefox with fake API answers. The captured update contained an empty notes value.

**File:** [ApplicationProcess.tsx](frontend/src/Sections/ApplicationSections/ApplicationProcess.tsx#L137), form setup at line 137 and update body at line 87.

**3. The hiring stage moves forward when saving fails**

**How to check:**

1. Open an application at In Review, then open Hiring Progress.
2. After the page loads, block its status-update request in DevTools.
3. Click Move To Next Step.

**Problem:** The page shows Shortlisted even though the backend update failed. An error message appears, but the page still shows the new stage. Refreshing returns to the old saved stage.

**Why:** The page changes `currentStageIndex` before waiting for the update result.

**Correct result:** Move to the next stage only after a successful save. Keep the old stage when saving fails.

**Test:** Confirmed in Firefox with a failed API answer.

**File:** [ApplicationProcess.tsx](frontend/src/Sections/ApplicationSections/ApplicationProcess.tsx#L113).

**4. Apply stays available after a successful application**

**How to check:**

1. Open an offer as a user.
2. Send a valid application and wait for the success message.
3. Look at the Apply button and click it again.

**Problem:** The button still says Apply and opens the form again. The page does not update `isApplyed` after success. The backend create function also has no duplicate-application check.

**Correct result:** Show Applied after success. The backend should prevent a second application from the same user for the same offer.

**Test:** The browser received a successful fake create answer. The form closed, but Apply stayed visible. No real duplicate records were created.

**Files:** [OfferPage.tsx](frontend/src/Pages/OfferPages/OfferPage.tsx#L71), [ApplaySection.tsx](frontend/src/Sections/OfferSections/ApplaySection.tsx#L133), [ApplicationServiceImpl.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/services/Impl/ApplicationServiceImpl.java#L99).

**5. An expired offer still shows Apply**

**How to check:**

1. Open a test offer whose deadline has passed.
2. Look at Apply Before and the Apply button.

**Problem:** Apply is still available. The backend create function also does not compare the offer deadline with the current date.

**Correct result:** Show that the offer is closed. The backend should refuse applications after the deadline too.

**Test:** The browser showed Apply for a fake offer with a deadline in 2020. The missing backend date check was confirmed in the code. A real application to an expired offer was not submitted.

**Files:** [HeroApply.tsx](frontend/src/Sections/OfferSections/HeroApply.tsx#L43), [ApplicationServiceImpl.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/services/Impl/ApplicationServiceImpl.java#L99).

**6. The application form accepts phone numbers that the backend rejects**

**How to check:** Fill the application form with a phone number such as `+212 612 345 678`, complete the other fields, and submit.

**Problem:** The frontend accepts spaces in the number. The backend rejects the same number with 400 and asks for an international number without spaces.

**Correct result:** The frontend and backend should use the same rule. Either remove formatting before sending the number, or show the right validation message in the form.

**Test:** The frontend rule was checked in the code. The spaced number was rejected by the live backend before an application was created.

**Files:** [ApplaySection.tsx](frontend/src/Sections/OfferSections/ApplaySection.tsx#L35), [ApplicationDto.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Dtos/ApplicationDto.java#L28).

**7. The user sees today's date instead of the interview date**

**How to check:**

1. Schedule a future interview for a test application.
2. Sign in as that applicant.
3. Open My Applications, then the application details.
4. Read the date in the Interview section.

**Problem:** The page displays the current date and time. The test interview was on 15 July 2030, but the page showed 1 November 2026, the test day.

**Why:** The page formats `new Date()` instead of `application.interviewDto.interviewDate`.

**Correct result:** Show the saved interview date and time.

**Test:** Confirmed in Firefox with a fake scheduled interview.

**File:** [ApplicationUserDetails.tsx](frontend/src/Pages/ApplicationPages/ApplicationUserDetails.tsx#L133).

**8. The interview button and tab do not open interview information**

**How to check:** Open company application details. Click Schedule Interview, then click the Interview Schedule tab.

**Problem:** Schedule Interview does nothing because it has no click handler. Interview Schedule displays the applicant profile because the tab code has no case for `schedule`.

**Correct result:** The button opens the interview form. The tab shows the interview schedule.

**Test:** Both actions were checked in Firefox with fake account data.

**File:** [ApplicationDetails.tsx](frontend/src/Pages/ApplicationPages/ApplicationDetails.tsx#L85), tab handling at line 85 and button at line 168.

**9. Job Posted On displays the offer deadline**

**How to check:** Open an offer and compare Apply Before with Job Posted On.

**Problem:** Both fields read `offerEndsAt`. A future deadline is also shown as the date the job was posted.

**Correct result:** Apply Before shows the deadline. Job Posted On shows the real creation date.

**Test:** Seen in Firefox and confirmed in the code.

**File:** [DetailsOfferSection.tsx](frontend/src/Sections/OfferSections/DetailsOfferSection.tsx#L60).

**10. The backend does not check who can set application status**

**Check status:** Found in the code. No real application was changed to test permissions.

**Problem:** The application create and update handlers do not check that the caller is the correct company owner. Creation also accepts `reviewProcess`, `isHired`, and the other status flags from the request. The server does not force a new application to start at In Review.

**How to check:** Use test user and company accounts that you own. Check whether a user can send an application or update request with a hiring status such as `HIRED`.

**Correct result:** A user can submit an application, but cannot choose its hiring result. Only the correct company can change the status. The backend must enforce this rule.

**Files:** [ApplicationController.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Controllers/ApplicationController.java#L43), [ApplicationServiceImpl.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/services/Impl/ApplicationServiceImpl.java#L99).

**11. The company applicant list uses one fixed name**

**Check status:** Found in the code. A live list with real applicants was not checked.

**How to check:** Send applications from two different test users, then open the company's application list.

**Problem:** The database query returns one fixed name for every applicant. It does not get each person's real name.

**Correct result:** Each row shows the correct applicant's name.

**File:** [ApplicationRepository.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/repositories/ApplicationRepository.java#L44).

**12. Editing an offer skips validation rules**

**Check status:** Found in the code. No real offer was edited during the review.

**How to check:** On your own test offer, send `PATCH /api/v1/offers/{offerId}` with a blank title or a past end date. Check whether the request is rejected.

**Problem:** The edit controller has no `@Valid`. The service copies the new title and end date without checking these values. The validation used when creating an offer is not applied to editing.

**Correct result:** Reject invalid changes with a clear validation error. Use validation rules made for partial updates.

**Files:** [OfferController.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/Controllers/OfferController.java#L71), [OfferServiceImpl.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/services/Impl/OfferServiceImpl.java#L92).

**13. Interview responses contain the wrong application ID**

**Check status:** Found in the code. A real saved interview response was not checked.

**How to check:** In Network, inspect `GET /api/v1/interview/{applicationId}`. Compare the response's `applicationId` with the application ID in the request path.

**Problem:** `InterviewMapper.toDto()` puts `interview.getId()` into both `id` and `applicationId`.

**Correct result:** `id` contains the interview ID. `applicationId` contains the linked application's ID.

**File:** [InterviewMapper.java](backend/ms-company-jobs/src/main/java/com/ft_transcendence/company_jobs/mappers/InterviewMapper.java#L14).

**Test limits**

The browser checks used fake API answers, so they do not prove real database saves or real resume storage. The live API checks used invalid data or missing IDs. The source findings still need checks with test accounts on the correct running build. No service was rebuilt, no project code was changed, and nothing was committed or pushed.
