import {json,body} from "./_lib.js";
export async function onRequestPost({request,env}){
 if(!env.MUSIC_AI)return json({error:"Le service de rédaction IA n'est pas configuré."},503);
 const d=await body(request);if(!d)return json({error:"Données invalides."},400);
 const payload={kind:String(d.kind||"libre"),genre:String(d.genre||"Afrobeat"),mood:String(d.mood||"Inspirant"),language:String(d.language||"Français"),voice:String(d.voice||"Voix au choix"),prompt:String(d.prompt||"").slice(0,2500),title:String(d.title||"").slice(0,120)};
 try{
  let lastError="Service IA temporairement indisponible.";
  for(let attempt=1;attempt<=3;attempt++){
   try{
    const response=await env.MUSIC_AI.fetch("https://music-ai.internal/lyrics",{method:"POST",headers:{"content-type":"application/json","accept":"application/json"},body:JSON.stringify(payload)});
    const raw=await response.text();let result={};try{result=raw?JSON.parse(raw):{};}catch{lastError="Le service IA a renvoyé une réponse invalide (HTTP "+response.status+").";}
    if(response.ok&&typeof result.lyrics==="string")return json({lyrics:result.lyrics});
    lastError=String(result.error||result.detail||lastError).slice(0,240);
    if(response.status<500&&response.status!==429)return json({error:lastError},response.status);
   }catch(error){lastError=String(error?.message||error).slice(0,240);}
   if(attempt<3)await new Promise(resolve=>setTimeout(resolve,500*attempt));
  }
  console.error("CDS_MUSIC_LYRICS_UPSTREAM_FAILED",lastError);
  return json({error:"Le service IA ne répond pas après trois tentatives.",detail:lastError},503);
 }catch(error){
  console.error("CDS_MUSIC_LYRICS_FAILED",error?.message||"unknown");
  return json({error:"Impossible de contacter le service de rédaction IA."},502);
 }
}
