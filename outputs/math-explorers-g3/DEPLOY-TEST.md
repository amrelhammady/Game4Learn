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

The English and Arabic voice-reading games send short recordings to ElevenLabs Scribe (`scribe_v2`) for transcription, then compare the transcript with the selected sentence. The app does not store recordings. Set `ELEVENLABS_API_KEY` as a server-side Render secret; never put it in browser code or commit it. The backend submits audio to ElevenLabs Speech to Text using multipart upload and the selected language (`en` or `ar`).




## Art Studio AI and avatar creator

The avatar creator is local SVG rendering and does not require an AI provider. Art Studio uses two server-side Cloudflare Workers AI models: Moondream 3.1 for artwork recognition/description and FLUX.2 Klein 4B for image enhancement. Configure `CLOUDFLARE_ACCOUNT_ID` and a scoped `CLOUDFLARE_API_TOKEN` with Workers AI Run permission as Render environment variables. Do not put the token in browser code or commit it. The Art Studio endpoints require a valid signed-in Supabase session. Cloudflare model availability, account limits, and usage charges depend on the Cloudflare account; check the Workers AI dashboard before enabling the feature for a wider audience.

## Primary 1 and Primary 2 curriculum pages

Teachers select a student's Egyptian primary grade while creating the account. The profile grade routes sign-in to `grade1.html`, `grade2.html`, or the existing `index.html` for Primary 3. The Supabase migration `grade-curriculum-migration.sql` adds a checked grade column with default 3, so existing profiles resolve as Primary 3 without changing learner snapshots or progress. The migration has been applied to the connected Supabase project. The account Edge Function is `supabase/functions/manage-accounts/index.ts`.

The grade pages use original practice activities based on the Ministry's published topic scope. See `CURRICULUM-SOURCES.md` for official book links and coverage.
