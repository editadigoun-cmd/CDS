import {json,cookie,passwordHash,body,newSession} from "../_lib.js";
export async function onRequestPost({request,env}) {
 const reference=crypto.randomUUID().slice(0,8);
 try {
  if(!env?.DB) return json({error:"Le service de connexion est momentanément indisponible.",code:"AUTH_DB_BINDING_MISSING",reference},503);
  const data=await body(request);
  if(!data)return json({error:"Données invalides."},400);
  const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||"");
  if(!email||!password)return json({error:"Renseignez votre e-mail et votre mot de passe."},400);
  const user=await env.DB.prepare("SELECT id,email,full_name,password_hash,password_salt,email_verified FROM users WHERE email=?").bind(email).first();
  if(!user||await passwordHash(password,user.password_salt)!==user.password_hash)return json({error:"Adresse e-mail ou mot de passe incorrect."},401);
  const token=await newSession(user.id,env);
  return json({user:{id:user.id,email:user.email,fullName:user.full_name,emailVerified:!!user.email_verified}},200,{"set-cookie":cookie(token,2592000)});
 } catch(error) {
  console.error("CDS_MUSIC_AUTH_LOGIN_FAILED",reference,error?.name||"Error",error?.message||"unknown");
  return json({error:"Une erreur technique empêche la connexion. Réessayez dans quelques instants.",code:"AUTH_LOGIN_FAILED",reference},500);
 }
}
