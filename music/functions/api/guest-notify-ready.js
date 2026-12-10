import {json,body} from "./_lib.js";
import {sendBrevo} from "./_email.js";
export async function onRequestPost({request,env}){
 const d=await body(request);const id=String(d?.projectId||""),token=String(d?.token||"");
 if(!id||!/^[a-f0-9]{64}$/.test(token))return json({error:"Requête invalide."},400);
 const row=await env.DB.prepare("SELECT id,email,title,download_token,status,ready_email_sent FROM guest_projects WHERE id=?").bind(id).first();
 if(!row||row.download_token!==token||row.status!=="ready")return json({error:"Projet non disponible."},404);
 const claimed=await env.DB.prepare("UPDATE guest_projects SET ready_email_sent=1,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='ready' AND ready_email_sent=0 RETURNING id").bind(id).first();
 if(!claimed)return json({sent:false,alreadySent:true});
 const link="https://cds-music.pages.dev/api/guest-audio?token="+encodeURIComponent(token);
 try{const sent=await sendBrevo(env,{to:row.email,subject:"Votre chanson CDS Music est prête 🎵",text:"Bonne nouvelle ! Votre chanson « "+row.title+" » est prête. Téléchargez-la ici : "+link,html:"<p>Bonne nouvelle ! Votre chanson <strong>"+row.title+"</strong> est prête.</p><p><a href=\""+link+"\">Télécharger ma chanson</a></p><p>Conservez ce lien pour retrouver votre fichier audio.</p>"});if(!sent.sent)throw new Error("Brevo n’est pas configuré.");return json({sent:true});}
 catch(e){await env.DB.prepare("UPDATE guest_projects SET ready_email_sent=0 WHERE id=?").bind(id).run();console.error("GUEST_READY_EMAIL_FAILED",id,e?.message||e);return json({error:"Envoi e-mail impossible."},502);}
}
