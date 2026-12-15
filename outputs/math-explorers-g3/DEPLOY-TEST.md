# Game4Learn test deployment

The app is live on the Render free plan. Supabase project game4learn provides authentication and stores linked learner progress. The database role migration is role-login-migration.sql; parent/student/teacher account creation is handled by the manage-accounts Edge Function.

## Role setup

The site requires sign-in before opening the game. Public users cannot choose their own profile role.

Bootstrap the first administrator once:

1. In Supabase Dashboard, open Authentication and create/confirm the administrator account.
2. In the SQL Editor, run this statement after replacing ADMIN_EMAIL with the same account email:

   insert into public.profiles(user_id,role,nickname) select id,'admin','Game Admin' from auth.users where lower(email)=lower('ADMIN_EMAIL') on conflict (user_id) do nothing;

3. Sign in as Admin and create teacher accounts.
4. Teachers sign in, create a parent account by email, then create a student account and select that parent. The student is linked to both the parent and teacher automatically.
5. The teacher receives a student nickname plus a generated temporary password. The student signs in with that nickname. Parent, teacher, and admin accounts sign in with email.

Every role can change its own password from its role dashboard. Admins can set a new password for any other account. Accounts created by the Edge Function have their email confirmed; no invitation email is sent. Teachers must share the generated temporary password directly with the intended person.

Parent and teacher dashboards include score changes, achievements, saved math stages, student-to-parent assignments, and live presence indicators for online, away, on-map, and currently-playing states.

Existing student accounts retain their original login ID until an admin changes it. For the OmarKhaled test account, the existing login ID is SA30C32313E. Admins can edit the student's login nickname or reset the password in the Accounts section. New student accounts use their nickname for sign-in.

The parent dashboard includes a seven-day XP activity chart, linked-student summary cards, total XP/coins/stars, math-stage progress, badges, individual completed games, latest learning highlight, last saved time, and live online/game status.

## Render service

- Repository: amrelhammady/Game4Learn
- Root directory: outputs/math-explorers-g3
- Runtime: Node, build command npm ci, start command npm start
- Region: Frankfurt, plan: Free
- Health check: /health

Render stores SUPABASE_URL and the public SUPABASE_ANON_KEY. Never place a Supabase service-role secret in the browser or repository.

Use fictional names and accounts only in this public pilot. This system has not been approved for real student data or production school use.


## Voice reading service

The English and Arabic voice-reading games record a short reading, send it to Google Cloud Speech-to-Text, and compare the transcript with the selected sentence. The app does not store the recording. The preferred server credential is `GOOGLE_SERVICE_ACCOUNT_JSON`; never put this value in browser code or commit it. Create a Google Cloud service account, grant it the Cloud Speech Client (`roles/speech.client`) role, enable the Speech-to-Text API and billing, then add the downloaded JSON key contents as a Render secret environment variable named `GOOGLE_SERVICE_ACCOUNT_JSON`. The older `GEMINI_API_KEY` variable is only retained as a fallback for projects whose API key is accepted by Speech-to-Text.
