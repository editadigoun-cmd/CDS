import {json,body,digest} from "../_lib.js";
import {sendBrevo} from "../_email.js";
export async function onRequestPost({request,env}) {
 const d=await body(request);const email=String(d?.email||"").trim().toLowerCase();
 if(!email)return json({error:"Adresse e-mail requise."},400);
 const user=await env.DB.prepare("SELECT id,full_name,email FROM users WHERE email=?").bind(email).first();
 if(!user)return json({ok:true,message:"Si ce compte existe, un lien de réinitialisation sera envoyé."});
 if(!env.BREVO_API_KEY||!env.BREVO_SENDER_EMAIL)return json({error:"Le service e-mail n'est pas encore configuré."},503);
 const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,"0")).join("");
 const id=crypto.randomUUID(),expires=new Date(Date.now()+30*60*1000).toISOString();
 await env.DB.prepare("INSERT INTO password_resets(id,user_id,token_hash,expires_at) VALUES(?,?,?,?)").bind(id,user.id,await digest(token),expires).run();
 const origin=new URL(request.url).origin;const link=origin+"/?reset="+encodeURIComponent(token);
 await sendBrevo(env,{to:user.email,name:user.full_name,subject:"Réinitialisation de votre mot de passe CDS Music",html:"<p>Bonjour "+user.full_name.replace(/[&<>"]/g,"")+" ,</p><p>Pour choisir un nouveau mot de passe, ouvrez ce lien valable 30 minutes :</p><p><a href='"+link+"'>Réinitialiser mon mot de passe</a></p>",text:"Réinitialisez votre mot de passe : "+link});
 return json({ok:true,message:"Un lien de réinitialisation a été envoyé."});
}
