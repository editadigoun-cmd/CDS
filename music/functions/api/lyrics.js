import {json,body,requireUser} from "./_lib.js";
export async function onRequestPost({request,env}){
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 if(!env.MUSIC_AI)return json({error:"Le service de rédaction IA n'est pas configuré."},503);
 const d=await body(request);if(!d)return json({error:"Données invalides."},400);
 const payload={kind:String(d.kind||"libre"),genre:String(d.genre||"Afrobeat"),mood:String(d.mood||"Inspirant"),language:String(d.language||"Français"),voice:String(d.voice||"Voix au choix"),prompt:String(d.prompt||"").slice(0,2500),title:String(d.title||"").slice(0,120)};
 try{
  const response=await env.MUSIC_AI.fetch("https://music-ai.internal/lyrics",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(payload)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||typeof result.lyrics!=="string")return json({error:result.error||"La rédaction des paroles est momentanément indisponible.",detail:String(result.detail||"").slice(0,200)},502);
  return json({lyrics:result.lyrics});
 }catch(error){
  console.error("CDS_MUSIC_LYRICS_FAILED",error?.message||"unknown");
  return json({error:"Impossible de contacter le service de rédaction IA."},502);
 }
}
