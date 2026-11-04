**Company and user sign-in bugs**

Date: 1 November 2026.
Code checked: branch `release-v0.0`, commit `44363e6`.

This file explains eight problems in the sign-in and account code. It gives browser steps so the auth teammate can check them.

The earlier checks used a separate Firefox profile. For slow requests and failed requests, the page received fake API answers. No real accounts or database records were changed. The mobile links were checked in the real app. The Google website and real password checks were not tested. Problem 1 was found by reading the code; it still needs a check with a real test account.

Only this report was added. The application code was not changed.

**Before you test**

- Open the frontend at `http://localhost:5173`.
- Use your own test accounts: one Job Seeker and one Company.
- DevTools means the browser tools. Press `F12` to open them.
- A token is the login key saved in the browser.
- A role is the account type: `USER` or `COMPANY`.
- A complete profile means `isComplete` is `true`.
- After a test, turn off request blocking, Offline mode, and slow network settings.

**1. The auth profile response includes the saved password hash**

**Who is affected:** Users and companies that sign in with email and password.

**Check status:** Found in the code. A real account response was not read during the review. Check this first.

**How to test:**

1. Open DevTools and select Network.
2. Sign in with your own email/password test account.
3. Find the request `GET /auth/profile`.
4. Open its Response tab.
5. Look for a field called `password`.

**The problem:** The backend returns the full account from the database. This includes the password hash, which is a value made from the password. The gateway sends the same account data to the browser.

The endpoint `GET /auth/getUser/:id` uses the same backend function. Check its response fields too.

**Correct result:** The browser gets safe account fields such as email, username, and role. It does not receive the saved password hash.

**What to fix:** Return a profile object with only the fields the page needs. Remove the password field from both profile responses.

**Files to check:**

