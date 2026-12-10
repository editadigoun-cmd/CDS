import {json} from "./_lib.js";
export async function onRequestGet({request,env}){
 const token=new URL(request.url).searchParams.get("token")||"";
 if(!/^[a-f0-9]{64}$/.test(token))return new Response("Lien invalide.",{status:404});
 const r=await env.DB.prepare("UPDATE guest_projects SET reminder_opt_in=0,updated_at=CURRENT_TIMESTAMP WHERE download_token=?").bind(token).run();
 if(!Number(r.meta?.changes||0))return new Response("Projet introuvable.",{status:404});
 return new Response("<!doctype html><html lang=\"fr\"><meta charset=\"utf-8\"><title>Préférences CDS Music</title><body style=\"font:16px Arial;max-width:620px;margin:12vh auto;padding:24px;color:#222\"><h1>Rappels désactivés</h1><p>Vous ne recevrez plus de rappels concernant ce projet. Les e-mails indispensables au paiement et à la livraison de votre chanson restent possibles.</p></body></html>",{headers:{"content-type":"text/html; charset=utf-8"}});
}
