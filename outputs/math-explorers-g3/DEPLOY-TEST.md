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
5. The teacher receives a student login ID or adult email plus a generated temporary password. Share it directly with the intended person. Student logins use the generated ID; parent, teacher, and admin logins use email.

Accounts created by the Edge Function have their email confirmed and no invitation email is sent. Password reset and forced password change are not implemented in this demo.

## Render service

- Repository: amrelhammady/Game4Learn
- Root directory: outputs/math-explorers-g3
- Runtime: Node, build command npm ci, start command npm start
- Region: Frankfurt, plan: Free
- Health check: /health

Render stores SUPABASE_URL and the public SUPABASE_ANON_KEY. Never place a Supabase service-role secret in the browser or repository.

Use fictional names and accounts only in this public pilot. This system has not been approved for real student data or production school use.
