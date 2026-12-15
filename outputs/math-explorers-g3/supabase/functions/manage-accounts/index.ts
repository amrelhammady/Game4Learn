import { createClient } from "npm:@supabase/supabase-js@2.120.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const response = (data: unknown, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { ...cors, "Content-Type": "application/json" },
});
const nickname = (v: unknown) => typeof v === "string" ? v.trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, 32) : "";
function password() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return "G4L-" + Array.from(b, x => x.toString(36).padStart(2, "0")).join("").slice(0, 30) + "!a7";
}
async function studentEmail(login: string) {
  const normal = login.trim().normalize("NFKC").toLocaleLowerCase("en-US");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normal));
  const hex = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2, "0")).join("");
  return "s" + hex.slice(0, 60) + "@students.game4learn.invalid";
}

Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return response({ error: "POST required" }, 405);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const bearer = req.headers.get("Authorization");
  if (!url || !anon || !service || !bearer) return response({ error: "Account service unavailable" }, 503);
  const userClient = createClient(url, anon, { global: { headers: { Authorization: bearer } }, auth: { persistSession: false } });
  const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    const { data: { user }, error: authErr } = await userClient.auth.getUser();
    if (authErr || !user) return response({ error: "Please sign in again" }, 401);
    const { data: caller, error: callerErr } = await admin.from("profiles").select("role").eq("user_id", user.id).maybeSingle();
    if (callerErr || !caller) return response({ error: "This account has not been provisioned" }, 403);
    const body = await req.json();
    if (body.action === "roster") {
      if (caller.role === "admin") {
        const { data, error } = await admin.from("profiles").select("user_id,role,nickname,login_id,created_at").order("created_at", { ascending: false }).limit(500);
        if (error) throw error;
        return response({ accounts: data || [] });
      }
      if (caller.role !== "teacher") return response({ error: "Teacher or admin role required" }, 403);
      const { data: links, error: linksErr } = await admin.from("teacher_parent_links").select("parent_id,created_at").eq("teacher_id", user.id);
      if (linksErr) throw linksErr;
      const parentIds = (links || []).map(x => x.parent_id);
      const { data: parents, error: parentErr } = parentIds.length
        ? await admin.from("profiles").select("user_id,nickname,login_id").in("user_id", parentIds)
        : { data: [], error: null };
      if (parentErr) throw parentErr;
      const { data: learnerLinks, error: learnerErr } = await admin.from("viewer_links").select("learner_id").eq("viewer_id", user.id);
      if (learnerErr) throw learnerErr;
      const learnerIds = (learnerLinks || []).map(x => x.learner_id);
      const { data: students, error: studentErr } = learnerIds.length
        ? await admin.from("learners").select("id,nickname,snapshot,updated_at").in("id", learnerIds)
        : { data: [], error: null };
      if (studentErr) throw studentErr;
      const { data: shares, error: shareErr } = learnerIds.length
        ? await admin.from("viewer_links").select("learner_id,viewer_id").in("learner_id", learnerIds).neq("viewer_id", user.id)
        : { data: [], error: null };
      if (shareErr) throw shareErr;
      const parentForLearner = (id: string) => {
        const parentId = shares?.find(x => x.learner_id === id && parentIds.includes(x.viewer_id))?.viewer_id;
        return parents?.find(x => x.user_id === parentId) || null;
      };
      return response({
        parents: (parents || []).map(parent => ({ parent, created_at: links?.find(x => x.parent_id === parent.user_id)?.created_at })),
        students: (students || []).map(learner => ({ learner, parent: parentForLearner(learner.id) })),
      });
    }
    const action = String(body.action || "");
    if (action === "set-password") {
      if (caller.role !== "admin") return response({ error: "Only admins can change other accounts' passwords" }, 403);
      if (typeof body.user_id !== "string" || typeof body.new_password !== "string" || body.new_password.length < 10) return response({ error: "Select an account and enter a password of at least 10 characters" }, 400);
      const { error } = await admin.auth.admin.updateUserById(body.user_id, { password: body.new_password });
      if (error) return response({ error: "Password update failed" }, 400);
      return response({ ok: true });
    }
    if (action === "create-teacher" && caller.role !== "admin") return response({ error: "Only admins can create teacher accounts" }, 403);
    if (["create-parent", "create-student"].includes(action) && caller.role !== "teacher") return response({ error: "Only teachers can create parent and student accounts" }, 403);
    if (!["create-teacher", "create-parent", "create-student"].includes(action)) return response({ error: "Unknown account action" }, 400);
    const displayName = nickname(body.nickname);
    if (displayName.length < 2) return response({ error: "Enter a nickname with at least two characters" }, 400);
    let loginId = "";
    let email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (action === "create-student") {
      if (typeof body.parent_id !== "string") return response({ error: "Select the parent account for this student" }, 400);
      loginId = displayName.trim().normalize("NFKC").toLocaleLowerCase("en-US");
      const { data: duplicate, error: duplicateError } = await admin.from("profiles").select("user_id").eq("login_id", loginId).maybeSingle();
      if (duplicateError) throw duplicateError;
      if (duplicate) return response({ error: "That student nickname is already in use. Choose a different one." }, 409);
      const { data: parentLink, error } = await admin.from("teacher_parent_links").select("parent_id").eq("teacher_id", user.id).eq("parent_id", body.parent_id).maybeSingle();
      if (error || !parentLink) return response({ error: "Choose a parent created by this teacher account" }, 403);
      email = await studentEmail(loginId);
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response({ error: "Enter a valid email address for this adult" }, 400);
    }
    const initialPassword = password();
    const { data: authData, error: createErr } = await admin.auth.admin.createUser({ email, password: initialPassword, email_confirm: true });
    if (createErr || !authData.user) return response({ error: createErr?.message || "Account creation failed" }, 400);
    const role = action === "create-teacher" ? "teacher" : action === "create-parent" ? "parent" : "student";
    const { error: profileErr } = await admin.from("profiles").insert({ user_id: authData.user.id, role, nickname: displayName, login_id: loginId || null });
    if (profileErr) { await admin.auth.admin.deleteUser(authData.user.id); throw profileErr; }
    if (role === "parent") {
      const { error } = await admin.from("teacher_parent_links").insert({ teacher_id: user.id, parent_id: authData.user.id });
      if (error) { await admin.auth.admin.deleteUser(authData.user.id); throw error; }
    }
    if (role === "student") {
      const { data: learner, error } = await admin.from("learners").insert({ owner_id: authData.user.id, nickname: displayName }).select("id").single();
      if (error || !learner) { await admin.auth.admin.deleteUser(authData.user.id); throw error || new Error("Could not create student progress record"); }
      const { error: linkErr } = await admin.from("viewer_links").insert([
        { learner_id: learner.id, viewer_id: user.id },
        { learner_id: learner.id, viewer_id: body.parent_id },
      ]);
      if (linkErr) { await admin.auth.admin.deleteUser(authData.user.id); throw linkErr; }
    }
    return response({ role, nickname: displayName, email, login_id: loginId || undefined, password: initialPassword });
  } catch (error) {
    console.error("manage-accounts:", error instanceof Error ? error.message : "unknown failure");
    return response({ error: "Account operation failed. Check permissions and input, then try again." }, 500);
  }
});
