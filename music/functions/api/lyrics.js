import {json,body} from "./_lib.js";
export async function onRequestPost({request,env}){
 const requestId=crypto.randomUUID();
 console.log("CDS_LYRICS_REQUEST",JSON.stringify({requestId,at:new Date().toISOString(),hasBinding:!!env.MUSIC_AI,method:request.method,url:new URL(request.url).pathname}));
 if(!env.MUSIC_AI){console.error("CDS_LYRICS_BINDING_MISSING",requestId);return json({error:"Le service de rédaction IA n'est pas configuré.",requestId},503);}
 const d=await body(request);if(!d){console.error("CDS_LYRICS_BAD_BODY",requestId);return json({error:"Données invalides.",requestId},400);}
 const payload={kind:String(d.kind||"libre"),genre:String(d.genre||"Afrobeat"),mood:String(d.mood||"Inspirant"),language:String(d.language||"Français"),voice:String(d.voice||"Voix au choix"),prompt:String(d.prompt||"").slice(0,2500),title:String(d.title||"").slice(0,120)};
 try{
  let lastError="Service IA temporairement indisponible.";
  for(let attempt=1;attempt<=3;attempt++){
   const started=Date.now();
   try{
    const response=await env.MUSIC_AI.fetch("https://music-ai.internal/lyrics",{method:"POST",headers:{"content-type":"application/json","accept":"application/json"},body:JSON.stringify(payload)});
    const raw=await response.text();let result={};try{result=raw?JSON.parse(raw):{};}catch{lastError="Réponse non JSON du Worker IA (HTTP "+response.status+"): "+raw.slice(0,180);}
    console.log("CDS_LYRICS_UPSTREAM",JSON.stringify({requestId,attempt,status:response.status,durationMs:Date.now()-started,contentType:response.headers.get("content-type"),bodyPreview:raw.slice(0,300)}));
    if(response.ok&&typeof result.lyrics==="string"){console.log("CDS_LYRICS_SUCCESS",JSON.stringify({requestId,attempt,durationMs:Date.now()-started,characters:result.lyrics.length}));return json({lyrics:result.lyrics,requestId});}
    lastError=String(result.error||result.detail||lastError).slice(0,240);
    if(response.status<500&&response.status!==429)return json({error:lastError},response.status);
   }catch(error){lastError=String(error?.stack||error?.message||error).slice(0,500);console.error("CDS_LYRICS_ATTEMPT_ERROR",JSON.stringify({requestId,attempt,durationMs:Date.now()-started,error:lastError}));}
   if(attempt<3)await new Promise(resolve=>setTimeout(resolve,500*attempt));
  }
  console.error("CDS_MUSIC_LYRICS_UPSTREAM_FAILED",JSON.stringify({requestId,error:lastError}));
  return json({error:"Le service IA ne répond pas après trois tentatives.",detail:lastError,requestId},503);
 }catch(error){
  console.error("CDS_MUSIC_LYRICS_FAILED",JSON.stringify({requestId,error:error?.stack||error?.message||"unknown"}));
  return json({error:"Impossible de contacter le service de rédaction IA.",requestId},502);
 }
}
