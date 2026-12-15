# Test deployment

The app uses Render for the Node and Socket.IO server and Supabase for sign-in, learner progress, and adult dashboards.

The Supabase test schema is in supabase/schema.sql. It is already applied to project game4learn. Students, parents, and teachers create separate test accounts in the Student / Parent / Teacher profiles panel under Settings. Student accounts generate one-hour, single-use codes for an adult. Progress updates sync to linked adult accounts. Use fictional nicknames only.

Render service:
- Repository: amrelhammady/Game4Learn
- Root directory: outputs/math-explorers-g3
- Runtime: Node
- Build: npm install
- Start: npm start
- Health: /health
- Region: Frankfurt
- Plan: Free

Set SUPABASE_URL and SUPABASE_ANON_KEY in Render environment settings. Use the public publishable key. Never use or expose the Supabase service_role secret.

Render account billing verification is currently blocking creation of the free service. The Render dashboard requires a payment method before it will create this service. Once verified, redeploy the service. No payment should be made or paid plan selected.

Render free services sleep when idle. Supabase free projects may pause after inactivity. This is a prototype only; do not use real student identifiers or treat it as approved for production.
