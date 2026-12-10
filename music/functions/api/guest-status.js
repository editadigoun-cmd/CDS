import {json} from "./_lib.js";
export async function onRequestGet({request,env}) {
 const id=String(new URL(request.url).searchParams.get("order")||"");
 if(!/^[0-9a-f-]{36}$/i.test(id))return json({error:"Lien de suivi invalide."},400);
 const row=await env.DB.prepare("SELECT id,status,creation_payload FROM orders WHERE id=? AND user_id IS NULL").bind(id).first();
 if(!row)return json({error:"Commande introuvable."},404);
 let projectId="";try{projectId=String(JSON.parse(row.creation_payload||"{}").guestProjectId||"");}catch{}
 const project=projectId?await env.DB.prepare("SELECT title,status,download_token FROM guest_projects WHERE id=? AND order_id=?").bind(projectId,id).first():null;
 if(!project)return json({status:row.status==="paid"?"queue_error":row.status,title:"Votre chanson",message:"Projet de chanson introuvable."});
 return json({status:project.status,title:project.title,downloadUrl:project.status==="ready"?"/api/guest-audio?token="+encodeURIComponent(project.download_token):null});
}