import { createClient } from "npm:@supabase/supabase-js@2.120.0";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
const out=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{...cors,"Content-Type":"application/json"}});
const nick=(v:unknown)=>typeof v==="string"?v.trim().replace(/[<>\u0000-\u001f]/g,"").slice(0,32):"";
const makePassword=()=>{const b=crypto.getRandomValues(new Uint8Array(24));return "G4L-"+Array.from(b,x=>x.toString(36).padStart(2,"0")).join("").slice(0,30)+"!a7"};
async function studentEmail(login:string){const n=login.trim().normalize("NFKC").toLocaleLowerCase("en-US"),d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(n)),h=Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,"0")).join("");return "s"+h.slice(0,60)+"@students.game4learn.invalid"}
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return out({error:"POST required"},405);
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),bearer=req.headers.get("Authorization");
 if(!url||!anon||!secret||!bearer)return out({error:"Account service unavailable"},503);
 const userClient=createClient(url,anon,{global:{headers:{Authorization:bearer}},auth:{persistSession:false}});
 const admin=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 try{
  const {data:{user},error:authError}=await userClient.auth.getUser();if(authError||!user)return out({error:"Please sign in again"},401);
  const {data:caller,error:callerError}=await admin.from("profiles").select("role").eq("user_id",user.id).maybeSingle();if(callerError||!caller)return out({error:"Account has no role"},403);
  const body=await req.json(),action=String(body.action||"");
  if(action==="roster"){
   if(caller.role==="admin"){
    const {data:rows,error}=await admin.from("profiles").select("user_id,role,nickname,login_id,grade").order("role").limit(500);if(error)throw error;
    const accounts=await Promise.all((rows||[]).map(async p=>{const {data}=await admin.auth.admin.getUserById(p.user_id);return {...p,email:data.user?.email||"",created_at:data.user?.created_at||null}}));
    return out({accounts});
   }
   if(caller.role!=="teacher")return out({error:"Teacher or admin role required"},403);
   const {data:links,error:linkError}=await admin.from("teacher_parent_links").select("parent_id,created_at").eq("teacher_id",user.id);if(linkError)throw linkError;
   const parentIds=(links||[]).map(x=>x.parent_id);
   const {data:parents,error:parentError}=parentIds.length?await admin.from("profiles").select("user_id,nickname,login_id").in("user_id",parentIds):{data:[],error:null};if(parentError)throw parentError;
   const {data:ll,error:llError}=await admin.from("viewer_links").select("learner_id").eq("viewer_id",user.id);if(llError)throw llError;
   const learnerIds=(ll||[]).map(x=>x.learner_id);
   const {data:learners,error:learnerError}=learnerIds.length?await admin.from("learners").select("id,nickname,snapshot,updated_at").in("id",learnerIds):{data:[],error:null};if(learnerError)throw learnerError;
   const {data:shares,error:shareError}=learnerIds.length?await admin.from("viewer_links").select("learner_id,viewer_id").in("learner_id",learnerIds).neq("viewer_id",user.id):{data:[],error:null};if(shareError)throw shareError;
   return out({parents:(parents||[]).map(parent=>({parent,created_at:links?.find(x=>x.parent_id===parent.user_id)?.created_at||null})),students:(learners||[]).map(learner=>{const pid=shares?.find(x=>x.learner_id===learner.id&&parentIds.includes(x.viewer_id))?.viewer_id;return {learner,parent:(parents||[]).find(x=>x.user_id===pid)||null}})});
  }
  if(action==="set-password"){
   if(caller.role!=="admin")return out({error:"Admin role required"},403);
   if(typeof body.user_id!=="string"||typeof body.new_password!=="string"||body.new_password.length<10)return out({error:"Select an account and enter a password with at least 10 characters"},400);
   const {error}=await admin.auth.admin.updateUserById(body.user_id,{password:body.new_password});if(error)return out({error:"Password update failed"},400);return out({ok:true});
  }
  if(action==="edit-account"){
   if(caller.role!=="admin")return out({error:"Admin role required"},403);
   if(typeof body.user_id!=="string"||body.user_id===user.id)return out({error:"Choose another account"},400);
   const displayName=nick(body.nickname);if(displayName.length<2)return out({error:"Nickname must be at least two characters"},400);
   const {data:target,error:targetError}=await admin.from("profiles").select("user_id,role").eq("user_id",body.user_id).maybeSingle();if(targetError||!target)return out({error:"Account not found"},404);
   const update:Record<string,string|null>={nickname:displayName};
   if(target.role==="student"){
    const login=nick(body.login_id||displayName).normalize("NFKC").toLocaleLowerCase("en-US");
    const {data:dupe,error}=await admin.from("profiles").select("user_id").eq("login_id",login).neq("user_id",target.user_id).maybeSingle();if(error)throw error;if(dupe)return out({error:"Student login nickname is already in use"},409);
    const {error:authErr}=await admin.auth.admin.updateUserById(target.user_id,{email:await studentEmail(login),email_confirm:true});if(authErr)return out({error:"Could not update student sign-in"},400);update.login_id=login;
   }else if(typeof body.email==="string"&&body.email.trim()){
    const email=body.email.trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return out({error:"Enter a valid email address"},400);
    const {error:authErr}=await admin.auth.admin.updateUserById(target.user_id,{email,email_confirm:true});if(authErr)return out({error:"Could not update account email"},400);
   }
   const {error}=await admin.from("profiles").update(update).eq("user_id",target.user_id);if(error)throw error;return out({ok:true,nickname:displayName,login_id:update.login_id||null});
  }
  if(action==="delete-account"){
   if(caller.role!=="admin")return out({error:"Admin role required"},403);
   if(typeof body.user_id!=="string"||body.user_id===user.id)return out({error:"Choose another account"},400);
   const {data:target,error}=await admin.from("profiles").select("user_id,role").eq("user_id",body.user_id).maybeSingle();if(error||!target)return out({error:"Account not found"},404);
   if(target.role==="admin")return out({error:"Administrator accounts cannot be deleted here"},403);
   const {error:delError}=await admin.auth.admin.deleteUser(target.user_id);if(delError)return out({error:"Account deletion failed"},400);return out({ok:true});
  }
  if(action==="create-teacher"&&caller.role!=="admin")return out({error:"Admin role required"},403);
  if(["create-parent","create-student"].includes(action)&&caller.role!=="teacher")return out({error:"Teacher role required"},403);
  if(!["create-teacher","create-parent","create-student"].includes(action))return out({error:"Unknown account action"},400);
  const displayName=nick(body.nickname);if(displayName.length<2)return out({error:"Nickname must be at least 2 characters"},400);
  let loginId="",email=typeof body.email==="string"?body.email.trim().toLowerCase():"";
  let studentGrade=3;
  if(action==="create-student"){
   studentGrade=Number(body.grade);if(![1,2,3].includes(studentGrade))return out({error:"Choose Primary 1, Primary 2, or Primary 3"},400);
   if(typeof body.parent_id!=="string")return out({error:"Select a parent account"},400);
   loginId=displayName.normalize("NFKC").toLocaleLowerCase("en-US");
   const {data:duplicate,error}=await admin.from("profiles").select("user_id").eq("login_id",loginId).maybeSingle();if(error)throw error;if(duplicate)return out({error:"Student nickname already exists"},409);
   const {data:parentLink,error:plError}=await admin.from("teacher_parent_links").select("parent_id").eq("teacher_id",user.id).eq("parent_id",body.parent_id).maybeSingle();if(plError||!parentLink)return out({error:"Choose a parent created by this teacher"},403);
   email=await studentEmail(loginId);
  }else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return out({error:"Enter a valid adult email"},400);
  const initialPassword=makePassword();
  const {data:created,error:createError}=await admin.auth.admin.createUser({email,password:initialPassword,email_confirm:true});if(createError||!created.user)return out({error:createError?.message||"Account creation failed"},400);
  const role=action==="create-teacher"?"teacher":action==="create-parent"?"parent":"student";
  const {error:profileError}=await admin.from("profiles").insert({user_id:created.user.id,role,nickname:displayName,login_id:loginId||null,...(role==="student"?{grade:studentGrade}:{})});if(profileError){await admin.auth.admin.deleteUser(created.user.id);throw profileError}
  if(role==="parent"){const {error}=await admin.from("teacher_parent_links").insert({teacher_id:user.id,parent_id:created.user.id});if(error){await admin.auth.admin.deleteUser(created.user.id);throw error}}
  if(role==="student"){
   const {data:learner,error}=await admin.from("learners").insert({owner_id:created.user.id,nickname:displayName}).select("id").single();if(error||!learner){await admin.auth.admin.deleteUser(created.user.id);throw error||new Error("Student record failed")}
   const {error:linkError}=await admin.from("viewer_links").insert([{learner_id:learner.id,viewer_id:user.id},{learner_id:learner.id,viewer_id:body.parent_id}]);if(linkError){await admin.auth.admin.deleteUser(created.user.id);throw linkError}
  }
  return out({role,nickname:displayName,email,login_id:loginId||undefined,grade:role==="student"?studentGrade:undefined,password:initialPassword});
 }catch(error){console.error("manage-accounts:",error instanceof Error?error.message:"unknown error");return out({error:"Account operation failed. Check permissions and try again."},500)}
});