- [backend/ms-auth/app/src/auth/auth.service.ts](backend/ms-auth/app/src/auth/auth.service.ts#L52), function `profile`, line 52.
- [backend/ms-auth/app/src/auth/entities/auth.entity.ts](backend/ms-auth/app/src/auth/entities/auth.entity.ts#L15), password field, line 15.
- [backend/ms-gateway/app/src/auth/auth.controller.ts](backend/ms-gateway/app/src/auth/auth.controller.ts#L55), profile responses, lines 55 and 65.

**2. The login page does not open when the token is missing**

**Who is affected:** Users and companies.

**Check status:** Seen in the browser.

**How to test:**

1. Sign in with a test account that has a complete profile.
2. Open the DevTools Console.
3. Run these two lines:

```js
localStorage.removeItem('token');
location.assign('/accounts/login');
```

**What happens:**

- A user goes back to `/dashboard`.
- A company goes back to `/company/dashboard` and sees `Could not load your company profile.`
- The login form does not open.

**Why:** The saved account still has a role in `user-storage`. `ProtectedSignin` checks this role but does not check if the token exists. It thinks the account is still signed in.

**Correct result:** An account without a valid login session can open the login form.

**What to fix:** Check the login session before sending the account to a dashboard. Clear old account data when the session is no longer valid. The test above checks a missing token; it does not show access to protected backend data.

**Files to check:**

- [frontend/src/Routes/AppRoutes.tsx](frontend/src/Routes/AppRoutes.tsx#L81), function `ProtectedSignin`, line 81.
- [frontend/src/Pages/AuthPages/store.ts](frontend/src/Pages/AuthPages/store.ts#L45), saved account data, line 45.

**How to open login again after this test:**

Run these lines in the Console:

```js
localStorage.removeItem('user-storage');
location.assign('/accounts/login');
```

**3. Google account type is read before the new type is saved**

**Who is affected:** New Google accounts choosing Job Seeker or Company.

**Check status:** Seen in the browser with fake API answers. The Google website was not used. The test started at the role page with a test token and no saved role.

**How to test with a real test account:**

1. Use a new Google test account that opens `/role`.
2. In DevTools Network, choose a slow connection.
3. Choose Job Seeker or Company and click Save.
4. Watch these requests: `/auth/updaterole`, `/auth/profile`, and the next profile request.
5. Check if `/auth/profile` starts before `/auth/updaterole` finishes.

This problem depends on request timing. A fast connection may hide it.

**What happened in the test:** The role update took about 1.2 seconds. The page asked for the profile before the update finished. It received the old role, which was empty. It then requested the company profile with the old token, even when Job Seeker was selected. The request failed with 403. The role update later finished, but the page stayed at `/role` without a useful error.

**Why:** `updateUserRole()` and `getAuthProfile()` start without waiting for each other.

**Correct result:** The page waits for the role update, saves the new token, gets the new profile, and opens the correct page.

**What to fix:** Run these steps in order. Show an error if one step fails. Do not treat an empty role as Company.

**File to check:** [frontend/src/Pages/AuthPages/Role.tsx](frontend/src/Pages/AuthPages/Role.tsx#L14), function `handleSubmit`, line 14.

**4. Mobile Log In and Sign Up open missing pages**

**Who is affected:** Anyone opening the mobile menu while logged out.

**Check status:** Seen in the browser using the real page links.

**How to test:**

1. Open the home page `/` while logged out.
2. Use phone mode in DevTools. Set the width to about 390 pixels.
3. Open the menu.
4. Click Log In.
5. Go back to the home page, open the menu, and click Sign Up.

**What happens:** Log In opens `/signin`. Sign Up opens `/signup`. Both show `404 - Page Not Found`.

**Why:** The mobile buttons use paths that are not in the route list.

**Correct result:**

- Log In opens `/accounts/login`.
- Sign Up opens `/accounts/register`.

**What to fix:** Use the correct paths in the mobile buttons.

**Files to check:**

- [frontend/src/Components/Layout/Header.tsx](frontend/src/Components/Layout/Header.tsx#L66), mobile buttons, lines 66 and 69.
- [frontend/src/Routes/AppRoutes.tsx](frontend/src/Routes/AppRoutes.tsx#L103), login and register routes, line 103.

**5. Slow sign-in can show a 404 before opening the correct page**

**Who is affected:** Users with complete or incomplete profiles. Companies with incomplete profiles can also see this, depending on which profile request finishes first.

**Check status:** Seen in the browser with slow test responses.

**How to test:**

1. Open a new private browser window.
2. Open `/accounts/login`.
3. In DevTools Network, choose a slow connection, for example Slow 3G.
4. Sign in with a valid user test account.
5. Watch the address bar and page while the profile loads.
6. Try again with a company test account that has not completed onboarding.

**What happens for a user:** The page goes to `/dashboard`, then `/unauthorized`, and shows 404. When the profile arrives, it opens `/form` or `/dashboard`.

**Company test detail:** An incomplete company showed 404 when the company page's profile request finished before the sign-in page's profile request. A company with a complete profile did not show this problem in the test.

**Why:** Sign-in saves the role before it has the profile ID and `isComplete`. `ProtectedSignin` sees the role and opens a dashboard. `RoleRoute` sees the old `isComplete: false` value and opens `/unauthorized`. There is no page for that path.

**Correct result:** Show a loading message, then open the correct page directly.

**What to fix:** Get all needed account data before saving the signed-in account state. Save role, ID, and completion together. Choose the next page after these values are ready.

**Files to check:**

- [frontend/src/Pages/AuthPages/Signin.tsx](frontend/src/Pages/AuthPages/Signin.tsx#L29), early role update, line 29.
- [frontend/src/Routes/AppRoutes.tsx](frontend/src/Routes/AppRoutes.tsx#L43), `RoleRoute` and `ProtectedSignin`, lines 43 and 85.
- [frontend/src/Pages/AuthPages/store.ts](frontend/src/Pages/AuthPages/store.ts#L50), account updates, line 50.

**6. Login shows no useful message when the network is offline**

**Who is affected:** Users and companies.

**Check status:** Seen in the browser with a failed network request.

**How to test:**

1. Load `/accounts/login` while online.
2. Enter a valid email format and a password with 8 to 20 characters.
3. In DevTools Network, choose Offline.
4. Click Login.
5. Look at the page and the Console.

**What happens:** The page does not show a useful network error. The Console shows an error because `error.response` is undefined.

**Why:** The error handler reads `error.response.data.message`. When the network request fails, there may be no response to read.

**Correct result:** Show a clear message, such as `Cannot connect. Check your connection and try again.` Let the person try again.

**What to fix:** Check if a response exists before reading it. Use a simple network error message when there is no response.

**File to check:** [frontend/src/Pages/AuthPages/Signin.tsx](frontend/src/Pages/AuthPages/Signin.tsx#L59), error handler, line 59.

The same code pattern is in [frontend/src/Pages/AuthPages/Signup.tsx](frontend/src/Pages/AuthPages/Signup.tsx#L33), line 33. The signup page was not separately tested in Offline mode.

**7. A failed profile request stops login without an error message**

**Who is affected:** Users and companies.

**Check status:** Seen in the browser with failed test responses.

**How to test:**

1. Open `/accounts/login` in a fresh browser session.
2. In Chrome DevTools, open Network request blocking. You can find it with the DevTools command menu: `Ctrl+Shift+P`, then type `Show Network request blocking`.
3. Add the pattern `*auth/profile*` and turn on blocking.
4. Sign in with valid test credentials.
5. Check the page and Local Storage.

**What happens:** The sign-in request succeeds and a token is saved. The next profile request fails. The page stays at login and shows no error.

In a separate user test, a failed `/users/profile` request left the page at `/unauthorized` with a 404. It did not recover by itself.

**Why:** The later requests have empty `.catch()` functions. The app ignores the errors and leaves some login data saved.

**Correct result:** Explain that the profile could not load. Let the person retry. Avoid leaving half of the login data saved.

**What to fix:** Handle errors from every step. Return or await the requests so the main login code can handle failures.

**File to check:** [frontend/src/Pages/AuthPages/Signin.tsx](frontend/src/Pages/AuthPages/Signin.tsx#L26), token save at line 26 and empty error handlers at lines 42, 53, and 56.

Turn off request blocking after this test.

**8. Remember me does not change anything**

**Who is affected:** Users and companies use the same checkbox. The browser restart test used a user account response.

**Check status:** Seen in the browser. Firefox was closed and started again during the test.

**How to test:**

1. Use a normal browser window, not a private window.
2. Leave Remember me unchecked and sign in with a test account.
3. Close the browser completely without clicking Logout.
4. Open the browser again and go to `/accounts/login`.
5. Compare this with signing in when Remember me is checked.

**What happens:** Both choices save the token and account data in Local Storage. With the box unchecked, the data was still there after Firefox restarted, and the page opened the dashboard.

**Why:** The checkbox has no saved form value or change handler. The sign-in function never reads it.

**Correct result:** The checkbox changes how the session is saved. If this feature is not supported, remove the checkbox.

**What to fix:** Read the checkbox value and use it when choosing where to save the login session.

**Files to check:**

- [frontend/src/Pages/AuthPages/Signin.tsx](frontend/src/Pages/AuthPages/Signin.tsx#L139), checkbox at line 139 and token save at line 26.
- [frontend/src/Pages/AuthPages/store.ts](frontend/src/Pages/AuthPages/store.ts#L60), saved account data, line 60.

**After testing**

Turn off Offline mode, slow network settings, and request blocking. If the login page will not open after problem 2, use the recovery command in that problem. Keep all test account details private.
