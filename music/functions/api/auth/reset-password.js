import {json,body,digest,passwordHash} from "../_lib.js";
export async function onRequestPost({request,env}) {
 const d=await body(request);const token=String(d?.token||""),password=String(d?.password||"");
 if(!token||password.length<10||password.length>128)return json({error:"Lien ou mot de passe invalide. Le mot de passe doit contenir au moins 10 caractères."},400);
 const row=await env.DB.prepare("SELECT id,user_id FROM password_resets WHERE token_hash=? AND expires_at>? AND used_at IS NULL").bind(await digest(token),new Date().toISOString()).first();
 if(!row)return json({error:"Ce lien est invalide ou expiré."},400);
 const salt=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
 const hash=await passwordHash(password,salt);
 await env.DB.batch([env.DB.prepare("UPDATE users SET password_hash=?,password_salt=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(hash,salt,row.user_id),env.DB.prepare("UPDATE password_resets SET used_at=CURRENT_TIMESTAMP WHERE id=?").bind(row.id),env.DB.prepare("DELETE FROM sessions WHERE user_id=?").bind(row.user_id)]);
 return json({ok:true,message:"Mot de passe mis à jour. Connectez-vous à nouveau."});
}
