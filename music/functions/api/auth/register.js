import {json,cookie,passwordHash,body,newSession,hex} from "../_lib.js";
export async function onRequestPost({request,env}) {
 const reference=crypto.randomUUID().slice(0,8);
 let stage="initialisation";
 try {
  if(!env?.DB) return json({error:"Le service d'inscription est momentanément indisponible.",code:"AUTH_DB_BINDING_MISSING",reference},503);
  stage="lecture du formulaire";
  const data=await body(request);if(!data)return json({error:"Données invalides."},400);
  const fullName=String(data.fullName||"").trim();const email=String(data.email||"").trim().toLowerCase();const password=String(data.password||"");
  if(fullName.length<2||fullName.length>100)return json({error:"Indiquez votre nom complet."},400);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>190)return json({error:"Adresse e-mail invalide."},400);
  if(password.length<10||password.length>128)return json({error:"Le mot de passe doit contenir au moins 10 caractères."},400);
  stage="vérification de l’adresse e-mail";
  const exists=await env.DB.prepare("SELECT id FROM users WHERE email=?").bind(email).first();if(exists)return json({error:"Un compte existe déjà avec cette adresse e-mail."},409);
  stage="sécurisation du mot de passe";
  const id=crypto.randomUUID(),salt=hex(crypto.getRandomValues(new Uint8Array(16))),hash=await passwordHash(password,salt);
  stage="création du compte";
  await env.DB.prepare("INSERT INTO users(id,email,full_name,password_hash,password_salt) VALUES(?,?,?,?,?)").bind(id,email,fullName,hash,salt).run();
  stage="ouverture de session";
  const token=await newSession(id,env);
  return json({user:{id,email,fullName,emailVerified:false}},201,{"set-cookie":cookie(token,2592000)});
 } catch(error) {
  console.error("CDS_MUSIC_AUTH_REGISTER_FAILED",reference,stage,error?.name||"Error",error?.message||"unknown");
  return json({error:"Une erreur technique empêche la création du compte. Réessayez dans quelques instants.",code:"AUTH_REGISTER_FAILED",reference,stage,diagnostic:{name:error?.name||"Error",message:String(error?.message||"unknown").slice(0,240)}},500);
 }
}
