import {json,body,requireUser} from "./_lib.js";
export async function onRequestGet({request,env}){
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const rows=await env.DB.prepare("SELECT c.id,c.title,c.kind,c.prompt,c.genre,c.mood,c.language,c.voice,c.status,c.audio_key,c.created_at,c.updated_at,l.lyrics FROM creations c LEFT JOIN creation_lyrics l ON l.creation_id=c.id AND l.user_id=c.user_id WHERE c.user_id=? ORDER BY c.created_at DESC").bind(auth.user.id).all();
 return json({creations:rows.results||[]});
}
export async function onRequestPost({request,env}){
 const auth=await requireUser(request,env);if(auth.response)return auth.response;
 const d=await body(request);if(!d)return json({error:"Données invalides."},400);
 const allowed=["libre","personnalisee","evenement","marque"];
 const kind=String(d.kind||"libre"),genre=String(d.genre||""),mood=String(d.mood||""),language=String(d.language||""),voice=String(d.voice||""),prompt=String(d.prompt||"").trim(),title=String(d.title||"").trim()||"Nouvelle création",lyrics=String(d.lyrics||"").trim();
 if(!allowed.includes(kind)||!genre||!mood||!language||!voice||prompt.length>2000||lyrics.length>3500)return json({error:"Complétez les informations de votre création."},400);
 const id=crypto.randomUUID();
 await env.DB.prepare("INSERT INTO creations(id,user_id,title,kind,prompt,genre,mood,language,voice,status) VALUES(?,?,?,?,?,?,?,?,?,'draft')").bind(id,auth.user.id,title,kind,prompt,genre,mood,language,voice).run();
 if(lyrics)await env.DB.prepare("INSERT INTO creation_lyrics(creation_id,user_id,lyrics) VALUES(?,?,?)").bind(id,auth.user.id,lyrics).run();
 return json({creation:{id,title,kind,prompt,genre,mood,language,voice,lyrics,status:"draft"}},201);
}
