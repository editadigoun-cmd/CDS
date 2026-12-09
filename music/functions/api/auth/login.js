import {json,cookie,passwordHash,body,newSession} from "../_lib.js";
export async function onRequestPost({request,env}) {
 const data=await body(request);if(!data)return json({error:"Données invalides."},400);
 const email=String(data.email||"").trim().toLowerCase(),password=String(data.password||"");
 if(!email||!password)return json({error:"Renseignez votre e-mail et votre mot de passe."},400);
 const user=await env.DB.prepare("SELECT id,email,full_name,password_hash,password_salt,email_verified FROM users WHERE email=?").bind(email).first();
 if(!user||await passwordHash(password,user.password_salt)!==user.password_hash)return json({error:"Adresse e-mail ou mot de passe incorrect."},401);
 const token=await newSession(user.id,env);
 return json({user:{id:user.id,email:user.email,fullName:user.full_name,emailVerified:!!user.email_verified}},200,{"set-cookie":cookie(token,2592000)});
}