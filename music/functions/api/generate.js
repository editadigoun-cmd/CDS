import {json,body,requireUser} from "./_lib.js";
export async function onRequestPost({request,env}) {
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const d=await body(request);const id=String(d?.creationId||"");
 if(!id)return json({error:"Identifiant de création manquant."},400);
 const creation=await env.DB.prepare("SELECT id,title,kind,prompt,genre,mood,language,voice,status,audio_key FROM creations WHERE id=? AND user_id=?").bind(id,auth.user.id).first();
 if(!creation)return json({error:"Création introuvable."},404);
 if(creation.status==="ready"&&creation.audio_key)return json({creation:{id,title:creation.title,status:"ready",audioUrl:creation.audio_key.startsWith("http")?creation.audio_key:"/api/audio/"+id}});
 if(creation.status==="generating")return json({error:"Votre chanson est déjà en cours de génération. Patientez quelques instants."},409);
 const paid=await env.DB.prepare("SELECT id FROM orders WHERE user_id=? AND status='paid' AND creation_payload LIKE ? LIMIT 1").bind(auth.user.id,"%"+id+"%").first();
 if(!paid)return json({error:"La génération sera disponible après confirmation du paiement de votre commande."},402);
 if(!env.AUDIO_BUCKET)return json({error:"Le stockage audio n'est pas configuré."},503);
 const details=["Genre musical: "+creation.genre,"Ambiance: "+creation.mood,"Langue: "+creation.language,"Type de voix: "+creation.voice,"Type de création: "+creation.kind].join(". ");
 const maxPrompt=Math.max(0,2000-details.length-2);
 const prompt=[String(creation.prompt||"").slice(0,maxPrompt),details].filter(Boolean).join(". ").slice(0,2000);
 const instrumental=String(creation.voice||"").toLowerCase().includes("instrumental");
 await env.DB.prepare("UPDATE creations SET status='generating',updated_at=CURRENT_TIMESTAMP WHERE id=? AND status!='generating'").bind(id).run();
 try {
  const result=await env.MUSIC_AI.fetch("https://music-ai.internal/generate",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({prompt,isInstrumental:instrumental,lyricsOptimizer:!instrumental})});
  const data=await result.json();if(!result.ok||!data.audio)throw new Error(data.error||"Le moteur audio n'a pas retourné de fichier.");
  if(typeof data.audio!=="string"||!/^https:\/\//i.test(data.audio))throw new Error("Le moteur musical a retourné une adresse audio invalide.");
  const audioResponse=await fetch(data.audio);if(!audioResponse.ok)throw new Error("Le fichier audio généré est inaccessible.");
  const contentType=audioResponse.headers.get("content-type")||"audio/mpeg";
  const key="audio/"+id+".mp3";
  await env.AUDIO_BUCKET.put(key,audioResponse.body,{httpMetadata:{contentType,cacheControl:"private, max-age=3600"},customMetadata:{ownerId:auth.user.id,creationId:id,model:data.model||"minimax/music-2.6"}});
  const audioUrl="/api/audio/"+id;
  await env.DB.prepare("UPDATE creations SET status='ready',audio_key=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(key,id).run();
  return json({creation:{id,title:creation.title,status:"ready",audioUrl},model:data.model});
 } catch(e) {
  await env.DB.prepare("UPDATE creations SET status='failed',updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
  return json({error:"La génération musicale a échoué.",detail:String(e.message||e).slice(0,250)},502);
 }
}
