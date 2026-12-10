import {json,body} from "./_lib.js";
import {sendBrevo} from "./_email.js";
export async function onRequestPost({request,env}){
 const d=await body(request),id=String(d?.projectId||""),token=String(d?.token||""),stage=Number(d?.stage);
 if(!id||!/^[a-f0-9]{64}$/.test(token)||![1,2].includes(stage))return json({error:"Requête invalide."},400);
 const row=await env.DB.prepare("SELECT id,email,title,download_token,status,reminder_opt_in,reminder_stage FROM guest_projects WHERE id=?").bind(id).first();
 if(!row||row.download_token!==token)return json({error:"Projet introuvable."},404);
 if(row.status!=="awaiting_payment"||!row.reminder_opt_in||Number(row.reminder_stage)>=stage)return json({sent:false,skipped:true});
 const claimed=await env.DB.prepare("UPDATE guest_projects SET reminder_stage=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='awaiting_payment' AND reminder_opt_in=1 AND reminder_stage<? RETURNING id").bind(stage,id,stage).first();
 if(!claimed)return json({sent:false,skipped:true});
 const link="https://cds-music.pages.dev/api/guest-pay?token="+encodeURIComponent(token);
 const subject=stage===1?"Votre projet musical vous attend — CDS Music":"Envie de terminer votre chanson ? — CDS Music";
 const unsubscribe="https://cds-music.pages.dev/api/guest-unsubscribe?token="+encodeURIComponent(token);
 const html="<p>Bonjour,</p><p>Votre projet <strong>"+row.title+"</strong> et ses paroles sont bien conservés.</p><p>Il ne reste qu'à débloquer la génération audio pour recevoir votre chanson.</p><p><a href=\""+link+"\">Reprendre et finaliser ma chanson</a></p><p>Vous recevez ce rappel parce que vous avez accepté de recevoir des nouvelles de votre projet. <a href=\""+unsubscribe+"\">Ne plus recevoir de rappels</a>.</p>";
 try{const sent=await sendBrevo(env,{to:row.email,subject,text:"Votre projet "+row.title+" est conservé. Débloquez sa génération ici : "+link,html});if(!sent.sent)throw new Error("Brevo n’est pas configuré.");return json({sent:true});}
 catch(e){await env.DB.prepare("UPDATE guest_projects SET reminder_stage=? WHERE id=? AND reminder_stage=?").bind(stage-1,id,stage).run();return json({error:"Envoi e-mail impossible."},502);}
}
