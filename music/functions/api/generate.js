import {json,body,requireUser} from "./_lib.js";
export async function onRequestPost({request,env}){
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const d=await body(request),id=String(d?.creationId||"");
 if(!id)return json({error:"Identifiant de création manquant."},400);
 const creation=await env.DB.prepare("SELECT id,title,status,audio_key FROM creations WHERE id=? AND user_id=?").bind(id,auth.user.id).first();
 if(!creation)return json({error:"Création introuvable."},404);
 if(creation.status==="ready"&&creation.audio_key)return json({creation:{id,title:creation.title,status:"ready",audioUrl:"/api/audio/"+id}});
 if(creation.status==="generating")return json({error:"Votre chanson est déjà en cours de génération. Elle apparaîtra dans votre bibliothèque dès qu'elle sera prête."},409);
 if(!env.MUSIC_GENERATION_QUEUE)return json({error:"La file de génération en arrière-plan n'est pas configurée."},503);
 const claimed=await env.DB.prepare("UPDATE creations SET status='generating',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status!='generating' AND status!='ready' RETURNING id").bind(id,auth.user.id).first();
 if(!claimed)return json({error:"Cette création est déjà en cours de traitement. Actualisez votre bibliothèque."},409);
 const credit=await env.DB.prepare("UPDATE generation_credits SET remaining=remaining-1 WHERE id=(SELECT id FROM generation_credits WHERE user_id=? AND remaining>0 ORDER BY created_at ASC LIMIT 1) AND remaining>0 RETURNING id").bind(auth.user.id).first();
 if(!credit){
  await env.DB.prepare("UPDATE creations SET status='draft',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status='generating'").bind(id,auth.user.id).run();
  return json({error:"Vous n'avez plus de crédit de génération. Choisissez un forfait pour continuer."},402);
 }
 try{
  await env.MUSIC_GENERATION_QUEUE.send({creationId:id,userId:auth.user.id,creditId:credit.id});
  return json({queued:true,creation:{id,title:creation.title,status:"generating"}},202);
 }catch(error){
  await env.DB.batch([
   env.DB.prepare("UPDATE creations SET status='draft',updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=? AND status='generating'").bind(id,auth.user.id),
   env.DB.prepare("UPDATE generation_credits SET remaining=remaining+1 WHERE id=? AND remaining<total").bind(credit.id)
  ]);
  console.error("CDS_MUSIC_QUEUE_ENQUEUE_FAILED",id,error?.message||"unknown");
  return json({error:"Impossible de lancer la génération en arrière-plan. Votre crédit a été restitué."},503);
 }
}
